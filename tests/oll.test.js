import { test } from "node:test";
import assert from "node:assert/strict";
import oll from "../research/oll.json" with { type: "json" };
import { createCatalog, pll } from "../src/catalog.js";
import { frames, move, parse } from "../src/cube.js";
import { paintPreview } from "../src/renderer.js";
import { palette } from "../src/ui.js";

// Clockwise from the back left, looking down with green at the front.
const rim = [
  [-1, -1],
  [0, -1],
  [1, -1],
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
  [-1, 0],
];
function ring(state) {
  return rim
    .map(([x, z]) => {
      const piece = state.find(
        ({ p }) => p[0] === x && p[1] === 1 && p[2] === z,
      );
      assert.equal(piece.home[1], 1);
      const [right, up, front] = piece.basis[1];
      if (up === 1) return "U";
      if (right) return right > 0 ? "R" : "L";
      return front > 0 ? "F" : "B";
    })
    .join("");
}

function checkF2L(state, name) {
  for (const { home, p, basis } of state) {
    if (home[1] === 1) continue;
    assert.equal(p.join(), home.join(), name);
    // Center pieces can rotate around their sticker normal.
    for (const axis of [0, 1, 2])
      if (home[axis]) assert.equal(basis[axis][axis], 1, name);
  }
  assert.ok(
    state.some(({ p, basis }) => p.join() === "0,1,0" && basis[1][1] === 1),
    name,
  );
}

test("Všech 57 OLL odpovídá zadaným polohám a liší se i po natočení U", () => {
  const catalog = createCatalog();
  const patterns = new Set();
  for (let n = 1; n <= 57; n++) {
    const item = catalog.get("oll/" + n);
    assert.equal(item.label, "OLL " + n);
    const states = frames(parse(item.algorithm));
    const initial = states[0];
    checkF2L(initial, item.label);
    assert.equal(ring(initial), oll.details[n].ring, item.label);
    const rotations = [
      initial,
      ...["U", "U2", "U'"].map((t) => move(initial, t)),
    ];
    patterns.add(rotations.map(ring).sort()[0]);
    assert.equal(ring(states.at(-1)), "UUUUUUUU");
    checkF2L(states.at(-1), item.label);
  }
  assert.equal(patterns.size, 57);
});

test("OLL orientuje i při odlišné permutaci hran a rohů a zachová F2L", () => {
  for (const perm of [pll.Ua, pll.T]) {
    const target = frames(parse(perm))[0];
    for (const [name, alg] of Object.entries(oll.cases)) {
      const turns = parse(alg);
      const initial = turns.reduceRight((s, t) => move(s, t, -1), target);
      assert.equal(ring(initial), oll.details[name].ring, name);
      checkF2L(initial, name);
      const result = turns.reduce((s, t) => move(s, t), initial);
      assert.equal(ring(result), "UUUUUUUU", name);
      checkF2L(result, name);
      assert.ok(result.some(({ p, home }) => p.join() !== home.join()));
    }
  }
});

test("Náhled OLL ukazuje všech devět žlutých samolepek včetně těch na bocích", () => {
  const offset = {
    U: [0, 0],
    L: [-17.5, 0],
    R: [17.5, 0],
    B: [0, -17.5],
    F: [0, 17.5],
  };
  for (const [name, alg] of Object.entries(oll.cases)) {
    const yellow = [];
    const ctx = {
      beginPath() {},
      fill() {},
      roundRect(x, y, w, h) {
        if (w !== h) {
          assert.equal(this.fillStyle, palette[1][1]);
          assert.equal(Math.min(w, h), 5);
        }
        if (this.fillStyle === palette[1][1])
          yellow.push([x + w / 2, y + h / 2]);
      },
    };
    paintPreview({ getContext: () => ctx }, frames(parse(alg))[0], "oll");
    const expected = [[48, 48]];
    for (const [i, [x, z]] of rim.entries()) {
      const [dx, dy] = offset[oll.details[name].ring[i]];
      expected.push([48 + 25 * x + dx, 48 + 25 * z + dy]);
    }
    assert.deepEqual(yellow.sort(), expected.sort(), name);
  }
});
