"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  FiUsers,
  FiArrowLeft,
  FiCompass,
  FiTv,
  FiX,
  FiHelpCircle,
} from "react-icons/fi";
import { LuHand } from "react-icons/lu";
import {
  CHARACTER_OUTFITS,
  getOutfitById,
  getStableOutfitId,
} from "@/lib/character-presets";
import { PixelCharacterSvg } from "@/lib/PixelCharacterSvg";
import type { RoomPlayer } from "@/app/api/community/room/route";

const TypingModal = dynamic(() => import("@/components/utilities/TypingModal"), {
  ssr: false,
});

// Room Coordinates & Dimensions (Logical pixel grid 760 x 440)
// 1. Commons: x [20, 240], y [40, 400] — spawn point around (120, 220)
// 2. Project Lab: x [280, 500], y [40, 400] — foodcast station (340, 140), supremo station (440, 140)
// 3. Arcade: x [540, 740], y [40, 400] — typing station (640, 180)

const LOCATIONS = [
  { id: "commons", name: "The Commons (Spawn)", x: 130, y: 220, zone: "Commons Lounge" },
  { id: "foodcast", name: "Project Lab: Foodcast", x: 350, y: 220, zone: "Project Lab" },
  { id: "supremo", name: "Project Lab: Supremo Barber", x: 450, y: 220, zone: "Project Lab" },
  { id: "arcade", name: "The Arcade (Typing)", x: 640, y: 220, zone: "Arcade Studio" },
];

export default function CommunityStudio() {
  const [hasJoined, setHasJoined] = useState(false);
  const [nickname, setNickname] = useState("");
  const [selectedOutfit, setSelectedOutfit] = useState<string>("cyber");
  const [players, setPlayers] = useState<RoomPlayer[]>([]);
  const [roomCount, setRoomCount] = useState<number>(0);
  const [portfolioViewerCount, setPortfolioViewerCount] = useState<number | null>(null);

  // Local Player Physics & State
  const [playerX, setPlayerX] = useState(130);
  const [playerY, setPlayerY] = useState(220);
  const [facing, setFacing] = useState<"down" | "up" | "left" | "right">("down");
  const [isWalking, setIsWalking] = useState(false);
  const [isWaving, setIsWaving] = useState(false);

  // Inspect & modal triggers
  const [inspectedProject, setInspectedProject] = useState<"foodcast" | "supremo" | null>(null);
  const [typingOpen, setTypingOpen] = useState(false);
  const [myPlayerId, setMyPlayerId] = useState<string>("");
  const [showLocationMenu, setShowLocationMenu] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const canvasRef = useRef<HTMLDivElement>(null);
  const typingTriggerRef = useRef<HTMLButtonElement>(null);
  const waveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clientIdRef = useRef<string>("");
  const activeZone =
    playerX < 260
      ? "The Commons (Spawn)"
      : playerX < 520
      ? "Project Lab"
      : "Arcade Studio";

  // Identification & Persistence
  useEffect(() => {
    let ignore = false;
    let id = localStorage.getItem("kenneth_portfolio_browser_id");
    if (!id) {
      id = typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `b_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      localStorage.setItem("kenneth_portfolio_browser_id", id);
    }
    clientIdRef.current = id;

    const timer = setTimeout(() => {
      if (!ignore) {
        setMyPlayerId(id!);
        const savedNick = localStorage.getItem("kenneth_portfolio_nickname") || "";
        const savedOutfit = localStorage.getItem("kenneth_portfolio_outfit") || getStableOutfitId(id!);
        setNickname(savedNick);
        setSelectedOutfit(savedOutfit);
      }
    }, 0);

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, []);

  // Fetch portfolio-wide viewers
  useEffect(() => {
    let ignore = false;
    const fetchPortfolioViewers = async () => {
      try {
        const bid = clientIdRef.current || "anon";
        const res = await fetch(`/api/presence?id=${encodeURIComponent(bid)}`, { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (!ignore) {
            setPortfolioViewerCount(Number(data.count) || 1);
          }
        }
      } catch {
        // ignore
      }
    };

    const timer = setTimeout(fetchPortfolioViewers, 0);
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, []);
  const syncRoom = useCallback(
    async (overrideX?: number, overrideY?: number, waveState?: boolean) => {
      const id = clientIdRef.current;
      if (!id) return;

      const currentX = overrideX !== undefined ? overrideX : playerX;
      const currentY = overrideY !== undefined ? overrideY : playerY;
      const currentWave = waveState !== undefined ? waveState : isWaving;

      try {
        if (hasJoined) {
          // Push local state
          await fetch("/api/community/room", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              id,
              nickname: nickname.trim() || "Explorer",
              outfitId: selectedOutfit,
              x: Math.round(currentX),
              y: Math.round(currentY),
              facing,
              isWalking,
              isWaving: currentWave,
              action: "sync",
            }),
          });
        }

        // Pull active room players
        const res = await fetch("/api/community/room", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          setPlayers(data.players || []);
          setRoomCount(Number(data.count) || 0);
        }
      } catch {
        // tolerate brief network blips
      }
    },
    [hasJoined, playerX, playerY, isWaving, nickname, selectedOutfit, facing, isWalking]
  );

  // Poll room at modest rate (every 1.8s) to keep bandwidth lightweight
  useEffect(() => {
    let ignore = false;
    const initialSync = async () => {
      if (!ignore) {
        await syncRoom();
      }
    };
    const timer = setTimeout(initialSync, 0);

    const interval = setInterval(() => {
      syncRoom();
    }, 1800);

    return () => {
      ignore = true;
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, [syncRoom]);

  // Cleanup on unmount (leave room)
  useEffect(() => {
    return () => {
      if (clientIdRef.current) {
        fetch("/api/community/room", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: clientIdRef.current, action: "leave" }),
          keepalive: true,
        }).catch(() => {});
      }
    };
  }, []);

  // Wave Action
  const triggerWave = useCallback(() => {
    setIsWaving(true);
    setAnnouncement("You waved at the room!");
    if (waveTimeoutRef.current) clearTimeout(waveTimeoutRef.current);
    syncRoom(playerX, playerY, true);

    waveTimeoutRef.current = setTimeout(() => {
      setIsWaving(false);
      syncRoom(playerX, playerY, false);
    }, 1800);
  }, [syncRoom, playerX, playerY]);

  // Keyboard navigation & controls (WASD / Arrows)
  useEffect(() => {
    if (!hasJoined) return;

    const keysDown = new Set<string>();

    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept when typing in inputs or dialogs
      if (
        document.activeElement instanceof HTMLInputElement ||
        document.activeElement instanceof HTMLTextAreaElement ||
        document.querySelector('[role="dialog"]')
      ) {
        return;
      }

      const key = e.key.toLowerCase();
      if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright", "e"].includes(key)) {
        if (key !== "tab") e.preventDefault();
      }

      // Wave trigger (key 'e')
      if (key === "e") {
        triggerWave();
        return;
      }

      keysDown.add(key);
      updateMovement();
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysDown.delete(e.key.toLowerCase());
      if (keysDown.size === 0) {
        setIsWalking(false);
      }
    };

    const updateMovement = () => {
      const step = 8;
      let dx = 0;
      let dy = 0;
      let newFacing = facing;

      if (keysDown.has("w") || keysDown.has("arrowup")) {
        dy -= step;
        newFacing = "up";
      }
      if (keysDown.has("s") || keysDown.has("arrowdown")) {
        dy += step;
        newFacing = "down";
      }
      if (keysDown.has("a") || keysDown.has("arrowleft")) {
        dx -= step;
        newFacing = "left";
      }
      if (keysDown.has("d") || keysDown.has("arrowright")) {
        dx += step;
        newFacing = "right";
      }

      if (dx !== 0 || dy !== 0) {
        setIsWalking(true);
        setFacing(newFacing);

        setPlayerX((prevX) => {
          const nextX = Math.max(30, Math.min(730, prevX + dx));
          return nextX;
        });
        setPlayerY((prevY) => {
          const nextY = Math.max(60, Math.min(410, prevY + dy));
          return nextY;
        });
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [hasJoined, facing, triggerWave]);

  // Teleport / "Go to" Action for accessibility
  const handleTeleport = (loc: (typeof LOCATIONS)[number]) => {
    setPlayerX(loc.x);
    setPlayerY(loc.y);
    setAnnouncement(`Traveled to ${loc.name}.`);
    syncRoom(loc.x, loc.y, false);
  };

  // Join Room handler
  const handleJoinRoom = () => {
    const nick = nickname.trim() || "Explorer";
    localStorage.setItem("kenneth_portfolio_nickname", nick);
    localStorage.setItem("kenneth_portfolio_outfit", selectedOutfit);
    setHasJoined(true);
    setAnnouncement(`Joined Kenneth Bitun's Pixel Studio as ${nick}!`);
    setTimeout(() => {
      syncRoom(130, 220, false);
    }, 50);
  };

  // Check proximity to interactive stations
  const isNearFoodcast = playerX >= 310 && playerX <= 390 && playerY >= 150 && playerY <= 260;
  const isNearSupremo = playerX >= 410 && playerX <= 490 && playerY >= 150 && playerY <= 260;
  const isNearArcade = playerX >= 600 && playerX <= 680 && playerY >= 150 && playerY <= 260;

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      {/* Top Breadcrumb & Status Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:bg-active-surface transition-colors"
          >
            <FiArrowLeft className="size-4" />
            Back to Portfolio
          </Link>
          <div className="h-4 w-px bg-line" aria-hidden="true" />
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-ink flex items-center gap-2">
            <span className="font-pixel text-accent">■</span> Kenneth Bitun Studio
          </h1>
        </div>

        {/* Distinct Viewer & Player Counts */}
        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="flex items-center gap-1.5 text-muted">
            <span className="size-2 rounded-full bg-emerald-500" aria-hidden="true" />
            <span>Portfolio viewers: </span>
            <b className="text-ink">{portfolioViewerCount ?? "..."}</b>
          </div>
          <div className="flex items-center gap-1.5 text-muted border-l border-line pl-4">
            <FiUsers className="size-3.5 text-accent" />
            <span>In Room: </span>
            <b className="text-ink">{roomCount}</b>
          </div>
        </div>
      </div>

      {/* Screen reader live announcements */}
      <div className="sr-only" aria-live="polite" role="status">
        {announcement}
      </div>

      {/* Main Studio Display: Preview & Customize OR Live Canvas */}
      {!hasJoined ? (
        /* Preview & Join Room Screen */
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 rounded-2xl border border-line bg-surface p-6 sm:p-8 shadow-sm">
          {/* Left: Room Preview card */}
          <div className="md:col-span-2 space-y-4">
            <div className="relative aspect-[16/9] w-full rounded-xl border border-line bg-paper/70 overflow-hidden flex flex-col items-center justify-center p-6 text-center">
              <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(var(--ink)_1px,transparent_1px)] [background-size:16px_16px]" />
              <div className="relative z-10 flex flex-col items-center gap-3 max-w-md">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-active-surface border border-line px-3 py-1 font-mono text-[11px] text-muted">
                  <FiCompass className="text-accent" /> 2D Top-Down Interactive Space
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-ink">
                  Welcome to Kenneth&apos;s Studio
                </h2>
                <p className="text-xs sm:text-sm text-muted leading-relaxed">
                  Explore three interconnected spaces: <b>The Commons</b> (lounge & spawn),{" "}
                  <b>Project Lab</b> (interactive FOODCAST and Supremo Barber displays), and{" "}
                  <b>The Arcade</b> (playable typing trainer).
                </p>
                <button
                  type="button"
                  onClick={handleJoinRoom}
                  className="mt-2 inline-flex items-center justify-center min-h-[44px] px-8 rounded-lg bg-ink text-paper text-sm font-semibold hover:opacity-90 transition-all shadow-md focus-visible:outline-2 focus-visible:outline-focus"
                >
                  Join Room Now
                </button>
              </div>
            </div>
            <p className="text-xs text-muted flex items-center gap-1.5">
              <FiHelpCircle className="size-3.5" /> Move with WASD, Arrow keys, or touch buttons.
              Wave at other visitors in real time!
            </p>
          </div>

          {/* Right: Customization Panel */}
          <div className="space-y-4 border-t md:border-t-0 md:border-l border-line md:pl-6 pt-6 md:pt-0">
            <h3 className="text-sm font-bold text-ink uppercase tracking-wider font-mono">
              Customize Your Character
            </h3>

            {/* Character Preview */}
            <div className="flex flex-col items-center justify-center p-4 rounded-xl border border-line bg-paper/50">
              <div className="size-20 flex items-center justify-center rounded-2xl bg-surface border border-line shadow-xs mb-2">
                <PixelCharacterSvg outfitId={selectedOutfit} size={64} />
              </div>
              <span className="font-semibold text-xs text-ink">
                {getOutfitById(selectedOutfit).name}
              </span>
              <span className="text-[11px] text-muted">
                {getOutfitById(selectedOutfit).hair} hairstyle · {getOutfitById(selectedOutfit).headwear}
              </span>
            </div>

            {/* Nickname input */}
            <div>
              <label htmlFor="nick-input" className="block text-xs font-semibold text-muted mb-1">
                Nickname (Optional)
              </label>
              <input
                id="nick-input"
                type="text"
                maxLength={16}
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="e.g. PixelDev"
                className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-xs text-ink outline-none focus:border-focus"
              />
            </div>

            {/* Archetype / Outfit Selector */}
            <div>
              <label className="block text-xs font-semibold text-muted mb-1.5">
                Choose Archetype
              </label>
              <div className="grid grid-cols-3 gap-2">
                {CHARACTER_OUTFITS.map((outfit) => {
                  const isSelected = selectedOutfit === outfit.id;
                  return (
                    <button
                      key={outfit.id}
                      type="button"
                      onClick={() => setSelectedOutfit(outfit.id)}
                      className={`flex flex-col items-center justify-center p-2 rounded-lg border transition-all ${
                        isSelected
                          ? "border-focus ring-1 ring-focus bg-active-surface"
                          : "border-line bg-surface hover:bg-paper"
                      }`}
                      aria-label={`Select ${outfit.name}`}
                    >
                      <PixelCharacterSvg outfitId={outfit.id} size={32} isPortrait />
                      <span className="text-[10px] font-medium text-ink mt-1 truncate max-w-full">
                        {outfit.name.split(" ")[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Live 2D Game Room Screen */
        <div className="space-y-4">
          {/* Action Bar: Current Zone, Wave Button, Keyboard Locations Menu */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface px-4 py-2.5 shadow-xs">
            <div className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-accent animate-ping" aria-hidden="true" />
              <span className="text-xs text-muted">Current Zone:</span>
              <strong className="text-xs font-bold text-ink">{activeZone}</strong>
            </div>

            <div className="flex items-center gap-2">
              {/* Wave Action */}
              <button
                type="button"
                onClick={triggerWave}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:bg-active-surface transition-all active:scale-95 focus-visible:outline-2 focus-visible:outline-focus"
              >
                <LuHand className={`size-3.5 text-accent ${isWaving ? "animate-bounce" : ""}`} />
                <span>Wave</span>
                <span className="font-mono text-[10px] text-muted border border-line rounded px-1">
                  E
                </span>
              </button>

              {/* Accessible Locations Menu Trigger */}
              <button
                type="button"
                onClick={() => setShowLocationMenu(!showLocationMenu)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:bg-active-surface focus-visible:outline-2 focus-visible:outline-focus"
                aria-expanded={showLocationMenu}
              >
                <FiCompass className="size-3.5 text-focus" />
                <span>Go to location</span>
              </button>

              {/* Change Outfit Button */}
              <button
                type="button"
                onClick={() => setHasJoined(false)}
                className="rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs text-muted hover:text-ink transition-colors"
                title="Change outfit or nickname"
              >
                Edit character
              </button>
            </div>
          </div>

          {/* Accessible Locations Menu (Dropdown / List) */}
          {showLocationMenu && (
            <div
              className="rounded-xl border border-line bg-surface p-3 shadow-md grid grid-cols-2 sm:grid-cols-4 gap-2 animate-in fade-in"
              role="region"
              aria-label="Accessible location teleport"
            >
              {LOCATIONS.map((loc) => (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => {
                    handleTeleport(loc);
                    setShowLocationMenu(false);
                  }}
                  className="flex flex-col items-start p-2 rounded-lg border border-line hover:border-focus hover:bg-active-surface text-left transition-all"
                >
                  <span className="text-xs font-bold text-ink">{loc.name}</span>
                  <span className="text-[10px] text-muted">{loc.zone}</span>
                </button>
              ))}
            </div>
          )}

          {/* Interactive World Canvas Stage */}
          <div
            ref={canvasRef}
            className="relative w-full aspect-[16/9] max-h-[500px] min-h-[360px] rounded-2xl border-2 border-line bg-[#f8f7f2] dark:bg-[#181d21] overflow-hidden select-none shadow-inner"
            role="application"
            aria-label="Interactive 2D studio canvas. Use WASD or arrows to move."
          >
            {/* Top-down Room Floor & Architecture */}
            {/* Zone Dividers / Walls */}
            <div className="absolute inset-0 grid grid-cols-3 divide-x-2 divide-dashed divide-line/60 pointer-events-none">
              {/* Zone 1: Commons */}
              <div className="relative p-4 flex flex-col justify-between">
                <div className="inline-flex items-center gap-1.5 w-fit rounded-md bg-paper/90 px-2.5 py-1 border border-line text-[11px] font-mono font-bold text-ink shadow-xs">
                  ☕ The Commons
                </div>
                {/* Visual Rug & Sofas */}
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-24 rounded-xl border border-line/70 bg-active-surface/50 flex items-center justify-center pointer-events-none">
                  <span className="text-[10px] font-mono text-muted">Lounge Carpet</span>
                </div>
              </div>

              {/* Zone 2: Project Lab */}
              <div className="relative p-4 flex flex-col justify-between">
                <div className="inline-flex items-center gap-1.5 w-fit rounded-md bg-paper/90 px-2.5 py-1 border border-line text-[11px] font-mono font-bold text-ink shadow-xs">
                  🔬 Project Lab
                </div>

                {/* FOODCAST Project Screen Station */}
                <div className="absolute left-[30%] top-[45%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1">
                  <div
                    className={`p-2 rounded-xl border transition-all cursor-pointer ${
                      isNearFoodcast
                        ? "border-focus ring-2 ring-focus/40 bg-surface scale-105 shadow-md"
                        : "border-line bg-surface/80"
                    }`}
                    onClick={() => setInspectedProject("foodcast")}
                  >
                    <FiTv className="size-6 text-[#568f67]" />
                  </div>
                  <span className="text-[10px] font-mono font-semibold text-ink bg-paper/80 px-1.5 rounded">
                    Foodcast
                  </span>
                  {isNearFoodcast && (
                    <button
                      type="button"
                      onClick={() => setInspectedProject("foodcast")}
                      className="px-2 py-0.5 rounded bg-ink text-paper text-[10px] font-bold animate-bounce shadow-xs"
                    >
                      Inspect
                    </button>
                  )}
                </div>

                {/* SUPREMO BARBER Project Screen Station */}
                <div className="absolute left-[70%] top-[45%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1">
                  <div
                    className={`p-2 rounded-xl border transition-all cursor-pointer ${
                      isNearSupremo
                        ? "border-focus ring-2 ring-focus/40 bg-surface scale-105 shadow-md"
                        : "border-line bg-surface/80"
                    }`}
                    onClick={() => setInspectedProject("supremo")}
                  >
                    <FiTv className="size-6 text-[#9b7650]" />
                  </div>
                  <span className="text-[10px] font-mono font-semibold text-ink bg-paper/80 px-1.5 rounded">
                    Supremo Barber
                  </span>
                  {isNearSupremo && (
                    <button
                      type="button"
                      onClick={() => setInspectedProject("supremo")}
                      className="px-2 py-0.5 rounded bg-ink text-paper text-[10px] font-bold animate-bounce shadow-xs"
                    >
                      Inspect
                    </button>
                  )}
                </div>
              </div>

              {/* Zone 3: Arcade Studio */}
              <div className="relative p-4 flex flex-col justify-between">
                <div className="inline-flex items-center gap-1.5 w-fit rounded-md bg-paper/90 px-2.5 py-1 border border-line text-[11px] font-mono font-bold text-ink shadow-xs">
                  🕹️ The Arcade
                </div>

                {/* Typing Arcade Cabinet Station */}
                <div className="absolute left-1/2 top-[45%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1">
                  <div
                    className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                      isNearArcade
                        ? "border-focus ring-2 ring-focus/40 bg-surface scale-105 shadow-md"
                        : "border-line bg-surface/80"
                    }`}
                    onClick={() => setTypingOpen(true)}
                  >
                    <span className="text-xl" aria-hidden="true">
                      ⌨️
                    </span>
                  </div>
                  <span className="text-[10px] font-mono font-semibold text-ink bg-paper/80 px-1.5 rounded">
                    Typing Test
                  </span>
                  {isNearArcade && (
                    <button
                      type="button"
                      onClick={() => setTypingOpen(true)}
                      className="px-2 py-0.5 rounded bg-ink text-paper text-[10px] font-bold animate-bounce shadow-xs"
                    >
                      Launch
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Other Remote Room Players */}
            {players
              .filter((p) => p.id !== myPlayerId)
              .map((remotePlayer) => {
                // Map logical x/y coordinates to percentage within canvas
                const posXPercent = (remotePlayer.x / 760) * 100;
                const posYPercent = (remotePlayer.y / 440) * 100;

                return (
                  <div
                    key={remotePlayer.id}
                    className="absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-300 motion-reduce:transition-none pointer-events-none flex flex-col items-center z-10"
                    style={{ left: `${posXPercent}%`, top: `${posYPercent}%` }}
                  >
                    {/* Remote Player Nametag */}
                    <span className="text-[10px] font-mono font-semibold text-ink bg-surface/90 border border-line px-1.5 py-0.5 rounded shadow-xs mb-0.5 whitespace-nowrap">
                      {remotePlayer.nickname}
                    </span>
                    <PixelCharacterSvg
                      outfitId={remotePlayer.outfitId}
                      facing={remotePlayer.facing}
                      isWalking={remotePlayer.isWalking}
                      isWaving={remotePlayer.isWaving}
                      size={36}
                    />
                  </div>
                );
              })}

            {/* Local Active Player */}
            <div
              className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-20 transition-all duration-75 motion-reduce:transition-none"
              style={{
                left: `${(playerX / 760) * 100}%`,
                top: `${(playerY / 440) * 100}%`,
              }}
            >
              {/* Local Player Nametag with (You) indicator */}
              <span className="text-[10px] font-mono font-bold text-accent bg-surface border border-focus px-1.5 py-0.5 rounded shadow-xs mb-0.5 whitespace-nowrap">
                {nickname.trim() || "You"}
              </span>
              <PixelCharacterSvg
                outfitId={selectedOutfit}
                facing={facing}
                isWalking={isWalking}
                isWaving={isWaving}
                size={38}
              />
            </div>
          </div>

          {/* Touch / On-Screen Movement Controls (Phones & Tablets) */}
          <div className="flex sm:hidden items-center justify-between gap-4 p-3 rounded-xl border border-line bg-surface">
            {/* Directional Pad */}
            <div className="grid grid-cols-3 gap-1">
              <div />
              <button
                type="button"
                className="h-10 w-10 flex items-center justify-center rounded-lg border border-line bg-paper active:bg-active-surface text-ink font-bold text-sm"
                onClick={() => {
                  setPlayerY((y) => Math.max(60, y - 18));
                  setFacing("up");
                }}
                aria-label="Move Up"
              >
                ▲
              </button>
              <div />
              <button
                type="button"
                className="h-10 w-10 flex items-center justify-center rounded-lg border border-line bg-paper active:bg-active-surface text-ink font-bold text-sm"
                onClick={() => {
                  setPlayerX((x) => Math.max(30, x - 18));
                  setFacing("left");
                }}
                aria-label="Move Left"
              >
                ◀
              </button>
              <button
                type="button"
                className="h-10 w-10 flex items-center justify-center rounded-lg border border-line bg-paper active:bg-active-surface text-ink font-bold text-sm"
                onClick={() => {
                  setPlayerY((y) => Math.min(410, y + 18));
                  setFacing("down");
                }}
                aria-label="Move Down"
              >
                ▼
              </button>
              <button
                type="button"
                className="h-10 w-10 flex items-center justify-center rounded-lg border border-line bg-paper active:bg-active-surface text-ink font-bold text-sm"
                onClick={() => {
                  setPlayerX((x) => Math.min(730, x + 18));
                  setFacing("right");
                }}
                aria-label="Move Right"
              >
                ▶
              </button>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={triggerWave}
                className="min-h-[40px] px-4 rounded-lg bg-active-surface border border-line text-xs font-bold text-ink"
              >
                Wave 👋
              </button>
              <button
                type="button"
                onClick={() => setShowLocationMenu(!showLocationMenu)}
                className="min-h-[40px] px-4 rounded-lg bg-surface border border-line text-xs text-muted"
              >
                Go to...
              </button>
            </div>
          </div>

          {/* Who's in the Room: Player List */}
          <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-line pb-2.5">
              <h3 className="text-xs font-mono uppercase tracking-wider font-bold text-muted flex items-center gap-2">
                <FiUsers className="size-4 text-accent" />
                Active Explorers in Room ({players.length || 1})
              </h3>
              <span className="text-[11px] text-muted">Syncing live presence</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {/* Local Player */}
              <div className="flex items-center gap-3 p-2.5 rounded-xl border border-focus/60 bg-active-surface/50">
                <div className="size-10 rounded-lg border border-line bg-surface flex items-center justify-center shrink-0">
                  <PixelCharacterSvg outfitId={selectedOutfit} size={32} isPortrait />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-xs text-ink truncate">
                      {nickname.trim() || "Explorer"}
                    </span>
                    <span className="text-[10px] font-bold text-accent">(You)</span>
                  </div>
                  <p className="text-[10px] text-muted truncate">
                    {getOutfitById(selectedOutfit).name}
                  </p>
                </div>
              </div>

              {/* Other Active Remote Players */}
              {players
                .filter((p) => p.id !== myPlayerId)
                .map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center gap-3 p-2.5 rounded-xl border border-line bg-surface"
                  >
                    <div className="size-10 rounded-lg border border-line bg-paper flex items-center justify-center shrink-0">
                      <PixelCharacterSvg outfitId={p.outfitId} size={32} isPortrait />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-xs text-ink truncate">{p.nickname}</span>
                        {p.isWaving && <span className="text-xs animate-bounce">👋</span>}
                      </div>
                      <p className="text-[10px] text-muted truncate">
                        {getOutfitById(p.outfitId).name}
                      </p>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* Project Inspector Modal */}
      {inspectedProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md bg-paper/85 dark:bg-paper/90"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-2xl border border-line bg-surface p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h3 className="text-base font-bold text-ink">
                {inspectedProject === "foodcast" ? "FOODCAST Platform" : "Supremo Barber"}
              </h3>
              <button
                type="button"
                onClick={() => setInspectedProject(null)}
                className="p-1 rounded-md text-muted hover:text-ink"
              >
                <FiX className="size-5" />
              </button>
            </div>

            <p className="text-xs leading-relaxed text-muted">
              {inspectedProject === "foodcast"
                ? "An AI-powered agricultural and fisheries price forecasting platform built by Kenneth Bitun using PyTorch, LSTM, LightGBM, and Next.js."
                : "An appointment booking and salon management system designed for barbers and customers with real-time slot scheduling."}
            </p>

            <div className="flex justify-end gap-2 pt-2 border-t border-line">
              <a
                href={
                  inspectedProject === "foodcast"
                    ? "https://foodcastt.vercel.app/"
                    : "https://supremobarber.vercel.app/"
                }
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-ink text-paper text-xs font-semibold hover:opacity-90 transition-opacity"
              >
                Visit Live Site ↗
              </a>
              <button
                type="button"
                onClick={() => setInspectedProject(null)}
                className="px-4 py-2 rounded-lg border border-line text-xs font-medium text-ink hover:bg-active-surface"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Typing Arcade Modal */}
      {typingOpen && (
        <TypingModal
          isOpen={typingOpen}
          onClose={() => setTypingOpen(false)}
          triggerRef={typingTriggerRef}
        />
      )}
    </div>
  );
}
