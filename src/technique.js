import { defs } from "./cube.js";
import { lessons } from "./lessons.js";
// A positive thumb level means up. The same grip is kept until the wrist
// would overrotate, or a particular finger needs a new starting position.
export function makePlan(name, turns) {
  let levels = { R: 0, L: 0 };
  const starts = {
    Aa: { 2: 1 },
    Ab: { 2: 1 },
    V: { 1: 1, 12: -1, 14: 1, 16: -1 },
    Ga: { 1: -1, 9: -1 },
    Gb: { 6: -1, 10: -1, 14: 1 },
    Gc: { 1: 1 },
    Gd: { 6: 1, 8: 0, 14: -1 },
  };
  return turns.map((t, i) => {
    const step = i + 1,
      base = t[0],
      dbl = t.includes("2"),
      prime = t.includes("'");
    const axis = defs[base]?.[0],
      note = lessons[name]?.[4][step] || "";
    const d = {
      t,
      step,
      note,
      axis,
      anim: t,
      split: false,
      prep: "",
      label: "",
      description: "",
      motions: [],
    };
    const make = (label, description, side, point, normal, split = false) => {
      Object.assign(d, { label, description, side, point, normal, split });
      return d;
    };
    const grip = (level) => ["dole", "vpředu", "nahoře"][level + 1];
    const setThumb = (hand, level) => {
      if (levels[hand] !== level) {
        d.prep =
          (hand === "R" ? "Pravý" : "Levý") + " palec " + grip(level) + ".";
        levels[hand] = level;
      }
    };
    if (
      t.includes("w") ||
      /[rludfbBESyz]/.test(base) ||
      (base === "x" && dbl)
    ) {
      levels = { R: 0, L: 0 };
      return make("Jen animace", "Pro tento tah nemám ověřený kontakt prstu.");
    }
    if (base === "x") {
      levels = { R: 0, L: 0 };
      if (name === "Aa" || name === "Ab") levels.R = i === 0 ? 1 : 0;
      if (name === "E" && i === 0) d.note = "Pak přesuň palce zpátky dopředu.";
      return make(
        "Obě ruce",
        prime
          ? "Překlop celou kostku předním středem dolů."
          : "Překlop celou kostku předním středem nahoru.",
        "R",
        [1.5, 0, 1],
        [1, 0, 0],
      );
    }
    if (base === "R" || base === "L") {
      const right = base === "R",
        hand = right ? 1 : -1;
      let amount = hand * (prime ? -1 : 1);
      if (starts[name]?.[step] !== undefined)
        setThumb(base, starts[name][step]);
      if (dbl) {
        // For 180 degrees take the direction that passes the front.
        if (!levels[base]) setThumb(base, -amount);
        amount = -2 * levels[base];
        d.anim = base + "2" + (amount * hand < 0 ? "'" : "");
      } else if (Math.abs(levels[base] + amount) > 1) setThumb(base, 0);
      const from = levels[base],
        to = from + amount;
      levels[base] = to;
      const origin = ["zespodu", "zepředu", "shora"][from + 1];
      const dest = ["dolů", "dopředu", "nahoru"][to + 1];
      return make(
        (right ? "Pravé" : "Levé") + " zápěstí",
        "Veď palec " +
          origin +
          (dbl ? " přes přední stěnu " : " ") +
          dest +
          ". Druhá ruka drží zbytek.",
        base,
        [hand * 1.5, from, from === 0 ? 1 : 0],
        [hand, 0, 0],
      );
    }
    if (base === "U") {
      if (name === "V" && step === 10) setThumb("R", 0);
      let left = prime;
      if (dbl) {
        left =
          ["Ua", "Ub", "H", "Z", "Ra", "Nb", "Na"].includes(name) ||
          (name === "Rb" && step === 2) ||
          (name === "Gc" && step === 6) ||
          (name === "Vlastní" && prime);
        d.anim = left ? "U2'" : "U2";
      }
      const side = left ? "levý" : "pravý";
      return make(
        (left ? "Levý" : "Pravý") +
          " ukazováček" +
          (dbl ? " a prostředníček" : ""),
        "Táhni zadní " +
          side +
          " horní roh k sobě." +
          (dbl ? " Druhý prst začíná na stejném místě." : ""),
        "U",
        [left ? -1 : 1, 1.5, -1],
        [0, 1, 0],
        dbl,
      );
    }
    if (base === "D") {
      const left = !prime,
        side = left ? "levý" : "pravý";
      setThumb(left ? "L" : "R", 0);
      return make(
        (left ? "Levý" : "Pravý") + " prsteníček" + (dbl ? " a malíček" : ""),
        "Zahákni zadní " +
          side +
          " dolní roh a přitáhni ho k sobě." +
          (dbl ? " Zopakuj malíčkem." : ""),
        "D",
        [left ? -1 : 1, -1.5, -1],
        [0, -1, 0],
        dbl,
      );
    }
    if (base === "F") {
      if (dbl) {
        d.anim = "F2";
        return make(
          "Pravý ukazováček a prostředníček",
          "Stáhni pravý horní roh dolů. Připrav prostředníček.",
          "F",
          [1, 1, 1.5],
          [0, 0, 1],
          true,
        );
      }
      if (!prime && name === "Ja" && step === 4)
        return make(
          "Levý palec",
          "Zatlač na přední levý dolní roh směrem nahoru.",
          "F",
          [-1, -1, 1.5],
          [0, 0, 1],
        );
      if (!prime)
        return make(
          "Pravý ukazováček",
          "Stáhni přední pravý horní roh po pravé straně dolů.",
          "F",
          [1, 1, 1.5],
          [0, 0, 1],
        );
      if (levels.R === -1 || name === "Ja" || (name === "F" && step === 3))
        return make(
          "Levý ukazováček",
          "Stáhni přední levý horní roh po levé straně dolů.",
          "F",
          [-1, 1, 1.5],
          [0, 0, 1],
        );
      setThumb("R", 0);
      return make(
        "Pravý palec",
        "Zvedni přední pravý dolní roh nahoru. Pak palec vrať.",
        "F",
        [1, -1, 1.5],
        [0, 0, 1],
      );
    }
    if (base === "M") {
      if (dbl) d.anim = "M2'";
      if (!prime && !dbl)
        return make(
          "Pravý prostředníček",
          "Zespodu zatlač na zadní dolní hranu nahoru po zadní straně.",
          "M",
          [0, -1.5, -1],
          [0, -1, 0],
        );
      return make(
        "Pravý prsteníček" + (dbl ? " a prostředníček" : ""),
        "Vzadu dole zachyť hranu a táhni ji spodem k sobě." +
          (dbl ? " Zopakuj prostředníčkem." : ""),
        "M",
        [0, -1, -1.5],
        [0, 0, -1],
        dbl,
      );
    }
    return make("Jen animace", "Pro tento tah chybí návod.");
  });
}

export function angleOf(d) {
  return (
    defs[d.anim[0]][2] *
    (d.anim.includes("'") ? -1 : 1) *
    (d.anim.includes("2") ? Math.PI : Math.PI / 2)
  );
}
