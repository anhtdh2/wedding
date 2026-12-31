import assert from "node:assert/strict";
import { test } from "node:test";
import { getThemeFamily } from "@happywed/themes/families";
import { THEMES } from "@happywed/themes/registry";
import { findSong, getSongUrl, getYouTubeId, SONGS } from "@happywed/themes/songs";
import { getMusicTitle } from "./music-library";
import { getThemeSong, getThemeSongUrl } from "./theme-songs";

test("the song library has no doubles and every address leads back to its song", () => {
  assert.equal(new Set(SONGS.map((song) => song.id)).size, SONGS.length);
  assert.equal(new Set(SONGS.map((song) => song.title)).size, SONGS.length);
  for (const song of SONGS) assert.equal(findSong(getSongUrl(song.id)), song);
});

test("every theme has a song, every song is used, and themes of one family do not share one", () => {
  const used = new Set<string>();
  const byFamily = new Map<string, string[]>();
  for (const { code } of THEMES) {
    const { id } = getThemeSong(code);
    used.add(id);
    const family = getThemeFamily(code);
    byFamily.set(family, [...(byFamily.get(family) ?? []), id]);
  }
  assert.equal(used.size, SONGS.length);
  for (const [family, ids] of byFamily) assert.equal(new Set(ids).size, ids.length, family);
});

test("a YouTube link is understood in every form it is copied in, and nothing else is", () => {
  const id = "rIXhXaQ8tiM";
  for (const url of [
    `https://www.youtube.com/watch?v=${id}`,
    `https://youtube.com/watch?pp=abc&v=${id}&list=xyz`,
    `https://m.youtube.com/watch?v=${id}`,
    `https://music.youtube.com/watch?v=${id}`,
    `https://youtu.be/${id}?si=abc`,
    `https://www.youtube.com/shorts/${id}`,
    `https://www.youtube.com/embed/${id}`,
  ]) {
    assert.equal(getYouTubeId(url), id, url);
  }
  for (const url of [
    undefined,
    "",
    "/music/canon-in-d.mp3",
    `https://evil.example/watch?v=${id}`,
    `https://youtube.com.evil.example/watch?v=${id}`,
    `javascript:alert("${id}")`,
    "https://www.youtube.com/watch?v=short",
    'https://www.youtube.com/watch?v=abc"onload=x',
    "https://www.youtube.com/@DucPhucOfficial",
  ]) {
    assert.equal(getYouTubeId(url), null, String(url));
  }
});

test("the builder names the chosen music", () => {
  assert.equal(getMusicTitle(""), "Chưa chọn");
  assert.equal(getMusicTitle(getThemeSongUrl(THEMES[0]!.code)), getThemeSong(THEMES[0]!.code).title);
  assert.equal(getMusicTitle("https://youtu.be/aaaaaaaaaaa"), "Bài hát từ YouTube");
  assert.equal(getMusicTitle("/music/canon-in-d.mp3"), "Canon in D");
  assert.equal(getMusicTitle("https://cdn.example/a.mp3"), "Nhạc của bạn");
});
