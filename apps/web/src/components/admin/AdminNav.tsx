"use client";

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

  return (
    <nav aria-label="Quản trị" className="border-b border-stone-200 bg-white">
      <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-2 sm:px-4">
        {LINKS.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? "page" : undefined}
            className={cn(
              "shrink-0 border-b-2 px-2.5 py-3 text-sm transition-colors",
              pathname === href
                ? "border-stone-900 font-medium text-stone-900"
                : "border-transparent text-stone-500 hover:text-stone-900",
            )}
          >
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
