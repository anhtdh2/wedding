import type { Metadata, Viewport } from "next";
import {
  Be_Vietnam_Pro,
  Cormorant_Garamond,
  Playfair_Display,
  Plus_Jakarta_Sans,
  Prata,
} from "next/font/google";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["vietnamese", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-be-vietnam",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["vietnamese", "latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["vietnamese", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  subsets: ["vietnamese", "latin"],
  variable: "--font-playfair",
  display: "swap",
});

const prata = Prata({
  subsets: ["vietnamese", "latin"],
  weight: "400",
  variable: "--font-prata",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "HappyWed — Thiệp Cưới Online Nghệ Thuật & Cá Nhân Hóa",
    template: "%s | HappyWed",
  },
  description:
    "Nền tảng tạo thiệp cưới kỹ thuật số High-Art tích hợp Chiêm tinh & Ngũ hành, tối ưu trải nghiệm Zalo và Mobile.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${beVietnamPro.variable} ${plusJakartaSans.variable} ${cormorantGaramond.variable} ${playfairDisplay.variable} ${prata.variable}`}
    >
      <body className="min-h-[100dvh] bg-[#FAF8F5] text-stone-900 antialiased">{children}</body>
    </html>
  );
}
