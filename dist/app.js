(() => {
  // src/cube.js
  var defs = {
    R: [0, 1, -1],
    L: [0, -1, 1],
    U: [1, 1, -1],
    D: [1, -1, 1],
    F: [2, 1, -1],
    B: [2, -1, 1],
    M: [0, 0, 1],
    E: [1, 0, 1],
    S: [2, 0, -1],
    x: [0, null, -1],
    y: [1, null, -1],
    z: [2, null, -1]
  };
  function parse(str) {
    if (typeof str !== "string" || str.length > 4096)
      throw Error("Limit z\xE1pisu je 4096 znak\u016F.");
    const s = str.replace(/[’′]/g, "'").replace(/\s/g, "");
    let i = 0;
    function group(depth) {
      if (depth > 7) throw Error("P\u0159\xEDli\u0161 mnoho vno\u0159en\xFDch z\xE1vorek.");
      const out = [];
      while (i < s.length && s[i] !== ")") {
        if (s[i] === "(") {
          i++;
          const part = group(depth + 1);
          if (s[i++] !== ")") throw Error("Chyb\xED uzav\xEDrac\xED z\xE1vorka.");
          const digits = s.slice(i).match(/^\d+/)?.[0] || "";
          i += digits.length;
          const times = Number(digits || 1);
          if (!times || times > 100)
            throw Error("Po\u010Det opakov\xE1n\xED mus\xED b\xFDt 1 a\u017E 100.");
          if (out.length + times * part.length > 300)
            throw Error("Limit je 300 tah\u016F.");
          for (let j = 0; j < times; j++) out.push(...part);
        } else {
          const t = s.slice(i).match(/^(?:[RLUDFB]w?|[rludfbMESxyz])2?'?/)?.[0];
          if (!t) throw Error("Neplatn\xFD tah u \u201E" + s.slice(i, i + 6) + "\u201C.");
          out.push(t);
          i += t.length;
        }
        if (out.length > 300) throw Error("Limit je 300 tah\u016F.");
      }
      if (!out.length) throw Error("Zadej alespo\u0148 jeden tah.");
      return out;
    }
    const result = group(0);
    if (i !== s.length) throw Error("P\u0159eb\xFDv\xE1 uzav\xEDrac\xED z\xE1vorka.");
    return result;
  }
  function rot(v, a, t) {
    let b = (a + 1) % 3, c = (a + 2) % 3, w = [...v];
    w[b] = v[b] * Math.cos(t) - v[c] * Math.sin(t);
    w[c] = v[c] * Math.cos(t) + v[b] * Math.sin(t);
    return w;
  }
  function start() {
    let pieces = [];
    for (let x = -1; x <= 1; x++)
      for (let y = -1; y <= 1; y++)
        for (let z = -1; z <= 1; z++)
          pieces.push({
            p: [x, y, z],
            basis: [
              [1, 0, 0],
              [0, 1, 0],
              [0, 0, 1]
            ],
            home: [x, y, z]
          });
    return pieces;
  }
  function move(state, t, f = 1) {
    let [a, l, d] = defs[t[0]] || defs[t[0].toUpperCase()], wide = t.includes("w") || /[rludfb]/.test(t[0]);
    let angle = f * d * (t.includes("'") ? -1 : 1) * (t.includes("2") ? Math.PI : Math.PI / 2);
    function spin(v) {
      let r = rot(v, a, angle);
      return Number.isInteger(f) ? r.map(Math.round) : r;
    }
    return state.map(
      (o) => l === null || o.p[a] === l || wide && o.p[a] === 0 ? { ...o, p: spin(o.p), basis: o.basis.map(spin) } : o
    );
  }
  function frames(ts2) {
    let s = start(), arr = [];
    for (let t of [...ts2].reverse()) s = move(s, t, -1);
    arr.push(s);
    for (let t of ts2) arr.push(s = move(s, t));
    return arr;
  }

  // src/catalog.js
  var pll = Object.freeze({
    Ua: "M2 U M U2 M' U M2",
    Ub: "M2 U' M U2 M' U' M2",
    H: "M2 U' M2 U2 M2 U' M2",
    Z: "M2 U' M2 U' M' U2 M2 U2 M' U2",
    Aa: "x R' U R' D2 R U' R' D2 R2 x'",
    Ab: "x R2 D2 R U R' D2 R U' R x'",
    E: "x' R U' R' D R U R' D' R U R' D R U' R' D' x",
    T: "R U R' U' R' F R2 U' R' U' R U R' F'",
    Ja: "L' U' L F L' U' L U L F' L2 U L",
    Jb: "R U R' F' R U R' U' R' F R2 U' R' U'",
    Ra: "R U R' F' R U2 R' U2 R' F R U R U2 R'",
    Rb: "R' U2 R U2 R' F R U R' U' R' F' R2",
    F: "R' U' F' R U R' U' R' F R2 U' R' U' R U R' U R",
    Y: "F R U' R' U' R U R' F' R U R' U' R' F R F'",
    V: "R' U R' U' R D' R' D R' U D' R2 U' R2 D R2",
    Na: "R U R' U R U R' F' R U R' U' R' F R2 U' R' U2 R U' R'",
    Nb: "R' U L' U2 R U' L R' U L' U2 R U' L",
    Ga: "R2 U R' U R' U' R U' R2 D U' R' U R D'",
    Gb: "R' U' R U D' R2 U R' U R U' R U' R2 D",
    Gc: "R2 F2 R U2 R U2 R' F R U R' U' R' F R2",
    Gd: "R U R' U' D R2 U' R U' R' U R' U R2 D'"
  });
  var sets = [{ id: "pll", label: "PLL", cases: pll }];
  function createCatalog(groups = sets) {
    const entries = /* @__PURE__ */ new Map();
    for (const group of groups) {
      for (const [name, algorithm] of Object.entries(group.cases)) {
        const id = group.id + "/" + name;
        if (entries.has(id)) throw Error("Duplicate case " + id);
        entries.set(id, {
          id,
          group: group.id,
          name,
          label: group.id === "pll" ? name + " perm" : name,
          algorithm
        });
      }
    }
    return entries;
  }

  // src/ui.js
  var $ = (id) => document.getElementById(id);
  var palette = [
    ["#ff424e", "#ff8826"],
    ["#fafaff", "#ffdf32"],
    ["#3582ff", "#09cd83"]
  ];

  // src/renderer.js
  function paintPreview(canvas, state) {
    canvas.width = canvas.height = 96;
    const ctx2 = canvas.getContext("2d");
    function sticker(x, y, w, h, color) {
      ctx2.fillStyle = color;
      ctx2.beginPath();
      ctx2.roundRect(x - w / 2, y - h / 2, w, h, 2);
      ctx2.fill();
    }
    for (const piece of state) {
      const [x, y, z] = piece.p;
      if (y !== 1) continue;
      const cx = 48 + 23 * x, cy = 48 + 23 * z;
      sticker(cx, cy, 20, 20, "#b8bec7");
      for (const axis of [0, 2]) {
        const sign = piece.p[axis];
        if (!sign) continue;
        const original = piece.basis.findIndex((v) => v[axis] !== 0);
        const color = palette[original][piece.home[original] === 1 ? 1 : 0];
        if (axis === 0) sticker(48 + sign * 42, cy, 10, 20, color);
        else sticker(cx, 48 + sign * 42, 20, 10, color);
      }
    }
  }
  function paint({ cv: cv2, ctx: ctx2, ts: ts2, states: states2, pos: pos2, yaw: yaw2, pitch: pitch2 }) {
    const showPair = $("pair").checked, slot = $("slot").value;
    let w = cv2.clientWidth, h = cv2.clientHeight, r = Math.min(devicePixelRatio, 2), scale = Math.min(w, h) * 0.17;
    if (cv2.width !== Math.round(w * r) || cv2.height !== Math.round(h * r)) {
      cv2.width = Math.round(w * r);
      cv2.height = Math.round(h * r);
    }
    ctx2.setTransform(r, 0, 0, r, 0, 0);
    ctx2.clearRect(0, 0, w, h);
    let i = Math.floor(pos2), f = pos2 - i, phase = 0.5 - 0.5 * Math.cos(Math.PI * f);
    let s = f ? move(states2[i], ts2[i], phase) : states2[i], faces = [];
    let view = (v) => rot(rot(v, 1, yaw2), 0, pitch2);
    for (let o of s) {
      let p = view(o.p), b = o.basis.map(view), [x, y, z] = o.home, fade = showPair && !(y <= 0 && [x, z].join() === slot);
      for (let a = 0; a < 3; a++) {
        let n = b[a], sign = Math.sign(n[2]);
        if (Math.abs(n[2]) < 1e-3) continue;
        let center = p.map((v2, k) => v2 + 0.498 * sign * n[k]), u = b[(a + 1) % 3], v = b[(a + 2) % 3];
        faces.push({
          center,
          u,
          v,
          fill: o.home[a] === sign ? fade ? "#485059" : palette[a][(sign + 1) / 2] : null,
          light: Math.abs(n[2])
        });
      }
    }
    ctx2.setTransform(scale * r, 0, 0, -scale * r, w * r / 2, h * r / 2);
    for (let { center: c, u, v, fill, light } of faces.sort(
      (a, b) => a.center[2] - b.center[2]
    )) {
      ctx2.save();
      ctx2.transform(u[0], u[1], v[0], v[1], c[0], c[1]);
      ctx2.fillStyle = "#0a0c10";
      ctx2.beginPath();
      ctx2.roundRect(-0.503, -0.503, 1.006, 1.006, 0.045);
      ctx2.fill();
      if (fill) {
        ctx2.fillStyle = fill;
        ctx2.beginPath();
        ctx2.roundRect(-0.456, -0.456, 0.912, 0.912, 0.09);
        ctx2.fill();
        ctx2.fillStyle = "rgba(0,0,0," + 0.12 * (1 - light) + ")";
        ctx2.fill();
        ctx2.strokeStyle = "#ffffff38";
        ctx2.lineWidth = 0.014;
        ctx2.stroke();
      }
      ctx2.restore();
    }
  }

  // src/player.js
  var cv = $("cube");
  var ctx = cv.getContext("2d");
  var dlg = $("editor");
  var input = $("notation");
  var catalog = createCatalog();
  var activeId;
  var pendingFrame;
  var CUSTOM = "custom";
  var caseControls = /* @__PURE__ */ new Map();
  var learnedKey = (id) => "tpt.learned.v1." + id;
  function setLearned(id, checked) {
    caseControls.get(id).checkbox.checked = checked;
    if (id === activeId) $("learned").checked = checked;
    if (id === CUSTOM) return;
    try {
      const key = learnedKey(id);
      if (checked) localStorage.setItem(key, "1");
      else localStorage.removeItem(key);
    } catch {
      $("saveWarning").hidden = false;
    }
  }
  $("learned").onchange = () => setLearned(activeId, $("learned").checked);
  function draw() {
    paint({ cv, ctx, ts, states, pos, yaw, pitch });
  }
  var ts;
  var states;
  var pos = 0;
  var mode = 0;
  var last = 0;
  var repeat = false;
  var wait = 0;
  var yaw = -0.62;
  var pitch = 0.54;
  var drag;
  var icons = {
    reset: "M4 5H7V19H4ZM20 5V19L8 12Z",
    prev: "M19 5V19L8 12ZM5 5H7V19H5Z",
    next: "M5 5V19L16 12ZM17 5H19V19H17Z",
    play: "M6 3L21 12L6 21Z",
    pause: "M5 4H10V20H5ZM14 4H19V20H14Z",
    loop: "M7 5H17V2L22 6L17 10V7H7Q4 7 4 10V12H2V10Q2 5 7 5M17 19H7V22L2 18L7 14V17H17Q20 17 20 14V12H22V14Q22 19 17 19"
  };
  function icon(id, k = id) {
    $(id).innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + icons[k] + '"/></svg>';
    $(id).setAttribute("aria-label", $(id).title);
  }
  ["prev", "next", "play", "reset", "loop"].forEach((x) => icon(x));
  function update() {
    let i = Math.floor(pos);
    $("bar").value = i;
    $("bar").style.setProperty("--progress", 100 * i / ts.length + "%");
    $("count").textContent = pos === ts.length ? "Slo\u017Eeno \xB7 " + ts.length + " / " + ts.length : "Tah " + (i + 1) + " z " + ts.length;
    $("prev").disabled = pos <= 0;
    $("next").disabled = pos >= ts.length;
    const list = $("moves");
    Array.from(list.children).forEach((el, j) => {
      el.className = j === i ? "active" : j < i ? "done" : "";
      if (j === i && !list.hidden) {
        if (el.offsetTop < list.scrollTop) list.scrollTop = el.offsetTop;
        else if (el.offsetTop + el.offsetHeight > list.scrollTop + list.clientHeight)
          list.scrollTop = el.offsetTop + el.offsetHeight - list.clientHeight;
      }
    });
    draw();
  }
  function schedule() {
    if (mode && pendingFrame === void 0)
      pendingFrame = requestAnimationFrame(tick);
  }
  function run(m) {
    if (pendingFrame !== void 0) {
      cancelAnimationFrame(pendingFrame);
      pendingFrame = void 0;
    }
    mode = m;
    schedule();
    wait = 0;
    $("play").title = m ? "Pozastavit" : "P\u0159ehr\xE1t";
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
    ts = parse(item.algorithm);
    states = frames(ts);
    $("name").textContent = item.label;
    $("pick").value = id;
    const { checkbox } = caseControls.get(id);
    $("learned").checked = checkbox.checked;
    $("learned").setAttribute("aria-label", checkbox.title);
    for (const [caseId, { button }] of caseControls)
      button.setAttribute("aria-pressed", caseId === id);
    $("moves").replaceChildren(
      ...ts.map((t, i) => {
        let b = document.createElement("button");
        b.textContent = t;
        b.title = "Tah " + (i + 1) + " \xB7 " + t;
        b.onclick = () => seek(i);
        return b;
      })
    );
    $("bar").max = ts.length;
    yaw = -0.62;
    pitch = 0.54;
    seek(0);
  }
  function add(item) {
    $("pick").add(new Option(item.label, item.id));
    const b = document.createElement("button");
    b.title = item.label;
    b.textContent = item.name;
    if (item.group === "pll") {
      const preview = document.createElement("canvas");
      preview.setAttribute("aria-hidden", "true");
      paintPreview(preview, frames(parse(item.algorithm))[0]);
      b.prepend(preview);
    }
    b.dataset.id = item.id;
    b.onclick = () => choose(item.id);
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "learned";
    checkbox.title = "Um\xEDm " + item.label;
    checkbox.setAttribute("aria-label", checkbox.title);
    if (item.id !== CUSTOM) {
      try {
        checkbox.checked = localStorage.getItem(learnedKey(item.id)) === "1";
      } catch {
        $("saveWarning").hidden = false;
      }
    }
    checkbox.onchange = () => setLearned(item.id, checkbox.checked);
    caseControls.set(item.id, { button: b, checkbox });
    const tile = document.createElement("div");
    tile.className = item.id === CUSTOM ? "case custom" : "case";
    tile.append(b, checkbox);
    $("cases").append(tile);
  }
  $("pick").onchange = (e) => choose(e.target.value);
  $("bar").oninput = (e) => seek(+e.target.value);
  $("home").onclick = () => {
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
  var target;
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
    pendingFrame = void 0;
    if (mode && now >= wait) {
      let dt = Math.max(0, Math.min(60, now - last)) * Number($("speed").value) / 540;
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
    drag = [e.clientX, e.clientY];
    cv.setPointerCapture(e.pointerId);
  };
  cv.onpointermove = (e) => {
    if (!drag) return;
    yaw += (e.clientX - drag[0]) * 0.012;
    pitch = Math.max(
      -1.55,
      Math.min(1.55, pitch + (e.clientY - drag[1]) * 0.012)
    );
    drag = [e.clientX, e.clientY];
    draw();
  };
  cv.onlostpointercapture = () => drag = null;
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
      name: "Vlastn\xED",
      label: "Vlastn\xED",
      group: CUSTOM,
      algorithm: turns.join(" ")
    };
    if (!catalog.has(CUSTOM)) add(item);
    else if (catalog.get(CUSTOM).algorithm !== item.algorithm)
      setLearned(CUSTOM, false);
    catalog.set(CUSTOM, item);
    choose(CUSTOM);
    dlg.close();
  };
  function onKey(e) {
    if ($("menu").open || e.defaultPrevented || dlg.open || e.altKey || e.ctrlKey || e.metaKey || e.target.isContentEditable || ["INPUT", "SELECT", "BUTTON", "TEXTAREA", "A"].includes(e.target.tagName))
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
  var canvasSize = new ResizeObserver(draw);
  function activate() {
    if (!activeId) {
      $("total").textContent = catalog.size;
      catalog.forEach(add);
      choose("pll/Rb");
    } else update();
    canvasSize.observe(cv);
    document.addEventListener("keydown", onKey);
    document.addEventListener("visibilitychange", onVisibilityChange);
  }
  function deactivate() {
    run(0);
    drag = null;
    if (dlg.open) dlg.close();
    canvasSize.disconnect();
    document.removeEventListener("keydown", onKey);
    document.removeEventListener("visibilitychange", onVisibilityChange);
  }
  $("show").onchange = () => {
    $("moves").hidden = !$("show").checked;
    update();
  };

  // src/app.js
  var menu = $("menu");
  var links = document.querySelectorAll("nav a");
  var pages = {
    "#domu": { section: $("landing"), title: "Dom\u016F" },
    "#algoritmy": {
      section: $("training"),
      title: "U\u010Den\xED algoritm\u016F",
      activate,
      deactivate
    }
  };
  var current;
  function showPage() {
    const page = pages[location.hash] ?? pages["#domu"];
    if (menu.open) menu.close();
    if (current === page) return;
    if (current) {
      current.deactivate?.();
      current.section.hidden = true;
    }
    page.section.hidden = false;
    page.activate?.();
    document.title = page.title + " \xB7 Tah po tahu";
    for (const link of links) {
      if (pages[link.hash] === page) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
    if (current) {
      page.section.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
    current = page;
  }
  $("openMenu").onclick = () => menu.showModal();
  $("closeMenu").onclick = () => menu.close();
  menu.onclick = (event) => {
    if (event.target.closest("a") || event.clientX > menu.getBoundingClientRect().right)
      menu.close();
  };
  window.addEventListener("hashchange", showPage);
  showPage();
})();
