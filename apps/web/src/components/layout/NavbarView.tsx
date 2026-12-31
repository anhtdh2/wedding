"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { LogOut, Menu, X } from "lucide-react";
import type { UserRole } from "@happywed/database";
import { Button, IconButton } from "@happywed/ui";
import { AccountMenu } from "./AccountMenu";
import { SealedWordmark } from "./Wordmark";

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

  const accountLinks = user
    ? [
        { href: "/dashboard", label: "Thiệp của tôi" },
        { href: "/dashboard/orders", label: "Đơn hàng" },
        ...(user.role === "ADMIN" ? [{ href: "/admin", label: "Quản trị" }] : []),
      ]
    : [];
  const links = [...MARKETING_LINKS, ...accountLinks];

  // "/dashboard/orders" also starts with "/dashboard": the longest match is the current section
  const activeHref = links
    .filter(({ href }) => pathname === href || pathname.startsWith(`${href}/`))
    .reduce((longest, { href }) => (href.length > longest.length ? href : longest), "");

  const barLink = ({ href, label }: { href: string; label: string }) => (
    <Link key={href} href={href} aria-current={href === activeHref ? "page" : undefined} className="bar-link">
      {label}
    </Link>
  );

  return (
    <header className="pointer-events-none sticky top-0 z-30 h-(--bar) px-3 pt-3 sm:px-5">
      <div className="bar pointer-events-auto mx-auto grid h-15 max-w-[80rem] grid-cols-[1fr_auto_1fr] items-center gap-4 rounded-[1.25rem] px-3 lg:px-6">
        <nav aria-label="Điều hướng chính" className="hidden items-center gap-7 lg:flex">
          {MARKETING_LINKS.map(barLink)}
        </nav>

        <Link
          href="/"
          className="group col-start-2 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <SealedWordmark />
        </Link>

        <div className="hidden items-center justify-end gap-5 lg:flex">
          {user ? (
            <>
              {barLink(accountLinks[0]!)}
              <AccountMenu name={user.name} roleLabel={ROLE_LABELS[user.role]} links={accountLinks.slice(1)} />
            </>
          ) : (
            <>
              {barLink({ href: "/login", label: "Đăng nhập" })}
              <Link href="/register" className="bar-cta">
                Đăng ký
              </Link>
            </>
          )}
        </div>

        <IconButton
          variant="plain"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? "Đóng menu" : "Mở menu"}
          className="col-start-3 justify-self-end text-wine lg:hidden"
        >
          {menuOpen ? <X /> : <Menu />}
        </IconButton>
      </div>

      {menuOpen && (
        <div
          id="mobile-menu"
          className="pointer-events-auto mt-5 max-h-[calc(100dvh-var(--bar)-2rem)] overflow-y-auto rounded-[1.25rem] bg-[#fffaf3] p-3 shadow-[0_0_0_1px_rgb(201_154_82/0.5),0_24px_50px_-18px_rgb(110_10_30/0.5)] transition-[opacity,translate] duration-300 lg:hidden starting:-translate-y-3 starting:opacity-0"
        >
          <nav aria-label="Điều hướng chính" className="flex flex-col">
            {links.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                aria-current={href === activeHref ? "page" : undefined}
                className="rounded-xl px-4 py-3 text-lg font-medium text-wine transition-colors hover:bg-brand-soft aria-[current=page]:bg-brand-soft aria-[current=page]:text-brand"
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="mt-2 flex items-center justify-between gap-3 border-t border-[#e9d3ac] px-2 pt-3">
            {user ? (
              <>
                <span className="min-w-0 truncate pl-2 text-sm font-medium">{user.name}</span>
                <Button variant="outline" size="sm" onClick={() => signOut({ callbackUrl: "/" })}>
                  <LogOut className="h-3.5 w-3.5" /> Đăng xuất
                </Button>
              </>
            ) : (
              <>
                <Button variant="ghost" asChild>
                  <Link href="/login">Đăng nhập</Link>
                </Button>
                <Link href="/register" className="bar-cta">
                  Đăng ký
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
