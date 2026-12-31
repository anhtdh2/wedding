"use client";

import * as React from "react";

const PLAYER_ORIGIN = "https://www.youtube-nocookie.com";
const PLAYING = 1;
const STOPPED_STATES = [0, 2, 5];

export interface YouTubeControl {
  play: () => void;
  pause: () => void;
}

/**
 * The YouTube player, steered by messages instead of YouTube's own script, which the page would have to trust.
 * It starts by itself where the browser allows; elsewhere (iPhones) the visitor taps the video.
 */
export function YouTubeFrame({
  videoId,
  title,
  onPlayingChange,
  controlRef,
  className,
}: {
  videoId: string;
  title: string;
  onPlayingChange?: (isPlaying: boolean) => void;
  controlRef?: React.RefObject<YouTubeControl | null>;
  className?: string;
}) {
  const frameRef = React.useRef<HTMLIFrameElement>(null);

  function send(message: object) {
    frameRef.current?.contentWindow?.postMessage(JSON.stringify(message), PLAYER_ORIGIN);
  }

  React.useImperativeHandle(controlRef, () => ({
    play: () => send({ event: "command", func: "playVideo", args: [] }),
    pause: () => send({ event: "command", func: "pauseVideo", args: [] }),
  }));

  const notifyRef = React.useRef(onPlayingChange);
  React.useEffect(() => {
    notifyRef.current = onPlayingChange;
  });

  React.useEffect(() => {
    function handleMessage(event: MessageEvent) {
      if (event.origin !== PLAYER_ORIGIN || event.source !== frameRef.current?.contentWindow) return;
      if (typeof event.data !== "string") return;
      let state: unknown;
      try {
        const { event: name, info } = JSON.parse(event.data);
        state = name === "onStateChange" ? info : info?.playerState;
      } catch {
        return;
      }
      if (state === PLAYING) notifyRef.current?.(true);
      else if (STOPPED_STATES.includes(state as number)) notifyRef.current?.(false);
    }
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  const query = new URLSearchParams({
    autoplay: "1",
    playsinline: "1",
    rel: "0",
    enablejsapi: "1",
    origin: window.location.origin,
    // A single video only repeats as a playlist of itself
    loop: "1",
    playlist: videoId,
  });

  return (
    <iframe
      ref={frameRef}
      key={videoId}
      src={`${PLAYER_ORIGIN}/embed/${videoId}?${query}`}
      title={title}
      allow="autoplay; encrypted-media; picture-in-picture"
      referrerPolicy="strict-origin-when-cross-origin"
      onLoad={() => send({ event: "listening", id: videoId, channel: "widget" })}
      className={className}
    />
  );
}
