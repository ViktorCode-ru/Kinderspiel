// Stufe 1: Spieldaten und Texte prüfen (ohne Browser, Sekundenbruchteile).
// Meldet nur Fehler; bei Erfolg eine Zeile.
import fs from 'fs';
import path from 'path';
import { ALL_TEXTS, LANGS } from '../../kampf/lang.js';
import { CHARS, MOVES, COMBOS, TRICKS, TRICK_KEYS, CAMPAIGN, ZONES } from '../../kampf/daten/spiel.js';
import '../../kampf/inhalt/sprueche.js';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../kampf');
const err = [];
const de = ALL_TEXTS.de, ph = s => [...String(s).matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort().join(',');
// Texte: alle Sprachen gleiche Schlüssel und Platzhalter
for (const l of LANGS) {
  const t = ALL_TEXTS[l];
  for (const k in de) { if (!(k in t)) err.push(`Text fehlt [${l}] ${k}`); else if (ph(t[k]) !== ph(de[k])) err.push(`Platzhalter [${l}] ${k}: {${ph(t[k])}} statt {${ph(de[k])}}`); }
  for (const k in t) if (!(k in de)) err.push(`Text nur in [${l}]: ${k}`);
}
// Im Code verwendete Textschlüssel müssen existieren
const files = []; (function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) { if (!['lib', 'audio'].includes(f)) walk(p); } else if (f.endsWith('.js') && f !== 'lang.js' && f !== 'service-worker.js') files.push(p); } })(ROOT);
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
for (const m of html.matchAll(/data-tp?="([\w.]+)"/g)) if (!(m[1] in de)) err.push(`index.html: Text ${m[1]} fehlt`);
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8');
  for (const m of src.matchAll(/\bT\('([\w.]+)'(?!\s*\+)/g)) if (!(m[1] in de)) err.push(`${path.relative(ROOT, f)}: Text ${m[1]} fehlt`);
  for (const m of src.matchAll(/'@([a-zA-Z][\w.]*)'(?!\s*\+)/g)) if (!(m[1] in de)) err.push(`${path.relative(ROOT, f)}: Text @${m[1]} fehlt`);
}
// Angriffe
for (const [k, m] of Object.entries(MOVES)) {
  if (!ZONES[m.zone]) err.push(`Angriff ${k}: unbekannte Zone ${m.zone}`);
  for (const h of m.hits) if (!(h.at >= 0 && h.len > 0)) err.push(`Angriff ${k}: Trefferfenster ungültig`);
  if (m.name && !(('c.' + k) in de)) err.push(`Angriff ${k}: Name c.${k} fehlt`);
}
// Kombos: Angriff existiert, keine doppelte Folge
for (const [mode, list] of Object.entries(COMBOS)) {
  const seen = {};
  for (const c of list) {
    if (c.move !== 'special' && !MOVES[c.move]) err.push(`Kombo ${mode} ${c.seq}: Angriff ${c.move} fehlt`);
    if (!/^[FDUBpkx]+$/.test(c.seq)) err.push(`Kombo ${mode} ${c.seq}: ungültige Zeichen`);
    // Spielgefühl: „einmal vorwärts + Taste“ passiert beim normalen Laufen ständig → nur doppelt antippen (FF) erlaubt
    if (/(^|[^F])F[pkx]/.test(c.seq)) err.push(`Kombo ${mode} ${c.seq}: einmal ▶ + Taste löst beim Laufen ungewollt aus – ▶▶ verwenden`);
    const key = c.seq + (c.air ? '@Luft' : '');
    if (seen[key]) err.push(`Kombo ${mode}: ${c.seq} doppelt (${seen[key]} / ${c.move})`); seen[key] = c.move;
  }
}
// Tricks
for (const t of TRICKS) {
  if (!MOVES[t.k]) err.push(`Trick ${t.k}: Angriff fehlt`);
  for (const mode of ['normal', 'leicht']) {
    if (!TRICK_KEYS[mode][t.k]) err.push(`Trick ${t.k}: Tastenanzeige ${mode} fehlt`);
    if (!COMBOS[mode].some(c => c.move === t.k)) err.push(`Trick ${t.k}: keine Kombo im Modus ${mode}`);
  }
}
// Figuren und Kampagne
for (const [k, c] of Object.entries(CHARS)) {
  if (!['dash', 'proj'].includes(c.special?.type)) err.push(`Figur ${k}: Spezialangriff ungültig`);
  for (const key of ['ch.' + k, 'sp.' + k]) if (!(key in de)) err.push(`Figur ${k}: Text ${key} fehlt`);
}
for (const n of CAMPAIGN) if (!CHARS[n.opp]) err.push(`Kampagne: Gegner ${n.opp} fehlt`);

if (err.length) { console.log(`❌ Daten: ${err.length} Fehler`); for (const e of err.slice(0, 30)) console.log('   ' + e); process.exit(1); }
console.log(`✅ Daten: ${Object.keys(de).length} Texte × ${LANGS.length} Sprachen, ${Object.keys(MOVES).length} Angriffe, ${Object.keys(CHARS).length} Figuren, ${COMBOS.normal.length + COMBOS.leicht.length} Kombos`);
