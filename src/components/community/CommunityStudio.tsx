"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { caseStudies } from "@/data/case-studies";
import { AvatarPortrait, STUDIO_AVATARS, saveAvatar, type AvatarId } from "@/lib/studio-avatars";
import { BREW_MS, CAMPUS, floorDistance, nearestStation, ROOM_ENTRANCES, routeTo, screenDirection, SEAT_POSES, SPAWN, stationIds, STATIONS, walkable, zoneAt, type Zone, type StudioWorld, type Station } from "./studio-world";
import styles from "./CommunityRoom.module.css";

const Scene = dynamic(() => import("./StudioScene"), { ssr: false, loading: () => <p className={styles.fallback}>Loading 3D studio…</p> });
const TypingModal = dynamic(() => import("@/components/utilities/TypingModal"), { ssr: false });
const endpoint = "/api/community/room";
const controls = { KeyW:"up", ArrowUp:"up", KeyS:"down", ArrowDown:"down", KeyA:"left", ArrowLeft:"left", KeyD:"right", ArrowRight:"right" } as const;
type Direction = typeof controls[keyof typeof controls];

export default function CommunityStudio() {
  const [avatar,setAvatar] = useState<AvatarId | null>(null);
  const [nickname,setNickname] = useState("");
  const [joined,setJoined] = useState(false);
  const [phone,setPhone] = useState(true);
  const [count,setCount] = useState<number | null>(null);
  const [zoneCount,setZoneCount] = useState<number | null>(null);
  const [zone,setZone] = useState<Zone>("atrium");
  const [offline,setOffline] = useState(false);
  const [failed,setFailed] = useState(false);
  const [action,setAction] = useState<"foodcast" | "supremo" | "workspace" | "arcade" | null>(null);
  const [prompt,setPrompt] = useState<Station | "stand" | null>(null);
  const [demo,setDemo] = useState<number | null>(null);
  const [notice,setNotice] = useState("");
  const [roster,setRoster] = useState<StudioWorld["players"]>([]);
  const world = useRef<StudioWorld>({ id:"", joined:false, local:{...SPAWN,facing:"down",isWalking:false,isWaving:false,outfitId:"explorer",nickname:"",seat:null,hasCoffee:false},players:[],path:[],destination:null,pending:null,brewStarted:null,effect:null });
  const directions = useRef(new Map<string,Direction>());
  const waveUntil = useRef(0);
  const wakeSync = useRef<() => void>(() => {});
  const stage = useRef<HTMLDivElement>(null);
  const preview = useRef<HTMLDialogElement>(null);
  const lastTarget = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const media = matchMedia("(max-width: 700px)");
    const update = () => { setPhone(media.matches); if (media.matches) setAction(current => current === "arcade" ? null : current); };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  },[]);

  useEffect(() => {
    world.current.id = crypto.randomUUID();
  },[]);

  useEffect(() => {
    if (!joined) return;
    const state = world.current;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const leave = () => {
      if (!state.joined || !state.id) return;
      void fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:state.id,action:"leave"}),keepalive:true}).catch(()=>{});
    };
    let retry = 0;
    let nextDelay = 2000;
    wakeSync.current = () => { if (timer) { clearTimeout(timer); void sync(); } };
    async function sync() {
      clearTimeout(timer);
      timer = undefined;
      try {
        if (!document.hidden) {
          const isJoined = state.joined;
          nextDelay = isJoined ? 650 : 3500;
          const response = await fetch(endpoint, { cache:"no-store", signal:AbortSignal.any([controller.signal,AbortSignal.timeout(5000)]), ...(isJoined ? {
            method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...state.local,id:state.id,action:"sync"}),
          } : {}) });
          if (!response.ok) throw new Error("Room unavailable");
          const data = await response.json();
          if (data.unavailable || typeof data.count !== "number" || (isJoined && !Array.isArray(data.players))) throw new Error("Campus unavailable");
          retry = 0;
          if (!controller.signal.aborted) {
            const nearby = (data.players ?? []) as StudioWorld["players"];
            state.players = nearby;
            setRoster(old => old.length === nearby.length && old.every((p,i) => p.id===nearby[i].id && p.isWaving===nearby[i].isWaving && p.seat===nearby[i].seat && p.nickname===nearby[i].nickname && p.outfitId===nearby[i].outfitId) ? old : nearby);
            setZoneCount(isJoined && data.zone === zoneAt(state.local.x,state.local.y) ? data.zoneCount : null);
            setCount(data.count);
            setOffline(false);
          }
        }
      } catch {
        if (!controller.signal.aborted) {
          state.players = [];
          setRoster([]);
          retry++;
          setZoneCount(null);
          setOffline(true);
        }
      } finally {
        if (!controller.signal.aborted) timer=setTimeout(sync,retry ? Math.min(5000, 750 * 2 ** Math.min(retry,3)) : nextDelay);
      }
    }
    void sync();
    window.addEventListener("pagehide",leave);
    return () => { controller.abort(); clearTimeout(timer); window.removeEventListener("pagehide",leave); leave(); };
  },[joined]);

  const wave = useCallback(() => {
    if (!world.current.joined) { setNotice("Join the room to wave."); return; }
    waveUntil.current = performance.now()+2200;
    world.current.local.isWaving = true;
    setNotice("You waved to nearby visitors.");
  },[]);
  const stand = useCallback(() => {
    const p = world.current.local;
    if (!p.seat) return;
    Object.assign(p, STATIONS[p.seat].at, { seat: null });
    wakeSync.current();
  },[]);
  const openStation = useCallback((id: Station) => {
    if (id === "arcade" && matchMedia("(max-width: 700px)").matches) return;
    const state = world.current;
    state.effect = { station: id, at: performance.now() };
    if (id === "commons") { wave(); wakeSync.current(); return; }
    if (id === "coffee") {
      if (state.brewStarted !== null) return;
      state.local.hasCoffee = false;
      state.brewStarted = performance.now();
      setNotice("Brewing your espresso…");
      return;
    }
    if (id === "cafe-seat" || id === "meeting-seat" || id === "auditorium-seat") {
      if (state.players.some(player => player.seat === id)) { setNotice("That seat is occupied."); return; }
      Object.assign(state.local, SEAT_POSES[id], {seat:id,isWalking:false});
      setNotice(state.local.hasCoffee ? "Seated with your coffee." : "Seated. Press E or move to stand up.");
      wakeSync.current();
      return;
    }
    if (id === "auditorium") { setDemo(0); setNotice("Portfolio demo started on the stage screen."); return; }
    lastTarget.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    directions.current.clear();
    world.current.path=[];
    setAction(id);
  },[wave]);
  const visitStation = useCallback((id: Station) => {
    if (id === "arcade" && matchMedia("(max-width: 700px)").matches) return;
    const state = world.current;
    if (!state.joined) {
      if (id === "foodcast" || id === "supremo" || id === "workspace" || id === "arcade" || id === "auditorium") openStation(id);
      else setNotice("Join the campus to use this action.");
      return;
    }
    if (failed) { openStation(id); return; }
    const station = STATIONS[id];
    stand();
    directions.current.clear();
    stage.current?.focus({preventScroll:true});
    if (zoneAt(state.local.x,state.local.y) === station.room && floorDistance(state.local,station.at) <= station.reach) {
      state.path=[]; state.pending=null; state.destination=null; openStation(id); return;
    }
    state.path = routeTo(state.local, station.at);
    state.pending = state.path.length ? id : null;
    state.destination = state.pending ? station.room : null;
    if (!state.pending) setNotice("No clear path to that prop. Try moving closer first.");
  },[failed,openStation,stand]);
  const sceneFailed = useCallback(() => setFailed(true),[]);
  useEffect(() => {
    if (!action || action === "arcade") return;
    const dialog=preview.current;
    dialog?.showModal();
    return () => { dialog?.close(); lastTarget.current?.focus({preventScroll:true}); };
  },[action]);

  useEffect(() => {
    if (!joined) return;
    let lastPrompt: Station | "stand" | null = null;
    let frame=0, last=performance.now();
    let lastZone=zoneAt(world.current.local.x,world.current.local.y);
    const release=(e: KeyboardEvent)=>directions.current.delete(e.code);
    const reset=()=>{directions.current.clear();world.current.path=[];world.current.pending=null;world.current.destination=null;};
    const tick=(now:number)=>{
      const dt=Math.min(.045,(now-last)/1000);last=now;
      const state=world.current,p=state.local;
      const held=new Set(directions.current.values());
      const direction = screenDirection(Number(held.has("right"))-Number(held.has("left")), Number(held.has("down"))-Number(held.has("up")));
      let x=direction.x*32, y=direction.y*27;
      if (x||y) { stand(); state.path=[]; state.pending=null; state.destination=null; }
      const next = state.path[0];
      if (!x && !y && next) {
        x=next.x-p.x; y=next.y-p.y;
        if (Math.hypot(x,y)<.1) { state.path.shift(); x=0; y=0; }
      }
      const magnitude=Math.hypot(x,y);
      p.isWalking=false;
      if (magnitude && !document.hidden && !document.querySelector("dialog[open]")) {
        const step = next && state.path.length ? Math.min(magnitude,dt*175) : dt*175;
        const nx=p.x+x/magnitude*step,ny=p.y+y/magnitude*step;
        if (next && state.path.length) {
          if (walkable(nx,ny)) { p.x=nx; p.y=ny; p.isWalking=true; }
        } else {
          if(walkable(nx,p.y)&&nx!==p.x) {p.x=nx;p.isWalking=true;}
          if(walkable(p.x,ny)&&ny!==p.y) {p.y=ny;p.isWalking=true;}
        }
        p.facing=Math.abs(x)>Math.abs(y)?(x>0?"right":"left"):(y>0?"down":"up");
        if(!p.isWalking) { state.path=[]; state.pending=null; }
      }
      if (!state.path.length) {
        if (state.pending) {
          const id=state.pending; state.pending=null;
          if (floorDistance(p,STATIONS[id].at) <= STATIONS[id].reach) openStation(id);
        }
        state.destination=null;
      }
      if (state.brewStarted !== null && now-state.brewStarted >= BREW_MS) {
        state.brewStarted=null; p.hasCoffee=true;
        setNotice("Espresso ready. Take your cup to the café table.");
        wakeSync.current();
      }
      const currentZone=zoneAt(p.x,p.y);
      if (currentZone!==lastZone) { lastZone=currentZone;setZone(currentZone);setZoneCount(null); }
      p.isWaving=now<waveUntil.current;
      const nextPrompt = p.seat ? "stand" : nearestStation(p);
      if (nextPrompt !== lastPrompt) { lastPrompt=nextPrompt; setPrompt(nextPrompt); }
      frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);
    window.addEventListener("keyup",release);window.addEventListener("blur",reset);
    document.addEventListener("visibilitychange",reset);
    return ()=>{cancelAnimationFrame(frame);window.removeEventListener("keyup",release);window.removeEventListener("blur",reset);document.removeEventListener("visibilitychange",reset);};
  },[joined,openStation,stand]);

  function walkTo(room: keyof typeof ROOM_ENTRANCES) {
    const state = world.current;
    directions.current.clear();
    stage.current?.focus({ preventScroll: true });
    stand();
    state.pending=null;
    state.path = routeTo(state.local, ROOM_ENTRANCES[room]);
    state.destination = state.path.length ? room : null;
  }

  const selected=STUDIO_AVATARS.find(item=>item.id===avatar);
  const slug=action==="foodcast"?"foodcast":"supremo-barber";
  const project=caseStudies[slug];
  const projectView=project.views.find(view=>view.label===(slug === "foodcast" ? "Forecast chart" : "Booking entry")) ?? project.views[0];
  return <section className={styles.studio} aria-labelledby="studio-title">
    <header className={styles.heading}>
      <div><Link href="/" className={styles.back}>← Portfolio</Link><h1 id="studio-title">Developer Campus</h1></div>
      <div className={styles.counts}>
        <p className={styles.count}><span aria-hidden="true" />{!joined ? "Choose a character to join" : offline ? "Campus count unavailable" : count === null ? "Connecting to campus…" : `${count} ${count===1?"visitor":"visitors"} on campus`}</p>
        {joined && <p data-campus-zone={zone}>{CAMPUS[zone].name}{!offline && zoneCount !== null ? ` · ${zoneCount} ${zoneCount===1?"visitor":"visitors"} in this zone` : ""}</p>}
      </div>
    </header>
    <div className={`${styles.layout} ${!joined ? styles.choosing : ""}`}>
      <div className={styles.play}>
        <div className={styles.hud}>
          <span>{joined ? `Exploring · ${CAMPUS[zone].name}` : "Choose a character"}</span>
          <figure className={styles.map} aria-label={joined ? `Campus map. You are in ${CAMPUS[zone].name}` : "Campus map"}>
            <svg viewBox="-19 -19 38 34" aria-hidden="true">
              {Object.entries(CAMPUS).map(([id,{bounds:[x,r,z,f]}]) => <rect key={id} x={x} y={z} width={r-x} height={f-z} data-current={joined && zone===id}/>)}
            </svg>
            <figcaption>{joined ? `You are here: ${CAMPUS[zone].name}` : "Campus map"}</figcaption>
          </figure>
        </div>
        <div className={styles.stage} ref={stage} tabIndex={0} aria-label="Studio movement area" aria-describedby="studio-controls" data-studio-stage
          onBlur={()=>directions.current.clear()}
          onKeyDown={event=>{
            if (event.target !== event.currentTarget || !joined || event.altKey || event.metaKey || event.ctrlKey) return;
            if(event.code==="KeyE"&&!event.repeat) {
              event.preventDefault();
              if (world.current.local.seat) stand();
              else { const id=nearestStation(world.current.local); if (id) visitStation(id); }
            }
            const dir=controls[event.code as keyof typeof controls];
            if (dir) {event.preventDefault();directions.current.set(event.code,dir);}
          }}>
          {!joined ? <p className={styles.fallback}>Choose a character and join to enter the studio.</p> : null}
          {joined && (failed ? <p className={styles.fallback}>3D isn’t available on this device. Use the room actions below to explore the studio.</p> : <Scene world={world} onAction={visitStation} onStand={stand} demo={demo} onFailure={sceneFailed}/>)}
          {joined && !failed && prompt && !(phone && prompt === "arcade") && <button type="button" className={styles.prompt} data-campus-prompt={prompt} onClick={() => {
            stage.current?.focus({preventScroll:true});
            if (prompt === "stand") stand(); else visitStation(prompt);
          }}><kbd aria-hidden="true">E</kbd>{prompt === "stand" ? "Stand up" : STATIONS[prompt].label}</button>}
        </div>
        {demo !== null && <div className={styles.demo} aria-label="Portfolio demo">
          <strong>On stage: {demo === 0 ? "FOODCAST" : "Supremo Barber"}</strong>
          <button type="button" onClick={() => setDemo(1-demo)}>{demo === 0 ? "Next slide" : "Previous slide"}</button>
          <button type="button" onClick={() => setDemo(null)}>End demo</button>
          <p>{caseStudies[demo === 0 ? "foodcast" : "supremo-barber"].summary}</p>
        </div>}
        <div className={styles.controlRow}>
          <p id="studio-controls">{joined ? "Focus the campus to move with WASD or arrow keys. Tap the floor to walk or tap a prop to use it." : "Pick a character and join to walk around."}</p>
          {joined && !failed && <div className={styles.pad} aria-label="Movement controls">
            {([["up","↑"],["left","←"],["down","↓"],["right","→"]] as const).map(([dir,label])=><button key={dir} type="button" aria-label={`Move ${dir}`}
              onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);directions.current.set(`pointer-${e.pointerId}`,dir);}}
              data-direction={dir}
              onPointerUp={e=>directions.current.delete(`pointer-${e.pointerId}`)} onPointerCancel={e=>directions.current.delete(`pointer-${e.pointerId}`)}
              onLostPointerCapture={e=>directions.current.delete(`pointer-${e.pointerId}`)}
              onKeyDown={e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();directions.current.set(`button-${dir}`,dir);}}}
              onKeyUp={()=>directions.current.delete(`button-${dir}`)} onBlur={()=>directions.current.delete(`button-${dir}`)}>{label}</button>)}
          </div>}
        </div>
      </div>
      <aside className={styles.picker} aria-labelledby="character-title">
        <h2 id="character-title">Choose a character</h2>
        <figure className={styles.selection}>
          <div className={styles.characterStage} data-avatar-preview aria-hidden="true">
            {STUDIO_AVATARS.map(item => <Image key={item.id} src={`/community/avatars/full/${item.id}.webp`} width={320} height={384} alt="" loading="eager" unoptimized data-selected={item.id === avatar} />)}
          </div>
          <figcaption aria-live="polite"><p className={styles.name}>{selected?.name ?? "Choose a character"}</p><p className={styles.description}>{selected?.description ?? "Select a character below to join."}</p></figcaption>
        </figure>
        <div className={styles.avatars} role="group" aria-label="Playable characters">{STUDIO_AVATARS.map(item => <button type="button" key={item.id} aria-label={item.name} aria-pressed={item.id === avatar} onClick={() => {
          setAvatar(item.id);
          world.current.local.outfitId = item.id;
          saveAvatar(item.id);
        }}><AvatarPortrait id={item.id}/><span>{item.name}</span></button>)}</div>
        <form onSubmit={event=>{
          event.preventDefault();
          if (!selected) return;
          const state=world.current;
          state.local.nickname=nickname.trim()||selected.name;
          if(!state.joined){state.joined=true;setJoined(true);setNotice("Joined the campus at the Atrium."); wakeSync.current();}
          if (!failed) stage.current?.focus({ preventScroll: true });
        }}>
          <label htmlFor="studio-nickname">Nickname <span>(optional)</span></label>
          <input id="studio-nickname" name="nickname" maxLength={16} value={nickname} onChange={event=>setNickname(event.target.value)} autoComplete="off" />
          <button className={`${styles.join} pixel-control pixel-primary`} type="submit" disabled={!selected}>{joined ? "Return to studio" : "Join room"}</button>
          {offline && <p>Live connection unavailable. You can still explore locally.</p>}
        </form>
      </aside>
      <div className={styles.directory}>
        <h2>Campus directory</h2>
        <ul className={styles.rooms} aria-label="Studio rooms and actions">
          {(Object.keys(CAMPUS) as Zone[]).map(room => <li key={room}>
            {joined && !failed ? <button type="button" className={styles.roomLink} aria-current={room === zone ? "location" : undefined} aria-label={`Walk to ${CAMPUS[room].name}`} onClick={() => walkTo(room)}>{CAMPUS[room].name}</button> : <strong>{CAMPUS[room].name}</strong>}
            {stationIds.filter(id => STATIONS[id].room === room && !(phone && id === "arcade")).map(id => <button key={id} type="button" onClick={() => visitStation(id)}>{STATIONS[id].label}</button>)}
          </li>)}
        </ul>
        <p className={styles.notice} role="status">{notice}</p>
        {roster.length>0 && <ul className={styles.roster} aria-label="Nearby visitors">{roster.map(player=><li key={player.id}><AvatarPortrait id={player.outfitId}/>{player.nickname}{player.isWaving ? " · waving" : player.seat ? " · sitting" : ""}</li>)}</ul>}
      </div>
    </div>
    {(action==="foodcast"||action==="supremo") && <dialog ref={preview} className={styles.preview} aria-labelledby="project-station-title" onCancel={e=>{e.preventDefault();setAction(null);}}>
      <header><h2 id="project-station-title">{project.title}</h2><button type="button" onClick={()=>setAction(null)}>Close</button></header>
      <p>{project.summary}</p><Image src={projectView.src} alt={projectView.alt} width={800} height={420}/><Link href={`/work/${slug}`}>Read case study →</Link>
    </dialog>}
    {action==="workspace" && <dialog ref={preview} className={styles.preview} aria-labelledby="workspace-title" onCancel={e=>{e.preventDefault();setAction(null);}}>
      <header><h2 id="workspace-title">Team Workspace · Whiteboard</h2><button type="button" onClick={()=>setAction(null)}>Close</button></header>
      <p>How FOODCAST turns market observations into price forecasts:</p>
      <ol className={styles.walkthrough}>
        <li><strong>Collect.</strong> Organize historical agricultural and fishery prices by commodity and market.</li>
        <li><strong>Forecast.</strong> Use historical patterns to estimate prices across daily, weekly, and monthly horizons.</li>
        <li><strong>Present.</strong> Show forecasts and market context together so visitors can interpret the numbers.</li>
      </ol>
      <Link href="/work/foodcast">Read the FOODCAST case study →</Link>
    </dialog>}

    {action==="arcade" && <TypingModal isOpen onClose={()=>setAction(null)} />}
  </section>;
}
