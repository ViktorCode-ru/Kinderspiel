// Steckbrief Tier: Herr Horn (Lehrer) – siehe kampf/REZEPTE.md
// Farben (fur/furDark/light = Fell, hoodie/pants/shirt … = Kleidung), outfit, shoes, tail, special (Spezialangriff), scale (Lehrer 1.5)
export default {
  id: 'nashorn',
  name: {"de": "Herr Horn", "en": "Mr. Horn", "fr": "M. Corne", "it": "Prof. Corno", "ru": "Г-н Рогов"},
  spezialName: {"de": "Horn-Ansturm", "en": "Horn Rush", "fr": "Charge de corne", "it": "Carica di corno", "ru": "Рог-таран"},
  kind: "teacher",
  scale: 1.5,
  outfit: "suit",
  shoes: "leather",
  tail: "small",
  fur: "#9e9e9e",
  furDark: "#757575",
  light: "#bdbdbd",
  hoodie: "#8d6e63",
  hoodieDark: "#6d4c41",
  shirt: "#ffffff",
  tie: "#c62828",
  pants: "#5d4037",
  pantsDark: "#4e342e",
  special: {"type": "dash"},
  kopfvoran: true,
  // Kopf: x/y = Kopfmitte, Blick nach rechts. Gibt die Augenposition zurück (für die Streber-Brille), sonst nichts.
  kopf(c, ch, x, y, face, tick, open, { circ, ell, poly, line, eyes, mouth, heart, OUT }) {
    let E = null;
    poly(c, [x - 5, y - 7, x - 8, y - 14, x - 2, y - 9], ch.fur);
    ell(c, x + 1, y, 11, 9.5, ch.fur); ell(c, x + 10, y + 3, 8, 6, ch.fur);
    poly(c, [x + 11, y - 3, x + 19, y - 15, x + 17, y - 1], '#efebe9'); poly(c, [x + 7, y - 6, x + 10, y - 11, x + 10, y - 5], '#efebe9');
    c.fillStyle = '#3e2723'; c.fillRect(x + 6, y + 6, 9, 1.6);   // Schnurrbart
    c.strokeStyle = ch.furDark; c.lineWidth = 0.8; c.beginPath(); c.moveTo(x - 6, y + 3); c.lineTo(x - 2, y + 5); c.moveTo(x - 7, y); c.lineTo(x - 3, y + 1); c.stroke();
    circ(c, x + 16, y + 3, 0.9, '#111', false);
    E = [x + 2, y - 3]; eyes(c, E[0], E[1], face); mouth(c, x + 11, y + 8, face);
    return E;
  },
  // Comic-HD-Kopf (detaillierter, nur im Comic-Stil; sonst wird kopf() mit runden Grundformen gezeichnet)
  kopfComic(c, ch, x, y, face, tick, open, { part, ellP, polyP, eyes, brow, mouth, shadeCol }) {
      part(c, [ellP(x - 5, y - 10, 2.8, 4.6, -0.45)], ch.fur); c.fillStyle = '#e8b4b8'; c.beginPath(); c.ellipse(x - 4.8, y - 9.7, 1.3, 2.8, -0.45, 0, 7); c.fill();
      const hd = ellP(x + 1, y, 11, 9.6); hd.addPath(ellP(x + 10, y + 3.2, 8.4, 6.2));
      part(c, [hd], ch.fur, { full: true });
      c.strokeStyle = ch.furDark; c.lineWidth = 0.75; c.beginPath();   // Falten
      c.moveTo(x - 7, y + 1.5); c.quadraticCurveTo(x - 4.5, y + 3.5, x - 2, y + 2.8);
      c.moveTo(x - 7.5, y - 1.5); c.quadraticCurveTo(x - 5, y + 0.2, x - 2.5, y - 0.4);
      c.moveTo(x + 6, y - 0.5); c.quadraticCurveTo(x + 7.5, y + 0.6, x + 9, y - 0.2); c.stroke();
      const hn = new Path2D(); hn.moveTo(x + 11, y - 2.6); hn.quadraticCurveTo(x + 14.5, y - 8.5, x + 20.5, y - 16.5); hn.quadraticCurveTo(x + 19.4, y - 7.5, x + 17.6, y - 1.4); hn.quadraticCurveTo(x + 14, y - 0.4, x + 11, y - 2.6);
      part(c, [hn], '#efe4d2');
      const h2 = new Path2D(); h2.moveTo(x + 6.6, y - 6); h2.quadraticCurveTo(x + 8.6, y - 9, x + 10.6, y - 11.6); h2.quadraticCurveTo(x + 10.6, y - 7.6, x + 10, y - 4.8); h2.closePath();
      part(c, [h2], '#e3d6c0');
      c.fillStyle = '#4a4a4a'; c.beginPath(); c.ellipse(x + 16.4, y + 3.2, 0.9, 0.6, 0.4, 0, 7); c.fill();   // Nasenloch
      const mu = new Path2D(); mu.moveTo(x + 5.6, y + 7.6); mu.quadraticCurveTo(x + 7.5, y + 4.9, x + 10.8, y + 5.6); mu.quadraticCurveTo(x + 14, y + 4.9, x + 16, y + 7.4);
      mu.quadraticCurveTo(x + 13.5, y + 6.9, x + 10.8, y + 7.6); mu.quadraticCurveTo(x + 8, y + 7, x + 5.6, y + 7.6);   // Schnurrbart
      part(c, [mu], '#4e342e', { ow: 1.1 });
      eyes(c, x + 2.4, y - 3.2, face, '#3e2723');
      if (['normal', 'tense', 'scared', 'read'].includes(face)) { brow(c, x + 2.6, y - 7.6, '#e0e0e0', 2.2, 6); brow(c, x + 2.6, y - 7.6, '#9e9e9e', 0.8, 5.4); }
      mouth(c, x + 11, y + 9.4, face);
  },
  // Comic-HD-Kopf (detaillierter, nur im Comic-Stil; sonst wird kopf() mit runden Grundformen gezeichnet)
  kopfComic(c, ch, x, y, face, tick, open, { part, ellP, polyP, eyes, brow, mouth, shadeCol }) {
      part(c, [ellP(x - 5, y - 10, 2.8, 4.6, -0.45)], ch.fur); c.fillStyle = '#e8b4b8'; c.beginPath(); c.ellipse(x - 4.8, y - 9.7, 1.3, 2.8, -0.45, 0, 7); c.fill();
      const hd = ellP(x + 1, y, 11, 9.6); hd.addPath(ellP(x + 10, y + 3.2, 8.4, 6.2));
      part(c, [hd], ch.fur, { full: true });
      c.strokeStyle = ch.furDark; c.lineWidth = 0.75; c.beginPath();   // Falten
      c.moveTo(x - 7, y + 1.5); c.quadraticCurveTo(x - 4.5, y + 3.5, x - 2, y + 2.8);
      c.moveTo(x - 7.5, y - 1.5); c.quadraticCurveTo(x - 5, y + 0.2, x - 2.5, y - 0.4);
      c.moveTo(x + 6, y - 0.5); c.quadraticCurveTo(x + 7.5, y + 0.6, x + 9, y - 0.2); c.stroke();
      const hn = new Path2D(); hn.moveTo(x + 11, y - 2.6); hn.quadraticCurveTo(x + 14.5, y - 8.5, x + 20.5, y - 16.5); hn.quadraticCurveTo(x + 19.4, y - 7.5, x + 17.6, y - 1.4); hn.quadraticCurveTo(x + 14, y - 0.4, x + 11, y - 2.6);
      part(c, [hn], '#efe4d2');
      const h2 = new Path2D(); h2.moveTo(x + 6.6, y - 6); h2.quadraticCurveTo(x + 8.6, y - 9, x + 10.6, y - 11.6); h2.quadraticCurveTo(x + 10.6, y - 7.6, x + 10, y - 4.8); h2.closePath();
      part(c, [h2], '#e3d6c0');
      c.fillStyle = '#4a4a4a'; c.beginPath(); c.ellipse(x + 16.4, y + 3.2, 0.9, 0.6, 0.4, 0, 7); c.fill();   // Nasenloch
      const mu = new Path2D(); mu.moveTo(x + 5.6, y + 7.6); mu.quadraticCurveTo(x + 7.5, y + 4.9, x + 10.8, y + 5.6); mu.quadraticCurveTo(x + 14, y + 4.9, x + 16, y + 7.4);
      mu.quadraticCurveTo(x + 13.5, y + 6.9, x + 10.8, y + 7.6); mu.quadraticCurveTo(x + 8, y + 7, x + 5.6, y + 7.6);   // Schnurrbart
      part(c, [mu], '#4e342e', { ow: 1.1 });
      eyes(c, x + 2.4, y - 3.2, face, '#3e2723');
      if (['normal', 'tense', 'scared', 'read'].includes(face)) { brow(c, x + 2.6, y - 7.6, '#e0e0e0', 2.2, 6); brow(c, x + 2.6, y - 7.6, '#9e9e9e', 0.8, 5.4); }
      mouth(c, x + 11, y + 9.4, face);
  },
};
