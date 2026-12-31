import { THEMES } from "@happywed/themes/registry";
import { getThemeFamily, type ThemeFamily } from "@happywed/themes/families";
import { getSongUrl, SONGS, type Song, type SongMood } from "@happywed/themes/songs";

const TRADITIONAL: ThemeFamily[] = [
  "imperial-lacquer",
  "royal-curtain",
  "golden-joy",
  "neo-traditional",
  "newsprint-gazette",
  "ink-wash",
  "river-lantern",
];
const PLAYFUL: ThemeFamily[] = [
  "storybook",
  "bento-grid",
  "coastal-passport",
  "lock-screen",
  "pop-up",
  "kinetic-type",
  "vinyl-record",
];

function getMood(family: ThemeFamily): SongMood {
  if (TRADITIONAL.includes(family)) return "TRADITIONAL";
  return PLAYFUL.includes(family) ? "PLAYFUL" : "ROMANTIC";
}

/** Songs of a mood are dealt out family by family, so that no two themes of one family share a song. */
function dealSongs(): Map<string, Song> {
  const dealt: Record<SongMood, number> = { TRADITIONAL: 0, ROMANTIC: 0, PLAYFUL: 0 };
  const byFamily = THEMES.map(({ code }) => ({ code, family: getThemeFamily(code) })).sort((a, b) =>
    a.family.localeCompare(b.family),
  );
  return new Map(
    byFamily.map(({ code, family }) => {
      const mood = getMood(family);
      const choices = SONGS.filter((song) => song.mood === mood);
      return [code, choices[dealt[mood]++ % choices.length]!];
    }),
  );
}

const SONG_OF_THEME = dealSongs();

/** The wedding song a theme comes with. */
export function getThemeSong(code: string): Song {
  return SONG_OF_THEME.get(code) ?? SONGS[0]!;
}

export function getThemeSongUrl(code: string): string {
  return getSongUrl(getThemeSong(code).id);
}
