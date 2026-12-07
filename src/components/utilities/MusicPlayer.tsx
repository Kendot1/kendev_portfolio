"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { FiChevronDown, FiList, FiMusic, FiSearch, FiSkipBack, FiSkipForward, FiX } from "react-icons/fi";
import styles from "@/styles/music-player.module.css";
type SpotifyTrack = { id: string; name: string; artist: string; image: string | null; duration: number };
const defaultTrack: SpotifyTrack = { id: "lJvRohYSrZM", name: "METAMORPHOSIS", artist: "INTERWORLD", image: null, duration: 143000 };
const time = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

export default function MusicPlayer({ suggestions = [] }: { suggestions?: SpotifyTrack[] }) {
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<"search" | "queue">("search");
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SpotifyTrack[] | null>(null);
  const [searchStatus, setSearchStatus] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchFailed, setSearchFailed] = useState(false);
  const [searchAttempt, setSearchAttempt] = useState(0);
  const [selected, setSelected] = useState<SpotifyTrack | null>(null);
  const [youtube, setYoutube] = useState<SpotifyTrack | null>(null);
  const [queue, setQueue] = useState<SpotifyTrack[]>([]);
  const [queueIndex, setQueueIndex] = useState(-1);
  const queueRef = useRef<SpotifyTrack[]>([]);
  const indexRef = useRef(-1);
  const endedRef = useRef(false);
  const [youtubeRequest, setYoutubeRequest] = useState(0);
  const [playing, setPlaying] = useState(false);
  const closeButton = useRef<HTMLButtonElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const youtubeFrame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (open) closeButton.current?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== "https://www.youtube.com" || event.source !== youtubeFrame.current?.contentWindow || typeof event.data !== "string") return;
      try {
        const data = JSON.parse(event.data);
        const state = data.event === "onStateChange" ? data.info : data.event === "infoDelivery" ? data.info?.playerState : undefined;
        if (typeof state === "number") {
          if (state === 1) endedRef.current = false;
          setPlaying(state === 1);
          if (state === 0 && !endedRef.current) {
            endedRef.current = true;
            const next = indexRef.current + 1;
            if (next < queueRef.current.length) {
              indexRef.current = next;
              setQueueIndex(next);
              setSelected(queueRef.current[next]);
              setYoutube(queueRef.current[next]);
              setYoutubeRequest(value => value + 1);
            }
          }
        }
      } catch { /* Ignore unrelated messages. */ }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useEffect(() => {
    const text = query.trim();
    if (!text) return;
    const controller = new AbortController();
    let deadline: number | undefined;
    const timer = window.setTimeout(async () => {
      deadline = window.setTimeout(() => {
        controller.abort();
        setSearching(false);
        setSearchFailed(true);
        setSearchStatus("Search timed out. Please try again.");
      }, 15000);
      try {
        const response = await fetch(`/api/youtube-music/search?q=${encodeURIComponent(text)}`, { signal: controller.signal });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Music search is unavailable.");
        if (!Array.isArray(data.tracks)) throw new Error("Music search returned an invalid response.");
        if (!controller.signal.aborted) {
          setResults(data.tracks);
          setSearchStatus(data.tracks.length ? "" : "No matches found. Try another search.");
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setSearchFailed(true);
          setSearchStatus(error instanceof Error ? error.message : "Music search is unavailable.");
        }
      } finally {
        clearTimeout(deadline);
        if (!controller.signal.aborted) setSearching(false);
      }
    }, 400);
    return () => { clearTimeout(timer); clearTimeout(deadline); controller.abort(); };
  }, [query, searchAttempt]);

  function updateQuery(value: string) {
    setQuery(value);
    setResults(null);
    setSearchStatus("");
    setSearchFailed(false);
    setSearching(Boolean(value.trim()));
  }

  function playQueue(index: number) {
    const track = queueRef.current[index];
    if (!track) return;
    endedRef.current = false;
    indexRef.current = index;
    setQueueIndex(index);
    setPlaying(false);
    setSelected(track);
    setYoutube(track);
    setYoutubeRequest(value => value + 1);
  }

  function selectResult(index: number) {
    const playlist = query.trim() ? results : suggestions;
    if (!playlist) return;
    queueRef.current = playlist;
    setQueue(playlist);
    playQueue(index);
  }

  return <div className={styles.player} onKeyDown={event => {
    if (event.key === "Escape" && open) { event.stopPropagation(); setOpen(false); trigger.current?.focus(); }
  }}>
    <section className={styles.panel} hidden={!open} aria-label="Music player">
      <div className={styles.nowPlaying}>
      <header className={styles.header}><span>Now playing</span><div className={styles.headerActions}><button type="button" aria-label="Previous track" disabled={queueIndex <= 0} onClick={() => playQueue(queueIndex - 1)}><FiSkipBack aria-hidden="true" /></button><button type="button" aria-label="Next track" disabled={queueIndex < 0 || queueIndex >= queue.length - 1} onClick={() => playQueue(queueIndex + 1)}><FiSkipForward aria-hidden="true" /></button><span className={styles.headerDivider} aria-hidden="true" /><button ref={closeButton} type="button" aria-label="Close music player" onClick={() => { setOpen(false); trigger.current?.focus(); }}><FiX aria-hidden="true" /></button></div></header>
      {!youtube && <p className={styles.searchStatus} style={{ color: "#ddd", padding: "12px 0" }}>METAMORPHOSIS · INTERWORLD</p>}
      {youtube && <div className={styles.youtubeEmbed}><iframe ref={youtubeFrame} key={`${youtube.id}-${youtubeRequest}`} title={`YouTube player: ${youtube.name}`} src={`https://www.youtube.com/embed/${youtube.id}?autoplay=1&enablejsapi=1&playsinline=1`} width="328" height="185" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen onLoad={() => youtubeFrame.current?.contentWindow?.postMessage(JSON.stringify({ event: "listening" }), "https://www.youtube.com")} /></div>}

      <button type="button" className={styles.libraryToggle} aria-expanded={libraryOpen} aria-controls="music-library" onClick={() => setLibraryOpen(!libraryOpen)}><FiList aria-hidden="true" /><span>Playlist</span><FiChevronDown aria-hidden="true" /></button>
      </div>
      <div id="music-library" className={styles.library} hidden={!libraryOpen}>
      <div className={styles.libraryContent}>
      <div className={styles.libraryTabs} role="group" aria-label="Music library view"><button type="button" aria-pressed={view === "search"} onClick={() => setView("search")}>Search</button><button type="button" aria-pressed={view === "queue"} onClick={() => setView("queue")}>Up next <span>{Math.max(0, queue.length - queueIndex - 1)}</span></button></div>
      {view === "search" && <>
      <div className={styles.search}>
        <label htmlFor="spotify-search">Search song</label>
        <div className={styles.searchField}>
          <FiSearch className={styles.searchIcon} aria-hidden="true" />
          <input ref={searchInput} id="spotify-search" type="search" maxLength={100} value={query} onChange={event => updateQuery(event.target.value)} placeholder="Song or artist" />
          {query && <button type="button" aria-label="Clear search" onClick={() => { updateQuery(""); searchInput.current?.focus(); }}><FiX aria-hidden="true" /></button>}
        </div>
      </div>
      <p className={styles.searchStatus} role="status">{searching ? "Searching YouTube Music…" : searchStatus}</p>
      {searchFailed && <button type="button" className={styles.retrySearch} onClick={() => { setSearchFailed(false); setSearchStatus(""); setSearching(true); setSearchAttempt(value => value + 1); }}>Retry search</button>}
      {!query.trim() && <p className={styles.upNext}>Suggested playlist</p>}
      {(query.trim() ? results : suggestions)?.length ? <div className={styles.trackList} role="group" aria-label={query.trim() ? "YouTube Music search results" : "Suggested playlist"}>{(query.trim() ? results : suggestions)!.map((track, index) => {
        const content = <>{track.image ? <Image className={styles.rowCover} src={track.image} alt="" width={40} height={40} unoptimized /> : <span className={styles.rowCover} aria-hidden="true"><FiMusic /></span>}<span className={styles.rowText}><strong>{track.name}</strong><small>{track.artist}</small></span><span className={styles.rowEnd}>{track.duration > 0 ? time(track.duration / 1000) : "--:--"}</span></>;
        return <button type="button" key={track.id} title={`${track.name} — ${track.artist}`} aria-current={selected?.id === track.id || undefined} onClick={() => selectResult(index)}>{content}</button>;
      })}</div> : <div className={styles.emptyList} />}
      </>}
      {view === "queue" && (queueIndex >= 0 && queueIndex + 1 < queue.length ? <div className={styles.trackList} role="group" aria-label="Up next">{queue.slice(queueIndex + 1).map((track, index) => <button type="button" key={`${track.id}-${index}`} onClick={() => playQueue(queueIndex + index + 1)}>{track.image ? <Image className={styles.rowCover} src={track.image} alt="" width={40} height={40} unoptimized /> : <span className={styles.rowCover}><FiMusic aria-hidden="true" /></span>}<span className={styles.rowText}><strong>{track.name}</strong><small>{track.artist}</small></span><span className={styles.rowEnd}>{track.duration > 0 ? time(track.duration / 1000) : "--:--"}</span></button>)}</div> : <div className={styles.emptyList}><p className={styles.searchStatus}>{queue.length ? "End of queue." : "Choose a song to start a queue."}</p></div>)}
      </div>
      </div>
    </section>
    <button ref={trigger} type="button" data-music-trigger="" className={styles.trigger} aria-label={open ? "Close music player" : "Open music player"} aria-expanded={open} onClick={() => { if (!youtube) setYoutube(defaultTrack); setOpen(!open); }}><FiMusic aria-hidden="true" />{playing && <span className={styles.equalizer} aria-hidden="true"><i /><i /><i /></span>}</button>
  </div>;
}
