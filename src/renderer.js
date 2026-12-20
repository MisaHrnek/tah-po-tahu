import { move, rot } from "./cube.js";
import { faceViews, turnPhase, drawContact } from "./guide.js";
import { $, palette } from "./ui.js";
export function paint({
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
}) {
  const showPair = $("pair").checked,
    slot = $("slot").value;
  let w = cv.clientWidth,
    h = cv.clientHeight,
    r = Math.min(devicePixelRatio, 2),
    scale = Math.min(w, h) * 0.177;
  if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) {
    cv.width = Math.round(w * r);
    cv.height = Math.round(h * r);
  }
  ctx.setTransform(r, 0, 0, r, 0, 0);
  ctx.clearRect(0, 0, w, h);
  let i = Math.floor(pos),
    f = pos - i,
    d = plan[i],
    phase = turnPhase(f, d, guideOn);
  let s = f ? move(states[i], guideOn ? d.anim : ts[i], phase) : states[i],
    faces = [];
  let [az, el] =
    guideOn && closeView && d?.side ? faceViews[d.side].slice(4) : [yaw, pitch];
  let view = (v) => rot(rot(v, 1, az), 0, el);
  for (let o of s) {
    let p = view(o.p),
      b = o.basis.map(view),
      [x, y, z] = o.home,
      fade = showPair && !(y <= 0 && [x, z].join() === slot);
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
  ctx.setTransform(scale * r, 0, 0, -scale * r, (w * r) / 2, (h * r) / 2);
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
  if (guideOn && d?.side)
    drawContact(d, f, phase, view, scale, w, h, r, ctx, states, selected);
}
