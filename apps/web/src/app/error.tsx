"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@happywed/ui";
import { ReturnedLetter } from "@/components/shared/ReturnedLetter";
import { BRAND_NAME } from "@/lib/brand";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();

  React.useEffect(() => {
    // In production the message is hidden; the digest finds the full error in the server log
    console.error(error);
  }, [error]);

  // `reset` alone draws the failed answer again: the server has to be asked too
  function handleRetry() {
    React.startTransition(() => {
      router.refresh();
      reset();
    });
  }

  return (
    <ReturnedLetter
      postmark="500"
      stampText="Giao lại sau"
      title="Trang chưa mở được"
      description={`${BRAND_NAME} đang gặp trục trặc, không phải do máy của bạn. Bạn chờ một chút rồi thử lại nhé.`}
    >
      <Button onClick={handleRetry}>Thử lại</Button>
      <Button variant="outline" asChild>
        <Link href="/">Về trang chủ</Link>
      </Button>
    </ReturnedLetter>
  );
}
