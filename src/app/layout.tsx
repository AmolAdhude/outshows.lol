import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "OUTSHOWS.LOL — Pay to Rank Movies, TV Shows & Seasons",
  description: "The viral pay-to-rank attention market for movies, TV series, and specific seasons. Outbid the current leader to rank your favorite show at #1.",
  keywords: ["movies", "tv shows", "seasons", "outbid", "outshows", "leaderboard", "pay to rank", "streaming platform wars"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} font-sans h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FAF7F2] text-[#1C1917]">{children}</body>
    </html>
  );
}
