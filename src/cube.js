// Right-handed coordinates: +x right, +y up, +z front.
// Turn definition = [axis, layer (null for entire cube), quarter-turn sign].
export const defs = {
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
  z: [2, null, -1],
};

export function parse(str) {
  if (typeof str !== "string" || str.length > 4096)
    throw Error("Limit zápisu je 4096 znaků.");
  const s = str.replace(/[’′]/g, "'").replace(/\s/g, "");
  let i = 0;
  function group(depth) {
    if (depth > 7) throw Error("Příliš mnoho vnořených závorek.");
    const out = [];
    while (i < s.length && s[i] !== ")") {
      if (s[i] === "(") {
        i++;
        const part = group(depth + 1);
        if (s[i++] !== ")") throw Error("Chybí uzavírací závorka.");
        const digits = s.slice(i).match(/^\d+/)?.[0] || "";
        i += digits.length;
        const times = Number(digits || 1);
        if (!times || times > 100)
          throw Error("Počet opakování musí být 1 až 100.");
        if (out.length + times * part.length > 300)
          throw Error("Limit je 300 tahů.");
        for (let j = 0; j < times; j++) out.push(...part);
      } else {
        const t = s.slice(i).match(/^(?:[RLUDFB]w?|[rludfbMESxyz])2?'?/)?.[0];
        if (!t) throw Error("Neplatný tah u „" + s.slice(i, i + 6) + "“.");
        out.push(t);
        i += t.length;
      }
      if (out.length > 300) throw Error("Limit je 300 tahů.");
    }
    if (!out.length) throw Error("Zadej alespoň jeden tah.");
    return out;
  }
  const result = group(0);
  if (i !== s.length) throw Error("Přebývá uzavírací závorka.");
  return result;
}
export function rot(v, a, t) {
  let b = (a + 1) % 3,
    c = (a + 2) % 3,
    w = [...v];
  w[b] = v[b] * Math.cos(t) - v[c] * Math.sin(t);
  w[c] = v[c] * Math.cos(t) + v[b] * Math.sin(t);
  return w;
}
export function start() {
  let pieces = [];
  for (let x = -1; x <= 1; x++)
    for (let y = -1; y <= 1; y++)
      for (let z = -1; z <= 1; z++)
        pieces.push({
          p: [x, y, z],
          basis: [
            [1, 0, 0],
            [0, 1, 0],
            [0, 0, 1],
          ],
          home: [x, y, z],
        });
  return pieces;
}
export function move(state, t, f = 1) {
  let [a, l, d] = defs[t[0]] || defs[t[0].toUpperCase()],
    wide = t.includes("w") || /[rludfb]/.test(t[0]);
  let angle =
    f *
    d *
    (t.includes("'") ? -1 : 1) *
    (t.includes("2") ? Math.PI : Math.PI / 2);
  function spin(v) {
    let r = rot(v, a, angle);
    return Number.isInteger(f) ? r.map(Math.round) : r;
  }
  return state.map((o) =>
    l === null || o.p[a] === l || (wide && o.p[a] === 0)
      ? { ...o, p: spin(o.p), basis: o.basis.map(spin) }
      : o,
  );
}
// F2L variants share a setup even when they leave different last layers.
// Without an explicit setup we still walk backwards from solved.
export function initialState(ts, setup) {
  let s = start();
  if (setup) {
    for (const t of setup) s = move(s, t);
  } else {
    for (const t of [...ts].reverse()) s = move(s, t, -1);
  }
  return s;
}

export function frames(ts, initial = initialState(ts)) {
  let s = initial;
  const arr = [s];
  for (let t of ts) arr.push((s = move(s, t)));
  return arr;
}
