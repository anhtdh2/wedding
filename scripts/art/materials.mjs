/**
 * Renders the materials of the invitations: wax seals, cotton paper, silk brocade and leaf shadows.
 *
 * Each one is only light: black and white pixels of varying opacity, computed from a height map. Laid over
 * a flat color they turn that color into the material, so every palette a couple picks still works.
 *
 *   node scripts/art/materials.mjs
 */
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const sharp = createRequire(path.join(ROOT, "apps/web/package.json"))("sharp");
const OUT = path.join(ROOT, "apps/web/public/art");

/** Song hỷ, from Noto Serif CJK Bold (SIL Open Font License). */
export const DOUBLE_JOY_CHAR = "囍";

const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const smooth = (low, high, value) => {
  const t = clamp((value - low) / (high - low));
  return t * t * (3 - 2 * t);
};

/** Repeatable noise that tiles every `period` cells. */
function createNoise(seed) {
  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(seed, 1274126177);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const wrap = (value, period) => ((value % period) + period) % period;
  return (x, y, period = 4096) => {
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const fx = x - x0;
    const fy = y - y0;
    const u = fx * fx * (3 - 2 * fx);
    const v = fy * fy * (3 - 2 * fy);
    const at = (dx, dy) => hash(wrap(x0 + dx, period), wrap(y0 + dy, period));
    const top = at(0, 0) + (at(1, 0) - at(0, 0)) * u;
    const bottom = at(0, 1) + (at(1, 1) - at(0, 1)) * u;
    return top + (bottom - top) * v;
  };
}

/** White-on-black SVG as a 0..1 map. */
async function rasterize(svg, size, blur = 0) {
  let image = sharp(Buffer.from(svg)).resize(size, size).flatten({ background: "#000" }).greyscale();
  if (blur > 0) image = image.blur(blur);
  const { data, info } = await image.raw().toBuffer({ resolveWithObject: true });
  const map = new Float32Array(size * size);
  for (let i = 0; i < map.length; i++) map[i] = data[i * info.channels] / 255;
  return map;
}

function normalize([x, y, z]) {
  const length = Math.hypot(x, y, z);
  return [x / length, y / length, z / length];
}

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Turns light around a neutral level into a black or white pixel. */
function writeLight(pixels, index, light, coverage = 1) {
  const isBright = light > 0;
  const offset = index * 4;
  pixels[offset] = pixels[offset + 1] = pixels[offset + 2] = isBright ? 255 : 0;
  pixels[offset + 3] = Math.round(clamp(Math.abs(light)) * coverage * 255);
}

const save = (pixels, width, height, name, resize, alphaQuality = 92) =>
  sharp(pixels, { raw: { width, height, channels: 4 } })
    .resize(resize)
    .webp({ quality: 80, alphaQuality, effort: 6 })
    .toFile(path.join(OUT, name));

// --- Wax -----------------------------------------------------------------------------------------

const WAX_SIZE = 1100;
const KEY_LIGHT = normalize([-0.55, -0.7, 0.62]);
const FILL_LIGHT = normalize([0.75, 0.35, 0.55]);
const EYE = [0, 0, 1];

async function renderSeal(name, motif, seed) {
  const size = WAX_SIZE;
  const noise = createNoise(seed);
  const height = new Float32Array(size * size);
  const cover = new Float32Array(size * size);
  // Two blurs: a soft slope around the motif, and a crisp shoulder on top of it
  const soft = await rasterize(motif, size, 9);
  const crisp = await rasterize(motif, size, 2.2);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const index = y * size + x;
      const dx = (x / size - 0.5) * 2;
      const dy = (y / size - 0.5) * 2;
      const angle = Math.atan2(dy, dx);
      const radius = Math.hypot(dx, dy);
      // The wax that oozed out from under the stamp is uneven
      const ooze =
        0.865 +
        0.055 * (noise(Math.cos(angle) * 1.9 + 9, Math.sin(angle) * 1.9 + 9) - 0.5) * 2 +
        0.03 * (noise(Math.cos(angle) * 5 + 40, Math.sin(angle) * 5 + 40) - 0.5) * 2;
      const stamp = 0.655 + 0.008 * (noise(Math.cos(angle) * 3 + 70, Math.sin(angle) * 3 + 70) - 0.5);
      const inside = ooze - radius;
      cover[index] = smooth(0, 0.012, inside);
      const across = clamp((radius - stamp) / (ooze - stamp));
      // Rounded lip outside the stamp, flat floor inside it
      const lip = Math.sqrt(Math.max(0, 1 - (2 * across - 1) ** 2)) * 62;
      const wall = smooth(stamp - 0.028, stamp + 0.01, radius);
      const floor = 26 + 3 * Math.cos(radius * 2.2);
      const ring = 7 * smooth(0.014, 0.004, Math.abs(radius - 0.585));
      const relief = 13 * soft[index] + 9 * crisp[index];
      const grain = (noise(x / 38, y / 38) - 0.5) * 3.4 + (noise(x / 7, y / 7) - 0.5) * 0.5;
      height[index] = (1 - wall) * (floor + ring + relief) + wall * (24 + lip) + grain;
    }
  }

  // A smooth wax surface has no pixel-sharp steps
  const blurred = await blurMap(height, size, 1.6, 110);
  const occlusion = await blurMap(height, size, 22, 110);

  const pixels = Buffer.alloc(size * size * 4);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const index = y * size + x;
      if (cover[index] === 0) continue;
      const slopeX = (blurred[index + 1] - blurred[index - 1]) * 0.62;
      const slopeY = (blurred[index + size] - blurred[index - size]) * 0.62;
      const normal = normalize([-slopeX, -slopeY, 1]);
      const diffuse = Math.max(0, dot(normal, KEY_LIGHT));
      const half = normalize([KEY_LIGHT[0], KEY_LIGHT[1], KEY_LIGHT[2] + 1]);
      const gloss = Math.max(0, dot(normal, half)) ** 58;
      const sheen = Math.max(0, dot(normal, half)) ** 9;
      const rim = Math.max(0, dot(normal, normalize([FILL_LIGHT[0], FILL_LIGHT[1], FILL_LIGHT[2] + 1]))) ** 26;
      const cavity = clamp((occlusion[index] - blurred[index]) / 26, -0.4, 1);
      const facing = dot(normal, EYE);
      const light =
        (diffuse - 0.62) * 0.95 + gloss * 0.62 + sheen * 0.12 + rim * 0.16 - cavity * 0.34 - (1 - facing) * 0.2;
      writeLight(pixels, index, light * 0.92, cover[index]);
    }
  }
  await save(pixels, size, size, `seal-${name}.webp`, 420);
  if (name !== "blank") return;
  // The outline every seal shares, to cut the couple's color to shape
  const shape = Buffer.alloc(size * size * 4);
  for (let i = 0; i < cover.length; i++) shape[i * 4 + 3] = Math.round(cover[i] * 255);
  await save(shape, size, size, "seal-shape.webp", 420);
}

/** Blurs a height map through an 8-bit-safe 16-bit image. */
async function blurMap(map, size, sigma, range) {
  const source = Buffer.alloc(map.length * 2);
  for (let i = 0; i < map.length; i++) {
    source.writeUInt16LE(Math.round(clamp((map[i] + 8) / range) * 65535), i * 2);
  }
  const { data } = await sharp(new Uint16Array(source.buffer, source.byteOffset, map.length), {
    raw: { width: size, height: size, channels: 1 },
  })
    .toColourspace("grey16")
    .blur(sigma)
    .raw({ depth: "ushort" })
    .toBuffer({ resolveWithObject: true });
  const result = new Float32Array(map.length);
  const step = data.length / 2 / map.length;
  for (let i = 0; i < map.length; i++) {
    result[i] = (data.readUInt16LE(i * step * 2) / 65535) * range - 8;
  }
  return result;
}

const svg = (body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 -100 200 200" fill="#fff">${body}</svg>`;
const centered = (text, font, size, y) =>
  `<text text-anchor="middle" y="${y}" font-family="${font}" font-size="${size}">${text}</text>`;

/** Two leafy sprigs meeting at the bottom. */
function wreath() {
  const leaves = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const angle = Math.PI / 2 - side * (0.2 + i * 0.27);
      for (const lean of [-1, 1]) {
        const radius = 43;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        const direction = (angle * 180) / Math.PI - side * 90 + lean * 34 * side;
        leaves.push(
          `<path transform="translate(${x} ${y}) rotate(${direction}) scale(${1 - i * 0.045})" d="M0 0C4-4.6 10-4.4 14.5 0 10 4 4 3.6 0 0Z"/>`,
        );
      }
    }
    leaves.push(
      `<path fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" d="M0 43A43 43 0 0 ${side > 0 ? 0 : 1} ${side * 31} -30"/>`,
    );
  }
  return leaves.join("");
}

const SEALS = {
  joy: svg(centered(DOUBLE_JOY_CHAR, "Noto Serif CJK SC", 78, 27)),
  ampersand: svg(centered("&amp;", "Playfair Display, Georgia, serif", 92, 31)),
  wreath: svg(
    `${wreath()}<path transform="translate(0 -1) scale(1.15)" d="M0 17C-13 7-19 1-19-8-19-14-14-18-9-18-5-18-2-16 0-12 2-16 5-18 9-18 14-18 19-14 19-8 19 1 13 7 0 17Z"/>`,
  ),
  blank: svg(wreath()),
};

// --- Paper and silk ------------------------------------------------------------------------------

/** Cotton paper: soft hills, crossing fibers and a fine tooth. Tiles. */
async function renderPaper() {
  const size = 512;
  const noise = createNoise(11);
  const height = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const at = (cells) => noise((x / size) * cells, (y / size) * cells, cells);
      height[y * size + x] = at(24) * 1.6 + at(80) * 0.9 + at(170) * 0.8 + at(256) * 0.7;
    }
  }
  // Fibers: short curved hairs, drawn wrapping around the edges
  const random = mulberry(5);
  for (let i = 0; i < 420; i++) {
    let x = random() * size;
    let y = random() * size;
    let angle = random() * Math.PI * 2;
    const strength = 0.25 + random() * 0.55;
    for (let step = 0; step < 14 + random() * 46; step++) {
      const index = (Math.floor(y + size) % size) * size + (Math.floor(x + size) % size);
      height[index] += strength;
      angle += (random() - 0.5) * 0.32;
      x += Math.cos(angle);
      y += Math.sin(angle);
    }
  }
  const pixels = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const at = (dx, dy) => height[((y + dy + size) % size) * size + ((x + dx + size) % size)];
      const slope = at(1, 1) - at(-1, -1) + (at(1, 0) - at(-1, 0)) * 0.6;
      writeLight(pixels, y * size + x, clamp(slope * 0.034, -0.09, 0.2));
    }
  }
  await save(pixels, size, size, "paper.webp", 320, 30);
}

function mulberry(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One repeat of the weave: a peony roundel, with clouds around it. */
function brocadeMotif() {
  const petals = (count, radius, length, width, turn = 0) =>
    Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * 360 + turn;
      return `<path transform="rotate(${angle}) translate(0 ${-radius})" d="M0 ${length * 0.35}C${-width} ${length * 0.2} ${-width * 1.15} ${-length * 0.55} ${-width * 0.35} ${-length * 0.72}Q0 ${-length * 0.5} ${width * 0.35} ${-length * 0.72}C${width * 1.15} ${-length * 0.55} ${width} ${length * 0.2} 0 ${length * 0.35}Z"/>`;
    }).join("");
  const flower = `<g stroke="#000" stroke-width="1.5">${petals(8, 23, 21, 11)}${petals(8, 14, 17, 8.500, 22.5)}${petals(5, 6, 12, 6)}<circle r="4.500"/></g>`;
  const cloud = (x, y, flip = 1) =>
    `<g transform="translate(${x} ${y}) scale(${flip} 1)" fill="none" stroke="#fff" stroke-width="2.500" stroke-linecap="round"><path d="M-19 5C-25 5-25-4-18-4-17-12-5-12-4-5 0-10 9-8 8-1 15-3 19 5 12 6Q0 8-19 5"/><path d="M-12 1C-12-4-6-4-6 0M2 1C2-3 7-2 6 1"/><path d="M12 6C20 8 26 5 29 1"/></g>`;
  const wrap = [-100, 0, 100];
  const tile = `${flower}<circle r="42" fill="none" stroke="#fff" stroke-width="1.600"/><circle r="45.500" fill="none" stroke="#fff" stroke-width=".8"/>`;
  const at = (x, y) => `<g transform="translate(${x} ${y}) scale(.62)">${tile}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="#fff">${[
    at(25, 25),
    at(75, 75),
    ...wrap.flatMap((dx) => [cloud(75 + dx, 25).replace("scale(1 1)", "scale(.62 .62)"), cloud(25 + dx, 75).replace("scale(1 1)", "scale(-.62 .62)")]),
  ].join("")}</svg>`;
}

/** Silk brocade: the pattern floats in satin over a twill ground. Tiles. */
async function renderSilk() {
  const size = 640;
  const motif = await rasterize(brocadeMotif(), size, 0.9);
  const relief = await rasterize(brocadeMotif(), size, 3);
  const noise = createNoise(23);
  const pixels = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const at = (map, dx, dy) => map[((y + dy + size) % size) * size + ((x + dx + size) % size)];
      const figure = at(motif, 0, 0);
      // Twill runs diagonally; satin threads run flat and catch the light together
      const twill = Math.sin(((x + y) * Math.PI * 2) / 6) * 0.055 + Math.sin((y * Math.PI * 2) / 3) * 0.018;
      const satin = Math.sin((y * Math.PI * 2) / 3) * 0.035 + (noise((x / size) * 9, (y / size) * 180, 180) - 0.5) * 0.05;
      const edge = (at(relief, 2, 2) - at(relief, -2, -2)) * -0.42;
      const light = (1 - figure) * (twill * 0.7 - 0.05) + figure * (0.1 + satin) + edge * 0.34;
      writeLight(pixels, y * size + x, light);
    }
  }
  await save(pixels, size, size, "silk.webp", 400, 45);
}

/** The double joy alone, as a shape for themes to fill with any color or metal. */
async function renderJoy() {
  const glyph = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><text x="150" y="252" text-anchor="middle" font-family="Noto Serif CJK SC" font-weight="600" font-size="290">囍</text></svg>`;
  await sharp(Buffer.from(glyph)).resize(300).webp({ alphaQuality: 90 }).toFile(path.join(OUT, "joy.webp"));
}

// --- Mirror frame and pearls -----------------------------------------------------------------------

/** An oval frame carved and gilded like an old mirror's. Its middle is empty. */
async function renderFrame() {
  const width = 1000;
  const height = 1333;
  const noise = createNoise(47);
  const relief = new Float32Array(width * height);
  const cover = new Float32Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const index = y * width + x;
      const dx = (x / width - 0.5) * 360;
      const dy = (y / height - 0.5) * 480;
      const angle = Math.atan2(dy / 208, dx / 152);
      // Distance from the middle line of the molding, in drawing units
      const radius = Math.hypot(dx / 152, dy / 208);
      const away = (radius - 1) * 170;
      const body = smooth(-24, -22.5, away) * smooth(20, 18.5, away);
      cover[index] = body;
      const cove = 11 * Math.sqrt(Math.max(0, 1 - ((away - 6) / 13) ** 2)) + 7 * Math.sqrt(Math.max(0, 1 - ((away + 19) / 5) ** 2));
      const along = angle * 176;
      const bead = Math.hypot(((((along % 8.6) + 8.6) % 8.6) - 4.3) / 1, away + 10.5);
      const beads = 7.5 * Math.sqrt(Math.max(0, 1 - (bead / 3.8) ** 2));
      const flutes = 1.6 * Math.max(0, Math.sin(along / 2.6 + away * 0.24)) * smooth(-6, 0, away) * smooth(18, 12, away);
      const patina = (noise(x / 26, y / 26) - 0.5) * 1.3 + (noise(x / 5, y / 5) - 0.5) * 0.45;
      relief[index] = body * (4 + cove + beads + flutes) + patina;
    }
  }
  const pixels = Buffer.alloc(width * height * 4);
  for (let y = 2; y < height - 2; y++) {
    for (let x = 2; x < width - 2; x++) {
      const index = y * width + x;
      if (cover[index] === 0) continue;
      const slopeX = (relief[index + 2] - relief[index - 2]) * 0.52;
      const slopeY = (relief[index + 2 * width] - relief[index - 2 * width]) * 0.52;
      const normal = normalize([-slopeX, -slopeY, 1]);
      const half = normalize([KEY_LIGHT[0], KEY_LIGHT[1], KEY_LIGHT[2] + 1]);
      const diffuse = Math.max(0, dot(normal, KEY_LIGHT));
      const gloss = Math.max(0, dot(normal, half)) ** 34;
      // Metal mirrors the room: a bright band from the window, a dark one from the floor
      const band = smooth(0.1, 0.5, -normal[1]) * 0.24 - smooth(0.15, 0.62, normal[1]) * 0.42;
      const depth = clamp((9 - relief[index]) / 9) * 0.34;
      writeLight(pixels, index, (diffuse - 0.6) * 0.8 + gloss * 0.6 + band - depth, cover[index]);
    }
  }
  await save(pixels, width, height, "frame.webp", 640, 85);
  const shape = Buffer.alloc(width * height * 4);
  for (let i = 0; i < cover.length; i++) shape[i * 4 + 3] = Math.round(cover[i] * 255);
  await save(shape, width, height, "frame-shape.webp", 640);
}

/** A string of pearls hanging in a soft double curve. */
async function renderPearls() {
  const width = 1100;
  const height = 700;
  const pixels = Buffer.alloc(width * height * 4);
  const strands = [
    { from: [40, 30], to: [1050, 90], sag: 470, radius: 15 },
    { from: [40, 30], to: [1050, 90], sag: 300, radius: 12.5 },
  ];
  const pearls = strands.flatMap(({ from, to, sag, radius }) => {
    const at = (t) => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t + 4 * sag * t * (1 - t) * (0.92 + 0.16 * t)];
    const found = [];
    let last = null;
    for (let step = 0; step <= 6000; step++) {
      const point = at(step / 6000);
      if (last && Math.hypot(point[0] - last[0], point[1] - last[1]) < radius * 1.96) continue;
      found.push([...point, radius]);
      last = point;
    }
    return found;
  });
  const put = (x, y, color, alpha) => {
    if (x < 0 || y < 0 || x >= width || y >= height || alpha <= 0) return;
    const offset = (y * width + x) * 4;
    const below = pixels[offset + 3] / 255;
    const total = alpha + below * (1 - alpha);
    for (let c = 0; c < 3; c++) {
      pixels[offset + c] = Math.round((color[c] * alpha + pixels[offset + c] * below * (1 - alpha)) / total);
    }
    pixels[offset + 3] = Math.round(total * 255);
  };
  for (const [cx, cy, radius] of pearls) {
    // A soft shadow down and to the right
    for (let y = -2 * radius; y <= 2 * radius; y++) {
      for (let x = -2 * radius; x <= 2 * radius; x++) {
        put(Math.round(cx + x + radius * 0.4), Math.round(cy + y + radius * 0.6), [60, 45, 35], 0.2 * smooth(radius * 1.7, radius * 0.5, Math.hypot(x, y)));
      }
    }
  }
  for (const [cx, cy, radius] of pearls) {
    for (let y = Math.floor(cy - radius - 1); y <= cy + radius + 1; y++) {
      for (let x = Math.floor(cx - radius - 1); x <= cx + radius + 1; x++) {
        const nx = (x - cx) / radius;
        const ny = (y - cy) / radius;
        const flat = nx * nx + ny * ny;
        const normal = [nx, ny, Math.sqrt(Math.max(0, 1 - flat))];
        const diffuse = Math.max(0, dot(normal, KEY_LIGHT));
        const half = normalize([KEY_LIGHT[0], KEY_LIGHT[1], KEY_LIGHT[2] + 1]);
        const gloss = Math.max(0, dot(normal, half)) ** 60;
        const bounce = Math.max(0, dot(normal, normalize([0.5, 0.75, 0.1]))) ** 3;
        const level = 0.5 + diffuse * 0.52 + bounce * 0.22;
        // Mother of pearl: rose toward the rim, green-blue in between
        const tint = [1 + 0.02 * nx, 0.965 - 0.05 * flat, 0.93 + 0.05 * ny - 0.02 * flat];
        put(x, y, tint.map((c) => clamp(level * c + gloss * 0.9) * 255), smooth(1.02, 0.94, Math.sqrt(flat)));
      }
    }
  }
  await save(pixels, width, height, "pearls.webp", 640, 85);
}

// --- Light through leaves ------------------------------------------------------------------------

/** Shadows of a branch near the wall and of others further away, the way late sun draws them. */
async function renderLeafShadow() {
  const width = 900;
  const height = 1500;
  const random = mulberry(29);
  const leaf = (x, y, angle, length) =>
    `<path transform="translate(${x} ${y}) rotate(${angle})" d="M0 0C${length * 0.16} ${-length * 0.24} ${length * 0.6} ${-length * 0.27} ${length} 0C${length * 0.58} ${length * 0.17} ${length * 0.2} ${length * 0.2} 0 0Z"/>`;
  const branch = (x, y, angle, count, step, length) => {
    const parts = [];
    let heading = angle;
    let trail = `M${x} ${y}`;
    for (let i = 0; i < count; i++) {
      heading += (random() - 0.44) * 11;
      x += Math.cos((heading * Math.PI) / 180) * step;
      y += Math.sin((heading * Math.PI) / 180) * step;
      trail += `L${x} ${y}`;
      const size = length * (0.5 + random() * 0.75) * (1 - (i / count) * 0.3);
      // Alternate, like a real twig: never two leaves at the same height
      const side = i % 2 === 0 ? 1 : -1;
      parts.push(leaf(x, y, heading + side * (24 + random() * 48), size));
      if (random() > 0.55) parts.push(leaf(x, y, heading - side * (30 + random() * 60), size * 0.75));
      if (i % 4 === 2) parts.push(leaf(x, y, heading + (random() - 0.5) * 40, size * 0.8));
    }
    parts.push(leaf(x, y, heading, length * 0.7));
    return `${parts.join("")}<path d="${trail}" fill="none" stroke="#fff" stroke-width="5"/>`;
  };
  const layer = async (body, blur, strength) => {
    const { data, info } = await sharp(
      Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" fill="#fff">${body}</svg>`),
    )
      .flatten({ background: "#000" })
      .greyscale()
      .blur(blur)
      .raw()
      .toBuffer({ resolveWithObject: true });
    return { at: (i) => (data[i * info.channels] / 255) * strength };
  };
  const layers = await Promise.all([
    layer(branch(-60, 30, 32, 12, 66, 175) + branch(-90, 470, 8, 7, 64, 160) + branch(980, -40, 122, 10, 70, 180), 9, 0.4),
    layer(branch(-60, -60, 48, 14, 92, 250) + branch(960, 260, 152, 10, 88, 250) + branch(980, 760, 200, 8, 84, 230), 26, 0.36),
  ]);
  const pixels = Buffer.alloc(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    const x = i % width;
    const y = Math.floor(i / width);
    // Melts away toward the bottom, where there is text to read
    const fade = 1 - smooth(0.5, 1, y / height);
    const shade = 1 - layers.reduce((light, item) => light * (1 - item.at(i)), 1);
    pixels[i * 4] = 74;
    pixels[i * 4 + 1] = 58;
    pixels[i * 4 + 2] = 44;
    pixels[i * 4 + 3] = Math.round(clamp(shade * fade * (1 - 0.25 * (x / width))) * 255);
  }
  await sharp(pixels, { raw: { width, height, channels: 4 } })
    .resize(600)
    .webp({ quality: 60, alphaQuality: 96, effort: 6 })
    .toFile(path.join(OUT, "leaf-shadow.webp"));
}

/** Flakes of gold leaf caught under the lacquer. Tiles. */
async function renderGoldLeaf() {
  const size = 480;
  const random = mulberry(41);
  const flakes = Array.from({ length: 230 }, () => {
    const [x, y] = [random() * size, random() * size];
    const reach = 0.7 + random() ** 4 * 7;
    const points = Array.from({ length: 6 }, (_, i) => {
      const angle = (i / 6) * Math.PI * 2 + random() * 0.8;
      const r = reach * (0.45 + random() * 0.7);
      return [Math.cos(angle) * r, Math.sin(angle) * r];
    });
    const color = ["#f6dc98", "#d9ab57", "#b9852f", "#fff0c2"][Math.floor(random() * 4)];
    const opacity = (0.25 + random() * 0.65).toFixed(2);
    // A flake on an edge continues on the opposite side
    return [-size, 0, size]
      .flatMap((dx) => [-size, 0, size].map((dy) => [x + dx, y + dy]))
      .filter(([cx, cy]) => cx > -9 && cy > -9 && cx < size + 9 && cy < size + 9)
      .map(([cx, cy]) => `<polygon fill="${color}" opacity="${opacity}" points="${points.map(([px, py]) => `${(cx + px).toFixed(1)},${(cy + py).toFixed(1)}`).join(" ")}"/>`)
      .join("");
  }).join("");
  await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">${flakes}</svg>`))
    .webp({ quality: 70, alphaQuality: 80, effort: 6 })
    .toFile(path.join(OUT, "gold-leaf.webp"));
}

/** A shape whose rim bleeds into the paper like wet ink: `reach` gives its distance to the rim, 0 at the rim. */
async function renderInk(name, seed, { width, height, reach, bleed }) {
  const noise = createNoise(seed);
  const pixels = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const rough =
        (noise(x / (width / 8), y / (width / 8)) - 0.5) * 1.1 + (noise(x / (width / 24), y / (width / 24)) - 0.5) * 0.55 + (noise(x / (width / 70), y / (width / 70)) - 0.5) * 0.22;
      const depth = reach(x / width, y / height) / bleed + rough;
      const wet = Math.min(1, Math.max(0, depth * 2.2));
      pixels[(y * width + x) * 4 + 3] = Math.round(255 * wet * (0.93 + 0.07 * noise(x / 9, y / 9)));
    }
  }
  await sharp(pixels, { raw: { width, height, channels: 4 } })
    .webp({ quality: 60, alphaQuality: 80, effort: 6 })
    .toFile(path.join(OUT, `${name}.webp`));
}

const renderInkEdge = () =>
  renderInk("ink-edge", 77, {
    width: 480,
    height: 600,
    reach: (x, y) => Math.min(x, 1 - x, y, 1 - y) - 0.055,
    bleed: 0.09,
  });

const renderInkDrop = () =>
  renderInk("ink-drop", 91, { width: 1000, height: 1000, reach: (x, y) => 0.36 - Math.hypot(x - 0.5, y - 0.5), bleed: 0.16 });

const { mkdir } = await import("node:fs/promises");
await mkdir(OUT, { recursive: true });
await Promise.all([
  ...Object.entries(SEALS).map(([name, motif], index) => renderSeal(name, motif, 31)),
  renderPaper(),
  renderSilk(),
  renderJoy(),
  renderFrame(),
  renderPearls(),
  renderLeafShadow(),
  renderGoldLeaf(),
  renderInkEdge(),
  renderInkDrop(),
]);
