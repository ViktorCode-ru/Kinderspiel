import { emit } from '../kern/kampf.js';
import { save } from '../kern/speicher.js';
import { SPEECH_LANG, TX } from '../lang.js';

// ============================================================
//  Ton: Musik, Effekte, Sprache
// ============================================================
export let actx = null, master, musicGain, musicBuf = null, musicSrc = null, musicLoading = false;
export function initAudio() {
  if (!actx) {
    try {
      actx = new (window.AudioContext || window.webkitAudioContext)();
      master = actx.createGain(); master.connect(actx.destination); master.gain.value = save.sound ? 1 : 0;
      musicGain = actx.createGain(); musicGain.gain.value = 0.3; musicGain.connect(master);
    } catch (e) { return; }
  }
  if (actx.state === 'suspended') actx.resume();
  if (!musicBuf && !musicLoading) {
    musicLoading = true;
    fetch('audio/musik.mp3').then(r => r.arrayBuffer()).then(b => actx.decodeAudioData(b))
      .then(buf => { musicBuf = buf; musicSrc = actx.createBufferSource(); musicSrc.buffer = buf; musicSrc.loop = true;
        musicSrc.connect(musicGain); musicSrc.start(); }).catch(() => {});
  }
}
export function tone(f, t0, dur, type = 'sine', vol = 0.3, to) {
  const o = actx.createOscillator(), g = actx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t0); if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  o.connect(g).connect(master); o.start(t0); o.stop(t0 + dur + 0.05);
}
export function noise(t0, dur, freq, q, vol, type = 'bandpass') {
  const len = Math.max(1, Math.floor(actx.sampleRate * dur));
  const buf = actx.createBuffer(1, len, actx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
  const n = actx.createBufferSource(); n.buffer = buf;
  const f = actx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = actx.createGain(); g.gain.value = vol;
  n.connect(f).connect(g).connect(master); n.start(t0);
}
export const sfx = {
  whoosh() { if (actx) noise(actx.currentTime, 0.12, 1400, 1, 0.35); },
  punch() { if (!actx) return; const t = actx.currentTime; noise(t, 0.08, 900, 1, 0.9, 'lowpass'); tone(180, t, 0.12, 'sine', 0.6, 60); },
  kick() { if (!actx) return; const t = actx.currentTime; noise(t, 0.12, 600, 1, 1, 'lowpass'); tone(130, t, 0.2, 'sine', 0.7, 45); },
  big() { if (!actx) return; const t = actx.currentTime; noise(t, 0.25, 500, 0.7, 1.2, 'lowpass'); tone(110, t, 0.35, 'square', 0.25, 40); },
  block() { if (!actx) return; const t = actx.currentTime; tone(900, t, 0.06, 'square', 0.15); tone(600, t + 0.03, 0.06, 'square', 0.12); },
  jump() { if (!actx) return; tone(300, actx.currentTime, 0.15, 'sine', 0.15, 700); },
  kiss() { if (!actx) return; const t = actx.currentTime; noise(t, 0.12, 1800, 2, 1.3); tone(500, t, 0.2, 'sine', 0.35, 180); },
  fire() { if (!actx) return; const t = actx.currentTime; noise(t, 0.4, 700, 0.5, 0.7, 'lowpass'); tone(220, t, 0.3, 'sawtooth', 0.12, 110); },
  win() { if (!actx) return; const t = actx.currentTime; [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.13, 0.35, 'triangle', 0.25)); },
  click() { if (actx) tone(660, actx.currentTime, 0.06, 'sine', 0.15); },
};
for (const n of Object.keys(sfx)) { const fn = sfx[n]; sfx[n] = () => { fn(); if (n !== 'click') emit({ k: 'x', n }); }; }
export function say(text, pitch = 1.4, args) {
  emit({ k: 's', text, pitch, args });
  text = TX(text, args);
  if (!save.sound || !('speechSynthesis' in window)) return;
  try {
    const u = new SpeechSynthesisUtterance(text); u.lang = SPEECH_LANG; u.rate = 1.05; u.pitch = pitch;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch (e) {}
}
