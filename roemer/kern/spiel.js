// Spielkern ohne Bildschirm: rechnet Truppe, Gegner, Schüsse, Tore, Fässer, Erfahrung, Sieg und Niederlage.
// Er kennt keine Namen, sondern liest nur Werte aus den Steckbriefen in inhalt/.
import { rnd, setSaat } from './zufall.js';
import { WAFFEN } from '../inhalt/waffen/index.js';
import { GEGNER } from '../inhalt/gegner/index.js';
import { KARTEN } from '../inhalt/karten/index.js';
import { BONI } from '../inhalt/boni/index.js';

export const FELD = { start: -62, truppe: 2, rand: 5.2, tor: -4.65, fass: 4.65, tempo: 5 };   // z: vorne +, hinten –
export const MAX_TRUPPE = 60, SCHUETZEN = 12, DT = 1 / 60;
export let G = null;
export function setG(g) { G = g; }

// Platz des i-ten Kämpfers in der Truppe (Sonnenblumen-Muster), Abstand zur Mitte
export function platz(i) { const r = 0.5 * Math.sqrt(i), a = i * 2.39996; return [Math.cos(a) * r, Math.sin(a) * r]; }
export const radius = () => 0.35 + 0.5 * Math.sqrt(Math.min(G.n, 40));
const melde = (art, d = {}) => G.ereignisse.push({ art, ...d });

function planen(L) {
  const p = [];
  for (const w of L.wellen || []) p.push({ bei: w.bei, art: 'welle', ...w });
  for (const t of L.tore || []) p.push({ bei: t.bei, art: 'tor', ...t });
  for (const f of L.faesser || []) p.push({ bei: f.bei, art: 'fass', ...f });
  for (const k of L.kisten || []) p.push({ bei: k.bei, art: 'kiste', ...k });
  if (L.boss) p.push({ bei: L.boss.bei, art: 'welle', gegner: L.boss.gegner, anzahl: 1, reihe: 1 });
  return p.sort((a, b) => a.bei - b.bei);
}

export function neuesSpiel({ level, modus = 'normal', verb = {}, saat = Date.now() }) {
  setSaat(saat);
  const leicht = modus === 'leicht', v = k => verb[k] || 0;
  G = {
    L: level, modus, leicht, t: 0, phase: 'spiel', x: 0, ziel: 0, n: (leicht ? 6 : 4) + v('start'),
    waffe: level.waffe || 'pistole', waffenStufe: 1, ladung: 0, schuetze: 0,
    b: { schaden: 1 + 0.15 * v('schaden'), tempo: 1 + 0.1 * v('tempo'), durch: 0, kugeln: 0, schild: 0, glueck: 1, muenzen: 1 + 0.2 * v('muenzen'), eis: 0 },
    genommen: {}, xp: 0, stufe: 1, auswahl: null, muenzen: 0, besiegt: 0, verluste: 0, runde: 0,
    gegner: [], schuesse: [], dinge: [], pfeile: [], ereignisse: [], plan: planen(level), pi: 0, ende: 0, nr: 1,
  };
  return G;
}

export const xpBrauch = () => 8 + (G.stufe - 1) * 7;
export const staerke = () => (G.L.staerke || 1) * (G.leicht ? 0.7 : 1);
export const boss = () => G.gegner.find(e => e.def.verhalten === 'boss');
// Fortschritt im Level 0–1 (Endlos: Runde läuft voll)
export function fortschritt() { const e = G.plan.at(-1); return e ? Math.min(1, G.t / (e.bei + 12)) : 1; }

function neuerGegner(id, x, z) {
  const def = GEGNER[id], leben = def.leben * staerke();
  G.gegner.push({ nr: G.nr++, id, def, x, z, x0: x, leben, max: leben, eis: 0, blitz: 0, uhr: rnd() * 2, uhr2: 3, ph: rnd() * 6.28, halt: def.halt });
}
function erscheine(p) {
  if (p.art === 'welle') {
    const reihe = p.reihe || 5, ab = GEGNER[p.gegner].abstand || 1.05;
    for (let i = 0; i < p.anzahl; i++) {
      const r = Math.floor(i / reihe), inReihe = Math.min(reihe, p.anzahl - r * reihe), s = (i % reihe) - (inReihe - 1) / 2;
      neuerGegner(p.gegner, s * ab + (rnd() - 0.5) * 0.25 + (p.x || 0), FELD.start - r * ab * 1.35 - rnd() * 0.5);
    }
    if (GEGNER[p.gegner].verhalten === 'boss') melde('boss', { id: p.gegner });
  } else if (p.art === 'tor') G.dinge.push({ nr: G.nr++, art: 'tor', bonus: p.bonus, wert: p.wert, mehr: 0, voll: 0, x: FELD.tor, z: FELD.start });
  else if (p.art === 'fass') { const l = p.treffer * (G.leicht ? 0.7 : 1); G.dinge.push({ nr: G.nr++, art: 'fass', waffe: p.waffe, leben: l, x: FELD.fass, z: FELD.start }); }
  else G.dinge.push({ nr: G.nr++, art: 'kiste', muenzen: p.muenzen, leben: p.treffer * (G.leicht ? 0.7 : 1), x: FELD.fass, z: FELD.start });
}

export function verliere(k) {
  if (G.leicht) k = Math.max(1, Math.round(k / 2));
  while (k > 0 && G.b.schild > 0) { G.b.schild--; k--; melde('schild', { x: G.x }); }
  if (k <= 0) return;
  k = Math.min(k, G.n); G.n -= k; G.verluste += k; melde('verlust', { x: G.x, z: FELD.truppe, k });
}
export function mehrKaempfer(k) { G.n = Math.min(MAX_TRUPPE, G.n + k); }
export function nimmWaffe(id) {
  if (id === G.waffe) G.waffenStufe++; else { G.waffe = id; G.waffenStufe = Math.max(1, G.waffenStufe); }
  G.ladung = 0; melde('waffe', { id, stufe: G.waffenStufe });
}

function schiesse() {
  const w = WAFFEN[G.waffe], k = Math.min(G.n, SCHUETZEN); if (!k) return;
  G.ladung += w.proSekunde * G.b.tempo * DT * k;                       // alle Schützen schießen versetzt
  while (G.ladung >= 1) {
    G.ladung--; G.schuetze = (G.schuetze + 1) % k;
    const [px, pz] = platz(G.schuetze), x = G.x + px, z = FELD.truppe + pz - 1;
    const anz = (w.kugeln || 1) + G.b.kugeln, st = w.streuung || (G.b.kugeln ? 0.05 : 0);
    const schaden = w.schaden * G.b.schaden * (1 + 0.35 * (G.waffenStufe - 1)) * (G.n / k);
    let hilfe = 0;
    if (G.leicht) { let beste = 1e9; for (const e of G.gegner) { const dx = e.x - x, dz = z - e.z; if (dz > 2 && dz < 30 && Math.abs(dx) < 1.8 && dz < beste) { beste = dz; hilfe = dx / dz; } } }
    for (let i = 0; i < anz; i++) G.schuesse.push({ x, z, vx: ((i - (anz - 1) / 2) * st + hilfe) * w.flug, vz: -w.flug, rest: w.reichweite, schaden: anz > 1 && !w.kugeln ? schaden * 0.75 : schaden, durch: (w.durchschlag || 0) + G.b.durch, w, schon: null });
    melde('schuss');
  }
}

function triff(e, schaden, w) {
  e.leben -= schaden; e.blitz = 0.12;
  if (w.eis || G.b.eis) e.eis = Math.max(e.eis, w.eis || G.b.eis);
  if (w.stoss && e.def.verhalten !== 'boss') e.z -= w.stoss;
  if (e.leben <= 0 && !e.tot) {
    e.tot = true; G.besiegt++; G.xp += e.def.xp; G.muenzen += e.def.muenzen * G.b.muenzen;
    melde('puff', { x: e.x, z: e.z, gross: e.def.groesse || 1 });
    if (e.def.zerfaellt) for (let i = 0; i < e.def.zerfaellt.anzahl; i++) neuerGegnerSpaeter.push([e.def.zerfaellt.gegner, e.x + (i - (e.def.zerfaellt.anzahl - 1) / 2) * 0.9, e.z - 0.5]);
  }
}
let neuerGegnerSpaeter = [];

function bewegeSchuesse() {
  for (const s of G.schuesse) {
    s.x += s.vx * DT; s.z += s.vz * DT; s.rest -= s.w.flug * DT;
    if (s.rest <= 0) { s.weg = true; continue; }
    for (const e of G.gegner) {
      if (e.tot || Math.abs(e.z - s.z) > e.def.radius + 0.35 || Math.abs(e.x - s.x) > e.def.radius + 0.12 || s.schon?.includes(e.nr)) continue;
      if (s.w.umkreis) {
        melde('knall', { x: s.x, z: s.z, r: s.w.umkreis });
        for (const a of G.gegner) if (!a.tot && Math.hypot(a.x - s.x, a.z - s.z) < s.w.umkreis + a.def.radius) triff(a, s.schaden, s.w);
        s.weg = true; break;
      }
      triff(e, s.schaden, s.w);
      if (s.durch > 0) { s.durch--; (s.schon ??= []).push(e.nr); } else { s.weg = true; break; }
    }
    if (s.weg) continue;
    for (const d of G.dinge) {
      if (d.weg || Math.abs(d.z - s.z) > 0.8 || Math.abs(d.x - s.x) > (d.art === 'tor' ? 1.35 : 0.95)) continue;
      if (d.art === 'tor') {
        if (!BONI[d.bonus].wachsen || d.mehr >= 8) continue;          // Schüsse fliegen durch
        d.voll += s.schaden * G.b.glueck; const brauch = 7 * staerke() * (1 + d.mehr * 0.7);
        if (d.voll >= brauch) { d.voll -= brauch; d.mehr++; d.wert++; melde('torPlus', { nr: d.nr }); }
      } else {
        d.leben -= s.schaden; d.blitz = 0.1;
        if (d.leben <= 0) {
          d.weg = true; melde('fass', { x: d.x, z: d.z });
          if (d.waffe) nimmWaffe(d.waffe); else { const m = Math.round(d.muenzen * G.b.muenzen); G.muenzen += m; melde('muenzen', { x: d.x, z: d.z, m }); }
        }
      }
      s.weg = true; break;
    }
  }
  G.schuesse = G.schuesse.filter(s => !s.weg);
}

function bewegeGegner() {
  const r = radius(), trommler = G.gegner.filter(e => e.def.antrieb);
  for (const e of G.gegner) {
    if (e.tot) continue;
    const d = e.def; e.eis = Math.max(0, e.eis - DT); e.blitz = Math.max(0, e.blitz - DT); e.uhr += DT;
    let v = d.tempo * (e.eis > 0 ? (d.verhalten === 'boss' ? 0.75 : 0.45) : 1);
    if (!d.antrieb && trommler.some(t => Math.abs(t.z - e.z) < t.def.antrieb.weite)) v *= trommler[0].def.antrieb.faktor;
    e.v = v;
    if (d.halt != null && e.z >= e.halt) {
      v = 0; e.v = 0;
      if (d.verhalten === 'boss') { e.halt += 0.22 * DT; e.z = e.halt; }
      const w = d.wurf;
      if (w && e.uhr >= w.alle) {
        e.uhr = 0;
        for (let i = 0; i < w.anzahl; i++) { const zx = G.x + (i - (w.anzahl - 1) / 2) * 2.6, dz = FELD.truppe - e.z; G.pfeile.push({ x: e.x, z: e.z, zx, vx: (zx - e.x) / dz * w.flug, vz: w.flug, kraft: w.kraft, r: w.radius, form: w.form }); }
        melde('wurf', { x: e.x, z: e.z });
      }
      if (d.ruf) { e.uhr2 -= DT; if (e.uhr2 <= 0) { e.uhr2 = d.ruf.alle; for (let i = 0; i < d.ruf.anzahl; i++) neuerGegnerSpaeter.push([d.ruf.gegner, (i - (d.ruf.anzahl - 1) / 2) * 1.1, e.z - 3 - (i % 2)]); melde('ruf'); } }
    }
    e.z += v * DT;
    if (d.verhalten === 'zickzack') e.x = e.x0 + Math.sin(G.t * 2.2 + e.ph) * 1.5;
    const dx = G.x - e.x;
    if (d.verhalten !== 'boss' && e.z > -13 && d.halt == null) { const z = Math.sign(dx) * Math.min(Math.abs(dx), 1.5 * DT); e.x += z; e.x0 += z; }   // sucht die Truppe
    if (e.z >= FELD.truppe - r - 0.4) {
      e.z = Math.min(e.z, FELD.truppe);
      const z = Math.sign(dx) * Math.min(Math.abs(dx), 5 * DT); e.x += z; e.x0 += z;
      if (Math.abs(G.x - e.x) < r + d.radius) {
        verliere(d.kraft);
        if (d.verhalten === 'boss') { e.z -= 6; e.halt -= 6; } else { e.tot = true; G.besiegt++; G.xp += d.xp; melde('puff', { x: e.x, z: e.z, gross: d.groesse || 1 }); }
      }
    }
  }
  G.gegner = G.gegner.filter(e => !e.tot);
  for (const n of neuerGegnerSpaeter) neuerGegner(...n);
  neuerGegnerSpaeter = [];
}

function bewegeDinge() {
  const r = radius();
  for (const d of G.dinge) {
    d.z += FELD.tempo * DT; d.blitz = Math.max(0, (d.blitz || 0) - DT);
    if (d.art === 'tor' && !d.weg && d.z >= FELD.truppe - 0.3) {
      if (Math.abs(G.x - d.x) < 1.75) { const vor = G.n; BONI[d.bonus].wirke(G, d.wert, { mehrKaempfer, verliere }); d.weg = true; melde('tor', { x: d.x, z: d.z, plus: G.n - vor }); }
      else if (d.z > FELD.truppe + 1) d.vorbei = true;
    }
    if (d.z > 12) d.weg = true;
  }
  G.dinge = G.dinge.filter(d => !d.weg);
  for (const p of G.pfeile) {
    p.x += p.vx * DT; p.z += p.vz * DT;
    if (p.z >= FELD.truppe - 0.5) { p.weg = true; if (Math.abs(p.x - G.x) < r * 0.75 + p.r) verliere(p.kraft); else melde('daneben', { x: p.x, z: p.z }); }
  }
  G.pfeile = G.pfeile.filter(p => !p.weg);
}

function stufeRauf() {
  if (G.xp < xpBrauch()) return;
  G.xp -= xpBrauch(); G.stufe++;
  const topf = Object.values(KARTEN).filter(k => (G.genommen[k.id] || 0) < (k.max || 99));
  G.auswahl = [];
  while (G.auswahl.length < 3 && topf.length) {
    const summe = topf.reduce((a, k) => a + (k.gewicht || 1), 0); let w = rnd() * summe, i = 0;
    while (i < topf.length - 1 && (w -= topf[i].gewicht || 1) > 0) i++;
    G.auswahl.push(topf.splice(i, 1)[0].id);
  }
  G.phase = 'karte'; melde('stufe', { stufe: G.stufe });
}
export function waehle(id) {
  if (G.phase !== 'karte' || !G.auswahl.includes(id)) return;
  G.genommen[id] = (G.genommen[id] || 0) + 1; KARTEN[id].wirke(G, { mehrKaempfer });
  G.auswahl = null; G.phase = 'spiel'; melde('karte', { id });
}

export const sterne = () => (G.n >= 25 ? 3 : G.n >= 10 ? 2 : 1);

// Ein Schritt = 1/60 Sekunde
export function schritt() {
  if (G.phase !== 'spiel') return;
  G.t += DT;
  while (G.pi < G.plan.length && G.plan[G.pi].bei <= G.t) erscheine(G.plan[G.pi++]);
  if (G.pi >= G.plan.length && G.L.weiter) { G.runde++; const neu = G.L.weiter(G.runde, G.t, rnd); G.L = { ...G.L, staerke: neu.staerke }; G.plan = planen(neu); G.pi = 0; melde('runde', { runde: G.runde }); }
  const grenze = FELD.rand - Math.min(1.2, radius() * 0.35);
  G.ziel = Math.max(-grenze, Math.min(grenze, G.ziel));
  G.x += Math.sign(G.ziel - G.x) * Math.min(Math.abs(G.ziel - G.x), 13 * DT);
  schiesse(); bewegeSchuesse(); bewegeGegner(); bewegeDinge();
  if (G.n <= 0) { G.phase = 'verloren'; G.muenzen = Math.floor(G.muenzen); melde('verloren'); return; }
  if (G.pi >= G.plan.length && !G.gegner.length && !G.L.weiter) {
    G.ende += DT;
    if (G.ende > 1.5) { G.phase = 'gewonnen'; G.sterne = sterne(); G.muenzen = Math.floor(G.muenzen) + 10 + 5 * G.sterne; melde('gewonnen'); }
    return;
  }
  stufeRauf();
}
