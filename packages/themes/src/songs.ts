export type SongMood = "TRADITIONAL" | "ROMANTIC" | "PLAYFUL";

export interface Song {
  /** The id of the video on YouTube. */
  id: string;
  title: string;
  artist: string;
  mood: SongMood;
}

function songs(mood: SongMood, list: Array<[id: string, title: string, artist: string]>): Song[] {
  return list.map(([id, title, artist]) => ({ id, title, artist, mood }));
}

/**
 * Vietnamese wedding songs, played from the video that the singer or the label published themselves. No recording
 * is copied into the site. Each video was played inside an embedded player before it
 * was added: some labels switch embedding off.
 */
export const SONGS: Song[] = [
  ...songs("ROMANTIC", [
    ["rIXhXaQ8tiM", "Ngày Đầu Tiên", "Đức Phúc"],
    ["__kGJZ-kPno", "Hơn Cả Yêu", "Đức Phúc"],
    ["IOe0tNoUGv8", "Em Đồng Ý (I Do)", "Đức Phúc, 911, Khắc Hưng"],
    ["kJAOuy8y4cE", "Cầu Hôn", "Văn Mai Hương"],
    ["JgTZvDbaTtg", "Một Đời", "14 Casper, Bon Nghiêm, buitruonglinh"],
    ["FN7ALfpGxiI", "Nơi Này Có Anh", "Sơn Tùng M-TP"],
    ["1P4DaXgzVnE", "Ánh Nắng Của Anh", "Đức Phúc"],
    ["bs7u95QlCxs", "Mãi Mãi Bên Nhau", "Noo Phước Thịnh"],
    ["AmvA-XJF0j8", "Từ Ngày Em Đến", "Da LAB"],
    ["wvcSGGdnnII", "Đưa Em Về Nhà", "GREY D, Chillies"],
    ["jPjQJYKhhk4", "Phép Màu", "MAYDAYs, Minh Tốc"],
    ["OuNo8Tkb3lI", "Đường Tôi Chở Em Về", "buitruonglinh"],
    ["SpIErVx5c0A", "Dành Cho Em", "Hoàng Tôn"],
  ]),
  ...songs("TRADITIONAL", [
    ["m58GuttEXJE", "Đám Cưới Trên Đường Quê", "Mạnh Đình, Hà Phương"],
    ["s3FTXsJwztE", "Đám Cưới Đầu Xuân", "Thiên Quang, Quỳnh Trang"],
    ["0Q8KsWGQn2E", "Ngày Chung Đôi", "Văn Mai Hương"],
    ["tLfYcmbeUbY", "Ngày Vui Nhất (Ngày Cưới)", "Khắc Việt, Hương Tràm"],
    ["lx4nHZAXbSU", "Nhẫn Cỏ Cho Em", "Huỳnh Thật"],
    ["oM_JJIJygYw", "Vợ Tuyệt Vời Nhất", "Vũ Duy Khánh"],
    ["p8A3ULXgV3E", "Nắm Lấy Tay Anh", "Tuấn Hưng"],
    ["V9gwx0i9-js", "Gọi Em Là Vợ Yêu", "Vũ Duy Khánh"],
  ]),
  ...songs("PLAYFUL", [
    ["o_lN37OAJ9U", "Cưới Nhau Đi (Yes I Do)", "Bùi Anh Tuấn, Hiền Hồ"],
    ["TKlXc3iywoM", "Một Nhà", "Da LAB"],
    ["BBRCKcGPmhI", "Mình Cưới Nhau Đi", "Pjnboys, Huỳnh James"],
    ["J9ChQu2zYEY", "Yêu Là Cưới", "Phát Hồ X2X"],
    ["2VMG0ZwNjMg", "Vạn Vật Như Muốn Ta Bên Nhau", "RIO"],
    ["CCwbzWd5Z60", "Anh Yêu Em Rồi Đấy", "HuyR, Dickator"],
    ["HZi4eJXWZU0", "Rồi Tới Luôn", "Nal"],
    ["D-6JDufCJ1Y", "Tình Yêu Màu Nắng", "Đoàn Thúy Trang, BigDaddy"],
    ["965Lv2AwODM", "Cục Vợ Ơi, Lấy Anh Nha!", "Gin Tuấn Kiệt"],
  ]),
];

const YOUTUBE_HOSTS = new Set(["youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com", "www.youtube-nocookie.com"]);

/** The video a YouTube address points at, whichever form it was copied in; null for anything else. */
export function getYouTubeId(url: string | undefined): string | null {
  if (!url || !URL.canParse(url)) return null;
  const { protocol, hostname, pathname, searchParams } = new URL(url);
  if (protocol !== "https:" && protocol !== "http:") return null;
  const [first, second] = pathname.split("/").filter(Boolean);
  let id: string | null | undefined = null;
  if (hostname === "youtu.be") id = first;
  else if (YOUTUBE_HOSTS.has(hostname)) {
    id = first === "watch" ? searchParams.get("v") : ["embed", "shorts", "live"].includes(first ?? "") ? second : null;
  }
  return id && /^[\w-]{11}$/.test(id) ? id : null;
}

export function getSongUrl(id: string): string {
  return `https://www.youtube.com/watch?v=${id}`;
}

/** The library song behind an address; undefined for a link the couple brought themselves. */
export function findSong(url: string | undefined): Song | undefined {
  const id = getYouTubeId(url);
  return id ? SONGS.find((song) => song.id === id) : undefined;
}
