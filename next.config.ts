import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  distDir: process.env.PORTFOLIO_DIST_DIR || ".next",
  experimental: {
    turbopackFileSystemCacheForDev: false,
  },
};

export default nextConfig;
