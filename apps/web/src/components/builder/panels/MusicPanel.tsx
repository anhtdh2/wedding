"use client";

import * as React from "react";
import { Link2, Music, Pause, Play } from "lucide-react";
import { YouTubeFrame } from "@happywed/themes";
import { findSong, getSongUrl, getYouTubeId, SONGS } from "@happywed/themes/songs";
import { Button, cn, IconButton } from "@happywed/ui";
import { getMusicTitle, MUSIC_LIBRARY } from "@/lib/music-library";
import { FieldError } from "../fields";
import type { ContentPanelProps } from "../types";
import { useUpload } from "../upload-context";

const MAX_AUDIO_BYTES = 10 * 1024 * 1024;

interface MusicOption {
  url: string;
  title: string;
  detail?: string;
}

const LIBRARY_GROUPS: Array<{ title: string; options: MusicOption[] }> = [
  {
    title: "Bài hát đám cưới",
    options: SONGS.map(({ id, title, artist }) => ({ url: getSongUrl(id), title, detail: artist })),
  },
  {
    title: "Nhạc không lời",
    options: MUSIC_LIBRARY.map(({ url, title, composer }) => ({ url, title, detail: composer })),
  },
];

export function MusicPanel({ content, onChange }: ContentPanelProps) {
  const upload = useUpload();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const audioRef = React.useRef<HTMLAudioElement>(null);
  const [playingUrl, setPlayingUrl] = React.useState<string | null>(null);
  const [link, setLink] = React.useState("");
  const [isUploading, setIsUploading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const selectedUrl = content.musicUrl ?? "";
  const isOwn = selectedUrl !== "" && !findSong(selectedUrl) && !MUSIC_LIBRARY.some((track) => track.url === selectedUrl);
  // The song in use leads its list. Fixed while the panel is open, so that rows do not jump on each choice
  const [firstUrl] = React.useState(selectedUrl);
  const groups = LIBRARY_GROUPS.map((group) => ({
    ...group,
    options: [...group.options].sort((a, b) => Number(b.url === firstUrl) - Number(a.url === firstUrl)),
  }));
  const own: MusicOption[] = [
    { url: "", title: "Không dùng nhạc" },
    ...(isOwn
      ? [{
          url: selectedUrl,
          title: getMusicTitle(selectedUrl),
          detail: getYouTubeId(selectedUrl) ? "Link bạn đã dán" : "Tệp đã tải lên",
        }]
      : []),
  ];

  // A detached <audio> keeps playing, so stop it when the panel goes away
  React.useEffect(() => {
    const audio = audioRef.current;
    return () => audio?.pause();
  }, []);

  function togglePlay(url: string) {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    if (playingUrl === url) return setPlayingUrl(null);
    setPlayingUrl(url);
    if (getYouTubeId(url)) return;
    audio.src = url;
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

  function applyLink() {
    const id = getYouTubeId(link.trim());
    if (!id) return setError("Link này chưa đúng. Bạn mở bài hát trên YouTube, chọn Chia sẻ rồi sao chép link.");
    setError(null);
    setLink("");
    selectMusic(getSongUrl(id));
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

  const renderOption = ({ url, title, detail }: MusicOption) => {
    const videoId = getYouTubeId(url);
    const isPlaying = url !== "" && playingUrl === url;
    return (
      <li
        key={url}
        className={cn(
          "rounded-2xl border transition-colors",
          url === selectedUrl ? "border-brand bg-brand-soft/40" : "border-line bg-white",
        )}
      >
        <div className="flex items-center gap-2 py-1.5 pr-1.5 pl-3.5">
          <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 py-1 text-sm">
            <input
              type="radio"
              name="builder-music"
              checked={url === selectedUrl}
              onChange={() => selectMusic(url)}
              className="radio"
            />
            {videoId && (
              <img
                src={`https://i.ytimg.com/vi/${videoId}/default.jpg`}
                alt=""
                loading="lazy"
                className="h-10 w-10 shrink-0 rounded-lg bg-fill object-cover"
              />
            )}
            <span className="min-w-0">
              <span className="block truncate">{title}</span>
              {detail && <span className="block truncate text-xs text-ink-3">{detail}</span>}
            </span>
          </label>
          {url && (
            <IconButton
              variant="plain"
              onClick={() => togglePlay(url)}
              aria-label={isPlaying ? `Dừng nghe ${title}` : `Nghe thử ${title}`}
            >
              {isPlaying ? <Pause /> : <Play />}
            </IconButton>
          )}
        </div>
        {isPlaying && videoId && (
          <div className="p-1.5 pt-0">
            <YouTubeFrame
              videoId={videoId}
              title={`${title}, video trên YouTube`}
              className="aspect-video min-h-[200px] w-full rounded-xl bg-black"
            />
          </div>
        )}
      </li>
    );
  };

  return (
    <>
      <audio ref={audioRef} onEnded={() => setPlayingUrl(null)} />
      <ul className="space-y-2">{own.map(renderOption)}</ul>

      <div className="max-h-[26rem] space-y-4 overflow-y-auto overscroll-contain rounded-2xl bg-mist p-2">
        {groups.map(({ title, options }) => (
          <section key={title} aria-label={title}>
            <h4 className="px-1.5 pt-1 pb-2 text-sm font-medium">{title}</h4>
            <ul className="space-y-1.5">{options.map(renderOption)}</ul>
          </section>
        ))}
      </div>

      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          applyLink();
        }}
      >
        <label className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full border border-line-strong bg-white px-4 focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/12">
          <Link2 className="h-4 w-4 shrink-0 text-ink-3" />
          <input
            type="url"
            inputMode="url"
            value={link}
            onChange={(event) => setLink(event.target.value)}
            aria-label="Link bài hát trên YouTube"
            placeholder="Dán link YouTube"
            className="w-0 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-ink-4"
          />
        </label>
        <Button type="submit" variant="outline" disabled={!link.trim()}>
          Dùng bài này
        </Button>
      </form>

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
      <p className="text-xs text-ink-3">Nhạc bắt đầu khi khách chạm mở thiệp. Trên iPhone, khách có thể cần chạm vào video để nghe.</p>
    </>
  );
}
