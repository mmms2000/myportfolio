import type { Metadata } from "next";
import { Big_Shoulders, Black_Han_Sans, Hanken_Grotesk, JetBrains_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const display = Big_Shoulders({ subsets: ["latin"], weight: ["700", "800", "900"], variable: "--f-display" });
const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--f-body" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--f-mono" });
// Hangul fallback for display titles like "Easy 통역" - Big Shoulders is Latin only
const kr = Black_Han_Sans({ weight: "400", preload: false, variable: "--f-kr" });

export const metadata: Metadata = {
  title: { default: "Moses Myat Min Shwe: full-stack developer in Busan", template: "%s · Moses Myat Min Shwe" },
  description: "Full-stack developer building multilingual web platforms: live interpretation, visa documents, bookings and community websites.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${display.variable} ${body.variable} ${mono.variable} ${kr.variable}`}>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
