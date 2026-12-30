"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@happywed/ui";
import { copyText } from "@happywed/themes/copy-text";

const FEEDBACK_MS = 2000;

type CopyState = "idle" | "copied" | "failed";

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [state, setState] = React.useState<CopyState>("idle");

  React.useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), FEEDBACK_MS);
    return () => clearTimeout(timer);
  }, [state]);

  async function copy() {
    try {
      await copyText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
  }

  const Icon = state === "copied" ? Check : Copy;
  return (
    <Button type="button" size="sm" variant="outline" onClick={() => void copy()}>
      <Icon className="h-3.5 w-3.5" />
      <span aria-live="polite">
        {state === "idle" && label}
        {state === "copied" && "Đã sao chép"}
        {state === "failed" && "Không sao chép được"}
      </span>
    </Button>
  );
}
