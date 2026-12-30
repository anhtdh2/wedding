"use client";

import * as React from "react";
import { ImagePlus } from "lucide-react";
import { Button } from "@happywed/ui";
import { loadImage } from "@/lib/crop-image";
import { CropDialog, type AspectOption } from "./CropDialog";
import { FieldError } from "./fields";
import { useUpload, type UploadedMedia, type UploadType } from "./upload-context";

interface ImageUploadButtonProps {
  label: string;
  type: Exclude<UploadType, "AUDIO">;
  /** Crop frames to offer; without any, the image is uploaded as is. */
  aspects?: readonly AspectOption[];
  includeOg?: boolean;
  /** How many photos may be picked at once. */
  maxFiles?: number;
  disabled?: boolean;
  onUploaded: (media: UploadedMedia, aspect: AspectOption | null) => void;
}

export function ImageUploadButton({
  label,
  type,
  aspects,
  includeOg,
  maxFiles = 1,
  disabled = false,
  onUploaded,
}: ImageUploadButtonProps) {
  const upload = useUpload();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [queue, setQueue] = React.useState<{ sources: string[]; index: number } | null>(null);
  const [isUploading, setIsUploading] = React.useState(false);
  const [notice, setNotice] = React.useState<string | null>(null);

  const sources = queue?.sources;
  React.useEffect(() => {
    if (!sources) return;
    return () => sources.forEach((source) => URL.revokeObjectURL(source));
  }, [sources]);

  async function handleFiles(files: File[]) {
    setNotice(null);
    const picked = files.slice(0, maxFiles);
    if (picked.length === 0) return;

    if (!aspects) {
      setIsUploading(true);
      try {
        onUploaded(await upload(picked[0]!, { type, includeOg }), null);
      } catch (error) {
        setNotice(error instanceof Error ? error.message : "Không thể tải ảnh lên.");
      } finally {
        setIsUploading(false);
      }
      return;
    }

    const readable: string[] = [];
    for (const file of picked) {
      const source = URL.createObjectURL(file);
      try {
        await loadImage(source);
        readable.push(source);
      } catch {
        URL.revokeObjectURL(source);
      }
    }
    if (readable.length < picked.length) {
      setNotice("Có ảnh không đọc được. Hãy dùng ảnh JPEG, PNG, WebP hoặc AVIF.");
    } else if (files.length > maxFiles) {
      setNotice(`Chỉ thêm được ${maxFiles} ảnh theo giới hạn hiện tại.`);
    }
    if (readable.length > 0) setQueue({ sources: readable, index: 0 });
  }

  function showNext() {
    setQueue((current) =>
      current && current.index + 1 < current.sources.length
        ? { ...current, index: current.index + 1 }
        : null,
    );
  }

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        multiple={maxFiles > 1}
        className="hidden"
        aria-label={label}
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          // Picking the same file again must trigger a change event
          event.target.value = "";
          void handleFiles(files);
        }}
      />
      <Button
        size="sm"
        variant="outline"
        disabled={disabled || isUploading}
        onClick={() => inputRef.current?.click()}
      >
        <ImagePlus className="h-4 w-4" /> {isUploading ? "Đang tải lên..." : label}
      </Button>
      <FieldError>{notice}</FieldError>

      {queue && aspects && (
        <CropDialog
          key={queue.sources[queue.index]}
          src={queue.sources[queue.index]!}
          aspects={aspects}
          progress={
            queue.sources.length > 1 ? `Ảnh ${queue.index + 1}/${queue.sources.length}` : undefined
          }
          onCancel={() => setQueue(null)}
          onConfirm={async (cropped, aspect) => {
            onUploaded(await upload(cropped, { type, includeOg }), aspect);
            showNext();
          }}
        />
      )}
    </div>
  );
}
