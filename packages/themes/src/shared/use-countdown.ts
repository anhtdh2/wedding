"use client";

import * as React from "react";

export interface CountdownUnit {
  label: string;
  value: number;
  /** Share of a full turn left, from 0 to 1. */
  progress: number;
}

function computeCountdown(targetIso: string): CountdownUnit[] {
  const seconds = Math.max(0, Math.floor((new Date(targetIso).getTime() - Date.now()) / 1000)) || 0;
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor(seconds / 3600) % 24;
  const minutes = Math.floor(seconds / 60) % 60;
  return [
    { label: "Ngày", value: days, progress: Math.min(1, days / 365) },
    { label: "Giờ", value: hours, progress: hours / 24 },
    { label: "Phút", value: minutes, progress: minutes / 60 },
    { label: "Giây", value: seconds % 60, progress: (seconds % 60) / 60 },
  ];
}

export function useCountdown(targetIso: string): CountdownUnit[] {
  const [units, setUnits] = React.useState(() => computeCountdown(targetIso));
  React.useEffect(() => {
    setUnits(computeCountdown(targetIso));
    const timer = setInterval(() => setUnits(computeCountdown(targetIso)), 1000);
    return () => clearInterval(timer);
  }, [targetIso]);
  return units;
}
