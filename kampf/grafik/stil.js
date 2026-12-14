import { RES, setRes } from './hintergrund.js';
import { persist, save } from '../kern/speicher.js';

// Grafikstil: 'pixel' (400×225, Original) oder 'comic' (800×450, runde schattierte Figuren). Einstellung wird gespeichert.
export let STIL = 'pixel';
export function setStil(s, speichern = true) {
  STIL = s === 'comic' ? 'comic' : 'pixel';
  if (speichern) { save.gfx = STIL; persist(); }
  setRes(STIL === 'comic' ? 2 : 1);
}

// Automatische Leistungsstufe (nur Comic): misst die Zeichenzeit im Kampf; ist ein Gerät zu langsam,
// wird die Auflösung stufenweise gesenkt (2 → 1,5 → 1). Der runde Comic-Look bleibt dabei erhalten.
const BUDGET = 9, PROBE = 120;   // ms pro Bild (Durchschnitt), Bilder bis zur Entscheidung
let ema = 0, n = 0;
export function meldeZeichenzeit(ms, kampf) {
  if (STIL !== 'comic' || RES <= 1 || !kampf) { n = 0; ema = 0; return; }
  ema = n ? ema * 0.95 + ms * 0.05 : ms; n++;
  if (n >= PROBE && ema > BUDGET) { setRes(RES > 1.5 ? 1.5 : 1); n = 0; ema = 0; if (typeof window !== 'undefined') window.__gfxRes = RES; }
}
