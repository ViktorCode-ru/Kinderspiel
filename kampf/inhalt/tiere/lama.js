// Steckbrief Tier: Frau Wolle (Lehrer) – siehe kampf/REZEPTE.md
// Farben (fur/furDark/light = Fell, hoodie/pants/shirt … = Kleidung), outfit, shoes, tail, special (Spezialangriff), scale (Lehrer 1.5)
export default {
  id: 'lama',
  name: {"de": "Frau Wolle", "en": "Mrs. Wool", "fr": "Mme Laine", "it": "Prof.ssa Lana", "ru": "Г-жа Шерстюк"},
  spezialName: {"de": "Spuck-Attacke", "en": "Spit Attack", "fr": "Attaque crachat", "it": "Attacco sputo", "ru": "Плевок"},
  kind: "teacher",
  scale: 1.5,
  outfit: "dress",
  shoes: "flat",
  tail: "fluffy",
  neck: 9,
  fur: "#f5ecd7",
  furDark: "#d8c9a3",
  light: "#fffaf0",
  hoodie: "#00897b",
  hoodieDark: "#00695c",
  skirt: "#00897b",
  scarf: "#ff7043",
  pants: "#e8dcc0",
  pantsDark: "#d8c9a3",
  special: {"type": "proj", "fx": "spit"},
  kopfZaubern: true,
  // Kopf: x/y = Kopfmitte, Blick nach rechts. Gibt die Augenposition zurück (für die Streber-Brille), sonst nichts.
  kopf(c, ch, x, y, face, tick, open, { circ, ell, poly, line, eyes, mouth, heart, OUT }) {
    let E = null;
    ell(c, x - 3, y - 10, 2.2, 6, ch.fur, -0.25); ell(c, x + 2, y - 11, 2.2, 6, ch.fur, 0.15);
    for (let i = 0; i < 4; i++) circ(c, x - 4 + i * 3, y - 6 - (i % 2), 3, ch.light, false);
    ell(c, x + 2, y, 8, 7.5, ch.fur); ell(c, x + 8, y + 3, 5.5, 4, ch.light);
    c.strokeStyle = '#6d4c41'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(x + 11, y + 1); c.lineTo(x + 11, y + 4); c.lineTo(x + 9, y + 5); c.stroke();
    E = [x + 3, y - 2]; eyes(c, E[0], E[1], face);
    if (open) { c.strokeStyle = '#111'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(x + 2, y - 5); c.lineTo(x + 1, y - 7); c.moveTo(x + 4, y - 5); c.lineTo(x + 5, y - 7); c.stroke(); }
    if (face === 'stop' || face === 'hurt') mouth(c, x + 9, y + 5, face);
    return E;
  },
};
