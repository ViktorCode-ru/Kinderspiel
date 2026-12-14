// ============================================================
//  Steuerung: Mensch (Touch + Tastatur) und Computer
// ============================================================
export const human = { l: 0, r: 0, u: 0, d: 0, pend: { p: 0, k: 0, x: 0, t: 0 }, tap: { l: 0, r: 0, u: 0, d: 0 }, padL: 0, padR: 0, padU: 0, padD: 0, keyL: 0, keyR: 0, keyU: 0, keyD: 0 };
export function readHuman() {
  const T = human.tap;   // kurze Tipper zählen mindestens ein Bild lang
  const o = { l: human.padL || human.keyL || T.l, r: human.padR || human.keyR || T.r, u: human.padU || human.keyU || T.u, d: human.padD || human.keyD || T.d,
    pP: human.pend.p > 0, kP: human.pend.k > 0, xP: human.pend.x > 0, tP: human.pend.t > 0 };
  human.pend.p = human.pend.k = human.pend.x = human.pend.t = 0; T.l = T.r = T.u = T.d = 0;
  return o;
}
