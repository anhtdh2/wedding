export interface MusicTrack {
  url: string;
  title: string;
  composer: string;
}

// Public-domain works rendered for HappyWed with a synthesizer: no recording rights to clear
export const MUSIC_LIBRARY: MusicTrack[] = [
  { url: "/music/canon-in-d.mp3", title: "Canon in D", composer: "J. Pachelbel" },
  { url: "/music/prelude-in-c.mp3", title: "Prelude in C", composer: "J. S. Bach" },
  { url: "/music/gymnopedie-no-1.mp3", title: "Gymnopédie No. 1", composer: "E. Satie" },
  { url: "/music/minuet-in-g.mp3", title: "Minuet in G", composer: "C. Petzold" },
];
