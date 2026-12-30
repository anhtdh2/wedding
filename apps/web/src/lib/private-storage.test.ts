import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { StorageNotConfiguredError, storePrivateMedia } from "./media-storage";
import { hasSeparatePrivateBucket } from "./r2";

const savedEnv = { ...process.env };
afterEach(() => {
  process.env = { ...savedEnv };
});

function setProductionR2(privateBucket: string | undefined) {
  Object.assign(process.env, {
    NODE_ENV: "production",
    R2_ACCOUNT_ID: "account",
    R2_ACCESS_KEY_ID: "key",
    R2_SECRET_ACCESS_KEY: "secret",
    R2_BUCKET_NAME: "media",
    R2_PUBLIC_URL: "https://media.example.com",
  });
  if (privateBucket === undefined) delete process.env.R2_PRIVATE_BUCKET_NAME;
  else process.env.R2_PRIVATE_BUCKET_NAME = privateBucket;
}

const RECEIPT = {
  key: "private/qr-proof/wedding/proof.webp",
  body: Buffer.from("x"),
  contentType: "image/webp",
};

test("production refuses receipts when the private bucket is missing or public", async () => {
  for (const bucket of [undefined, "", "media"]) {
    setProductionR2(bucket);
    assert.equal(hasSeparatePrivateBucket(), false);
    await assert.rejects(storePrivateMedia(RECEIPT), StorageNotConfiguredError);
  }
});

test("a bucket of its own is accepted", () => {
  setProductionR2("receipts");
  assert.equal(hasSeparatePrivateBucket(), true);
});
