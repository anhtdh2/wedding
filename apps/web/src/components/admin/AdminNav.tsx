"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@happywed/ui";

const LINKS = [
  { href: "/admin", label: "Tổng quan" },
  { href: "/admin/orders", label: "Đơn hàng" },
  { href: "/admin/payment-config", label: "Cấu hình QR" },
  { href: "/admin/themes", label: "Kho Theme" },
  { href: "/admin/weddings", label: "Thiệp & Dọn tệp" },
];

export function AdminNav() {
  const pathname = usePathname();
  const rowRef = React.useRef<HTMLDivElement>(null);

  // On a phone the row is longer than the screen: bring the current section into it
  React.useEffect(() => {
    const row = rowRef.current;
    const current = row?.querySelector<HTMLElement>("[aria-current=page]");
    if (row && current) row.scrollLeft = current.offsetLeft - (row.clientWidth - current.offsetWidth) / 2;
  }, [pathname]);

  return (
    <nav aria-label="Quản trị" className="sticky top-(--bar) z-20 px-3 pt-1 sm:px-5">
      <div ref={rowRef} className="bar relative mx-auto flex w-fit max-w-full gap-1 overflow-x-auto rounded-full p-1 [scrollbar-width:none]">
        {LINKS.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? "page" : undefined}
            className={cn(
              "shrink-0 rounded-full px-3.5 py-2 text-sm transition-colors",
              pathname === href
                ? "bg-brand text-white"
                : "text-ink-2 hover:bg-brand-soft hover:text-brand",
            )}
          >
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
