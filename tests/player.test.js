import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createCatalog } from "../src/catalog.js";
// Lightweight DOM doubles exercise the real controller without a browser.
test("Přehrávač, průvodce, vlastní algoritmus a zastavení smyčky", async () => {
  const html = readFileSync(
    new URL("../src/index.html", import.meta.url),
    "utf8",
  );
  const ctx = new Proxy({}, { get: () => () => {} });
  function el() {
    return {
      textContent: "",
      getContext: () => ctx,
      children: [],
      dataset: {},
      setAttribute() {},
      add() {},
      append(a) {
        this.children.push(a);
      },
      replaceChildren(...args) {
        this.children = args;
      },
      clientWidth: 360,
      clientHeight: 250,
      classList: { toggle() {} },
      close() {},
      select() {},
      showModal() {},
    };
  }
  const nodes = Object.fromEntries(
    [...html.matchAll(/ id="([^"]+)"/g)].map((m) => [m[1], el()]),
  );
  nodes.show.checked = true;
  nodes.speed.value = 1;
  let pending = null;
  Object.assign(globalThis, {
    document: {
      getElementById: (id) => nodes[id],
      createElement: el,
      addEventListener() {},
    },
    window: { addEventListener() {} },
    devicePixelRatio: 2,
    Option: class {},
    requestAnimationFrame: (cb) => {
      pending = cb;
      return 1;
    },
    cancelAnimationFrame: () => {
      pending = null;
    },
  });
  await import("../src/player.js");
  assert.equal(nodes.name.textContent, "Rb perm");
  assert.equal(pending, null);
  for (const item of createCatalog().values()) {
    nodes.pick.onchange({ target: { value: item.id } });
    assert.equal(nodes.name.textContent, item.label);
    for (const btn of nodes.moves.children) {
      btn.onclick();
      assert.equal(nodes.code.textContent, btn.textContent);
      assert(nodes.finger.textContent);
      nodes.zoom.onclick();
    }
  }
  nodes.notation.value = "(R U)2";
  nodes.load.onclick();
  assert.equal(nodes.moves.children.length, 4);
  nodes.play.onclick();
  let now = performance.now();
  for (let i = 0; i < 120 && pending; i++) {
    const f = pending;
    pending = null;
    f((now += 60));
  }
  assert.equal(nodes.finger.textContent, "Hotovo");
  assert.equal(pending, null);
  nodes.guideToggle.onclick();
  assert(nodes.coach.hidden);
  nodes.reset.onclick();
  nodes.play.onclick();
  assert(pending);
  nodes.play.onclick();
  assert.equal(pending, null);
});
