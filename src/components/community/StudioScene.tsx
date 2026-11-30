"use client";

import { useEffect, useRef, type RefObject } from "react";
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { STATIONS, toX, toZ, walkable, type Station, type StudioWorld } from "./studio-world";

export default function StudioScene({world,onAction,onFailure}: {world: RefObject<StudioWorld>; onAction:(id:Station)=>void; onFailure:()=>void}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let renderer: T.WebGLRenderer;
    try { renderer = new T.WebGLRenderer({canvas:el, alpha:true, antialias:true}); }
    catch { onFailure(); return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;
    const scene = new T.Scene();
    const camera = new T.OrthographicCamera(-12,12,7,-7,.1,100);
    camera.position.set(11,15,23);
    camera.lookAt(0,.65,0);
    const soft = new T.HemisphereLight(0xffffff,0x666666,2.1);
    scene.add(soft);
    const sun = new T.DirectionalLight(0xffffff,2.3);
    sun.position.set(-8,16,10); sun.castShadow = true;
    sun.shadow.mapSize.set(1024,1024);
    Object.assign(sun.shadow.camera,{left:-13,right:13,top:10,bottom:-10});
    sun.shadow.normalBias = .035; sun.shadow.radius = 3; scene.add(sun);
    const materials = new Map<number,T.MeshStandardMaterial>();
    const geometries = new Map<string,T.BufferGeometry>();
    const textures = new Set<T.Texture>();
    const labels = new Set<T.SpriteMaterial>();
    function shape(parent:T.Object3D, x:number,y:number,z:number,w:number,h:number,d:number,color:number, radius=.09, sphere=false) {
      const key = `${w}/${h}/${d}/${radius}/${sphere}`;
      let geo = geometries.get(key);
      if (!geo) { geo = sphere ? new T.SphereGeometry(.5,16,12).scale(w,h,d) : new RoundedBoxGeometry(w,h,d,2,radius); geometries.set(key,geo); }
      let mat = materials.get(color);
      if (!mat) { mat = new T.MeshStandardMaterial({color,roughness:.94}); materials.set(color,mat); }
      const mesh = new T.Mesh(geo,mat); mesh.position.set(x,y,z); mesh.castShadow=true; mesh.receiveShadow=true; parent.add(mesh); return mesh;
    }
    function sign(text:string,x:number,y:number,z:number,width:number) {
      const c = document.createElement('canvas'); c.width=512;c.height=96;
      const ctx = c.getContext('2d'); if (!ctx) return;
      ctx.fillStyle='#dedede'; ctx.beginPath(); ctx.roundRect(5,5,502,86,18); ctx.fill();
      ctx.font='bold 39px monospace';ctx.fillStyle='#232323';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,49,480);
      const map = new T.CanvasTexture(c); map.colorSpace=T.SRGBColorSpace; textures.add(map);
      const material=new T.SpriteMaterial({map});labels.add(material);
      const sprite=new T.Sprite(material);sprite.position.set(x,y,z);sprite.scale.set(width,width*96/512,1);scene.add(sprite);return sprite;
    }
    const b= (x:number,y:number,z:number,w:number,h:number,d:number,c:number,r?:number) => shape(scene,x,y,z,w,h,d,c,r);
    b(0,-.34,0,18.8,.67,9.7,0x828282,.27);
    b(0,-.045,0,18.6,.12,9.5,0xbcbcbc,.055);
    b(0,1.4,-4.51,18.65,2.85,.44,0xd2d2d2,.21);
    b(-9.09,1.08,-2.78,.45,2.2,3.6,0xc4c4c4,.2);
    b(9.09,.88,-3.28,.45,1.8,2.65,0xc4c4c4,.2);
    for (const x of [-3.45,4.05]) b(x,1,-4,.24,2,.9,0xa5a5a5,.11);
    for(const x of [-6.7,.4,6.15]) b(x,.061,-1.39,4.3,.042,4.95,0xa3a3a3,.021);
    for(let x=-8;x<=8;x++) b(x,.025,3.2,.82,.022,.08,0x969696,.01);
    const picks:T.Mesh[]=[];
    function pick(mesh:T.Mesh,id:Station) { mesh.userData.station=id; picks.push(mesh); }
    pick(b(-7,.52,-3.36,3.4,.82,1.48,0x707070,.22),'commons');
    b(-7,1.02,-3.88,3.4,.85,.35,0x626262,.15);
    for(const x of [-8.48,-5.52]) b(x,.75,-3.34,.39,.62,1.35,0x777777,.14);
    for(const x of [-7.88,-7,-6.12]) b(x,.91,-3.27,.8,.19,1.03,0xa9a9a9,.085);
    shape(scene,-6.7,.39,-1.14,1.52,.24,1.1,0x757575,.1,true); b(-6.7,.19,-1.14,.32,.36,.32,0x515151);
    function plant(x:number,z:number) {
      b(x,.34,z,.62,.68,.62,0x858585,.16);
      for(let i=0;i<6;i++) { const a=i*Math.PI/3; const leaf=shape(scene,x+Math.cos(a)*.23,.91+i%2*.12,z+Math.sin(a)*.26,.27,.75,.38,0x696969,.09,true); leaf.rotation.set(Math.sin(a)*.6,0,-Math.cos(a)*.7); }
    }
    plant(-8.5,-.6);plant(8.25,-3.3);plant(3.82,-3.89);
    sign('COMMONS',-6.65,2.4,-4,3.9);
    sign('PROJECT LAB',.32,2.66,-4,4.1);
    sign('ARCADE',6.55,2.7,-4,3.2);
    for(const id of ['foodcast','supremo'] as const) {
      const station=STATIONS.find(s=>s.id===id)!;const x=toX(station.x), z=toZ(station.y);
      pick(b(x,.97,z,2.6,.23,1.55,0x747474,.1),id);
      for(const dx of [-1.06,1.06]) b(x+dx,.49,z,.17,1,1.13,0x5a5a5a,.07);
      b(x,1.19,z-.28,.65,.28,.36,0x5c5c5c);
      pick(b(x,1.68,z-.38,1.88,.99,.21,0x4b4b4b,.09),id);
      b(x,1.68,z-.26,1.59,.73,.055,0xbcbcbc,.022);
      for(let i=0;i<5;i++) {
        const h=id==='foodcast' ? [.18,.28,.25,.42,.5][i] : [.38,.12,.29,.14,.35][i];
        b(x-.56+i*.28,1.39+h/2,z-.215,.16,h,.023,0x555555,.008);
      }
      b(x,1.14,z+.46,1.12,.08,.36,0x9c9c9c,.035);
      sign(station.label,x,2.26,z,2.72);
    }
    const arcade=STATIONS[3], ax=toX(arcade.x), az=toZ(arcade.y);
    pick(b(ax,1.13,az,1.87,2.27,1.49,0x535353,.15),'arcade');
    pick(b(ax,1.54,az+.77,1.41,.79,.13,0xadadad,.08),'arcade');
    b(ax,1.97,az+.77,1.59,.3,.12,0xbebebe);
    b(ax,1.04,az+.82,1.96,.18,.47,0x767676);
    b(ax-.53,1.24,az+1,.08,.28,.08,0x383838);shape(scene,ax-.53,1.39,az+1,.18,.18,.18,0xaaaaaa,.06,true);
    for(let i=0;i<3;i++) b(ax+.13+i*.23,1.16,az+1,.14,.07,.14,0xcbcbcb,.03);
    sign('LEADERBOARD',ax,2.23,az+.58,2.53);
    function avatar(kind:string) {
      const root=new T.Group();const arm=new T.Group();scene.add(root);
      const p=(x:number,y:number,z:number,w:number,h:number,d:number,c:number,s=false)=>shape(root,x,y,z,w,h,d,c,.1,s);
      const suit=kind==='astronaut'?0xcbcbcb:kind==='robot'?0x8d8d8d:0x666666;
      const feet=[-.16,.16].map(x=>p(x,.17,.035,.27,.34,.38,0x575757));
      p(0,.55,0,.56,.56,.4,suit);p(-.36,.55,0,.19,.51,.21,suit);
      arm.position.set(.32,.76,0);root.add(arm);shape(arm,.04,-.2,0,.19,.49,.21,suit);
      p(0,1.05,0,.7,.63,.63,kind==='robot'?0x999999:0xd5d5d5,kind!=='robot');
      for(const x of [-.12,.12]) p(x,1.06,.29,.057,.061,.05,0x303030,true);
      if(kind==='astronaut') { p(0,1.11,.015,.85,.83,.76,0xdadada,true); p(0,1.09,.315,.61,.36,.22,0x424242,true); }
      if(kind==='robot') { p(0,1.49,0,.063,.29,.063,0x525252);p(0,1.67,0,.18,.18,.18,0x757575,true);p(0,1.09,.32,.51,.24,.08,0x464646);for(const x of [-.12,.12])p(x,1.09,.37,.092,.045,.026,0xd9d9d9); }
      if(kind==='explorer'||kind==='coder') {
        const y=kind==='explorer'?1.22:1.07;
        p(0,y,.304,.58,.068,.06,0x4d4d4d);
        for(const x of [-.15,.15]) p(x,y,.36,.24,.2,.13,kind==='coder'?0x747474:0x424242,kind==='explorer');
      }
      if(kind==='botanist') {p(0,1.32,.05,.76,.13,.64,0x696969,true);p(.15,1.47,.04,.69,.22,.37,0x818181,true).rotation.z=.52;}
      if(kind==='arcade') {p(0,1.38,0,.68,.115,.28,0x4b4b4b,true);for(const x of [-.37,.37])p(x,1.1,0,.23,.39,.32,0x444444);}
      return {root,arm,feet,kind};
    }
    const figures=new Map<string,ReturnType<typeof avatar>>();
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const theme=()=> {soft.intensity=document.documentElement.dataset.theme==='dark'?1.22:2.1;};
    const observer=new MutationObserver(theme);observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});theme();
    const resize=()=> {const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;const half=Math.max(6.75,11.3*h/w);camera.left=-half*w/h;camera.right=half*w/h;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();renderer.setSize(w,h,false);};
    const size=new ResizeObserver(resize);size.observe(el);resize();
    const ray=new T.Raycaster(), floor=new T.Plane(new T.Vector3(0,1,0),0), point=new T.Vector3();
    const handle=(event:MouseEvent) => {
      const rect=el.getBoundingClientRect();ray.setFromCamera(new T.Vector2((event.clientX-rect.left)/rect.width*2-1,1-(event.clientY-rect.top)/rect.height*2),camera);
      const hit=ray.intersectObjects(picks)[0];if(hit){onAction(hit.object.userData.station);return;}
      if(world.current.joined&&ray.ray.intersectPlane(floor,point)) {
        const x=point.x*40+380,y=point.z*420/9+240;if(walkable(x,y))world.current.destination={x,y};
      }
    };
    const lost=(event:Event)=>{event.preventDefault();onFailure();};
    el.addEventListener('click',handle);el.addEventListener('webglcontextlost',lost);
    let previous=performance.now();
    renderer.setAnimationLoop((now:number)=>{
      const dt=Math.min(.05,(now-previous)/1000);previous=now;if(document.hidden||el.clientWidth===0)return;
      const state=world.current;
      const list=[{...state.local,id:'local'},...state.players.filter(p=>p.id!==state.id).slice(0,24)];
      const ids=new Set(list.map(p=>p.id));for(const [id,f] of figures)if(!ids.has(id)){scene.remove(f.root);figures.delete(id);}
      for(const p of list){
        let f=figures.get(p.id);
        if(!f||f.kind!==p.outfitId){if(f)scene.remove(f.root);f=avatar(p.outfitId);f.root.position.set(toX(p.x),.08,toZ(p.y));figures.set(p.id,f);}
        const blend=p.id==='local'||reduced.matches?1:1-Math.exp(-7*dt);
        f.root.position.x+=(toX(p.x)-f.root.position.x)*blend;f.root.position.z+=(toZ(p.y)-f.root.position.z)*blend;
        f.root.rotation.y=({down:0,up:Math.PI,left:-Math.PI/2,right:Math.PI/2})[p.facing]??0;
        const step = p.isWalking&&!reduced.matches ? Math.sin(now*.014)*.3 : 0;
        f.feet[0].rotation.x=step;f.feet[1].rotation.x=-step;
        f.arm.rotation.z=p.isWaving?(reduced.matches?2.45:2.4+Math.sin(now*.018)*.35):0;
      }
      renderer.render(scene,camera);
    });
    return ()=>{renderer.setAnimationLoop(null);observer.disconnect();size.disconnect();el.removeEventListener('click',handle);el.removeEventListener('webglcontextlost',lost);geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());labels.forEach(m=>m.dispose());renderer.dispose();};
  },[world,onAction,onFailure]);
  return <canvas ref={canvas} className="block h-full w-full" aria-hidden="true" data-studio-canvas />;
}
