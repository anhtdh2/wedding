"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { LogOut, Menu, X } from "lucide-react";
import type { UserRole } from "@happywed/database";
import { Badge, Button } from "@happywed/ui";
import { Wordmark } from "./Wordmark";

interface NavbarViewProps {
  user: { name: string; role: UserRole } | null;
}

const MARKETING_LINKS = [
  { href: "/themes", label: "Kho mẫu" },
  { href: "/astrology", label: "Cung & Mệnh" },
  { href: "/pricing", label: "Bảng giá" },
];

const ROLE_LABELS: Record<UserRole, string> = {
  USER: "Cặp đôi",
  PARTNER: "Đối tác",
  ADMIN: "Admin",
};

export function NavbarView({ user }: NavbarViewProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = React.useState(false);

  React.useEffect(() => setMenuOpen(false), [pathname]);

  const links = [
    ...MARKETING_LINKS,
    ...(user
      ? [
          { href: "/dashboard", label: "Thiệp của tôi" },
          { href: "/dashboard/orders", label: "Đơn hàng" },
        ]
      : []),
    ...(user?.role === "ADMIN" ? [{ href: "/admin", label: "Admin" }] : []),
  ];

  // "/dashboard/orders" also starts with "/dashboard": the longest match is the current section
  const activeHref = links
    .filter(({ href }) => pathname === href || pathname.startsWith(`${href}/`))
    .reduce((longest, { href }) => (href.length > longest.length ? href : longest), "");

  const navLinks = links.map((link) => {
    const isActive = link.href === activeHref;
    return (
      <Link
        key={link.href}
        href={link.href}
        aria-current={isActive ? "page" : undefined}
        className={`py-2 transition-colors hover:text-stone-900 md:py-0 ${
          isActive ? "font-medium text-stone-900" : "text-stone-600"
        }`}
      >
        {link.label}
      </Link>
    );
  });

  const account = user ? (
    <>
      <span className="flex min-w-0 items-center gap-2 text-sm">
        <span className="max-w-40 truncate font-medium text-stone-800">{user.name}</span>
        <Badge variant={user.role === "ADMIN" ? "warning" : "accent"} className="shrink-0">
          {ROLE_LABELS[user.role]}
        </Badge>
      </span>
      <Button variant="outline" size="sm" onClick={() => signOut({ callbackUrl: "/" })}>
        <LogOut className="h-3.5 w-3.5" /> Đăng xuất
      </Button>
    </>
  ) : (
    <>
      <Button variant="ghost" size="sm" asChild>
        <Link href="/login">Đăng nhập</Link>
      </Button>
      <Button size="sm" asChild>
        <Link href="/register">Đăng ký</Link>
      </Button>
    </>
  );

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-[#FAF8F5]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="shrink-0 rounded-sm text-[1.7rem] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-stone-900"
        >
          <Wordmark />
        </Link>
        <nav aria-label="Điều hướng chính" className="hidden items-center gap-6 text-sm md:flex">
          {navLinks}
        </nav>
        <div className="hidden items-center gap-3 md:flex">{account}</div>
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? "Đóng menu" : "Mở menu"}
          className="flex h-11 w-11 items-center justify-center rounded-full text-stone-700 hover:bg-stone-100 md:hidden"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <div id="mobile-menu" className="border-t border-stone-200/80 px-4 py-4 md:hidden">
          <nav aria-label="Điều hướng chính" className="flex flex-col text-base">
            {navLinks}
          </nav>
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-stone-200/80 pt-4">
            {account}
          </div>
        </div>
      )}
    </header>
  );
}
