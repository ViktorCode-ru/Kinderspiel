// Steckbrief Tier: Frau Rüssel (Lehrer) – siehe kampf/REZEPTE.md
// Farben (fur/furDark/light = Fell, hoodie/pants/shirt … = Kleidung), outfit, shoes, tail, special (Spezialangriff), scale (Lehrer 1.5)
export default {
  id: 'elefant',
  name: {"de": "Frau Rüssel", "en": "Mrs. Trunk", "fr": "Mme Trompe", "it": "Prof.ssa Proboscide", "ru": "Г-жа Хоботова"},
  spezialName: {"de": "Rüssel-Dusche", "en": "Trunk Shower", "fr": "Douche de trompe", "it": "Doccia di proboscide", "ru": "Душ из хобота"},
  kind: "teacher",
  scale: 1.5,
  outfit: "skirt",
  shoes: "flat",
  tail: "small",
  fur: "#90a4ae",
  furDark: "#607d8b",
  light: "#cfd8dc",
  hoodie: "#7e57c2",
  hoodieDark: "#5e35b1",
  shirt: "#fce4ec",
  skirt: "#37474f",
  pants: "#b0bec5",
  pantsDark: "#90a4ae",
  special: {"type": "proj", "fx": "water"},
  kopfZaubern: true,
  // Kopf: x/y = Kopfmitte, Blick nach rechts. Gibt die Augenposition zurück (für die Streber-Brille), sonst nichts.
  kopf(c, ch, x, y, face, tick, open, { circ, ell, poly, line, eyes, mouth, heart, OUT }) {
    let E = null;
    ell(c, x - 6, y + 1, 7.5, 10, ch.fur); ell(c, x - 6, y + 1, 4.5, 7, '#f8bbd0', 0, false);
    circ(c, x, y, 10, ch.fur);
    c.lineWidth = 7; c.strokeStyle = OUT; c.beginPath(); c.moveTo(x + 8, y + 1); c.quadraticCurveTo(x + 17, y + 4, x + 14, y + 15); c.stroke();
    c.lineWidth = 5; c.strokeStyle = ch.fur; c.stroke();
    E = [x + 3, y - 3]; eyes(c, E[0], E[1], face);
    if (open) { c.strokeStyle = '#111'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(x + 2, y - 6); c.lineTo(x + 1, y - 8); c.moveTo(x + 4, y - 6); c.lineTo(x + 4, y - 8.5); c.stroke(); }
    poly(c, [x + 6, y + 6, x + 9, y + 9, x + 7, y + 5], '#ffffff', false);
    return E;
  },
};
