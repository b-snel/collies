// Headless checks for THE ROAD RAM (WILD RAMS): `node tools/road-ram-test.mjs [road|pass|flock|catch|save]`.
//   road   off in ?sim till GAME.devRoadRam(); then on the road halfway along leg 0, his rope coiled ~3 m in front (corral side), cue on,
//          the next rope after the legs'; Hank's word when he sees him; a new journey: there again
//   pass   a dog walking by (no bark): he stays, watches it (the wild hint); one walking right up: a step back, never far; a bark: a few steps off, back
//   flock  the flock driven along the road goes round him: all past, none stuck on him, he holds his spot
//   catch  a bot takes the rope to him: a tug; just holding: he wins, off a short way, back on the road soon (cue on again); heaving on the
//          beat: broken, led to the flock: one of them (🌿 new blood, a ram), cue off
//   save   caught: not there after a reload; not caught: there
import { open } from './harness.mjs';
const only = process.argv[2];
let h = await open(), fails = 0;
const errors = [];
const ok = (name, cond, info) => { console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${cond ? '' : '  ' + JSON.stringify(info)}`); if (!cond) fails++; };
const want = k => !only || only === k;
const helpers = () => {
  const { G, T, step, groundY, CAM_R, CAM_F, pathPoint, HANK } = GAME;
  const H = window.H = {};
  H.inp = (dx, dz, x = {}) => { const l = Math.hypot(dx, dz) || 1; return { mx: (dx * CAM_R.x + dz * CAM_R.z) / l, my: -(dx * CAM_F.x + dz * CAM_F.z) / l, ...x }; };
  H.run = (sec, fn) => { for (let t = 0; t < sec - 1e-9; t += 0.025) { if (fn && fn(t)) return t; step(0.025); } return sec; };
  H.place = (e, x, z, yaw) => { e.x = x; e.z = z; e.vx = e.vz = 0; e.y = groundY(x, z); if (yaw !== undefined) e.yaw = yaw; };
  H.r = v => +(+v).toFixed(2);
  H.flock = (x, z) => G.sheep.forEach((o, i) => { if (o.dead) return; const a = i * 2.4, r = 1.2 + 0.5 * Math.sqrt(i); H.place(o, x + Math.cos(a) * r, z + Math.sin(a) * r); o.pen = null; o.hunger = 0.2; });
  H.away = s => { const p = pathPoint(s, 0); H.flock(p.x, p.z); H.place(HANK, p.x + 6, p.z + 6); };
  H.onBeat = (d, R) => { const U = R.tug, bi = U ? Math.floor((G.time - U.t0) / T.rope.tug.beat.T + 1e-6) : -1, on = !!U && bi >= 0 && bi !== d._bi; d._bi = bi; return on; };
  H.home = W => Math.hypot(W.x - GAME.ROAD.x, W.z - GAME.ROAD.z);
  return true;
};
const setup = async () => { errors.push(...h.errors); await h.close(); h = await open(); return h.page.evaluate(() => {
  const { G, startGame } = GAME;
  try { localStorage.clear(); } catch (e) {}
  startGame({ kind: 'bot', index: 0 }); G.players[0].bot = {}; G.clock.hour = 10;
  for (const c of G.coyotes) c.gone = true;
  return true;
}).then(() => h.page.evaluate(helpers)); };

if (want('road')) {
  await setup();
  const r = await h.page.evaluate(() => {
    const { G, T, WILDS, ROPES, ROAD, CAMPS, sAt, trailInfo, devRoadRam, resetGame } = GAME, out = {};
    out.off = !WILDS.length && !ROAD.R && !T.wild.road.on;
    const n0 = ROPES.length, W = devRoadRam(), R = ROAD.R;
    out.at = { s: H.r(sAt(W.x, W.z)), lat: H.r(trailInfo(W.x, W.z).lat), state: W.state, mid: sAt(W.x, W.z) > CAMPS[0].s + 60 && sAt(W.x, W.z) < CAMPS[1].s - 60 };
    out.rope = { i: R.i, n0, d: H.r(Math.hypot(R.cx - W.x, R.cz - W.z)), ahead: H.r(sAt(W.x, W.z) - sAt(R.cx, R.cz)), lat: H.r(trailInfo(R.cx, R.cz).lat), cue: R.cue };
    out.facing = H.r(Math.cos(W.yaw - Math.atan2(R.cx - W.x, R.cz - W.z)));
    H.run(5); out.stays = { d: H.r(H.home(W)), state: W.state };
    const hp = GAME.pathPoint(ROAD.s - 18, 3); H.place(GAME.HANK, hp.x, hp.z); const said0 = !!GAME.WILD.said.road; H.run(1.5); out.hank = !said0 && GAME.WILD.said.road;
    W.x += 5; resetGame(); G.players[0].bot = {}; const W2 = ROAD.W;
    out.again = !!W2 && W2 !== W && WILDS.filter(o => o.road).length === 1 && H.home(W2) < 0.01 && ROAD.R === R && R.cue && ROPES.length === n0 + 1;
    return out;
  });
  ok('off in ?sim (no ram, no rope) till devRoadRam', r.off, r);
  ok(`on the road (${r.at.s} m, ${r.at.lat} m off its middle), halfway along leg 0, grazing`, r.at.mid && Math.abs(r.at.lat) < 1 && r.at.state === 'graze', r.at);
  ok(`his rope ${r.rope.d} m in front (${r.rope.ahead} m corral side), on the road, cue on; ROPES' next (${r.rope.i})`, r.rope.d > 2 && r.rope.d < 4 && r.rope.ahead > 2 && Math.abs(r.rope.lat) < 1.5 && r.rope.cue && r.rope.i === r.rope.n0, r.rope);
  ok(`facing it, the corral way (${r.facing}); stays (${r.stays.d} m)`, r.facing > 0.9 && r.stays.d < 0.5 && r.stays.state === 'graze', r);
  ok('Hank sees him: a word, once', r.hank, r);
  ok('a new journey: there again, his rope coiled in front', r.again, r);
}

if (want('pass')) {
  await setup();
  const r = await h.page.evaluate(() => {
    const { G, T, ROAD, pathPoint, sAt, devRoadRam } = GAME, out = {}, d = G.dogs[0], P = G.players[0];
    H.away(110); const W = devRoadRam();
    // walking by along the road, 2.5 m to his side, no bark
    const a = pathPoint(ROAD.s - 16, 2.5), b = pathPoint(ROAD.s + 16, 2.5); H.place(d, a.x, a.z);
    let fled = false, far = 0, look = 0;
    H.run(12, () => { P.bot = H.inp(b.x - d.x, b.z - d.z); fled = fled || W.state === 'flee'; far = Math.max(far, H.home(W)); look = Math.max(look, Math.abs(W.hdY) + Math.max(0, W.hdP)); return Math.hypot(b.x - d.x, b.z - d.z) < 1; });
    P.bot = {}; H.run(1);
    out.by = { fled, far: H.r(far), look: H.r(look), state: W.state, hint: !!G.hints.wild };
    // walking straight at him (no rope): a step back, never far, back once it's gone
    H.place(d, a.x, a.z); let far2 = 0, fled2 = false;
    H.run(6, t => { P.bot = H.inp(W.x - d.x, W.z - d.z); fled2 = fled2 || W.state === 'flee'; far2 = Math.max(far2, H.home(W)); });
    const near = H.r(Math.hypot(W.x - d.x, W.z - d.z)); H.place(d, a.x, a.z); P.bot = {}; H.run(8);
    out.at = { fled: fled2, far: H.r(far2), near, back: H.r(H.home(W)) };
    // a bark from 5 m: a few steps off, then back on his spot
    const c = pathPoint(ROAD.s - 5, 0); H.place(d, c.x, c.z, Math.atan2(W.x - c.x, W.z - c.z)); H.run(0.5);
    P.bot = { bark: true }; GAME.step(0.025); P.bot = {}; let far3 = 0, fled3 = false;
    const t = H.run(15, t => { fled3 = fled3 || W.state === 'flee'; far3 = Math.max(far3, H.home(W)); return t > 2 && W.state === 'graze' && H.home(W) < T.wild.road.home; });
    out.bark = { fled: fled3, far: H.r(far3), back: H.r(t), state: W.state };
    return out;
  });
  ok(`a dog walking by: he stays (${r.by.far} m off his spot), watches it; the wild hint`, !r.by.fled && r.by.far < 1 && r.by.look > 0.2 && r.by.state === 'graze' && r.by.hint, r.by);
  ok(`one walking right up (${r.at.near} m): a step back (${r.at.far} m), back on his spot (${r.at.back} m)`, !r.at.fled && r.at.far < 3 && r.at.back < 0.8, r.at);
  ok(`a bark: off (${r.bark.far} m), back on the road in ${r.bark.back} s`, r.bark.fled && r.bark.far > 1.5 && r.bark.far < 9 && r.bark.back < 15, r.bark);
}

if (want('flock')) {
  await setup();
  const r = await h.page.evaluate(() => {
    const { G, ROAD, pathPoint, sAt, devRoadRam, living } = GAME, out = {}, d = G.dogs[0], P = G.players[0];
    const W = devRoadRam(); H.away(ROAD.s - 22);
    const sp = pathPoint(ROAD.s - 34, 0); H.place(d, sp.x, sp.z); G.players[0].bot = {}; H.run(1);
    const L = living(), cen = () => { let x = 0, z = 0; for (const s of L) { x += s.x; z += s.z; } return { x: x / L.length, z: z / L.length }; };
    let minD = 9, far = 0;
    const t = H.run(90, () => {
      const c = cen(), s = sAt(c.x, c.z), f = pathPoint(s + 6, 0), bk = pathPoint(s - 9, 0);   // walk 9 m behind the flock, along the road
      P.bot = Math.hypot(bk.x - d.x, bk.z - d.z) > 1 ? H.inp(bk.x - d.x, bk.z - d.z) : {};
      for (const o of L) minD = Math.min(minD, Math.hypot(o.x - W.x, o.z - W.z) - (o.r || 0.56) - W.r);
      far = Math.max(far, H.home(W));
      return L.every(o => sAt(o.x, o.z) > ROAD.s + 4);
    });
    P.bot = {};
    out.secs = H.r(t); out.past = L.filter(o => sAt(o.x, o.z) > ROAD.s + 4).length; out.n = L.length; out.minD = H.r(minD); out.far = H.r(far);
    out.stuck = L.filter(o => Math.hypot(o.x - W.x, o.z - W.z) < 2.5).length;
    return out;
  });
  ok(`the flock goes round him: ${r.past}/${r.n} past in ${r.secs} s, none stuck on him (closest ${r.minD} m apart)`, r.past === r.n && r.stuck === 0 && r.minD > -0.15, r);
  ok(`he holds his spot (${r.far} m)`, r.far < 3, r);
}

if (want('catch')) {
  await setup();
  const r = await h.page.evaluate(() => {
    const { G, T, ROAD, WILDS, pathPoint, devRoadRam, kinRec, living } = GAME, out = {}, d = G.dogs[0], P = G.players[0];
    H.away(ROAD.s - 40); const W = devRoadRam(), R = ROAD.R;
    const st = pathPoint(ROAD.s - 12, 0); H.place(d, st.x, st.z);
    // to the rope, bite it, take it to him
    const fetch = sec => H.run(sec, () => {
      if (R.tug) return true;
      if (d.holding !== R) { let bi = 0, bd = 1e9; for (let k = 0; k < R.n; k++) { const q = Math.hypot(R.x[k] - d.x, R.z[k] - d.z); if (q < bd) { bd = q; bi = k; } } P.bot = bd < 1.3 ? { grab: true } : H.inp(R.x[bi] - d.x, R.z[bi] - d.z); }
      else P.bot = H.inp(W.x - d.x, W.z - d.z, { grab: true });
    });
    out.t1 = H.r(fetch(25)); out.tug = !!R.tug && R.wild === W && W.state === 'tug';
    // just holding: he wins, off a short way, back soon
    P.bot = { grab: true }; let far = 0;
    out.t2 = H.r(H.run(30, () => !R.tug)); out.lost = { state: W.state, wary: W.waryH > 0, off: !W.rope && !R.wild };
    P.bot = {}; H.run(0.2); const bk = pathPoint(ROAD.s - 10, 0); H.run(3, () => { P.bot = H.inp(bk.x - d.x, bk.z - d.z); return Math.hypot(bk.x - d.x, bk.z - d.z) < 1; }); P.bot = {};
    const back = H.run(30, () => { far = Math.max(far, H.home(W)); return W.state === 'graze' && H.home(W) < 1 && W.waryH <= 0; });
    out.back = { secs: H.r(back), far: H.r(far), state: W.state, cue: R.cue, waryH: H.r(W.waryH) };
    // again, heaving on the beat: broken, led
    out.t3 = H.r(fetch(30));
    const end = H.run(40, () => { if (!R.tug) return true; const U = R.tug, sd = d.tugSide || -1; d.stamina = Math.max(d.stamina, 0.5); P.bot = H.inp(sd * U.ux, sd * U.uz, { grab: true, pounce: H.onBeat(d, R) }); });
    P.bot = { grab: true }; H.run(0.2); out.win = { secs: H.r(end), state: W.state, held: d.holding === R && R.wild === W };
    if (W.state !== 'led') return out;
    const name = W.name, n0 = living().length;
    const t = H.run(60, () => { const L = living(), c = L.reduce((a, o) => ({ x: a.x + o.x / L.length, z: a.z + o.z / L.length }), { x: 0, z: 0 }); P.bot = H.inp(c.x - d.x, c.z - d.z, { grab: true }); return !WILDS.includes(W); });
    P.bot = {}; H.run(0.1);
    const s = living().find(o => o.name === name);
    out.join = { secs: H.r(t), n: living().length - n0, ram: s && s.ram, src: s && kinRec(s.lid).s, cue: R.cue, road: !!ROAD.W, state: W.state };
    return out;
  });
  ok(`the rope taken to him (${r.t1} s): a tug`, r.tug, r);
  ok(`just holding: he wins (${r.t2} s), off (${r.lost && r.lost.state}), back on the road in ${r.back && r.back.secs} s (${r.back && r.back.far} m off at most), cue on`,
    r.lost && r.lost.state === 'flee' && r.lost.off && r.back.state === 'graze' && r.back.secs < 25 && r.back.far < 25 && r.back.cue, r);
  ok(`heaving on the beat: broken (${r.win && r.win.secs} s), led`, r.win && r.win.state === 'led' && r.win.held, r);
  ok(`led to the flock (${r.join && r.join.secs} s): one of them, a ram, new blood (${r.join && r.join.src}); cue off`, r.join && r.join.n === 1 && r.join.ram && r.join.src === 'wild' && !r.join.cue && !r.join.road, r);
}

if (want('save')) {
  await setup();
  const reload = async () => {
    await h.page.reload(); await h.page.waitForFunction(() => window.GAME, null, { timeout: 60000 });
    await h.page.evaluate(helpers);
    return h.page.evaluate(() => { const { JOURNEY, T, G } = GAME; JOURNEY.off = false; JOURNEY.saved = GAME.journeyRead(); T.wild.road.on = true; GAME.startGame({ kind: 'bot', index: 0 }); G.players[0].bot = {}; return { resumed: JOURNEY.resumed, road: GAME.WILDS.filter(W => W.road).length, there: !!GAME.ROAD.W && H.home(GAME.ROAD.W) < 0.5 }; });
  };
  await h.page.evaluate(() => { GAME.JOURNEY.off = false; GAME.devRoadRam(); GAME.step(0.025); GAME.journeySave(); });
  const a = await reload();
  await h.page.evaluate(() => { GAME.wildJoin(GAME.ROAD.W); GAME.step(0.025); GAME.journeySave(); });
  const b = await reload();
  ok(`not caught: there after a reload (${a.road})`, a.resumed && a.road === 1 && a.there, a);
  ok(`caught: not there after a reload (${b.road})`, b.resumed && b.road === 0, b);
}

errors.push(...h.errors);
ok('no page errors', !errors.length);
if (errors.length) console.log('PAGE ERRORS', errors.slice(0, 3));
await h.close();
process.exit(fails ? 1 : 0);
