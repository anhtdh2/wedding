"use client";

import * as React from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { ChevronDown, LogOut } from "lucide-react";
import { Popover } from "@/components/shared/Popover";

const ITEM =
  "flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm text-ink-2 transition-colors hover:bg-brand-soft hover:text-brand focus-visible:outline-2 focus-visible:outline-brand";

/** Everything about the person signed in, behind one button. */
export function AccountMenu({
  name,
  roleLabel,
  links,
}: {
  name: string;
  roleLabel: string;
  links: Array<{ href: string; label: string }>;
}) {
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = React.useState(false);
  const close = React.useCallback(() => setIsOpen(false), []);
  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={isOpen}
        aria-label={`Tài khoản ${name}`}
        onClick={() => setIsOpen((open) => !open)}
        className="flex h-10 items-center gap-1.5 rounded-full pr-2 pl-1 text-wine transition-colors hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-brand"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[linear-gradient(140deg,#d9203c,#850a20)] text-sm font-medium text-white ring-1 ring-gold ring-offset-2 ring-offset-[#fffaf3]">
          {name.trim().charAt(0).toUpperCase()}
        </span>
        <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>
      {isOpen && (
        <Popover anchor={buttonRef} onClose={close} width={240} height={300} className="p-2">
          <p className="px-3 pt-2 pb-2.5">
            <span className="block truncate font-medium">{name}</span>
            <span className="text-xs text-ink-3">{roleLabel}</span>
          </p>
          <div className="border-t border-line pt-1.5">
            {links.map((link) => (
              <Link key={link.href} href={link.href} onClick={close} className={ITEM}>
                {link.label}
              </Link>
            ))}
            <button type="button" onClick={() => signOut({ callbackUrl: "/" })} className={ITEM}>
              <LogOut className="h-4 w-4" /> Đăng xuất
            </button>
          </div>
        </Popover>
      )}
    </>
  );
}
