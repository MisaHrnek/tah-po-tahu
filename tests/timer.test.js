import { test } from "node:test";
import assert from "node:assert/strict";
import { createTimer, formatTime } from "../src/timer.js";

test("První stisk ihned spustí čas, druhý zachová přesný výsledek i bez snímků animace", () => {
  const timer = createTimer();
  assert.equal(timer.phase, "idle");
  assert.equal(timer.elapsed(500), 0);
  timer.press(1250);
  assert.equal(timer.phase, "running");
  assert.equal(timer.elapsed(1250), 0);
  assert.equal(timer.elapsed(1285), 35);
  timer.press(62484.5);
  assert.equal(timer.phase, "stopped");
  assert.equal(timer.elapsed(90000), 61234.5);
});

test("Třetí stisk jen vynuluje, čtvrtý začne nové měření od nuly", () => {
  const timer = createTimer();
  timer.press(0);
  timer.press(1200);
  timer.press(1400);
  assert.equal(timer.phase, "idle");
  assert.equal(timer.elapsed(1550), 0);
  timer.press(2300);
  assert.equal(timer.elapsed(3000), 700);
  timer.press(3200);
  assert.equal(timer.elapsed(9000), 900);
});

test("Čas zobrazuje celé setiny a přechází přes minuty", () => {
  for (const [ms, text] of [
    [0, "00.00"],
    [9.99, "00.00"],
    [10, "00.01"],
    [1234, "01.23"],
    [59999.9, "59.99"],
    [60000, "1:00.00"],
    [620345, "10:20.34"],
  ])
    assert.equal(formatTime(ms), text);
});
