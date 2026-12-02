import { Group, type Mesh, type Object3D } from "three";

export type StudioShape = (parent: Object3D, x: number, y: number, z: number, w: number, h: number, d: number, color: number, radius?: number, sphere?: boolean) => Mesh;

export function buildAvatar(kind: string, shape: StudioShape) {
  const root = new Group();
  const arm = new Group();
  const part = (x: number, y: number, z: number, w: number, h: number, d: number, color: number, sphere = false) => shape(root, x, y, z, w, h, d, color, .1, sphere);
  const suit = kind === "astronaut" ? 0xcbcbcb : kind === "robot" ? 0x8d8d8d : 0x666666;
  const feet = [-.16, .16].map(x => {
    const hip = new Group();
    hip.position.set(x,.36,0);
    root.add(hip);
    shape(hip,0,-.18,.035,.27,.34,.38,0x575757);
    return hip;
  });
  part(0, .55, 0, .56, .56, .4, suit);
  part(-.36, .55, 0, .19, .51, .21, suit);
  arm.position.set(.32, .76, 0);
  root.add(arm);
  shape(arm, .04, -.2, 0, .19, .49, .21, suit);
  part(0, 1.05, 0, .7, .63, .63, kind === "robot" ? 0x999999 : 0xd5d5d5, kind !== "robot");
  for (const x of [-.12, .12]) part(x, 1.06, .29, .057, .061, .05, 0x303030, true);
  if (kind === "astronaut") {
    part(0, 1.11, .015, .85, .83, .76, 0xdadada, true);
    part(0, 1.09, .315, .61, .36, .22, 0x424242, true);
  }
  if (kind === "robot") {
    part(0, 1.49, 0, .063, .29, .063, 0x525252);
    part(0, 1.67, 0, .18, .18, .18, 0x757575, true);
    part(0, 1.09, .32, .51, .24, .08, 0x464646);
    for (const x of [-.12, .12]) part(x, 1.09, .37, .092, .045, .026, 0xd9d9d9);
  }
  if (kind === "explorer" || kind === "coder") {
    const y = kind === "explorer" ? 1.22 : 1.07;
    part(0, y, .304, .58, .068, .06, 0x4d4d4d);
    for (const x of [-.15, .15]) part(x, y, .36, .24, .2, .13, kind === "coder" ? 0x747474 : 0x424242, kind === "explorer");
  }
  if (kind === "botanist") {
    part(0, 1.32, .05, .76, .13, .64, 0x696969, true);
    part(.15, 1.47, .04, .69, .22, .37, 0x818181, true).rotation.z = .52;
  }
  if (kind === "arcade") {
    part(0, 1.38, 0, .68, .115, .28, 0x4b4b4b, true);
    for (const x of [-.37, .37]) part(x, 1.1, 0, .23, .39, .32, 0x444444);
  }
  const cup = part(-.4, .48, .16, .21, .25, .21, 0xeeeeee);
  cup.visible = false;
  return { root, arm, feet, kind, cup };
}
