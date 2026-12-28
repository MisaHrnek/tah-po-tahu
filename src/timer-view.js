import { createTimer, formatTime } from "./timer.js";
import { $ } from "./ui.js";

const timer = createTimer();
const labels = {
  idle: ["Připraveno", "Spustit"],
  running: ["Měření", "Zastavit"],
  stopped: ["Výsledek", "Vynulovat"],
};
let frame;
let waitingForRelease = false;

function cancelStart() {
  waitingForRelease = false;
}

function draw(now) {
  const ms = timer.elapsed(now);
  const [whole, fraction] = formatTime(ms).split(".");
  if ($("seconds").textContent !== whole) {
    $("seconds").textContent = whole;
    $("time").dataset.length = String(whole.length);
  }
  $("hundredths").textContent = "." + fraction;

  const lap = ms % 60000;
  $("arc").setAttribute("stroke-dashoffset", 60000 - lap);
  $("hand").setAttribute(
    "transform",
    "rotate(" + (lap * 360) / 60000 + " 250 250)",
  );
}

function tick() {
  draw(performance.now());
  frame = requestAnimationFrame(tick);
}

function press() {
  cancelStart();
  const now = performance.now();
  timer.press(now);
  const [status, action] = labels[timer.phase];
  $("stopwatch").dataset.phase = timer.phase;
  $("timerStatus").textContent = status;
  $("actionLabel").textContent = action;
  draw(now);
  if (timer.phase === "running") frame = requestAnimationFrame(tick);
  else if (frame !== undefined) {
    cancelAnimationFrame(frame);
    frame = undefined;
  }
}

function onKey(e) {
  if (e.code !== "Space") return;
  const release = e.type === "keyup";
  const shouldStart = waitingForRelease;
  if (release) cancelStart();
  if (
    e.defaultPrevented ||
    e.isComposing ||
    e.ctrlKey ||
    e.altKey ||
    e.metaKey ||
    $("menu").open ||
    e.target.isContentEditable ||
    (e.target.tagName === "A" && e.target.hash !== "#domu") ||
    (e.target !== $("timerAction") &&
      ["INPUT", "SELECT", "BUTTON", "TEXTAREA"].includes(e.target.tagName))
  )
    return;
  // Suppress scrolling and the button's native keyup click.
  e.preventDefault();
  if (release) {
    if (shouldStart) press();
  } else if (!e.repeat) {
    if (timer.phase === "idle") waitingForRelease = true;
    else press();
  }
}

export function activate() {
  $("timerAction").onclick = press;
  document.addEventListener("keydown", onKey);
  document.addEventListener("keyup", onKey);
  window.addEventListener("blur", cancelStart);
}

export function deactivate() {
  cancelStart();
  document.removeEventListener("keydown", onKey);
  document.removeEventListener("keyup", onKey);
  window.removeEventListener("blur", cancelStart);
  $("timerAction").onclick = null;
  if (timer.phase === "running") press();
}
