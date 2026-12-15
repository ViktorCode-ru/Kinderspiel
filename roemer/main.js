// Verdrahtet Kern, Grafik, Eingabe und Oberfläche. Hauptschleife: feste 60 Schritte pro Sekunde.
import * as K from './kern/spiel.js';
import { laden, sichern, profil, save, sterneVon } from './kern/speicher.js';
import { LEVELS } from './inhalt/level/index.js';
import { ENDLOS } from './inhalt/level/endlos.js';
import { WAFFEN } from './inhalt/waffen/index.js';
import { GEGNER } from './inhalt/gegner/index.js';
import * as szene from './grafik/szene.js';
import * as menue from './oberflaeche/menues.js';
import { anzeige, zeigeAnzeige, meldung } from './oberflaeche/anzeige.js';
import * as ton from './oberflaeche/ton.js';
import { steuerung } from './eingabe/steuerung.js';
import { T, N, SPRACHE } from './lang.js';
const $ = id => document.getElementById(id), { S } = menue;
document.documentElement.lang = SPRACHE; document.title = T('titel');
let spielt = false, pause = false, rest = 0, letzte = 0, nr = 1, endeUhr = 0, getippt = false;

laden();
let leinwand; try { leinwand = szene.init($('buehne')).domElement; } catch (e) { $('warte').textContent = T('kein3D'); throw e; }
const held = () => { const p = profil(); szene.setzeHeld({ figur: p.figur, farbe: p.farbe }); };

function starte(n) {
  nr = n; const p = profil(), level = n ? LEVELS[n - 1] : ENDLOS(p.rekord + new Date().getDate());
  K.neuesSpiel({ level, modus: p.modus, verb: p.verb }); szene.setzeWelt(level.welt); szene.setzeBlick('spiel'); menue.weg(); zeigeAnzeige(true); spielt = true; pause = false; rest = 0; endeUhr = 0; getippt = false;
  ton.start(); ton.musik(true); meldung(n ? T('level', n) : T('endlos'), 'titel'); $('tipp').hidden = false; $('tippText').textContent = T('tipp');
}
function ende() { spielt = false; K.setG(null); zeigeAnzeige(false); $('tipp').hidden = true; ton.musik(false); szene.setzeBlick('schau'); }
function fertig() {   // Ergebnis speichern und zeigen
  const G = K.G, p = profil(); p.muenzen += G.muenzen; let rekord = false;
  if (G.L.endlos) { if (G.runde > p.rekord) { p.rekord = G.runde; rekord = true; } }
  else if (G.phase === 'gewonnen') p.sterne[G.modus + G.L.nr] = Math.max(sterneVon(p, G.L.nr, G.modus), G.sterne);
  sichern(); ton.musik(false); $('tipp').hidden = true; S.ende(G, rekord);
}
function pausiere() { if (!spielt || pause || K.G.phase !== 'spiel') return; pause = true; ton.musik(false); S.pause(); }
menue.init({ starte, held, ende, nochmal: () => starte(nr), naechstes: () => starte(Math.min(LEVELS.length, nr + 1)), karte(id) { K.waehle(id); menue.weg(); }, weiter() { pause = false; menue.weg(); ton.musik(true); } });

const tasten = steuerung(leinwand, {
  ziel: () => K.G?.ziel ?? 0,
  setze(x) { if (!spielt || pause) return; K.G.ziel = Math.max(-K.FELD.rand, Math.min(K.FELD.rand, x)); if (!getippt) { getippt = true; $('tipp').hidden = true; } },
  menue(d) { if (spielt) return false; szene.drehe(d * 7); return true; },
});
$('btnPause').onclick = () => { ton.sfx('knopf'); pausiere(); };
addEventListener('keydown', e => { if (e.key === 'Escape') pausiere(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) pausiere(); });
addEventListener('pointerdown', () => ton.start(), { once: false, passive: true });

function ereignisse() {
  const G = K.G;
  for (const e of G.ereignisse) {
    szene.effekt(e); ton.sfx(e.art, e);
    if (e.art === 'tor') meldung((e.plus >= 0 ? '+' : '−') + Math.abs(e.plus) + ' 👥', e.plus >= 0 ? 'gut' : 'schlecht', szene.aufSchirm(e.x, 3, e.z), 1100);
    if (e.art === 'waffe') meldung(WAFFEN[e.id].symbol + ' ' + T('neueWaffe', N(WAFFEN[e.id])), 'gut', undefined, 1500);
    if (e.art === 'muenzen') meldung('+' + e.m + ' 🪙', 'gut', szene.aufSchirm(e.x, 2, e.z), 1100);
    if (e.art === 'boss') meldung('👑 ' + T('boss', N(GEGNER[e.id])), 'schlecht', undefined, 2200);
    if (e.art === 'stufe' && G.phase === 'karte') S.karten(G.auswahl);
    if (e.art === 'gewonnen') endeUhr = 1.3; if (e.art === 'verloren') endeUhr = .9;
  }
  G.ereignisse.length = 0;
}
function bild(jetzt) {
  requestAnimationFrame(bild); const roh = Math.min(1, (jetzt - letzte) / 1000); letzte = jetzt; if (document.hidden) return; const dt = Math.min(.1, roh);
  if (spielt && !pause) {
    tasten(dt); rest += dt; let n = 0; while (rest >= K.DT && n++ < 6) { K.schritt(); rest -= K.DT; } if (n > 6) rest = 0;
    ereignisse(); anzeige(K.G);
    if (endeUhr > 0 && (endeUhr -= dt) <= 0) fertig();
  }
  szene.zeichne(spielt ? K.G : null, pause ? 0 : dt); szene.messen(roh);
}
try { await Promise.race([document.fonts.load('600 40px Fredoka'), new Promise(r => setTimeout(r, 1200))]); } catch (e) {}
held(); szene.setzeWelt('strasse'); szene.setzeBlick('schau'); S.profile();
requestAnimationFrame(t => { letzte = t; bild(t); $('warte').remove(); window.__bereit = true; });
window.__R = { K, szene, starte, profil, save, LEVELS, ENDLOS, S, sichern, held };   // Zugriff für die Prüfungen
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('service-worker.js');
