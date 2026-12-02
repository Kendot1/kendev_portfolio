import type { Mesh } from 'three';
import { CAMPUS, DOORWAYS, FURNITURE as F, PARTITIONS, SEATS, toX, toZ, type Station, type Zone } from './studio-world';

type Shape = (x: number, y: number, z: number, w: number, h: number, d: number, color: number, radius?: number) => Mesh;

export function buildStudio(b: Shape, orb: Shape, sign: (text: string, x: number, y: number, z: number, width: number, station?: Station, floor?: boolean, angle?: number) => void, pick: (mesh: Mesh, station: Station) => Mesh, wall: (mesh: Mesh) => void) {
  const chalk = 0xd7d7d7, mid = 0xaaa8a8, gray = 0x7b7b7b, coal = 0x414141;
  for (const [id, { bounds: [left, right, back, front] }] of Object.entries(CAMPUS)) {
    const x=(left+right)/2, z=(back+front)/2, w=right-left, d=front-back;
    const atrium=id==='atrium';
    b(x,-.39,z,w,.8,d,atrium?0x9d9d9d:0x888888,.20);
    b(x,-.055,z,w,.13,d,atrium?0xdfdfdf:0xc5c5c5,.05);
  }
  for (const [x,z,w,d,h] of PARTITIONS) wall(b(x,h/2+.02,z,w,h,d,0xbcbcbc,.16));
  for (const [id, door] of Object.entries(DOORWAYS)) {
    const x=toX(door.x), z=toZ(door.y), side=id==='lab'||id==='workspace';
    for (const dx of [-1.63,1.63]) wall(b(x+(side?0:dx),1.2,z+(side?dx:0),.15,2.4,.15,coal,.035));
    wall(b(x,2.44,z,side?.19:3.48,.27,side?3.48:.19,coal,.04));
    sign(CAMPUS[id as Zone].name.toUpperCase(),x+(side?.11:0),2.45,z+(side?0:.111),3.22,undefined,false,side?Math.PI/2:0);
  }
  for (const x of [-13,13]) b(x,1.17,-4.82,9.45,2.34,.4,0xcacaca,.18);
  b(0,1.43,-17.78,18,2.86,.44,0xbebebe,.18);
  b(-8.81,.65,-11.45,.38,1.3,12.4,0xbcbcbc,.17);
  b(-17.83,.58,0,.34,1.16,9.5,0xc4c4c4,.16);
  b(17.83,.32,0,.34,.64,9.5,0xb8b8b8,.12);
  b(-17.83,.44,10,.34,.88,7.5,0xc4c4c4,.16);
  for (let i=-8;i<=8;i++) b(i*2,.026,1,1.94,.022,2.85,i%2?0xd3d3d3:0xdadada,.01);
  for (let i=-6;i<=6;i++) if(i!==0) b(0,.027,i*1.83,2.7,.023,1.77,i%2?0xd3d3d3:0xdadada,.01);
  sign('ATRIUM',0,.052,-1.4,4.65,undefined,true);
  b(-4.1,.046,0,2.4,.045,.1,0x969696,.02);
  b(4.1,.046,0,2.4,.045,.1,0x969696,.02);

  function plant([x,z]: readonly number[]) {
    b(x,.26,z,.62,.52,.62,gray,.14);
    for (let i=0; i<6; i++) {
      const a=i*Math.PI/3;
      orb(x+Math.cos(a)*.18,.71+i%2*.12,z+Math.sin(a)*.19,.23,.68,.32,0x666666).rotation.set(Math.sin(a)*.6,0,-Math.cos(a)*.7);
    }
  }
  [F.plantA,F.plantB,F.plantC].forEach(plant);

  const [lx,lz,lw,ld] = F.sofa;
  pick(b(lx,.39,lz,lw,.7,ld,gray,.2),'commons');
  pick(b(lx,.96,lz-.52,lw,.74,.36,coal,.15),'commons');
  for (const dx of [-1.48,1.48]) b(lx+dx,.72,lz,.38,.65,ld,gray,.15);
  for (const dx of [-.87,0,.87]) b(lx+dx,.79,lz+.05,.81,.23,.94,mid,.095);
  const [tx,tz,tw,td] = F.loungeTable;
  b(tx,.21,tz,.44,.42,.44,coal);
  orb(tx,.46,tz,tw,.22,td,0x696969);
  b(tx-.21,.59,tz,.38,.08,.29,chalk,.03).rotation.y=.27;
  const [cx,cz] = F.loungeChair;
  b(cx,.43,cz,1.05,.7,1.05,gray,.19);
  b(cx+.38,.88,cz,.29,.6,1.05,coal,.13);
  b(cx-.09,.81,cz,.72,.21,.9,mid,.1);
  sign('COMMONS',-12.45,.052,7.0,4.5,undefined,true);

  function chair([x,z]: readonly number[], direction=1, stool=false, station?:Station) {
    b(x,.23,z,.17,.45,.17,coal,.05);
    b(x,.08,z,.53,.12,.53,gray,.055);
    const seat=b(x,.53,z,.65,.17,.65,gray,.08);
    if (station) pick(seat,station);
    if (!stool) { const back=b(x,.84,z+.25*direction,.65,.6,.13,mid,.06); if (station) pick(back,station); }
  }
  const displays: [Station,Mesh][] = [];
  for (const id of ['foodcast','supremo'] as const) {
    const [x,z,w,d]=F[id];
    pick(b(x,.99,z,w,.22,d,gray,.08),id);
    for (const dx of [-1,1]) b(x+dx,.49,z,.17,1,1.14,coal,.07);
    b(x,1.19,z-.25,.53,.25,.32,coal);
    pick(b(x,1.68,z-.35,1.79,.99,.21,coal,.085),id);
    const display=pick(b(x,1.68,z-.231,1.54,.73,.044,chalk,.021),id);
    for (let i=0;i<5;i++) {
      const h=(id==='foodcast'?[.16,.24,.22,.39,.47]:[.39,.13,.28,.16,.36])[i];
      b(x-.53+i*.265,1.37+h/2,z-.201,.16,h,.022,gray,.01);
    }
    b(x,1.135,z+.43,1.05,.074,.32,mid,.035);
    chair(id==='foodcast'?F.foodChair:F.supremoChair);
    sign(id==='foodcast'?'FOODCAST':'SUPREMO BARBER',x,.051,.6,3.5,undefined,true);
    displays.push([id,display]);
  }
  sign('PROJECT LAB',-13,1.75,-4.595,5.5);

  const [bx,bz,bw,bd]=F.counter;
  pick(b(bx,.59,bz,bw-.22,1.18,bd-.2,gray,.16),'coffee');
  pick(b(bx,1.22,bz,bw,.22,bd,chalk,.11),'coffee');
  for(let i=0;i<18;i++) b(bx-1.955+i*.23,.59,bz+.565,.103,1.03,.08,mid,.035);
  pick(b(bx-.8,1.64,bz,1.55,.65,.78,coal,.125),'coffee');
  b(bx-.8,1.45,bz+.4,1.31,.26,.075,gray,.03);
  b(bx-.8,1.68,bz+.42,1.12,.1,.05,chalk,.023);
  for(const dx of [-1.14,-.57,.65,1.1,1.55]) {
    const espresso=dx<0;
    b(bx+dx,espresso?2.025:1.453,bz+.1,.24,.24,.24,chalk,.08);
    b(bx+dx+.125,espresso?2.04:1.47,bz+.1,.09,.13,.13,mid,.04);
  }
  const [fx,fz]=F.cafeTable;
  b(fx,.38,fz,.17,.73,.17,coal,.06);
  b(fx,.09,fz,.63,.13,.63,gray,.06);
  orb(fx,.79,fz,1.15,.19,1.15,mid);
  chair(F.stoolA,1,true,"cafe-seat"); chair(F.stoolB,1,true);
  sign('COFFEE SHOP',0,.051,7,4.65,undefined,true);

  const [mx,mz,mw,md]=F.meeting;
  b(mx,.92,mz,mw,.18,md,gray,.08);
  for(const dx of [-1.03,1.03]) b(mx+dx,.45,mz,.14,.9,.88,coal,.06);
  b(mx-.38,1.04,mz,.46,.07,.31,chalk,.03).rotation.y=.26;
  b(mx+.63,1.10,mz-.16,.23,.19,.23,chalk,.08);
  chair(F.meetingA,1,false,"meeting-seat"); chair(F.meetingB); chair(F.meetingC,-1); chair(F.meetingD,-1);
  pick(b(12,1.57,-4.49,3.5,1.3,.23,gray,.09),'workspace');
  pick(b(12,1.57,-4.35,3.29,1.11,.08,0xe8e8e8,.035),'workspace');
  for(const dx of [-.92,0,.92]) b(12+dx,1.7,-4.3,.59,.3,.02,gray,.009);
  b(12,1.7,-4.28,2.4,.035,.024,gray,.01);
  b(12,1.33,-4.29,1.35,.047,.027,mid,.01);
  sign('TEAM WORKSPACE',12,.054,3.15,5.6,undefined,true);
  for (const [x,z,w,d] of [F.teamDeskA,F.teamDeskB]) {
    b(x,.94,z,w,.16,d,chalk,.075);
    for (const dx of [-.95,.95]) b(x+dx,.5,z,.13,.93,1.1,gray,.055);
    b(x,.61,z+.34,.7,.16,.56,gray,.06);
    b(x,1.29,z-.19,.97,.55,.12,coal,.06);
    b(x,1.03,z+.29,.72,.05,.24,mid,.02);
  }

  const [sx,sz,sw,sd]=F.stage;
  pick(b(sx,.25,sz,sw,.5,sd,gray,.16),'auditorium');
  pick(b(0,1.9,-17.47,8.6,2.3,.14,coal,.07),'auditorium');
  b(0,1.9,-17.38,8.18,1.91,.05,0xe2e2e2,.024);
  sign('AUDITORIUM',0,1.95,-17.343,6.65,'auditorium');
  b(-5.2,.97,-15.3,.67,.96,.62,coal,.09);
  for (const [x,z] of SEATS) {
    const seat=b(x,.24,z,.68,.43,.62,gray,.1);
    const back=b(x,.53,z+.26,.68,.62,.16,coal,.075);
    if(x===2.4 && z===-8.9) { pick(seat,"auditorium-seat"); pick(back,"auditorium-seat"); }
  }
  sign('AUDITORIUM',0,.052,-6.8,5.6,undefined,true);

  const [ax,az,aw,ad]=F.arcade;
  pick(b(ax,1.11,az,aw,2.23,ad-.24,coal,.15),'arcade');
  pick(b(ax,1.5,az+.73,1.34,.76,.13,mid,.063),'arcade');
  b(ax,1.51,az+.805,1.13,.53,.03,0xd4d4d4,.012);
  for(let i=0;i<7;i++) b(ax+(.15*(i-3)),1.45+(i%3)*.10,az+.831,.115,.071,.024,gray,.01);
  pick(b(ax,1.03,az+.74,aw,.18,.38,gray,.085),'arcade');
  b(ax-.48,1.19,az+.81,.06,.2,.06,coal);
  orb(ax-.48,1.3,az+.81,.16,.16,.16,chalk);
  for(let i=0;i<3;i++) b(ax+.13+i*.21,1.14,az+.82,.13,.07,.13,chalk,.03);
  chair(F.arcadeSeat,1,true);
  sign('ARCADE',13,.053,7.1,4.5,undefined,true);
  return displays;
}
