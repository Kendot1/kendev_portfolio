import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RemoteMovement, visibleSpeed } from './remote-movement.ts';

test('interpolates timestamped positions on the receiving monotonic clock', () => {
  const movement = new RemoteMovement(100);
  movement.push({ x: 0, y: 0, updatedAt: 100000 }, 5000);
  movement.push({ x: 10, y: 20, updatedAt: 100200 }, 5200);
  assert.deepEqual(movement.sample(5200), { x: 5, y: 10 });
});

test('ignores duplicate and older updates and never extrapolates', () => {
  const movement = new RemoteMovement(100);
  movement.push({x: 0, y: 0, updatedAt: 1000}, 5000);
  movement.push({x: 10, y: 0, updatedAt: 1200}, 5200);
  movement.push({x: 99, y: 0, updatedAt: 1200}, 5250);
  movement.push({x: -99, y: 0, updatedAt: 1100}, 5250);
  assert.deepEqual(movement.sample(6000), {x: 10, y: 0});
});

test('walk state follows visible displacement rather than reported state', () => {
  assert.equal(visibleSpeed({x: 0, y: 0}, {x: 3, y: 4}, .5), 10);
  assert.equal(visibleSpeed({x: 1, y: 1}, {x: 1, y: 1}, .5), 0);
  assert.equal(visibleSpeed({x: 0, y: 0}, {x: 3, y: 4}, 0), 0);
});
