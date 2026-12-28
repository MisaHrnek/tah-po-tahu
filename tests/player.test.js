import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import f2l from "../research/f2l.json" with { type: "json" };
import oll from "../research/oll.json" with { type: "json" };
import { createCatalog } from "../src/catalog.js";
import { parse } from "../src/cube.js";

// Minimal browser doubles. Actual layout and input still need a browser check.
function setup() {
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
      style: { setProperty() {} },
      setAttribute(k, v) {
        this[k] = String(v);
      },
      removeAttribute(k) {
        delete this[k];
      },
      add(option) {
        this.children.push(option);
      },
      append(...items) {
        this.children.push(...items);
      },
      prepend(a) {
        this.children.unshift(a);
      },
      replaceChildren(...args) {
        this.children = args;
      },
      clientWidth: 360,
      clientHeight: 250,
      classList: { toggle() {} },
      click() {
        if (!this.disabled) this.onclick();
      },
      focus() {},
      close() {
        this.open = false;
      },
      select() {},
      showModal() {
        this.open = true;
      },
    };
  }
  const nodes = Object.fromEntries(
    [...html.matchAll(/<[^>]*\sid="([^"]+)"[^>]*>/g)].map(([tag, id]) => [
      id,
      { ...el(), hidden: /\shidden\b/.test(tag) },
    ]),
  );
  const links = ["#domu", "#algoritmy"].map((hash) => ({ ...el(), hash }));
  nodes.show.checked = true;
  nodes.speed.value = 1;
  let pending = null;
  const saved = new Map([
    ["tpt.learned.v1.pll/Ua", "1"],
    ["tpt.learned.v1.pll/Ub", "1"],
    ["tpt.practice.v1.pll/Ub", "1"],
    ["tpt.practice.v1.pll/Z", "1"],
  ]);
  Object.assign(globalThis, {
    localStorage: {
      getItem: (key) => saved.get(key) ?? null,
      setItem: (key, value) => saved.set(key, value),
      removeItem: (key) => saved.delete(key),
    },
    document: Object.assign(new EventTarget(), {
      getElementById: (id) => nodes[id],
      createElement: el,
      querySelectorAll: () => links,
    }),
    window: Object.assign(new EventTarget(), { scrollTo() {} }),
    location: { hash: "#algoritmy" },
    devicePixelRatio: 2,
    Option: class {
      constructor(text, value) {
        this.textContent = text;
        this.value = value;
      }
    },
    ResizeObserver: class {
      observe() {}
      disconnect() {}
    },
    requestAnimationFrame: (cb) => {
      assert.equal(pending, null, "Smí běžet jen jedna animace");
      pending = cb;
      return 1;
    },
    cancelAnimationFrame: () => {
      pending = null;
    },
  });
  return {
    nodes,
    links,
    navigate(hash) {
      location.hash = hash;
      window.dispatchEvent(new Event("hashchange"));
    },
    key(code, repeat = false, type = "keydown") {
      const e = Object.assign(new Event(type, { cancelable: true }), {
        key: code,
        code,
        repeat,
      });
      document.dispatchEvent(e);
      return e.defaultPrevented;
    },
    running: () => !!pending,
    frames(count) {
      let now = performance.now();
      for (let i = 0; i < count && pending; i++) {
        const f = pending;
        pending = null;
        f((now += 60));
      }
    },
  };
}

test("Navigace a přehrávač", async (t) => {
  const { nodes, links, navigate, key, running, frames } = setup();
  await import("../src/app.js");

  await t.test("Přímý odkaz na trénink zobrazí jen trénink", () => {
    assert.equal(nodes.landing.hidden, true);
    assert.equal(nodes.training.hidden, false);
    assert.equal(nodes.name.textContent, "Rb perm");
    assert.equal(links[1]["aria-current"], "page");
    assert.equal(running(), false);
    assert.equal(nodes.cases.children.length, 21);
  });

  await t.test("Počítadlo PLL sleduje jen fajfky, včetně uložených", () => {
    function checkCounts(learned, remaining) {
      assert.equal(nodes.pllLearnedCount.textContent, String(learned));
      assert.equal(nodes.pllRemainingCount.textContent, String(remaining));
    }
    const [z, checkbox] = nodes.cases.children[3].children;
    checkCounts(2, 19);
    nodes.practice.click();
    z.click();
    checkCounts(2, 19);
    z.click();
    nodes.practice.click();
    checkbox.checked = true;
    checkbox.onchange();
    checkCounts(3, 18);
    checkbox.checked = false;
    checkbox.onchange();
    checkCounts(2, 19);
  });

  await t.test(
    "Zaškrtnutí je samostatné pro každé PLL a nemění přehrávání",
    () => {
      const [ua, learnedUa] = nodes.cases.children[0].children;
      assert.equal(learnedUa.checked, true);
      assert.equal(nodes.learned.checked, false);
      nodes.moves.children[2].click();
      nodes.play.click();
      learnedUa.checked = false;
      learnedUa.onchange();
      assert.equal(localStorage.getItem("tpt.learned.v1.pll/Ua"), null);
      assert.equal(nodes.pick.value, "pll/Rb");
      assert.equal(nodes.bar.value, 2);
      assert.equal(running(), true);
      ua.click();
      assert.equal(nodes.learned.checked, false);
      nodes.learned.checked = true;
      nodes.learned.onchange();
      assert.equal(learnedUa.checked, true);
      assert.equal(localStorage.getItem("tpt.learned.v1.pll/Ua"), "1");
      assert.equal(localStorage.getItem("tpt.learned.v1.pll/Rb"), null);
    },
  );

  await t.test(
    "Výběr k procvičení zachová případ i pozici, uložení a odebrání značek",
    () => {
      const [ua] = nodes.cases.children[0].children;
      const [ub, learnedUb] = nodes.cases.children[1].children;
      const [h, learnedH] = nodes.cases.children[2].children;
      assert.equal(ub.dataset.practice, "true");
      ua.click();
      nodes.moves.children[2].click();
      nodes.play.click();
      nodes.practice.click();
      assert.equal(running(), false);
      assert.equal(nodes.practice["aria-pressed"], "true");
      assert.equal(key("ArrowRight"), false);
      ub.click();
      assert.equal(learnedUb.checked, true);
      assert.equal(localStorage.getItem("tpt.practice.v1.pll/Ub"), null);
      ua.click();
      h.click();
      assert.equal(learnedH.checked, false);
      assert.equal(h["aria-pressed"], "true");
      nodes.practice.click();
      assert.equal(nodes.pick.value, "pll/Ua");
      assert.equal(nodes.bar.value, 2);
      assert.equal(nodes.pick.dataset.practice, "true");
      assert.equal(nodes.practice["aria-pressed"], "false");
      assert.equal(h["aria-pressed"], "false");
      assert.equal(h.dataset.practice, "true");
      assert.equal(localStorage.getItem("tpt.practice.v1.pll/H"), "1");
      assert.equal(localStorage.getItem("tpt.learned.v1.pll/H"), null);
      h.click();
      assert.equal(nodes.pick.value, "pll/H");
      assert.equal(nodes.learned.checked, false);
      nodes.learned.checked = true;
      nodes.learned.onchange();
      assert.equal(h.dataset.practice, "true");
      assert.equal(learnedH.checked, true);
      nodes.learned.checked = false;
      nodes.learned.onchange();
      assert.equal(h.dataset.practice, "true");
      assert.equal(localStorage.getItem("tpt.practice.v1.pll/H"), "1");
      nodes.practice.click();
      ua.click();
      key("Escape");
      assert.equal(nodes.practice["aria-pressed"], "false");
      assert.equal(nodes.pick.disabled, false);
      assert.equal(localStorage.getItem("tpt.learned.v1.pll/Ua"), "1");
    },
  );

  await t.test("Procvičit bez Umím přežije načtení i změny checkboxu", () => {
    const [z, learnedZ] = nodes.cases.children[3].children;
    z.click();
    assert.equal(nodes.pick.dataset.practice, "true");
    assert.equal(nodes.learned.checked, false);
    for (const checked of [true, false]) {
      learnedZ.checked = checked;
      learnedZ.onchange();
      assert.equal(nodes.learned.checked, checked);
      assert.equal(nodes.pick.dataset.practice, "true");
      assert.equal(localStorage.getItem("tpt.practice.v1.pll/Z"), "1");
    }
    nodes.practice.click();
    z.click();
    nodes.practice.click();
    assert.equal(nodes.learned.checked, false);
    assert.equal(localStorage.getItem("tpt.learned.v1.pll/Z"), null);
    assert.equal(localStorage.getItem("tpt.practice.v1.pll/Z"), null);
  });

  await t.test(
    "Stopky respektují nabídku a odchod na trénink zruší animaci",
    () => {
      navigate("#domu");
      nodes.openMenu.click();
      assert.equal(key("Space"), false);
      assert.equal(running(), false);
      nodes.closeMenu.click();
      nodes.timerAction.click();
      assert.equal(running(), true);
      navigate("#algoritmy");
      assert.equal(running(), false);
      assert.equal(nodes.stopwatch.dataset.phase, "stopped");
      navigate("#domu");
      assert.equal(nodes.actionLabel.textContent, "Vynulovat");
      key("Space");
      assert.equal(nodes.seconds.textContent, "00");
      assert.equal(nodes.hundredths.textContent, ".00");
      assert.equal(nodes.arc["stroke-dashoffset"], "60000");
      navigate("#algoritmy");
    },
  );

  await t.test("Odchod z tréninku ukončí režim výběru", () => {
    nodes.practice.click();
    navigate("#domu");
    navigate("#algoritmy");
    assert.equal(nodes.practice["aria-pressed"], "false");
    assert.equal(nodes.practiceHint.hidden, true);
    assert.equal(nodes.pick.disabled, false);
  });

  await t.test(
    "OLL má vlastní náhledy, ukládání a počítadlo nezávislé na PLL",
    () => {
      const current = nodes.pick.value;
      nodes.play.click();
      nodes.oll.click();
      assert.equal(running(), false);
      assert.equal(nodes.oll["aria-pressed"], "true");
      assert.equal(nodes.pll["aria-pressed"], "false");
      assert.equal(nodes.cases.children.length, 57);
      assert.equal(nodes.pick.children.length, 57);
      assert.equal(nodes.pick.value, "oll/1");
      assert.equal(nodes.ollRemainingCount.textContent, "57");
      const [button, learned] = nodes.cases.children[26].children;
      assert.equal(button.dataset.id, "oll/27");
      assert.equal(button.children[0]["aria-hidden"], "true");
      button.click();
      assert.equal(nodes.name.textContent, "OLL 27");
      assert.equal(nodes.family.textContent, "Kříž");
      nodes.practice.click();
      button.click();
      assert.equal(learned.checked, false);
      assert.equal(localStorage.getItem("tpt.practice.v1.oll/27"), "1");
      assert.equal(nodes.ollLearnedCount.textContent, "0");
      nodes.practice.click();
      nodes.learned.checked = true;
      nodes.learned.onchange();
      assert.equal(localStorage.getItem("tpt.learned.v1.oll/27"), "1");
      assert.equal(nodes.ollLearnedCount.textContent, "1");
      assert.equal(nodes.ollRemainingCount.textContent, "56");
      assert.equal(nodes.pllLearnedCount.textContent, "2");
      nodes.practice.click();
      nodes.pll.click();
      assert.equal(nodes.practice["aria-pressed"], "false");
      assert.equal(nodes.cases.children.length, 21);
      assert.equal(nodes.pick.value, current);
      nodes.oll.click();
      assert.equal(nodes.pick.value, "oll/27");
      assert.equal(nodes.pick.dataset.practice, "true");
      assert.equal(nodes.learned.checked, true);
      nodes.pll.click();
    },
  );

  await t.test(
    "Všech 57 značek i vysvětlení odpovídá obtížnosti v datech",
    () => {
      assert.equal(nodes.difficulty.hidden, true);
      nodes.oll.click();
      for (const [name, detail] of Object.entries(oll.details)) {
        const [button] = nodes.cases.children[Number(name) - 1].children;
        const level = String(detail.difficulty);
        assert.match(level, /^[1-5]$/);
        assert.equal(button.dataset.level, level);
        button.click();
        assert.equal(nodes.difficulty.hidden, false);
        assert.equal(nodes.difficultyScore.textContent, level + "/5");
        nodes.moves.children[1].click();
        nodes.play.click();
        nodes.difficulty.click();
        assert.equal(running(), false);
        assert.equal(nodes.difficultyDialog.open, true);
        assert.equal(key("Space"), false);
        assert.equal(nodes.difficultyDialog.dataset.level, level);
        assert.equal(
          nodes.difficultyReason.textContent,
          detail.difficultyReason,
        );
        assert.ok(nodes.difficultyReason.textContent.trim());
        assert.ok(
          nodes.difficultyLabel.textContent.startsWith(
            oll.guide.difficultyScale[level].split(" – ")[0],
          ),
        );
        nodes.closeDifficulty.click();
        assert.equal(nodes.difficultyDialog.open, false);
        assert.equal(nodes.bar.value, 1);
      }
      nodes.pll.click();
      assert.equal(nodes.difficulty.hidden, true);
    },
  );

  await t.test(
    "F2L vždy začíná jedním pohledem a zachová nastavení PLL a OLL",
    () => {
      const dual = () => nodes.dual["aria-pressed"];
      assert.equal(dual(), "true");
      nodes.f2l.click();
      assert.equal(dual(), "false");
      assert.equal(nodes.dual.title, "Zapnout dvojitý pohled");
      nodes.oll.click();
      assert.equal(dual(), "true");
      nodes.f2l.click();
      assert.equal(dual(), "false");
      nodes.dual.click();
      nodes.cases.children[1].children[0].click();
      nodes.variants.children[1].click();
      assert.equal(dual(), "true");
      nodes.pll.click();
      nodes.dual.click();
      nodes.f2l.click();
      assert.equal(dual(), "false");
      nodes.dual.click();
      nodes.oll.click();
      assert.equal(dual(), "false");
      nodes.dual.click();
      nodes.f2l.click();
      nodes.cases.children[0].children[0].click();
      nodes.pll.click();
    },
  );

  await t.test(
    "F2L ukládá Umím a Procvičit za celý případ nezávisle na ostatních sadách",
    () => {
      nodes.f2l.click();
      assert.equal(nodes.cases.children.length, 41);
      assert.equal(nodes.pick.value, "f2l/1");
      assert.equal(nodes.difficulty.hidden, true);
      assert.equal(nodes.pairTools.hidden, true);
      assert.equal(nodes.f2lTools.hidden, false);
      assert.equal(nodes.solutions.hidden, false);
      const [button, learned] = nodes.cases.children[26].children;
      button.click();
      assert.equal(learned.checked, false);
      assert.equal(nodes.pick.dataset.practice, "false");
      nodes.practice.click();
      button.click();
      nodes.practice.click();
      assert.equal(nodes.f2lRemainingCount.textContent, "41");
      assert.equal(localStorage.getItem("tpt.practice.v1.f2l/27"), "1");
      learned.checked = true;
      learned.onchange();
      nodes.variants.children[2].click();
      assert.equal(nodes.learned.checked, true);
      assert.equal(nodes.pick.dataset.practice, "true");
      assert.equal(localStorage.getItem("tpt.learned.v1.f2l/27"), "1");
      assert.equal(nodes.f2lLearnedCount.textContent, "1");
      assert.equal(nodes.f2lRemainingCount.textContent, "40");
      assert.equal(nodes.ollRemainingCount.textContent, "56");
      assert.equal(nodes.pllRemainingCount.textContent, "19");
      nodes.pll.click();
      assert.equal(nodes.pairTools.hidden, false);
      assert.equal(nodes.f2lTools.hidden, true);
      assert.equal(nodes.solutions.hidden, true);
      nodes.f2l.click();
      assert.equal(nodes.pick.value, "f2l/27");
      assert.equal(nodes.learned.checked, true);
      nodes.pll.click();
    },
  );

  await t.test(
    "Změna varianty zastaví animaci, načte správný zápis a nápověda zachová pozici",
    () => {
      nodes.f2l.click();
      for (const [n, data] of Object.entries(f2l.details)) {
        nodes.cases.children[n - 1].children[0].click();
        const variants = nodes.variants.children;
        assert.equal(variants.length, 3);
        assert.equal(variants[0]["aria-pressed"], "true");
        for (const [i, alt] of data.alternatives.entries()) {
          nodes.moves.children[1].click();
          nodes.play.click();
          frames(2);
          variants[i + 1].click();
          assert.equal(running(), false);
          assert.equal(variants[i]["aria-pressed"], "false");
          assert.equal(variants[i + 1]["aria-pressed"], "true");
          assert.equal(nodes.bar.value, 0);
          assert.equal(nodes.bar.max, alt.moves);
          assert.deepEqual(
            nodes.moves.children.map((b) => b.textContent),
            parse(alt.algorithm),
          );
          nodes.edit.click();
          assert.equal(nodes.notation.value, alt.algorithm);
          nodes.cancel.click();
        }
        nodes.moves.children[1].click();
        nodes.play.click();
        nodes.hint.click();
        assert.equal(running(), false);
        assert.equal(key("Space"), false);
        assert.equal(nodes.hintText.textContent, data.hint);
        assert.equal(nodes.hintOrder.textContent, data.order + ".");
        nodes.closeHint.click();
        assert.equal(nodes.bar.value, 1);
      }
      nodes.play.click();
      frames(160);
      assert.match(nodes.count.textContent, /^Pár vložen/);
      nodes.hint.click();
      navigate("#domu");
      assert.equal(nodes.hintDialog.open, false);
      navigate("#algoritmy");
      nodes.pll.click();
    },
  );

  await t.test(
    "Všech 21 PLL, 57 OLL a 41 F2L má správný zápis a lze vybrat kterýkoliv tah",
    () => {
      for (const item of createCatalog().values()) {
        nodes[item.group].click();
        assert.ok(
          nodes.pick.children.some((option) => option.value === item.id),
        );
        nodes.pick.onchange({ target: { value: item.id } });
        assert.equal(nodes.name.textContent, item.label);
        const buttons = nodes.moves.children;
        assert.deepEqual(
          buttons.map((b) => b.textContent),
          parse(item.algorithm),
        );
        for (const [i, btn] of buttons.entries()) {
          btn.click();
          assert.equal(btn.className, "active");
          assert.equal(nodes.bar.value, i);
        }
      }
      nodes.pll.click();
    },
  );

  await t.test(
    "Po odchodu se přehrávání zastaví, volba a pozice zůstanou",
    () => {
      nodes.cases.children[0].children[0].click();
      nodes.moves.children[2].click();
      assert.equal(key("Space"), true);
      frames(3);
      key("Space", true);
      assert.equal(running(), true);
      for (let i = 0; i < 10; i++) {
        navigate("#domu");
        assert.equal(nodes.landing.hidden, false);
        assert.equal(nodes.training.hidden, true);
        assert.equal(running(), false);
        assert.equal(key("Space"), true);
        assert.equal(running(), false);
        key("Space", true);
        assert.equal(running(), false);
        key("Space", false, "keyup");
        assert.equal(nodes.stopwatch.dataset.phase, "running");
        assert.equal(running(), true);
        assert.equal(key("Space", true), true);
        assert.equal(nodes.stopwatch.dataset.phase, "running");
        assert.equal(key("ArrowRight"), false);
        key("Space");
        assert.equal(nodes.stopwatch.dataset.phase, "stopped");
        key("Space", false, "keyup");
        key("Space");
        key("Space", false, "keyup");
        assert.equal(nodes.stopwatch.dataset.phase, "idle");
        assert.equal(running(), false);
        navigate("#algoritmy");
        assert.equal(nodes.pick.value, "pll/Ua");
        assert.equal(nodes.bar.value, 2);
        assert.equal(running(), false);
      }
      assert.equal(nodes.cases.children.length, 21);
      key("Space");
      assert.equal(running(), true);
      key("Space");
      assert.equal(running(), false);
      key("ArrowRight");
      frames(12);
      assert.equal(nodes.bar.value, 3);
      key("ArrowLeft");
      frames(12);
      assert.equal(nodes.bar.value, 2);
    },
  );

  await t.test(
    "Nabídka a editor blokují zkratky, vlastní zápis zachová PLL",
    () => {
      nodes.openMenu.click();
      assert.equal(key("Space"), false);
      nodes.closeMenu.click();
      nodes.edit.click();
      assert.equal(key("Space"), false);
      assert.equal(running(), false);
      nodes.notation.value = "(R U)2";
      nodes.load.click();
      assert.equal(nodes.moves.children.length, 4);
      assert.equal(nodes.pick.value, "custom");
      assert.equal(nodes.difficulty.hidden, true);
      nodes.play.click();
      frames(120);
      assert.equal(nodes.count.textContent, "Složeno · 4 / 4");
      assert.equal(running(), false);
      nodes.show.checked = false;
      nodes.show.onchange();
      assert.equal(nodes.moves.hidden, true);
      nodes.cases.children[0].children[0].click();
      assert.equal(nodes.moves.hidden, true);
      assert.equal(nodes.name.textContent, "Ua perm");
      assert.equal(nodes.moves.children.length, 7);
      nodes.play.click();
      assert.equal(running(), true);
      nodes.play.click();
      assert.equal(running(), false);
    },
  );

  await t.test("Nový vlastní zápis nepřebírá zaškrtnutí předchozího", () => {
    nodes.pick.onchange({ target: { value: "custom" } });
    nodes.learned.checked = true;
    nodes.learned.onchange();
    assert.equal(nodes.pllLearnedCount.textContent, "2");
    assert.equal(nodes.pllRemainingCount.textContent, "19");
    nodes.practice.click();
    nodes.cases.children.at(-1).children[0].click();
    nodes.practice.click();
    assert.equal(nodes.pick.dataset.practice, "true");
    assert.equal(localStorage.getItem("tpt.practice.v1.custom"), null);
    assert.equal(localStorage.getItem("tpt.learned.v1.custom"), null);
    nodes.oll.click();
    assert.equal(nodes.cases.children.length, 58);
    assert.equal(nodes.ollLearnedCount.textContent, "1");
    assert.equal(nodes.ollRemainingCount.textContent, "56");
    nodes.cases.children.at(-1).children[0].click();
    assert.equal(nodes.pick.value, "custom");
    nodes.pll.click();
    nodes.cases.children.at(-1).children[0].click();
    nodes.edit.click();
    nodes.notation.value = "U R";
    nodes.load.click();
    assert.equal(nodes.pick.dataset.practice, "false");
    assert.equal(nodes.learned.checked, false);
    nodes.cases.children[0].children[0].click();
    assert.equal(nodes.learned.checked, true);
  });
  await t.test(
    "Při nedostupném úložišti zůstává stav v otevřené stránce",
    () => {
      localStorage.removeItem = () => {
        throw Error("blocked");
      };
      nodes.learned.checked = false;
      nodes.learned.onchange();
      assert.equal(nodes.saveWarning.hidden, false);
      nodes.cases.children[0].children[0].click();
      assert.equal(nodes.learned.checked, false);
    },
  );
});
