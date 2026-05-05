import type { Metadata } from "next";
import { Syne, DM_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollProgress from "@/components/ScrollProgress";
import AnimatedCursor from "@/components/AnimatedCursor";
import Chatbot from "@/components/Chatbot";
import { Toaster } from "react-hot-toast";

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "500", "600", "700"],
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "Ken.dev | Software Engineer & AI Automation Developer",
  description:
    "Portfolio of Ken Artajo — Software Engineer specializing in React, Next.js, AI/ML systems, and automation pipelines. Building production systems that solve real problems.",
  keywords: [
    "software engineer",
    "AI developer",
    "React",
    "Next.js",
    "TypeScript",
    "machine learning",
    "portfolio",
  ],
  authors: [{ name: "Ken Artajo" }],
  openGraph: {
    title: "Ken.dev | Software Engineer & AI Automation Developer",
    description:
      "Building production systems that solve real problems — from ML ensembles to AI pipelines.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${syne.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
        style={{ fontFamily: "var(--font-body)" }}
      >
        <ThemeProvider>
          <ScrollProgress />
          <AnimatedCursor />
          <Navbar />
          <main>{children}</main>
          <Footer />
          <Chatbot />
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: "var(--bg-secondary)",
                color: "var(--text-primary)",
                border: "1px solid var(--border)",
                fontFamily: "var(--font-body)",
                fontSize: "0.875rem",
              },
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
