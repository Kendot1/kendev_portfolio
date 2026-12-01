import type { Mesh } from 'three';
import { FURNITURE as F, type Station } from './studio-world';

type Shape = (x: number, y: number, z: number, w: number, h: number, d: number, color: number, radius?: number) => Mesh;

export function buildStudio(b: Shape, orb: Shape, sign: (text: string, x: number, y: number, z: number, width: number, station?: Station) => void, pick: (mesh: Mesh, station: Station) => Mesh) {
  const chalk = 0xd7d7d7, mid = 0xaaa8a8, gray = 0x7b7b7b, coal = 0x414141;
  b(0,-.39,0,22.5,.76,14.1,gray,.32);
  b(0,-.06,0,22.3,.14,13.94,chalk,.07);
  b(0,1.42,-6.69,22.25,2.86,.43,0xc3c3c3,.2);
  b(-10.91,1.16,-4.18,.42,2.34,5.45,0xc3c3c3,.2);
  for (const x of [-3.65, 3.65]) b(x,1.15,-6.14,.32,2.36,1.25,mid,.14);
  for (const [x,z,w,d,c] of [[-7.35,-3.78,6.7,4.9,0xb5b5b5],[0,-3.78,6.8,4.9,0xc3c3c3],[7.35,-3.78,6.7,4.9,0xadadad],[-7.25,4.49,6.9,4.2,0xa8a8a8],[7.35,4.49,6.7,4.2,0x9b9b9b]]) b(x,.029,z,w,.035,d,c,.017);
  b(0,.024,.5,21.6,.022,2.6,0xbebebe,.011);
  b(0,.024,4.17,3.15,.022,4.76,0xbebebe,.011);
  for (let x=-10; x<=10; x++) b(x,.04,.5,.55,.016,.047,0x969696,.007);
  for (let z=2; z<=6; z++) b(0,.04,z,.047,.016,.52,0x969696,.007);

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
  sign('COMMONS',-8.15,1.96,3.15,3.75,'commons');

  function chair([x,z]: readonly number[], direction=1, stool=false) {
    b(x,.23,z,.17,.45,.17,coal,.05);
    b(x,.08,z,.53,.12,.53,gray,.055);
    b(x,.53,z,.65,.17,.65,gray,.08);
    if (!stool) b(x,.84,z+.25*direction,.65,.6,.13,mid,.06);
  }
  for (const id of ['foodcast','supremo'] as const) {
    const [x,z,w,d]=F[id];
    pick(b(x,.99,z,w,.22,d,gray,.08),id);
    for (const dx of [-1,1]) b(x+dx,.49,z,.17,1,1.14,coal,.07);
    b(x,1.19,z-.25,.53,.25,.32,coal);
    pick(b(x,1.68,z-.35,1.79,.99,.21,coal,.085),id);
    b(x,1.68,z-.231,1.54,.73,.044,chalk,.021);
    for (let i=0;i<5;i++) {
      const h=(id==='foodcast'?[.16,.24,.22,.39,.47]:[.39,.13,.28,.16,.36])[i];
      b(x-.53+i*.265,1.37+h/2,z-.201,.16,h,.022,gray,.01);
    }
    b(x,1.135,z+.43,1.05,.074,.32,mid,.035);
    chair(id==='foodcast'?F.foodChair:F.supremoChair);
    sign(id==='foodcast'?'FOODCAST':'SUPREMO BARBER',x,2.36,z+.04,2.85,id);
  }
  sign('PROJECT LAB',-7.3,3.2,-6.1,4.85);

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
  chair(F.stoolA,1,true); chair(F.stoolB,1,true);
  sign('COFFEE SHOP',-.1,3.2,-6.1,4.65,'coffee');

  const [mx,mz,mw,md]=F.meeting;
  b(mx,.92,mz,mw,.18,md,gray,.08);
  for(const dx of [-1.03,1.03]) b(mx+dx,.45,mz,.14,.9,.88,coal,.06);
  b(mx-.38,1.04,mz,.46,.07,.31,chalk,.03).rotation.y=.26;
  b(mx+.63,1.10,mz-.16,.23,.19,.23,chalk,.08);
  chair(F.meetingA); chair(F.meetingB); chair(F.meetingC,-1); chair(F.meetingD,-1);
  pick(b(7.15,1.7,-6.34,3.48,1.61,.23,gray,.09),'workspace');
  pick(b(7.15,1.7,-6.19,3.27,1.4,.09,0xe8e8e8,.04),'workspace');
  for(const dx of [-.92,0,.92]) b(7.15+dx,1.86,-6.124,.59,.32,.026,gray,.012);
  b(7.15,1.86,-6.119,2.4,.035,.024,gray,.01);
  b(7.14,1.4,-6.125,1.35,.047,.027,mid,.01);
  b(6.91,1.24,-6.125,.9,.047,.027,mid,.01);
  sign('TEAM WORKSPACE',7.23,3.2,-6.06,5.25,'workspace');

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
  sign('ARCADE',ax,2.8,az+.23,3.05,'arcade');
}
