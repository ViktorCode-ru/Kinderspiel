// Comic-HD-Stil: runde, schattierte Grundformen mit Kontur in dunklerer Eigenfarbe.
// figur.js ruft diese Varianten auf, wenn der Comic-Stil eingestellt ist – alle Köpfe und Kleider übernehmen den Stil
// automatisch aus ihrer bestehenden Geometrie. Große Teile werden voll schattiert, kleine sparsam (Leistung auf Tablets).
const _shade = new Map();
export function shadeCol(hex, k) {   // k < 0 dunkler, k > 0 heller
  const key = hex + k; let v = _shade.get(key); if (v) return v;
  if (hex[0] !== '#' || hex.length !== 7) return hex;
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  if (k < 0) { r *= 1 + k; g *= 1 + k; b *= (1 + k) * 1.04 + 0.02; } else { r += (255 - r) * k; g += (255 - g) * k; b += (255 - b) * k; }
  v = 'rgb(' + Math.round(r) + ',' + Math.round(Math.min(g, 255)) + ',' + Math.round(Math.min(b, 255)) + ')'; _shade.set(key, v); return v;
}
export function capsule(x1, y1, x2, y2, r1, r2, p = new Path2D()) {   // Glied, das sich verjüngt
  const a = Math.atan2(y2 - y1, x2 - x1);
  p.moveTo(x1 + Math.cos(a + Math.PI / 2) * r1, y1 + Math.sin(a + Math.PI / 2) * r1);
  p.arc(x1, y1, r1, a + Math.PI / 2, a + Math.PI * 1.5); p.arc(x2, y2, r2, a - Math.PI / 2, a + Math.PI / 2); p.closePath(); return p;
}
export function ellP(x, y, rx, ry, rot = 0) { const p = new Path2D(); p.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2); return p; }
export function polyP(pts) { const p = new Path2D(); p.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) p.lineTo(pts[i], pts[i + 1]); p.closePath(); return p; }
// Teil: Kontur → (voll: Schatten, versetzte Grundfarbe, Glanzkante) bzw. (sparsam: Grundfarbe)
export function part(c, paths, col, o = {}) {
  c.lineWidth = o.ow ?? 1.6; c.strokeStyle = o.ol || shadeCol(col, -0.62); c.lineJoin = 'round';
  for (const q of paths) c.stroke(q);
  if (!o.full) { c.fillStyle = col; for (const q of paths) c.fill(q); return; }
  const all = paths.length === 1 ? paths[0] : (() => { const a = new Path2D(); for (const q of paths) a.addPath(q); return a; })();
  c.fillStyle = shadeCol(col, -0.24); c.fill(all);
  c.save(); c.clip(all);
  if (o.shine !== false) { c.translate(1.5, -1.3); c.fillStyle = shadeCol(col, 0.2); c.fill(all); c.translate(-0.6, 0.65); }
  else c.translate(0.9, -0.65);
  c.fillStyle = col; c.fill(all); c.restore();
}
// --- Ersatz für die Pixel-Grundformen (direkt gezeichnet, ohne Zwischenobjekte – schneller auf Tablets) ---
function capPath(c, x1, y1, x2, y2, r1, r2, dx = 0, dy = 0) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  c.moveTo(x1 + dx + Math.cos(a + Math.PI / 2) * r1, y1 + dy + Math.sin(a + Math.PI / 2) * r1);
  c.arc(x1 + dx, y1 + dy, r1, a + Math.PI / 2, a + Math.PI * 1.5); c.arc(x2 + dx, y2 + dy, r2, a - Math.PI / 2, a + Math.PI / 2); c.closePath();
}
// form(c, dx, dy) legt den Umriss an. voll = Schatten + Glanz (nur große Teile: Kopf, Körper)
function teil(c, form, col, voll, ow = 1.6) {
  c.beginPath(); form(c, 0, 0);
  c.lineWidth = ow; c.strokeStyle = shadeCol(col, -0.62); c.lineJoin = 'round'; c.stroke();
  if (!voll) { c.fillStyle = col; c.fill(); return; }
  c.fillStyle = shadeCol(col, -0.24); c.fill();
  c.save(); c.clip();
  c.beginPath(); form(c, 1.5, -1.3); c.fillStyle = shadeCol(col, 0.2); c.fill();
  c.beginPath(); form(c, 0.9, -0.65); c.fillStyle = col; c.fill();
  c.restore();
}
export function cLine(c, x1, y1, x2, y2, w, col) { teil(c, (g, dx, dy) => capPath(g, x1, y1, x2, y2, w / 2, w / 2, dx, dy), col, w >= 12); }
export function cCirc(c, x, y, r, col, outline = true) {
  if (!outline) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); return; }
  teil(c, (g, dx, dy) => g.arc(x + dx, y + dy, r, 0, Math.PI * 2), col, r >= 8);
}
export function cEll(c, x, y, rx, ry, col, rot = 0, outline = true) {
  if (!outline) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); c.fill(); return; }
  teil(c, (g, dx, dy) => g.ellipse(x + dx, y + dy, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2), col, Math.max(rx, ry) >= 8);
}
export function cPoly(c, pts, col, outline = true) {
  c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath();
  if (outline) { c.lineWidth = 1.2; c.strokeStyle = shadeCol(col, -0.62); c.lineJoin = 'round'; c.stroke(); }
  c.fillStyle = col; c.fill();
}
// Glied aus zwei Abschnitten ohne Naht am Gelenk, mit Glanzstrich
export function glied(c, a, b, d, r0, r1, r2, col) {
  teil(c, (g, dx, dy) => { capPath(g, a[0], a[1], b[0], b[1], r0, r1, dx, dy); capPath(g, b[0], b[1], d[0], d[1], r1, r2, dx, dy); }, col, false);
  c.strokeStyle = shadeCol(col, 0.25); c.lineWidth = 0.9; c.lineCap = 'butt';
  c.beginPath(); c.moveTo(a[0] + 1.1, a[1] - 0.6); c.lineTo(b[0] + 1.1, b[1] - 0.6); c.lineTo(d[0] + 0.8, d[1] - 0.6); c.stroke();
}
// Vorgezeichnete kleine Teile (Schuhe, Fäuste): einmal fein zeichnen, danach nur noch als Bild einsetzen – viel schneller
const SPRITES = new Map(), Q = 4;   // Q = Feinheit des Vorzeichnens
function sprite(key, w, h, ox, oy, draw) {
  let s = SPRITES.get(key);
  if (!s) { const cv = document.createElement('canvas'); cv.width = w * Q; cv.height = h * Q; const g = cv.getContext('2d'); g.scale(Q, Q); g.translate(ox, oy); draw(g); s = cv; SPRITES.set(key, s); }
  return s;
}
export function cFist(c, x, y, r, col, a) {   // Faust mit Daumen (16 Richtungen vorgezeichnet)
  const step = Math.round(((a % (Math.PI * 2)) + Math.PI * 2) / (Math.PI / 8)) % 16, aa = step * Math.PI / 8;
  c.drawImage(sprite('f' + r + col + step, 12, 12, 6, 6, g => cFistRoh(g, 0, 0, r, col, aa)), x - 6, y - 6, 12, 12);
}
function cFistRoh(c, x, y, r, col, a) {
  const p = new Path2D(); p.arc(x, y, r, 0, 7);
  p.addPath(ellP(x + Math.cos(a - 1.2) * r * 0.75, y + Math.sin(a - 1.2) * r * 0.75, r * 0.55, r * 0.38, a));
  part(c, [p], col);
  c.strokeStyle = shadeCol(col, -0.5); c.lineWidth = 0.6; c.beginPath(); c.arc(x, y, r * 0.55, a - 0.5, a + 0.9); c.stroke();
}
export function cShoe(c, ch, kind) {   // Schuh am Fuß, Spitze nach rechts (vorgezeichnet je Art und Farbe)
  c.drawImage(sprite('s' + kind + ch.shoe + ch.sole + ch.fur, 18, 10, 6, 6, g => cShoeRoh(g, ch, kind)), -6, -6, 18, 10);
}
function cShoeRoh(c, ch, kind) {
  if (kind === 'bare') { const p = ellP(2, -1, 6, 3.2); for (const dx of [6, 3.5, 1]) p.addPath(ellP(dx + 1.5, 0.6, 1.8, 1.6)); part(c, [p], ch.fur); return; }
  const up = new Path2D();
  if (kind === 'leather') { up.moveTo(-4.2, 1); up.lineTo(-4.2, -2.4); up.quadraticCurveTo(-4, -3.8, -2, -3.8); up.lineTo(1.5, -3.6); up.quadraticCurveTo(4, -2.4, 6, -2.1); up.quadraticCurveTo(9, -1.6, 9, 1); up.closePath(); }
  else if (kind === 'flat') { up.moveTo(-4, 1); up.lineTo(-4, -1.6); up.quadraticCurveTo(0, -0.8, 3, -1.8); up.quadraticCurveTo(8.4, -1.8, 8.4, 1); up.closePath(); }
  else { up.moveTo(-4.4, 1); up.lineTo(-4.4, -2.8); up.quadraticCurveTo(-4.2, -4.7, -1.8, -4.7); up.lineTo(1.4, -4.5); up.quadraticCurveTo(3.4, -2.8, 5.4, -2.6); up.quadraticCurveTo(8.8, -2.2, 8.8, 0.6); up.lineTo(8.8, 1); up.closePath(); }
  const sole = new Path2D(); sole.roundRect(-5, 0.2, 14.4, kind === 'flat' ? 1.8 : 2.7, 1.3);
  if (kind === 'sandal') { part(c, [up], '#fafafa'); part(c, [sole], '#a1887f'); c.fillStyle = '#795548'; c.fillRect(-1.2, -4.4, 1.8, 4.8); c.fillRect(3.6, -2.6, 1.8, 3); }
  else if (kind === 'leather') {
    part(c, [up], '#4e2c1e'); part(c, [sole], '#1f120c');
    c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(5.4, -1.4, 1.7, 0.7, -0.2, 0, 7); c.fill();
  } else if (kind === 'flat') { part(c, [up], '#5d4037'); part(c, [sole], '#3e2723'); }
  else {
    part(c, [up], ch.shoe); part(c, [sole], ch.sole);
    c.strokeStyle = shadeCol(ch.shoe, -0.45); c.lineWidth = 0.7;   // Schnürsenkel
    c.beginPath(); c.moveTo(-0.6, -4.2); c.lineTo(1.6, -3.3); c.moveTo(0.4, -4.4); c.lineTo(2.6, -3.0); c.stroke();
  }
}
// Augen mit Weiß, Pupille, Glanzpunkt; Brauen je nach Stimmung
export let ANGRY = false;
export function setAngry(v) { ANGRY = v; }
export function cEyes(c, x, y, face, iris = '#1a1a1a') {
  if (face === 'happy') { c.strokeStyle = '#1a1a1a'; c.lineWidth = 1.2; c.beginPath(); c.arc(x, y + 1, 2.2, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); return true; }
  if (face === 'read') { c.strokeStyle = '#1a1a1a'; c.lineWidth = 1.1; c.beginPath(); c.arc(x, y - 0.6, 2.1, Math.PI * 0.15, Math.PI * 0.85); c.stroke(); return true; }
  if (face === 'scared') {
    c.beginPath(); c.ellipse(x, y, 3, 3.5, 0, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 0.7; c.strokeStyle = '#2a2a2a'; c.stroke();
    c.beginPath(); c.arc(x + 0.3, y + 0.2, 0.95, 0, 7); c.fillStyle = iris; c.fill(); return true;
  }
  if (face !== 'normal' && face !== 'tense') return false;
  c.beginPath(); c.ellipse(x, y, 2.5, 3, 0, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 0.7; c.strokeStyle = '#2a2a2a'; c.stroke();
  c.beginPath(); c.arc(x + 0.8, y + 0.4, 1.55, 0, 7); c.fillStyle = iris; c.fill();
  c.beginPath(); c.arc(x + 1.35, y - 0.4, 0.55, 0, 7); c.fillStyle = '#fff'; c.fill();
  return true;
}
export function brow(c, x, y, col, w = 1.3, len = 5) {
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath();
  if (ANGRY) { c.moveTo(x - len / 2, y - 1.2); c.lineTo(x + len / 2, y + 0.9); }
  else { c.moveTo(x - len / 2, y + 0.3); c.quadraticCurveTo(x, y - 1.3, x + len / 2, y); }
  c.stroke();
}
// Helfer für detaillierte Comic-Köpfe/-Oberteile in den Steckbriefen (kopfComic, oberteilComic)
export const HC = { part, capsule, ellP, polyP, shadeCol, eyes: cEyes, brow, rrP: (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; } };
