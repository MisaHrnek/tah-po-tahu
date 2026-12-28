import f2l from "../research/f2l.json" with { type: "json" };
import oll from "../research/oll.json" with { type: "json" };

// The complete sequences include any final U adjustment. The inverse sets
// the learning position for the preview and the player alike.
export const pll = Object.freeze({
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
  Gd: "R U R' U' D R2 U' R U' R' U R' U R2 D'",
});
// IDs are independent of labels. Never add user input to the built-in sets.
export const sets = [{ id: "pll", label: "PLL", cases: pll }, oll, f2l];
export function createCatalog(groups = sets) {
  const entries = new Map();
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
        label:
          group.id === "pll"
            ? name + " perm"
            : (group.label ? group.label + " " : "") + name,
        family: details?.family,
        setup: details?.setup,
        alternatives: details?.alternatives,
        hint: details?.hint,
        order: details?.order,
        minHTM: details?.minHTM,
        difficulty,
        difficultyReason: details?.difficultyReason,
        difficultyLabel:
          group.guide?.difficultyScale?.[difficulty]?.split(" – ")[0],
        algorithm,
      });
    }
  }
  return entries;
}
