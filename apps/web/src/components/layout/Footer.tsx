import Link from "next/link";
import { Wordmark } from "./Wordmark";

const LINKS = [
  { href: "/themes", label: "Kho mẫu" },
  { href: "/astrology", label: "Cung & Mệnh" },
  { href: "/pricing", label: "Bảng giá" },
  { href: "/builder/demo", label: "Sửa thử thiệp" },
  { href: "/dashboard", label: "Thiệp của tôi" },
  { href: "/terms", label: "Điều khoản" },
  { href: "/privacy", label: "Bảo mật" },
];

export function Footer() {
  return (
    <footer className="border-t border-stone-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-10 gap-y-4 px-4 py-8 sm:px-6">
        <div>
          <Wordmark className="text-2xl" />
          <p className="mt-1.5 text-sm text-stone-600">Thiệp cưới online cho đám cưới Việt.</p>
        </div>
        <nav aria-label="Chân trang" className="flex flex-wrap gap-x-6 text-sm text-stone-700">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="py-2 hover:underline">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
