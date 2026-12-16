// Headless test: `node tools/litter-test.mjs` (THE LITTER). Off by itself under ?sim; wanted, a new journey (startGame) opens in the puppy
// pen: the dog a pup (small, slower), kept in (walking at the fence, jumping), Hank among the pups (on his knees by one), the rope out
// (R.cue). Left alone: the sun waits, no hints, nothing saved, Hank asks for the rope. A bot fetches the rope, brings it to Hank, holds
// on (no heave): it wins, he never does; he laughs and wonders what else the rope's for, opens the gate; the pup goes out, grows up; then
// day 1 as ever (banner, rope and tug not hinted again). Let go mid-tug: nobody's won, again. Mashing wins too, heaving on the beat
// quicker. ⏩ skips it. Due the practice: the practice next, and after it the rope's still learnt.
import { open } from './harness.mjs';
const h = await open({ query: '?sim' });
const r = await h.page.evaluate(() => {
  const { G, T, step, LITTER: Q, HANK, ROPES } = GAME, R = Q.R, K = T.litter, CR = GAME.CAM_R, CF = GAME.CAM_F;
  const P = () => G.players[0], D = () => G.dogs[0], r1 = v => Math.round(v * 10) / 10, res = { auto: Q.want };
  GAME.JOURNEY.off = false;
  try { localStorage.removeItem(GAME.JOURNEY_KEY); localStorage.removeItem(GAME.TUT_KEY); } catch (e) {}
  const to = (dx, dz, extra = {}) => { const l = Math.hypot(dx, dz) || 1; return Object.assign({ mx: (dx * CR.x + dz * CR.z) / l, my: -(dx * CF.x + dz * CF.z) / l }, extra); };
  const goTo = (x, z, { stop = 0.5, extra = {} } = {}) => { const d = D(), dx = x - d.x, dz = z - d.z, l = Math.hypot(dx, dz); if (l < stop) { P().bot = { ...extra }; return true; } const k = Math.min(1, l / 1.5); const b = to(dx, dz, extra); b.mx *= k; b.my *= k; P().bot = b; return false; };
  const said = text => HANK.log.some(l => l.said && l.text === text), hankWon = () => HANK.log.some(l => l.said && /Still got it|need more dogs/.test(l.text));
  const inPen = d => Math.hypot(d.x - Q.x, d.z - Q.z);
  // inside, the gate open: lined up with the gateway, straight out; else to just inside it
  const outStep = d => { const dx = d.x - Q.x, dz = d.z - Q.z, lat = -dx * Q.nz + dz * Q.nx, along = dx * Q.nx + dz * Q.nz;
    if (Math.abs(lat) < 0.6 && along > K.r - 2) P().bot = to(Q.nx, Q.nz); else goTo(Q.gx - Q.nx * 1.2, Q.gz - Q.nz * 1.2, { stop: 0.4 }); };
  // fetch the rope, bring it to Hank, then tug: 'hold' (just hold on), 'mash' (pounce every other step), 'beat' (on the beat); letGo: let go once a while in
  const tugRound = (how, letGo) => {
    const o = { took: null, tug: null, won: null, letGo: null }; let t = 0, last = -9, dropT = 0;
    while (t < 90 && Q.ph === 'pick') {
      const d = D();
      if (d.holding !== R) {
        if (dropT > 0) { P().bot = {}; dropT -= 0.025; }
        else { let k = 0, bd = 1e9; for (let i = 0; i < R.n; i++) { const q = Math.hypot(R.x[i] - d.x, R.z[i] - d.z); if (q < bd) { bd = q; k = i; } } if (goTo(R.x[k], R.z[k], { stop: 0.7 })) P().bot = to(R.x[k] - d.x, R.z[k] - d.z, { grab: true }); P().bot.mx *= 0.2; P().bot.my *= 0.2; }
      } else if (!R.tug) { if (o.took === null) o.took = r1(t); goTo(HANK.x, HANK.z, { stop: 1.6, extra: { grab: true } }); }
      else {
        if (o.tug === null) o.tug = t;
        if (letGo && o.letGo === null && t - o.tug > 1.5) { o.letGo = { hankWas: HANK.rope === R }; P().bot = {}; step(0.025); step(0.025); t += 0.05; o.letGo.after = { hank: !!HANK.rope, tug: !!R.tug, ph: Q.ph, won: hankWon() }; o.tug = null; dropT = 0.5; continue; }
        const bt = Math.abs(GAME.tugBeatOff(R.tug)), press = how === 'mash' && Math.round(t / 0.025) % 2 === 0 || how === 'beat' && bt < 0.05 && G.time - last > 0.4;
        if (press) last = G.time;
        P().bot = { grab: true, pounce: press };
      }
      step(0.025); t += 0.025;
    }
    o.won = Q.ph === 'won'; o.secs = o.tug === null ? null : r1(t - o.tug); o.hankWon = hankWon();
    P().bot = {};
    return o;
  };

  // ---- 1) off by itself under ?sim; wanted: startGame opens in the litter ----
  Q.want = true;
  GAME.startGame({ kind: 'bot', index: 0 });
  const d0 = D();
  res.start = { on: !!G.litter, ph: Q.ph, pen: Q.on, size: d0.size, speed: r1(GAME.dogK(d0, 'speed')), inPen: inPen(d0) < K.r, hank: inPen(HANK) < K.r, rope: !R.off && inPen({ x: R.cx, z: R.cz }) < K.r, cue: !!R.cue,
    cols: Q.segs.every(s => GAME.staticFences.includes(s)) && GAME.staticFences.includes(Q.gseg), hour: G.clock.hour };
  Q.want = false;
  // ---- 2) kept in: at the fence (and jumping) the far side from the gate ----
  let far = 0;
  for (let i = 0; i < 240; i++) { P().bot = to(-Q.nx + 0.3 * Q.nz, -Q.nz - 0.3 * Q.nx, { sprint: true, jump: i % 30 === 0 }); step(0.025); far = Math.max(far, inPen(D())); }
  res.keptIn = r1(far);
  // ---- 3) left alone: the sun waits, no hints, nothing saved; Hank goes from pup to pup, on his knees; asks for the rope ----
  let knelt = 0; P().bot = {};
  for (let i = 0; i < 1200; i++) { step(0.025); if (Q.kn) knelt++; }
  res.idle = { hour: G.clock.hour, knelt: r1(knelt * 0.025), nag: said('Bring us that rope!'), hints: Object.keys(G.hints).length, saves: GAME.journeySave(), ph: Q.ph, coyotes: G.coyotes.filter(c => c.state !== 'sleep').length };
  // ---- 4) the rope to Hank, hold on (no heave): won; he never is ----
  res.hold = tugRound('hold');
  for (let i = 0; i < 120; i++) step(0.025);
  res.won = { line: said('What else could you use this rope for, I wonder?'), laugh: said('Ho ho! Ye win!'), cue: !!R.cue };
  // ---- 5) he opens the gate; out the pup goes, grown; then day 1 as ever ----
  let t = 0, grew = null, opened = null; const g0 = { gate: Q.gate };
  while (G.litter && t < 60) {
    const d = D(), o = inPen(d);
    if (Q.gate < 1) P().bot = {};
    else if (o < K.r - 0.5) outStep(d);
    else goTo(Q.gx + Q.nx * 5, Q.gz + Q.nz * 5, { stop: 0.5 });
    if (opened === null && Q.gate >= 1) opened = { t: r1(t), hankOut: inPen(HANK) };
    if (grew === null && d.size === undefined) grew = r1(t);
    step(0.025); t += 0.025;
  }
  const d1 = D();
  res.out = { opened, grew, end: r1(t), on: !!G.litter, size: d1.size, speed: r1(GAME.dogK(d1, 'speed')), hankOut: r1(inPen(HANK)), gate: Q.gate, ph: Q.ph,
    hints: ['rope', 'tug'].every(k => G.hints[k]), banner: document.querySelector('#banner .s').textContent, offYe: said('Off ye go!'), cue: !!R.cue, pending: HANK.pending.some(q => q.id === 'over_here') };
  for (let i = 0; i < 400; i++) step(0.025);
  res.journey = { hour: G.clock.hour > T.startHour, saves: GAME.journeySave(), str: HANK.str };
  // ---- 6) again: let go mid-tug (nobody's won), then mash; again: on the beat ----
  GAME.litterStart(); res.again = { on: !!G.litter, size: D().size, ph: Q.ph };
  res.mash = tugRound('mash', true); GAME.litterEnd(true);
  GAME.litterStart(); res.beat = tugRound('beat'); GAME.litterEnd(true);
  // ---- 7) ⏩ skips it: the pen comes down, every dog grown ----
  GAME.litterStart(); for (let i = 0; i < 40; i++) step(0.025);
  document.getElementById('litSkip').click();
  res.skip = { on: !!G.litter, pen: Q.on, rope: !R.off, size: D().size, cols: Q.segs.some(s => GAME.staticFences.includes(s)) || GAME.staticFences.includes(Q.gseg) };
  // ---- 8) due the practice (no journey saved: as litterDue): it comes next; after it, the rope's still learnt ----
  GAME.journeyClear(); GAME.resetGame(); G.hints = {}; GAME.tutWant(true); GAME.litterStart();
  const pr = tugRound('beat'); let tt = 0;
  while (G.litter && tt < 60) { const d = D(); if (Q.gate < 1) P().bot = {}; else if (inPen(d) < K.r - 0.5) outStep(d); else goTo(Q.gx + Q.nx * 5, Q.gz + Q.nz * 5, { stop: 0.5 }); step(0.025); tt += 0.025; }
  res.practice = { won: pr.won, tut: !!G.tut, pen: Q.on };
  GAME.tutEnd(true);
  res.practice.after = { tut: !!G.tut, hints: ['rope', 'tug'].every(k => G.hints[k]) };
  try { localStorage.removeItem(GAME.TUT_KEY); localStorage.removeItem(GAME.JOURNEY_KEY); } catch (e) {}
  return res;
});
console.log(JSON.stringify(r, null, 1)); console.log(h.errors.slice(0, 3));
const K_HOLD = 7; let fails = 0; const ok = (name, cond) => { console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}`); if (!cond) fails++; };
const { start: S, idle: I, hold: Ho, won: W, out: O, mash: M, beat: B, skip: Sk, practice: Pr } = r;
ok('off by itself under ?sim', r.auto === false);
ok(`wanted, a new journey opens in the litter: a pup (×${S.size}, speed ×${S.speed}), Hank and the rope in the pen with it, its fence up, the rope cued`, S.on && S.ph === 'pick' && S.pen && S.size === 0.5 && S.speed < 0.8 && S.inPen && S.hank && S.rope && S.cue && S.cols);
ok(`kept in: at the fence, sprinting, jumping (${r.keptIn} m out of ${5.5})`, r.keptIn < 5.5);
ok(`left alone 30 s: the sun waits (${I.hour}:00), no hints, nothing saved, no coyotes; Hank on his knees by the pup (${I.knelt} s), asks for the rope`, I.hour === S.hour && !I.hints && !I.saves && !I.coyotes && I.knelt > 1 && I.nag && I.ph === 'pick');
ok(`the rope to Hank (fetched in ${Ho.took} s), just held on: won in ${Ho.secs} s; he never wins`, Ho.won && Ho.took !== null && Ho.secs > 1 && Ho.secs <= K_HOLD + 1 && !Ho.hankWon);
ok('he laughs and wonders what else the rope is for', W.laugh && W.line);
ok(`he opens the gate (${O.opened && O.opened.t} s) and is out by it (${O.hankOut} m from the middle); "Off ye go!"`, !!O.opened && O.offYe && O.hankOut > 5.5);
ok(`out the pup goes and grows up (${O.grew} s); then day 1 as ever (${O.banner}): full size, full speed, rope and tug learnt, the rope's cue gone`, O.grew !== null && !O.on && O.size === undefined && O.speed === 1 && O.hints && /journey begins/.test(O.banner) && !O.cue && O.pending && O.ph === 'done');
ok('the journey runs and saves; Hank back to his strength', r.journey.hour && r.journey.saves && r.journey.str === undefined);
ok('again (the dev menu): a pup in the pen', r.again.on && r.again.size === 0.5 && r.again.ph === 'pick');
ok(`let go mid-tug: he lets go, nobody's won, on again`, M.letGo && M.letGo.hankWas && !M.letGo.after.hank && !M.letGo.after.tug && M.letGo.after.ph === 'pick' && !M.letGo.after.won);
ok(`mashing wins (${M.secs} s), heaving on the beat quicker (${B.secs} s) than holding on (${Ho.secs} s); he never wins`, M.won && B.won && !M.hankWon && !B.hankWon && B.secs < Ho.secs);
ok('⏩ skips it: the pen down, its fence gone, the rope put away, the dog grown', !Sk.on && !Sk.pen && !Sk.rope && Sk.size === undefined && !Sk.cols);
ok('due the practice: it comes next; after it, rope and tug still learnt', Pr.won && Pr.tut && !Pr.pen && !Pr.after.tut && Pr.after.hints);
ok('no page errors', !h.errors.length);
await h.close();
process.exit(fails ? 1 : 0);
