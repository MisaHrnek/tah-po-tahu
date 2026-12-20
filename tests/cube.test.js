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
for (const [name, alg] of Object.entries(pll))
  test(name + " – původní pozice, vrstva, animace i řešení", () => {
    const turns = parse(alg),
      states = frames(turns),
      plan = makePlan(name, turns);
    assert(lessons[name]);
    assert.equal(
      createHash("sha256").update(signature(states[0])).digest("hex"),
      baseline[name],
    );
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
