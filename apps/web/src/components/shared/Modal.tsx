"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn, IconButton } from "@happywed/ui";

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
    dialog?.querySelector<HTMLElement>("[data-autofocus], input, textarea")?.focus();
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
        "m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-y-auto rounded-[1.75rem] bg-white p-6 text-ink shadow-2xl transition-[opacity,scale] duration-300 ease-out-soft backdrop:bg-black/40 backdrop:backdrop-blur-sm sm:p-8 starting:scale-95 starting:opacity-0",
        isWide ? "max-w-5xl" : "max-w-lg",
      )}
    >
      <div className="mb-4 flex items-start justify-between gap-4">
        <h2 id={titleId} className="headline text-2xl">
          {title}
        </h2>
        <IconButton onClick={onClose} aria-label="Đóng" className="-mt-1 -mr-1">
          <X />
        </IconButton>
      </div>
      {children}
    </dialog>
  );
}
