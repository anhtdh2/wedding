"use client";

import * as React from "react";

export type UploadType = "IMAGE" | "COVER" | "STORY" | "GIFT_QR" | "AUDIO";

export interface UploadedMedia {
  originalUrl: string;
  mobileUrl: string;
  thumbUrl: string;
  ogUrl: string | null;
}

export type UploadMedia = (
  file: Blob,
  options: { type: UploadType; includeOg?: boolean },
) => Promise<UploadedMedia>;

export const UploadContext = React.createContext<UploadMedia | null>(null);

export function useUpload(): UploadMedia {
  const upload = React.useContext(UploadContext);
  if (!upload) throw new Error("useUpload must be used inside UploadContext");
  return upload;
}
