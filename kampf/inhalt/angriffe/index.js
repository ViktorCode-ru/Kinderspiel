import { T, addTexts } from '../../lang.js';

// Alle Angriffe des Spiels. Neuer Trick = neue Datei in diesem Ordner + hier eine Zeile (siehe kampf/REZEPTE.md).
// Aus den Steckbriefen entstehen MOVES (Trefferdaten), COMBOS (Tasten), TRICKS (Freischalten), KI-Listen und Posen.
import grund from './grund.js';
import wirbel from './wirbel.js';
import rakete from './rakete.js';
import sturm from './sturm.js';
import feger from './feger.js';
import hammer from './hammer.js';
import salto from './salto.js';
import rad from './rad.js';
import rolle from './rolle.js';
import muehle from './muehle.js';
import bombe from './bombe.js';

// Der eigene Spezialangriff jeder Figur (Daten in den Tier-Steckbriefen) – hier nur Tasten und KI
const SPEZIAL = { id: 'special', kombo: { normal: 'kkp', leicht: 'kkk' }, ki: { nah: 1 } };
export const LISTE = [...grund, ...wirbel, ...rakete, ...feger, SPEZIAL, ...sturm, ...hammer, ...salto, ...rad, ...rolle, ...muehle, ...bombe];

export const MOVES = {}, POSEN = {};
export const COMBOS = { normal: [], leicht: [] };
export const TRICKS = [], TRICK_KEYS = { normal: {}, leicht: {} };
export const KI = { nah: [], bestrafen: [], luft: [], luftKonter: [], ausweichen: [], anlauf: [] };   // Auswahllisten des Computers
for (const d of LISTE) {
  if (d.name) addTexts({ ['c.' + d.id]: d.name });
  if (d.texte) addTexts(d.texte);
  if (d.kombo) for (const m of ['normal', 'leicht']) COMBOS[m].push({ seq: d.kombo[m], move: d.id, ...(d.kombo.luft ? { air: true } : {}) });
  if (d.trick) { TRICKS.push({ k: d.id, at: d.trick.ab }); TRICK_KEYS.normal[d.id] = d.trick.tasten.normal; TRICK_KEYS.leicht[d.id] = d.trick.tasten.leicht; }
  for (const [liste, n] of Object.entries(d.ki || {})) for (let i = 0; i < n; i++) KI[liste].push(d.id);
  if (d.id === 'special') continue;
  const { id, name, kombo, trick, ki, texte, pose, ...daten } = d;
  MOVES[id] = { ...daten, ...(name ? { name: T('c.' + id) } : {}) };
  if (pose) POSEN[daten.anim] = pose;
}
TRICKS.sort((a, b) => a.at - b.at);
