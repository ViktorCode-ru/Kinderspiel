// Ton-Register des 3D-Kampfs (Phase 4): jedes Ereignis → Klang. Neue Klänge: einen Eintrag in TOENE oder STIMMEN ergänzen.
// Geräusche: Kenney «Impact Sounds» (CC0, gemeinfrei, daten/toene/LIZENZ-Kenney-CC0.txt), als kleine MP3 umgewandelt.
// Stimmen: selbst aufgenommen (kampf3d/stimmen.html, bleiben auf dem Gerät) – sonst eine gezeichnete Comic-Stimme (Formant-Synthese).
// Lautstärke und Ton an/aus kommen aus dem Menü des 2D-Spiels (gleicher Ausgang), ohne Menü: eigener Ausgang.

const PFAD = new URL('./daten/toene/', import.meta.url).href;
const reihe = (name, n) => Array.from({ length: n }, (_, i) => `${name}_00${i}`);
// Geräusche: Dateien (zufällig eine davon), Lautstärke, Tonhöhe ± Streuung
export const TOENE = {
  faust: { dateien: reihe('impact_punch_medium', 5), laut: 0.75, hoehe: [0.95, 1.15] },
  tritt: { dateien: reihe('impact_soft_heavy', 3), laut: 0.9, hoehe: [0.9, 1.05] },
  wucht: { dateien: reihe('impact_punch_heavy', 5), laut: 1.0, hoehe: [0.8, 0.95] },   // Treffer einer Kombo
  geschoss: { dateien: reihe('impact_soft_medium', 3), laut: 0.7, hoehe: [1.0, 1.2] },
  block: { dateien: [...reihe('impact_generic_light', 3), ...reihe('impact_wood_light', 2)], laut: 0.8, hoehe: [1.1, 1.3] },
  konter: { dateien: ['impact_bell_heavy_000'], laut: 0.55, hoehe: [1.2, 1.3] },
  schritt: { dateien: reihe('footstep_concrete', 3), laut: 0.5, hoehe: [0.9, 1.1] },
  landung: { dateien: reihe('footstep_concrete', 3), laut: 0.8, hoehe: [0.7, 0.8] },
  plumps: { dateien: reihe('impact_soft_heavy', 3), laut: 1.0, hoehe: [0.6, 0.7] },
  wusch: { synth: 'wusch', laut: 0.7 },
  grollen: { synth: 'grollen', laut: 0.7 },
  schmatz: { synth: 'schmatz', laut: 0.8 },
  sieg: { synth: 'fanfare', laut: 1.0 },
};
// Stimmen der Kämpfer: Rufe, kindgerecht (keine Schmerzensschreie). Text = was man aufnimmt, Laute = gezeichnete Stimme.
export const STIMMEN = {
  kampfruf: { text: { de: 'Kampfruf: «Hiya!»', en: 'Battle cry: “Hiya!”', fr: 'Cri : « Hiya ! »', it: 'Grido: «Hiya!»', ru: 'Клич: «Кия!»' }, laute: [['i', 0.07, 1.15, 1.3], ['a', 0.22, 1.3, 0.9]], h: true, laut: 1.1 },
  uff: { text: { de: 'Getroffen: «Uff!»', en: 'Got hit: “Oof!”', fr: 'Touché : « Ouf ! »', it: 'Colpito: «Uff!»', ru: 'Попали: «Уф!»' }, laute: [['u', 0.16, 1.0, 0.75]], h: true, laut: 1.1 },
  hepp: { text: { de: 'Befreit: «Hepp!»', en: 'Free: “Hup!”', fr: 'Libre : « Hop ! »', it: 'Libero: «Hop!»', ru: 'Свобода: «Хоп!»' }, laute: [['e', 0.12, 1.2, 1.1]], h: true, laut: 1.1 },
  jubel: { text: { de: 'Sieg: «Juhu!»', en: 'Win: “Yahoo!”', fr: 'Victoire : « Youpi ! »', it: 'Vittoria: «Evviva!»', ru: 'Победа: «Ура!»' }, laute: [['u', 0.12, 1.0, 1.1], ['u', 0.4, 1.4, 1.7]], laut: 1.1 },
  lachen: { text: { de: 'Gekitzelt: «Hahaha!»', en: 'Tickled: “Hahaha!”', fr: 'Chatouillé : « Hahaha ! »', it: 'Solletico: «Ahahah!»', ru: 'Щекотно: «Ха-ха-ха!»' }, laute: [['a', 0.09, 1.5, 1.4], ['-', 0.05], ['a', 0.09, 1.45, 1.35], ['-', 0.05], ['a', 0.12, 1.4, 1.2]], h: true, laut: 1.1 },
  ohh: { text: { de: 'K.o.: «Ohhh …»', en: 'K.O.: “Ohhh …”', fr: 'K.O. : « Ohhh … »', it: 'K.O.: «Ohhh …»', ru: 'Нокаут: «Ооох …»' }, laute: [['o', 0.55, 1.1, 0.6]], laut: 1.1 },
};
const VOKAL = { a: [850, 1250], e: [500, 1800], i: [320, 2300], o: [500, 900], u: [350, 800] };

let ctx = null, ziel = null, eigen = false;
const puffer = new Map(), aufnahmen = new Map(), laeuft = [];
function holeKontext() {
  try { const t = parent !== window && parent.__d3 && parent.__d3.ton; if (t && t.ctx()) { ctx = t.ctx(); ziel = t.ziel(); return true; } } catch (e) {}
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); ziel = ctx.createGain(); ziel.connect(ctx.destination); eigen = true; } catch (e) { return false; } }
  return true;
}
export function tonStart() {   // beim ersten Tastendruck oder Tippen aufrufen (Browser erlauben Ton erst danach)
  if (!holeKontext()) return; if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  if (!puffer.size) laden();
}
async function laden() {
  const namen = new Set(Object.values(TOENE).flatMap(t => t.dateien || []));
  puffer.set('_', null);
  await Promise.all([...namen].map(async n => { try { const b = await (await fetch(PFAD + n + '.mp3')).arrayBuffer(); puffer.set(n, await ctx.decodeAudioData(b)); } catch (e) {} }));
  try { for (const [k, blob] of await alleStimmen()) aufnahmen.set(k, await ctx.decodeAudioData(await blob.arrayBuffer())); } catch (e) {}
}
const zufall = (a, b) => a + (b - a) * Math.random();
function ausgang(pan, laut) {   // Lautstärke + links/rechts; höchstens 10 Klänge gleichzeitig
  const g = ctx.createGain(); g.gain.value = laut;
  let n = g; if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-0.8, Math.min(0.8, pan || 0)); g.connect(p); n = p; }
  n.connect(ziel); return g;
}
function zuViel() { const jetzt = ctx.currentTime; while (laeuft.length && laeuft[0] < jetzt) laeuft.shift(); if (laeuft.length >= 10) return true; laeuft.push(jetzt + 0.35); return false; }

export function ton(name, { pan = 0, hoehe = 1, laut = 1 } = {}) {
  if (!ctx || ctx.state !== 'running' || zuViel()) return;
  const t = TOENE[name]; if (!t) return;
  if (t.synth) return SYNTH[t.synth](ausgang(pan, t.laut * laut), hoehe);
  const buf = puffer.get(t.dateien[Math.floor(Math.random() * t.dateien.length)]); if (!buf) return;
  const q = ctx.createBufferSource(); q.buffer = buf; q.playbackRate.value = hoehe * zufall(...t.hoehe); q.connect(ausgang(pan, t.laut * laut)); q.start();
}
// Stimme: aufgenommen (Tonhöhe je Tier) oder gezeichnet (Grundton je Tier)
export function stimme(name, { pan = 0, hoehe = 1, laut = 1 } = {}) {
  if (!ctx || ctx.state !== 'running' || zuViel()) return;
  const s = STIMMEN[name]; if (!s) return;
  const auf = aufnahmen.get(name);
  if (auf) { const q = ctx.createBufferSource(); q.buffer = auf; q.playbackRate.value = Math.max(0.6, Math.min(1.6, hoehe)) * zufall(0.97, 1.03); q.connect(ausgang(pan, 0.9 * laut)); q.start(); return; }
  const aus = ausgang(pan, s.laut * laut), f0 = 190 * hoehe * zufall(0.95, 1.05); let t = ctx.currentTime + 0.01;
  if (s.h) { rauschen(aus, t, 0.05, 1800, 0.25); t += 0.035; }
  for (const [v, dauer, p0, p1] of s.laute) { if (v !== '-') vokal(aus, t, dauer, VOKAL[v], f0 * p0, f0 * p1); t += dauer; }
}
function vokal(aus, t, dauer, [f1, f2], von, bis) {   // Comic-Stimme: Sägezahn durch zwei Formant-Filter
  const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(von, t); o.frequency.exponentialRampToValueAtTime(Math.max(40, bis), t + dauer);
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.9, t + 0.015); g.gain.exponentialRampToValueAtTime(0.001, t + dauer);
  for (const [f, q, v] of [[f1, 6, 1], [f2, 9, 0.5]]) { const b = ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; const gv = ctx.createGain(); gv.gain.value = v * 2.2; o.connect(b).connect(gv).connect(g); }
  g.connect(aus); o.start(t); o.stop(t + dauer + 0.05);
}
function rauschen(aus, t, dauer, f, laut, art = 'bandpass', bis) {
  const n = Math.max(1, Math.floor(ctx.sampleRate * dauer)), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.5);
  const q = ctx.createBufferSource(); q.buffer = b; const fl = ctx.createBiquadFilter(); fl.type = art; fl.frequency.setValueAtTime(f, t); if (bis) fl.frequency.exponentialRampToValueAtTime(bis, t + dauer); fl.Q.value = 1;
  const g = ctx.createGain(); g.gain.value = laut; q.connect(fl).connect(g).connect(aus); q.start(t);
}
function klang(aus, f, t, dauer, typ = 'sine', laut = 0.3, bis) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = typ; o.frequency.setValueAtTime(f, t); if (bis) o.frequency.exponentialRampToValueAtTime(bis, t + dauer);
  g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.001, t + dauer); o.connect(g).connect(aus); o.start(t); o.stop(t + dauer + 0.05);
}
const SYNTH = {
  wusch: (aus, h) => rauschen(aus, ctx.currentTime, 0.16, 600 * h, 1, 'bandpass', 2600 * h),
  grollen: aus => { const t = ctx.currentTime; rauschen(aus, t, 0.7, 180, 1.4, 'lowpass'); klang(aus, 55, t, 0.6, 'sine', 0.6, 35); },
  schmatz: aus => { const t = ctx.currentTime; rauschen(aus, t, 0.12, 1800, 1.3); klang(aus, 500, t, 0.2, 'sine', 0.35, 180); },
  fanfare: aus => { const t = ctx.currentTime; [523, 659, 784, 1047].forEach((f, i) => klang(aus, f, t + i * 0.12, 0.35, 'triangle', 0.25)); },
};

// ---------- Eigene Aufnahmen: bleiben im Browser des Geräts (IndexedDB) ----------
function db() { return new Promise((ok, nein) => { const r = indexedDB.open('kampf3d-stimmen', 1); r.onupgradeneeded = () => r.result.createObjectStore('s'); r.onsuccess = () => ok(r.result); r.onerror = () => nein(r.error); }); }
export async function stimmeSpeichern(name, blob) { const d = await db(); await new Promise((ok, nein) => { const t = d.transaction('s', 'readwrite'); blob ? t.objectStore('s').put(blob, name) : t.objectStore('s').delete(name); t.oncomplete = ok; t.onerror = () => nein(t.error); }); }
export async function alleStimmen() { const d = await db(); return new Promise((ok, nein) => { const t = d.transaction('s', 'readonly'), st = t.objectStore('s'), r = st.getAllKeys(), w = st.getAll(); t.oncomplete = () => ok(r.result.map((k, i) => [k, w.result[i]])); t.onerror = () => nein(t.error); }); }
export function setzeKontext(c, z) { ctx = c; ziel = z; laeuft.length = 0; }   // für Hörproben (OfflineAudioContext)
export async function ladeFuer(c) { if (puffer.size > 1) return; ctx = c; await laden(); }
export const tonBereit = () => !!ctx && ctx.state === 'running' && puffer.size > 1;
export const tonInfo = () => ({ ctx: ctx && ctx.state, dateien: puffer.size - 1, aufnahmen: aufnahmen.size, eigen });
