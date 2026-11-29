import React from "react";
import { getOutfitById } from "./character-presets";

interface PixelCharacterSvgProps {
  outfitId: string;
  size?: number | string;
  className?: string;
  facing?: "down" | "up" | "left" | "right";
  isWalking?: boolean;
  isWaving?: boolean;
  isPortrait?: boolean; // When true, zooms into head & shoulders for avatar stack and player list
}

export function PixelCharacterSvg({
  outfitId,
  size = 24,
  className = "",
  facing = "down",
  isWalking = false,
  isWaving = false,
  isPortrait = false,
}: PixelCharacterSvgProps) {
  const outfit = getOutfitById(outfitId);

  // viewBox: if isPortrait, crop to head & shoulders [x: 3, y: 1, w: 18, h: 18]
  // if full body, [0, 0, 24, 28]
  const viewBox = isPortrait ? "3 1 18 18" : "0 0 24 28";

  // Leg offsets for walking
  const leftLegOffset = isWalking ? -1 : 0;
  const rightLegOffset = isWalking ? 1 : 0;

  return (
    <svg
      viewBox={viewBox}
      width={size}
      height={size}
      className={className}
      fill="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* ── Head & Hair Silhouettes ── */}
      {/* Base Head */}
      <rect x="7" y="5" width="10" height="9" fill={outfit.skinColor} />

      {/* Hair / Headwear custom by archetype */}
      {outfit.id === "cyber" && (
        <>
          {/* Spiky cyber hair */}
          <path d="M6 3h12v4H6z M5 2h4v2H5z M11 1h3v3h-3z M15 2h3v3h-3z" fill={outfit.hairColor} />
          {/* Glowing neon visor */}
          <rect x="6" y="8" width="12" height="3" fill={outfit.accentColor} fillOpacity="0.95" />
          <rect x="8" y="9" width="3" height="1" fill="#ffffff" />
        </>
      )}

      {outfit.id === "retro" && (
        <>
          {/* Curly retro hair */}
          <path d="M6 3h12v4H6z M5 4h2v3H5z M17 4h2v3h-2z M7 2h10v2H7z" fill={outfit.hairColor} />
          {/* Headphones headband & cans */}
          <path d="M5 4h14v2H5z" fill={outfit.accentColor} />
          <rect x="4" y="6" width="3" height="6" rx="1" fill={outfit.accentColor} />
          <rect x="17" y="6" width="3" height="6" rx="1" fill={outfit.accentColor} />
          <rect x="5" y="8" width="1" height="2" fill="#ffffff" />
          {/* Eyes */}
          {facing !== "up" && (
            <>
              <rect x="9" y="8" width="2" height="2" fill="#172126" />
              <rect x="13" y="8" width="2" height="2" fill="#172126" />
            </>
          )}
        </>
      )}

      {outfit.id === "casual" && (
        <>
          {/* Backward cap & brim */}
          <path d="M6 3h12v4H6z" fill={outfit.accentColor} />
          <rect x="5" y="4" width="2" height="2" fill={outfit.accentColor} />
          {/* Side hair peek */}
          <rect x="6" y="7" width="2" height="3" fill={outfit.hairColor} />
          <rect x="16" y="7" width="2" height="3" fill={outfit.hairColor} />
          {/* Eyes */}
          {facing !== "up" && (
            <>
              <rect x="9" y="8" width="2" height="2" fill="#172126" />
              <rect x="13" y="8" width="2" height="2" fill="#172126" />
            </>
          )}
        </>
      )}

      {outfit.id === "wizard" && (
        <>
          {/* Wizard tall pointed hat */}
          <path d="M9 0h6v2H9z M8 2h8v2H8z M6 4h12v2H6z M4 6h16v2H4z" fill={outfit.outfitColor} />
          <rect x="5" y="6" width="14" height="1" fill={outfit.detailColor} />
          {/* Purple mystic hair */}
          <rect x="6" y="8" width="2" height="6" fill={outfit.hairColor} />
          <rect x="16" y="8" width="2" height="6" fill={outfit.hairColor} />
          {/* Eyes */}
          {facing !== "up" && (
            <>
              <rect x="9" y="9" width="2" height="2" fill={outfit.accentColor} />
              <rect x="13" y="9" width="2" height="2" fill={outfit.accentColor} />
            </>
          )}
        </>
      )}

      {outfit.id === "ninja" && (
        <>
          {/* Ninja mask & headband */}
          <rect x="6" y="4" width="12" height="4" fill={outfit.hairColor} />
          <rect x="5" y="6" width="14" height="2" fill={outfit.accentColor} />
          {/* Flowing headband tails */}
          <path d="M19 6h3v1h-3z M21 7h3v1h-3z" fill={outfit.accentColor} />
          {/* Mask covering lower face */}
          <rect x="6" y="10" width="12" height="4" fill={outfit.outfitColor} />
          {/* Fierce eyes */}
          {facing !== "up" && (
            <>
              <rect x="8" y="8" width="3" height="1" fill="#ffffff" />
              <rect x="13" y="8" width="3" height="1" fill="#ffffff" />
              <rect x="9" y="9" width="1" height="1" fill="#111" />
              <rect x="14" y="9" width="1" height="1" fill="#111" />
            </>
          )}
        </>
      )}

      {outfit.id === "bot" && (
        <>
          {/* Robot metallic chassis & antenna */}
          <rect x="11" y="1" width="2" height="4" fill="#7f8c8d" />
          <circle cx="12" cy="1" r="1.5" fill={outfit.accentColor} />
          <rect x="6" y="4" width="12" height="9" fill={outfit.skinColor} />
          <rect x="7" y="5" width="10" height="7" fill="#2c3e50" />
          {/* Glowing pixel digital eyes */}
          {facing !== "up" && (
            <>
              <rect x="8" y="7" width="3" height="2" fill={outfit.accentColor} />
              <rect x="13" y="7" width="3" height="2" fill={outfit.accentColor} />
            </>
          )}
          {/* Ear bolts */}
          <rect x="4" y="7" width="2" height="3" fill="#95a5a6" />
          <rect x="18" y="7" width="2" height="3" fill="#95a5a6" />
        </>
      )}

      {/* ── Body & Torso ── */}
      {!isPortrait && (
        <>
          {/* Neck / Collar */}
          <rect x="10" y="14" width="4" height="1" fill={outfit.detailColor} />

          {/* Torso / Clothes */}
          <rect x="6" y="15" width="12" height="7" fill={outfit.outfitColor} />
          <rect x="8" y="15" width="8" height="5" fill={outfit.accentColor} fillOpacity="0.85" />
          <rect x="11" y="16" width="2" height="6" fill={outfit.detailColor} />

          {/* Arms */}
          {/* Left Arm */}
          <rect x="4" y="15" width="2" height="6" fill={outfit.outfitColor} />
          <rect x="4" y="21" width="2" height="2" fill={outfit.skinColor} />

          {/* Right Arm: Raised when waving! */}
          {isWaving ? (
            <>
              <rect x="18" y="11" width="2" height="6" fill={outfit.outfitColor} />
              <rect x="18" y="9" width="3" height="3" fill={outfit.skinColor} />
              {/* Sparkle wave effect */}
              <rect x="21" y="7" width="2" height="2" fill={outfit.accentColor} />
            </>
          ) : (
            <>
              <rect x="18" y="15" width="2" height="6" fill={outfit.outfitColor} />
              <rect x="18" y="21" width="2" height="2" fill={outfit.skinColor} />
            </>
          )}

          {/* Legs & Shoes */}
          {/* Left Leg */}
          <rect x="7" y={22 + leftLegOffset} width="4" height="4" fill="#2c3e50" />
          <rect x="6" y={25 + leftLegOffset} width="5" height="2" fill={outfit.detailColor} />

          {/* Right Leg */}
          <rect x="13" y={22 + rightLegOffset} width="4" height="4" fill="#2c3e50" />
          <rect x="13" y={25 + rightLegOffset} width="5" height="2" fill={outfit.detailColor} />
        </>
      )}
    </svg>
  );
}
