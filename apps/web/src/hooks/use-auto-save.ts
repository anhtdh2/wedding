"use client";

import * as React from "react";

export function useAutoSave<T>(
  value: T,
  onSave: (latest: T) => Promise<void>,
  delayMs = 1500,
) {
  const [status, setStatus] = React.useState<"idle" | "saving" | "saved" | "error">("idle");
  const isFirstRender = React.useRef(true);

  React.useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const timer = setTimeout(async () => {
      setStatus("saving");
      try {
        await onSave(value);
        setStatus("saved");
      } catch {
        setStatus("error");
      }
    }, delayMs);

    return () => clearTimeout(timer);
  }, [value, delayMs, onSave]);

  return status;
}
