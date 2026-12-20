import { move, rot } from "./cube.js";
import { angleOf } from "./technique.js";
import { lessons } from "./lessons.js";
import { $, palette } from "./ui.js";
export const faceViews = {
  U: ["Shora", "vzadu", [1, 0, 0], [0, 0, 1], 0, 1.26],
  D: ["Zespodu", "vpředu", [1, 0, 0], [0, 0, -1], 0, -1.26],
  F: ["Zepředu", "nahoře", [1, 0, 0], [0, -1, 0], -0.15, 0.18],
  R: ["Zprava", "nahoře", [0, 0, -1], [0, -1, 0], -1.28, 0.15],
  L: ["Zleva", "nahoře", [0, 0, 1], [0, -1, 0], 1.28, 0.15],
  M: ["Zprava · střed", "nahoře", [0, 0, -1], [0, -1, 0], -2.51, -0.75],
};
const dot = (a, b) => a.reduce((s, v, j) => s + v * b[j], 0);
const clamp = (v) => Math.max(0, Math.min(1, v));
export function turnPhase(f, guide, guideOn) {
  const ease = (x) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(x));
  if (!guideOn) return ease(f);
  if (guide?.split) {
    return f < 0.5
      ? 0.5 * ease((f - 0.08) / 0.37)
      : 0.5 + 0.5 * ease((f - 0.56) / 0.4);
  }
  return ease((f - 0.13) / 0.84);
}
function trail(c, points, f, size) {
  const end = points.at(-1),
    p = points.at(-3),
    a = Math.atan2(end[1] - p[1], end[0] - p[0]);
  const marker = points[Math.round(f * (points.length - 1))];
  const line = (paint, width) => {
    c.strokeStyle = paint;
    c.lineWidth = width;
    c.beginPath();
    for (const [x, y] of points) c.lineTo(x, y);
    c.stroke();
    c.beginPath();
    for (const s of [-1, 1]) {
      c.moveTo(...end);
      c.lineTo(
        end[0] - size * 1.14 * Math.cos(a + s * 0.6),
        end[1] - size * 1.14 * Math.sin(a + s * 0.6),
      );
    }
    c.stroke();
  };
  c.save();
  c.lineJoin = "round";
  c.lineCap = "round";
  line("#11151b", size * 0.84);
  line("#fff", size * 0.4);
  function circle([x, y], rad, fill, stroke) {
    c.fillStyle = fill;
    c.strokeStyle = stroke;
    c.lineWidth = size * 0.28;
    c.beginPath();
    c.arc(x, y, rad, 0, 2 * Math.PI);
    c.fill();
    c.stroke();
  }
  circle(points[0], size * 0.51, "#fff", "#11151b");
  circle(marker, size * 0.84, "#bdff54", "#101418");
  circle(marker, size * 0.25, "#101418", "#101418");
  c.restore();
}
export function drawContact(
  d,
  f,
  phase,
  view,
  scale,
  w,
  h,
  r,
  ctx,
  states,
  selected,
) {
  const [title, top, u, v] = faceViews[d.side];
  const angle = angleOf(d) / (d.split ? 2 : 1);
  const part = d.split ? (f < 0.5 ? 1 : 2) : 1;
  const fraction = d.split ? clamp(phase * 2 - (part - 1)) : phase;
  const point = d.side === "M" ? [0, -1, -1] : d.point;
  const path = Array.from({ length: 49 }, (_, k) =>
    rot(point, d.axis, (angle * k) / 48),
  );
  // The detail always shows the starting position of this stroke.
  const mini = $("mini"),
    c = mini.getContext("2d");
  c.setTransform(2, 0, 0, 2, 0, 0);
  c.clearRect(0, 0, 108, 108);
  const normal = d.side === "M" ? [1, 0, 0] : d.normal;
  const startState =
    part === 1
      ? states[d.step - 1]
      : move(
          states[d.step - 1],
          d.anim.slice(0, 1) + (d.anim.endsWith("'") ? "'" : ""),
        );
  for (let o of startState) {
    if (dot(o.p, normal) !== 1) continue;
    let a = o.basis.findIndex((b) => Math.abs(dot(b, normal)) === 1);
    const col = palette[a][(o.home[a] + 1) / 2];
    c.fillStyle = d.side === "M" ? "#46515b" : col;
    c.beginPath();
    c.roundRect(
      54 + dot(o.p, u) * 29 - 13.6,
      54 + dot(o.p, v) * 29 - 13.6,
      27.2,
      27.2,
      3.8,
    );
    c.fill();
  }
  if (d.side === "M") {
    c.strokeStyle = "#c4f86b";
    c.lineWidth = 1.4;
    c.setLineDash([3, 3]);
    c.strokeRect(7, 7, 94, 94);
    c.setLineDash([]);
  }
  trail(
    c,
    path.map((p) => [54 + dot(p, u) * 29, 54 + dot(p, v) * 29]),
    fraction,
    7.6,
  );
  const visible = view(d.normal)[2] > 0.22 && d.side !== "M";
  if (visible) {
    ctx.save();
    ctx.setTransform(r, 0, 0, r, 0, 0);
    trail(
      ctx,
      path.map((p) => {
        let q = view(p);
        return [w / 2 + scale * q[0], h / 2 - scale * q[1]];
      }),
      fraction,
      Math.min(13, scale * 0.21),
    );
    ctx.restore();
  } else if (d.side === "M") {
    // Show the actual contact on the moving DB sticker only while visible.
    const norm = view(rot(d.normal, 0, angle * fraction));
    if (norm[2] > 0.16) {
      const onFace = Array.from({ length: 49 }, (_, k) => k / 48).filter(
        (t) => view(rot(d.normal, 0, angle * t))[2] > 0.16,
      );
      const projected = onFace.map((t) => {
        const q = view(rot(d.point, 0, angle * t));
        return [w / 2 + scale * q[0], h / 2 - scale * q[1]];
      });
      if (projected.length > 16 && onFace[0] === 0) {
        ctx.save();
        ctx.setTransform(r, 0, 0, r, 0, 0);
        trail(
          ctx,
          projected,
          clamp(fraction / onFace.at(-1)),
          Math.min(11, scale * 0.18),
        );
        ctx.restore();
      } else {
        let p = view(rot(d.point, 0, angle * fraction));
        ctx.save();
        ctx.setTransform(r, 0, 0, r, 0, 0);
        ctx.fillStyle = "#bdff54";
        ctx.strokeStyle = "#101418";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(
          w / 2 + scale * p[0],
          h / 2 - scale * p[1],
          scale * 0.15,
          0,
          2 * Math.PI,
        );
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
  }
  const status =
    d.side === "M"
      ? "Dráha prostřední vrstvy v detailu"
      : visible
        ? "Tažením otočíš pohled"
        : "Místo dotyku je na odvrácené straně";
  if ($("drag").textContent !== status) $("drag").textContent = status;
  const key =
    selected +
    "-" +
    d.step +
    "-" +
    part +
    "-" +
    $("show").checked +
    "-" +
    d.anim;
  if ($("mini").dataset.key !== key) {
    $("mini").dataset.key = key;
    $("angle").textContent = title;
    $("edge").textContent = top;
    $("edge").hidden = top === "nahoře";
    $("stroke").textContent = d.split
      ? part +
        " / 2 · " +
        (part === 1 ? "pak " + d.label.split(" a ")[1] : "druhý cvrnk")
      : "";
    $("finger").textContent = d.split ? strokeName(d, part) : d.label;
    $("action").textContent = [
      part === 1 ? d.prep : "",
      d.split && part === 2 ? secondStroke(d) : d.description,
    ]
      .filter(Boolean)
      .join(" ");
    $("extra").textContent = $("show").checked ? d.note : "";
    $("extra").hidden = !$("extra").textContent;
    $("mobileNote").textContent = $("extra").textContent;
    $("mobileNote").hidden = $("extra").hidden;
  }
}
function secondStroke(d) {
  if (d.side === "F") return "Teď stáhni nový pravý horní roh prostředníčkem.";
  if (d.side === "M")
    return "Přitáhni novou spodní zadní hranu ještě jednou k sobě.";
  if (d.side === "D")
    return "Začni zase vzadu na stejné straně. Dotáhni spodek k sobě.";
  return "Ze stejného místa přitáhni nový zadní horní roh k sobě.";
}
function strokeName(d, part) {
  if (part === 1) return d.label.split(" a ")[0];
  const left = d.label.startsWith("Levý");
  return (left ? "Levý " : "Pravý ") + d.label.split(" a ")[1];
}
export function refreshGuide({ pos, plan, ts, guideOn, closeView }) {
  const i = Math.floor(pos),
    d = plan[i],
    complete = i === ts.length;
  $("mobileNote").hidden = true;
  $("coach").hidden = !guideOn;
  $("notes").hidden = !guideOn;
  $("guideToggle").setAttribute("aria-pressed", String(guideOn));
  $("guideToggle").classList.toggle("active", guideOn);
  if (!guideOn) {
    $("drag").textContent = "Tažením otočíš pohled";
    return;
  }
  $("mini").dataset.key = "";
  $("contact").hidden = !d?.side;
  $("zoom").hidden = !d?.side;
  $("zoom").textContent = closeView
    ? "Původní úhel"
    : d?.side === "M"
      ? "Ukázat zadní hranu"
      : "Pohled na tah";
  $("code").textContent = complete ? "✓" : $("show").checked ? d.t : "";
  $("code").hidden = !$("code").textContent;
  if (!d?.side) {
    $("drag").textContent = "Tažením otočíš pohled";
    $("finger").textContent = complete ? "Hotovo" : d.label;
    $("action").textContent = complete
      ? "Pusť si algoritmus znovu nebo vyber jiný případ."
      : d.description;
    $("extra").hidden = true;
    $("stroke").textContent = "";
  }
}
export function reference(name) {
  const lesson = lessons[name];
  $("advice").textContent = lesson
    ? lesson[3]
    : "Pro vlastní zápis používám základní techniky jednotlivých tahů. U širokých tahů a méně běžných pohybů se zobrazí jen animace.";
  $("source").hidden = !lesson;
  const support = {
    Aa: "CubeFreak uvádí u této varianty D2 dvakrát stejným prsteníčkem. Zde se můžeš naučit i střídání s malíčkem podle SpeedCubeShop.",
    Rb: "Mike Shi v popisu staršího návodu doporučuje obě ruce pro U2. Konkrétní pořadí levá a pak pravá je návrh pro tuto aplikaci.",
    T: "CubeFreak u tohoto zápisu doporučuje nechat levý palec vpředu.",
    Gc: "Směr úvodního R2 a protisměrných U2 vychází ze zápisu Cube Master. V odkazu od J Perma hledej Gc s F2.",
    Ab: "CubeFreak uvádí první R2 v opačném směru než R. To odpovídá pohybu palce shora dolů.",
    Ga: "J Perm zapisuje D a U′ jako jeden blok. Tady jsou pro snazší nácvik oddělené.",
    Gb: "J Perm spojuje U a D′ do jednoho bloku. Tady jsou pro nácvik oddělené.",
    Gd: "J Perm spojuje U′ a D do jednoho bloku. Tady jsou pro nácvik oddělené.",
    E: "Pro pravý prsteníček u D′ můžeš porovnat i další ukázku od M Cuberzz.",
    Ua: "Postup pro M U2 M′ vychází z popisu úchopu ve vláknu SpeedSolving.",
    Ub: "Postup pro M U2 M′ vychází z popisu úchopu ve vláknu SpeedSolving.",
  };
  $("evidence").textContent = support[name] || "";
  const more = {
    Rb: ["JhFxwjmtjGI", "Mike Shi · obě ruce u Rb"],
    Gc: ["vSOp5nAudys", "Cube Master · Gc"],
    E: ["I7i0LSdwarI&t=134s", "M Cuberzz · D′ pravou rukou"],
    Ga: ["nBMCuMiSFIg", "J Perm · G permutace"],
    Gb: ["JvqGU0UZPcE&t=310s", "J Perm · G permutace"],
    Gd: ["JvqGU0UZPcE&t=310s", "J Perm · G permutace"],
  };
  $("more").hidden = !more[name];
  if (more[name]) {
    $("more").href = "https://www.youtube.com/watch?v=" + more[name][0];
    $("more").textContent = more[name][1];
  }
  if (lesson) {
    const [video, sec, author] = lesson;
    $("source").href =
      "https://www.youtube.com/watch?v=" +
      video +
      (sec ? "&t=" + sec + "s" : "");
    $("source").textContent =
      author +
      " · " +
      (sec
        ? Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0")
        : "návod") +
      " na YouTube";
  }
  $("sourceInfo").textContent = lesson
    ? "Porovnal jsem zápis této varianty s popisem videa. Závěrečné dorovnání nebo rotace se mohou lišit. Konkrétní volba prstů a úchopu je doporučená, ne ověřená snímek po snímku."
    : "Prstoklad vlastní sekvence není ověřený.";
}
