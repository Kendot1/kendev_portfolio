import type { Metadata, Viewport } from "next";
import { DM_Sans } from "next/font/google";
import type { ReactNode } from "react";
import "@/styles/globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { portfolioOwner } from "@/data/portfolio";
import { siteOrigin, isPublicSite } from "@/lib/site";
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-body", display: "swap" });
export const metadata: Metadata = { metadataBase: new URL(siteOrigin), title: "Kenneth Bitun | AI Engineer & Full-Stack Developer", description: portfolioOwner.introduction, alternates: { canonical: "/" }, robots: { index: isPublicSite, follow: true } };
export const viewport: Viewport = { themeColor: "#f5f4ef", colorScheme: "light" };
export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang="en"><body className={dmSans.variable}><a className="skip-link" href="#main-content">Skip to content</a><Navbar name={portfolioOwner.name} /><main id="main-content" tabIndex={-1}>{children}</main><Footer /></body></html>;
}

