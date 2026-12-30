import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { isR2Configured, uploadToR2 } from "./r2";

export class StorageNotConfiguredError extends Error {}

interface StoredFile {
  key: string;
  body: Buffer;
  contentType: string;
}

async function saveToPublicFolder({ key, body }: StoredFile): Promise<string> {
  const target = path.join(process.cwd(), "public", "uploads", key);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, body);
  return `/uploads/${key}`;
}

/** Stores a file on R2, or under `public/uploads` on a developer machine without R2 keys. */
export async function storeMedia(file: StoredFile): Promise<string> {
  if (isR2Configured()) return uploadToR2(file);
  if (process.env.NODE_ENV === "production") {
    throw new StorageNotConfiguredError(
      "Kho lưu trữ media (Cloudflare R2) chưa được cấu hình trên máy chủ.",
    );
  }
  return saveToPublicFolder(file);
}
