"use client";

import * as React from "react";
import { Button } from "@happywed/ui";
import { Modal } from "./Modal";

interface Question {
  title: string;
  text: string;
  /** Names the action, such as "Xóa khách". */
  confirmLabel: string;
}

/** `const [dialog, ask] = useConfirm()`: render `dialog`, then `if (await ask({...}))`. */
export function useConfirm(): [React.ReactNode, (question: Question) => Promise<boolean>] {
  const [pending, setPending] = React.useState<(Question & { resolve: (isSure: boolean) => void }) | null>(null);

  const ask = React.useCallback(
    (question: Question) => new Promise<boolean>((resolve) => setPending({ ...question, resolve })),
    [],
  );

  function answer(isSure: boolean) {
    pending?.resolve(isSure);
    setPending(null);
  }

  const dialog = pending && (
    <Modal title={pending.title} onClose={() => answer(false)}>
      <p className="leading-relaxed text-ink-2">{pending.text}</p>
      <div className="mt-7 flex justify-end gap-2">
        <Button type="button" variant="secondary" data-autofocus="" onClick={() => answer(false)}>
          Để nguyên
        </Button>
        <Button type="button" variant="destructive" onClick={() => answer(true)}>
          {pending.confirmLabel}
        </Button>
      </div>
    </Modal>
  );
  return [dialog, ask];
}
