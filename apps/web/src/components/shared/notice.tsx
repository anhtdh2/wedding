"use client";

import * as React from "react";
import { cn } from "@happywed/ui";

export interface Notice {
  text: string;
  isError?: boolean;
}

export type Notify = (notice: Notice) => void;

const NOTICE_DURATION_MS = 5000;

export function toErrorNotice(error: unknown): Notice {
  return {
    text: error instanceof Error ? error.message : "Đã xảy ra lỗi. Vui lòng thử lại.",
    isError: true,
  };
}

/** The message to give `NoticeToast`, and the function that shows one for a few seconds. */
export function useNotice(): [Notice | null, Notify] {
  const [notice, setNotice] = React.useState<Notice | null>(null);

  React.useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), NOTICE_DURATION_MS);
    return () => clearTimeout(timer);
  }, [notice]);

  return [notice, setNotice];
}

export function NoticeToast({ notice }: { notice: Notice | null }) {
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-4 bottom-5 z-50 flex justify-center empty:hidden"
    >
      {notice && (
        <p
          className={cn(
            "max-w-md rounded-2xl px-5 py-3.5 text-[0.9375rem] font-medium text-white shadow-2xl transition-[opacity,translate] duration-300 ease-out-soft starting:translate-y-4 starting:opacity-0",
            notice.isError ? "bg-red-700" : "bg-ink",
          )}
        >
          {notice.text}
        </p>
      )}
    </div>
  );
}
