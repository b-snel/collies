// Headless checks for the rope MARKS (ROPES): `node tools/rope-mark-test.mjs [none|hank|busy|llama|wild|vag|cue|guest]`.
//   none   no rope in its mouth: no marks (Hank by it, a friend's dog by it); a rope far from anything: none
//   hank   a rope near Hank: his mark; out of reach: not locked, and he doesn't take it; in reach: locked, he comes for it (ropeTakes
//          and the game agree); his tug on: gone
//   busy   Hank asleep, at a patient, at a dog down, just played: no mark
//   llama  a grown wild llama: its mark, locked in catchR, roped the step after; wary, tame, a cria: none
//   wild   a wild ram: the same; the castaway: none
//   vag    the vagabond (T.vag.on): his mark, locked in reach, he comes for it
//   cue    a cued rope (R.cue) nobody has: ✊ me for a dog with its mouth free within T.rope.mark.far; further, or the mouth full: none;
//          bitten: gone; R.cue off: gone
//   guest  a guest's ropeTakes from what's sent (rok, rw) agrees with the host's
import { open } from './harness.mjs';
const only = process.argv[2];
let h = await open(), fails = 0;
const errors = [];
const ok = (name, cond, info) => { console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${cond ? '' : '  ' + JSON.stringify(info)}`); if (!cond) fails++; };
const want = k => !only || only === k;
// a fresh page: a dog with ROPES[0] in its jaws on open ground (H.hold), the flock and Hank out of the way; H.marks: what's marked
const setup = async (o = {}) => { errors.push(...h.errors); await h.close(); h = await open(); return h.page.evaluate(o => {
  const { G, T, ROPES, HANK, step, startGame, groundY, pathPoint } = GAME;
  if (o.vag) T.vag.on = true;
  startGame({ kind: 'bot', index: 0 }); G.clock.hour = 10; G.players[0].bot = {};
  const H = window.H = {};
  H.run = (sec, fn) => { for (let t = 0; t < sec - 1e-9; t += 0.025) { if (fn && fn(t)) return t; step(0.025); } return sec; };
  H.place = (e, x, z, yaw) => { e.x = x; e.z = z; e.vx = e.vz = 0; e.y = groundY(x, z); if (yaw !== undefined) e.yaw = yaw; };
  H.p = pathPoint(170, 0);
  H.far = () => { G.sheep.forEach((s, i) => { H.place(s, H.p.x + 70 + (i % 6) * 2, H.p.z + 70 + Math.floor(i / 6) * 2); s.pen = null; }); H.place(HANK, H.p.x - 60, H.p.z + 40); HANK.goal = null; };
  H.line = (R, x0, z0) => { for (let k = 0; k < R.n; k++) { const x = x0 + k * T.rope.seg, z = z0; R.x[k] = R.px[k] = x; R.z[k] = R.pz[k] = z; R.y[k] = R.py[k] = groundY(x, z) + T.rope.r; R.gy[k] = groundY(x, z); } GAME.ropeSim(R, 0.025); };
  // ROPES[0] laid out along +x from p - 6, the dog biting it near its start, facing +x
  H.hold = () => { const R = ROPES[0], d = G.dogs[0]; H.far(); H.line(R, H.p.x - 6, H.p.z); H.place(d, R.x[4] - 1.05, R.z[4], Math.PI / 2); d.player.bot = { grab: true }; step(0.025); step(0.025); R.tugCd = 0; return { R, d }; };
  H.marks = () => GAME.ropeMarks().map(m => ({ kind: m.kind, locked: m.locked, dist: +m.dist.toFixed(1), dog: G.dogs.indexOf(m.d), e: m.e }));
  H.of = kind => H.marks().filter(m => m.kind === kind).map(m => ({ kind: m.kind, locked: m.locked, dist: m.dist }));
  H.ahead = (d, m) => ({ x: d.x + Math.sin(d.yaw) * m, z: d.z + Math.cos(d.yaw) * m });
  return true;
}, o); };

if (want('none')) {
  await setup();
  const r = await h.page.evaluate(() => {
    const { G, HANK, ROPES, joinPlayer } = GAME, d = G.dogs[0], out = {};
    H.far(); joinPlayer({ kind: 'bot', index: 1 }); const b = G.dogs[1]; b.player.bot = {};
    H.place(d, H.p.x, H.p.z, 0); H.place(HANK, H.p.x + 2, H.p.z); H.place(b, H.p.x - 2, H.p.z); HANK.goal = null; HANK.ropeAgain = 0;
    out.empty = H.marks().length;
    const { R } = H.hold(); out.held = d.holding === R;
    H.place(b, d.x + 4, d.z + 1); out.far = H.marks().map(m => m.kind);   // (Hank 60 m off; a friend's dog by it)
    return out;
  });
  ok('no rope in its mouth: no marks (Hank and a friend right by)', r.empty === 0, r);
  ok(`a rope far from anything: no marks, not on a dog either (${r.far})`, r.held && r.far.length === 0, r);
}

if (want('hank')) {
  await setup();
  const r = await h.page.evaluate(() => {
    const { G, T, HANK } = GAME, out = {}, { R, d } = H.hold(), a = H.ahead(d, 9);
    H.place(HANK, a.x, a.z + 1); HANK.goal = null; HANK.ropeAgain = 0; out.held = d.holding === R;
    out.far = H.of('hank'); d.player.bot = { grab: true };
    H.run(0.5); out.farTaken = !!HANK.ropeWant || HANK.rope === R;
    const b = H.ahead(d, 2); H.place(HANK, b.x, b.z + 0.5); HANK.goal = null; out.near = H.of('hank');
    out.k = GAME.ropeTakes(HANK, R, d); GAME.step(0.025); out.want = HANK.ropeWant === R; out.after = H.of('hank');
    H.run(10, () => !!R.tug); out.tug = !!R.tug && HANK.rope === R; out.inTug = H.marks().length;
    return out;
  });
  ok(`a rope near Hank: his mark, not locked (${JSON.stringify(r.far)})`, r.held && r.far.length === 1 && !r.far[0].locked, r);
  ok('out of reach: he doesn\'t take it', !r.farTaken, r);
  ok(`in reach (${r.near[0] && r.near[0].dist} m): locked; the step after he comes for it, still locked`, r.near.length === 1 && r.near[0].locked && r.k === 2 && r.want && r.after.length === 1 && r.after[0].locked, r);
  ok('his tug on: no marks', r.tug && r.inTug === 0, r);
}

if (want('busy')) {
  await setup();
  const r = await h.page.evaluate(() => {
    const { G, HANK } = GAME, out = {}, { R, d } = H.hold(), b = H.ahead(d, 2.2);
    const at = () => { H.place(HANK, b.x, b.z); HANK.goal = null; HANK.ropeAgain = 0; };
    at(); out.free = H.of('hank').map(m => m.locked);
    at(); HANK.asleep = true; out.asleep = H.of('hank').length; HANK.asleep = false;
    at(); HANK.tending = true; out.tending = H.of('hank').length; HANK.tending = false;
    at(); HANK.rescue = { d: G.dogs[0] }; out.rescue = H.of('hank').length; HANK.rescue = null;
    at(); HANK.ropeAgain = G.time + 5; out.again = H.of('hank').length;
    at(); out.back = H.of('hank').length;
    return out;
  });
  ok('Hank free by it: locked', r.free.length === 1 && r.free[0], r);
  ok('asleep, at a patient, at a dog down, just played: no mark', r.asleep === 0 && r.tending === 0 && r.rescue === 0 && r.again === 0, r);
  ok('free again: back', r.back === 1, r);
}

if (want('llama')) {
  await setup();
  const r = await h.page.evaluate(() => {
    const { G, T, LLAMAS, makeLlama, llamaRemove, step } = GAME, out = {};
    T.llama.on = true; for (const L of [...LLAMAS]) llamaRemove(L);
    const { R, d } = H.hold(), a = H.ahead(d, 9);
    const L = makeLlama({ x: a.x, z: a.z, sex: 'f', age: 5, yaw: Math.PI / 2 }); L.herd = { id: 98, x: L.x + 2, z: L.z, s: 170 }; L.cdH = 99;
    out.far = H.of('llama');
    L.waryH = 2; out.wary = H.of('llama').length; L.waryH = 0;
    L.tame = 2; out.tame = H.of('llama').length; L.tame = 0;
    const c = makeLlama({ x: a.x, z: a.z + 3, sex: 'm', age: 0.5, yaw: 0 }); out.cria = H.marks().filter(m => m.e === c).length; llamaRemove(c);
    d.player.bot = { grab: true }; step(0.025); out.farRoped = R.llama === L;
    const b = H.ahead(d, 2); H.place(L, b.x, b.z, Math.PI / 2); out.near = H.of('llama');
    step(0.025); out.roped = R.llama === L; out.after = H.marks().length;
    return out;
  });
  ok(`a grown wild llama: its mark, not locked (${JSON.stringify(r.far)})`, r.far.length === 1 && !r.far[0].locked && !r.farRoped, r);
  ok('wary, tame, a cria: none', r.wary === 0 && r.tame === 0 && r.cria === 0, r);
  ok(`in catchR (${r.near[0] && r.near[0].dist} m): locked; roped the step after, the mark gone`, r.near.length === 1 && r.near[0].locked && r.roped && r.after === 0, r);
}

if (want('wild')) {
  await setup();
  const r = await h.page.evaluate(() => {
    const { G, T, WILDS, makeWild, wildRemove, step } = GAME, out = {};
    T.wild.on = true; for (const W of [...WILDS]) wildRemove(W);
    const { R, d } = H.hold(), a = H.ahead(d, 9);
    const W = makeWild({ x: a.x, z: a.z, yaw: Math.PI / 2 });
    out.far = H.of('wild');
    W.waryH = 2; out.wary = H.of('wild').length; W.waryH = 0;
    const C = makeWild({ kind: 'isle', isle: 1, x: a.x, z: a.z + 3 }); C.off = false; out.cast = H.marks().filter(m => m.e === C).length; wildRemove(C);
    d.player.bot = { grab: true }; step(0.025); out.farRoped = R.wild === W;
    const b = H.ahead(d, 2); H.place(W, b.x, b.z, Math.PI / 2); out.near = H.of('wild');
    step(0.025); out.roped = R.wild === W; out.after = H.marks().length;
    return out;
  });
  ok(`a wild ram: his mark, not locked (${JSON.stringify(r.far)})`, r.far.length === 1 && !r.far[0].locked && !r.farRoped, r);
  ok('wary, the castaway: none', r.wary === 0 && r.cast === 0, r);
  ok(`in catchR (${r.near[0] && r.near[0].dist} m): locked; roped the step after, the mark gone`, r.near.length === 1 && r.near[0].locked && r.roped && r.after === 0, r);
}

if (want('vag')) {
  await setup({ vag: true });
  const r = await h.page.evaluate(() => {
    const { G, VAG, vagAt, step } = GAME, out = {}, { R, d } = H.hold(), a = H.ahead(d, 9);
    vagAt(a.x, a.z + 1); VAG.st = 'pitch'; VAG.ropeAgain = 0; out.far = H.of('vag');
    d.player.bot = { grab: true }; step(0.025); out.farWant = VAG.ropeWant === R;
    const b = H.ahead(d, 2); vagAt(b.x, b.z + 0.5); VAG.st = 'pitch'; out.near = H.of('vag');
    step(0.025); out.want = VAG.ropeWant === R; out.after = H.of('vag');
    return out;
  });
  ok(`the vagabond: his mark, not locked (${JSON.stringify(r.far)}); he doesn't come`, r.far.length === 1 && !r.far[0].locked && !r.farWant, r);
  ok('in reach: locked; he comes for it, still locked', r.near.length === 1 && r.near[0].locked && r.want && r.after.length === 1 && r.after[0].locked, r);
}

if (want('cue')) {
  await setup();
  const r = await h.page.evaluate(() => {
    const { G, T, ROPES, joinPlayer, step } = GAME, out = {}, R = ROPES[0], d = G.dogs[0];
    H.far(); H.line(R, H.p.x - 6, H.p.z); H.place(d, H.p.x - 20, H.p.z, Math.PI / 2);
    out.none = H.of('cue').length;
    R.cue = true; out.on = H.of('cue');
    H.place(d, H.p.x - 6 - T.rope.mark.far - 10, H.p.z); out.far = H.of('cue').length;
    joinPlayer({ kind: 'bot', index: 1 }); const b = G.dogs[1]; b.player.bot = {};
    H.place(b, H.p.x, H.p.z + 8); out.friend = H.marks().filter(m => m.kind === 'cue').map(m => m.dog);
    H.place(d, H.p.x - 20, H.p.z); H.place(b, H.p.x + 60, H.p.z + 60);
    d.holding = { isBone: true }; d.holdKind = 'bone'; out.full = H.of('cue').length; d.holding = null; d.holdKind = null;   // (a bone in its mouth)
    H.place(d, R.x[4] - 1.05, R.z[4], Math.PI / 2); d.player.bot = { grab: true }; step(0.025); step(0.025);
    out.bit = d.holding === R; out.held = H.of('cue').length;
    d.player.bot = {}; step(0.025); step(0.025); out.dropped = d.holding !== R; out.back = H.of('cue').length;
    R.cue = false; out.off = H.of('cue').length;
    return out;
  });
  ok('no cue: no ✊ me', r.none === 0, r);
  ok(`R.cue: ✊ me (${JSON.stringify(r.on)}); past far: none`, r.on.length === 1 && r.on[0].dist < 40 && r.far === 0, r);
  ok(`a friend near it: for it (dog ${r.friend})`, r.friend.length === 1 && r.friend[0] === 1, r);
  ok('mouth full: none', r.full === 0, r);
  ok('bitten: gone; let go: back; R.cue off: gone', r.bit && r.held === 0 && r.dropped && r.back === 1 && r.off === 0, r);
}

if (want('guest')) {
  await setup();
  const r = await h.page.evaluate(() => {
    const { G, HANK, WILDS, makeWild, ropeTakes, T } = GAME, NT = window.NET.api.types, out = [];
    const send = (ty, o) => { for (const n of ['rok', 'rw']) { const F = NT[ty].F.find(f => f.name === n); if (F) o[n] = F.dec(F.enc(F.get(o))); } };   // as a guest gets it
    const { R, d } = H.hold(); T.wild.on = true; const W = makeWild({ x: d.x + 6, z: d.z, yaw: 0 });
    const both = (tag, e, ty) => { send(ty, e); const host = ropeTakes(e, R, d); window.NET.role = 'guest'; const g = ropeTakes(e, R, d); window.NET.role = null; out.push([tag, host, g]); };
    const at = m => { const a = H.ahead(d, m); H.place(HANK, a.x, a.z + 0.5); HANK.goal = null; HANK.ropeAgain = 0; };
    at(9); both('hank far', HANK, 'hank');
    at(2); both('hank near', HANK, 'hank');
    HANK.asleep = true; both('hank asleep', HANK, 'hank'); HANK.asleep = false;
    GAME.step(0.025); both('hank coming', HANK, 'hank');
    both('wild far', W, 'wild'); W.waryH = 1; both('wild wary', W, 'wild');
    return out;
  });
  ok(`a guest's ropeTakes from rok, rw agrees with the host's (${r.map(q => q[0] + ' ' + q[1]).join(', ')})`, r.every(q => q[1] === q[2]) && r.find(q => q[0] === 'hank coming')[1] === 2 && r.find(q => q[0] === 'hank asleep')[1] === 0, r);
}

errors.push(...h.errors);
ok('no page errors', !errors.length, errors.slice(0, 5));
await h.close();
console.log(fails ? `${fails} FAILED` : 'all ok');
process.exit(fails ? 1 : 0);
