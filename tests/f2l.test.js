import { test } from "node:test";
import assert from "node:assert/strict";
import f2l from "../research/f2l.json" with { type: "json" };
import { createCatalog } from "../src/catalog.js";
import { initialState, frames, move, parse } from "../src/cube.js";
import { paintPreview } from "../src/renderer.js";
import { palette } from "../src/ui.js";

const cases = [...createCatalog().values()].filter(
  (item) => item.group === "f2l",
);

// Sticker directions, in DFR order for the corner and FR for the edge.
function pair(state) {
  function directions(home, axes) {
    const piece = state.find((o) => o.home.join() === home);
    return axes
      .map((axis) => {
        const normal = piece.basis[axis];
        const i = normal.findIndex(Boolean);
        return ["LR", "DU", "BF"][i][normal[i] * piece.home[axis] > 0 ? 1 : 0];
      })
      .join("");
  }
  return [directions("1,-1,1", [1, 2, 0]), directions("1,0,1", [2, 0])];
}

function checkLayers(state, label, before = false) {
  for (const { home, p, basis } of state) {
    const [x, y, z] = home;
    if (y === 1 && (x || z)) continue;
    if (before && x === 1 && z === 1) continue;
    assert.equal(p.join(), home.join(), label);
    for (const i of [0, 1, 2]) {
      if (home[i]) assert.equal(basis[i][i], 1, label);
    }
  }
}

test("41 různých F2L i po natočení U, správná hrana, roh, kříž a ostatní páry", () => {
  const signatures = new Set();
  assert.equal(cases.length, 41);
  for (const item of cases) {
    const { corner, edge } = f2l.details[item.name];
    const turns = parse(item.algorithm);
    const initial = initialState(turns, parse(item.setup));
    assert.deepEqual(pair(initial), [corner, edge], item.label);
    assert.notDeepEqual(pair(initial), ["DFR", "FR"]);
    assert.equal(
      JSON.stringify(initial),
      JSON.stringify(initialState(turns)),
      item.label,
    );
    checkLayers(initial, item.label, true);
    const rotations = [
      initial,
      ...["U", "U2", "U'"].map((t) => move(initial, t)),
    ];
    signatures.add(rotations.map((s) => pair(s).join("/")).sort()[0]);
  }
  assert.equal(signatures.size, 41);
});

test("Všech 123 postupů začíná ze společného nastavení a vyřeší spodní dvě vrstvy", () => {
  for (const item of cases) {
    const detail = f2l.details[item.name];
    const initial = initialState(parse(item.algorithm), parse(item.setup));
    const variants = [
      { algorithm: item.algorithm, moves: detail.moves },
      ...item.alternatives,
    ];
    assert.equal(new Set(variants.map((v) => v.algorithm)).size, 3);
    assert.ok(
      variants.some(
        ({ algorithm, moves }) =>
          moves === item.minHTM && !/[a-z]/.test(algorithm),
      ),
    );
    for (const { algorithm, moves } of variants) {
      const states = frames(parse(algorithm), initial);
      assert.equal(states[0], initial);
      assert.equal(states.length, moves + 1);
      checkLayers(states.at(-1), item.label + " · " + algorithm);
    }
  }
});

test("Všechny 3D náhledy F2L se liší a zachovávají barvy F2L i žlutý střed", () => {
  const patterns = new Set();
  const colors = new Set(palette.flat());
  for (const item of cases) {
    const stickers = [];
    let center;
    const ctx = {
      setTransform() {},
      save() {},
      restore() {},
      beginPath() {},
      roundRect() {},
      stroke() {},
      transform(a, b, c, d, x, y) {
        center = [x.toFixed(3), y.toFixed(3)];
      },
      fill() {
        if (colors.has(this.fillStyle)) {
          stickers.push([this.fillStyle, ...center].join());
        }
      },
    };
    paintPreview(
      { getContext: () => ctx },
      initialState(parse(item.algorithm)),
      item.group,
    );
    // Eight fixed side stickers, the yellow center and 2–5 visible pair stickers.
    const count = (color) => stickers.filter((s) => s.startsWith(color)).length;
    assert.equal(count(palette[1][1]), 1);
    assert.ok(count(palette[0][1]) >= 4);
    assert.ok(count(palette[2][1]) >= 4);
    assert.ok(stickers.length >= 11 && stickers.length <= 14, item.label);
    patterns.add(stickers.sort().join("/"));
  }
  assert.equal(patterns.size, 41);
});
