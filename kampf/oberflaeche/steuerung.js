import { human } from '../kern/eingabe.js';
import { initAudio } from './ton.js';

export const hasTouch = navigator.maxTouchPoints > 0 || 'ontouchstart' in window;
document.body.classList.toggle('touch', hasTouch);
export const pad = document.getElementById('pad'), knob = document.getElementById('padKnob');
export let padId = null;
export function padSet(e) {
  const r = pad.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  let dx = e.clientX - cx, dy = e.clientY - cy; const d = Math.hypot(dx, dy), max = r.width * 0.32;
  if (d > max) { dx *= max / d; dy *= max / d; }
  knob.style.transform = `translate(${dx}px, ${dy}px)`;
  const dz = r.width * 0.12;
  human.padL = dx < -dz; human.padR = dx > dz; human.padU = dy < -dz * 1.5; human.padD = dy > dz * 1.5;
  for (const k of ['L', 'R', 'U', 'D']) if (human['pad' + k]) human.tap[k.toLowerCase()] = 1;
}
export function padReset() { padId = null; knob.style.transform = ''; human.padL = human.padR = human.padU = human.padD = 0; }
pad.addEventListener('pointerdown', e => { e.preventDefault(); padId = e.pointerId; pad.setPointerCapture(e.pointerId); padSet(e); });
pad.addEventListener('pointermove', e => { if (e.pointerId === padId) padSet(e); });
pad.addEventListener('pointerup', e => { if (e.pointerId === padId) padReset(); });
pad.addEventListener('pointercancel', e => { if (e.pointerId === padId) padReset(); });
document.querySelectorAll('.act').forEach(b => {
  const k = b.dataset.b;
  b.addEventListener('pointerdown', e => { e.preventDefault(); human.pend[k]++; b.classList.add('on'); initAudio(); });
  const off = () => b.classList.remove('on');
  b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('pointerleave', off);
});
export const KEYMAP = { ArrowLeft: 'keyL', ArrowRight: 'keyR', ArrowUp: 'keyU', ArrowDown: 'keyD' };
window.addEventListener('keydown', e => {
  if (KEYMAP[e.key]) { human[KEYMAP[e.key]] = 1; human.tap[KEYMAP[e.key][3].toLowerCase()] = 1; e.preventDefault(); }
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  if (k === 'a' || k === ' ') human.pend.p++;
  if (k === 's') human.pend.k++;
  if (k === 'd') human.pend.x++;
  if (k === 'f') human.pend.t++;   // Tag-Team: wechseln
});
window.addEventListener('keyup', e => { if (KEYMAP[e.key]) human[KEYMAP[e.key]] = 0; });
