import type { Metadata, Viewport } from "next";
import { DM_Sans, Pixelify_Sans, Space_Grotesk } from "next/font/google";
import type { ReactNode } from "react";
import "@/styles/globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import InteractiveBackground from "@/components/layout/InteractiveBackground";
import MusicPlayer from "@/components/utilities/MusicPlayer";
import { fallbackSuggestions } from "@/data/music-suggestions";
import LoadingScreen from "@/components/utilities/LoadingScreen";
import { THEME_COLORS, themeInitializationScript } from "@/lib/theme";
import { portfolioOwner } from "@/data/portfolio";
import { siteOrigin, isPublicSite } from "@/lib/site";
const sidebarFont = Space_Grotesk({ subsets: ["latin"], variable: "--font-sidebar", display: "swap" });
const bodyFont = DM_Sans({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const pixelFont = Pixelify_Sans({ weight: "variable", subsets: ["latin"], variable: "--font-pixel-face", display: "swap" });
export const metadata: Metadata = { metadataBase: new URL(siteOrigin), title: "Kenneth Bitun | AI Engineer & Full-Stack Developer", description: portfolioOwner.introduction, alternates: { canonical: "/" }, robots: { index: isPublicSite, follow: true } };
export const viewport: Viewport = { themeColor: [{ media: "(prefers-color-scheme: light)", color: THEME_COLORS.light }, { media: "(prefers-color-scheme: dark)", color: THEME_COLORS.dark }], colorScheme: "light dark" };
export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: themeInitializationScript }} /></head><body className={`${bodyFont.variable} ${pixelFont.variable} ${sidebarFont.variable}`}><LoadingScreen /><InteractiveBackground /><a className="skip-link fixed top-3 left-4 z-100 -translate-y-[180%] bg-ink px-5 py-3 text-paper focus:translate-y-0" href="#main-content">Skip to content</a><Navbar name={portfolioOwner.name} /><main className="ml-[var(--rail)] tablet:ml-0 print:m-0" id="main-content" tabIndex={-1}>{children}</main><Footer /><MusicPlayer suggestions={fallbackSuggestions} /></body></html>;
}

