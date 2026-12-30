"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@happywed/ui";

/** Open for as long as it is rendered. Escape closes it. */
export function Modal({
  title,
  onClose,
  isWide = false,
  children,
}: {
  title: string;
  isWide?: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const dialogRef = React.useRef<HTMLDialogElement>(null);
  const titleId = React.useId();

  React.useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    // The browser would start on the close button
    dialog?.querySelector<HTMLElement>("input, select, textarea")?.focus();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className={cn(
        "m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-y-auto rounded-2xl border border-stone-200 bg-white p-6 text-stone-900 shadow-2xl backdrop:bg-black/50",
        isWide ? "max-w-5xl" : "max-w-lg",
      )}
    >
      <div className="mb-4 flex items-start justify-between gap-4">
        <h2 id={titleId} className="text-xl font-light [font-family:var(--font-display-serif)]">
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng"
          className="-mt-1 -mr-2 rounded-full p-2 text-stone-500 hover:bg-stone-100"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
