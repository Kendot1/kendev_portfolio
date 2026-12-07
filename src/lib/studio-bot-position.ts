export type Point = { x: number; y: number };
export type Bounds = { left: number; top: number; right: number; bottom: number };

export function placeStudioBot(point: Point, width: number, height: number, viewport: Bounds, music?: Bounds): Point {
  const clamp = (n: number, min: number, max: number) => Math.round(Math.max(min, Math.min(n, Math.max(min, max))));
  const minX = viewport.left + 8, minY = viewport.top + 8;
  const maxX = viewport.right - width - 8, maxY = viewport.bottom - height - 8;
  const x = clamp(point.x, minX, maxX), y = clamp(point.y, minY, maxY);
  if (!music || x + width <= music.left - 8 || y + height <= music.top - 8 || x >= music.right + 8 || y >= music.bottom + 8) return { x, y };

  const options = [
    { x: Math.floor(music.left - width - 8), y },
    { x, y: Math.floor(music.top - height - 8) },
    { x: Math.ceil(music.right + 8), y },
    { x, y: Math.ceil(music.bottom + 8) },
  ].filter(p => p.x >= minX && p.x <= maxX && p.y >= minY && p.y <= maxY);
  return options.reduce<Point | undefined>((best, p) => !best || Math.hypot(p.x - x, p.y - y) < Math.hypot(best.x - x, best.y - y) ? p : best, undefined) ?? { x, y };
}
