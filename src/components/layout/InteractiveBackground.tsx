"use client";

import { usePathname } from "next/navigation";
import PixelLandscape from "./PixelLandscape";

export default function PortfolioLandscape() {
  return <PixelLandscape variant={usePathname() === "/community" ? "community" : "portfolio"} />;
}
