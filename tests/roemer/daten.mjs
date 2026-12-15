// Steckbriefe und Levels: vollständig, übersetzt, Verweise gültig
import { LISTE as WAFFEN } from '../../roemer/inhalt/waffen/index.js';
import { LISTE as GEGNER } from '../../roemer/inhalt/gegner/index.js';
import { LISTE as FIGUREN } from '../../roemer/inhalt/figuren/index.js';
import { LISTE as WELTEN } from '../../roemer/inhalt/welten/index.js';
import { KARTEN } from '../../roemer/inhalt/karten/index.js';
import { BONI } from '../../roemer/inhalt/boni/index.js';
import { FARBEN } from '../../roemer/inhalt/farben.js';
import { VERB, PREISE } from '../../roemer/inhalt/verbesserungen.js';
import { LEVELS } from '../../roemer/inhalt/level/index.js';
import { ENDLOS } from '../../roemer/inhalt/level/endlos.js';
import { TEXTE, SPRACHEN } from '../../roemer/lang.js';
import { readFileSync, readdirSync } from 'node:fs';
let rot = 0; const ok = (b, t) => { if (!b) { rot++; console.log('❌', t); } }, zahl = (o, f, w) => f.forEach(k => ok(typeof o[k] === 'number' && o[k] >= 0, `${w}: ${k} fehlt oder ist keine Zahl`));
const ids = l => l.map(x => x.id), W = ids(WAFFEN), G = ids(GEGNER), WE = ids(WELTEN);
for (const [was, liste] of Object.entries({ Waffe: WAFFEN, Gegner: GEGNER, Figur: FIGUREN, Welt: WELTEN, Karte: Object.values(KARTEN), Farbe: FARBEN, Verbesserung: VERB })) { ok(new Set(ids(liste)).size === liste.length, `${was}: doppelte id`); for (const x of liste) for (const s of SPRACHEN) ok(x.name?.[s], `${was} ${x.id}: Name auf ${s} fehlt`); }
for (const [k, t] of Object.entries(TEXTE)) { ok(t.length === 5 && t.every(Boolean), `Text ${k}: nicht in 5 Sprachen`); ok(new Set(t.map(x => x.includes('{n}'))).size === 1, `Text ${k}: {n} fehlt in einer Sprache`); }
for (const w of WAFFEN) { zahl(w, ['schaden', 'proSekunde', 'reichweite', 'flug'], `Waffe ${w.id}`); ok(w.kugel?.farbe && w.kugel.groesse && w.zeichne && w.symbol, `Waffe ${w.id}: Aussehen unvollständig`); }
for (const g of GEGNER) { zahl(g, ['leben', 'tempo', 'kraft', 'radius', 'xp', 'muenzen'], `Gegner ${g.id}`); ok(['gerade', 'zickzack', 'schuetze', 'boss'].includes(g.verhalten), `Gegner ${g.id}: unbekanntes Verhalten`); ok(g.zeichne, `Gegner ${g.id}: zeichne fehlt`); if (g.ruf) ok(G.includes(g.ruf.gegner), `Gegner ${g.id}: ruf`); if (g.zerfaellt) ok(G.includes(g.zerfaellt.gegner), `Gegner ${g.id}: zerfaellt`); if (g.wurf) ok(['pfeil', 'speer', 'kugel'].includes(g.wurf.form), `Gegner ${g.id}: wurf.form`); }
for (const f of FIGUREN) ok(f.zeichne && f.symbol && f.preis >= 0, `Figur ${f.id} unvollständig`); ok(PREISE.length > 0, 'Preise fehlen');
const css = readFileSync(new URL('../../roemer/style.css', import.meta.url), 'utf8'); for (const w of WELTEN) { ok(w.deko && w.ferne && ['boden', 'bahn', 'seite', 'fuge', 'rand'].every(k => w.farben[k]), `Welt ${w.id} unvollständig`); ok(css.includes('.welt-' + w.id), `Welt ${w.id}: Farbe der Levelkachel fehlt in style.css`); }
const level = (l, n) => { ok(WE.includes(l.welt), `${n}: Welt ${l.welt}`); for (const w of [...l.wellen, ...(l.boss ? [l.boss] : [])]) ok(G.includes(w.gegner) && w.bei >= 0, `${n}: Gegner ${w.gegner}`); for (const t of l.tore || []) ok(BONI[t.bonus] && Number.isInteger(t.wert), `${n}: Tor ${t.bonus}`); for (const f of l.faesser || []) ok(W.includes(f.waffe) && f.treffer > 0, `${n}: Fass ${f.waffe}`); for (const k of l.kisten || []) ok(k.muenzen > 0 && k.treffer > 0, `${n}: Kiste`); };
for (const l of LEVELS) level(l, 'Level ' + l.nr); for (let i = 1; i < 40; i++) level({ welt: 'strasse', ...ENDLOS(0).weiter(i, 0, Math.random) }, 'Endlos ' + i);
ok(readdirSync(new URL('../../roemer/inhalt/level/', import.meta.url)).filter(f => /^\d+\.js$/.test(f)).length === LEVELS.length, 'Level-Datei nicht in level/index.js eingetragen');
const kern = readFileSync(new URL('../../roemer/kern/spiel.js', import.meta.url), 'utf8'); ok(!/\bdocument\b|\bwindow\b|Math\.random|three/i.test(kern), 'Kern benutzt Bildschirm oder Math.random'); for (const i of [...W.filter(x => x !== 'pistole'), ...G]) ok(!kern.includes(`'${i}'`), `Kern kennt den Namen ${i}`);
console.log(rot ? `❌ ${rot} Fehler` : `✅ ${WAFFEN.length} Waffen, ${GEGNER.length} Gegner, ${FIGUREN.length} Figuren, ${WELTEN.length} Welten, ${LEVELS.length} Levels`); process.exit(rot ? 1 : 0);
