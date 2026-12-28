import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { parse, move, start, frames, defs, rot } from "../src/cube.js";
import { pll, createCatalog } from "../src/catalog.js";
import { lessons } from "../src/lessons.js";
import { makePlan, angleOf } from "../src/technique.js";
const baseline = JSON.parse(
  readFileSync(new URL("./positions.json", import.meta.url)),
);
const signature = (s) =>
  s.map((o) => [...o.p, ...o.basis.flat()].join("")).join("|");
test("Zápis a omezení vstupu", () => {
  assert.deepEqual(parse("(R U’)2"), ["R", "U'", "R", "U'"]);
  assert.deepEqual(parse("rRw2x'"), ["r", "Rw2", "x'"]);
  for (const s of [
    "",
    "()",
    "R)",
    "(R",
    "(U)00",
    "(R U F D)100",
    "Q",
    "(R)101",
  ])
    assert.throws(() => parse(s));
});
test("Stejný název ve dvou sadách", () => {
  assert.equal(
    createCatalog([
      { id: "pll", cases: { T: "R" } },
      { id: "oll", cases: { T: "L" } },
    ]).size,
    2,
  );
  assert.equal(Object.keys(pll).length, 21);
});
test("Čtyři čtvrtotáčky vracejí stav", () => {
  for (const t of [...Object.keys(defs), "Rw", "l", "u", "d", "f", "b"]) {
    let s = start();
    for (let i = 0; i < 4; i++) s = move(s, t);
    assert.equal(signature(s), signature(start()));
  }
});

// Reference positions predate alignment. Check the original core as well as
// the new starting state, without regenerating positions.json.
const finalTurns = { Ja: "U", Ra: "U'", Rb: "U'", Nb: "U" };
const originalGc = "R2 F2 R U2 R U2 R' F R U R' U' R' F R2";

function checkReference(name, turns, initial) {
  let original = initial;
  if (finalTurns[name]) {
    assert.equal(turns.at(-1), finalTurns[name]);
    original = frames(turns.slice(0, -1))[0];
  }
  if (name === "Gc") {
    original = frames(parse(originalGc))[0];
    // Same PLL up to U turns before and after the old algorithm. Plain
    // centers can spin in place, so compare every edge and corner.
    const expected = frames(parse("U2 " + originalGc + " U'"))[0];
    const movable = (s) => s.filter((o) => o.home.filter(Boolean).length >= 2);
    assert.equal(signature(movable(initial)), signature(movable(expected)));
  }
  assert.equal(
    createHash("sha256").update(signature(original)).digest("hex"),
    baseline[name],
  );
}

// For each side, list the colors of the three upper stickers in position order.
function row(state, axis, sign) {
  return state
    .filter((o) => o.p[1] === 1 && o.p[axis] === sign)
    .sort((a, b) => a.p[2 - axis] - b.p[2 - axis])
    .map((o) => {
      const colorAxis = o.basis.findIndex((v) => v[axis] !== 0);
      return ["LR", "DU", "BF"][colorAxis][o.home[colorAxis] > 0 ? 1 : 0];
    })
    .join("");
}
function matches(state) {
  const colors =
    row(state, 0, -1) + row(state, 0, 1) + row(state, 2, -1) + row(state, 2, 1);
  return [...colors].filter((c, i) => c === "LLLRRRBBBFFF"[i]).length;
}
test("Všechny G mají světla nad levým středem, Gc má dvojici vzadu", () => {
  for (const name of ["Ga", "Gb", "Gc", "Gd"]) {
    const initial = frames(parse(pll[name]))[0];
    assert.match(row(initial, 0, -1), /^L[^L]L$/, name);
    if (name === "Gc") assert.equal(row(initial, 2, -1), "BRR");
  }
});
test("Na a Nb mají zarovnané dvojice vpředu a vzadu", () => {
  for (const name of ["Na", "Nb"]) {
    const initial = frames(parse(pll[name]))[0];
    assert.match(row(initial, 2, 1), /FF/);
    assert.match(row(initial, 2, -1), /BB/);
  }
});
for (const [name, alg] of Object.entries(pll))
  test(name + " – zarovnání, vrstva, animace i řešení", () => {
    const turns = parse(alg),
      states = frames(turns),
      plan = makePlan(name, turns);
    assert(lessons[name]);
    checkReference(name, turns, states[0]);
    const aligned = matches(states[0]);
    for (const turn of ["U", "U2", "U'"]) {
      assert.ok(
        matches(move(states[0], turn)) <= aligned,
        name + " lze lépe zarovnat přes " + turn,
      );
    }
    assert.equal(signature(states.at(-1)), signature(start()));
    for (const o of states[0]) {
      if (o.home[1] < 1) assert.equal(o.p.join(), o.home.join());
      else assert.equal(o.basis[1].join(), "0,1,0");
    }
    for (const [i, d] of plan.entries()) {
      assert(d.side && d.label && d.description);
      assert.equal(
        signature(move(states[i], d.anim)),
        signature(states[i + 1]),
      );
      const [axis, layer] = defs[d.t[0]];
      if (layer !== null) assert.equal(Math.sign(d.point[axis]), layer);
      const end = rot(d.point, d.axis, angleOf(d) / (d.split ? 2 : 1));
      if (d.side === "U" || d.side === "D") assert(end[2] > 0.99);
      if (d.side === "F")
        assert.equal(Math.sign(end[1]), -Math.sign(d.point[1]));
      if (d.side === "M") assert(d.t === "M" ? end[1] > 0.99 : end[2] > 0.99);
    }
  });
