"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { FiHeart } from "react-icons/fi";

export default function PortfolioLikes() {
  const [likeCount, setLikeCount] = useState<number | null>(null);
  const [hasLiked, setHasLiked] = useState<boolean>(false);
  const [likesUnavailable, setLikesUnavailable] = useState<boolean>(false);
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [animating, setAnimating] = useState<boolean>(false);
  const [srAnnouncement, setSrAnnouncement] = useState<string>("");

  const visitorIdRef = useRef<string>("");

  const getOrCreateVisitorId = useCallback(() => {
    if (typeof window === "undefined") return "";
    try {
      let id = localStorage.getItem("kenneth_portfolio_visitor_id");
      if (!id) {
        id = typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `v_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
        localStorage.setItem("kenneth_portfolio_visitor_id", id);
      }
      return id;
    } catch {
      return `v_anon_${Date.now()}`;
    }
  }, []);

  const fetchLikes = useCallback(async (vId: string) => {
    try {
      const res = await fetch(`/api/likes?visitorId=${encodeURIComponent(vId)}`, {
        cache: "no-store",
      });
      if (!res.ok) {
        setLikesUnavailable(true);
        return;
      }
      const data = await res.json();
      if (data.unavailable) {
        setLikesUnavailable(true);
      } else {
        setLikesUnavailable(false);
        setLikeCount(Number(data.count) || 0);
        setHasLiked(Boolean(data.hasLiked));
      }
    } catch {
      setLikesUnavailable(true);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    const vId = getOrCreateVisitorId();
    visitorIdRef.current = vId;

    const timer = setTimeout(() => {
      if (!ignore) {
        fetchLikes(vId);
      }
    }, 0);

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [getOrCreateVisitorId, fetchLikes]);

  const toggleLike = async () => {
    if (isUpdating) return;
    setIsUpdating(true);

    const vId = visitorIdRef.current || getOrCreateVisitorId();
    const action = hasLiked ? "unlike" : "like";

    // Optimistic state toggle
    const prevCount = likeCount ?? 0;
    const nextHasLiked = !hasLiked;
    const nextCount = nextHasLiked ? prevCount + 1 : Math.max(0, prevCount - 1);

    setHasLiked(nextHasLiked);
    setLikeCount(nextCount);
    if (nextHasLiked) {
      setAnimating(true);
      setTimeout(() => setAnimating(false), 450);
      setSrAnnouncement(`You liked Kenneth's portfolio. Total likes: ${nextCount}.`);
    } else {
      setSrAnnouncement(`You unliked Kenneth's portfolio. Total likes: ${nextCount}.`);
    }

    try {
      const res = await fetch("/api/likes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visitorId: vId, action }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setLikeCount(Number(data.count));
        setHasLiked(Boolean(data.hasLiked));
      } else {
        // Rollback
        setHasLiked(hasLiked);
        setLikeCount(prevCount);
        setLikesUnavailable(true);
      }
    } catch {
      // Rollback
      setHasLiked(hasLiked);
      setLikeCount(prevCount);
      setLikesUnavailable(true);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div
      className="portfolio-likes flex min-h-9 w-full items-center justify-between gap-2 px-1 text-[12px] text-muted select-none"
      aria-label="Portfolio likes"
    >
      {/* Screen reader announcement */}
      <div className="sr-only" aria-live="polite" role="status">
        {srAnnouncement}
      </div>

      {/* Left: Label and count */}
      <span className="truncate">
        <span>Portfolio likes </span>
        <strong className="font-mono text-[12px] text-ink font-semibold">
          {likesUnavailable ? (
            <span className="text-[11px] font-normal text-muted">—</span>
          ) : likeCount !== null ? (
            likeCount.toLocaleString()
          ) : (
            <span className="text-[11px] font-normal text-muted">...</span>
          )}
        </strong>
      </span>

      {/* Right: Heart button with Like / Liked label */}
      <button
        type="button"
        disabled={isUpdating}
        onClick={toggleLike}
        className={`group/like inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[12px] font-medium transition-all duration-150 focus-visible:outline-2 focus-visible:outline-focus ${
          hasLiked
            ? "text-red-500 hover:text-red-600 bg-red-500/10 dark:bg-red-500/15"
            : "text-ink hover:text-red-500 hover:bg-active-surface"
        }`}
        aria-pressed={hasLiked}
        aria-label={
          hasLiked
            ? `Liked. Click to unlike. Total likes: ${likeCount ?? 0}`
            : `Like portfolio. Total likes: ${likeCount ?? 0}`
        }
      >
        <FiHeart
          className={`size-[14px] shrink-0 transition-transform duration-200 motion-reduce:transition-none ${
            hasLiked ? "fill-current text-red-500" : "text-muted group-hover/like:text-red-500"
          } ${animating ? "scale-135 motion-reduce:scale-100" : ""}`}
          aria-hidden="true"
        />
        <span className="text-[11.5px] font-medium leading-none">
          {hasLiked ? "Liked" : "Like"}
        </span>
      </button>
    </div>
  );
}
