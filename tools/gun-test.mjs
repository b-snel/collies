// Headless checks for GUN (Hank's rifle 🔫): `node tools/gun-test.mjs [bonk|dry|shoot|zones|kill|hank|dog|rounds|save|off]`.
//   bonk    a pounce into Hank's back: his rifle's off it, lying behind him; from the front: it stays on
//   dry     a dog picks it up; Ⓑ with no rounds: a click, Hank: "Good luck shooter, she's bone dry." (once); no round used
//   shoot   rounds in it: Ⓑ fires one at a sheep in front of it: hit (bleeding or dead), a round fewer, the cooldown; rock in the way: stopped
//   zones   where a hit lands: a man (head, heart, leg, body), four legs (head from the front, heart behind it, legs under), small things
//   kill    a head shot: a sheep dead ('shot', its loss line), a coyote gone (a body; its den one fewer), a cougar out for good, a snake, a duck;
//           a leg: a sheep bleeds (Hank's 🩹), not dead
//   hank    a heart shot: Hank dead (he says nothing more, doesn't walk), his rifle off his back; the vagabond too (packs up, stays down)
//   dog     a dog shot dead: out (ko), Hank doesn't come, it doesn't come round; reviveShot: up again
//   rounds  dug up (own dice), bought (🔫 mat: 16 🧶, one box a pitch), never past max
//   save    a reload (JOURNEY SAVE): rounds, the rifle where it lay, Hank dead, a body; a new journey: all back
//   off     ?sim: off; no Math.random draws stepping it, no meshes made drawing it; Hank's pounce leaves it on his back
import { open } from './harness.mjs';
const only = process.argv[2];
let h = null, fails = 0;
const errors = [];
const ok = (name, cond, info) => { console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${cond ? '' : '  ' + JSON.stringify(info)}`); if (!cond) fails++; };
const want = k => !only || only === k;
const setup = async (on = true) => { if (h) { errors.push(...h.errors); await h.close(); } h = await open(); return h.page.evaluate(on => {
  const { G, T, step, startGame, CAM_R, CAM_F, groundY, GUN, HANK } = GAME;
  try { localStorage.clear(); } catch (e) {}
  startGame({ kind: 'bot', index: 0 }); G.clock.hour = 10; T.gun.on = on; for (const c of G.coyotes) c.gone = true;
  const H = window.H = {}, d = G.dogs[0], p = G.players[0]; p.bot = {};
  H.inp = (dx, dz, x = {}) => { const l = Math.hypot(dx, dz) || 1; return { mx: (dx * CAM_R.x + dz * CAM_R.z) / l, my: -(dx * CAM_F.x + dz * CAM_F.z) / l, ...x }; };
  H.run = (sec, fn) => { for (let t = 0; t < sec - 1e-9; t += 0.025) { if (fn && fn(t)) return t; step(0.025); } return sec; };
  H.place = (e, x, z, yaw) => { e.x = x; e.z = z; e.vx = e.vz = 0; e.y = groundY(x, z); if (yaw !== undefined) e.yaw = yaw; if (e.isDog && e.air) e.air = null; };
  H.far = (x, z) => G.sheep.forEach((o, i) => H.place(o, x + 70 + (i % 6) * 2, z + 70 + Math.floor(i / 6) * 2));
  H.press = (x = {}) => { p.bot = { grab: true, pounce: true, ...x }; step(0.025); p.bot = { grab: true, ...x }; };
  // the rifle at its nose, bitten
  H.grabGun = () => { p.bot = {}; step(0.025); Object.assign(GUN, { hank: false, stow: false, by: null, x: d.x + Math.sin(d.yaw) * 0.95, z: d.z + Math.cos(d.yaw) * 0.95, yaw: d.yaw, h: 0, vx: 0, vz: 0, vy: 0, spin: 0, cd: 0 }); p.bot = { grab: true }; step(0.025); return d.holding === GUN; };
  // a target t of kind at (x, z) as gunTargets would list it
  H.tgt = (e, kind) => GAME.gunTargets(d).find(t => t.e === e) || { e, kind, x: e.x, z: e.z, yaw: e.yaw || 0, len: 1, r: 0.4, up: kind === 'hank' || kind === 'vag' };
  H.hit = (e, kind, zone) => GAME.gunHit(H.tgt(e, kind), zone, d, 1, 0, { x: e.x, z: e.z });
  H.calm = () => { HANK.asleep = false; HANK.lastSay = -99; HANK.lastKey = null; HANK.said = {}; };
  return true;
}, on); };

if (want('bonk')) {
  await setup();
  const r = await h.page.evaluate(() => {
    const { G, HANK, GUN, step, gunBonked } = GAME, d = G.dogs[0], out = {};
    out.onBack = GUN.hank;
    const front = gunBonked(-Math.sin(HANK.yaw), -Math.cos(HANK.yaw)); out.front = front || !GUN.hank;
    // a real pounce: the dog right behind him, mid-leap at him
    HANK.bumpCD = 0; const bx = -Math.sin(HANK.yaw), bz = -Math.cos(HANK.yaw);
    H.place(d, HANK.x + bx * 1.1, HANK.z + bz * 1.1, HANK.yaw); d.pounceT = 0.3; step(0.025);
    out.off = !GUN.hank; H.run(2);
    out.lies = !GUN.hank && !GUN.by && GUN.h === 0 && Math.hypot(GUN.x - HANK.x, GUN.z - HANK.z) < 6;
    out.behind = (GUN.x - HANK.x) * bx + (GUN.z - HANK.z) * bz;
    return out;
  });
  ok('on his back at the start', r.onBack, r);
  ok('from the front: it stays on', !r.front, r);
  ok(`a pounce into his back: off it comes, lying behind him (${r.behind?.toFixed?.(2)} m)`, r.off && r.lies && r.behind > 0, r);
}

if (want('dry')) {
  await setup();
  const r = await h.page.evaluate(() => {
    const { G, HANK, GUN } = GAME, out = {};
    out.held = H.grabGun(); H.calm();
    H.press(); out.ammo = GUN.ammo; out.line = HANK.line && HANK.line.text; out.cd = GUN.cd > 0;
    H.run(1.2); HANK.lastSay = -99; HANK.line = null; H.press(); out.again = HANK.line && HANK.line.text; out.shots = G.stats.shots || 0;
    return out;
  });
  ok('picked up', r.held, r);
  ok(`Ⓑ, no rounds: a click and "${r.line}"`, r.line === "Good luck shooter, she's bone dry." && r.ammo === 0 && r.cd, r);
  ok('the second click: no word', r.again !== "Good luck shooter, she's bone dry." && r.shots === 0, r);
}

if (want('shoot')) {
  await setup();
  const r = await h.page.evaluate(() => {
    const { G, GUN, T, gunRngSet, gunTrace, gunTargets, swimSdfAt } = GAME, d = G.dogs[0], out = {};
    H.far(d.x, d.z); H.place(GAME.HANK, d.x - 30, d.z - 30); H.grabGun(); GUN.ammo = 3; gunRngSet(42);
    const s = G.sheep[0]; H.place(s, d.x + Math.sin(d.yaw) * 8, d.z + Math.cos(d.yaw) * 8, d.yaw + Math.PI / 2); s.state = 'graze';
    H.press(); out.ammo = GUN.ammo; out.cd = GUN.cd; out.hit = s.dead || s.bleedRate > 0 || (s.gunHp ?? 1) < 1; out.shots = G.stats.shots;
    H.press(); out.held = GUN.ammo === 2;   // (the cooldown: no second shot)
    // rock in the way: the trace stops at it
    let wall = null; for (let a = 0; a < 64 && !wall; a++) { const ux = Math.cos(a / 64 * Math.PI * 2), uz = Math.sin(a / 64 * Math.PI * 2); const h = gunTrace(d.x, d.z, ux, uz, []); if (h && h.wall) wall = h; }
    out.wall = !!wall && swimSdfAt(wall.x, wall.z) < 0;
    return out;
  });
  ok(`Ⓑ with rounds: a shot, the sheep hit (${r.ammo} left)`, r.ammo === 2 && r.hit && r.shots === 1, r);
  ok('the cooldown: not again at once', r.held, r);
  ok('rock in the way: stopped', r.wall, r);
}

if (want('zones')) {
  await setup();
  const r = await h.page.evaluate(() => {
    const { gunZone } = GAME, man = { up: true, len: 0, r: 0.5 }, dog = { up: false, len: 1.15, r: 0.33 }, mouse = { up: false, len: 0.16, r: 0.07 };
    return { head: gunZone(man, 0.5, 0.8, 0), heart: gunZone(man, 0.5, 0.3, 0.1), side: gunZone(man, 0.5, 0.3, 0.8), leg: gunZone(man, 0.5, -0.7, 0),
      front: gunZone(dog, 0.95, 0, 0), chest: gunZone(dog, 0.6, 0, 0), rump: gunZone(dog, 0.2, 0, 0), under: gunZone(dog, 0.5, -0.8, 0), over: gunZone(dog, 0.3, 0.9, 0),
      small: gunZone(mouse, 0.5, 0, 0) };
  });
  ok('a man: head, heart, body (off to the side), leg', r.head === 'head' && r.heart === 'heart' && r.side === 'body' && r.leg === 'leg', r);
  ok('four legs: head from the front, heart behind it, body at the rump, legs under, a graze over', r.front === 'head' && r.chest === 'heart' && r.rump === 'body' && r.under === 'leg' && r.over === 'graze', r);
  ok('a small thing: body', r.small === 'body', r);
}

if (want('kill')) {
  await setup();
  const r = await h.page.evaluate(() => {
    const { G, T, BODIES, COUGARS, SNAKES, HERDS, spawnCoyotes, cougarHunt, lossLine } = GAME, d = G.dogs[0], out = {};
    const s = G.sheep[0], s2 = G.sheep[1]; H.hit(s, 'sheep', 'head'); out.sheep = s.dead && G.lost.at(-1).why === 'shot' && G.stats.shot === 1; out.line = lossLine(s, 'shot');
    H.hit(s2, 'sheep', 'leg'); out.leg = !s2.dead && s2.bleedRate > 0;
    spawnCoyotes(1); const c = G.coyotes.find(o => !o.gone); out.coy0 = !!c;
    if (c) { H.hit(c, 'coyote', 'head'); GAME.step(0.025); out.coy = c.gone && !G.coyotes.includes(c) && BODIES.some(b => b.kind === 'coyote'); }
    const k = COUGARS[0]; if (k) { Object.assign(k, { state: 'stalk', x: d.x + 5, z: d.z }); H.hit(k, 'cougar', 'heart'); cougarHunt(k, 0); GAME.step(0.025); out.cougar = k.dead && k.state === 'away'; } else out.cougar = true;
    const n = SNAKES[0]; if (n) { n.k = 1; n.state = 'strike'; H.hit(n, 'snake', 'head'); H.run(0.5); out.snake = n.dead && n.state === 'hide' && n.k === 0; } else out.snake = true;
    const e = HERDS.find(o => o.kind === 'duck' && !o.trial); if (e) { H.hit(e, 'duck', 'head'); out.duck = e.gone && !HERDS.includes(e); } else out.duck = true;
    return out;
  });
  ok(`a head shot: a sheep dead, shot ("${r.line}")`, r.sheep, r);
  ok('a leg: it bleeds, not dead', r.leg, r);
  ok('a coyote: gone, a body where it fell', r.coy0 && r.coy, r);
  ok('a cougar: out for good (no more hunts)', r.cougar, r);
  ok('a snake, a duck: dead', r.snake && r.duck, r);
}

if (want('hank')) {
  await setup();
  const r = await h.page.evaluate(() => {
    const { G, HANK, GUN, VAG, T, hank, hankSees, vagReach, reviveShot } = GAME, out = {};
    H.calm(); const x0 = HANK.x, z0 = HANK.z;
    H.hit(HANK, 'hank', 'heart'); out.dead = HANK.dead; H.run(1);
    out.gunOff = !GUN.hank; out.quiet = !hank(null, 'Hello?', { force: true }) && !hankSees(HANK.x + 1, HANK.z);
    out.still = Math.hypot(HANK.x - x0, HANK.z - z0) < 0.5;
    out.back = reviveShot(HANK) && !HANK.dead;
    // the vagabond: shot dead where he stands
    T.vag.on = true; VAG.st = 'pitch'; VAG.mode = 'land'; VAG.out = true; const vx = VAG.x, vz = VAG.z;
    H.hit(VAG, 'vag', 'head'); H.run(2); out.vag = VAG.st === 'dead' && !VAG.out && !vagReach() && Math.hypot(VAG.x - vx, VAG.z - vz) < 0.5;
    return out;
  });
  ok('a heart shot: Hank dead, his rifle off his back', r.dead && r.gunOff, r);
  ok('dead: not a word, sees nothing, stays put', r.quiet && r.still, r);
  ok('reviveShot: up again', r.back, r);
  ok('the vagabond: dead, packed up, out of reach, stays put', r.vag, r);
}

if (want('dog')) {
  await setup();
  const r = await h.page.evaluate(() => {
    const { G, T, HANK, reviveShot, joinPlayer } = GAME, out = {};
    if (G.dogs.length < 2) { joinPlayer({ kind: 'bot', index: 1 }); G.players[1].bot = {}; }
    const o = G.dogs[1] || G.dogs[0];
    H.hit(o, 'dog', 'heart'); out.dead = o.dead && o.ko;
    H.run(1); out.noHank = !HANK.rescue;
    G.time += T.rescue.giveUp + 5; H.run(0.5); out.stays = o.dead && o.ko;
    out.back = reviveShot(o) && !o.dead && !o.ko;
    return out;
  });
  ok('shot dead: out, Hank does not come', r.dead && r.noHank, r);
  ok('it does not come round by itself', r.stays, r);
  ok('reviveShot: up again', r.back, r);
}

if (want('rounds')) {
  await setup();
  const r = await h.page.evaluate(() => {
    const { G, T, GUN, VAG, VSTALL, buyWare, gunDig, gunRngSet, SEA } = GAME, d = G.dogs[0], out = {};
    gunRngSet(1); let n = 0; for (let i = 0; i < 40; i++) if (gunDig({ x: d.x, z: d.z }, d)) n++;
    out.dug = n; out.ammoDig = GUN.ammo; out.capped = GUN.ammo <= T.gun.max;
    GUN.ammo = 0; VAG.mode = 'land'; VAG.pi = 0; GUN.boxAt = -1;
    const w = VSTALL.wares.find(o => o.id === 'ammo'); out.row = w.row; out.shown = w.show(); G.wool = 40;
    out.buy = buyWare(w, d); out.paid = 40 - G.wool; out.ammo = GUN.ammo;
    const w1 = G.wool; out.again = buyWare(w, d); out.free = G.wool === w1; out.hidden = !w.show();
    VAG.pi = 1; out.next = w.show();
    SEA.on = true; out.sea = w.show(); SEA.on = false;
    G.wool = 3; GUN.boxAt = -1; out.poor = buyWare(w, d);
    return out;
  });
  ok(`dug up: ${r.dug} of 40 holes had rounds (${r.ammoDig}), never past max`, r.dug > 2 && r.dug < 30 && r.capped, r);
  ok(`bought: ${r.paid} 🧶 for ${r.ammo} rounds (row 2)`, r.shown && r.buy === 'buy' && r.paid === 16 && r.ammo === 3 && r.row === 2, r);
  ok('one box a pitch (the next pitch: again); not at sea; too poor: nothing', r.again === 'full' && r.free && r.hidden && r.next && !r.sea && r.poor === 'poor', r);
}

if (want('save')) {
  await setup();
  const at = await h.page.evaluate(() => {
    const { G, GUN, HANK, BODIES } = GAME, d = G.dogs[0];
    Object.assign(GUN, { hank: false, by: null, x: d.x + 3, z: d.z + 1, yaw: 0.5, h: 0, vx: 0, vz: 0, vy: 0, ammo: 4 });
    H.hit(HANK, 'hank', 'head'); GUN.x = d.x + 3; GUN.z = d.z + 1;
    BODIES.push({ kind: 'coyote', x: d.x + 6, z: d.z, yaw: 1, a: false });
    GAME.JOURNEY.off = false; GAME.journeySave(); return [GUN.x, GUN.z];
  });
  errors.push(...h.errors);
  await h.page.reload(); await h.page.waitForFunction(() => window.GAME, null, { timeout: 60000 });
  const r = await h.page.evaluate(at => {
    const J = GAME.JOURNEY; J.off = false; J.saved = GAME.journeyRead(); GAME.startGame({ kind: 'bot', index: 0 });
    const { G, GUN, HANK, BODIES, resetGame } = GAME, out = { resumed: J.resumed, ammo: GUN.ammo, lies: !GUN.hank && !GUN.by, at: +Math.hypot(GUN.x - at[0], GUN.z - at[1]).toFixed(2), hk: HANK.dead, bodies: BODIES.length };
    resetGame(); out.gone = GUN.hank && GUN.ammo === 0 && !HANK.dead && BODIES.length === 0;
    return out;
  }, at);
  ok(`a reload: ${r.ammo} rounds, the rifle where it lay (${r.at} m), Hank dead, the body`, r.resumed && r.ammo === 4 && r.lies && r.at < 0.5 && r.hk && r.bodies === 1, r);
  ok('a new journey: on his back, empty, Hank up, no bodies', r.gone, r);
}

if (want('off')) {
  await setup(false);
  const r = await h.page.evaluate(() => {
    const { G, T, GUN, GD, HANK, updateGun, renderOnce, step } = GAME, d = G.dogs[0], out = { on: T.gun.on };
    let n = 0; const r0 = Math.random; Math.random = () => { n++; return r0(); };
    for (let i = 0; i < 200; i++) updateGun(0.025);
    Math.random = r0; out.draws = n;
    renderOnce(); out.made = GD.on;
    HANK.bumpCD = 0; H.place(d, HANK.x - Math.sin(HANK.yaw) * 1.1, HANK.z - Math.cos(HANK.yaw) * 1.1, HANK.yaw); d.pounceT = 0.3; step(0.025); out.onBack = GUN.hank;
    out.mat = G.stats.shots === 0;
    return out;
  });
  ok(`?sim: off (${r.on}); stepping it draws no dice (${r.draws}); drawing it makes nothing; a pounce leaves it on his back`, r.on === false && r.draws === 0 && !r.made && r.onBack, r);
}

errors.push(...(h ? h.errors : []));
ok('no page errors', !errors.length);
if (errors.length) console.log('PAGE ERRORS', errors.slice(0, 3));
if (h) await h.close();
process.exit(fails ? 1 : 0);
