import { test } from "node:test";
import assert from "node:assert/strict";
import { frames } from "../src/cube.js";
import { paint } from "../src/renderer.js";
import { palette } from "../src/ui.js";

globalThis.devicePixelRatio = 1;
globalThis.document = { getElementById: () => ({ checked: false }) };

// Record projected sticker centers and colors without a browser canvas.
function views(yaw, pitch, pos, split, scales = [], dual = true) {
  const cv = { clientWidth: 800, clientHeight: 400 };
  const ts = ["R"];
  const colors = new Set(palette.flat());
  const result = [];
  let center;
  const ctx = {
    setTransform(scale, b, c, d, x) {
      if (x > 0) {
        result.push([]);
        scales.push(scale);
      }
    },
    transform(a, b, c, d, x, y) {
      center = [x.toFixed(5), y.toFixed(5)];
    },
    fill() {
      if (colors.has(this.fillStyle))
        result.at(-1).push([this.fillStyle, ...center]);
    },
    clearRect() {},
    save() {},
    beginPath() {},
    roundRect() {},
    stroke() {},
    restore() {},
  };
  paint({ cv, ctx, ts, states: frames(ts), pos, yaw, pitch, split, dual });
  assert.equal(result.length, dual ? 2 : 1);
  return result.map((stickers) => stickers.sort());
}

test("Jediný pohled zachová zvětšenou stranu i rozpracovaný tah", () => {
  const [left, right] = views(-0.62, 0.54, 0.5);
  assert.deepEqual(views(-0.62, 0.54, 0.5, 0.6, [], false), [left]);
  assert.deepEqual(views(-0.62, 0.54, 0.5, 0.4, [], false), [right]);
});

test("Zvětšení se přesune zleva doprava bez změny orientace a tahu", () => {
  const initial = [],
    switched = [];
  const before = views(-0.62, 0.54, 0.5, undefined, initial);
  const after = views(-0.62, 0.54, 0.5, 0.4, switched);
  assert.deepEqual(before, after);
  assert.ok(Math.abs(initial[0] / initial[1] - 1.5) < 1e-10);
  assert.deepEqual(switched, initial.reverse());
});

test("Oba pohledy vidí stejný vršek a protilehlé boční stěny", () => {
  const [front, back] = views(-0.62, 0.54, 1);
  const [[red, orange], [, yellow], [blue, green]] = palette;
  const top = (stickers) => stickers.filter(([color]) => color === yellow);
  assert.equal(top(front).length, 9);
  assert.deepEqual(top(front), top(back));
  const faces = (stickers) => new Set(stickers.map(([color]) => color));
  assert.deepEqual(faces(front), new Set([yellow, green, orange]));
  assert.deepEqual(faces(back), new Set([yellow, blue, red]));
});

test("I uprostřed tahu otočení o 180° jen vymění oba pohledy", () => {
  const [front, back] = views(0.39, 0.72, 0.5);
  const solved = views(0.39, 0.72, 1);
  assert.notDeepEqual(front, solved[0]);
  assert.notDeepEqual(back, solved[1]);
  assert.deepEqual(views(0.39 + Math.PI, 0.72, 0.5), [back, front]);
});
