import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import ts from 'typescript';
import * as world from './studio-world.ts';

const require = createRequire(import.meta.url);
const source = readFileSync(new URL('./studio-set.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const loaded = { exports: {} as typeof import('./studio-set') };
new Function('require', 'module', 'exports', compiled)((id: string) => id === './studio-world' ? world : require(id), loaded, loaded.exports);

test('floor base and finish do not share their upper surface', () => {
  const shapes: number[][] = [];
  const shape = (...args: number[]) => { shapes.push(args); return { rotation: { set() {} } }; };
  loaded.exports.buildStudio(shape as never, shape as never, () => {}, (mesh) => mesh, () => {});
  for (let i = 0; i < Object.keys(world.CAMPUS).length * 2; i += 2) {
    const [base, finish] = shapes.slice(i, i + 2);
    assert.ok(base[1] + base[4] / 2 < finish[1] + finish[4] / 2, `floor ${i / 2} has coplanar surfaces`);
  }
});

test('doorway posts block the same space as their visible geometry', () => {
  for (const [id, door] of Object.entries(world.DOORWAYS)) {
    const side = id === 'lab' || id === 'workspace';
    for (const offset of [-1.63, 1.63]) {
      const point = world.fromFloor(world.toX(door.x) + (side ? 0 : offset), world.toZ(door.y) + (side ? offset : 0));
      assert.equal(world.walkable(point.x, point.y), false, `${id} post ${offset} is passable`);
    }
  }
});
