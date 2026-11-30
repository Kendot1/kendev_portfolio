"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import { LuHand } from "react-icons/lu";
import { AVATAR_EVENT, AVATAR_KEY, AvatarPortrait, avatarId, readAvatar } from "@/lib/studio-avatars";

export default function LivePresencePoke() {
  // Live viewers state
  const [viewerCount, setViewerCount] = useState<number | null>(null);
  const [viewersUnavailable, setViewersUnavailable] = useState(false);
  const [visitorOutfitId, setVisitorOutfitId] = useState<string>("explorer");
  const [otherAvatars, setOtherAvatars] = useState<string[]>([]);

  // Poke state
  const [pokeCount, setPokeCount] = useState<number | null>(null);
  const [pokesUnavailable, setPokesUnavailable] = useState(false);
  const [isPoking, setIsPoking] = useState(false);
  const [handBouncing, setHandBouncing] = useState(false);
  const [pokeFeedback, setPokeFeedback] = useState<string>("");
  const [srAnnouncement, setSrAnnouncement] = useState<string>("");

  const browserIdRef = useRef<string>("");

  const getOrCreateBrowserId = useCallback(() => {
    if (typeof window === "undefined") return "";
    try {
      let id = localStorage.getItem("kenneth_portfolio_browser_id");
      if (!id) {
        id = typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `b_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
        localStorage.setItem("kenneth_portfolio_browser_id", id);
      }
      return id;
    } catch {
      return `b_anon_${Date.now()}`;
    }
  }, []);

  const sendHeartbeat = useCallback(async () => {
    if (document.hidden) return;
    const bid = browserIdRef.current;
    if (!bid) return;

    try {
      const res = await fetch(`/api/presence?id=${encodeURIComponent(bid)}&avatar=${readAvatar()}`, {
        cache: "no-store",
      });
      if (!res.ok) {
        setViewersUnavailable(true);
        return;
      }
      const data = await res.json();
      if (data.unavailable) {
        setViewersUnavailable(true);
      } else {
        setViewersUnavailable(false);
        setViewerCount(Number(data.count) || 1);
        setOtherAvatars(Array.isArray(data.avatars) ? data.avatars.map(avatarId).slice(0, 2) : []);
      }
    } catch {
      setViewersUnavailable(true);
    }
  }, []);

  const fetchPokeCount = useCallback(async () => {
    try {
      const res = await fetch("/api/pokes", { cache: "no-store" });
      if (!res.ok) {
        setPokesUnavailable(true);
        return;
      }
      const data = await res.json();
      if (data.unavailable) {
        setPokesUnavailable(true);
      } else {
        setPokesUnavailable(false);
        setPokeCount(Number(data.count) || 0);
      }
    } catch {
      setPokesUnavailable(true);
    }
  }, []);

  const handlePoke = async () => {
    if (isPoking) return;
    setIsPoking(true);
    setPokeFeedback("");

    const bid = browserIdRef.current || getOrCreateBrowserId();
    const pokeId = typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `poke_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

    // Optimistic bounce
    setHandBouncing(true);
    setTimeout(() => setHandBouncing(false), 500);

    try {
      const res = await fetch("/api/pokes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pokeId, clientId: bid }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        const newCount = Number(data.count);
        setPokeCount(newCount);
        setPokeFeedback("+1");
        setSrAnnouncement(`You poked Kenneth! Total pokes: ${newCount}.`);

        setTimeout(() => {
          setPokeFeedback("");
        }, 900);
      } else if (res.status === 429) {
        setPokeFeedback("Slow down");
        setSrAnnouncement("Please wait a moment before poking again.");
        setTimeout(() => setPokeFeedback(""), 2000);
      } else {
        setPokesUnavailable(true);
        setSrAnnouncement("Poke service temporarily unavailable.");
      }
    } catch {
      setPokesUnavailable(true);
      setSrAnnouncement("Poke service temporarily unavailable.");
    } finally {
      setIsPoking(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    const bid = getOrCreateBrowserId();
    browserIdRef.current = bid;

    const timer = setTimeout(() => {
      if (!ignore) {
        setVisitorOutfitId(readAvatar());
        sendHeartbeat();
        fetchPokeCount();
      }
    }, 0);

    const interval = setInterval(sendHeartbeat, 25000);

    const onVisibilityChange = () => {
      if (!document.hidden) {
        sendHeartbeat();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    const updateAvatar = (event: Event) => {
      if (event instanceof StorageEvent && event.key !== AVATAR_KEY) return;
      setVisitorOutfitId(event instanceof CustomEvent ? avatarId(event.detail) : readAvatar());
      sendHeartbeat();
    };
    window.addEventListener(AVATAR_EVENT, updateAvatar);
    window.addEventListener("storage", updateAvatar);

    return () => {
      ignore = true;
      clearTimeout(timer);
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener(AVATAR_EVENT, updateAvatar);
      window.removeEventListener("storage", updateAvatar);
    };
  }, [getOrCreateBrowserId, sendHeartbeat, fetchPokeCount]);

  const avatarDisplayCount = viewersUnavailable ? 1 : viewerCount ? Math.min(3, Math.max(1, viewerCount)) : 1;

  return (
    <div
      className="live-presence-poke flex flex-col gap-0.5 w-full select-none"
      aria-label="Community presence and poke"
    >
      {/* Screen reader live region */}
      <div className="sr-only" aria-live="polite" role="status">
        {srAnnouncement}
      </div>

      {/* Row 1: Clickable Live viewers link to /community */}
      <Link
        href="/community"
        className="group/viewers flex items-center gap-2 px-2 py-1.5 text-[11.5px] text-muted hover:text-ink hover:underline rounded-md focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2 tablet:text-[13px] min-w-0 flex-wrap transition-colors"
        aria-label={
          viewersUnavailable
            ? "View community space. Live count unavailable."
            : viewerCount !== null
            ? `${viewerCount} ${viewerCount === 1 ? "viewer online" : "viewers online"}. Click to join community studio.`
            : "Connecting to presence..."
        }
      >
        <div className="flex -space-x-1.5 shrink-0 items-center">
          {[visitorOutfitId, ...otherAvatars].slice(0, avatarDisplayCount).map((outfit, i) => {
            return (
              <div
                key={i}
                className="size-[18px] rounded-full border border-paper overflow-hidden shadow-2xs shrink-0 bg-surface flex items-center justify-center group-hover/viewers:scale-105 transition-transform"
                style={{ zIndex: 3 - i }}
              >
                <AvatarPortrait id={outfit} className="size-full" />
              </div>
            );
          })}
        </div>

        <span className="leading-snug break-words">
          {viewersUnavailable ? (
            <span>Live count offline</span>
          ) : viewerCount === null ? (
            <span>Connecting...</span>
          ) : (
            <span>
              <b className="font-semibold text-ink group-hover/viewers:text-accent transition-colors">{viewerCount}</b>{" "}
              {viewerCount === 1 ? "viewer online" : "viewers online"}
            </span>
          )}
        </span>
      </Link>

      {/* Row 2: Poke action row with hand icon */}
      <button
        type="button"
        disabled={isPoking}
        onClick={handlePoke}
        className="group/poke flex min-h-11 w-full items-center justify-between gap-2.5 border-0 bg-transparent px-2 py-1.5 text-left text-[12px] text-ink hover:underline focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2 tablet:min-h-12 tablet:justify-between tablet:gap-3 tablet:rounded-none tablet:p-2 tablet:text-[14px]"
        aria-label={
          pokeCount !== null
            ? `Poke Kenneth. Current count: ${pokeCount}`
            : "Poke Kenneth"
        }
      >
        <span className="flex items-center gap-2.5 tablet:gap-3">
          <LuHand
            className={`size-[15px] shrink-0 text-ink tablet:size-4 transition-transform duration-300 motion-reduce:transition-none motion-reduce:animate-none ${
              handBouncing ? "animate-bounce scale-125 text-focus" : "group-hover/poke:scale-110"
            }`}
            aria-hidden="true"
          />
          <span className="font-medium">Poke</span>
        </span>

        <span className="flex items-center gap-1 font-mono text-[11px] text-muted tablet:text-[12px]">
          {pokeFeedback ? (
            <span className="font-bold text-accent transition-transform duration-300 scale-125 motion-reduce:scale-100">
              {pokeFeedback}
            </span>
          ) : pokesUnavailable ? (
            <span className="text-[10px]">offline</span>
          ) : pokeCount !== null ? (
            <span className="transition-all duration-300">
              {pokeCount.toLocaleString()}
            </span>
          ) : (
            <span>...</span>
          )}
        </span>
      </button>
    </div>
  );
}
