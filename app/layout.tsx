import type { Metadata } from "next";
import Link from "next/link";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import type { ReactNode } from "react";
import { SiteNavigation } from "@/components/site-navigation";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "STARTXI", template: "%s | STARTXI" },
  description: "Build your team. Set your lineup. Own matchday.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="flex min-h-screen flex-col bg-background font-sans text-foreground">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10 focus:bg-white focus:p-3">
          Skip to content
        </a>
        <header className="border-b border-border">
          <div className="frame flex flex-col items-start gap-1 pt-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:pt-0">
            <Link href="/" aria-label="STARTXI home" className="text-[1.65rem] font-black tracking-[-0.085em] italic">
              START<span className="text-[#4b671e]">XI</span>
            </Link>
            <SiteNavigation />
          </div>
        </header>
        <main id="main" tabIndex={-1} className="frame flex-1 py-[clamp(1.625rem,5vw,4rem)] focus:outline-none">
          {children}
        </main>
        <footer className="frame flex justify-between gap-3 border-t border-border py-4 text-sm text-muted-foreground">
          <span className="font-extrabold">STARTXI</span>
          <span>Football lineup studio</span>
        </footer>
      </body>
    </html>
  );
}
