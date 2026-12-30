import type { Metadata, Viewport } from "next";
import {
  Allison,
  Be_Vietnam_Pro,
  Cormorant_Garamond,
  Noto_Serif_Display,
  Pinyon_Script,
  Playfair_Display,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["vietnamese", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-be-vietnam",
  display: "swap",
});

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["vietnamese", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

// From here on only some themes use the font: not preloaded, so other pages do not pay for it
const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["vietnamese", "latin"],
  variable: "--font-jakarta",
  display: "swap",
  preload: false,
});

const playfairDisplay = Playfair_Display({
  subsets: ["vietnamese", "latin"],
  variable: "--font-playfair",
  display: "swap",
  preload: false,
});

const notoSerifDisplay = Noto_Serif_Display({
  subsets: ["vietnamese", "latin"],
  style: ["normal", "italic"],
  variable: "--font-noto-display",
  display: "swap",
  preload: false,
});

const pinyonScript = Pinyon_Script({
  subsets: ["vietnamese", "latin"],
  weight: "400",
  variable: "--font-pinyon",
  display: "swap",
  preload: false,
});

const allison = Allison({
  subsets: ["vietnamese", "latin"],
  weight: "400",
  variable: "--font-allison",
  display: "swap",
  preload: false,
});

const FONT_VARIABLES = [
  beVietnamPro,
  plusJakartaSans,
  cormorantGaramond,
  playfairDisplay,
  notoSerifDisplay,
  pinyonScript,
  allison,
]
  .map((font) => font.variable)
  .join(" ");

export const metadata: Metadata = {
  title: {
    default: "HappyWed: Thiệp cưới online, gửi Zalo kèm tên từng khách",
    template: "%s | HappyWed",
  },
  description:
    "Chọn mẫu, điền tên, gửi qua Zalo kèm đúng tên từng khách. Khách bấm báo đi hay không, gửi lời chúc và mừng cưới qua mã QR.",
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
    <html lang="vi" className={FONT_VARIABLES}>
      <body className="min-h-[100dvh] bg-[#FAF8F5] text-stone-900 antialiased">{children}</body>
    </html>
  );
}
