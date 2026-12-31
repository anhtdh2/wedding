"use client";

import * as React from "react";
import { onCelebrate } from "@/lib/celebrate";
import { drawPaper, getMaterials, type Material, type Pose } from "./paper";

const PIECES_PER_POPPER = 70;
const LIFE_SECONDS = 4.6;
const FADE_SECONDS = 1.1;
const GRAVITY = 620;
const MAX_RATIO = 1.5;

interface Piece extends Pose {
  material: Material;
  speedX: number;
  speedY: number;
  drag: number;
  turn: number;
  age: number;
}

const between = (low: number, high: number) => low + Math.random() * (high - low);

/** Listens for `celebrate()` and throws paper over the page. Costs nothing between two celebrations. */
export function PaperPoppers() {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    let pieces: Piece[] = [];
    let ratio = 1;
    let frame = 0;
    let last = 0;

    function tick(now: number) {
      const seconds = Math.min(0.04, (now - last) / 1000);
      last = now;
      context!.setTransform(1, 0, 0, 1, 0, 0);
      context!.clearRect(0, 0, canvas!.width, canvas!.height);
      pieces = pieces.filter((piece) => piece.age < LIFE_SECONDS && piece.y < window.innerHeight + 40);
      for (const piece of pieces) {
        piece.age += seconds;
        const slowing = Math.exp(-piece.drag * seconds);
        piece.speedX = piece.speedX * slowing + Math.sin(piece.age * piece.turn + piece.spin) * 60 * seconds;
        piece.speedY = piece.speedY * slowing + GRAVITY * seconds;
        piece.x += piece.speedX * seconds;
        piece.y += piece.speedY * seconds;
        piece.roll += piece.turn * 1.7 * seconds;
        piece.pitch += piece.turn * seconds;
        piece.alpha = Math.min(1, (LIFE_SECONDS - piece.age) / FADE_SECONDS);
        if (piece.alpha > 0) drawPaper(context!, ratio, piece.material, piece);
      }
      if (pieces.length > 0) frame = requestAnimationFrame(tick);
      else {
        frame = 0;
        canvas!.width = 0;
      }
    }

    const stop = onCelebrate((poppers) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const { petals, papers } = getMaterials();
      const materials = [...papers, ...papers, petals[0]!];
      const reach = Math.min(1, window.innerHeight / 900) * (window.innerWidth < 640 ? 0.8 : 1);
      if (!frame) {
        ratio = Math.min(MAX_RATIO, window.devicePixelRatio || 1);
        canvas.width = window.innerWidth * ratio;
        canvas.height = window.innerHeight * ratio;
      }
      for (const { x, y, angle } of poppers) {
        for (let index = 0; index < PIECES_PER_POPPER; index++) {
          const direction = ((angle + between(-24, 24)) * Math.PI) / 180;
          const speed = between(500, 2300) * reach;
          pieces.push({
            material: materials[index % materials.length]!,
            x,
            y,
            speedX: Math.cos(direction) * speed,
            speedY: -Math.sin(direction) * speed,
            drag: between(1.7, 3),
            turn: between(3, 10),
            size: between(11, 24),
            pitch: between(0, 6.28),
            roll: between(0, 6.28),
            spin: between(0, 6.28),
            alpha: 1,
            age: 0,
          });
        }
      }
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    });
    return () => {
      stop();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={0}
      height={0}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 h-full w-full"
    />
  );
}
