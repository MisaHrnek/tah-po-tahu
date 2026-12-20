import { frames, parse } from "./cube.js";
import { createCatalog } from "./catalog.js";
import { makePlan } from "./technique.js";
import { reference, refreshGuide, faceViews } from "./guide.js";
import { paint } from "./renderer.js";
import { $ } from "./ui.js";
const cv = $("cube"),
  ctx = cv.getContext("2d"),
  dlg = $("editor"),
  input = $("notation");
const catalog = createCatalog();
let plan = [],
  guideOn = true,
  closeView = false,
  activeId,
  pendingFrame;
const CUSTOM = "custom";
function draw() {
  paint({
    cv,
    ctx,
    ts,
    states,
    pos,
    plan,
    guideOn,
    closeView,
    yaw,
    pitch,
    selected,
  });
}
let ts,
  states,
  pos = 0,
  mode = 0,
  last = 0,
  repeat = false,
  wait = 0,
  yaw = -0.62,
  pitch = 0.54,
  drag,
  selected;
const icons = {
  reset: "M4 5H7V19H4ZM20 5V19L8 12Z",
  prev: "M19 5V19L8 12ZM5 5H7V19H5Z",
  next: "M5 5V19L16 12ZM17 5H19V19H17Z",
  play: "M6 3L21 12L6 21Z",
  pause: "M5 4H10V20H5ZM14 4H19V20H14Z",
  loop: "M7 5H17V2L22 6L17 10V7H7Q4 7 4 10V12H2V10Q2 5 7 5M17 19H7V22L2 18L7 14V17H17Q20 17 20 14V12H22V14Q22 19 17 19",
};
function icon(id, k = id) {
  $(id).innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
    icons[k] +
    '"/></svg>';
  $(id).setAttribute("aria-label", $(id).title);
}
["prev", "next", "play", "reset", "loop"].forEach((x) => icon(x));
function update() {
  let i = Math.floor(pos);
  $("bar").value = i;
  $("count").textContent =
    pos === ts.length
      ? "Složeno · " + ts.length + " / " + ts.length
      : "Tah " + (i + 1) + " z " + ts.length;
  $("prev").disabled = pos <= 0;
  $("next").disabled = pos >= ts.length;
  Array.from($("moves").children).forEach((el, j) => {
    el.className = j === i ? "active" : j < i ? "done" : "";
    if (
      j === i &&
      el.offsetTop > $("moves").offsetTop + $("moves").scrollTop + 105
    )
      $("moves").scrollTop = el.offsetTop - $("moves").offsetTop;
  });
  refreshGuide({ pos, plan, ts, guideOn, closeView });
  draw();
}
function schedule() {
  if (mode && pendingFrame === undefined)
    pendingFrame = requestAnimationFrame(tick);
}
function run(m) {
  if (pendingFrame !== undefined) {
    cancelAnimationFrame(pendingFrame);
    pendingFrame = undefined;
  }
  mode = m;
  schedule();
  wait = 0;
  $("play").title = m ? "Pozastavit" : "Přehrát";
  icon("play", m ? "pause" : "play");
  last = performance.now();
}
function seek(i) {
  run(0);
  pos = i;
  $("moves").scrollTop = 0;
  update();
}
function choose(id) {
  const item = catalog.get(id);
  activeId = id;
  // Only the PLL set has reviewed lesson texts.
  selected = item.group === "pll" ? item.name : "Vlastní";
  ts = parse(item.algorithm);
  states = frames(ts);
  plan = makePlan(selected, ts);
  reference(selected);
  closeView = false;
  $("name").textContent = item.label;
  $("pick").value = id;
  for (const b of $("cases").children)
    b.className = b.dataset.id === id ? "active" : "";
  $("moves").replaceChildren(
    ...ts.map((t, i) => {
      let b = document.createElement("button");
      b.textContent = t;
      b.onclick = () => seek(i);
      return b;
    }),
  );
  $("bar").max = ts.length;
  yaw = -0.62;
  pitch = 0.54;
  seek(0);
}
function add(item) {
  $("pick").add(new Option(item.label, item.id));
  const b = document.createElement("button");
  b.textContent = item.name;
  b.dataset.id = item.id;
  b.onclick = () => choose(item.id);
  $("cases").append(b);
}
catalog.forEach(add);
$("pick").onchange = (e) => choose(e.target.value);
$("bar").oninput = (e) => seek(+e.target.value);
$("home").onclick = () => {
  closeView = false;
  yaw = -0.62;
  pitch = 0.54;
  update();
};
$("pair").onchange = draw;
$("slot").onchange = () => {
  $("pair").checked = true;
  draw();
};
$("reset").onclick = () => seek(0);
$("play").onclick = () => {
  if (mode) return run(0);
  if (pos === ts.length) seek(0);
  run(1);
};
let target;
function step(d) {
  if (guideOn && d < 0) return seek(Math.max(0, Math.ceil(pos) - 1));
  target = d === 1 ? Math.floor(pos) + 1 : Math.ceil(pos) - 1;
  if (target >= 0 && target <= ts.length) run(d * 2);
}
$("next").onclick = () => step(1);
$("prev").onclick = () => step(-1);
$("loop").onclick = () => {
  repeat = !repeat;
  $("loop").classList.toggle("active", repeat);
  $("loop").setAttribute("aria-pressed", repeat);
};
function tick(now) {
  pendingFrame = undefined;
  if (mode && now >= wait) {
    let moving = plan[mode === -2 ? Math.ceil(pos) - 1 : Math.floor(pos)];
    let dt =
      (Math.max(0, Math.min(60, now - last)) * Number($("speed").value)) /
      (guideOn ? (moving?.split ? 1080 : 800) : 540);
    let before = Math.floor(pos);
    if (mode === 1 && pos === ts.length) {
      if (repeat) {
        pos = 0;
        $("moves").scrollTop = 0;
        update();
      } else run(0);
    } else {
      pos += Math.sign(mode) * dt;
      if (mode !== 1 && (pos - target) * Math.sign(mode) >= 0) {
        pos = target;
        run(0);
      }
      if (pos >= ts.length) {
        pos = ts.length;
        if (mode === 1 && repeat) wait = now + 850;
        else run(0);
      }
      if (before !== Math.floor(pos) || !mode) update();
      else draw();
    }
  }
  last = now;
  schedule();
}
cv.onpointerdown = (e) => {
  if (closeView) {
    const side = plan[Math.floor(pos)]?.side;
    if (side) [yaw, pitch] = faceViews[side].slice(4);
    closeView = false;
    update();
  }
  drag = [e.clientX, e.clientY];
  cv.setPointerCapture(e.pointerId);
};
cv.onpointermove = (e) => {
  if (!drag) return;
  yaw += (e.clientX - drag[0]) * 0.012;
  pitch = Math.max(
    -1.55,
    Math.min(1.55, pitch + (e.clientY - drag[1]) * 0.012),
  );
  drag = [e.clientX, e.clientY];
  draw();
};
cv.onlostpointercapture = () => (drag = null);
$("edit").onclick = () => {
  run(0);
  input.value = catalog.get(activeId).algorithm;
  $("err").textContent = "";
  dlg.showModal();
  input.select();
};
$("cancel").onclick = () => dlg.close();
$("load").onclick = () => {
  let turns;
  try {
    turns = parse(input.value);
  } catch (error) {
    $("err").textContent = error.message;
    return;
  }
  const item = {
    id: CUSTOM,
    name: "Vlastní",
    label: "Vlastní",
    group: CUSTOM,
    algorithm: turns.join(" "),
  };
  if (!catalog.has(CUSTOM)) add(item);
  catalog.set(CUSTOM, item);
  choose(CUSTOM);
  dlg.close();
};
document.addEventListener("keydown", (e) => {
  if (
    cv.closest("section").hidden ||
    e.defaultPrevented ||
    dlg.open ||
    ["INPUT", "SELECT", "BUTTON"].includes(e.target.tagName)
  )
    return;
  if (e.code === "Space") {
    e.preventDefault();
    $("play").click();
  }
  if (e.key === "ArrowRight") step(1);
  if (e.key === "ArrowLeft") step(-1);
});
$("guideToggle").onclick = () => {
  guideOn = !guideOn;
  closeView = false;
  seek(Math.floor(pos));
};
$("zoom").onclick = () => {
  closeView = !closeView;
  update();
};
$("source").onclick = () => run(0);
$("mini").onclick = () => {
  if (!$("zoom").hidden) $("zoom").click();
};
choose("pll/Rb");
window.addEventListener("resize", draw);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) run(0);
});
$("show").onchange = () => {
  $("moves").hidden = !$("show").checked;
  update();
};
