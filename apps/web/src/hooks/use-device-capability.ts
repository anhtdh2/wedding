"use client";

import * as React from "react";

export function useDeviceCapability() {
  const [shouldReduceMotion, setShouldReduceMotion] = React.useState(false);

  React.useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isLowPowerCpu =
      typeof navigator.hardwareConcurrency === "number" && navigator.hardwareConcurrency <= 4;
    setShouldReduceMotion(prefersReduced || isLowPowerCpu);
  }, []);

  return { shouldReduceMotion };
}
