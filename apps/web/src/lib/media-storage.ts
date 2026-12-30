import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, get, put } from "@vercel/blob";
import {
  deleteFromR2,
  getR2PublicUrl,
  hasSeparatePrivateBucket,
  isR2Configured,
  readPrivateFromR2,
  uploadPrivateToR2,
  uploadToR2,
} from "./r2";

export class StorageNotConfiguredError extends Error {}

interface StoredFile {
  key: string;
  body: Buffer;
  contentType: string;
}

const LOCAL_URL_PREFIX = "/uploads/";
const VERCEL_BLOB_HOST_SUFFIX = ".public.blob.vercel-storage.com";
const PRIVATE_KEY_RE = /^private\/qr-proof\/[\w-]+\/[\w-]+\.webp$/;

function getPublicBlobToken(): string | undefined {
  return process.env.BLOB_READ_WRITE_TOKEN?.trim() || undefined;
}

function getPrivateBlobToken(): string | undefined {
  const token = process.env.PRIVATE_BLOB_READ_WRITE_TOKEN?.trim();
  if (!token || token === getPublicBlobToken()) return undefined;
  return token;
}

function getPublicPath(key: string): string {
  return path.join(process.cwd(), "public", "uploads", key);
}

/** Outside `public/`, so Next.js never serves it. */
function getPrivatePath(key: string): string {
  return path.join(process.cwd(), ".private-uploads", key);
}

function assertLocalStorageAllowed(): void {
  if (process.env.NODE_ENV === "production") {
    throw new StorageNotConfiguredError(
      "Kho lưu trữ media (Cloudflare R2 hoặc Vercel Blob) chưa được cấu hình trên máy chủ.",
    );
  }
}

async function saveLocally(target: string, body: Buffer): Promise<void> {
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, body);
}

function isVercelPublicBlobUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && parsed.hostname.endsWith(VERCEL_BLOB_HOST_SUFFIX);
  } catch {
    return false;
  }
}

/** Stores a file on R2, Vercel Blob, or under `public/uploads` in local development. */
export async function storeMedia(file: StoredFile): Promise<string> {
  if (isR2Configured()) return uploadToR2(file);
  const blobToken = getPublicBlobToken();
  if (blobToken) {
    const uploaded = await put(file.key, file.body, {
      access: "public",
      contentType: file.contentType,
      addRandomSuffix: false,
      allowOverwrite: true,
      token: blobToken,
    });
    return uploaded.url;
  }
  assertLocalStorageAllowed();
  await saveLocally(getPublicPath(file.key), file.body);
  return `${LOCAL_URL_PREFIX}${file.key}`;
}

/** Stores a file that has no public URL. Returns its key, to be read with `readPrivateMedia`. */
export async function storePrivateMedia(file: StoredFile): Promise<string> {
  if (isR2Configured()) {
    if (process.env.NODE_ENV === "production" && !hasSeparatePrivateBucket()) {
      throw new StorageNotConfiguredError(
        "Kho lưu ảnh biên lai riêng tư chưa được cấu hình trên máy chủ.",
      );
    }
    await uploadPrivateToR2(file);
    return file.key;
  }
  const privateBlobToken = getPrivateBlobToken();
  if (privateBlobToken) {
    await put(file.key, file.body, {
      access: "private",
      contentType: file.contentType,
      addRandomSuffix: false,
      allowOverwrite: true,
      token: privateBlobToken,
    });
    return file.key;
  }
  assertLocalStorageAllowed();
  await saveLocally(getPrivatePath(file.key), file.body);
  return file.key;
}

/** Null when there is no such file. */
export async function readPrivateMedia(key: string): Promise<BodyInit | null> {
  if (!PRIVATE_KEY_RE.test(key)) return null;
  if (isR2Configured()) return readPrivateFromR2(key);
  const privateBlobToken = getPrivateBlobToken();
  if (privateBlobToken) {
    const result = await get(key, { access: "private", token: privateBlobToken });
    if (!result || result.statusCode !== 200) return null;
    return result.stream;
  }
  return readFile(getPrivatePath(key)).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return null;
    throw error;
  });
}

/** Deletes a file by the URL `storeMedia` returned. A file already gone is fine. */
export async function deleteMedia(url: string): Promise<void> {
  if (url.startsWith(LOCAL_URL_PREFIX)) {
    const root = getPublicPath("");
    const target = path.resolve(root, url.slice(LOCAL_URL_PREFIX.length));
    if (!target.startsWith(path.resolve(root) + path.sep)) {
      throw new Error("The file is outside the uploads folder.");
    }
    await rm(target, { force: true });
    return;
  }
  const blobToken = getPublicBlobToken();
  if (blobToken && isVercelPublicBlobUrl(url)) {
    await del(url, { token: blobToken });
    return;
  }
  const publicUrl = `${getR2PublicUrl()}/`;
  if (!isR2Configured() || !url.startsWith(publicUrl)) {
    throw new Error("The file is not in the storage configured now.");
  }
  await deleteFromR2(url.slice(publicUrl.length));
}
