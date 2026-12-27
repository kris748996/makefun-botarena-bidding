// Self-test + simulation. Run: node sim.mjs [duelsPerOpponent]
// Imports bid() from main.ts (IO guard: no /input locally, so import is inert;
// set INPUT_DIR/OUTPUT_DIR to exercise the file shell separately).
import { bid } from "./main.ts";
import assert from "node:assert";

// --- validity over every combination (size x ceiling x capacity x seat x order) ---
let checked = 0, bids = 0;
for (let order = 1; order <= 30; order++)
  for (let size = 1; size <= 5; size++)
    for (let ceiling = 8; ceiling <= 28; ceiling++)
      for (let cap = 0; cap <= 24; cap++)
        for (const seat of [1, 2]) {
          const b = bid(order, size, ceiling, cap, seat);
          checked++;
          const validExists = cap >= size && ceiling > 3 * size;
          if (!validExists) assert.equal(b, null, `must pass ${order} ${size} ${ceiling} ${cap}`);
          else if (b !== null) {
            bids++;
            assert.ok(Number.isInteger(b) && b > 3 * size && b <= ceiling, `invalid bid ${b}`);
          }
          assert.equal(b, bid(order, size, ceiling, cap, seat), "deterministic");
        }
console.log(`validity: ${checked} moments checked, ${bids} bids, all valid + deterministic`);

// --- duel simulation vs archetype opponents (incl. random, fixed seeds) ---
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const valid = (o, cap) => cap >= o.size && o.ceiling > 3 * o.size;
const opponents = {
  floor: (o, cap) => (valid(o, cap) ? 3 * o.size + 1 : null),
  halfway: (o, cap) => (valid(o, cap) ? 3 * o.size + 1 + Math.floor((o.ceiling - 3 * o.size - 1) / 2) : null),
  ceiling: (o, cap) => (valid(o, cap) ? o.ceiling : null),
  random: (o, cap, r) => (valid(o, cap) ? 3 * o.size + 1 + Math.floor(r() * (o.ceiling - 3 * o.size)) : null),
  shade25: (o, cap) => (valid(o, cap) ? 3 * o.size + 1 + Math.floor((o.ceiling - 3 * o.size - 1) * 0.25) : null),
  shade75: (o, cap) => (valid(o, cap) ? 3 * o.size + 1 + Math.floor((o.ceiling - 3 * o.size - 1) * 0.75) : null),
  bigOnly: (o, cap) => (o.size >= 3 && valid(o, cap) ? 3 * o.size + 1 : null),
};
function duel(opp, seed) {
  const r = rng(seed);
  const orders = Array.from({ length: 30 }, () => ({ size: 1 + Math.floor(r() * 5), ceiling: 8 + Math.floor(r() * 21) }));
  let my = 0, op = 0;
  for (const swap of [0, 1]) { // same orders, seats swapped
    let myCap = 24, opCap = 24;
    const mySeat = swap ? 2 : 1;
    orders.forEach((o, i) => {
      const mb = bid(i + 1, o.size, o.ceiling, myCap, mySeat);
      const ob = opp(o, opCap, r);
      const mv = mb !== null && valid(o, myCap) && mb > 3 * o.size && mb <= o.ceiling;
      const ov = ob !== null && valid(o, opCap) && ob > 3 * o.size && ob <= o.ceiling;
      if (mv && (!ov || mb < ob || (mb === ob && mySeat === 1))) { my += mb - 3 * o.size; myCap -= o.size; }
      else if (ov) { op += ob - 3 * o.size; opCap -= o.size; }
    });
  }
  return { my, op };
}
const n = Number(process.argv[2] || 2000);
let totWin = 0, totMy = 0, totOp = 0, kinds = 0;
for (const [name, opp] of Object.entries(opponents)) {
  let wins = 0, my = 0, op = 0;
  for (let s = 1; s <= n; s++) { const d = duel(opp, s * 7919); my += d.my; op += d.op; if (d.my > d.op) wins++; }
  console.log(`${name.padEnd(8)} win ${(100 * wins / n).toFixed(1)}%  avg profit mine ${(my / n).toFixed(1)} vs opp ${(op / n).toFixed(1)} (per 2-playing duel)`);
  totWin += wins / n; totMy += my / n; totOp += op / n; kinds++;
}
console.log(`AVERAGE  win ${(100 * totWin / kinds).toFixed(1)}%  avg profit mine ${(totMy / kinds).toFixed(1)} vs opp ${(totOp / kinds).toFixed(1)}  (${n} duels/opponent)`);
