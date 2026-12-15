// Headless checks for world gen's fast paths: the trail grid (`gIdx`, each cell's nearest trail sample) the same, cell for cell,
// as the plain sweep it replaced (sample by sample over its square, nearer wins, a tie the first).
// node tools/world-test.mjs
import { open } from './harness.mjs';
const h = await open({ query: '?sim' });
let fails = 0;
const ok = (name, cond, info) => { console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${cond ? '' : '  ' + JSON.stringify(info)}`); if (!cond) fails++; };

const r = await h.page.evaluate(() => {
  const { gIdx, GX, GZ, GMINX, GMINZ, R, pX, pZ, PN } = GAME.trailGrid, GN = GX * GZ;
  const want = new Int32Array(GN).fill(-1), d2 = new Float32Array(GN).fill(1e12), R2 = R * R;
  const t0 = performance.now();
  for (let i = 0; ; i += 2) {
    if (i > PN) i = PN;
    const px = pX[i], pz = pZ[i];
    const i0 = Math.max(0, Math.floor(px - R - GMINX)), i1 = Math.min(GX - 1, Math.ceil(px + R - GMINX));
    const j0 = Math.max(0, Math.floor(pz - R - GMINZ)), j1 = Math.min(GZ - 1, Math.ceil(pz + R - GMINZ));
    for (let j = j0; j <= j1; j++) {
      const dz = GMINZ + j - pz, dz2 = dz * dz; if (dz2 > R2) continue; const row = j * GX;
      for (let ii = i0; ii <= i1; ii++) { const dx = GMINX + ii - px, dd = dx * dx + dz2, k = row + ii; if (dd < d2[k]) { d2[k] = dd; want[k] = i; } }
    }
    if (i === PN) break;
  }
  const ms = performance.now() - t0;
  let bad = 0, first = -1, set = 0;
  for (let k = 0; k < GN; k++) { if (want[k] >= 0) set++; if (gIdx[k] !== want[k]) { bad++; if (first < 0) first = k; } }
  return { GN, set, bad, first: first < 0 ? null : { k: first, got: gIdx[first], want: want[first] }, ms: Math.round(ms) };
});
console.log(`trail grid: ${r.GN} cells, ${r.set} by the trail; the sweep ${r.ms} ms`);
ok('trail grid: every cell as the sweep has it', r.bad === 0 && r.set > 0, r);
ok('no page errors', !h.errors.length, h.errors);
await h.close();
console.log(fails ? `${fails} FAILED` : 'all ok');
process.exit(fails ? 1 : 0);
