import assert from "node:assert/strict";
import test from "node:test";
import * as world from "./studio-world.ts";
const { fromFloor, ROOM_ENTRANCES, routeTo, SPAWN, walkable } = world;

test("one contextual action is selected near a prop, never across rooms", () => {
  assert.equal(world.nearestStation(SPAWN), null);
  assert.equal(world.nearestStation(fromFloor(-2, 10.8)), "coffee");
  for (const station of Object.values(world.STATIONS)) {
    assert.equal(world.zoneAt(station.at.x, station.at.y), station.room);
    assert.deepEqual(routeTo(SPAWN, station.at).at(-1), station.at);
  }
});

test("each studio room connects to every other room around furniture", () => {
  const doors = Object.values(ROOM_ENTRANCES);
  assert.equal(doors.length, 7);
  for (const start of [SPAWN, ...doors]) for (const end of doors) {
    const path = routeTo(start, end);
    assert.deepEqual(path.at(-1), end);
    let previous = start;
    for (const point of path) {
      const steps = Math.max(1, Math.ceil(Math.hypot(point.x - previous.x, point.y - previous.y) / 2));
      for (let i = 0; i <= steps; i++) assert.ok(walkable(previous.x + (point.x - previous.x) * i / steps, previous.y + (point.y - previous.y) * i / steps));
      previous = point;
    }
  }
});

test("campus routes avoid partitions, furniture and gaps between wings", () => {
  for (const [x,z] of [[-7,-3.55], [-1.2,12.4], [0,-15.55], [-6.5,10], [19,1]]) {
    const blocked = fromFloor(x,z);
    assert.equal(walkable(blocked.x, blocked.y), false);
    assert.deepEqual(routeTo(SPAWN, blocked), []);
  }
});
