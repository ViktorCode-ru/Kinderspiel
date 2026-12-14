import { STAGE_W, VH, VW } from '../daten/spiel.js';
import { save } from '../kern/speicher.js';
import { T } from '../lang.js';

// ============================================================
//  Grafik: Hintergrund Schulhof
// ============================================================
export const low = document.createElement('canvas'); 
low.width = VW; low.height = VH;
export const lc = low.getContext('2d');
export const bg = document.createElement('canvas'); bg.width = STAGE_W; bg.height = VH;
// Auflösung des Spielbilds: 1 = Pixel-Stil (400×225), 2 = Comic-HD (800×450). Die Spielwelt rechnet immer in 400×225.
export let RES = 1;
export function setRes(r) { RES = r; low.width = VW * r; low.height = VH * r; bg.width = STAGE_W * r; bg.height = VH * r; drawBg(); }
export function drawBg() {
  const g = bg.getContext('2d'); g.setTransform(RES, 0, 0, RES, 0, 0);
  const sky = g.createLinearGradient(0, 0, 0, 150); sky.addColorStop(0, '#6ec3f4'); sky.addColorStop(1, '#d4f1ff');
  g.fillStyle = sky; g.fillRect(0, 0, STAGE_W, 160);
  g.fillStyle = '#ffffff';
  for (const [x, y, s] of [[60, 18, 1], [250, 10, 1.3], [470, 22, 1], [590, 8, 0.8]]) {
    g.beginPath(); g.arc(x, y, 9 * s, 0, 7); g.arc(x + 12 * s, y - 4 * s, 11 * s, 0, 7); g.arc(x + 25 * s, y, 8 * s, 0, 7); g.fill();
  }
  // Bäume hinten
  for (const x of [18, 612, 110, 530]) {
    g.fillStyle = '#6d4c41'; g.fillRect(x - 3, 110, 6, 40);
    g.fillStyle = '#2e7d32'; g.beginPath(); g.arc(x, 100, 22, 0, 7); g.fill();
    g.fillStyle = '#43a047'; g.beginPath(); g.arc(x - 8, 92, 13, 0, 7); g.arc(x + 9, 96, 12, 0, 7); g.fill();
  }
  // Schulhaus
  g.fillStyle = '#f3cf9a'; g.fillRect(150, 44, 340, 110);
  g.fillStyle = '#e2b679'; for (let y = 50; y < 154; y += 8) g.fillRect(150, y, 340, 1);
  g.fillStyle = '#c62828'; g.fillRect(142, 34, 356, 12);
  g.fillStyle = '#8e0000'; g.fillRect(142, 44, 356, 2);
  for (let r = 0; r < 2; r++) for (let x = 166; x < 480; x += 38) {
    if (r === 1 && x > 290 && x < 350) continue;
    const y = 58 + r * 44;
    g.fillStyle = '#ffffff'; g.fillRect(x - 1, y - 1, 26, 24);
    g.fillStyle = '#64b5f6'; g.fillRect(x, y, 24, 22);
    g.fillStyle = '#bbdefb'; g.fillRect(x + 2, y + 2, 6, 6);
    g.fillStyle = '#ffffff'; g.fillRect(x + 11, y, 2, 22); g.fillRect(x, y + 10, 24, 2);
  }
  g.fillStyle = '#6d4c41'; g.fillRect(302, 112, 36, 42); g.fillStyle = '#4e342e'; g.fillRect(319, 112, 2, 42);
  g.fillStyle = '#ffeb3b'; g.fillRect(326, 132, 3, 3);
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(320, 24 + 4, 9, 0, 7); g.fill();
  g.strokeStyle = '#333'; g.lineWidth = 1.5; g.beginPath(); g.arc(320, 28, 9, 0, 7); g.moveTo(320, 28); g.lineTo(320, 22); g.moveTo(320, 28); g.lineTo(325, 28); g.stroke();
  {  // Schild über dem Eingang mit dem Namen der Schule
    const name = (save.school || '').trim() || T('school.default');
    let size = 10, lines = [name];
    const fits = () => { g.font = `bold ${size}px sans-serif`; return Math.max(...lines.map(l => g.measureText(l).width)) <= 160; };
    while (!fits() && size > 7) size--;
    if (!fits() && name.includes(' ')) {   // auf zwei Zeilen umbrechen
      const words = name.split(' '); let best = null;
      for (let i = 1; i < words.length; i++) { const a = words.slice(0, i).join(' '), b = words.slice(i).join(' '); const w = Math.max(a.length, b.length); if (!best || w < best.w) best = { a, b, w }; }
      lines = [best.a, best.b]; size = 10; while (!fits() && size > 6) size--;
    }
    while (!fits() && size > 5) size--;
    const tw = Math.max(...lines.map(l => g.measureText(l).width)), bw = Math.min(176, tw + 12), bh = lines.length * (size + 2) + 4;
    g.fillStyle = '#0d47a1'; g.fillRect(320 - bw / 2 - 1, 110 - bh - 1, bw + 2, bh + 2);
    g.fillStyle = '#1565c0'; g.fillRect(320 - bw / 2, 110 - bh, bw, bh);
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach((l, i) => g.fillText(l, 320, 110 - bh + 2 + (size + 2) * (i + 0.5)));
    g.textBaseline = 'alphabetic';
  }
  // Zaun
  g.strokeStyle = 'rgba(120,130,140,.55)'; g.lineWidth = 1;
  for (let x = -60; x < STAGE_W + 60; x += 7) { g.beginPath(); g.moveTo(x, 128); g.lineTo(x + 32, 162); g.moveTo(x + 32, 128); g.lineTo(x, 162); g.stroke(); }
  g.fillStyle = '#78909c'; for (let x = 0; x < STAGE_W; x += 40) g.fillRect(x, 124, 3, 38);
  g.fillRect(0, 124, STAGE_W, 3);
  // Boden
  g.fillStyle = '#a39e95'; g.fillRect(0, 160, STAGE_W, VH - 160);
  for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.08})`; g.fillRect(Math.random() * STAGE_W, 160 + Math.random() * 65, 2, 1); }
  g.fillStyle = '#8f8a81'; g.fillRect(0, 160, STAGE_W, 2);
  // Himmel und Hölle + Spielfeldlinien
  const hop = ['#f44336', '#2196f3', '#ffeb3b', '#4caf50', '#9c27b0'];
  hop.forEach((c, i) => { g.fillStyle = c; g.fillRect(40 + i * 18, 204, 16, 10); g.fillStyle = '#fff'; g.font = 'bold 8px sans-serif'; g.fillText(String(i + 1), 48 + i * 18, 212); });
  g.fillStyle = '#ffffff'; g.fillRect(0, 216, STAGE_W, 2); g.fillRect(318, 166, 2, 50);
  g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.beginPath(); g.ellipse(320, 192, 34, 10, 0, 0, 7); g.stroke();
}
