import { frames, initialState, parse } from "./cube.js";
import { createCatalog, sets } from "./catalog.js";
import { paint, paintPreview } from "./renderer.js";
import { $ } from "./ui.js";
const cv = $("cube"),
  ctx = cv.getContext("2d"),
  dlg = $("editor"),
  difficultyDialog = $("difficultyDialog"),
  hintDialog = $("hintDialog"),
  input = $("notation");
const catalog = createCatalog();
const lastCase = new Map([
  ["pll", "pll/Rb"],
  ["oll", "oll/1"],
  ["f2l", "f2l/1"],
]);
let activeGroup;
let activeId, pendingFrame;
const CUSTOM = "custom";
const caseControls = new Map();
let selecting = false;

function loadFlag(id, flag) {
  if (id === CUSTOM) return false;
  try {
    return localStorage.getItem("tpt." + flag + ".v1." + id) === "1";
  } catch {
    $("saveWarning").hidden = false;
    return false;
  }
}
function saveFlag(id, flag, value) {
  if (id === CUSTOM) return;
  const key = "tpt." + flag + ".v1." + id;
  try {
    if (value) localStorage.setItem(key, "1");
    else localStorage.removeItem(key);
  } catch {
    $("saveWarning").hidden = false;
  }
}

function refreshCase(id) {
  const { button, checkbox, option, practice } = caseControls.get(id);
  const item = catalog.get(id);
  const name = item.family ? item.label + " · " + item.family : item.label;
  const label = item.difficulty
    ? name + " · Obtížnost " + item.difficulty + "/5"
    : name;
  button.setAttribute("aria-pressed", selecting ? practice : id === activeId);
  button.dataset.practice = String(practice);
  button.title = selecting
    ? (practice ? "Odebrat z procvičování · " : "Přidat k procvičení · ") +
      label
    : label + (practice ? " · K procvičení" : "");
  button.setAttribute("aria-label", button.title);
  // The compact picker is already under the active set's tab.
  const optionName =
    item.group === "f2l" ? item.name + " · " + item.family : name;
  const optionLabel =
    (practice ? "⚑ " : "") +
    optionName +
    (item.difficulty ? " · " + item.difficulty + "/5" : "");
  if (option.textContent !== optionLabel) option.textContent = optionLabel;
  if (id === activeId) {
    $("learned").checked = checkbox.checked;
    $("learned").setAttribute("aria-label", checkbox.title);
    $("pick").dataset.practice = String(practice);
  }
}

function updateProgress(groupId) {
  if (groupId === CUSTOM) return;
  let learned = 0,
    remaining = 0;
  for (const { id, group } of catalog.values()) {
    if (group !== groupId) continue;
    if (caseControls.get(id).checkbox.checked) learned++;
    else remaining++;
  }
  $(groupId + "LearnedCount").textContent = String(learned);
  $(groupId + "RemainingCount").textContent = String(remaining);
  const description = "Umím " + learned + ", zbývá " + remaining;
  $(groupId + "Total").title = description;
  $(groupId + "Total").setAttribute("aria-label", description);
}

function setLearned(id, checked) {
  caseControls.get(id).checkbox.checked = checked;
  saveFlag(id, "learned", checked);
  refreshCase(id);
  updateProgress(catalog.get(id).group);
}
function setPractice(id, marked) {
  caseControls.get(id).practice = marked;
  saveFlag(id, "practice", marked);
  refreshCase(id);
}
function selectCases(enabled) {
  selecting = enabled;
  if (selecting) run(0);
  $("library").classList.toggle("selecting", selecting);
  $("practice").setAttribute("aria-pressed", selecting);
  $("practice").title = selecting
    ? "Dokončit výběr"
    : "Označit algoritmy k procvičení";
  $("practiceHint").hidden = !selecting;
  $("pick").disabled = selecting;
  for (const id of caseControls.keys()) refreshCase(id);
}
$("practice").onclick = () => selectCases(!selecting);
$("learned").onchange = () => setLearned(activeId, $("learned").checked);

function draw() {
  const f2l = catalog.get(activeId).group === "f2l";
  const focus = f2l ? $("focusPair").checked : $("pair").checked;
  const slot = !f2l && focus ? $("slot").value : null;
  paint({
    cv,
    ctx,
    ts,
    states,
    pos,
    yaw,
    pitch,
    split,
    dual,
    slot,
    maskLastLayer: f2l && focus,
  });
}
let ts,
  states,
  pos = 0,
  mode = 0,
  last = 0,
  repeat = false,
  wait = 0,
  lastLayerDual = true,
  dual,
  split,
  yaw,
  pitch,
  drag;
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
  $("bar").style.setProperty("--progress", (100 * i) / ts.length + "%");
  const group = catalog.get(activeId).group;
  const done =
    group === "f2l" ? "Pár vložen" : group === "oll" ? "OLL hotovo" : "Složeno";
  $("count").textContent =
    pos === ts.length
      ? `${done} · ${ts.length} / ${ts.length}`
      : `Tah ${i + 1} z ${ts.length}`;
  $("prev").disabled = pos <= 0;
  $("next").disabled = pos >= ts.length;
  const list = $("moves");
  Array.from(list.children).forEach((el, j) => {
    el.className = j === i ? "active" : j < i ? "done" : "";
    if (j === i && !list.hidden) {
      if (el.offsetTop < list.scrollTop) list.scrollTop = el.offsetTop;
      else if (
        el.offsetTop + el.offsetHeight >
        list.scrollTop + list.clientHeight
      )
        list.scrollTop = el.offsetTop + el.offsetHeight - list.clientHeight;
    }
  });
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
function resetView() {
  split = 0.6;
  // Ja is left-handed. Show the front-left corner without rotating the model.
  yaw = -0.62 + (activeId === "pll/Ja" ? Math.PI / 2 : 0);
  pitch = 0.54;
}
function showGroup(group) {
  if (activeGroup === group) return;
  if (selecting) selectCases(false);
  activeGroup = group;
  setDual(group !== "f2l" && lastLayerDual);
  $("library").dataset.group = group;
  for (const set of sets)
    $(set.id).setAttribute("aria-pressed", set.id === group);
  const visible = [];
  for (const item of catalog.values()) {
    if (item.group === group || item.id === CUSTOM)
      visible.push(caseControls.get(item.id));
  }
  $("cases").replaceChildren(...visible.map((c) => c.tile));
  $("cases").scrollTop = 0;
  $("pick").replaceChildren(...visible.map((c) => c.option));
  choose(lastCase.get(group));
}

function choose(id) {
  const item = catalog.get(id);
  activeId = id;
  if (id !== CUSTOM) lastCase.set(item.group, id);
  const f2l = item.group === "f2l";
  $("pairTools").hidden = f2l;
  $("f2lTools").hidden = !f2l;
  $("solutions").hidden = !f2l;
  $("variants").replaceChildren();
  const choices = [
    item.algorithm,
    ...(item.alternatives ?? []).map((a) => a.algorithm),
  ].map(parse);
  if (f2l) {
    choices.forEach((turns, i) => {
      const button = document.createElement("button");
      const rank = document.createElement("span");
      rank.textContent = String(i + 1);
      const length = moveCount(turns.length);
      button.append(rank, length);
      button.title =
        (i === 0 ? "Doporučená varianta 1" : "Varianta " + (i + 1)) +
        " · " +
        length;
      button.setAttribute("aria-label", button.title);
      button.onclick = () => loadVariant(turns, i);
      $("variants").append(button);
    });
  }
  resetView();
  loadVariant(choices[0], 0);
  $("name").textContent = item.label;
  $("family").textContent = item.family ?? "";
  const difficulty = $("difficulty");
  difficulty.hidden = !item.difficulty;
  if (item.difficulty) {
    const score = item.difficulty + "/5";
    difficulty.dataset.level = String(item.difficulty);
    $("difficultyScore").textContent = score;
    difficulty.title =
      "Obtížnost zapamatování " + score + " · Zobrazit vysvětlení";
    difficulty.setAttribute("aria-label", difficulty.title);
  }
  $("pickedPreview").hidden = id === CUSTOM;
  if (id !== CUSTOM) paintPreview($("pickedPreview"), states[0], item.group);
  $("pick").value = id;
  for (const caseId of caseControls.keys()) refreshCase(caseId);
}

function moveCount(n) {
  return n + (n === 1 ? " tah" : n < 5 ? " tahy" : " tahů");
}

function loadVariant(turns, index) {
  ts = turns;
  states = frames(ts, caseControls.get(activeId).initial);
  Array.from($("variants").children).forEach((button, i) => {
    button.setAttribute("aria-pressed", index === i);
  });
  $("moves").replaceChildren(
    ...ts.map((t, i) => {
      let b = document.createElement("button");
      b.textContent = t;
      b.title = "Tah " + (i + 1) + " · " + t;
      b.onclick = () => seek(i);
      return b;
    }),
  );
  $("bar").max = ts.length;
  seek(0);
}
function add(item) {
  const option = new Option(item.label, item.id);
  const b = document.createElement("button");
  if (item.difficulty) {
    b.dataset.level = String(item.difficulty);
    const number = document.createElement("span");
    number.textContent = item.name;
    b.append(number);
  } else b.textContent = item.name;
  let initial;
  if (item.id !== CUSTOM) {
    const preview = document.createElement("canvas");
    preview.setAttribute("aria-hidden", "true");
    initial = initialState(
      parse(item.algorithm),
      item.setup && parse(item.setup),
    );
    paintPreview(preview, initial, item.group);
    b.prepend(preview);
  }
  b.dataset.id = item.id;
  b.onclick = () => {
    if (!selecting) return choose(item.id);
    setPractice(item.id, !caseControls.get(item.id).practice);
  };

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "learned";
  checkbox.title = "Umím " + item.label;
  checkbox.setAttribute("aria-label", checkbox.title);
  checkbox.checked = loadFlag(item.id, "learned");
  checkbox.onchange = () => setLearned(item.id, checkbox.checked);
  const tile = document.createElement("div");
  tile.className = item.id === CUSTOM ? "case custom" : "case";
  tile.append(b, checkbox);
  caseControls.set(item.id, {
    tile,
    initial,
    button: b,
    checkbox,
    option,
    practice: loadFlag(item.id, "practice"),
  });

  if (item.id === CUSTOM) {
    $("cases").append(tile);
    $("pick").add(option);
  }
}
$("pick").onchange = (e) => choose(e.target.value);
$("bar").oninput = (e) => seek(+e.target.value);
function setDual(enabled) {
  dual = enabled;
  $("dual").setAttribute("aria-pressed", dual);
  $("dual").title = dual ? "Vypnout dvojitý pohled" : "Zapnout dvojitý pohled";
  cv.setAttribute(
    "aria-label",
    dual
      ? "Dva otočné pohledy na stejnou kostku z protilehlých stran"
      : "Otočná 3D kostka",
  );
}
$("dual").onclick = () => {
  setDual(!dual);
  if (activeGroup !== "f2l") lastLayerDual = dual;
  draw();
};
$("home").onclick = () => {
  resetView();
  update();
};
$("focusPair").onchange = draw;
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
    let dt =
      (Math.max(0, Math.min(60, now - last)) * Number($("speed").value)) / 540;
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
  if (!e.isPrimary || e.button !== 0) return;
  if (dual) {
    const { left, width } = cv.getBoundingClientRect();
    split = e.clientX < left + width * split ? 0.6 : 0.4;
    draw();
  }
  drag = [e.clientX, e.clientY];
  cv.setPointerCapture(e.pointerId);
};
cv.onpointermove = (e) => {
  if (!drag || !e.isPrimary) return;
  yaw += (e.clientX - drag[0]) * 0.012;
  pitch = Math.max(
    -1.55,
    Math.min(1.55, pitch + (e.clientY - drag[1]) * 0.012),
  );
  drag = [e.clientX, e.clientY];
  draw();
};
cv.onlostpointercapture = () => (drag = null);
$("hint").onclick = () => {
  const item = catalog.get(activeId);
  run(0);
  $("hintTitle").textContent = item.label + " · " + item.family;
  $("hintText").textContent = item.hint;
  $("hintOrder").textContent = item.order + ".";
  $("hintMinimum").textContent = moveCount(item.minHTM);
  hintDialog.showModal();
};
$("closeHint").onclick = () => hintDialog.close();
$("difficulty").onclick = () => {
  const item = catalog.get(activeId);
  if (!item.difficulty) return;
  run(0);
  $("difficultyTitle").textContent = item.label + " · " + item.family;
  $("difficultyLabel").textContent =
    item.difficultyLabel + " · " + item.difficulty + "/5";
  $("difficultyReason").textContent = item.difficultyReason;
  difficultyDialog.dataset.level = String(item.difficulty);
  difficultyDialog.showModal();
};
$("closeDifficulty").onclick = () => difficultyDialog.close();
$("edit").onclick = () => {
  if (selecting) selectCases(false);
  run(0);
  input.value = ts.join(" ");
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
  else if (catalog.get(CUSTOM).algorithm !== item.algorithm) {
    setLearned(CUSTOM, false);
    setPractice(CUSTOM, false);
  }
  catalog.set(CUSTOM, item);
  choose(CUSTOM);
  dlg.close();
};
function onKey(e) {
  if (difficultyDialog.open || hintDialog.open) return;
  if (selecting) {
    if (e.key === "Escape" && !$("menu").open && !dlg.open) {
      selectCases(false);
      $("practice").focus();
    }
    return;
  }
  if (
    $("menu").open ||
    e.defaultPrevented ||
    dlg.open ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey ||
    e.target.isContentEditable ||
    ["INPUT", "SELECT", "BUTTON", "TEXTAREA", "A"].includes(e.target.tagName)
  )
    return;
  if (e.code === "Space") {
    e.preventDefault();
    if (!e.repeat) $("play").click();
  }
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
    e.preventDefault();
    step(e.key === "ArrowRight" ? 1 : -1);
  }
}
function onVisibilityChange() {
  if (document.hidden) run(0);
}
const canvasSize = new ResizeObserver(draw);
export function activate() {
  if (!activeId) {
    catalog.forEach(add);
    for (const set of sets) {
      $(set.id).onclick = () => showGroup(set.id);
      updateProgress(set.id);
    }
    showGroup("pll");
  } else update();
  canvasSize.observe(cv);
  document.addEventListener("keydown", onKey);
  document.addEventListener("visibilitychange", onVisibilityChange);
}
export function deactivate() {
  if (selecting) selectCases(false);
  run(0);
  drag = null;
  if (dlg.open) dlg.close();
  if (difficultyDialog.open) difficultyDialog.close();
  if (hintDialog.open) hintDialog.close();
  canvasSize.disconnect();
  document.removeEventListener("keydown", onKey);
  document.removeEventListener("visibilitychange", onVisibilityChange);
}
$("show").onchange = () => {
  $("moves").hidden = !$("show").checked;
  update();
};
