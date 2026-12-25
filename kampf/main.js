import { drawFighter, pose } from './grafik/figur.js';
import { drawBg } from './grafik/hintergrund.js';
import { meldeZeichenzeit, setStil } from './grafik/stil.js';
import { CROWD, crowdReact, render, resize } from './grafik/szene.js';
import { COMBOS, MOVES, TRICKS } from './inhalt/angriffe/index.js';
import { CHARS } from './inhalt/tiere/index.js';
import { human, readHuman } from './kern/eingabe.js';
import { G, S, io, makeFighter, seedRnd, simStep, startCamp, startMatch, startMove } from './kern/kampf.js';
import { combosFor, save, tricksFor } from './kern/speicher.js';
import { LANG, T } from './lang.js';
import { N, NET, guestStep, netReady, sendSnapshot, showNetStatus } from './netz/netz.js';
import { bankAnzeige, resetEingaben } from './netz/vier.js';
import { banner, fightStarted, hideAll, matchOver, setSound, showProfiles, teamWechsel, zeigeStil } from './oberflaeche/menues.js';
import { say, sfx } from './oberflaeche/ton.js';

// Spielkern mit Bildschirm, Ton, Eingabe und Netz verbinden
Object.assign(io, {
  say, banner, hideAll, crowdReact, readHuman, sfx, fightStarted, matchOver, teamWechsel,
  vibrate: ms => { if (navigator.vibrate) navigator.vibrate(ms); },
  stopSpeech: () => { try { speechSynthesis.cancel(); } catch (e) {} },
  resetRemote: () => { N.rin.p = N.rin.k = N.rin.x = 0; resetEingaben(); },
});
drawBg();
export function step() {
  if (!G) return;
  if (G.phase === 'd3') { if (io.step3d) io.step3d(); return; }   // 3D-Spiel: der Kampf läuft in der 3D-Ansicht
  if (G.net === 'guest') { guestStep(); return; }
  if (G.net === 'host' && !netReady()) { showNetStatus(); return; }
  simStep();
  if (G && G.net === 'host' && NET.trace) (window.__trH ||= []).push([performance.timeOrigin + performance.now(), G.f[0].x, G.f[1].x, G.frame]);
  if (G && G.net === 'host') { sendSnapshot(); if (G.vier) bankAnzeige(); }
}
window.addEventListener('resize', resize); 
resize();
// ============================================================
//  Hauptschleife (feste 60 Schritte pro Sekunde)
// ============================================================
export let last = performance.now(), acc = 0;
export const PERF = new URLSearchParams(location.search).has('perf');
export function loop(now) {
  if (PERF) { (window.__fd ||= []).push(now - last); }
  const w0 = performance.now();
  acc += Math.min(0.1, (now - last) / 1000); last = now;
  while (acc >= 1 / 60) { step(); acc -= 1 / 60; }
  const r0 = performance.now(); if (!(G && G.phase === 'd3')) render(); meldeZeichenzeit(performance.now() - r0, !!G && G.phase === 'fight');
  if (PERF) (window.__fw ||= []).push(performance.now() - w0);
  requestAnimationFrame(loop);
}
document.documentElement.lang = LANG; 
document.title = T('title');
document.querySelectorAll('[data-t]').forEach(el => { el.textContent = T(el.dataset.t); });
document.querySelectorAll('[data-tp]').forEach(el => { el.placeholder = T(el.dataset.tp); });
setSound(save.sound);
const gfxParam = new URLSearchParams(location.search).get('gfx');   // ?gfx=comic|pixel (Tests)
if (gfxParam || save.gfx === 'comic') setStil(gfxParam || 'comic', false);
zeigeStil();
showProfiles();
requestAnimationFrame(loop);
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('service-worker.js');
window.__K = { setStil, seedRnd, TRICKS, tricksFor, combosFor, COMBOS, MOVES, get G() { return G; }, S, N, save, T, LANG, CROWD, human, startMatch, startCamp, step, forceMove: (f, k) => startMove(f, k), drawFighter, makeFighter, CHARS, pose, netDrop: ms => { N.simDropUntil = performance.now() + ms; } };
