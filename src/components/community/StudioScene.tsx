"use client";

import { useEffect, useRef, type RefObject } from "react";
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { BREW_MS, floorDistance, fromFloor, nearestStation, routeTo, STATIONS, STUDIO_CAMERA, toX, toZ, zoneAt, type Station, type StudioWorld } from "./studio-world";
import { buildStudio } from "./studio-set";
import { buildAvatar } from "./studio-avatar-model";
import { RemoteMovement, visibleSpeed } from "./remote-movement";

export default function StudioScene({world,onAction,onStand,demo,onFailure}: {world: RefObject<StudioWorld>; onAction:(id:Station)=>void; onStand:()=>void; demo:number|null; onFailure:()=>void}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const slide = useRef(demo);
  useEffect(() => { slide.current = demo; },[demo]);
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
    camera.position.set(...STUDIO_CAMERA);
    camera.lookAt(0,.65,0);
    const soft = new T.HemisphereLight(0xffffff,0x666666,1.75);
    scene.add(soft);
    const sun = new T.DirectionalLight(0xffffff,1.8);
    sun.position.set(-8,16,10); sun.castShadow = true;
    sun.shadow.mapSize.set(2048,2048);
        sun.position.set(-16,33,20);
        Object.assign(sun.shadow.camera,{left:-28,right:28,top:24,bottom:-24,far:80});
    sun.shadow.normalBias = .035; sun.shadow.radius = 3; scene.add(sun);
    const cafeLight=new T.PointLight(0xffbb78,32,9,2);cafeLight.position.set(-1,3.5,11);scene.add(cafeLight);
    const stageLight=new T.SpotLight(0xffe2b4,90,18,Math.PI/5,.7,2);
    stageLight.position.set(0,7,-12);stageLight.target.position.set(0,.3,-15.5);scene.add(stageLight,stageLight.target);
    const materials = new Map<number,T.MeshStandardMaterial>();
    const geometries = new Map<string,T.BufferGeometry>();
    const textures = new Set<T.Texture>();
    const labels = new Set<T.Material>();
    const plaque = new T.PlaneGeometry(1,1);
    function shape(parent:T.Object3D, x:number,y:number,z:number,w:number,h:number,d:number,color:number, radius=.09, sphere=false) {
      const key = `${w}/${h}/${d}/${radius}/${sphere}`;
      let geo = geometries.get(key);
      if (!geo) { geo = sphere ? new T.SphereGeometry(.5,16,12).scale(w,h,d) : new RoundedBoxGeometry(w,h,d,2,radius); geometries.set(key,geo); }
      let mat = materials.get(color);
      if (!mat) { mat = new T.MeshStandardMaterial({color,roughness:.94}); materials.set(color,mat); }
      const mesh = new T.Mesh(geo,mat); mesh.position.set(x,y,z); mesh.castShadow=true; mesh.receiveShadow=true; parent.add(mesh); return mesh;
    }
    const picks: T.Mesh[] = [];
    function pick(mesh:T.Mesh,id:Station) { mesh.userData.station=id; picks.push(mesh); return mesh; }
    function sign(text:string,x:number,y:number,z:number,width:number,station?:Station,floor=false,angle=0) {
      const c = document.createElement('canvas'); c.width=512;c.height=96;
      const ctx = c.getContext('2d'); if (!ctx) return;
      const detail = text === 'FOODCAST' || text === 'SUPREMO BARBER';
      ctx.fillStyle=detail?'#e9e9e9':'#343434'; ctx.beginPath(); ctx.roundRect(5,5,502,86,15); ctx.fill();
      ctx.font='600 58px sans-serif';ctx.fillStyle=detail?'#222':'#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,49,442);
      const map = new T.CanvasTexture(c); map.colorSpace=T.SRGBColorSpace; textures.add(map);
      const material=new T.MeshBasicMaterial({map,toneMapped:false,transparent:true,alphaTest:.12});labels.add(material);
            const sign = new T.Mesh(plaque,material);
            sign.position.set(x,y,z);sign.scale.set(width,width*96/512,1);
            if (floor) sign.rotation.x=-Math.PI/2; else sign.rotation.y=angle;
            scene.add(sign);
            if (station) pick(sign,station);
    }
    const b= (x:number,y:number,z:number,w:number,h:number,d:number,c:number,r?:number) => shape(scene,x,y,z,w,h,d,c,r);
    const walls: {mesh:T.Mesh; bounds:T.Box3; solid:T.MeshStandardMaterial; faded:T.MeshStandardMaterial}[] = [];
    const custom = (mesh:T.Mesh) => { const material=(mesh.material as T.MeshStandardMaterial).clone(); labels.add(material); return material; };
    const displays=buildStudio(b, (x,y,z,w,h,d,c) => shape(scene,x,y,z,w,h,d,c,.09,true), sign, pick, mesh=>{
      const faded=custom(mesh); faded.transparent=true; faded.depthWrite=false;
      walls.push({mesh,bounds:new T.Box3().setFromObject(mesh),solid:mesh.material as T.MeshStandardMaterial,faded});
    }).map(([id,mesh])=>{ const mat=custom(mesh); mesh.material=mat; return {id,mat}; });
    const highlightMaterials=new Map<T.Mesh,T.MeshStandardMaterial>();
    for (const mesh of picks) {
      if (!(mesh.material instanceof T.MeshStandardMaterial) || displays.some(display=>display.mat===mesh.material)) continue;
      const material=custom(mesh);mesh.material=material;highlightMaterials.set(mesh,material);
    }
    const cup=b(-2,1.43,11.86,.34,.29,.33,0xf2f2f2,.06);
    const liquid=b(-2,1.52,11.86,.275,.035,.265,0x363636,.012);
    const pour=b(-2,1.65,11.86,.045,.31,.045,0xa0a0a0,.015);
    const steam=[0,1,2].map(()=>shape(scene,-2,1.7,11.86,.14,.14,.14,0xf5f5f5,.08,true));
    for(const mesh of [cup,liquid,pour,...steam]) {mesh.visible=false;mesh.castShadow=false;pick(mesh,"coffee");}
    const projectorMaterial=new T.MeshBasicMaterial({toneMapped:false});labels.add(projectorMaterial);
    const projector=new T.Mesh(plaque,projectorMaterial);
    projector.position.set(0,1.9,-17.32);projector.scale.set(8.1,1.86,1);projector.visible=false;scene.add(projector);
    const slideNames=["foodcast-forecast","supremo-barber-home"];
    const slides=new Map<number,T.CanvasTexture>();
    let disposed=false;
    displays.forEach(({id,mat})=>{
      const image=new Image();
      image.onload=()=>{
        if(disposed)return;
        const texture=new T.Texture(image);texture.colorSpace=T.SRGBColorSpace;texture.needsUpdate=true;textures.add(texture);
        mat.map=texture;mat.emissiveMap=texture;mat.color.setHex(0xffffff);mat.emissive.setHex(0xffffff);mat.emissiveIntensity=.3;mat.needsUpdate=true;
      };
      image.src=`/projects/${id==='foodcast'?'foodcast-forecast':'supremo-barber-home'}.webp`;
    });
    function loadSlide(index:number) {
      const canvas=document.createElement("canvas");canvas.width=768;canvas.height=176;
      const ctx=canvas.getContext("2d");if(!ctx)return;
      const tex=new T.CanvasTexture(canvas); tex.colorSpace=T.SRGBColorSpace;
      const image=new Image();
      ctx.fillStyle="#202020";ctx.fillRect(0,0,768,176);
      ctx.fillStyle="#eee";ctx.font="bold 34px sans-serif";ctx.fillText(index===0?"FOODCAST":"Supremo Barber",24,68);
      image.onload=()=>{
        if(disposed)return;
        const h=Math.min(image.naturalHeight,image.naturalWidth*176/768);
        ctx.filter="none";
        ctx.drawImage(image,0,(image.naturalHeight-h)*.45,image.naturalWidth,h,0,0,768,176);
        tex.needsUpdate=true;
      };
      image.src=`/projects/${slideNames[index]}.webp`;
      slides.set(index,tex);textures.add(tex);
      return tex;
    }
    const figures=new Map<string,ReturnType<typeof buildAvatar>>();
    const movements=new Map<string,RemoteMovement>();
    const nameTags=new Map<string,{sprite:T.Sprite; texture:T.CanvasTexture; material:T.SpriteMaterial; name:string}>();
    function removeNameTag(id:string) {
      const tag=nameTags.get(id); if(!tag)return;
      tag.sprite.removeFromParent();tag.texture.dispose();tag.material.dispose();nameTags.delete(id);
    }
    function updateNameTag(id:string,name:string,root:T.Object3D) {
      const tag=nameTags.get(id);
      if(tag && tag.name===name) { if(tag.sprite.parent!==root) root.add(tag.sprite); return; }
      removeNameTag(id);
      const canvas=document.createElement('canvas');canvas.width=512;canvas.height=96;
      const ctx=canvas.getContext('2d');if(!ctx)return;
      ctx.fillStyle='rgba(30,30,30,.86)';ctx.beginPath();ctx.roundRect(4,4,504,88,22);ctx.fill();
      ctx.font='600 48px sans-serif';ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(name || 'Visitor',256,48,470);
      const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
      const material=new T.SpriteMaterial({map:texture,transparent:true,depthWrite:false,toneMapped:false});
      const sprite=new T.Sprite(material);sprite.position.set(0,1.75,0);sprite.scale.set(2.1,.394,1);root.add(sprite);
      nameTags.set(id,{sprite,texture,material,name});
    }
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const theme=()=> {soft.intensity=document.documentElement.dataset.theme==='dark'?1.3:1.75;};
    const observer=new MutationObserver(theme);observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});theme();
    let aspect=1;
    let inView=true;
    const visibility=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;});visibility.observe(el);
    let half=5.8;
    const initial=world.current.local;
    const target=new T.Vector3(toX(initial.x),.7,toZ(initial.y));
    const follow=new T.Vector3(), look=new T.Vector3();
    const playerHead=new T.Vector3(), hitPoint=new T.Vector3(), projected=new T.Vector3();
    const occlusion=new T.Ray();
    const pointer=new T.Vector2();
    const offset=new T.Vector3(...STUDIO_CAMERA);
    camera.position.copy(target).add(offset);camera.lookAt(target);camera.updateMatrixWorld();
    const projection=()=>{camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();};
    const resize=()=>{
      const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;
      aspect=w/h;half=Math.max(5.8,7.1/aspect);
      projection();renderer.setSize(w,h,false);
    };
    const size=new ResizeObserver(resize);size.observe(el);resize();
    const ray=new T.Raycaster(), floor=new T.Plane(new T.Vector3(0,1,0),0), point=new T.Vector3();
    const handle=(event:MouseEvent) => {
      const rect=el.getBoundingClientRect();
      const state=world.current;
      if (!state.joined) return;
      ray.setFromCamera(pointer.set((event.clientX-rect.left)/rect.width*2-1,1-(event.clientY-rect.top)/rect.height*2),camera);
      el.parentElement?.focus({ preventScroll:true });
      const hit=ray.intersectObjects(picks).find(({object})=>object.visible);
      if(hit && !walls.some(({mesh,bounds,solid})=>mesh.material===solid && ray.ray.intersectBox(bounds,hitPoint) && hitPoint.distanceTo(ray.ray.origin)<hit.distance-.05)) {
        onAction(hit.object.userData.station);return;
      }
      if(world.current.joined&&ray.ray.intersectPlane(floor,point)) {
        onStand();state.pending=null;
        const end=fromFloor(point.x,point.z);
        state.path=routeTo(state.local,end);
        state.destination=state.path.length ? zoneAt(end.x,end.y) : null;
      }
    };
    const lost=(event:Event)=>{event.preventDefault();onFailure();};
    el.addEventListener('click',handle);el.addEventListener('webglcontextlost',lost);
    // Paint a first frame even if a prefetched or background tab has not started rAF.
    renderer.render(scene,camera);
    let previous=performance.now();
    renderer.setAnimationLoop((now:number)=>{
      const dt=Math.min(.05,(now-previous)/1000);previous=now;if(document.hidden||!inView||el.clientWidth===0)return;
      const state=world.current;
      const p=state.local, zone=zoneAt(p.x,p.y);
      follow.set(toX(p.x),.7,toZ(p.y));
      const ease=reduced.matches?1:1-Math.exp(-6*dt);
      target.lerp(follow,ease);
      projection();camera.position.copy(target).add(offset);camera.lookAt(target);camera.updateMatrixWorld();
      playerHead.set(toX(p.x),p.seat?1:1.15,toZ(p.y));
      occlusion.set(hitPoint.copy(playerHead).add(offset),look.copy(offset).normalize().negate());
      for(const {mesh,bounds,solid,faded} of walls){
        const blocked=occlusion.intersectBox(bounds,projected) && projected.distanceTo(occlusion.origin)<offset.length();
        faded.opacity=T.MathUtils.lerp(faded.opacity,blocked?.22:1,reduced.matches?1:1-Math.exp(-16*dt));
        mesh.material=faded.opacity>.99?solid:faded;
        mesh.castShadow=mesh.material===solid;
      }
      const brew=state.brewStarted===null?0:Math.min(1,(now-state.brewStarted)/BREW_MS);
      projected.set(-2,1.7,11.86).project(camera);
      const brewing=brew>0 && zone==='coffee' && Math.abs(projected.x)<1 && Math.abs(projected.y)<1;
      cup.visible=liquid.visible=brewing;
      pour.visible=brewing&&!reduced.matches;
      liquid.position.y=1.34+.214*(reduced.matches?1:brew);
      steam.forEach((mesh,i)=>{
        mesh.visible=brewing&&!reduced.matches;
        if(mesh.visible){const t=(brew*2+i/3)%1;mesh.position.set(-2+Math.sin(t*6+i)*.12,1.7+.52*t,11.86);mesh.scale.setScalar(.4+.7*t);}
      });
      for(const {id,mat} of displays){
        const active=zone===STATIONS[id].room && floorDistance(p,STATIONS[id].at)<2.6;
        mat.color.setHex(mat.map?0xffffff:active?0xe7e7e7:0x838383);
        mat.emissive.setHex(mat.map?0xffffff:0x7ea6a2);
        mat.emissiveIntensity=active?.55:.18;
      }
      projector.visible=slide.current!==null;
      if (slide.current!==null) {
        const map=slides.get(slide.current) ?? loadSlide(slide.current);
        if (map && projectorMaterial.map!==map) {projectorMaterial.map=map;projectorMaterial.needsUpdate=true;}
      }
      const nearby=state.joined?nearestStation(p):null;
      for(const [mesh,material] of highlightMaterials) {
        material.emissive.setHex(mesh.userData.station===nearby?0x73502c:0x000000);
        material.emissiveIntensity=.45;
      }
      const flash=state.effect && now-state.effect.at<550 ? state.effect.station : null;
      for (const mesh of picks) {
        if (!mesh.userData.originalScale) mesh.userData.originalScale=mesh.scale.y;
        const press=!reduced.matches && flash===mesh.userData.station ? .025*Math.sin((now-state.effect!.at)/550*Math.PI) : 0;
        mesh.scale.y=mesh.userData.originalScale*(1-press);
      }
      const list=state.joined?[{...state.local,id:'local',isLocal:true as const},...state.players.filter(p=>p.id!==state.id).map(p=>({...p,id:`remote:${p.id}`,isLocal:false as const}))]:[];
      const ids=new Set(list.map(p=>p.id));for(const [id,f] of figures)if(!ids.has(id)){scene.remove(f.root);figures.delete(id);movements.delete(id);removeNameTag(id);}
      for(const p of list){
        let f=figures.get(p.id);
        if(!f||f.kind!==p.outfitId){if(f)scene.remove(f.root);f=buildAvatar(p.outfitId,shape);scene.add(f.root);f.root.position.set(toX(p.x),.08,toZ(p.y));figures.set(p.id,f);}
        let walking=p.isWalking;
        if(p.isLocal) {
          const blend=reduced.matches || (!p.seat && f.root.position.y<.085)?1:1-Math.exp(-11*dt);
          f.root.position.x+=(toX(p.x)-f.root.position.x)*blend;f.root.position.z+=(toZ(p.y)-f.root.position.z)*blend;
        } else {
          updateNameTag(p.id,p.nickname,f.root);
          let movement=movements.get(p.id);
          if(!movement){movement=new RemoteMovement();movements.set(p.id,movement);}
          movement.push(p,now);
          const position=movement.sample(now);
          if(position){
            const next={x:toX(position.x),y:toZ(position.y)};
            walking=visibleSpeed({x:f.root.position.x,y:f.root.position.z},next,dt)>.02;
            f.root.position.x=next.x;f.root.position.z=next.y;
          }
        }
        const facing=({down:0,up:Math.PI,left:-Math.PI/2,right:Math.PI/2})[p.facing]??0;
        const angle=Math.atan2(Math.sin(facing-f.root.rotation.y),Math.cos(facing-f.root.rotation.y));
        f.root.rotation.y+=angle*(reduced.matches?1:1-Math.exp(-18*dt));
        f.cup.visible=p.hasCoffee;
        const step = walking&&!reduced.matches ? Math.sin(now*.014)*.43 : 0;
        const poseBlend=reduced.matches?1:1-Math.exp(-18*dt);
        const pelvis=p.seat==='auditorium-seat'?.10:p.seat?.26:.08;
        f.root.position.y=T.MathUtils.lerp(f.root.position.y,pelvis,poseBlend);
        for (let i=0;i<2;i++) f.feet[i].rotation.x=T.MathUtils.lerp(f.feet[i].rotation.x,p.seat?-1.42:i?-step:step,poseBlend);
        f.arm.rotation.z=T.MathUtils.lerp(f.arm.rotation.z,p.isWaving?(reduced.matches?2.45:2.4+Math.sin(now*.018)*.35):0,poseBlend);
        f.arm.rotation.x=p.isWaving?0:-step*.7;
      }
      renderer.render(scene,camera);
    });
    return ()=>{disposed=true;renderer.setAnimationLoop(null);observer.disconnect();size.disconnect();visibility.disconnect();el.removeEventListener('click',handle);el.removeEventListener('webglcontextlost',lost);for(const id of nameTags.keys())removeNameTag(id);geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());plaque.dispose();labels.forEach(m=>m.dispose());renderer.dispose();};
  },[world,onAction,onStand,onFailure]);
  return <canvas ref={canvas} className="block h-full w-full" aria-hidden="true" data-studio-canvas />;
}
