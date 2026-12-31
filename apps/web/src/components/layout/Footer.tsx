import Link from "next/link";
import { Wordmark } from "./Wordmark";

const LINKS = [
  { href: "/themes", label: "Kho mẫu" },
  { href: "/astrology", label: "Cung & Mệnh" },
  { href: "/pricing", label: "Bảng giá" },
  { href: "/terms", label: "Điều khoản" },
  { href: "/privacy", label: "Bảo mật" },
];

/** One thin red band, so it is clear where the page ends. */
export function Footer() {
  return (
    <footer className="bg-[linear-gradient(100deg,#7d0a20,#a50c25_45%,#7d0a20)] text-sm text-white">
      <div className="mx-auto flex max-w-[80rem] flex-wrap items-center justify-between gap-x-8 gap-y-1 px-5 py-3 sm:px-8">
        <Wordmark className="text-xl text-[#ffe9c4]" />
        <nav aria-label="Chân trang" className="-mx-2 flex flex-wrap">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full px-2 py-2 text-white/85 transition-colors hover:text-white hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-white sm:px-3"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
