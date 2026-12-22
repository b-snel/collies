// Touch controls (TOUCH): a floating stick that rests where the thumb last was; ✊ ⚡ 💤 a tap latches, held: as before.
// Run: node tools/touch-test.mjs [slow] (a phone in landscape, real touches through Chromium; slow: a frame a 1.1 s, as a struggling phone or CI)
// Checks: the stick starts under a thumb anywhere on the left and rests there; ✊ tapped by a gate: holds it after the tap (lit),
//   drags it, ✊ again lets go; tapped with nothing in reach: off after T.touch.bite; held long: let go on lifting; mouth emptied: off;
//   ⚡ tapped: sprints till the stick's let go; 💤 tapped: lies till a fresh push; ✊ ⚡ 💤 together with the stick (two thumbs)
import { open } from './harness.mjs';
const { page, errors, close } = await open({ query: '?touch&debug', width: 844, height: 390 });
if (process.argv.includes('slow')) {
  await page.addInitScript(() => { const raf = requestAnimationFrame.bind(window); window.requestAnimationFrame = cb => setTimeout(() => raf(cb), 1100); });
  await page.reload(); await page.waitForFunction(() => window.GAME, null, { timeout: 60000 });
}
const cdp = await page.context().newCDPSession(page);
await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
let fails = 0;
const check = (ok, name, v) => { console.log(ok ? 'ok  ' : 'FAIL', name, JSON.stringify(v)); if (!ok) fails++; };

// fingers: id → [x, y]; down / move send every finger down, lift the one lifted (CDP). Stamped (s): a busy machine's slow to send, the stamps aren't
const F = new Map(), pts = l => l.map(([id, [x, y]]) => ({ x, y, id })), now = () => Date.now() / 1000;
const touch = (type, l, ts = now()) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts(l), timestamp: ts });
const down = (id, x, y, ts) => { F.set(id, [x, y]); return touch('touchStart', [...F], ts); };
const move = (id, x, y) => { F.set(id, [x, y]); return touch('touchMove', [...F]); };
const lift = (id, ts) => { const p = F.get(id); F.delete(id); return touch('touchEnd', [[id, p]], ts); };
const frames = async n => { for (let i = 0; i < n; i++) { const t = await page.evaluate(() => GAME.G.time); await page.waitForFunction(t => GAME.G.time > t, t, { timeout: 60000 }); } };
const btn = act => page.evaluate(a => { const r = document.querySelector(`#tBtns [data-act=${a}]`).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, act);
const lit = act => page.evaluate(a => document.querySelector(`#tBtns [data-act=${a}]`).className.replace('tb', '').trim(), act);
const tap = async (act, ms = 60) => { const [x, y] = await btn(act), t = now(); await down(9, x, y, t); await lift(9, t + ms / 1000); };   // (ms apart by the stamps, however slow the frames)
const dog = () => page.evaluate(() => { const d = GAME.G.dogs[0]; return { mode: d.mode, kind: d.holdKind, x: d.x, z: d.z, lie: GAME.TOUCH.latch.lie, sprint: GAME.TOUCH.latch.sprint }; });

for (let i = 0; i < 20 && await page.evaluate(() => GAME.G.mode) !== 'play'; i++) { await down(1, 600, 200); await lift(1); await page.waitForTimeout(400); }
check(await page.evaluate(() => GAME.G.mode === 'play' && GAME.G.players[0] && GAME.G.players[0].kind === 'touch'), 'a tap joins', await page.evaluate(() => GAME.G.mode));
await frames(5);

// the stick: under the thumb, anywhere on the left; let go: it rests there
const at = () => page.evaluate(() => { const r = document.getElementById('tStick').getBoundingClientRect(); return [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)]; });
await down(1, 300, 160); await move(1, 340, 160); await frames(3);
const push = await page.evaluate(() => ({ mx: GAME.TOUCH.mx, s: !!GAME.TOUCH.stick }));
const st1 = await at(); await lift(1); await frames(2);
const st2 = await at(), still = await page.evaluate(() => ({ mx: GAME.TOUCH.mx, s: !!GAME.TOUCH.stick }));
await down(1, 200, 280); await frames(1); const st3 = await at(); await lift(1);
check(push.s && push.mx > 0.5 && st1[0] === 300 && st1[1] === 160 && st2[0] === 300 && st2[1] === 160 && !still.s && still.mx === 0 && st3[0] === 200 && st3[1] === 280,
  'stick: under the thumb, rests where it was', { push, st1, st2, still, st3 });

// the dog by the corral's gate, facing it (a gate stays put: always in reach)
const byGate = () => page.evaluate(() => {
  const { G, pens } = GAME, d = G.dogs[0], p = pens[0], g = p.gateSeg, t = 0.6, x = g.ax + (g.bx - g.ax) * t, z = g.az + (g.bz - g.az) * t;
  let nx = -(g.bz - g.az), nz = g.bx - g.ax; const l = Math.hypot(nx, nz); nx /= l; nz /= l;
  if (Math.hypot(x + nx - p.x, z + nz - p.z) < Math.hypot(x - nx - p.x, z - nz - p.z)) { nx = -nx; nz = -nz; }   // (outside)
  d.x = x + nx * 1.6; d.z = z + nz * 1.6; d.vx = d.vz = 0; d.yaw = Math.atan2(-nx, -nz); d.holding = null; d.holdKind = null; d.grabLock = false;
  for (const s of G.sheep) if (Math.hypot(s.x - d.x, s.z - d.z) < 12) { s.x = p.x - Math.cos(p.gateA) * p.R * 0.5; s.z = p.z - Math.sin(p.gateA) * p.R * 0.5; s.vx = s.vz = 0; }   // (one come out by the gate is nearer its mouth: back to the pen's far side)
  return p.gateT;
});
await byGate(); await tap('grab'); await frames(4);
const g1 = await dog(), l1 = await lit('grab');
await page.waitForTimeout(1200); await frames(2);
const g2 = await dog(), l2 = await lit('grab');
const phi0 = await page.evaluate(() => GAME.pens[0].phi);
await down(1, 250, 200); await move(1, 250, 185); await frames(8);   // (a creep: too far from where it bites, it lets go)
const phi1 = await page.evaluate(() => GAME.pens[0].phi), g3 = await dog(); await lift(1); await frames(2);
await tap('grab'); await frames(3);
const g4 = await dog(), l4 = await lit('grab');
check(g1.kind === 'gate' && l1 === 'lock' && g2.kind === 'gate' && l2 === 'lock' && g3.kind === 'gate' && Math.abs(phi1 - phi0) > 0.05 && !g4.kind && l4 === '',
  '✊ tap: holds the gate (lit), drags it; again: lets go', { g1: g1.kind, l1, g2: g2.kind, l2, swing: +(phi1 - phi0).toFixed(2), g3: g3.kind, g4: g4.kind, l4 });

// nothing in reach: lit a moment, then off
await page.evaluate(() => { const d = GAME.G.dogs[0], s = GAME.G.sheep[0]; d.x = s.x + 60; d.z = s.z + 60; d.grabLock = false; });
await frames(2); const bite = await page.evaluate(() => [GAME.T.touch.bite, GAME.T.touch.bite = 1e3][0]);   // (a moment as long as we look: a busy machine's frames take seconds)
await tap('grab'); await frames(2);
const n1 = await lit('grab'); await page.evaluate(b => { GAME.T.touch.bite = b; }, bite); await page.waitForTimeout(bite * 1000 + 100); await frames(2);   // (its moment up)
const n2 = await lit('grab'), n3 = await page.evaluate(() => GAME.TOUCH.latch.grab);
check(n1 === 'lock' && n2 === '' && !n3, '✊ tap, nothing in reach: off after a moment', { n1, n2, n3: !!n3 });

// held long: let go on lifting (as a pad)
await byGate(); { const [x, y] = await btn('grab'); await down(9, x, y); } await page.waitForTimeout(700); await frames(2);
const h1 = await dog(), hl = await lit('grab'); await lift(9); await frames(3);
const h2 = await dog(), hl2 = await lit('grab');
check(h1.kind === 'gate' && hl === 'on' && !h2.kind && hl2 === '', '✊ held: holds; lifted: lets go', { h1: h1.kind, hl, h2: h2.kind, hl2 });

// latched, then its mouth's emptied (bucked, taken): off, and the next tap bites again
await page.waitForTimeout(200); await byGate(); await tap('grab'); await frames(4);
const b1 = await dog();
await page.evaluate(() => { const d = GAME.G.dogs[0]; d.holding = null; d.holdKind = null; d.grabLock = true; });
await frames(3); const b2 = await lit('grab'), b3 = await page.evaluate(() => GAME.TOUCH.latch.grab);
await tap('grab'); await frames(4); const b4 = await dog();
await tap('grab'); await frames(3);
check(b1.kind === 'gate' && b2 === '' && !b3 && !!b4.kind, '✊ latched, mouth emptied: off; tap: bites again', { b1: b1.kind, b2, b3: !!b3, b4: b4.kind });

// ⚡ tapped: sprints with the stick, till it's let go (never winded here: slow frames)
await page.evaluate(() => { const d = GAME.G.dogs[0], s = GAME.G.sheep[0]; d.x = s.x + 60; d.z = s.z + 60; window._wind = setInterval(() => { d.stamina = 1; d.exhausted = false; }, 20); });
await tap('sprint'); await frames(2); const s0 = await lit('sprint');
await down(1, 250, 200); await move(1, 310, 200); await frames(15);
const s1 = await dog(); await lift(1); await frames(3);
const s2 = await lit('sprint'), s3 = await dog();
check(s0 === 'lock' && s1.mode === 'sprint' && s2 === '' && !s3.sprint, '⚡ tap: sprints till the stick\'s let go', { s0, s1: s1.mode, s2, s3: !!s3.sprint });

// 💤 tapped: lies; a fresh push: up
await tap('lie'); await frames(15);
const z1 = await dog(), zl = await lit('lie');
await down(1, 250, 200); await move(1, 310, 200); await frames(10);
const z2 = await dog(), zl2 = await lit('lie'); await lift(1); await frames(2);
check(z1.mode === 'lie' && zl === 'lock' && z2.mode !== 'lie' && zl2 === '', '💤 tap: lies till a fresh push', { z1: z1.mode, zl, z2: z2.mode, zl2 });

// two thumbs: stick held while ⚡ is tapped (sprints on), then 💤 tapped (⚡ off, down)
await down(1, 250, 200); await move(1, 310, 200); await frames(3);
await tap('sprint');
await frames(8); const t1 = await dog();
await tap('lie');
await frames(12); const t2 = await dog(), tl = await lit('sprint');
await lift(1); await frames(2); await page.evaluate(() => clearInterval(window._wind));
check(t1.mode === 'sprint' && t2.mode === 'lie' && tl === '', 'two thumbs: ⚡ with the stick held; 💤: ⚡ off, down', { t1: t1.mode, t2: t2.mode, tl });

check(!errors.length, 'no page errors', errors);
await close();
console.log(fails ? fails + ' check(s) FAILED' : 'all ok');
process.exit(fails ? 1 : 0);
