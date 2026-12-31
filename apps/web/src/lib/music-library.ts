import { findSong, getYouTubeId } from "@happywed/themes/songs";

export interface MusicTrack {
  url: string;
  title: string;
  composer: string;
}

// Public-domain works rendered for the site with a synthesizer: no recording rights to clear
export const MUSIC_LIBRARY: MusicTrack[] = [
  { url: "/music/canon-in-d.mp3", title: "Canon in D", composer: "J. Pachelbel" },
  { url: "/music/prelude-in-c.mp3", title: "Prelude in C", composer: "J. S. Bach" },
  { url: "/music/gymnopedie-no-1.mp3", title: "Gymnopédie No. 1", composer: "E. Satie" },
  { url: "/music/minuet-in-g.mp3", title: "Minuet in G", composer: "C. Petzold" },
];

export function getMusicTitle(url: string | undefined): string {
  if (!url) return "Chưa chọn";
  const known = findSong(url)?.title ?? MUSIC_LIBRARY.find((track) => track.url === url)?.title;
  return known ?? (getYouTubeId(url) ? "Bài hát từ YouTube" : "Nhạc của bạn");
}
