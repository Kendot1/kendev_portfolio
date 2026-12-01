"use client";

import { useEffect, useRef, type RefObject } from "react";
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { fromFloor, routeTo, toX, toZ, type Station, type StudioWorld } from "./studio-world";
import { buildStudio } from "./studio-set";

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
    camera.position.set(16,22,26);
    camera.lookAt(0,.65,0);
    const soft = new T.HemisphereLight(0xffffff,0x666666,1.75);
    scene.add(soft);
    const sun = new T.DirectionalLight(0xffffff,1.8);
    sun.position.set(-8,16,10); sun.castShadow = true;
    sun.shadow.mapSize.set(1024,1024);
    Object.assign(sun.shadow.camera,{left:-16,right:16,top:13,bottom:-13});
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
    const picks: (T.Mesh | T.Sprite)[] = [];
    function pick(mesh:T.Mesh,id:Station) { mesh.userData.station=id; picks.push(mesh); return mesh; }
    function sign(text:string,x:number,y:number,z:number,width:number,station?:Station) {
      const c = document.createElement('canvas'); c.width=512;c.height=96;
      const ctx = c.getContext('2d'); if (!ctx) return;
      ctx.fillStyle=station?'#ededed':'#363636'; ctx.beginPath(); ctx.roundRect(5,5,502,86,18); ctx.fill();
      ctx.font='bold 60px sans-serif';ctx.fillStyle=station?'#232323':'#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,49,456);
      const map = new T.CanvasTexture(c); map.colorSpace=T.SRGBColorSpace; textures.add(map);
      const material=new T.SpriteMaterial({map,toneMapped:false,depthWrite:false});labels.add(material);
      const sprite=new T.Sprite(material);sprite.position.set(x,y,z);sprite.scale.set(width,width*96/512,1);scene.add(sprite);
      if (station) { sprite.userData.station=station; picks.push(sprite); }
    }
    const b= (x:number,y:number,z:number,w:number,h:number,d:number,c:number,r?:number) => shape(scene,x,y,z,w,h,d,c,r);
    buildStudio(b, (x,y,z,w,h,d,c) => shape(scene,x,y,z,w,h,d,c,.09,true), sign, pick);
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
      const cup = p(-.4,.48,.16,.21,.25,.21,0xeeeeee);
      cup.visible = false;
      return {root,arm,feet,kind,cup};
    }
    const figures=new Map<string,ReturnType<typeof avatar>>();
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const theme=()=> {soft.intensity=document.documentElement.dataset.theme==='dark'?1.3:1.75;};
    const observer=new MutationObserver(theme);observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});theme();
    const resize=()=> {const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;const half=Math.max(8.5,14.1*h/w);camera.left=-half*w/h;camera.right=half*w/h;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();renderer.setSize(w,h,false);};
    const size=new ResizeObserver(resize);size.observe(el);resize();
    const ray=new T.Raycaster(), floor=new T.Plane(new T.Vector3(0,1,0),0), point=new T.Vector3();
    const handle=(event:MouseEvent) => {
      const rect=el.getBoundingClientRect();ray.setFromCamera(new T.Vector2((event.clientX-rect.left)/rect.width*2-1,1-(event.clientY-rect.top)/rect.height*2),camera);
      const hit=ray.intersectObjects(picks)[0];if(hit){onAction(hit.object.userData.station);return;}
      if(world.current.joined&&ray.ray.intersectPlane(floor,point)) {
        world.current.path=routeTo(world.current.local,fromFloor(point.x,point.z));
      }
    };
    const lost=(event:Event)=>{event.preventDefault();onFailure();};
    el.addEventListener('click',handle);el.addEventListener('webglcontextlost',lost);
    // Paint a first frame even if a prefetched or background tab has not started rAF.
    renderer.render(scene,camera);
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
        const facing=({down:0,up:Math.PI,left:-Math.PI/2,right:Math.PI/2})[p.facing]??0;
        const angle=Math.atan2(Math.sin(facing-f.root.rotation.y),Math.cos(facing-f.root.rotation.y));
        f.root.rotation.y+=angle*(reduced.matches?1:1-Math.exp(-18*dt));
        f.cup.visible=p.id==='local'&&state.coffee;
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
