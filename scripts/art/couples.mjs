/**
 * Draws the two illustrated couples and their trees, for invitations without wedding photos.
 *
 *   node scripts/art/couples.mjs
 */
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const sharp = createRequire(path.join(ROOT, "apps/web/package.json"))("sharp");

function createRandom(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SKIN = "#fbdcc8";
const SKIN_SHADE = "#f0b9a0";
const INK = "#4a2c26";

/** A smiling face: closed eyes, a small mouth, warm cheeks. `tilt` leans the head. */
const face = (x, y, tilt, { lashes = false } = {}) => `
  <g transform="translate(${x} ${y}) rotate(${tilt})">
    <ellipse cx="-38" cy="20" rx="17" ry="11" fill="#f39c8d" opacity=".55" filter="url(#soft)"/>
    <ellipse cx="38" cy="20" rx="17" ry="11" fill="#f39c8d" opacity=".55" filter="url(#soft)"/>
    <g fill="none" stroke="${INK}" stroke-width="4.2" stroke-linecap="round">
      <path d="M-35 3Q-25 -9 -15 3M15 3Q25 -9 35 3"/>
      <path d="M-8 25Q0 33 8 25" stroke="#b3463f"/>
      <path d="M-37 -20Q-27 -26 -16 -22M16 -22Q27 -26 37 -20" stroke-width="3.2" opacity=".75"/>
      ${lashes ? '<path d="M-36 2L-42 -3M36 2L42 -3" stroke-width="3"/>' : ""}
    </g>
    <path d="M-2 10Q2 15 4 10" fill="none" stroke="${SKIN_SHADE}" stroke-width="3" stroke-linecap="round"/>
  </g>`;

const head = (x, y, tilt) => `
  <g transform="translate(${x} ${y}) rotate(${tilt})">
    <ellipse cx="-68" cy="10" rx="13" ry="17" fill="${SKIN}"/><ellipse cx="68" cy="10" rx="13" ry="17" fill="${SKIN}"/>
    <path d="M-69 -8C-70 44 -38 74 0 74 38 74 70 44 69 -8 68 -56 40 -78 0 -78S-68 -56 -69 -8Z" fill="url(#skin)"/>
  </g>`;

const DEFS = `<defs>
  <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
  <filter id="wash" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter>
  <linearGradient id="skin" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="#ffe9da"/><stop offset="1" stop-color="#f8cfb8"/></linearGradient>
  <linearGradient id="hairM" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#5a3a30"/><stop offset="1" stop-color="#2f1b18"/></linearGradient>
  <linearGradient id="hairF" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#7a4b38"/><stop offset="1" stop-color="#452720"/></linearGradient>
  <linearGradient id="suit" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4b4a58"/><stop offset="1" stop-color="#2b2a35"/></linearGradient>
  <linearGradient id="gown" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffdf9"/><stop offset=".6" stop-color="#fbf0ea"/><stop offset="1" stop-color="#ecd6d0"/></linearGradient>
  <linearGradient id="veil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity=".25"/></linearGradient>
  <linearGradient id="navy" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b5472"/><stop offset="1" stop-color="#1f3148"/></linearGradient>
  <linearGradient id="red" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d04038"/><stop offset="1" stop-color="#8f1a20"/></linearGradient>
</defs>`;

/** Small flowers, for a bouquet or for hair. */
function blossoms(list) {
  return list
    .map(([x, y, r, fill, heart = "#f0b64c"]) => {
      const petals = Array.from({ length: 5 }, (_, i) => {
        const angle = (i / 5) * Math.PI * 2 - Math.PI / 2;
        return `<ellipse cx="${x + Math.cos(angle) * r * 0.55}" cy="${y + Math.sin(angle) * r * 0.55}" rx="${r * 0.52}" ry="${r * 0.44}" transform="rotate(${(angle * 180) / Math.PI} ${x + Math.cos(angle) * r * 0.55} ${y + Math.sin(angle) * r * 0.55})"/>`;
      }).join("");
      return `<g fill="${fill}" stroke="#7a2e2e" stroke-opacity=".18" stroke-width="1.5">${petals}</g><circle cx="${x}" cy="${y}" r="${r * 0.2}" fill="${heart}"/>`;
    })
    .join("");
}

const leafSpray = (x, y, angle, scale, fill) =>
  `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})" fill="${fill}">${[0, 1, 2]
    .map((i) => `<path d="M${i * 11} 0C${i * 11 + 4} -14 ${i * 11 + 18} -17 ${i * 11 + 27} -13 ${i * 11 + 21} -3 ${i * 11 + 9} 1 ${i * 11} 0ZM${i * 11} 0C${i * 11 + 4} 14 ${i * 11 + 18} 17 ${i * 11 + 27} 13 ${i * 11 + 21} 3 ${i * 11 + 9} -1 ${i * 11} 0Z"/>`)
    .join("")}</g>`;

/** Suit and gown, hand in hand. */
const MODERN = `
  <ellipse cx="330" cy="826" rx="265" ry="17" fill="#5a2a24" opacity=".2" filter="url(#soft)"/>
  <!-- veil behind her -->
  <path d="M432 170C530 190 560 330 575 500 588 640 612 740 640 800 560 822 470 800 420 760Z" fill="url(#veil)"/>
  <!-- groom -->
  <path d="M158 600L150 806Q180 818 212 808L226 640 240 808Q272 818 300 806L292 600Z" fill="#2c2b36"/>
  <path d="M146 802Q142 826 164 826H214V806ZM240 806V826H292Q312 826 304 802Z" fill="#17161c"/>
  <path d="M168 334C128 346 100 440 106 596L144 602C142 530 150 470 172 420Z" fill="url(#suit)"/>
  <path d="M150 340Q226 312 302 340C322 420 320 540 312 636Q226 656 138 636C130 540 130 420 150 340Z" fill="url(#suit)"/>
  <path d="M196 326L226 430 258 326Q226 312 196 326Z" fill="#fffaf5"/>
  <path d="M196 324C182 344 178 372 184 396L226 470 268 396C274 372 270 344 256 324L226 430Z" fill="#3b3a47"/>
  <path d="M226 430V640" stroke="#1e1d26" stroke-width="3" fill="none" opacity=".6"/>
  <circle cx="238" cy="506" r="4.5" fill="#d9c08f"/><circle cx="238" cy="548" r="4.5" fill="#d9c08f"/>
  <path d="M226 350C212 338 200 340 200 352S212 368 226 356C240 368 252 366 252 354S240 338 226 350Z" fill="#8f2430"/>
  <circle cx="226" cy="353" r="5" fill="#6d1822"/>
  <circle cx="125" cy="604" r="17" fill="${SKIN}"/>
  ${blossoms([[272, 402, 15, "#fff3f0"]])}
  ${leafSpray(270, 414, 78, 0.55, "#7f9a78")}
  <!-- groom's head -->
  <path d="M206 296H248V336Q226 350 206 336Z" fill="${SKIN_SHADE}"/>
  <path d="M146 226C138 130 186 104 232 106 290 108 316 146 304 232L290 180H160Z" fill="url(#hairM)"/>
  ${head(228, 230, 4)}
  <path d="M150 214C140 146 178 100 236 100 292 102 318 150 302 216 298 190 290 172 276 160 250 176 214 180 190 168 170 178 156 192 150 214Z" fill="url(#hairM)"/>
  <path d="M190 128C212 112 246 112 266 124" stroke="#8a6252" stroke-width="6" stroke-linecap="round" fill="none" opacity=".5"/>
  ${face(230, 238, 4)}
  <!-- bride -->
  <path d="M352 560C318 640 280 730 262 806 330 836 520 838 602 806 576 710 520 620 480 556Z" fill="url(#gown)"/>
  <path d="M356 640C340 700 322 760 316 816M420 600C420 680 418 760 424 826M470 620C492 690 516 760 530 818" stroke="#e2c4bd" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>
  <path d="M286 760C360 792 500 794 588 762L602 806C520 838 330 836 262 806Z" fill="#fff" opacity=".55"/>
  <path d="M356 404C346 470 346 520 352 566Q416 588 480 560C486 510 484 456 474 402Q446 424 416 408 386 424 356 404Z" fill="url(#gown)"/>
  <path d="M356 404Q386 424 416 408 446 424 474 402" fill="none" stroke="#e7c9c0" stroke-width="4"/>
  <path d="M352 562Q416 586 480 558" stroke="#d8a8a0" stroke-width="7" fill="none" stroke-linecap="round"/>
  <path d="M372 372Q416 356 460 372L474 404Q446 426 416 410 386 426 356 406Z" fill="${SKIN}"/>
  <path d="M398 336H436V376Q416 390 398 376Z" fill="${SKIN_SHADE}"/>
  <path d="M362 384C332 420 322 470 334 512L390 530 396 508 358 488C356 456 364 430 376 412Z" fill="url(#skin)"/>
  <path d="M470 384C502 424 512 474 496 516L438 532 432 508 470 488C472 456 466 430 456 412Z" fill="url(#skin)"/>
  <!-- hair behind her head, then the head -->
  <path d="M338 262C322 330 330 376 352 396 372 372 372 330 370 300ZM492 262C512 330 508 372 488 398 466 374 462 330 464 300Z" fill="url(#hairF)"/>
  ${head(416, 268, -5)}
  <path d="M336 276C320 172 362 134 418 134 476 134 514 176 498 278 492 240 476 214 452 196 420 218 382 226 354 222 344 238 338 254 336 276Z" fill="url(#hairF)"/>
  <path d="M372 164C396 148 432 146 456 158" stroke="#b98a70" stroke-width="6" stroke-linecap="round" fill="none" opacity=".55"/>
  <circle cx="342" cy="306" r="5" fill="#fffaf0"/><circle cx="486" cy="296" r="5" fill="#fffaf0"/>
  ${face(414, 276, -5, { lashes: true })}
  <path d="M356 168C392 128 452 128 486 172 540 220 560 320 566 420 540 340 510 250 474 200 440 170 396 164 356 168Z" fill="#fff" opacity=".5"/>
  ${leafSpray(372, 164, -28, 0.7, "#8fa886")}${leafSpray(456, 156, 18, 0.7, "#8fa886")}
  ${blossoms([[384, 152, 17, "#fff6f3"], [416, 143, 20, "#f9cfcb"], [449, 151, 17, "#fff6f3"]])}
  <!-- bouquet -->
  <path d="M404 540L396 604H434L428 540Z" fill="#87a07c"/>
  <path d="M396 584C376 610 372 640 380 664M432 584C452 606 456 632 450 656" stroke="#f3dcd6" stroke-width="7" fill="none" stroke-linecap="round"/>
  ${leafSpray(376, 520, 200, 1.05, "#7f9a78")}${leafSpray(456, 520, -20, 1.05, "#7f9a78")}${leafSpray(396, 566, 130, 0.9, "#93ad8a")}${leafSpray(440, 566, 50, 0.9, "#93ad8a")}
  ${blossoms([[388, 508, 24, "#fff6f0"], [444, 508, 24, "#fbd3cf"], [416, 488, 26, "#f4a9a6"], [396, 542, 25, "#f4a9a6"], [438, 544, 25, "#fff6f0"], [416, 522, 25, "#fbe3dc"]])}
  <circle cx="372" cy="546" r="13" fill="${SKIN}"/><circle cx="462" cy="546" r="13" fill="${SKIN}"/>`;

const cloud = (x, y, scale, color) =>
  `<g transform="translate(${x} ${y}) scale(${scale})" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" opacity=".75"><path d="M-24 8H26M-16 0A9 9 0 0 1 0 -8 11 11 0 0 1 20 -2M-4 0A5 5 0 1 0 4 -2"/></g>`;

/** Áo dài and khăn đóng, as in old paintings of a rước dâu. */
const TRADITIONAL = `
  <ellipse cx="320" cy="826" rx="225" ry="16" fill="#5a2a24" opacity=".2" filter="url(#soft)"/>
  <!-- groom -->
  <path d="M158 700L152 808H214L222 720 232 808H296L288 700Z" fill="#fbf4e8"/>
  <path d="M150 804Q144 826 168 826H214V806ZM232 806V826H284Q306 826 298 804Z" fill="#2a1a18"/>
  <path d="M170 336C112 352 78 480 94 598L160 604C152 530 160 460 182 410Z" fill="url(#navy)"/>
  <path d="M152 342Q226 316 300 342C326 460 332 620 322 760Q226 786 124 760C114 620 126 460 152 342Z" fill="url(#navy)"/>
  <path d="M226 336C240 380 288 392 296 396" stroke="#d8b46a" stroke-width="4" fill="none"/>
  <path d="M296 400C300 520 302 650 300 764" stroke="#182739" stroke-width="3" fill="none" opacity=".7"/>
  <path d="M200 322Q226 336 252 322V342Q226 354 200 342Z" fill="#2a3f5a" stroke="#d8b46a" stroke-width="3"/>
  ${cloud(182, 460, 1.1, "#d8b46a")}${cloud(262, 560, 1.1, "#d8b46a")}${cloud(170, 650, 1.1, "#d8b46a")}${cloud(254, 700, 0.9, "#d8b46a")}
  <circle cx="226" cy="430" r="28" fill="none" stroke="#d8b46a" stroke-width="3"/>
  <path d="M212 418H240M226 410V450M214 430H238M212 442H240" stroke="#d8b46a" stroke-width="3" stroke-linecap="round"/>
  <circle cx="130" cy="604" r="16" fill="${SKIN}"/>
  <path d="M206 294H248V330Q226 342 206 330Z" fill="${SKIN_SHADE}"/>
  <path d="M154 226C148 160 190 140 228 140S308 160 302 226L284 200H170Z" fill="url(#hairM)"/>
  ${head(228, 228, 4)}
  <path d="M150 180H306L303 232C290 206 170 200 154 232Z" fill="#33201c"/>
  <!-- khăn đóng -->
  <path d="M146 188C146 128 178 108 232 110 290 112 314 138 308 200 270 170 188 162 146 188Z" fill="#22344c"/>
  <path d="M148 172C184 146 270 152 308 182M150 156C184 130 268 134 306 164M160 138C190 120 262 122 298 146" stroke="#4a6485" stroke-width="5" fill="none" stroke-linecap="round"/>
  ${face(230, 240, 4)}
  <!-- bride -->
  <path d="M372 700L366 808H424L430 720 438 808H492L486 700Z" fill="#fff6ea"/>
  <path d="M364 806Q360 826 382 826H424V806ZM438 806V826H478Q500 826 494 806Z" fill="#b3282c"/>
  <path d="M360 398C330 460 316 540 322 604L378 606C372 540 378 480 392 446Z" fill="url(#red)"/>
  <path d="M480 398C514 460 530 540 522 604L468 606C472 540 466 480 454 446Z" fill="url(#red)"/>
  <path d="M366 388Q420 366 476 388C492 480 504 640 504 768Q424 792 336 768C340 640 350 480 366 388Z" fill="url(#red)"/>
  <path d="M420 384C432 420 470 430 478 434" stroke="#f0c877" stroke-width="4" fill="none"/>
  <path d="M396 362Q420 376 444 362V384Q420 396 396 384Z" fill="#a8242a" stroke="#f0c877" stroke-width="3"/>
  ${cloud(388, 700, 1, "#f0c877")}${cloud(462, 660, 1, "#f0c877")}${cloud(372, 480, 0.8, "#f0c877")}
  ${blossoms([[424, 730, 17, "#f6d48a", "#c0392b"], [380, 640, 13, "#f6d48a", "#c0392b"], [466, 728, 12, "#f6d48a", "#c0392b"]])}
  <path d="M402 338H438V370Q420 382 402 370Z" fill="${SKIN_SHADE}"/>
  <path d="M346 278C340 214 372 190 418 190S500 214 494 278L470 250H366Z" fill="url(#hairF)"/>
  ${head(420, 274, -5)}
  <path d="M346 262C350 226 384 214 420 214 458 214 490 228 494 262 480 246 454 236 420 252 386 238 358 246 346 262Z" fill="url(#hairF)"/>
  <!-- khăn vấn -->
  <path d="M338 246C328 160 372 134 418 134 470 134 514 162 504 250 494 206 460 190 420 190S352 204 338 246Z" fill="#a51f27"/>
  <path d="M344 220C352 176 384 160 420 160S490 178 498 222M356 188C372 158 392 148 420 148S470 160 486 190" stroke="#e8736a" stroke-width="5" fill="none" stroke-linecap="round" opacity=".75"/>
  <circle cx="420" cy="172" r="9" fill="#f6d48a"/><circle cx="394" cy="176" r="5.5" fill="#f6d48a"/><circle cx="446" cy="176" r="5.5" fill="#f6d48a"/>
  <path d="M350 318V336M490 308V326" stroke="#f0c877" stroke-width="3"/><circle cx="350" cy="340" r="6" fill="#f0c877"/><circle cx="490" cy="330" r="6" fill="#f0c877"/>
  ${face(418, 284, -5, { lashes: true })}
  <!-- she carries lotus -->
  <path d="M416 640C414 600 412 570 418 520M424 640C432 600 440 570 446 530M412 636C402 600 392 570 386 536" stroke="#7d9a6b" stroke-width="6" fill="none" stroke-linecap="round"/>
  <path d="M352 534C340 512 352 490 380 492 402 500 402 528 388 542 374 548 360 546 352 534Z" fill="#6f9468"/>
  <path d="M444 548C446 524 468 512 488 526 494 546 482 562 462 562Z" fill="#6f9468"/>
  <g stroke="#b9506a" stroke-width="2.5">
    <path d="M418 540C378 530 370 496 380 474 396 480 408 492 418 512 428 492 440 480 456 474 466 496 458 530 418 540Z" fill="#f7b7c3"/>
    <path d="M418 540C396 520 392 484 418 456 444 484 440 520 418 540Z" fill="#fde2e4"/>
    <path d="M418 540C392 540 372 526 366 508 390 504 410 516 418 540ZM418 540C444 540 464 526 470 508 446 504 426 516 418 540Z" fill="#fbd0d6"/>
  </g>
  <circle cx="378" cy="612" r="15" fill="${SKIN}"/><circle cx="466" cy="612" r="15" fill="${SKIN}"/>
  <path d="M322 594Q350 580 380 594L378 612Q350 622 324 610ZM468 594Q498 580 524 594L520 612Q494 622 466 610Z" fill="url(#red)"/>
  <path d="M384 604Q420 632 462 604L466 622Q420 648 380 622Z" fill="${SKIN}"/>`;

/** A crown of blossom or leaves over a trunk, painted in layers from dark to light. */
function tree({ seed, colors, shape }) {
  const random = createRandom(seed);
  const clusters = Array.from({ length: 46 }, () => {
    const angle = random() * Math.PI * 2;
    const reach = Math.sqrt(random());
    return [400 + Math.cos(angle) * reach * 330, 250 + Math.sin(angle) * reach * 185];
  });
  const base = clusters
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${40 + random() * 34}" fill="${colors[1]}" opacity=".55"/>`)
    .join("");
  const petals = Array.from({ length: 1500 }, (_, i) => {
    const [cx, cy] = clusters[Math.floor(random() * clusters.length)];
    const angle = random() * Math.PI * 2;
    const reach = Math.sqrt(random()) * 88;
    const x = cx + Math.cos(angle) * reach;
    const y = cy + Math.sin(angle) * reach;
    // Light from the top left
    const light = (0.62 - (y - 60) / 640 - (x - 60) / 2600 + random() * 0.45) * (colors.length - 1);
    const color = colors[Math.max(0, Math.min(colors.length - 1, Math.round((i / 1500) * 1.1 + light)))];
    return `<use href="#${shape}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${Math.floor(random() * 360)}) scale(${(0.6 + random() * 0.75).toFixed(2)})" fill="${color}"/>`;
  }).join("");
  const falling = Array.from({ length: 26 }, () => {
    const color = colors[1 + Math.floor(random() * (colors.length - 1))];
    return `<use href="#${shape}" transform="translate(${(40 + random() * 720).toFixed(1)} ${(470 + random() * 320).toFixed(1)}) rotate(${Math.floor(random() * 360)}) scale(${(0.5 + random() * 0.5).toFixed(2)})" fill="${color}"/>`;
  }).join("");
  return `<defs>
      <path id="petal" d="M0 -11C8 -13 12 -4 8 3 5 9 0 11 0 11S-5 9 -8 3C-12 -4 -8 -13 0 -11Z"/>
      <path id="maple" d="M0 15L1 5 11 8 8 3 16 -3 9 -4 11 -10 4 -6 0 -17 -4 -6 -11 -10 -9 -4 -16 -3 -8 3 -11 8 -1 5Z"/>
      <linearGradient id="bark"><stop offset="0" stop-color="#8c6250"/><stop offset="1" stop-color="#4d3029"/></linearGradient>
    </defs>
    <path d="M356 860C384 760 380 640 352 520 332 440 270 380 200 330L214 316C290 356 346 400 376 460 384 380 372 300 352 230L370 226C398 300 406 380 408 440 432 380 480 330 566 290L576 306C500 350 452 420 442 520 430 650 440 770 474 860Z" fill="url(#bark)"/>
    <g filter="url(#wash)">${base}</g>${petals}${falling}`;
}

async function save(name, width, height, content, outWidth) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${DEFS}${content}</svg>`;
  await sharp(Buffer.from(svg))
    .resize(outWidth)
    .webp({ quality: 86, alphaQuality: 90, effort: 6 })
    .toFile(path.join(ROOT, "apps/web/public/art", `${name}.webp`));
}

await Promise.all([
  save("couple-modern", 660, 850, MODERN, 560),
  save("couple-traditional", 600, 850, TRADITIONAL, 520),
  save("tree-cherry", 800, 870, tree({ seed: 5, shape: "petal", colors: ["#c9627a", "#e58a9c", "#f2a9b5", "#f9c6cc", "#fde4e4"] }), 760),
  save("tree-maple", 800, 870, tree({ seed: 9, shape: "maple", colors: ["#8c2f1c", "#c04a22", "#dd6b2c", "#eb9440", "#f6c46a"] }), 760),
  save("tree-apricot", 800, 870, tree({ seed: 12, shape: "petal", colors: ["#c98412", "#e9ab1f", "#f6c945", "#fbdd78", "#fff1b8"] }), 700),
]);
