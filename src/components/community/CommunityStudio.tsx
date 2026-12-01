"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { caseStudies } from "@/data/case-studies";
import { AvatarPortrait, STUDIO_AVATARS, readAvatar, saveAvatar, type AvatarId } from "@/lib/studio-avatars";
import { SPAWN, walkable, type StudioWorld, type Station } from "./studio-world";
import styles from "./CommunityRoom.module.css";

const Scene = dynamic(() => import("./StudioScene"), { ssr: false, loading: () => <p className={styles.fallback}>Loading 3D studio…</p> });
const TypingModal = dynamic(() => import("@/components/utilities/TypingModal"), { ssr: false });
const endpoint = "/api/community/room";
const controls = { KeyW:"up", ArrowUp:"up", KeyS:"down", ArrowDown:"down", KeyA:"left", ArrowLeft:"left", KeyD:"right", ArrowRight:"right" } as const;
type Direction = typeof controls[keyof typeof controls];

export default function CommunityStudio() {
  const [avatar,setAvatar] = useState<AvatarId>("explorer");
  const [nickname,setNickname] = useState("");
  const [joined,setJoined] = useState(false);
  const [count,setCount] = useState<number | null>(null);
  const [offline,setOffline] = useState(false);
  const [failed,setFailed] = useState(false);
  const [action,setAction] = useState<Exclude<Station,"commons"> | null>(null);
  const [notice,setNotice] = useState("");
  const [roster,setRoster] = useState<StudioWorld["players"]>([]);
  const world = useRef<StudioWorld>({ id:"", joined:false, local:{...SPAWN,facing:"down",isWalking:false,isWaving:false,outfitId:"explorer",nickname:""},players:[],path:[],coffee:false });
  const directions = useRef(new Map<string,Direction>());
  const waveUntil = useRef(0);
  const stage = useRef<HTMLDivElement>(null);
  const preview = useRef<HTMLDialogElement>(null);
  const arcade = useRef<HTMLButtonElement>(null);
  const lastTarget = useRef<HTMLElement | null>(null);

  useEffect(() => {
    world.current.id = crypto.randomUUID();
    const timer = setTimeout(() => {
      const saved = readAvatar();
      world.current.local.outfitId = saved;
      setAvatar(saved);
    },0);
    return () => clearTimeout(timer);
  },[]);

  useEffect(() => {
    const state = world.current;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    const leave = () => {
      if (!state.joined || !state.id) return;
      void fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:state.id,action:"leave"}),keepalive:true}).catch(()=>{});
    };
    async function sync() {
      try {
        if (!document.hidden) {
          const response = await fetch(endpoint, { cache:"no-store", signal:controller.signal, ...(state.joined ? {
            method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...state.local,id:state.id,action:"sync"}),
          } : {}) });
          if (!response.ok) throw new Error("Room unavailable");
          const data = await response.json();
          if (data.unavailable || !Array.isArray(data.players)) throw new Error("Room unavailable");
          if (!controller.signal.aborted) {
            state.players = data.players;
            setRoster(data.players);
            setCount(data.count);
            setOffline(false);
          }
        }
      } catch {
        if (!controller.signal.aborted) {
          state.players = [];
          setRoster([]);
          setOffline(true);
        }
      } finally {
        if (!controller.signal.aborted) timer=setTimeout(sync,state.joined ? 650 : 1800);
      }
    }
    void sync();
    window.addEventListener("pagehide",leave);
    return () => { controller.abort(); clearTimeout(timer); window.removeEventListener("pagehide",leave); leave(); };
  },[]);

  const wave = useCallback(() => {
    if (!world.current.joined) { setNotice("Join the room to wave."); return; }
    waveUntil.current = performance.now()+2200;
    world.current.local.isWaving = true;
    setNotice("You waved to the room.");
  },[]);
  const openStation = useCallback((id: Station) => {
    if (id === "commons") { wave(); return; }
    if (id === "coffee") {
      world.current.coffee = true;
      setNotice("Coffee picked up. Your avatar is holding a cup.");
      return;
    }
    lastTarget.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    directions.current.clear();
    world.current.path=[];
    setAction(id);
  },[wave]);
  const sceneFailed = useCallback(() => setFailed(true),[]);
  useEffect(() => {
    if (!action || action === "arcade") return;
    const dialog=preview.current;
    dialog?.showModal();
    return () => { dialog?.close(); lastTarget.current?.focus({preventScroll:true}); };
  },[action]);

  useEffect(() => {
    if (!joined) return;
    let frame=0, last=performance.now();
    const release=(e: KeyboardEvent)=>directions.current.delete(e.code);
    const reset=()=>{directions.current.clear();world.current.path=[];};
    const tick=(now:number)=>{
      const dt=Math.min(.045,(now-last)/1000);last=now;
      const state=world.current,p=state.local;
      const held=new Set(directions.current.values());
      let x=Number(held.has("right"))-Number(held.has("left"));
      let y=Number(held.has("down"))-Number(held.has("up"));
      if (x||y) state.path=[];
      const next = state.path[0];
      if (!x && !y && next) {
        x=next.x-p.x; y=next.y-p.y;
        if (Math.hypot(x,y)<2) { state.path.shift(); x=0; y=0; }
      }
      const magnitude=Math.hypot(x,y);
      p.isWalking=false;
      if (magnitude && !document.hidden && !document.querySelector("dialog[open]")) {
        const step = next && state.path.length ? Math.min(magnitude,dt*175) : dt*175;
        const nx=p.x+x/magnitude*step,ny=p.y+y/magnitude*step;
        if(walkable(nx,p.y)&&nx!==p.x) {p.x=nx;p.isWalking=true;}
        if(walkable(p.x,ny)&&ny!==p.y) {p.y=ny;p.isWalking=true;}
        p.facing=Math.abs(x)>Math.abs(y)?(x>0?"right":"left"):(y>0?"down":"up");
        if(!p.isWalking)state.path=[];
      }
      p.isWaving=now<waveUntil.current;
      frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);
    window.addEventListener("keyup",release);window.addEventListener("blur",reset);
    document.addEventListener("visibilitychange",reset);
    return ()=>{cancelAnimationFrame(frame);window.removeEventListener("keyup",release);window.removeEventListener("blur",reset);document.removeEventListener("visibilitychange",reset);};
  },[joined]);

  const selected=STUDIO_AVATARS.find(item=>item.id===avatar)!;
  const slug=action==="foodcast"?"foodcast":"supremo-barber";
  const project=caseStudies[slug];
  return <section className={styles.studio} aria-labelledby="studio-title">
    <header className={styles.heading}>
      <div><Link href="/" className={styles.back}>← Portfolio</Link><h1 id="studio-title">Community Studio</h1></div>
      <p className={styles.count}><span aria-hidden="true" />{offline ? "Room count unavailable" : count === null ? "Connecting to room…" : `${count} ${count===1?"visitor":"visitors"} in the room`}</p>
    </header>
    <div className={styles.layout}>
      <div className={styles.play}>
        <div className={styles.stage} ref={stage} tabIndex={0} aria-label="Studio movement area" aria-describedby="studio-controls" data-studio-stage
          onBlur={()=>directions.current.clear()}
          onKeyDown={event=>{
            if (!joined || event.altKey || event.metaKey || event.ctrlKey) return;
            if(event.code==="KeyE"&&!event.repeat) wave();
            const dir=controls[event.code as keyof typeof controls];
            if (dir) {event.preventDefault();directions.current.set(event.code,dir);}
          }}>
          {failed ? <p className={styles.fallback}>3D isn’t available on this device. Use the room actions below to explore the studio.</p> : <Scene world={world} onAction={openStation} onFailure={sceneFailed}/>}
        </div>
        <div className={styles.controlRow}>
          <p id="studio-controls">{joined ? "Focus the studio to move with WASD or arrow keys. Tap the floor to walk. Press E to wave." : "Pick a character and join to walk around. You can open any station before joining."}</p>
          {joined && !failed && <div className={styles.pad} aria-label="Movement controls">
            {([["up","↑"],["left","←"],["down","↓"],["right","→"]] as const).map(([dir,label])=><button key={dir} type="button" aria-label={`Move ${dir}`}
              onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);directions.current.set(`pointer-${e.pointerId}`,dir);}}
              onPointerUp={e=>directions.current.delete(`pointer-${e.pointerId}`)} onPointerCancel={e=>directions.current.delete(`pointer-${e.pointerId}`)}
              onLostPointerCapture={e=>directions.current.delete(`pointer-${e.pointerId}`)}
              onKeyDown={e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();directions.current.set(`button-${dir}`,dir);}}}
              onKeyUp={()=>directions.current.delete(`button-${dir}`)} onBlur={()=>directions.current.delete(`button-${dir}`)}>{label}</button>)}
          </div>}
        </div>
        <ul className={styles.rooms} aria-label="Studio rooms and actions">
          <li><strong>Commons</strong><button type="button" onClick={wave}>Wave</button></li>
          <li><strong>Coffee Shop</strong><button type="button" onClick={()=>openStation("coffee")}>Grab a coffee</button></li>
          <li><strong>Project Lab</strong><button type="button" onClick={()=>openStation("foodcast")}>FOODCAST</button><button type="button" onClick={()=>openStation("supremo")}>Supremo Barber</button></li>
          <li><strong>Team Workspace</strong><button type="button" onClick={()=>openStation("workspace")}>Open whiteboard</button></li>
          <li><strong>Arcade</strong><button ref={arcade} type="button" onClick={()=>openStation("arcade")}>Typing Test</button></li>
        </ul>
        <p className={styles.notice} role="status">{notice}</p>
        {roster.length>0 && <ul className={styles.roster} aria-label="Visitors in the room">{roster.map(player=><li key={player.id}><AvatarPortrait id={player.outfitId}/>{player.nickname}{player.isWaving ? " · waving" : ""}</li>)}</ul>}
      </div>
      <aside className={styles.picker} aria-labelledby="character-title">
        <h2 id="character-title">Choose a character</h2>
        <div className={styles.hero}><AvatarPortrait id={avatar}/></div>
        <p className={styles.name}>{selected.name}</p><p className={styles.description}>{selected.description}</p>
        <div className={styles.avatars} role="group" aria-label="Playable characters">{STUDIO_AVATARS.map(item=><button type="button" key={item.id} aria-pressed={item.id===avatar} onClick={()=>{setAvatar(item.id);world.current.local.outfitId=item.id;saveAvatar(item.id);}}><AvatarPortrait id={item.id}/><span>{item.name}</span></button>)}</div>
        <form onSubmit={event=>{
          event.preventDefault();
          const state=world.current;
          state.local.nickname=nickname.trim()||selected.name;
          if(!state.joined){state.joined=true;setJoined(true);setNotice("Joined the studio at Commons.");}
          stage.current?.focus();
        }}>
          <label htmlFor="studio-nickname">Nickname <span>(optional)</span></label>
          <input id="studio-nickname" maxLength={16} value={nickname} onChange={event=>setNickname(event.target.value)} autoComplete="off" />
          <button className={styles.join} type="submit">{joined ? "Return to studio" : "Join room"}</button>
          {offline && <p>Live connection unavailable. You can still explore locally.</p>}
        </form>
      </aside>
    </div>
    {(action==="foodcast"||action==="supremo") && <dialog ref={preview} className={styles.preview} aria-labelledby="project-station-title" onCancel={e=>{e.preventDefault();setAction(null);}}>
      <header><h2 id="project-station-title">{project.title}</h2><button type="button" onClick={()=>setAction(null)}>Close</button></header>
      <p>{project.summary}</p><Image src={project.views[0].src} alt={project.views[0].alt} width={800} height={420}/><Link href={`/work/${slug}`}>Read case study →</Link>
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
    {action==="arcade" && <TypingModal isOpen onClose={()=>setAction(null)} triggerRef={arcade}/>}
  </section>;
}
