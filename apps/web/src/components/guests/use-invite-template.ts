"use client";

import * as React from "react";
import { DEFAULT_INVITE_TEMPLATE } from "@/lib/invite-message";

/** The couple's own message wording, remembered on this device. */
export function useInviteTemplate(weddingId: string) {
  const storageKey = `happywed:invite-template:${weddingId}`;
  const [template, setTemplate] = React.useState(DEFAULT_INVITE_TEMPLATE);

  React.useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) setTemplate(saved);
    } catch {
      // Storage can be blocked; the default wording still works
    }
  }, [storageKey]);

  function updateTemplate(value: string) {
    setTemplate(value);
    try {
      localStorage.setItem(storageKey, value);
    } catch {
      // Same as above: the change lasts until the page is closed
    }
  }

  return [template, updateTemplate] as const;
}
