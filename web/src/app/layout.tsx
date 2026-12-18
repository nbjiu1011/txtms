import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Providers } from "./providers";

/**
 * Pretendard 1.3.9 (the design guide's typeface), official KS X 1001 subset: Latin + 2,780 Hangul
 * syllables per weight. Rare syllables outside the subset fall back to the system Korean font.
 * Weights of the guide's text styles: Light 300 · Regular 400 · Medium 500 · SemiBold 600 · Bold 700.
 */
const pretendard = localFont({
  src: [
    { path: "./fonts/pretendard/Pretendard-Light.subset.woff2", weight: "300", style: "normal" },
    { path: "./fonts/pretendard/Pretendard-Regular.subset.woff2", weight: "400", style: "normal" },
    { path: "./fonts/pretendard/Pretendard-Medium.subset.woff2", weight: "500", style: "normal" },
    { path: "./fonts/pretendard/Pretendard-SemiBold.subset.woff2", weight: "600", style: "normal" },
    { path: "./fonts/pretendard/Pretendard-Bold.subset.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-pretendard",
  display: "swap",
});

export const metadata: Metadata = {
  title: "TX TMS",
  description: "알림톡·문자·자유입력 콘텐츠 검수와 승인",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={pretendard.variable}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
