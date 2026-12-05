"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { FiChevronDown, FiList, FiMusic, FiX } from "react-icons/fi";
import styles from "@/styles/music-player.module.css";
import SpotifyPlaybackEmbed from "./SpotifyPlaybackEmbed";
type SpotifyTrack = { id: string; name: string; artist: string; image: string | null; duration: number };
const tracks = [
  { title: "Close Eyes", artist: "DVRST", id: "3CLSHJv5aUROAN2vfOyCOh" },
  { title: "ODIUM", artist: "LXST CXNTURY, Kingpin Skinny Pimp", id: "4yyX0nJqMpqaubcGdGsxx9" },
];
const time = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

export default function MusicPlayer() {
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SpotifyTrack[] | null>(null);
  const [searchStatus, setSearchStatus] = useState("");
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState<SpotifyTrack | null>(null);
  const [spotify, setSpotify] = useState<{ id: string; name: string } | null>({ id: "2ksyzVfU0WJoBpu8otr4pz", name: "METAMORPHOSIS" });
  const [spotifyPlaying, setSpotifyPlaying] = useState(false);
  const [playRequest, setPlayRequest] = useState(0);
  const closeButton = useRef<HTMLButtonElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) closeButton.current?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    const text = query.trim();
    if (!text) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/spotify/search?q=${encodeURIComponent(text)}`, { signal: controller.signal });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Spotify search is unavailable.");
        if (!controller.signal.aborted) {
          setResults(data.tracks);
          setSearchStatus(data.tracks.length ? "" : "No matches found. Try another search.");
        }
      } catch (error) {
        if (!controller.signal.aborted) setSearchStatus(error instanceof Error ? error.message : "Spotify search is unavailable.");
      } finally { if (!controller.signal.aborted) setSearching(false); }
    }, 400);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [query]);

  function updateQuery(value: string) {
    setQuery(value);
    setResults(null);
    setSearchStatus("");
    setSearching(Boolean(value.trim()));
  }

  function playTrack(next: number) {
    setSpotifyPlaying(false);
    setSpotify({ id: tracks[next].id, name: tracks[next].title });
    setPlayRequest(value => value + 1);
  }

  function playSpotify(track: SpotifyTrack) {
    setSpotifyPlaying(false);
    setSelected(track);
    setSpotify(track);
    setPlayRequest(value => value + 1);
  }

  return <div className={styles.player} onKeyDown={event => {
    if (event.key === "Escape" && open) { event.stopPropagation(); setOpen(false); trigger.current?.focus(); }
  }}>
    <section className={styles.panel} hidden={!open} aria-label="Music player">
      <div className={styles.nowPlaying}>
      <header className={styles.header}><span>Now playing</span><button ref={closeButton} type="button" aria-label="Close music player" onClick={() => { setOpen(false); trigger.current?.focus(); }}><FiX aria-hidden="true" /></button></header>
      {spotify && <div className={styles.spotifyEmbed}><SpotifyPlaybackEmbed key={`${spotify.id}-${playRequest}`} id={spotify.id} name={spotify.name} onPlayback={setSpotifyPlaying} autoplay={playRequest > 0} /></div>}
      <button type="button" className={styles.libraryToggle} aria-expanded={libraryOpen} aria-controls="music-library" onClick={() => setLibraryOpen(!libraryOpen)}><FiList aria-hidden="true" /><span>Playlist</span><FiChevronDown aria-hidden="true" /></button>
      </div>
      <div id="music-library" className={styles.libraryWrap} data-open={libraryOpen} inert={!libraryOpen}>
      <div className={styles.library}>
      <div className={styles.libraryContent}>
      <div className={styles.search}>
        <label htmlFor="spotify-search">Search song</label>
        <div className={styles.searchField}>
          <input ref={searchInput} id="spotify-search" type="search" maxLength={100} value={query} onChange={event => updateQuery(event.target.value)} placeholder="Song or artist" />
          {query && <button type="button" aria-label="Clear search" onClick={() => { updateQuery(""); searchInput.current?.focus(); }}><FiX aria-hidden="true" /></button>}
        </div>
      </div>
      <p className={styles.searchStatus} role="status">{searching ? "Searching Spotify…" : searchStatus}</p>
      {results && results.length > 0 && <div className={styles.trackList} role="group" aria-label="Spotify search results">{results.map(track => <button type="button" key={track.id} title={`${track.name} — ${track.artist}`} aria-current={selected?.id === track.id || undefined} onClick={() => playSpotify(track)}>
        {track.image ? <Image className={styles.rowCover} src={track.image} alt="" width={40} height={40} unoptimized /> : <span className={styles.rowCover} aria-hidden="true"><FiMusic /></span>}
        <span className={styles.rowText}><strong>{track.name}</strong><small>{track.artist}</small></span>
        <span className={styles.rowEnd}>{time(track.duration / 1000)}</span>
      </button>)}</div>}
      {(!query.trim() || (searchStatus && !results)) && <><p className={styles.searchStatus}>Suggested playlist</p><div className={styles.trackList} role="group" aria-label="Suggested playlist">{tracks.map((track, i) => <button type="button" key={track.id} aria-current={spotify?.id === track.id || undefined} onClick={() => void playTrack(i)}>
        <span className={styles.rowCover} aria-hidden="true"><FiMusic /></span><span className={styles.rowText}><strong>{track.title}</strong><small>{track.artist}</small></span>
      </button>)}</div></>}
      </div>
      </div>
      </div>
    </section>
    <button ref={trigger} type="button" className={styles.trigger} aria-label={open ? "Close music player" : "Open music player"} aria-expanded={open} onClick={() => setOpen(!open)}><FiMusic aria-hidden="true" />{spotifyPlaying && <span className={styles.equalizer} aria-hidden="true"><i /><i /><i /></span>}</button>
  </div>;
}
