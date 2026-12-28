import { move, rot } from "./cube.js";
import { $, palette } from "./ui.js";

// Top view of a PLL case. The four strips show the actual side stickers.
export function paintPreview(canvas, state) {
  canvas.width = canvas.height = 96;
  const ctx = canvas.getContext("2d");
  function sticker(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - h / 2, w, h, 2);
    ctx.fill();
  }
  for (const piece of state) {
    const [x, y, z] = piece.p;
    if (y !== 1) continue;
    const cx = 48 + 23 * x,
      cy = 48 + 23 * z;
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

export function paint({ cv, ctx, ts, states, pos, yaw, pitch, split = 0.6 }) {
  const slot = $("pair").checked ? $("slot").value : null;
  const w = cv.clientWidth,
    h = cv.clientHeight,
    r = Math.min(devicePixelRatio, 2);
  if (!w || !h) return;
  if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) {
    cv.width = Math.round(w * r);
    cv.height = Math.round(h * r);
  }
  ctx.setTransform(r, 0, 0, r, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const i = Math.floor(pos),
    f = pos - i,
    phase = 0.5 - 0.5 * Math.cos(Math.PI * f);
  const state = f ? move(states[i], ts[i], phase) : states[i];

  // A 60/40 split gives 120% and 80% of the equal-size view.
  // Fit both to the same height limit so even a tilted corner stays visible.
  const base = Math.min((w / 2) * 0.178, h / (1.2 * 5.5)) * r;
  function drawAt(x, angle, share) {
    const scale = base * 2 * share;
    ctx.setTransform(scale, 0, 0, -scale, x * r, (h * r) / 2);
    paintView(ctx, state, angle, pitch, slot);
  }
  drawAt((w * split) / 2, yaw, split);
  drawAt((w * (1 + split)) / 2, yaw + Math.PI, 1 - split);
}

function paintView(ctx, state, yaw, pitch, slot) {
  const faces = [];
  const view = (v) => rot(rot(v, 1, yaw), 0, pitch);
  for (const o of state) {
    let p = view(o.p),
      b = o.basis.map(view),
      [x, y, z] = o.home,
      fade = slot !== null && !(y <= 0 && [x, z].join() === slot);
    for (let a = 0; a < 3; a++) {
      let n = b[a],
        sign = Math.sign(n[2]);
      if (Math.abs(n[2]) < 0.001) continue;
      let center = p.map((v, k) => v + 0.498 * sign * n[k]),
        u = b[(a + 1) % 3],
        v = b[(a + 2) % 3];
      faces.push({
        center,
        u,
        v,
        fill:
          o.home[a] === sign
            ? fade
              ? "#485059"
              : palette[a][(sign + 1) / 2]
            : null,
        light: Math.abs(n[2]),
      });
    }
  }
  for (let { center: c, u, v, fill, light } of faces.sort(
    (a, b) => a.center[2] - b.center[2],
  )) {
    ctx.save();
    ctx.transform(u[0], u[1], v[0], v[1], c[0], c[1]);
    ctx.fillStyle = "#0a0c10";
    ctx.beginPath();
    ctx.roundRect(-0.503, -0.503, 1.006, 1.006, 0.045);
    ctx.fill();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.roundRect(-0.456, -0.456, 0.912, 0.912, 0.09);
      ctx.fill();
      ctx.fillStyle = "rgba(0,0,0," + 0.12 * (1 - light) + ")";
      ctx.fill();
      ctx.strokeStyle = "#ffffff38";
      ctx.lineWidth = 0.014;
      ctx.stroke();
    }
    ctx.restore();
  }
}
