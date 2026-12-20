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

  // src/lessons.js
  var lessons = {
    Ua: [
      "UYSXxdFvIRA",
      810,
      "Mike Shi",
      "St\u0159edn\xED vrstvu ovl\xE1dej pravou rukou. Na U2 pou\u017Eij levou, a\u0165 m\xE1\u0161 pravou p\u0159ipravenou na M\u2032.",
      {
        3: "Prav\xFDm prost\u0159edn\xED\u010Dkem zespodu vytla\u010D zadn\xED spodn\xED hranu nahoru.",
        4: "Dva lev\xE9 cvrnky uvoln\xED pravou ruku pro n\xE1vrat st\u0159edu."
      }
    ],
    Ub: [
      "UYSXxdFvIRA",
      810,
      "Mike Shi",
      "Levou rukou to\u010D horn\xED vrstvu, pravou prost\u0159edn\xED. Ob\u011B U\u2032 za\u010D\xEDnej vzadu vlevo a t\xE1hni k sob\u011B.",
      {
        2: "Zat\xEDmco lev\xFD ukazov\xE1\u010Dek t\xE1hne, p\u0159iprav prav\xFD prost\u0159edn\xED\u010Dek pod zadn\xED hranu.",
        4: "Nech pravou ruku p\u0159ipravenou na M\u2032."
      }
    ],
    H: [
      "8x0VZ99eVqI",
      193,
      "Mike Shi",
      "St\u0159\xEDdej pravou ruku na M2 a levou na horn\xED vrstv\u011B. Uprost\u0159ed ud\u011Blej naho\u0159e dva cvrnky m\xEDsto jednoho.",
      {
        4: "Tady je jedin\xE1 p\u016Flot\xE1\u010Dka horn\xED vrstvy. Prsty prav\xE9 ruky se mezit\xEDm vracej\xED dozadu."
      }
    ],
    Z: [
      "hw6M7BMOsuE",
      421,
      "Mike Shi",
      "Ve videu hledej variantu za\u010D\xEDnaj\xEDc\xED M2 a U\u2032. Za druh\xFDm U\u2032 n\xE1sleduje jen jeden cvrnk st\u0159edem.",
      {
        5: "Te\u010F jen jeden cvrnk, ne dva.",
        9: "Je\u0161t\u011B jednou jen prav\xFD prsten\xED\u010Dek. Potom srovnej vr\u0161ek."
      }
    ],
    Aa: [
      "DWucD3gOU-w",
      344,
      "Mike Shi",
      "Po oto\u010Den\xED cel\xE9 kostky nech prav\xFD palec naho\u0159e. D2 m\u016F\u017Ee\u0161 podle CubeFreak prov\xE9st i dvakr\xE1t stejn\xFDm lev\xFDm prsten\xED\u010Dkem.",
      {
        1: "Oto\u010D kostku tak, aby p\u0159edn\xED st\u0159ed skon\u010Dil naho\u0159e. Prav\xFD palec se sveze nahoru s n\xEDm.",
        5: "Levou rukou posu\u0148 spodek dvakr\xE1t. Pravou dr\u017E p\u0159ipravenou na R.",
        9: "Udr\u017E prav\xFD palec dole pro z\xE1v\u011Bre\u010Dn\xE9 R2."
      }
    ],
    Ab: [
      "DWucD3gOU-w",
      344,
      "Mike Shi",
      "Na za\u010D\xE1tku oto\u010D celou kostku p\u0159edn\xED stranou nahoru. Prvn\xED p\u016Flot\xE1\u010Dku prav\xE9 vrstvy ve\u010F s palcem shora dol\u016F.",
      {
        2: "Zvol sm\u011Br p\u0159es p\u0159edn\xED st\u011Bnu. Palec kon\u010D\xED dole.",
        3: "Dva cvrnky levou rukou, prav\xFD palec z\u016Fst\xE1v\xE1 dole.",
        7: "Zopakuj stejn\xFD pohyb jako u prvn\xEDho D2."
      }
    ],
    E: [
      "bNyV0vhLk4w",
      359,
      "Mike Shi",
      "Po \xFAvodn\xED rotaci vra\u0165 oba palce dop\u0159edu. Po ka\u017Ed\xE9 trojici tah\u016F pravou vrstvou a vr\u0161kem vyst\u0159\xEDdej prsten\xED\u010Dek.",
      {
        5: "Prvn\xED ze \u010Dty\u0159 spodn\xEDch tah\u016F. Za\u010Dni levou rukou.",
        9: "Te\u010F je na \u0159ad\u011B prav\xFD prsten\xED\u010Dek.",
        13: "Stejn\xFD pohyb jako v 5. tahu.",
        17: "Posledn\xED tah spodkem. Potom oto\u010D celou kostku zp\u011Bt."
      }
    ],
    T: [
      "8LbHx0dLX7o",
      322,
      "Mike Shi",
      "Lev\xFD palec nech na p\u0159edn\xED stran\u011B jako oporu. Uprost\u0159ed navazuj z F rovnou na p\u016Flot\xE1\u010Dku prav\xE9 vrstvy.",
      {
        5: "Prav\xFD palec skon\u010D\xED dole. Ukazov\xE1\u010Dek p\u0159iprav nad p\u0159edn\xED prav\xFD roh.",
        6: "Po sta\u017Een\xED rohu dol\u016F nech prav\xFD palec pod kostkou na R2.",
        14: "Na z\xE1v\u011Br m\u016F\u017Ee\u0161 p\u0159edn\xED prav\xFD doln\xED roh vytla\u010Dit palcem."
      }
    ],
    Ja: [
      "ZvelsPYpr8w",
      0,
      "Mike Shi",
      "Vyber druhou variantu Ja s levou rukou. Lev\xE9 z\xE1p\u011Bst\xED pracuje podobn\u011B jako prav\xE9 u Jb. Z\xE1v\u011Bre\u010Dn\xE9 dorovn\xE1n\xED z videa tu vynech.",
      {
        4: "Lev\xFD palec zvedne lev\xFD doln\xED roh. P\u0159ed dal\u0161\xEDm tahem vra\u0165 palec dop\u0159edu.",
        10: "Po L je lev\xFD palec dole. St\xE1hni roh lev\xFDm ukazov\xE1\u010Dkem a p\u0159iprav L2."
      }
    ],
    Jb: [
      "lwNe0aMvwgo",
      507,
      "Mike Shi",
      "Za\u010Dni s palci vp\u0159edu. Po prvn\xEDch t\u0159ech taz\xEDch vra\u0165 prav\xFD palec k prav\xE9mu spodn\xEDmu rohu p\u0159edn\xED st\u011Bny.",
      {
        4: "Zvedni prav\xFD doln\xED roh. Ne\u017E za\u010Dne\u0161 R, op\u0159i palec op\u011Bt vp\u0159edu.",
        10: "Prav\xFD palec nech pod kostkou pro n\xE1sleduj\xEDc\xED R2.",
        14: "V t\xE9to variant\u011B n\xE1sleduje je\u0161t\u011B dorovn\xE1n\xED vr\u0161ku."
      }
    ],
    Ra: [
      "n9dzIvBxY4Q",
      388,
      "Mike Shi",
      "Za\u010D\xE1tek je stejn\xFD jako u Jb. Po prvn\xEDm F\u2032 p\u0159ejdi na dv\u011B p\u016Flot\xE1\u010Dky vr\u0161ku odd\u011Blen\xE9 tahem pravou vrstvou.",
      {
        6: "Dva cvrnky levou rukou, a\u0165 se prav\xE1 m\u016F\u017Ee vr\xE1tit.",
        10: "Prav\xFD palec je po R\u2032 dole. Po F vra\u0165 pravou vrstvu nahoru.",
        14: "Levou rukou nech prav\xE9 z\xE1p\u011Bst\xED p\u0159ipraven\xE9 na n\xE1vrat."
      }
    ],
    Rb: [
      "n9dzIvBxY4Q",
      388,
      "Mike Shi",
      "Zkus prvn\xED U2 levou a druh\xE9 pravou rukou. Mike Shi doporu\u010Duje na dv\u011B U2 vyst\u0159\xEDdat ob\u011B ruce. Na konci nech prav\xFD palec dole pro R2.",
      {
        2: "Po R\u2032 pou\u017Eij levou ruku, prav\xE1 z\u016Fstane p\u0159ipraven\xE1 na n\xE1vrat.",
        4: "Druh\xE9 U2 zkus pravou rukou z p\u0159edn\xEDho \xFAchopu.",
        6: "Po R\u2032 je prav\xFD palec dole. Prav\xFDm ukazov\xE1\u010Dkem st\xE1hni roh a nava\u017E R.",
        12: "St\xE1hni lev\xFD horn\xED roh levou rukou. Prav\xFD palec tak m\u016F\u017Ee z\u016Fstat dole na R2."
      }
    ],
    F: [
      "uM810KAHq-g",
      342,
      "Mike Shi",
      "Po \xFAvodn\xEDm R\u2032 U\u2032 F\u2032 n\xE1sleduje zn\xE1m\xFD \xFAsek z T permu. Z\xE1v\u011Br se li\u0161\xED, m\xEDsto F\u2032 pokra\u010Duj vr\u0161kem a pravou vrstvou.",
      {
        3: "Uvolni lev\xFD ukazov\xE1\u010Dek po U\u2032 a st\xE1hni j\xEDm p\u0159edn\xED lev\xFD roh dol\u016F.",
        9: "Po F hned navazuje R2 s prav\xFDm palcem dole."
      }
    ],
    Y: [
      "XO9xjGuvp5s",
      300,
      "Mike Shi",
      "Na konci si zvl\xE1\u0161\u0165 zkus \u010Dty\u0159i tahy sledgehammeru. P\u0159edn\xED st\u011Bnu nejprve st\xE1hni ukazov\xE1\u010Dkem a nakonec zvedni palcem.",
      {
        14: "Za\u010D\xE1tek sledgehammeru. Prav\xFD palec jde pod kostku.",
        15: "St\xE1hni roh a p\u0159iprav n\xE1vrat prav\xE9ho z\xE1p\u011Bst\xED.",
        17: "Zvednut\xEDm prav\xE9ho doln\xEDho rohu dokon\u010Di sledgehammer."
      }
    ],
    V: [
      "XYzsUPqElTk",
      572,
      "Mike Shi",
      "Ve videu hledej variantu bez rotace. V z\xE1v\u011Bru st\u0159\xEDdej sm\u011Bry p\u016Flot\xE1\u010Dek prav\xE9ho z\xE1p\u011Bst\xED.",
      {
        6: "Povol prav\xFD prsten\xED\u010Dek, ostatn\xEDmi prsty zafixuj horn\xED dv\u011B vrstvy.",
        10: "Tah U a n\xE1sleduj\xEDc\xED D\u2032 lze pozd\u011Bji spojit pravou rukou.",
        11: "Nejprve je tr\xE9nuj odd\u011Blen\u011B. Ob\u011B vrstvy se z pohledu shora to\u010D\xED stejn\u011B."
      }
    ],
    Na: [
      "IM66zqb1J0Q",
      474,
      "Mike Shi",
      "Po prvn\xEDch \u010Dty\u0159ech taz\xEDch n\xE1sleduje zn\xE1m\xFD \xFAsek z Jb. M\xEDsto jeho posledn\xEDho U\u2032 ud\u011Blej U2 a zasu\u0148 p\xE1r.",
      {
        5: "Tady za\u010D\xEDn\xE1 \xFAsek z Jb permu.",
        14: "P\u0159iprav prav\xFD palec dole na R2.",
        18: "N\xE1sleduje u\u017E jen zasunut\xED p\xE1ru pravou rukou."
      }
    ],
    Nb: [
      "cBb9xltNUnM",
      1147,
      "SpeedCubeReview",
      "Dvakr\xE1t stejn\xFDch sedm tah\u016F. Pou\u017Eij p\u0159i obou opakov\xE1n\xEDch stejn\xFD \xFAchop. Video dokl\xE1d\xE1 tuto krat\u0161\xED opakovanou variantu.",
      {
        4: "Po L\u2032 uvolni lev\xE9 prsty pro dvojit\xFD cvrnk. Pokud ti to nesed\xED, zkus U2 pravou.",
        8: "Druh\xFD blok za\u010Dni stejn\u011B jako prvn\xED.",
        11: "Pou\u017Eij stejnou ruku jako ve 4. tahu."
      }
    ],
    Ga: [
      "6ZSr3T8cyRg",
      800,
      "Mike Shi",
      "Nau\u010D se zvl\xE1\u0161\u0165 D a U\u2032. Potom je m\u016F\u017Ee\u0161 ud\u011Blat najednou lev\xFDm prsten\xED\u010Dkem a ukazov\xE1\u010Dkem. Ve videu jsou v opa\u010Dn\xE9m po\u0159ad\xED, ale v\xFDsledek je stejn\xFD.",
      {
        10: "P\u0159iprav tak\xE9 lev\xFD ukazov\xE1\u010Dek naho\u0159e vzadu. Oba lev\xE9 prsty mohou t\xE1hnout sou\u010Dasn\u011B.",
        11: "P\u0159i spojen\xED s D t\xE1hnou oba prsty na lev\xE9 stran\u011B k tob\u011B."
      }
    ],
    Gb: [
      "6ZSr3T8cyRg",
      800,
      "Mike Shi",
      "\u010Ctvrt\xFD a p\xE1t\xFD tah m\u016F\u017Ee\u0161 spojit pravou rukou. Nejd\u0159\xEDv si nacvi\u010D ka\u017Ed\xFD zvl\xE1\u0161\u0165.",
      {
        4: "Prav\xFD prsten\xED\u010Dek m\u016F\u017Ee za\u010D\xEDt sou\u010Dasn\u011B dole vzadu.",
        5: "P\u0159i spojen\xED s U t\xE1hnou oba prav\xE9 prsty k tob\u011B."
      }
    ],
    Gc: [
      "TWN9LNCHQY8",
      0,
      "J Perm",
      "Ve videu vyber Gc za\u010D\xEDnaj\xEDc\xED R2 F2. Prvn\xED dv\u011B p\u016Flot\xE1\u010Dky d\u011Blej zvl\xE1\u0161\u0165. Druh\xE9 U2 zkus opa\u010Dnou rukou ne\u017E prvn\xED.",
      {
        2: "Prav\xFDm ukazov\xE1\u010Dkem a pak prost\u0159edn\xED\u010Dkem st\xE1hni postupn\u011B dva rohy.",
        6: "P\u0159evezmi vr\u0161ek levou rukou, prav\xE1 bude ot\xE1\u010Det zp\u011Bt.",
        14: "Po sta\u017Een\xED rohu n\xE1sleduje u\u017E jen R2."
      }
    ],
    Gd: [
      "6ZSr3T8cyRg",
      800,
      "Mike Shi",
      "Prvn\xED t\u0159i tahy vyt\xE1hnou p\xE1r. Dal\u0161\xED dva tahy m\u016F\u017Ee\u0161 spojit levou rukou a potom p\u0159ej\xEDt na R2.",
      {
        4: "P\u0159iprav lev\xFD prsten\xED\u010Dek u zadn\xEDho lev\xE9ho spodn\xEDho rohu.",
        5: "P\u0159i spojen\xED s U\u2032 t\xE1hnou oba prsty k tob\u011B."
      }
    ]
  };

  // src/technique.js
  function makePlan(name, turns) {
    let levels = { R: 0, L: 0 };
    const starts = {
      Aa: { 2: 1 },
      Ab: { 2: 1 },
      V: { 1: 1, 12: -1, 14: 1, 16: -1 },
      Ga: { 1: -1, 9: -1 },
      Gb: { 6: -1, 10: -1, 14: 1 },
      Gc: { 1: 1 },
      Gd: { 6: 1, 8: 0, 14: -1 }
    };
    return turns.map((t, i) => {
      const step2 = i + 1, base = t[0], dbl = t.includes("2"), prime = t.includes("'");
      const axis = defs[base]?.[0], note = lessons[name]?.[4][step2] || "";
      const d = {
        t,
        step: step2,
        note,
        axis,
        anim: t,
        split: false,
        prep: "",
        label: "",
        description: "",
        motions: []
      };
      const make = (label, description, side, point, normal, split = false) => {
        Object.assign(d, { label, description, side, point, normal, split });
        return d;
      };
      const grip = (level) => ["dole", "vp\u0159edu", "naho\u0159e"][level + 1];
      const setThumb = (hand, level) => {
        if (levels[hand] !== level) {
          d.prep = (hand === "R" ? "Prav\xFD" : "Lev\xFD") + " palec " + grip(level) + ".";
          levels[hand] = level;
        }
      };
      if (t.includes("w") || /[rludfbBESyz]/.test(base) || base === "x" && dbl) {
        levels = { R: 0, L: 0 };
        return make("Jen animace", "Pro tento tah nem\xE1m ov\u011B\u0159en\xFD kontakt prstu.");
      }
      if (base === "x") {
        levels = { R: 0, L: 0 };
        if (name === "Aa" || name === "Ab") levels.R = i === 0 ? 1 : 0;
        if (name === "E" && i === 0) d.note = "Pak p\u0159esu\u0148 palce zp\xE1tky dop\u0159edu.";
        return make(
          "Ob\u011B ruce",
          prime ? "P\u0159eklop celou kostku p\u0159edn\xEDm st\u0159edem dol\u016F." : "P\u0159eklop celou kostku p\u0159edn\xEDm st\u0159edem nahoru.",
          "R",
          [1.5, 0, 1],
          [1, 0, 0]
        );
      }
      if (base === "R" || base === "L") {
        const right = base === "R", hand = right ? 1 : -1;
        let amount = hand * (prime ? -1 : 1);
        if (starts[name]?.[step2] !== void 0)
          setThumb(base, starts[name][step2]);
        if (dbl) {
          if (!levels[base]) setThumb(base, -amount);
          amount = -2 * levels[base];
          d.anim = base + "2" + (amount * hand < 0 ? "'" : "");
        } else if (Math.abs(levels[base] + amount) > 1) setThumb(base, 0);
        const from = levels[base], to = from + amount;
        levels[base] = to;
        const origin = ["zespodu", "zep\u0159edu", "shora"][from + 1];
        const dest = ["dol\u016F", "dop\u0159edu", "nahoru"][to + 1];
        return make(
          (right ? "Prav\xE9" : "Lev\xE9") + " z\xE1p\u011Bst\xED",
          "Ve\u010F palec " + origin + (dbl ? " p\u0159es p\u0159edn\xED st\u011Bnu " : " ") + dest + ". Druh\xE1 ruka dr\u017E\xED zbytek.",
          base,
          [hand * 1.5, from, from === 0 ? 1 : 0],
          [hand, 0, 0]
        );
      }
      if (base === "U") {
        if (name === "V" && step2 === 10) setThumb("R", 0);
        let left = prime;
        if (dbl) {
          left = ["Ua", "Ub", "H", "Z", "Ra", "Nb", "Na"].includes(name) || name === "Rb" && step2 === 2 || name === "Gc" && step2 === 6 || name === "Vlastn\xED" && prime;
          d.anim = left ? "U2'" : "U2";
        }
        const side = left ? "lev\xFD" : "prav\xFD";
        return make(
          (left ? "Lev\xFD" : "Prav\xFD") + " ukazov\xE1\u010Dek" + (dbl ? " a prost\u0159edn\xED\u010Dek" : ""),
          "T\xE1hni zadn\xED " + side + " horn\xED roh k sob\u011B." + (dbl ? " Druh\xFD prst za\u010D\xEDn\xE1 na stejn\xE9m m\xEDst\u011B." : ""),
          "U",
          [left ? -1 : 1, 1.5, -1],
          [0, 1, 0],
          dbl
        );
      }
      if (base === "D") {
        const left = !prime, side = left ? "lev\xFD" : "prav\xFD";
        setThumb(left ? "L" : "R", 0);
        return make(
          (left ? "Lev\xFD" : "Prav\xFD") + " prsten\xED\u010Dek" + (dbl ? " a mal\xED\u010Dek" : ""),
          "Zah\xE1kni zadn\xED " + side + " doln\xED roh a p\u0159it\xE1hni ho k sob\u011B." + (dbl ? " Zopakuj mal\xED\u010Dkem." : ""),
          "D",
          [left ? -1 : 1, -1.5, -1],
          [0, -1, 0],
          dbl
        );
      }
      if (base === "F") {
        if (dbl) {
          d.anim = "F2";
          return make(
            "Prav\xFD ukazov\xE1\u010Dek a prost\u0159edn\xED\u010Dek",
            "St\xE1hni prav\xFD horn\xED roh dol\u016F. P\u0159iprav prost\u0159edn\xED\u010Dek.",
            "F",
            [1, 1, 1.5],
            [0, 0, 1],
            true
          );
        }
        if (!prime && name === "Ja" && step2 === 4)
          return make(
            "Lev\xFD palec",
            "Zatla\u010D na p\u0159edn\xED lev\xFD doln\xED roh sm\u011Brem nahoru.",
            "F",
            [-1, -1, 1.5],
            [0, 0, 1]
          );
        if (!prime)
          return make(
            "Prav\xFD ukazov\xE1\u010Dek",
            "St\xE1hni p\u0159edn\xED prav\xFD horn\xED roh po prav\xE9 stran\u011B dol\u016F.",
            "F",
            [1, 1, 1.5],
            [0, 0, 1]
          );
        if (levels.R === -1 || name === "Ja" || name === "F" && step2 === 3)
          return make(
            "Lev\xFD ukazov\xE1\u010Dek",
            "St\xE1hni p\u0159edn\xED lev\xFD horn\xED roh po lev\xE9 stran\u011B dol\u016F.",
            "F",
            [-1, 1, 1.5],
            [0, 0, 1]
          );
        setThumb("R", 0);
        return make(
          "Prav\xFD palec",
          "Zvedni p\u0159edn\xED prav\xFD doln\xED roh nahoru. Pak palec vra\u0165.",
          "F",
          [1, -1, 1.5],
          [0, 0, 1]
        );
      }
      if (base === "M") {
        if (dbl) d.anim = "M2'";
        if (!prime && !dbl)
          return make(
            "Prav\xFD prost\u0159edn\xED\u010Dek",
            "Zespodu zatla\u010D na zadn\xED doln\xED hranu nahoru po zadn\xED stran\u011B.",
            "M",
            [0, -1.5, -1],
            [0, -1, 0]
          );
        return make(
          "Prav\xFD prsten\xED\u010Dek" + (dbl ? " a prost\u0159edn\xED\u010Dek" : ""),
          "Vzadu dole zachy\u0165 hranu a t\xE1hni ji spodem k sob\u011B." + (dbl ? " Zopakuj prost\u0159edn\xED\u010Dkem." : ""),
          "M",
          [0, -1, -1.5],
          [0, 0, -1],
          dbl
        );
      }
      return make("Jen animace", "Pro tento tah chyb\xED n\xE1vod.");
    });
  }
  function angleOf(d) {
    return defs[d.anim[0]][2] * (d.anim.includes("'") ? -1 : 1) * (d.anim.includes("2") ? Math.PI : Math.PI / 2);
  }

  // src/ui.js
  var $ = (id) => document.getElementById(id);
  var palette = [
    ["#ff424e", "#ff8826"],
    ["#fafaff", "#ffdf32"],
    ["#3582ff", "#09cd83"]
  ];

  // src/guide.js
  var faceViews = {
    U: ["Shora", "vzadu", [1, 0, 0], [0, 0, 1], 0, 1.26],
    D: ["Zespodu", "vp\u0159edu", [1, 0, 0], [0, 0, -1], 0, -1.26],
    F: ["Zep\u0159edu", "naho\u0159e", [1, 0, 0], [0, -1, 0], -0.15, 0.18],
    R: ["Zprava", "naho\u0159e", [0, 0, -1], [0, -1, 0], -1.28, 0.15],
    L: ["Zleva", "naho\u0159e", [0, 0, 1], [0, -1, 0], 1.28, 0.15],
    M: ["Zprava \xB7 st\u0159ed", "naho\u0159e", [0, 0, -1], [0, -1, 0], -2.51, -0.75]
  };
  var dot = (a, b) => a.reduce((s, v, j) => s + v * b[j], 0);
  var clamp = (v) => Math.max(0, Math.min(1, v));
  function turnPhase(f, guide, guideOn2) {
    const ease = (x) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(x));
    if (!guideOn2) return ease(f);
    if (guide?.split) {
      return f < 0.5 ? 0.5 * ease((f - 0.08) / 0.37) : 0.5 + 0.5 * ease((f - 0.56) / 0.4);
    }
    return ease((f - 0.13) / 0.84);
  }
  function trail(c, points, f, size) {
    const end = points.at(-1), p = points.at(-3), a = Math.atan2(end[1] - p[1], end[0] - p[0]);
    const marker = points[Math.round(f * (points.length - 1))];
    const line = (paint2, width) => {
      c.strokeStyle = paint2;
      c.lineWidth = width;
      c.beginPath();
      for (const [x, y] of points) c.lineTo(x, y);
      c.stroke();
      c.beginPath();
      for (const s of [-1, 1]) {
        c.moveTo(...end);
        c.lineTo(
          end[0] - size * 1.14 * Math.cos(a + s * 0.6),
          end[1] - size * 1.14 * Math.sin(a + s * 0.6)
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
  function drawContact(d, f, phase, view, scale, w, h, r, ctx2, states2, selected2) {
    const [title, top, u, v] = faceViews[d.side];
    const angle = angleOf(d) / (d.split ? 2 : 1);
    const part = d.split ? f < 0.5 ? 1 : 2 : 1;
    const fraction = d.split ? clamp(phase * 2 - (part - 1)) : phase;
    const point = d.side === "M" ? [0, -1, -1] : d.point;
    const path = Array.from(
      { length: 49 },
      (_, k) => rot(point, d.axis, angle * k / 48)
    );
    const mini = $("mini"), c = mini.getContext("2d");
    c.setTransform(2, 0, 0, 2, 0, 0);
    c.clearRect(0, 0, 108, 108);
    const normal = d.side === "M" ? [1, 0, 0] : d.normal;
    const startState = part === 1 ? states2[d.step - 1] : move(
      states2[d.step - 1],
      d.anim.slice(0, 1) + (d.anim.endsWith("'") ? "'" : "")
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
        3.8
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
      7.6
    );
    const visible = view(d.normal)[2] > 0.22 && d.side !== "M";
    if (visible) {
      ctx2.save();
      ctx2.setTransform(r, 0, 0, r, 0, 0);
      trail(
        ctx2,
        path.map((p) => {
          let q = view(p);
          return [w / 2 + scale * q[0], h / 2 - scale * q[1]];
        }),
        fraction,
        Math.min(13, scale * 0.21)
      );
      ctx2.restore();
    } else if (d.side === "M") {
      const norm = view(rot(d.normal, 0, angle * fraction));
      if (norm[2] > 0.16) {
        const onFace = Array.from({ length: 49 }, (_, k) => k / 48).filter(
          (t) => view(rot(d.normal, 0, angle * t))[2] > 0.16
        );
        const projected = onFace.map((t) => {
          const q = view(rot(d.point, 0, angle * t));
          return [w / 2 + scale * q[0], h / 2 - scale * q[1]];
        });
        if (projected.length > 16 && onFace[0] === 0) {
          ctx2.save();
          ctx2.setTransform(r, 0, 0, r, 0, 0);
          trail(
            ctx2,
            projected,
            clamp(fraction / onFace.at(-1)),
            Math.min(11, scale * 0.18)
          );
          ctx2.restore();
        } else {
          let p = view(rot(d.point, 0, angle * fraction));
          ctx2.save();
          ctx2.setTransform(r, 0, 0, r, 0, 0);
          ctx2.fillStyle = "#bdff54";
          ctx2.strokeStyle = "#101418";
          ctx2.lineWidth = 3;
          ctx2.beginPath();
          ctx2.arc(
            w / 2 + scale * p[0],
            h / 2 - scale * p[1],
            scale * 0.15,
            0,
            2 * Math.PI
          );
          ctx2.fill();
          ctx2.stroke();
          ctx2.restore();
        }
      }
    }
    const status = d.side === "M" ? "Dr\xE1ha prost\u0159edn\xED vrstvy v detailu" : visible ? "Ta\u017Een\xEDm oto\u010D\xED\u0161 pohled" : "M\xEDsto dotyku je na odvr\xE1cen\xE9 stran\u011B";
    if ($("drag").textContent !== status) $("drag").textContent = status;
    const key = selected2 + "-" + d.step + "-" + part + "-" + $("show").checked + "-" + d.anim;
    if ($("mini").dataset.key !== key) {
      $("mini").dataset.key = key;
      $("angle").textContent = title;
      $("edge").textContent = top;
      $("edge").hidden = top === "naho\u0159e";
      $("stroke").textContent = d.split ? part + " / 2 \xB7 " + (part === 1 ? "pak " + d.label.split(" a ")[1] : "druh\xFD cvrnk") : "";
      $("finger").textContent = d.split ? strokeName(d, part) : d.label;
      $("action").textContent = [
        part === 1 ? d.prep : "",
        d.split && part === 2 ? secondStroke(d) : d.description
      ].filter(Boolean).join(" ");
      $("extra").textContent = $("show").checked ? d.note : "";
      $("extra").hidden = !$("extra").textContent;
      $("mobileNote").textContent = $("extra").textContent;
      $("mobileNote").hidden = $("extra").hidden;
    }
  }
  function secondStroke(d) {
    if (d.side === "F") return "Te\u010F st\xE1hni nov\xFD prav\xFD horn\xED roh prost\u0159edn\xED\u010Dkem.";
    if (d.side === "M")
      return "P\u0159it\xE1hni novou spodn\xED zadn\xED hranu je\u0161t\u011B jednou k sob\u011B.";
    if (d.side === "D")
      return "Za\u010Dni zase vzadu na stejn\xE9 stran\u011B. Dot\xE1hni spodek k sob\u011B.";
    return "Ze stejn\xE9ho m\xEDsta p\u0159it\xE1hni nov\xFD zadn\xED horn\xED roh k sob\u011B.";
  }
  function strokeName(d, part) {
    if (part === 1) return d.label.split(" a ")[0];
    const left = d.label.startsWith("Lev\xFD");
    return (left ? "Lev\xFD " : "Prav\xFD ") + d.label.split(" a ")[1];
  }
  function refreshGuide({ pos: pos2, plan: plan2, ts: ts2, guideOn: guideOn2, closeView: closeView2 }) {
    const i = Math.floor(pos2), d = plan2[i], complete = i === ts2.length;
    $("mobileNote").hidden = true;
    $("coach").hidden = !guideOn2;
    $("notes").hidden = !guideOn2;
    $("guideToggle").setAttribute("aria-pressed", String(guideOn2));
    $("guideToggle").classList.toggle("active", guideOn2);
    if (!guideOn2) {
      $("drag").textContent = "Ta\u017Een\xEDm oto\u010D\xED\u0161 pohled";
      return;
    }
    $("mini").dataset.key = "";
    $("contact").hidden = !d?.side;
    $("zoom").hidden = !d?.side;
    $("zoom").textContent = closeView2 ? "P\u016Fvodn\xED \xFAhel" : d?.side === "M" ? "Uk\xE1zat zadn\xED hranu" : "Pohled na tah";
    $("code").textContent = complete ? "\u2713" : $("show").checked ? d.t : "";
    $("code").hidden = !$("code").textContent;
    if (!d?.side) {
      $("drag").textContent = "Ta\u017Een\xEDm oto\u010D\xED\u0161 pohled";
      $("finger").textContent = complete ? "Hotovo" : d.label;
      $("action").textContent = complete ? "Pus\u0165 si algoritmus znovu nebo vyber jin\xFD p\u0159\xEDpad." : d.description;
      $("extra").hidden = true;
      $("stroke").textContent = "";
    }
  }
  function reference(name) {
    const lesson = lessons[name];
    $("advice").textContent = lesson ? lesson[3] : "Pro vlastn\xED z\xE1pis pou\u017E\xEDv\xE1m z\xE1kladn\xED techniky jednotliv\xFDch tah\u016F. U \u0161irok\xFDch tah\u016F a m\xE9n\u011B b\u011B\u017En\xFDch pohyb\u016F se zobraz\xED jen animace.";
    $("source").hidden = !lesson;
    const support = {
      Aa: "CubeFreak uv\xE1d\xED u t\xE9to varianty D2 dvakr\xE1t stejn\xFDm prsten\xED\u010Dkem. Zde se m\u016F\u017Ee\u0161 nau\u010Dit i st\u0159\xEDd\xE1n\xED s mal\xED\u010Dkem podle SpeedCubeShop.",
      Rb: "Mike Shi v popisu star\u0161\xEDho n\xE1vodu doporu\u010Duje ob\u011B ruce pro U2. Konkr\xE9tn\xED po\u0159ad\xED lev\xE1 a pak prav\xE1 je n\xE1vrh pro tuto aplikaci.",
      T: "CubeFreak u tohoto z\xE1pisu doporu\u010Duje nechat lev\xFD palec vp\u0159edu.",
      Gc: "Sm\u011Br \xFAvodn\xEDho R2 a protism\u011Brn\xFDch U2 vych\xE1z\xED ze z\xE1pisu Cube Master. V odkazu od J Perma hledej Gc s F2.",
      Ab: "CubeFreak uv\xE1d\xED prvn\xED R2 v opa\u010Dn\xE9m sm\u011Bru ne\u017E R. To odpov\xEDd\xE1 pohybu palce shora dol\u016F.",
      Ga: "J Perm zapisuje D a U\u2032 jako jeden blok. Tady jsou pro snaz\u0161\xED n\xE1cvik odd\u011Blen\xE9.",
      Gb: "J Perm spojuje U a D\u2032 do jednoho bloku. Tady jsou pro n\xE1cvik odd\u011Blen\xE9.",
      Gd: "J Perm spojuje U\u2032 a D do jednoho bloku. Tady jsou pro n\xE1cvik odd\u011Blen\xE9.",
      E: "Pro prav\xFD prsten\xED\u010Dek u D\u2032 m\u016F\u017Ee\u0161 porovnat i dal\u0161\xED uk\xE1zku od M Cuberzz.",
      Ua: "Postup pro M U2 M\u2032 vych\xE1z\xED z popisu \xFAchopu ve vl\xE1knu SpeedSolving.",
      Ub: "Postup pro M U2 M\u2032 vych\xE1z\xED z popisu \xFAchopu ve vl\xE1knu SpeedSolving."
    };
    $("evidence").textContent = support[name] || "";
    const more = {
      Rb: ["JhFxwjmtjGI", "Mike Shi \xB7 ob\u011B ruce u Rb"],
      Gc: ["vSOp5nAudys", "Cube Master \xB7 Gc"],
      E: ["I7i0LSdwarI&t=134s", "M Cuberzz \xB7 D\u2032 pravou rukou"],
      Ga: ["nBMCuMiSFIg", "J Perm \xB7 G permutace"],
      Gb: ["JvqGU0UZPcE&t=310s", "J Perm \xB7 G permutace"],
      Gd: ["JvqGU0UZPcE&t=310s", "J Perm \xB7 G permutace"]
    };
    $("more").hidden = !more[name];
    if (more[name]) {
      $("more").href = "https://www.youtube.com/watch?v=" + more[name][0];
      $("more").textContent = more[name][1];
    }
    if (lesson) {
      const [video, sec, author] = lesson;
      $("source").href = "https://www.youtube.com/watch?v=" + video + (sec ? "&t=" + sec + "s" : "");
      $("source").textContent = author + " \xB7 " + (sec ? Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0") : "n\xE1vod") + " na YouTube";
    }
    $("sourceInfo").textContent = lesson ? "Porovnal jsem z\xE1pis t\xE9to varianty s popisem videa. Z\xE1v\u011Bre\u010Dn\xE9 dorovn\xE1n\xED nebo rotace se mohou li\u0161it. Konkr\xE9tn\xED volba prst\u016F a \xFAchopu je doporu\u010Den\xE1, ne ov\u011B\u0159en\xE1 sn\xEDmek po sn\xEDmku." : "Prstoklad vlastn\xED sekvence nen\xED ov\u011B\u0159en\xFD.";
  }

  // src/renderer.js
  function paint({
    cv: cv2,
    ctx: ctx2,
    ts: ts2,
    states: states2,
    pos: pos2,
    plan: plan2,
    guideOn: guideOn2,
    closeView: closeView2,
    yaw: yaw2,
    pitch: pitch2,
    selected: selected2
  }) {
    const showPair = $("pair").checked, slot = $("slot").value;
    let w = cv2.clientWidth, h = cv2.clientHeight, r = Math.min(devicePixelRatio, 2), scale = Math.min(w, h) * 0.177;
    if (cv2.width !== Math.round(w * r) || cv2.height !== Math.round(h * r)) {
      cv2.width = Math.round(w * r);
      cv2.height = Math.round(h * r);
    }
    ctx2.setTransform(r, 0, 0, r, 0, 0);
    ctx2.clearRect(0, 0, w, h);
    let i = Math.floor(pos2), f = pos2 - i, d = plan2[i], phase = turnPhase(f, d, guideOn2);
    let s = f ? move(states2[i], guideOn2 ? d.anim : ts2[i], phase) : states2[i], faces = [];
    let [az, el] = guideOn2 && closeView2 && d?.side ? faceViews[d.side].slice(4) : [yaw2, pitch2];
    let view = (v) => rot(rot(v, 1, az), 0, el);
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
    if (guideOn2 && d?.side)
      drawContact(d, f, phase, view, scale, w, h, r, ctx2, states2, selected2);
  }

  // src/player.js
  var cv = $("cube");
  var ctx = cv.getContext("2d");
  var dlg = $("editor");
  var input = $("notation");
  var catalog = createCatalog();
  var plan = [];
  var guideOn = true;
  var closeView = false;
  var activeId;
  var pendingFrame;
  var CUSTOM = "custom";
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
      selected
    });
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
  var selected;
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
    $("count").textContent = pos === ts.length ? "Slo\u017Eeno \xB7 " + ts.length + " / " + ts.length : "Tah " + (i + 1) + " z " + ts.length;
    $("prev").disabled = pos <= 0;
    $("next").disabled = pos >= ts.length;
    Array.from($("moves").children).forEach((el, j) => {
      el.className = j === i ? "active" : j < i ? "done" : "";
      if (j === i && el.offsetTop > $("moves").offsetTop + $("moves").scrollTop + 105)
        $("moves").scrollTop = el.offsetTop - $("moves").offsetTop;
    });
    refreshGuide({ pos, plan, ts, guideOn, closeView });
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
    selected = item.group === "pll" ? item.name : "Vlastn\xED";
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
  var target;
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
    pendingFrame = void 0;
    if (mode && now >= wait) {
      let moving = plan[mode === -2 ? Math.ceil(pos) - 1 : Math.floor(pos)];
      let dt = Math.max(0, Math.min(60, now - last)) * Number($("speed").value) / (guideOn ? moving?.split ? 1080 : 800 : 540);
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
    catalog.set(CUSTOM, item);
    choose(CUSTOM);
    dlg.close();
  };
  document.addEventListener("keydown", (e) => {
    if (cv.closest("section").hidden || e.defaultPrevented || dlg.open || ["INPUT", "SELECT", "BUTTON"].includes(e.target.tagName))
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
})();
