/** Drawings of what falls at a Vietnamese wedding: flower petals, firecracker paper and gold foil. */

const SIZE = 96;

export type Sprite = HTMLCanvasElement;

export interface Material {
  front: Sprite;
  /** The shaded side, seen while it turns over. */
  back: Sprite;
}

function createSprite(paint: (context: CanvasRenderingContext2D) => void): Sprite {
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const context = canvas.getContext("2d");
  if (context) paint(context);
  return canvas;
}

function petal(tip: string, base: string, isNotched: boolean): Sprite {
  return createSprite((context) => {
    context.beginPath();
    context.moveTo(48, 92);
    context.bezierCurveTo(6, 70, 4, 18, 36, 7);
    if (isNotched) context.quadraticCurveTo(46, 6, 49, 17);
    context.quadraticCurveTo(54, 5, 64, 8);
    context.bezierCurveTo(94, 22, 88, 72, 48, 92);
    context.closePath();
    const color = context.createRadialGradient(48, 88, 6, 46, 46, 62);
    color.addColorStop(0, base);
    color.addColorStop(1, tip);
    context.fillStyle = color;
    context.fill();
    context.clip();
    // Veins fan out from where the petal was attached
    context.strokeStyle = base;
    context.globalAlpha = 0.22;
    for (const spread of [-34, -19, -6, 7, 20, 35]) {
      context.beginPath();
      context.moveTo(48, 92);
      context.quadraticCurveTo(48 + spread * 0.9, 58, 48 + spread, 14);
      context.stroke();
    }
    context.globalAlpha = 0.5;
    const light = context.createRadialGradient(34, 30, 2, 34, 30, 34);
    light.addColorStop(0, "#fff");
    light.addColorStop(1, "rgb(255 255 255 / 0)");
    context.fillStyle = light;
    context.fillRect(0, 0, SIZE, SIZE);
  });
}

function paper(light: string, dark: string): Sprite {
  return createSprite((context) => {
    const color = context.createLinearGradient(30, 10, 66, 86);
    color.addColorStop(0, light);
    color.addColorStop(0.5, dark);
    color.addColorStop(1, light);
    context.fillStyle = color;
    context.beginPath();
    context.moveTo(33, 12);
    context.lineTo(64, 16);
    context.lineTo(61, 85);
    context.lineTo(31, 80);
    context.closePath();
    context.fill();
  });
}

export interface Materials {
  petals: Material[];
  papers: Material[];
}

let cache: Materials | null = null;

export function getMaterials(): Materials {
  cache ??= {
    petals: [
      { front: petal("#fbd3dc", "#e58ba0", true), back: petal("#f3bccb", "#d67690", true) },
      { front: petal("#fde8ea", "#f0a9b6", false), back: petal("#f8d3d8", "#e596a6", false) },
      { front: petal("#e8637c", "#b01c3c", false), back: petal("#d14c67", "#8f1430", false) },
    ],
    papers: [
      { front: paper("#e8293f", "#b80d28"), back: paper("#b81a30", "#8c0a1e") },
      { front: paper("#f04a50", "#cf1830"), back: paper("#c22a3c", "#9c1024") },
      { front: paper("#fbe3a0", "#d9a441"), back: paper("#d8ab55", "#a97824") },
    ],
  };
  return cache;
}

export interface Pose {
  x: number;
  y: number;
  size: number;
  /** Radians around the three axes; the first two make it turn over in the air. */
  pitch: number;
  roll: number;
  spin: number;
  alpha: number;
}

/** `ratio` is the pixel ratio of the canvas. */
export function drawPaper(context: CanvasRenderingContext2D, ratio: number, material: Material, pose: Pose) {
  const across = Math.cos(pose.roll);
  const along = Math.cos(pose.pitch);
  const cos = Math.cos(pose.spin) * ratio;
  const sin = Math.sin(pose.spin) * ratio;
  // Never thinner than a sheet seen from its edge
  const width = Math.sign(across || 1) * Math.max(0.12, Math.abs(across));
  const height = Math.sign(along || 1) * Math.max(0.2, Math.abs(along));
  context.setTransform(cos * width, sin * width, -sin * height, cos * height, pose.x * ratio, pose.y * ratio);
  context.globalAlpha = pose.alpha;
  const half = pose.size / 2;
  context.drawImage(across * along >= 0 ? material.front : material.back, -half, -half, pose.size, pose.size);
}
