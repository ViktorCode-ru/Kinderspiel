// Finger, Maus und Tastatur → Zielposition der Truppe. Finger: relativ, man darf überall anfassen.
export function steuerung(el, { ziel, setze, menue }) {
  let zieh = null; const tasten = new Set();
  el.addEventListener('pointerdown', e => { zieh = { id: e.pointerId, x: e.clientX, z: ziel() }; try { el.setPointerCapture(e.pointerId); } catch (f) {} });
  el.addEventListener('pointermove', e => { if (!zieh || e.pointerId !== zieh.id) return; const d = (e.clientX - zieh.x) / Math.min(innerWidth, innerHeight * .8); if (menue((e.movementX || 0) / innerWidth)) return; setze(zieh.z + d * 13); });
  for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => { zieh = null; });
  const links = ['ArrowLeft', 'a', 'A'], rechts = ['ArrowRight', 'd', 'D'];
  addEventListener('keydown', e => { if (links.includes(e.key) || rechts.includes(e.key)) tasten.add(links.includes(e.key) ? -1 : 1); });
  addEventListener('keyup', e => { if (links.includes(e.key) || rechts.includes(e.key)) tasten.delete(links.includes(e.key) ? -1 : 1); });
  addEventListener('blur', () => tasten.clear());
  return dt => { for (const r of tasten) setze(ziel() + r * 11 * dt); };
}
