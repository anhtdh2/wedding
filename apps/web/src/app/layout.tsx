import type { Metadata, Viewport } from "next";
import {
  Alex_Brush,
  Allison,
  Anton,
  Be_Vietnam_Pro,
  Bricolage_Grotesque,
  Cormorant_Garamond,
  Fraunces,
  Great_Vibes,
  Inter,
  Lora,
  Ms_Madi,
  Noto_Serif_Display,
  Pinyon_Script,
  Playfair_Display,
  Plus_Jakarta_Sans,
  Quicksand,
  WindSong,
} from "next/font/google";
import "./globals.css";
import { BRAND_NAME } from "@/lib/brand";

const inter = Inter({
  subsets: ["vietnamese", "latin"],
  axes: ["opsz"],
  variable: "--font-inter",
  display: "swap",
});

// From here on only invitations use the font: not preloaded, so other pages do not pay for it
const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["vietnamese", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-be-vietnam",
  display: "swap",
  preload: false,
});

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["vietnamese", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
  preload: false,
});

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

const fraunces = Fraunces({
  subsets: ["vietnamese", "latin"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  display: "swap",
  preload: false,
});

const lora = Lora({
  subsets: ["vietnamese", "latin"],
  style: ["normal", "italic"],
  variable: "--font-lora",
  display: "swap",
  preload: false,
});

const quicksand = Quicksand({
  subsets: ["vietnamese", "latin"],
  variable: "--font-quicksand",
  display: "swap",
  preload: false,
});

const greatVibes = Great_Vibes({
  subsets: ["vietnamese", "latin"],
  weight: "400",
  variable: "--font-great-vibes",
  display: "swap",
  preload: false,
});

const alexBrush = Alex_Brush({
  subsets: ["vietnamese", "latin"],
  weight: "400",
  variable: "--font-alex-brush",
  display: "swap",
  preload: false,
});

const windSong = WindSong({
  subsets: ["vietnamese", "latin"],
  weight: "500",
  variable: "--font-windsong",
  display: "swap",
  preload: false,
});

const msMadi = Ms_Madi({
  subsets: ["vietnamese", "latin"],
  weight: "400",
  variable: "--font-ms-madi",
  display: "swap",
  preload: false,
});

const anton = Anton({
  subsets: ["vietnamese", "latin"],
  weight: "400",
  variable: "--font-anton",
  display: "swap",
  preload: false,
});

const bricolageGrotesque = Bricolage_Grotesque({
  subsets: ["vietnamese", "latin"],
  variable: "--font-bricolage",
  display: "swap",
  preload: false,
});

const FONT_VARIABLES = [
  inter,
  beVietnamPro,
  plusJakartaSans,
  cormorantGaramond,
  playfairDisplay,
  notoSerifDisplay,
  pinyonScript,
  allison,
  fraunces,
  lora,
  quicksand,
  greatVibes,
  alexBrush,
  windSong,
  msMadi,
  anton,
  bricolageGrotesque,
]
  .map((font) => font.variable)
  .join(" ");

export const metadata: Metadata = {
  title: {
    default: `${BRAND_NAME}: Thiệp cưới online ghi đúng tên từng khách`,
    template: `%s | ${BRAND_NAME}`,
  },
  description:
    "Xem trước mẫu thiệp gắn với câu chuyện của 2 bạn. Mỗi khách một link ghi đúng tên. Khách bấm báo đi hay không, gửi lời chúc và mừng cưới qua mã QR.",
  applicationName: BRAND_NAME,
  openGraph: { siteName: BRAND_NAME, locale: "vi_VN", type: "website" },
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
      <body className="min-h-[100dvh] text-ink antialiased">{children}</body>
    </html>
  );
}
