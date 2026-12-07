export const cell = { width: 192, height: 208 };

const rowSpecs = [
  ["idle", 6], ["runRight", 8], ["runLeft", 8], ["wave", 4], ["jump", 5],
  ["error", 8], ["waiting", 6], ["thinking", 6], ["review", 6], ["look1", 8], ["look2", 8],
] as const;

type Row = typeof rowSpecs[number][0];
type Frame = { x: number; y: number };
export const spriteRows = Object.fromEntries(rowSpecs.map(([name, count], row) => [
  name, Array.from({ length: count }, (_, column) => ({ x: column * cell.width, y: row * cell.height })),
])) as Record<Row, Frame[]>;

export function lookCell(direction: number): Frame {
  return direction < 8 ? spriteRows.look1[direction] : spriteRows.look2[direction - 8];
}
