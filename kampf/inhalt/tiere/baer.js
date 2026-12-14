// Steckbrief Tier: Bär (Kind) – siehe kampf/REZEPTE.md
// Farben (fur/furDark/light = Fell, hoodie/pants/shirt … = Kleidung), outfit, shoes, tail, special (Spezialangriff), scale (Lehrer 1.5)
export default {
  id: 'baer',
  name: {"de": "Bär", "en": "Bear", "fr": "Ours", "it": "Orso", "ru": "Медведь"},
  spezialName: {"de": "Bärentatze", "en": "Bear Paw", "fr": "Patte d'ours", "it": "Zampata d'orso", "ru": "Медвежья лапа"},
  fur: "#8d5a2b",
  furDark: "#6b4220",
  light: "#e3b98a",
  hoodie: "#ff8f00",
  hoodieDark: "#c56000",
  pants: "#3f6fb5",
  pantsDark: "#2c4f86",
  shoe: "#ffffff",
  sole: "#e53935",
  special: {"type": "dash"},
  // Kopf: x/y = Kopfmitte, Blick nach rechts. Gibt die Augenposition zurück (für die Streber-Brille), sonst nichts.
  kopf(c, ch, x, y, face, tick, open, { circ, ell, poly, line, eyes, mouth, heart, OUT }) {
    let E = null;
    circ(c, x - 6, y - 9, 4.2, ch.fur); circ(c, x - 6, y - 9, 2, ch.light, false);
    circ(c, x + 4, y - 10, 4.2, ch.fur); circ(c, x + 4, y - 10, 2, ch.light, false);
    circ(c, x, y, 11, ch.fur);
    ell(c, x + 6, y + 3, 5.5, 4, ch.light);
    circ(c, x + 10.5, y + 1, 2, '#111', false);
    eyes(c, x + 3, y - 3, face); mouth(c, x + 7, y + 5.5, face);
    return E;
  },
  // Comic-HD-Kopf (detaillierter, nur im Comic-Stil; sonst wird kopf() mit runden Grundformen gezeichnet)
  kopfComic(c, ch, x, y, face, tick, open, { part, ellP, polyP, eyes, brow, mouth, shadeCol }) {
      for (const [ex, ey] of [[-6.5, -9], [4, -10.5]]) { part(c, [ellP(x + ex, y + ey, 4.4, 4.2)], ch.fur); c.fillStyle = shadeCol(ch.light, -0.12); c.beginPath(); c.arc(x + ex + 0.3, y + ey + 0.4, 2.1, 0, 7); c.fill(); }
      const hd = ellP(x, y, 11.2, 10.6);
      hd.addPath(polyP([x - 4, y - 9.5, x - 2.5, y - 13.6, x - 0.5, y - 10.4, x + 1.2, y - 14.2, x + 2.8, y - 10.2]));   // Haarbüschel
      part(c, [hd], ch.fur, { full: true });
      c.strokeStyle = ch.furDark; c.lineWidth = 0.7; c.beginPath();   // Fellstriche
      c.moveTo(x - 8, y + 2); c.lineTo(x - 6.2, y + 3.5); c.moveTo(x - 8.6, y - 1); c.lineTo(x - 6.6, y + 0.2); c.stroke();
      part(c, [ellP(x + 6.2, y + 3.6, 6, 4.4)], ch.light);
      c.fillStyle = 'rgba(255,110,140,.35)'; c.beginPath(); c.ellipse(x + 0.5, y + 3.2, 2.4, 1.5, 0, 0, 7); c.fill();   // Wange
      const nz = new Path2D(); nz.moveTo(x + 8.6, y + 0.2); nz.quadraticCurveTo(x + 10.8, y - 1.2, x + 12.4, y + 0.4); nz.quadraticCurveTo(x + 11.8, y + 2.8, x + 10.4, y + 2.9); nz.quadraticCurveTo(x + 8.8, y + 2.6, x + 8.6, y + 0.2);
      part(c, [nz], '#3b2418', { ol: '#1a0f0a', ow: 1 });
      eyes(c, x + 3.2, y - 3, face); if (['normal', 'tense', 'scared', 'read'].includes(face)) brow(c, x + 3.4, y - 7.6, ch.furDark);
      mouth(c, x + 7.2, y + 6, face);
  },
  // Comic-HD-Kopf (detaillierter, nur im Comic-Stil; sonst wird kopf() mit runden Grundformen gezeichnet)
  kopfComic(c, ch, x, y, face, tick, open, { part, ellP, polyP, eyes, brow, mouth, shadeCol }) {
      for (const [ex, ey] of [[-6.5, -9], [4, -10.5]]) { part(c, [ellP(x + ex, y + ey, 4.4, 4.2)], ch.fur); c.fillStyle = shadeCol(ch.light, -0.12); c.beginPath(); c.arc(x + ex + 0.3, y + ey + 0.4, 2.1, 0, 7); c.fill(); }
      const hd = ellP(x, y, 11.2, 10.6);
      hd.addPath(polyP([x - 4, y - 9.5, x - 2.5, y - 13.6, x - 0.5, y - 10.4, x + 1.2, y - 14.2, x + 2.8, y - 10.2]));   // Haarbüschel
      part(c, [hd], ch.fur, { full: true });
      c.strokeStyle = ch.furDark; c.lineWidth = 0.7; c.beginPath();   // Fellstriche
      c.moveTo(x - 8, y + 2); c.lineTo(x - 6.2, y + 3.5); c.moveTo(x - 8.6, y - 1); c.lineTo(x - 6.6, y + 0.2); c.stroke();
      part(c, [ellP(x + 6.2, y + 3.6, 6, 4.4)], ch.light);
      c.fillStyle = 'rgba(255,110,140,.35)'; c.beginPath(); c.ellipse(x + 0.5, y + 3.2, 2.4, 1.5, 0, 0, 7); c.fill();   // Wange
      const nz = new Path2D(); nz.moveTo(x + 8.6, y + 0.2); nz.quadraticCurveTo(x + 10.8, y - 1.2, x + 12.4, y + 0.4); nz.quadraticCurveTo(x + 11.8, y + 2.8, x + 10.4, y + 2.9); nz.quadraticCurveTo(x + 8.8, y + 2.6, x + 8.6, y + 0.2);
      part(c, [nz], '#3b2418', { ol: '#1a0f0a', ow: 1 });
      eyes(c, x + 3.2, y - 3, face); if (['normal', 'tense', 'scared', 'read'].includes(face)) brow(c, x + 3.4, y - 7.6, ch.furDark);
      mouth(c, x + 7.2, y + 6, face);
  },
};
