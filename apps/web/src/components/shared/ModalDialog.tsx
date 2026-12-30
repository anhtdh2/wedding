"use client";

import * as React from "react";

/** A native modal: focus stays inside, Escape and a tap outside close it, the page behind holds still. */
export function ModalDialog({
  onClose,
  children,
  ...dialogProps
}: Omit<React.ComponentProps<"dialog">, "ref" | "onClose" | "onClick" | "onCancel"> & { onClose: () => void }) {
  const dialogRef = React.useRef<HTMLDialogElement>(null);

  React.useEffect(() => {
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;
    dialog?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog?.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      onCancel={(event) => {
        // A file picker inside the dialog also sends "cancel"
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      {...dialogProps}
    >
      {children}
    </dialog>
  );
}
