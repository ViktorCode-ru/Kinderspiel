// Geräusche und Musik werden im Gerät erzeugt (keine Tondateien nötig)
import { save, sichern } from '../kern/speicher.js';
let ac = null, laut, musikLaut, takt = 0, uhr = null, laeuft = false, naechster = 0; const zuletzt = {};
export function start() { if (ac) { if (ac.state === 'suspended') ac.resume(); return; } try { ac = new (window.AudioContext || window.webkitAudioContext)(); laut = ac.createGain(); laut.gain.value = save.ton ? .5 : 0; laut.connect(ac.destination); musikLaut = ac.createGain(); musikLaut.gain.value = .22; musikLaut.connect(laut); } catch (e) { ac = null; } }
export function schalte() { save.ton = !save.ton; sichern(); if (laut) laut.gain.value = save.ton ? .5 : 0; return save.ton; }
function ton(f, d, { art = 'sine', bis = f, l = .3, ab = 0, aus = laut } = {}) { const t = ac.currentTime + ab, o = ac.createOscillator(), g = ac.createGain(); o.type = art; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, bis), t + d); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(l, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(aus); o.start(t); o.stop(t + d + .02); }
let rausch = null;
function zisch(d, { l = .3, f = 1200, ab = 0, aus = laut } = {}) { if (!rausch) { rausch = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const x = rausch.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; } const t = ac.currentTime + ab, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = rausch; b.type = 'bandpass'; b.frequency.value = f; g.gain.setValueAtTime(l, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b).connect(g).connect(aus); s.start(t, Math.random() * .5, d + .02); }
const KLANG = {
  schuss: () => ton(620 + Math.random() * 120, .06, { art: 'triangle', bis: 240, l: .09 }),
  puff: () => { ton(260 + Math.random() * 160, .11, { bis: 620, l: .16 }); zisch(.08, { l: .06, f: 2400 }); },
  knall: () => { zisch(.25, { l: .3, f: 500 }); ton(160, .22, { bis: 50, l: .3 }); },
  tor: e => (e.plus >= 0 ? [523, 659, 784].forEach((f, i) => ton(f, .16, { art: 'triangle', ab: i * .07, l: .26 })) : [330, 247].forEach((f, i) => ton(f, .2, { art: 'triangle', ab: i * .1, l: .24 }))),
  torPlus: () => ton(1050, .07, { art: 'triangle', bis: 1400, l: .13 }),
  fass: () => { zisch(.2, { l: .35, f: 900 }); ton(200, .18, { art: 'square', bis: 70, l: .1 }); },
  waffe: () => [392, 523, 659, 1047].forEach((f, i) => ton(f, .2, { art: 'triangle', ab: .08 + i * .07, l: .28 })),
  muenzen: () => [988, 1319].forEach((f, i) => ton(f, .2, { art: 'square', ab: i * .08, l: .09 })),
  stufe: () => [523, 659, 784, 1047].forEach((f, i) => ton(f, .24, { art: 'triangle', ab: i * .08, l: .28 })),
  karte: () => ton(784, .2, { art: 'triangle', bis: 1175, l: .25 }), knopf: () => ton(520, .07, { art: 'triangle', bis: 700, l: .18 }), nein: () => ton(220, .16, { art: 'triangle', bis: 170, l: .2 }),
  verlust: () => ton(330, .2, { art: 'sawtooth', bis: 150, l: .1 }), schild: () => ton(1500, .12, { bis: 900, l: .16 }), wurf: () => zisch(.3, { l: .16, f: 700 }),
  boss: () => [98, 98, 131].forEach((f, i) => ton(f, .45, { art: 'sawtooth', ab: i * .28, l: .18 })), ruf: () => [294, 392].forEach((f, i) => ton(f, .22, { art: 'sawtooth', ab: i * .16, l: .1 })),
  gewonnen: () => [523, 523, 523, 698, 880, 784, 1047].forEach((f, i) => ton(f, .3, { art: 'triangle', ab: i * .13, l: .3 })), verloren: () => [392, 349, 330, 262].forEach((f, i) => ton(f, .32, { art: 'triangle', ab: i * .18, l: .26 })),
};
const PAUSE = { schuss: .07, puff: .045, knall: .08, torPlus: .05, verlust: .12, wurf: .1 };
export function sfx(art, e = {}) { if (!ac || !save.ton || !KLANG[art]) return; const t = ac.currentTime; if (t - (zuletzt[art] || -9) < (PAUSE[art] || .02)) return; zuletzt[art] = t; KLANG[art](e); }
// Marsch: Bass, Trommel und eine kleine Melodie (eigene Komposition)
const BASS = [131, 0, 98, 0, 131, 0, 98, 0, 175, 0, 131, 0, 98, 0, 98, 123], MEL = [523, 0, 523, 587, 659, 0, 523, 0, 698, 659, 587, 0, 494, 0, 392, 0, 523, 0, 659, 0, 784, 0, 659, 0, 587, 659, 587, 494, 523, 0, 0, 0];
export function musik(an) { laeuft = an; if (!an) { clearInterval(uhr); uhr = null; return; } if (uhr || !ac) return; naechster = ac.currentTime + .05; uhr = setInterval(() => { if (!save.ton || document.hidden || ac.state !== 'running') { naechster = ac.currentTime + .05; return; } while (naechster < ac.currentTime + .25) { const ab = naechster - ac.currentTime, b = BASS[takt % 16], m = MEL[takt % 32]; if (b) ton(b, .2, { art: 'triangle', ab, l: .5, aus: musikLaut }); if (m && Math.floor(takt / 32) % 2) ton(m, .16, { art: 'square', ab, l: .1, aus: musikLaut }); if (takt % 4 === 0) ton(110, .1, { ab, bis: 45, l: .6, aus: musikLaut }); if (takt % 4 === 2 || takt % 16 === 15) zisch(.07, { ab, l: .22, f: 1800, aus: musikLaut }); takt++; naechster += .15; } }, 60); }
