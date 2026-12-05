type Snapshot = { x: number; y: number; updatedAt: number };

export function visibleSpeed(from: {x: number; y: number}, to: {x: number; y: number}, dt: number) {
  return dt > 0 ? Math.hypot(to.x - from.x, to.y - from.y) / dt : 0;
}

export class RemoteMovement {
  private snapshots: Snapshot[] = [];
  private offset = 0;

  private delay: number;

  constructor(delay = 650) { this.delay = delay; }

  push(snapshot: Snapshot, receivedAt: number) {
    const latest = this.snapshots[this.snapshots.length - 1];
    if (latest && snapshot.updatedAt <= latest.updatedAt) return;
    if (!latest) this.offset = receivedAt - snapshot.updatedAt;
    this.snapshots.push(snapshot);
    if (this.snapshots.length > 32) this.snapshots.shift();
  }

  sample(now: number) {
    const time = now - this.offset - this.delay;
    while (this.snapshots.length > 2 && this.snapshots[1].updatedAt <= time) this.snapshots.shift();
    const first = this.snapshots[0];
    if (!first) return null;
    const second = this.snapshots[1];
    if (!second || time <= first.updatedAt) return { x: first.x, y: first.y };
    const t = Math.min(1, (time - first.updatedAt) / (second.updatedAt - first.updatedAt));
    return { x: first.x + (second.x - first.x) * t, y: first.y + (second.y - first.y) * t };
  }
}
