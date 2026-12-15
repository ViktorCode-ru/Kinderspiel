// Anzeige während des Spiels: Fortschritt, Münzen, Truppe, Stufe, Boss, kurze Meldungen
import { T, N } from '../lang.js';
import { fortschritt, xpBrauch, boss } from '../kern/spiel.js';
const $ = id => document.getElementById(id), alt = {};
const setze = (id, v) => { if (alt[id] !== v) { alt[id] = v; $(id).textContent = v; } }, breite = (id, v) => { const p = Math.round(v * 200) / 2; if (alt[id] !== p) { alt[id] = p; $(id).style.width = p + '%'; } };
export function zeigeAnzeige(an) { $('hud').hidden = !an; if (an) $('meldungen').innerHTML = ''; }
export function anzeige(G) {
  setze('hudLevel', G.L.endlos ? T('runde', G.runde + 1) : T('level', G.L.nr)); setze('hudGeld', Math.floor(G.muenzen)); setze('hudTruppe', G.n); setze('hudStufe', G.stufe);
  const b = boss(); breite('balken', b ? Math.max(0, b.leben / b.max) : G.L.endlos ? Math.min(1, G.gegner.length / 40) : fortschritt()); breite('xp', Math.min(1, G.xp / xpBrauch()));
  const t = b ? '👑 ' + N(b.def) : ''; setze('hudBoss', t); $('oben').classList.toggle('boss', !!b); setze('hudSchild', G.b.schild ? '🛡️ ' + G.b.schild : '');
}
export function meldung(text, art = '', [x, y] = [innerWidth / 2, innerHeight * .36], dauer = 1300) {
  const d = document.createElement('div'); d.className = 'meldung ' + art; d.textContent = text; d.style.left = Math.max(90, Math.min(innerWidth - 90, x)) + 'px'; d.style.top = y + 'px'; d.style.animationDuration = dauer + 'ms'; $('meldungen').append(d); setTimeout(() => d.remove(), dauer); while ($('meldungen').children.length > 6) $('meldungen').firstChild.remove();
}
