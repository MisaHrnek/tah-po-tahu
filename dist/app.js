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

  // research/oll.json
  var oll_default = {
    id: "oll",
    label: "OLL",
    guide: {
      catalog: "Pou\u017Eij id, label a cases jako jednu sadu pro createCatalog v src/catalog.js. Kl\xED\u010De jsou \u010D\xEDsla jako \u0159et\u011Bzce, nap\u0159. oll/27. Popisek OLL 27. Hodnoty cases lze p\u0159edat p\u0159\xEDmo do parse().",
      notation: "\u017Dlut\xE1 naho\u0159e, zelen\xE1 vp\u0159edu. Bez \xFAvodn\xEDho AUF. Mal\xE9 p\xEDsmeno zna\u010D\xED dv\u011B vrstvy, M jako L a S jako F. Sm\u011Br p\u016Flot\xE1\u010Dek nen\xED p\u0159edeps\xE1n.",
      ring: "Po\u010D\xE1te\u010Dn\xED poloha \u017Elut\xFDch samolepek podle frames(parse(algorithm))[0]. Pohled shora se zelenou dole. Od lev\xE9ho zadn\xEDho rohu po sm\u011Bru hodinov\xFDch ru\u010Di\u010Dek UBL, UB, UBR, UR, UFR, UF, UFL, UL. Znak je st\u011Bna, kam m\xED\u0159\xED \u017Elut\xE1 samolepka. St\u0159ed je U.",
      goal: "Po algoritmu ring = UUUUUUUU a F2L st\xE1le slo\u017Een\xE9. Permutace posledn\xED vrstvy je libovoln\xE1. P\u0159i zm\u011Bn\u011B dr\u017Een\xED oto\u010D pozice i sm\u011Bry samolepek.",
      cuts: "Voliteln\xE9 p\u0159ed\u011Bly po uveden\xE9m po\u010Dtu tah\u016F od za\u010D\xE1tku. P\u016Flot\xE1\u010Dka se po\u010D\xEDt\xE1 jednou. Pole order je doporu\u010Den\xE9 po\u0159ad\xED u\u010Den\xED od 1 do 57.",
      difficulty: "Odhad obt\xED\u017Enosti zapamatov\xE1n\xED konkr\xE9tn\xED sekvence v cases p\u0159i postupu podle order. P\u0159edpokl\xE1d\xE1 znalost b\u011B\u017En\xFDch kr\xE1tk\xFDch blok\u016F CFOP a d\u0159\xEDv\u011Bj\u0161\xEDch polo\u017Eek. Zohled\u0148uje opakov\xE1n\xED, podobnost s PLL, po\u010Det nov\xFDch blok\u016F a riziko z\xE1m\u011Bny. Nehodnot\xED rozpozn\xE1n\xED, rychlost ani \u010Detnost v\xFDskytu. \u010C\xEDsla jsou vlastn\xED odhad, ne m\u011B\u0159en\xED \u010Dasu u\u010Den\xED. Pole difficultyReason vysv\u011Btluje hodnocen\xED.",
      difficultyScale: { "1": "Velmi snadn\xE1 \u2013 z\xE1kladn\xED vzor nebo zn\xE1m\xE9 bloky t\xE9m\u011B\u0159 beze zm\u011Bny.", "2": "Snadn\xE1 \u2013 mal\xE1 obm\u011Bna, opakov\xE1n\xED nebo jednoduch\xE1 inverze.", "3": "St\u0159edn\xED \u2013 v\xEDce \xFAprav, zrcadlen\xED nebo snadn\xE1 z\xE1m\u011Bna podobn\xFDch variant.", "4": "T\u011B\u017Ek\xE1 \u2013 n\u011Bkolik v\xFDjimek nebo neobvykl\xFDch spoj\u016F mezi bloky.", "5": "Velmi t\u011B\u017Ek\xE1 \u2013 v\xEDce v\xFDjimek sou\u010Dasn\u011B a podobnost s jin\xFDmi postupy sv\xE1d\xED k chyb\u011B." },
      difficultySources: ["https://jperm.net/3x3/cfop/ll", "https://cubefreak.net/speed/cfop/oll.php", "https://www.cubeskills.com/uploads/pdf/tutorials/oll-algorithms.pdf", "https://cubingapp.com/algorithms/OLL"],
      selection: "P\u0159ednost maj\xED b\u011B\u017En\xE9 rychl\xE9 sekvence bez rotac\xED, n\xE1vaznost na m\xEDstn\xED PLL a snadn\xE9 zapamatov\xE1n\xED. Po\u0159ad\xED i \u010Dlen\u011Bn\xED jsou doporu\u010Den\xED.",
      sources: "K\xF3dy v refs ozna\u010Duj\xED shodu tah\u016F po sjednocen\xED z\xE1pisu, sm\u011Bru p\u016Flot\xE1\u010Dek a vynech\xE1n\xED \xFAvodn\xEDho U nebo y pro nastaven\xED dr\u017Een\xED. R ozna\u010Duje v\xFDskyt v rekonstrukc\xEDch, nikoli po\u0159ad\xED popularity."
    },
    sources: {
      A: "https://cubingapp.com/algorithms/OLL",
      K: "https://www.cubeskills.com/uploads/pdf/tutorials/oll-algorithms.pdf",
      S: "https://cubesensei.com/algorithms/oll",
      G: "https://speedcubing.org/pages/full-oll",
      R: "https://reco.nz/algs/oll"
    },
    cases: {
      "1": "R U2 R2 F R F' U2 R' F R F'",
      "2": "F R U R' U' F' f R U R' U' f'",
      "3": "f R U R' U' f' U' F R U R' U' F'",
      "4": "f R U R' U' f' U F R U R' U' F'",
      "5": "r' U2 R U R' U r",
      "6": "r U2 R' U' R U' r'",
      "7": "r U R' U R U2 r'",
      "8": "r' U' R U' R' U2 r",
      "9": "R U R' U' R' F R2 U R' U' F'",
      "10": "R U R' U R' F R F' R U2 R'",
      "11": "r' R2 U R' U R U2 R' U M'",
      "12": "M' R' U' R U' R' U2 R U' M",
      "13": "F U R U2 R' U' R U R' F'",
      "14": "R' F R U R' F' R F U' F'",
      "15": "r' U' r R' U' R U r' U r",
      "16": "r U r' R U R' U' r U' r'",
      "17": "R U R' U R' F R F' U2 R' F R F'",
      "18": "R U2 R2 F R F' U2 M' U R U' r'",
      "19": "M U R U R' U' M' R' F R F'",
      "20": "r U R' U' M2 U R U' R' U' M'",
      "21": "R U R' U R U' R' U R U2 R'",
      "22": "R U2 R2 U' R2 U' R2 U2 R",
      "23": "R2 D R' U2 R D' R' U2 R'",
      "24": "r U R' U' r' F R F'",
      "25": "F' r U R' U' r' F R",
      "26": "R' U' R U' R' U2 R",
      "27": "R U R' U R U2 R'",
      "28": "r U R' U' M U R U' R'",
      "29": "R U R' U' R U' R' F' U' F R U R'",
      "30": "F U R U2 R' U' R U2 R' U' F'",
      "31": "R' U' F U R U' R' F' R",
      "32": "S R U R' U' R' F R f'",
      "33": "R U R' U' R' F R F'",
      "34": "R U R2 U' R' F R U R U' F'",
      "35": "R U2 R2 F R F' R U2 R'",
      "36": "L' U' L U' L' U L U L F' L' F",
      "37": "F R U' R' U' R U R' F'",
      "38": "R U R' U R U' R' U' R' F R F'",
      "39": "L F' L' U' L U F U' L'",
      "40": "R' F R U R' U' F' U R",
      "41": "R U R' U R U2 R' F R U R' U' F'",
      "42": "R' U' R U' R' U2 R F R U R' U' F'",
      "43": "R' U' F' U F R",
      "44": "F U R U' R' F'",
      "45": "F R U R' U' F'",
      "46": "R' U' R' F R F' U R",
      "47": "F' L' U' L U L' U' L U F",
      "48": "F R U R' U' R U R' U' F'",
      "49": "r U' r2 U r2 U r2 U' r",
      "50": "r' U r2 U' r2 U' r2 U r'",
      "51": "F U R U' R' U R U' R' F'",
      "52": "R' F' U' F U' R U R' U R",
      "53": "r' U' R U' R' U R U' R' U2 r",
      "54": "r U R' U R U' R' U R U2 r'",
      "55": "R U2 R2 U' R U' R' U2 F R F'",
      "56": "F R U R' U' F' r U R' U' r' F R F'",
      "57": "R U R' U' M' U R U' r'"
    },
    details: {
      "1": { family: "Te\u010Dka", order: 53, ring: "LBRRRFLL", cuts: [2, 6], refs: "AGKRS", difficulty: 3, difficultyReason: "Dva podobn\xE9 bloky s F odd\u011Bluje U2. Prvn\xED za\u010D\xEDn\xE1 R2, druh\xFD R'." },
      "2": { family: "Te\u010Dka", order: 50, ring: "LBBRFFLL", cuts: [6], refs: "GKS", hint: "45 a potom tot\xE9\u017E se \u0161irok\xFDmi f.", difficulty: 2, difficultyReason: "Zn\xE1\u0161-li 45, opakuje\u0161 stejn\xFD postup. Jen ve druh\xE9 \u010D\xE1sti pou\u017Eije\u0161 f a f'." },
      "3": { family: "Te\u010Dka", order: 51, ring: "BBRRUFLL", cuts: [6, 7], refs: "AGKRS", hint: "\u0160irok\xE1 45, pak U' a b\u011B\u017En\xE1 45.", difficulty: 3, difficultyReason: "Oproti 2 obr\xE1t\xED\u0161 po\u0159ad\xED blok\u016F a p\u0159id\xE1\u0161 U'. Pr\xE1v\u011B spojovac\xED tah odli\u0161uje 3 od 4." },
      "4": { family: "Te\u010Dka", order: 52, ring: "LBURRFFL", cuts: [6, 7], refs: "AGKRS", hint: "Jako 3, mezi bloky zm\u011B\u0148 U' na U.", difficulty: 3, difficultyReason: "Oba bloky zn\xE1\u0161 ze 3. P\u0159i vybavov\xE1n\xED se snadno zam\u011Bn\xED spojovac\xED U za U'." },
      "5": { family: "\u010Ctverec", order: 21, ring: "BBRUUULL", cuts: [3], refs: "AGKRS", difficulty: 2, difficultyReason: "Inverze 8. U2 p\u0159ijde hned po \xFAvodn\xEDm r', zat\xEDmco u 8 je a\u017E p\u0159ed koncem." },
      "6": { family: "\u010Ctverec", order: 20, ring: "LUUURFFL", cuts: [3], refs: "AGKRS", difficulty: 2, difficultyReason: "Inverze 7. Mezi \u0161irok\xFDmi tahy jde nejd\u0159\xEDv U2 a pak dvakr\xE1t U'." },
      "7": { family: "Mal\xFD blesk", order: 18, ring: "BURRFFUU", cuts: [4], refs: "AGKRS", hint: "Sune se \u0161irok\xFDm prvn\xEDm a posledn\xEDm tahem.", difficulty: 1, difficultyReason: "Z\xE1pis 27 se m\u011Bn\xED jen na obou konc\xEDch, kde m\xEDsto R a R' pou\u017Eije\u0161 r a r'." },
      "8": { family: "Mal\xFD blesk", order: 19, ring: "UBBRRUFU", cuts: [4], refs: "AGKRS", hint: "Anti-Sune se \u0161irok\xFDm prvn\xEDm a posledn\xEDm tahem.", difficulty: 1, difficultyReason: "Stejn\xE1 \xFAprava jako u 7, tentokr\xE1t na z\xE1klad\u011B 26. Prost\u0159edn\xEDch p\u011Bt tah\u016F z\u016Fst\xE1v\xE1." },
      "9": { family: "Ryba", order: 36, ring: "LUBRUFFU", cuts: [4, 6], refs: "AGKRS", difficulty: 4, difficultyReason: "Prvn\xEDch sedm tah\u016F zn\xE1\u0161 z T permu. Po R2 ale p\u0159ijde U m\xEDsto U' a jin\xFD konec." },
      "10": { family: "Ryba", order: 37, ring: "BBURFULU", cuts: [4, 8], refs: "AGKRS", difficulty: 2, difficultyReason: "Do 27 vlo\u017E\xED\u0161 po \u010Dtvrt\xE9m tahu jedin\xFD zn\xE1m\xFD blok R' F R F'." },
      "11": { family: "Mal\xFD blesk", order: 45, ring: "BBRUFUUL", cuts: [5, 8], refs: "AGKRS", difficulty: 4, difficultyReason: "Uprost\u0159ed je \u0161est posledn\xEDch tah\u016F 27. Neobvykl\xFD za\u010D\xE1tek r' R2 i konec U M' si mus\xED\u0161 spojit s t\xEDmto p\u0159\xEDpadem." },
      "12": { family: "Mal\xFD blesk", order: 46, ring: "UUBURFFL", cuts: [1, 8], refs: "GKS", hint: "M' + 26 + U' M", difficulty: 2, difficultyReason: "Cel\xE1 26 z\u016Fst\xE1v\xE1 pohromad\u011B. Sta\u010D\xED si zapamatovat M' p\u0159ed n\xED a U' M po n\xED." },
      "13": { family: "Tah kon\u011B", order: 39, ring: "BBRUFFUU", cuts: [2, 6], refs: "ARS", difficulty: 4, difficultyReason: "Podob\xE1 se 44, ale prvn\xED U po R je dvojit\xE9 a po R' n\xE1sleduje nav\xEDc U' R U R'. Snadno se plete s 30." },
      "14": { family: "Tah kon\u011B", order: 41, ring: "LBBUUFFU", cuts: [3, 7], refs: "AGKRS", difficulty: 4, difficultyReason: "Po R' F R a U n\xE1sleduje R' F' R. U druh\xE9ho bloku se obrac\xED jen F a z\xE1v\u011Br F U' F' m\xE1 vlastn\xED sm\u011Br." },
      "15": { family: "Tah kon\u011B", order: 23, ring: "BBRUUFLU", cuts: [3, 7], refs: "GKRS", difficulty: 3, difficultyReason: "U 16 obra\u0165 sm\u011Br ka\u017Ed\xE9ho tahu ve stejn\xE9m po\u0159ad\xED. Hl\xEDdej sousedn\xED r a R', kter\xE9 zab\xEDraj\xED r\u016Fzn\xFD po\u010Det vrstev." },
      "16": { family: "Tah kon\u011B", order: 22, ring: "LBUURFFU", cuts: [3, 7], refs: "AGKRS", hint: "Uprost\u0159ed je sexy move.", difficulty: 2, difficultyReason: "Zn\xE1mou \u010Dtve\u0159ici R U R' U' obklopuj\xED dva t\xE9m\u011B\u0159 stejn\xE9 bloky. Uvnit\u0159 prvn\xEDho je U, ve druh\xE9m U'." },
      "17": { family: "Te\u010Dka", order: 54, ring: "UBBRUFLL", cuts: [4, 8], refs: "AGKRS", difficulty: 3, difficultyReason: "Prvn\xEDch osm tah\u016F zn\xE1\u0161 z 10. M\xEDsto jeho z\xE1v\u011Bru p\u0159idej U2 a zopakuj R' F R F'." },
      "18": { family: "Te\u010Dka", order: 55, ring: "LBURUFLL", cuts: [2, 6, 8], refs: "AGKRS", hint: "Prvn\xEDch sedm tah\u016F je stejn\xFDch jako u 1.", difficulty: 3, difficultyReason: "Spojuje prvn\xEDch sedm tah\u016F 1 s posledn\xEDmi p\u011Bti tahy 57. P\u0159echod je U2 M'." },
      "19": { family: "Te\u010Dka", order: 56, ring: "UBURRFLL", cuts: [2, 6, 7], refs: "GKS", hint: "Mezi M U a M' je sexy move, na konci sledgehammer.", difficulty: 3, difficultyReason: "Obsahuje oba bloky 33. Nav\xEDc si pamatuje\u0161 M U p\u0159ed prvn\xEDm a M' mezi nimi." },
      "20": { family: "Te\u010Dka", order: 57, ring: "UBURUFUL", cuts: [4, 5, 9], refs: "AKRS", difficulty: 4, difficultyReason: "P\u0159ipom\xEDn\xE1 28, ale uprost\u0159ed je M2 m\xEDsto M a na konci p\u0159ib\xFDv\xE1 U' M'. Ob\u011B zm\u011Bny se snadno p\u0159ehl\xE9dnou." },
      "21": { family: "K\u0159\xED\u017E", order: 13, ring: "LURURULU", cuts: [4, 8], refs: "AKRS", hint: "Dvakr\xE1t Sune se zkr\xE1cen\xEDm na spoji.", difficulty: 3, difficultyReason: "Dv\u011B 27 se na spoji zkr\xE1t\xED. Po zkr\xE1cen\xED m\xE1 horn\xED vrstva rytmus U, U, U', U, U2." },
      "22": { family: "K\u0159\xED\u017E", order: 14, ring: "LUBUFULU", cuts: [2, 7], refs: "AGKRS", difficulty: 2, difficultyReason: "Z\xE1pis je soum\u011Brn\xFD. Mezi dv\u011Bma U2 se pravideln\u011B st\u0159\xEDdaj\xED t\u0159i R2 a dv\u011B U'." },
      "23": { family: "K\u0159\xED\u017E", order: 15, ring: "UUUUFUFU", cuts: [4, 8], refs: "AGKRS", difficulty: 3, difficultyReason: "D a D' obklopuj\xED R' U2 R. Dal\u0161\xED podobn\xE1 trojice u\u017E kon\u010D\xED opa\u010Dn\xFDm R'." },
      "24": { family: "K\u0159\xED\u017E", order: 11, ring: "BUUUUUFU", cuts: [4], refs: "AGKRS", difficulty: 2, difficultyReason: "Vych\xE1z\xED z 33. Jen prvn\xED tah obou \u010Dtve\u0159ic se prov\xE1d\xED \u0161iroce, ostatn\xEDch \u0161est tah\u016F z\u016Fst\xE1v\xE1." },
      "25": { family: "K\u0159\xED\u017E", order: 12, ring: "LUUUFUUU", cuts: [1, 5], refs: "AGKRS", hint: "Stejn\xE9 tahy jako 24, posledn\xED F' p\u0159esu\u0148 na za\u010D\xE1tek.", difficulty: 2, difficultyReason: "Sta\u010D\xED p\u0159esunout posledn\xED tah 24 na za\u010D\xE1tek. Pozor, tentokr\xE1t u\u017E na konci F' nen\xED." },
      "26": { family: "K\u0159\xED\u017E", order: 2, ring: "UUBURUFU", cuts: [4], refs: "KRS", hint: "Anti-Sune. Stejn\xFD za\u010D\xE1tek m\xE1 42.", difficulty: 1, difficultyReason: "Proti 27 se obr\xE1t\xED sm\u011Br v\u0161ech \u010Dtvrttah\u016F. U2 z\u016Fst\xE1v\xE1 na stejn\xE9m m\xEDst\u011B." },
      "27": { family: "K\u0159\xED\u017E", order: 1, ring: "BURUFUUU", cuts: [4], refs: "AGKRS", hint: "Sune", difficulty: 1, difficultyReason: "Z\xE1kladn\xED Sune m\xE1 jen dv\u011B st\u011Bny a jednoduch\xFD rytmus U, U, U2 mezi st\u0159\xEDdav\xFDmi R a R'." },
      "28": { family: "Orientovan\xE9 rohy", order: 43, ring: "UUURUFUU", cuts: [4, 5], refs: "AGKS", difficulty: 3, difficultyReason: "Za\u010D\xEDn\xE1 jako 24. Po M n\xE1sleduje \u010Dtve\u0159ice U R U' R' zn\xE1m\xE1 ze 44." },
      "29": { family: "Nepravideln\xE9", order: 42, ring: "BUURUFFU", cuts: [4, 7, 10], refs: "KRS", difficulty: 4, difficultyReason: "Za zn\xE1mou prvn\xED \u010Dtve\u0159ic\xED n\xE1sleduj\xED t\u0159i trojice. Pozor na R U' R' uprost\u0159ed a R U R' na konci." },
      "30": { family: "Nepravideln\xE9", order: 40, ring: "LURRUFUU", cuts: [2, 6, 10], refs: "AGKRS", hint: "Uvnit\u0159 dvakr\xE1t R U2 R' U'.", difficulty: 2, difficultyReason: "Za F U se dvakr\xE1t beze zm\u011Bny opakuje R U2 R' U'. Pak u\u017E zb\xFDv\xE1 jen F'." },
      "31": { family: "P", order: 34, ring: "BUUUUFFL", cuts: [3, 7], refs: "AGKRS", difficulty: 2, difficultyReason: "Celou 44 obal\xED\u0161 zleva R' U' a zprava R. Je to tak\xE9 inverze 40." },
      "32": { family: "P", order: 35, ring: "BBUUUUFL", cuts: [1, 5], refs: "AGKRS", hint: "Vych\xE1z\xED z 33. P\u0159idej S na za\u010D\xE1tek a posledn\xED F' roz\u0161i\u0159 na f'.", difficulty: 3, difficultyReason: "J\xE1dro u\u017E zn\xE1\u0161 z 33. Mus\xED\u0161 si ale spojit dv\u011B v\xFDjimky, \xFAvodn\xED S a \u0161irok\xE9 z\xE1v\u011Bre\u010Dn\xE9 f'." },
      "33": { family: "T", order: 4, ring: "BBUUUFFU", cuts: [4], refs: "AGKRS", hint: "Sexy move + sledgehammer. Z\xE1v\u011Br tv\xE9ho Y permu.", difficulty: 1, difficultyReason: "Dv\u011B zn\xE1m\xE9 \u010Dtve\u0159ice za sebou tvo\u0159\xED p\u0159esn\u011B druhou \u010D\xE1st Y permu v aplikaci." },
      "34": { family: "C", order: 33, ring: "LBRUUFUU", cuts: [4, 8], refs: "AGKRS", difficulty: 5, difficultyReason: "Za\u010D\xE1tek p\u0159ipom\xEDn\xE1 33, ale m\xEDsto R' p\u0159ijde R2. Druh\xE1 \u010Dtve\u0159ice kon\u010D\xED U m\xEDsto F' a zb\xFDv\xE1 je\u0161t\u011B R U' F'." },
      "35": { family: "Ryba", order: 38, ring: "UBRUUUFL", cuts: [2, 6], refs: "AGKRS", difficulty: 3, difficultyReason: "Ob\u011B \u010D\xE1sti za\u010D\xEDnaj\xED R U2. Poprv\xE9 pak n\xE1sleduje R2 F R F', podruh\xE9 u\u017E jen R'." },
      "36": { family: "W", order: 29, ring: "UUBUUFLL", cuts: [4, 8], refs: "RS", hint: "Lev\xE9 zrcadlo 38.", difficulty: 3, difficultyReason: "Zrcadlo 38 na lev\xE9 stran\u011B. P\u0159i p\u0159evodu se krom\u011B R na L obracej\xED i sm\u011Bry U a F." },
      "37": { family: "Ryba", order: 5, ring: "UURRUFFU", cuts: [5], refs: "AGKRS", hint: "Za\u010D\xE1tek tv\xE9ho Y permu. Po n\u011Bm v Y n\xE1sleduje 33.", difficulty: 2, difficultyReason: "Jde o prvn\xEDch dev\u011Bt tah\u016F Y permu v aplikaci. Nov\xE9 je hlavn\u011B m\xEDsto, kde se m\xE1\u0161 zastavit." },
      "38": { family: "W", order: 28, ring: "BUURRFUU", cuts: [4, 8], refs: "AGKRS", difficulty: 3, difficultyReason: "Za prvn\xEDmi \u010Dty\u0159mi tahy 27 n\xE1sleduje podobn\xE1 \u010Dtve\u0159ice s ob\u011Bma U obr\xE1cen\u011B. Konec zn\xE1\u0161 z 33." },
      "39": { family: "Velk\xFD blesk", order: 31, ring: "BBUURFUU", cuts: [2, 6], refs: "AGKRS", hint: "Lev\xE9 zrcadlo 40.", difficulty: 3, difficultyReason: "Zrcadlo 40. Uprost\u0159ed je \u0161est tah\u016F s levou stranou a po nich je\u0161t\u011B U' L'." },
      "40": { family: "Velk\xFD blesk", order: 30, ring: "UBBUUFLU", cuts: [2, 6], refs: "AGKRS", difficulty: 2, difficultyReason: "Mezi po\u010D\xE1te\u010Dn\xEDm R' a z\xE1v\u011Bre\u010Dn\xFDm U R je cel\xE1 45." },
      "41": { family: "Nepravideln\xE9", order: 16, ring: "BUBRUFUU", cuts: [7], refs: "AGKRS", hint: "27 + 45", difficulty: 1, difficultyReason: "Dva cel\xE9 zn\xE1m\xE9 algoritmy 27 a 45 navazuj\xED bez zm\u011Bny jedin\xE9ho tahu." },
      "42": { family: "Nepravideln\xE9", order: 17, ring: "UBURFUFU", cuts: [7], refs: "AGKRS", hint: "26 + 45", difficulty: 1, difficultyReason: "Stejn\xFD konec jako u 41. Za\u010D\xEDn\xE1\u0161 ale 26 a pak plynule pokra\u010Duje\u0161 45." },
      "43": { family: "P", order: 7, ring: "UUURFFFU", cuts: [2], refs: "AKRS", difficulty: 2, difficultyReason: "Pouze \u0161est tah\u016F. Za R' n\xE1sleduje U' F' U F a z\xE1v\u011Bre\u010Dn\xE9 R." },
      "44": { family: "P", order: 6, ring: "UURRRFUU", cuts: [1, 5], refs: "AKRS", hint: "Oproti 45 uvnit\u0159 za\u010D\xEDn\xE1\u0161 U.", difficulty: 1, difficultyReason: "P\u0159esn\xE1 inverze 45. Mezi F a F' je zn\xE1m\xE1 \u010Dtve\u0159ice za\u010D\xEDnaj\xEDc\xED U." },
      "45": { family: "T", order: 3, ring: "LBUUUFLU", cuts: [1, 5], refs: "AGKRS", hint: "F + sexy move + F'", difficulty: 1, difficultyReason: "Mezi F a F' sta\u010D\xED jedin\xE1 zn\xE1m\xE1 \u010Dtve\u0159ice R U R' U'." },
      "46": { family: "C", order: 32, ring: "UURRRUUL", cuts: [2, 6], refs: "AGKRS", hint: "Uprost\u0159ed je sledgehammer.", difficulty: 2, difficultyReason: "Uprost\u0159ed je druh\xE1 \u010Dtve\u0159ice 33. Okraje R' U' a U R se vz\xE1jemn\u011B ru\u0161\xED, kdy\u017E st\u0159ed vynech\xE1\u0161." },
      "47": { family: "L", order: 9, ring: "BURURFFL", cuts: [1, 5, 9], refs: "AGKRS", hint: "Lev\xE9 zrcadlo 48.", difficulty: 2, difficultyReason: "Zrcadlo 48. Sta\u010D\xED si vybavit levou \u010Dtve\u0159ici L' U' L U a dvakr\xE1t ji zopakovat mezi F' a F." },
      "48": { family: "L", order: 8, ring: "LUBRFFLU", cuts: [1, 5, 9], refs: "AGKRS", hint: "Jako 45, vnit\u0159n\xED \u010Dtve\u0159ici ud\u011Blej dvakr\xE1t.", difficulty: 1, difficultyReason: "Oproti 45 jen zopakuje\u0161 stejnou vnit\u0159n\xED \u010Dtve\u0159ici. \u017D\xE1dn\xE9 nov\xE9 tahy mezi opakov\xE1n\xEDmi." },
      "49": { family: "L", order: 26, ring: "LUBUFFLL", cuts: [2, 7], refs: "AGKRS", difficulty: 3, difficultyReason: "V\u0161echny prav\xE9 tahy jsou \u0161irok\xE9. Mezi krajn\xEDmi r se opakuje r2 a je t\u0159eba udr\u017Eet rytmus U', U, U, U'." },
      "50": { family: "L", order: 27, ring: "LBBUFULL", cuts: [2, 7], refs: "AGKRS", difficulty: 2, difficultyReason: "Inverze 49. T\u0159i r2 z\u016Fst\xE1vaj\xED na m\xEDst\u011B a rytmus se obrac\xED na U, U', U', U." },
      "51": { family: "I", order: 10, ring: "BBRURFFU", cuts: [1, 5, 9], refs: "AKRS", hint: "Jako 44, vnit\u0159n\xED \u010Dtve\u0159ici ud\u011Blej dvakr\xE1t.", difficulty: 1, difficultyReason: "Stejn\xE9 pravidlo jako u 48, tentokr\xE1t zdvoj\xED\u0161 prost\u0159edn\xED \u010Dtve\u0159ici 44." },
      "52": { family: "I", order: 47, ring: "LUBRFULL", cuts: [5], refs: "ARS", difficulty: 4, difficultyReason: "P\u0159echod z R' F' U' F U' na R U R' U R m\u011Bn\xED pou\u017Eitou st\u011Bnu i sm\u011Br horn\xEDch tah\u016F. Chyb\xED p\u0159esn\xE9 opakov\xE1n\xED." },
      "53": { family: "L", order: 25, ring: "LBRURULL", cuts: [4, 8], refs: "AGKRS", difficulty: 3, difficultyReason: "Stejn\xE9 po\u0159ad\xED vrstev jako u 54. Obrac\xED\u0161 sm\u011Bry v\u0161ech \u010Dtvrttah\u016F a nech\xE1v\xE1\u0161 U2 na m\xEDst\u011B." },
      "54": { family: "L", order: 24, ring: "LURURFLL", cuts: [4, 8], refs: "AGKRS", hint: "Jako 21, krajn\xED tahy jsou \u0161irok\xE9.", difficulty: 2, difficultyReason: "Z 21 p\u0159evezme\u0161 v\u0161ech dev\u011Bt vnit\u0159n\xEDch tah\u016F. Jen oba krajn\xED tahy jsou \u0161irok\xE9." },
      "55": { family: "I", order: 48, ring: "LURRRULL", cuts: [3, 7], refs: "AS", difficulty: 5, difficultyReason: "Za\u010D\xEDn\xE1 jako 22, ale po prvn\xEDm U' se vzor rozpadne. Je t\u0159eba vybavit si R U' R', potom U2 a a\u017E pak F R F'." },
      "56": { family: "I", order: 49, ring: "LBRURFLU", cuts: [6], refs: "RS", hint: "45 + 24", difficulty: 1, difficultyReason: "V\u0161ech 14 tah\u016F pokryj\xED dv\u011B u\u017E zn\xE1m\xE9 sekvence. Nejd\u0159\xEDv 45 a bez \xFApravy hned 24." },
      "57": { family: "Orientovan\xE9 rohy", order: 44, ring: "UBUUUFUU", cuts: [4, 5], refs: "AGKRS", difficulty: 3, difficultyReason: "Inverze 28. \u0160irok\xFD tah se p\u0159esouv\xE1 na konec a M uprost\u0159ed se m\u011Bn\xED na M'." }
    }
  };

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
    Ja: "L' U' L F L' U' L U L F' L2 U L U",
    Jb: "R U R' F' R U R' U' R' F R2 U' R' U'",
    Ra: "R U R' F' R U2 R' U2 R' F R U R U2 R' U'",
    Rb: "R' U2 R U2 R' F R U R' U' R' F' R2 U'",
    F: "R' U' F' R U R' U' R' F R2 U' R' U' R U R' U R",
    Y: "F R U' R' U' R U R' F' R U R' U' R' F R F'",
    V: "R' U R' U' R D' R' D R' U D' R2 U' R2 D R2",
    Na: "R U R' U R U R' F' R U R' U' R' F R2 U' R' U2 R U' R'",
    Nb: "R' U L' U2 R U' L R' U L' U2 R U' L U",
    Ga: "R2 U R' U R' U' R U' R2 D U' R' U R D'",
    Gb: "R' U' R U D' R2 U R' U R U' R U' R2 D",
    Gc: "R2 U' R U' R U R' U R2 D' U R U' R' D",
    Gd: "R U R' U' D R2 U' R U' R' U R' U R2 D'"
  });
  var sets = [{ id: "pll", label: "PLL", cases: pll }, oll_default];
  function createCatalog(groups = sets) {
    const entries = /* @__PURE__ */ new Map();
    for (const group of groups) {
      for (const [name, algorithm] of Object.entries(group.cases)) {
        const id = group.id + "/" + name;
        if (entries.has(id)) throw Error("Duplicate case " + id);
        const details = group.details?.[name];
        const difficulty = details?.difficulty;
        entries.set(id, {
          id,
          group: group.id,
          name,
          label: group.id === "pll" ? name + " perm" : (group.label ? group.label + " " : "") + name,
          family: details?.family,
          difficulty,
          difficultyReason: details?.difficultyReason,
          difficultyLabel: group.guide?.difficultyScale?.[difficulty]?.split(" \u2013 ")[0],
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
  function paintPreview(canvas, state, group) {
    const oll = group === "oll";
    const yellow = palette[1][1];
    const step2 = oll ? 25 : 23;
    const tile = step2 - 3;
    const sideWidth = oll ? 5 : 10;
    const sideOffset = oll ? 42.5 : 42;
    canvas.width = canvas.height = 96;
    const ctx2 = canvas.getContext("2d");
    function sticker(x, y, w, h, color) {
      ctx2.fillStyle = color;
      ctx2.beginPath();
      ctx2.roundRect(x - w / 2, y - h / 2, w, h, oll ? 2.5 : 2);
      ctx2.fill();
    }
    for (const piece of state) {
      const [x, y, z] = piece.p;
      if (y !== 1) continue;
      const cx = 48 + step2 * x, cy = 48 + step2 * z;
      const top = piece.basis[1][1] === 1;
      sticker(cx, cy, tile, tile, oll ? top ? yellow : "#505661" : "#b8bec7");
      for (const axis of [0, 2]) {
        const sign = piece.p[axis];
        if (!sign) continue;
        const original = piece.basis.findIndex((v) => v[axis] !== 0);
        const color = palette[original][piece.home[original] === 1 ? 1 : 0];
        if (oll && color !== yellow) continue;
        const side = 48 + sign * sideOffset;
        if (axis === 0) sticker(side, cy, sideWidth, 20, color);
        else sticker(cx, side, 20, sideWidth, color);
      }
    }
  }
  function paint({
    cv: cv2,
    ctx: ctx2,
    ts: ts2,
    states: states2,
    pos: pos2,
    yaw: yaw2,
    pitch: pitch2,
    split: split2 = 0.6,
    dual: dual2 = true
  }) {
    const slot = $("pair").checked ? $("slot").value : null;
    const w = cv2.clientWidth, h = cv2.clientHeight, r = Math.min(devicePixelRatio, 2);
    if (!w || !h) return;
    if (cv2.width !== Math.round(w * r) || cv2.height !== Math.round(h * r)) {
      cv2.width = Math.round(w * r);
      cv2.height = Math.round(h * r);
    }
    ctx2.setTransform(r, 0, 0, r, 0, 0);
    ctx2.clearRect(0, 0, w, h);
    const i = Math.floor(pos2), f = pos2 - i, phase = 0.5 - 0.5 * Math.cos(Math.PI * f);
    const state = f ? move(states2[i], ts2[i], phase) : states2[i];
    function drawAt(x, angle, scale) {
      ctx2.setTransform(scale, 0, 0, -scale, x * r, h * r / 2);
      paintView(ctx2, state, angle, pitch2, slot);
    }
    if (!dual2) {
      const angle = split2 < 0.5 ? yaw2 + Math.PI : yaw2;
      drawAt(w / 2, angle, Math.min(w * 0.178, h / 5.5) * r);
      return;
    }
    const base = Math.min(w * 0.178, h / (0.6 * 5.5)) * r;
    drawAt(w * split2 / 2, yaw2, base * split2);
    drawAt(w * (1 + split2) / 2, yaw2 + Math.PI, base * (1 - split2));
  }
  function paintView(ctx2, state, yaw2, pitch2, slot) {
    const faces = [];
    const view = (v) => rot(rot(v, 1, yaw2), 0, pitch2);
    for (const o of state) {
      let p = view(o.p), b = o.basis.map(view), [x, y, z] = o.home, fade = slot !== null && !(y <= 0 && [x, z].join() === slot);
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
  var difficultyDialog = $("difficultyDialog");
  var input = $("notation");
  var catalog = createCatalog();
  var lastCase = /* @__PURE__ */ new Map([
    ["pll", "pll/Rb"],
    ["oll", "oll/1"]
  ]);
  var activeGroup;
  var activeId;
  var pendingFrame;
  var CUSTOM = "custom";
  var caseControls = /* @__PURE__ */ new Map();
  var selecting = false;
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
    const name = item.family ? item.label + " \xB7 " + item.family : item.label;
    const label = item.difficulty ? name + " \xB7 Obt\xED\u017Enost " + item.difficulty + "/5" : name;
    button.setAttribute("aria-pressed", selecting ? practice : id === activeId);
    button.dataset.practice = String(practice);
    button.title = selecting ? (practice ? "Odebrat z procvi\u010Dov\xE1n\xED \xB7 " : "P\u0159idat k procvi\u010Den\xED \xB7 ") + label : label + (practice ? " \xB7 K procvi\u010Den\xED" : "");
    button.setAttribute("aria-label", button.title);
    const optionLabel = (practice ? "\u2691 " : "") + name + (item.difficulty ? " \xB7 " + item.difficulty + "/5" : "");
    if (option.textContent !== optionLabel) option.textContent = optionLabel;
    if (id === activeId) {
      $("learned").checked = checkbox.checked;
      $("learned").setAttribute("aria-label", checkbox.title);
      $("pick").dataset.practice = String(practice);
    }
  }
  function updateProgress(groupId) {
    if (groupId === CUSTOM) return;
    let learned = 0, remaining = 0;
    for (const { id, group } of catalog.values()) {
      if (group !== groupId) continue;
      if (caseControls.get(id).checkbox.checked) learned++;
      else remaining++;
    }
    $(groupId + "LearnedCount").textContent = String(learned);
    $(groupId + "RemainingCount").textContent = String(remaining);
    const description = "Um\xEDm " + learned + ", zb\xFDv\xE1 " + remaining;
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
    $("practice").title = selecting ? "Dokon\u010Dit v\xFDb\u011Br" : "Ozna\u010Dit algoritmy k procvi\u010Den\xED";
    $("practiceHint").hidden = !selecting;
    $("pick").disabled = selecting;
    for (const id of caseControls.keys()) refreshCase(id);
  }
  $("practice").onclick = () => selectCases(!selecting);
  $("learned").onchange = () => setLearned(activeId, $("learned").checked);
  function draw() {
    paint({ cv, ctx, ts, states, pos, yaw, pitch, split, dual });
  }
  var ts;
  var states;
  var pos = 0;
  var mode = 0;
  var last = 0;
  var repeat = false;
  var wait = 0;
  var dual = true;
  var split;
  var yaw;
  var pitch;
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
    const done = catalog.get(activeId).group === "oll" ? "OLL hotovo" : "Slo\u017Eeno";
    $("count").textContent = pos === ts.length ? `${done} \xB7 ${ts.length} / ${ts.length}` : `Tah ${i + 1} z ${ts.length}`;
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
  function resetView() {
    split = 0.6;
    yaw = -0.62 + (activeId === "pll/Ja" ? Math.PI / 2 : 0);
    pitch = 0.54;
  }
  function showGroup(group) {
    if (activeGroup === group) return;
    if (selecting) selectCases(false);
    activeGroup = group;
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
    ts = parse(item.algorithm);
    states = frames(ts);
    $("name").textContent = item.label;
    $("family").textContent = item.family ?? "";
    const difficulty = $("difficulty");
    difficulty.hidden = !item.difficulty;
    if (item.difficulty) {
      const score = item.difficulty + "/5";
      difficulty.dataset.level = String(item.difficulty);
      $("difficultyScore").textContent = score;
      difficulty.title = "Obt\xED\u017Enost zapamatov\xE1n\xED " + score + " \xB7 Zobrazit vysv\u011Btlen\xED";
      difficulty.setAttribute("aria-label", difficulty.title);
    }
    $("pickedPreview").hidden = id === CUSTOM;
    if (id !== CUSTOM) paintPreview($("pickedPreview"), states[0], item.group);
    $("pick").value = id;
    for (const caseId of caseControls.keys()) refreshCase(caseId);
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
    resetView();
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
    if (item.id !== CUSTOM) {
      const preview = document.createElement("canvas");
      preview.setAttribute("aria-hidden", "true");
      paintPreview(preview, frames(parse(item.algorithm))[0], item.group);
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
    checkbox.title = "Um\xEDm " + item.label;
    checkbox.setAttribute("aria-label", checkbox.title);
    checkbox.checked = loadFlag(item.id, "learned");
    checkbox.onchange = () => setLearned(item.id, checkbox.checked);
    const tile = document.createElement("div");
    tile.className = item.id === CUSTOM ? "case custom" : "case";
    tile.append(b, checkbox);
    caseControls.set(item.id, {
      tile,
      button: b,
      checkbox,
      option,
      practice: loadFlag(item.id, "practice")
    });
    if (item.id === CUSTOM) {
      $("cases").append(tile);
      $("pick").add(option);
    }
  }
  $("pick").onchange = (e) => choose(e.target.value);
  $("bar").oninput = (e) => seek(+e.target.value);
  $("dual").onclick = () => {
    dual = !dual;
    $("dual").setAttribute("aria-pressed", dual);
    $("dual").title = dual ? "Vypnout dvojit\xFD pohled" : "Zapnout dvojit\xFD pohled";
    cv.setAttribute(
      "aria-label",
      dual ? "Dva oto\u010Dn\xE9 pohledy na stejnou kostku z protilehl\xFDch stran" : "Oto\u010Dn\xE1 3D kostka"
    );
    draw();
  };
  $("home").onclick = () => {
    resetView();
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
      Math.min(1.55, pitch + (e.clientY - drag[1]) * 0.012)
    );
    drag = [e.clientX, e.clientY];
    draw();
  };
  cv.onlostpointercapture = () => drag = null;
  $("difficulty").onclick = () => {
    const item = catalog.get(activeId);
    if (!item.difficulty) return;
    run(0);
    $("difficultyTitle").textContent = item.label + " \xB7 " + item.family;
    $("difficultyLabel").textContent = item.difficultyLabel + " \xB7 " + item.difficulty + "/5";
    $("difficultyReason").textContent = item.difficultyReason;
    difficultyDialog.dataset.level = String(item.difficulty);
    difficultyDialog.showModal();
  };
  $("closeDifficulty").onclick = () => difficultyDialog.close();
  $("edit").onclick = () => {
    if (selecting) selectCases(false);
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
    else if (catalog.get(CUSTOM).algorithm !== item.algorithm) {
      setLearned(CUSTOM, false);
      setPractice(CUSTOM, false);
    }
    catalog.set(CUSTOM, item);
    choose(CUSTOM);
    dlg.close();
  };
  function onKey(e) {
    if (difficultyDialog.open) return;
    if (selecting) {
      if (e.key === "Escape" && !$("menu").open && !dlg.open) {
        selectCases(false);
        $("practice").focus();
      }
      return;
    }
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
  function deactivate() {
    if (selecting) selectCases(false);
    run(0);
    drag = null;
    if (dlg.open) dlg.close();
    if (difficultyDialog.open) difficultyDialog.close();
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
