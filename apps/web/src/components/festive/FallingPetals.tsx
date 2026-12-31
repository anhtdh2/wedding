"use client";

import * as React from "react";
import { drawPaper, getMaterials, type Material, type Pose } from "./paper";

const MAX_RATIO = 1.5;
/** Pixels of window for each petal in the air. */
const AREA_PER_PETAL = 44_000;
const MAX_PETALS = 46;

interface Petal extends Pose {
  material: Material;
  /** 0 far away, 1 right in front of the visitor. */
  depth: number;
  fall: number;
  sway: number;
  phase: number;
  turn: number;
}

const between = (low: number, high: number) => low + Math.random() * (high - low);
const pick = <T,>(items: T[]): T => items[Math.floor(Math.random() * items.length)]!;

function createPetal(width: number, height: number): Petal {
  const { petals, papers } = getMaterials();
  const isPaper = Math.random() < 0.26;
  const depth = Math.random() ** 1.6;
  return {
    material: pick(isPaper ? papers : petals),
    depth,
    x: between(-40, width + 40),
    y: between(-height * 0.1, height),
    size: (isPaper ? 11 : 15) + depth * (isPaper ? 10 : 24),
    alpha: 0.45 + depth * 0.5,
    pitch: between(0, 6.28),
    roll: between(0, 6.28),
    spin: between(0, 6.28),
    fall: 16 + depth * 42,
    sway: between(10, 34),
    phase: between(0, 6.28),
    turn: between(0.35, 1.1),
  };
}

/** Petals and firecracker paper that keep drifting down behind the page, and stir when the pointer moves. */
export function FallingPetals({ density = 1 }: { density?: number }) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let ratio = 1;
    let petals: Petal[] = [];
    let wind = 0;
    let frame = 0;
    let last = 0;

    function draw() {
      context!.setTransform(1, 0, 0, 1, 0, 0);
      context!.clearRect(0, 0, canvas!.width, canvas!.height);
      for (const petal of petals) drawPaper(context!, ratio, petal.material, petal);
    }

    function tick(now: number) {
      const seconds = Math.min(0.05, (now - last) / 1000);
      last = now;
      wind *= 0.97;
      for (const petal of petals) {
        petal.phase += seconds * petal.turn;
        petal.y += petal.fall * seconds;
        petal.x += (Math.sin(petal.phase) * petal.sway + 7 + wind * (0.4 + petal.depth)) * seconds;
        petal.roll += seconds * petal.turn * 1.5;
        petal.pitch += seconds * petal.turn * 0.9;
        petal.spin += seconds * (0.15 + Math.cos(petal.phase) * 0.4);
        if (petal.y > height + 40) {
          petal.y = -40;
          petal.x = between(-40, width + 40);
        }
        if (petal.x > width + 60) petal.x = -50;
        else if (petal.x < -60) petal.x = width + 50;
      }
      draw();
      frame = requestAnimationFrame(tick);
    }

    function start() {
      cancelAnimationFrame(frame);
      if (isStill || document.hidden) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      ratio = Math.min(MAX_RATIO, window.devicePixelRatio || 1);
      canvas!.width = width * ratio;
      canvas!.height = height * ratio;
      const count = Math.min(MAX_PETALS, Math.round(((width * height) / AREA_PER_PETAL) * density));
      petals = Array.from({ length: count }, (_, index) => petals[index] ?? createPetal(width, height)).sort(
        (one, other) => one.depth - other.depth,
      );
      draw();
    }

    function blow(event: PointerEvent) {
      if (event.pointerType === "mouse") wind = Math.max(-160, Math.min(160, wind + event.movementX * 0.6));
    }

    resize();
    start();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", blow, { passive: true });
    document.addEventListener("visibilitychange", start);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", blow);
      document.removeEventListener("visibilitychange", start);
    };
  }, [density]);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />;
}
