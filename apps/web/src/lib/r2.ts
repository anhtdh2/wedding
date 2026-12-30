import {
  DeleteObjectCommand,
  GetObjectCommand,
  NoSuchKey,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";

const REQUIRED_ENV = [
  "R2_ACCOUNT_ID",
  "R2_ACCESS_KEY_ID",
  "R2_SECRET_ACCESS_KEY",
  "R2_BUCKET_NAME",
  "R2_PUBLIC_URL",
] as const;

interface R2File {
  key: string;
  body: Buffer;
  contentType: string;
}

export function isR2Configured(): boolean {
  return REQUIRED_ENV.every((name) => Boolean(process.env[name]));
}

export function getR2PublicUrl(): string {
  return (process.env.R2_PUBLIC_URL || "").replace(/\/$/, "");
}

function getR2Client(): S3Client {
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;

  if (!accountId || !accessKeyId || !secretAccessKey) {
    throw new Error("Cloudflare R2 credentials are not configured.");
  }

  return new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
  });
}

/** Files of the main bucket have public links: receipts need a bucket of their own. */
export function hasSeparatePrivateBucket(): boolean {
  const name = process.env.R2_PRIVATE_BUCKET_NAME;
  return Boolean(name) && name !== process.env.R2_BUCKET_NAME;
}

/** Outside production the main bucket may stand in for the private one. */
function getPrivateBucket(): string | undefined {
  return process.env.R2_PRIVATE_BUCKET_NAME || process.env.R2_BUCKET_NAME;
}

export async function uploadToR2({ key, body, contentType }: R2File): Promise<string> {
  await getR2Client().send(
    new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: "public, max-age=31536000, immutable",
    }),
  );
  return `${getR2PublicUrl()}/${key}`;
}

export async function deleteFromR2(key: string): Promise<void> {
  await getR2Client().send(
    new DeleteObjectCommand({ Bucket: process.env.R2_BUCKET_NAME, Key: key }),
  );
}

export async function uploadPrivateToR2({ key, body, contentType }: R2File): Promise<void> {
  await getR2Client().send(
    new PutObjectCommand({
      Bucket: getPrivateBucket(),
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: "private, no-store",
    }),
  );
}

/** Null when there is no such file. */
export async function readPrivateFromR2(key: string): Promise<ReadableStream | null> {
  try {
    const { Body } = await getR2Client().send(
      new GetObjectCommand({ Bucket: getPrivateBucket(), Key: key }),
    );
    return Body?.transformToWebStream() ?? null;
  } catch (error) {
    if (error instanceof NoSuchKey) return null;
    throw error;
  }
}
