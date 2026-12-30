"use client";

import * as React from "react";
import { Music, Pause, Play } from "lucide-react";
import { Button, cn } from "@happywed/ui";
import { MUSIC_LIBRARY } from "@/lib/music-library";
import { FieldError } from "../fields";
import type { ContentPanelProps } from "../types";
import { useUpload } from "../upload-context";

const MAX_AUDIO_BYTES = 10 * 1024 * 1024;

export function MusicPanel({ content, onChange }: ContentPanelProps) {
  const upload = useUpload();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const audioRef = React.useRef<HTMLAudioElement>(null);
  const [playingUrl, setPlayingUrl] = React.useState<string | null>(null);
  const [isUploading, setIsUploading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const selectedUrl = content.musicUrl ?? "";
  const isCustom = selectedUrl !== "" && !MUSIC_LIBRARY.some((track) => track.url === selectedUrl);
  const options = [
    { url: "", title: "Không dùng nhạc", detail: "" },
    ...MUSIC_LIBRARY.map(({ url, title, composer }) => ({ url, title, detail: composer })),
    ...(isCustom ? [{ url: selectedUrl, title: "Nhạc của bạn", detail: "Tệp đã tải lên" }] : []),
  ];

  // A detached <audio> keeps playing, so stop it when the panel goes away
  React.useEffect(() => {
    const audio = audioRef.current;
    return () => audio?.pause();
  }, []);

  function togglePlay(url: string) {
    const audio = audioRef.current;
    if (!audio) return;
    if (playingUrl === url) {
      audio.pause();
      setPlayingUrl(null);
      return;
    }
    audio.src = url;
    setPlayingUrl(url);
    audio.play().catch((cause: unknown) => {
      // Switching tracks aborts the previous play(): that is not a failure
      if (cause instanceof DOMException && cause.name === "AbortError") return;
      setPlayingUrl(null);
      setError("Không phát được bản nhạc này.");
    });
  }

  function selectMusic(musicUrl: string) {
    onChange((prev) => ({ ...prev, musicUrl }));
  }

  async function handleFile(file: File) {
    setError(null);
    if (file.size > MAX_AUDIO_BYTES) {
      setError("Tệp nhạc nền tối đa 10MB.");
      return;
    }
    setIsUploading(true);
    try {
      const media = await upload(file, { type: "AUDIO" });
      selectMusic(media.originalUrl);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không thể tải nhạc lên.");
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <>
      <audio ref={audioRef} onEnded={() => setPlayingUrl(null)} />
      <ul className="space-y-2">
        {options.map((option) => (
          <li
            key={option.url}
            className={cn(
              "flex items-center gap-2 rounded-xl border px-3 py-2",
              option.url === selectedUrl ? "border-stone-900 bg-stone-50" : "border-stone-200",
            )}
          >
            <label className="flex flex-1 cursor-pointer items-center gap-3 text-sm">
              <input
                type="radio"
                name="builder-music"
                checked={option.url === selectedUrl}
                onChange={() => selectMusic(option.url)}
                className="accent-stone-900"
              />
              <span>
                {option.title}
                {option.detail && (
                  <span className="block text-xs text-stone-500">{option.detail}</span>
                )}
              </span>
            </label>
            {option.url && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => togglePlay(option.url)}
                aria-label={
                  playingUrl === option.url
                    ? `Dừng nghe ${option.title}`
                    : `Nghe thử ${option.title}`
                }
              >
                {playingUrl === option.url ? (
                  <Pause className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
              </Button>
            )}
          </li>
        ))}
      </ul>

      <input
        ref={inputRef}
        type="file"
        accept=".mp3,audio/mpeg"
        className="hidden"
        aria-label="Tải nhạc MP3"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) void handleFile(file);
        }}
      />
      <Button
        size="sm"
        variant="outline"
        disabled={isUploading}
        onClick={() => inputRef.current?.click()}
      >
        <Music className="h-4 w-4" /> {isUploading ? "Đang tải lên..." : "Tải MP3 của bạn (≤ 10MB)"}
      </Button>
      <FieldError>{error}</FieldError>
      <p className="text-xs text-stone-500">Nhạc bắt đầu khi khách chạm mở thiệp.</p>
    </>
  );
}
