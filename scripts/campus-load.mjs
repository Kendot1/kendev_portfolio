import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { Agent, request } from 'node:http';
import { createServer } from 'node:https';
import { createConnection } from 'node:net';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

const base = 'http://127.0.0.1:3219';
const endpoint = `${base}/api/community/room`;
const restPort = 16489;
const redisPort = 16379;
const container = 'ken-campus-redis-3219';
const localToken = 'isolated-campus-preview';

async function serve() {
  if (process.env.CAMPUS_REDIS_ISOLATED !== '1') {
    const binding = execFileSync('docker', ['port', container, '6379/tcp'], {encoding: 'utf8'}).trim();
    assert.equal(binding, `127.0.0.1:${redisPort}`, 'Start the dedicated Redis container first');
  }
  const scratch = join('.next', 'campus-3219-tls');
  mkdirSync(scratch, {recursive: true});
  const dir = mkdtempSync(join(scratch, 'tls-'));
  const cert = join(dir, 'cert.pem');
  const key = join(dir, 'key.pem');
  execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '2', '-subj', '/CN=127.0.0.1', '-addext', 'subjectAltName=IP:127.0.0.1', '-keyout', key, '-out', cert], {stdio: 'ignore'});
  const wire = createConnection({host: '127.0.0.1', port: redisPort});
  let buffer = Buffer.alloc(0);
  const pending = [];
  wire.on('data', chunk => {
    buffer = Buffer.concat([buffer, chunk]);
    while (pending.length) {
      const reply = parseReply(buffer);
      if (!reply) break;
      buffer = buffer.subarray(reply.end);
      pending.shift()(reply.value);
    }
  });
  wire.on('error', error => { console.error(error); });
  wire.on('close', () => {
    for (const resolve of pending.splice(0)) resolve(new Error('Isolated Redis disconnected'));
  });
  function command(args) {
    assert.ok(Array.isArray(args) && args.length && args.every(arg => typeof arg === 'string' || typeof arg === 'number'));
    if (wire.destroyed) return Promise.resolve(new Error('Isolated Redis disconnected'));
    const parts = args.map(arg => `$${Buffer.byteLength(String(arg))}\r\n${arg}\r\n`);
    return new Promise(resolve => {
      pending.push(resolve);
      wire.write(`*${parts.length}\r\n${parts.join('')}`);
    });
  }
  const envelope = result => result instanceof Error ? {error: result.message} : {result};
  const server = createServer({cert: readFileSync(cert), key: readFileSync(key)}, async (req, res) => {
    if (req.method !== 'POST' || req.headers.authorization !== `Bearer ${localToken}`) {
      res.writeHead(403).end();
      return;
    }
    try {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const args = JSON.parse(Buffer.concat(chunks));
      const result = req.url === '/pipeline'
        ? (await Promise.all(args.map(command))).map(envelope)
        : envelope(await command(args));
      res.writeHead(200, {'Content-Type': 'application/json'}).end(JSON.stringify(result));
    } catch {
      res.writeHead(400).end();
    }
  });
  await new Promise((resolve, reject) => server.once('error', reject).listen(restPort, '127.0.0.1', resolve));
  const production = process.argv.includes('--production');
  const next = spawn(process.execPath, ['node_modules/next/dist/bin/next', production ? 'start' : 'dev', '--hostname', '127.0.0.1', '--port', '3219'], {
    stdio: 'inherit',
    env: {...process.env, PORTFOLIO_DIST_DIR: production ? (process.env.PORTFOLIO_DIST_DIR || '.next') : '.next/campus-3219', UPSTASH_REDIS_REST_URL: `https://127.0.0.1:${restPort}`, UPSTASH_REDIS_REST_TOKEN: localToken, NODE_EXTRA_CA_CERTS: cert, NEXT_TELEMETRY_DISABLED: '1'},
  });
  next.on('exit', code => {
    server.closeAllConnections();
    server.close();
    wire.destroy();
    rmSync(dir, {recursive: true, force: true});
    process.exitCode = code ?? 0;
  });
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => next.kill());
}

function parseReply(buffer, at = 0) {
  const eol = buffer.indexOf('\r\n', at);
  if (eol < 0) return;
  const data = buffer.toString('utf8', at + 1, eol);
  const start = eol + 2;
  switch (buffer[at]) {
    case 43: return {value: data, end: start};
    case 45: return {value: new Error(data), end: start};
    case 58: return {value: Number(data), end: start};
    case 36: {
      const length = Number(data);
      if (length === -1) return {value: null, end: start};
      const end = start + length + 2;
      if (end <= buffer.length) return {value: buffer.toString('utf8', start, end - 2), end};
      break;
    }
    case 42: {
      const values = [];
      let end = start;
      for (let i = 0; i < Number(data); i++) {
        const item = parseReply(buffer, end);
        if (!item) return;
        values.push(item.value);
        end = item.end;
      }
      return {value: values, end};
    }
    default: throw new Error('Unexpected Redis response');
  }
}

const transport = new Agent({ keepAlive: true, maxSockets: 100, maxFreeSockets: 100 });
async function room(body) {
  return new Promise((resolve, reject) => {
    const req = request(endpoint, { agent: transport, signal: AbortSignal.timeout(6500), ...(body && {
      method: 'POST', headers: {'Content-Type': 'application/json'},
    }) }, async res => {
      try {
        assert.equal(res.statusCode, 200);
        const chunks = [];
        for await (const chunk of res) chunks.push(chunk);
        resolve(JSON.parse(Buffer.concat(chunks)));
      } catch (error) { res.resume(); reject(error); }
    });
    req.once('error', reject);
    req.end(body ? JSON.stringify(body) : undefined);
  });
}

function point(x, z) { return {x: 32 * x + 380, y: 27 * z + 240}; }
function player(id, x, z) {
  return {id, action: 'sync', nickname: 'Test Visitor', outfitId: 'explorer', ...point(x, z), facing: 'up', isWalking: false, isWaving: false};
}

async function smoke() {
  assert.deepEqual(await room(), {count: 0});
  const a = player(randomUUID(), 0, -7.5);
  const b = player(randomUUID(), 0.2, -7.5);
  const c = player(randomUUID(), -15, 0);
  try {
    assert.deepEqual(await room(a), {count: 1, zoneCount: 1, zone: 'auditorium', players: []});
    await room(b);
    await room(c);
    const first = await room(a);
    assert.equal(first.count, 3);
    assert.equal(first.zoneCount, 2);
    assert.deepEqual(first.players.map(p => p.id), [b.id]);
    for (const key of ['id', 'nickname', 'outfitId', 'x', 'y', 'facing', 'isWalking', 'isWaving', 'joinedAt', 'updatedAt']) assert.ok(key in first.players[0]);
    for (const action of ['sync', 'poll']) {
      await room({...b, action});
      assert.equal((await room(a)).players[0].updatedAt, first.players[0].updatedAt, 'Unchanged state does not rewrite immediately');
    }
    const moved = await room({...b, ...point(0, -4.8)});
    assert.equal(moved.zone, 'atrium');
    assert.equal(moved.zoneCount, 1);
    const observed = await room(a);
    assert.equal(observed.zoneCount, 1);
    const peer = observed.players.find(p => p.id === b.id);
    assert.equal(peer.y, point(0, -4.8).y, 'Nearby peers can see each other through zone boundaries');
    assert.equal(peer.joinedAt, first.players[0].joinedAt);
  } finally {
    await Promise.all([a, b, c].map(({id}) => room({id, action: 'leave'})));
  }
  assert.deepEqual(await room(), {count: 0});
  console.log('Room smoke passed');
}

async function load() {
  assert.deepEqual(await room(), {count:0}, 'Use only the isolated fixture');
  const visitors = Array.from({length:500}, (_,i)=>player(randomUUID(), (i%5)*6-12, Math.floor(i%25/5)*6-12));
  for (let i=0;i<visitors.length;i+=40) await Promise.all(visitors.slice(i,i+40).map(visit=>room(visit)));
  assert.equal((await room()).count,500);
  const started = performance.now();
  const durationMs = 20000;
  const results = [];
  let failures = 0, peak = 0;
  const errorTypes = new Map();
  try {
    await Promise.all(visitors.map(async (visit,i)=>{
      await sleep(i%650);
      while (performance.now()-started<durationMs) {
        const sent = performance.now();
        try {
          const state = await room({...visit, x:visit.x+Math.sin(sent/1000+i)*8, isWalking:true});
          assert.ok(state.players.length<=24);
          peak=Math.max(peak,state.count);
          results.push(performance.now()-sent);
        } catch (error) {
          failures++;
          const name = error.name + ": " + (error.cause?.code ?? error.message.slice(0,80));
          errorTypes.set(name,(errorTypes.get(name) ?? 0)+1);
        }
        await sleep(650);
      }
    }));
  } finally {
    for (let i=0;i<visitors.length;i+=40) await Promise.all(visitors.slice(i,i+40).map(({id})=>room({id,action:'leave'})));
  }
  results.sort((a,b)=>a-b);
  const percentile = p=>Math.round(results[Math.max(0,Math.ceil(results.length*p)-1)]);
  console.log(JSON.stringify({visitors:visitors.length, durationMs, peak, requests:results.length+failures, failures, errorTypes:Object.fromEntries(errorTypes), p50Ms:percentile(.5), p95Ms:percentile(.95), p99Ms:percentile(.99)}));
  assert.equal(peak,500);
  assert.equal(failures,0);
}

const mode = process.argv[2];
if (mode === '--serve') await serve();
else if (mode === '--smoke') await smoke();
else if (mode === '--load') await load();
else throw new Error('Use --serve, --smoke or --load');
