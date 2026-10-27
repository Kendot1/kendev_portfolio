import { ImageResponse } from "next/og";
import { portfolioOwner } from "@/data/portfolio";

export const alt = "Kenneth Bitun — Design and engineering";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function OpenGraphImage() {
  return new ImageResponse(<div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", background: "#181A1B", color: "#EBEDE7", padding: 72 }}><div style={{ display: "flex", justifyContent: "space-between", fontSize: 28 }}><span>{portfolioOwner.name}</span><span style={{ color: "#CCC5E8" }}>Design & Engineering</span></div><div style={{ display: "flex", flexDirection: "column", fontSize: 77, letterSpacing: -4, lineHeight: 1.08 }}>{portfolioOwner.headlineLines.map(line => <span key={line}>{line}</span>)}</div><div style={{ display: "flex", borderTop: "1px solid #525857", paddingTop: 24, fontSize: 23, color: "#A9AFAA" }}>Full-Stack Developer / UI/UX Designer / AI Enthusiast</div></div>, size);
}
