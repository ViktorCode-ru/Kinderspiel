// Steckbrief Tier: Friedrich (Endgegner) – siehe kampf/REZEPTE.md
// Farben (fur/furDark/light = Fell, hoodie/pants/shirt … = Kleidung), outfit, shoes, tail, special (Spezialangriff), scale (Lehrer 1.5)
export default {
  id: 'rentier',
  name: {"de": "Friedrich", "en": "Friedrich", "fr": "Friedrich", "it": "Friedrich", "ru": "Фридрих"},
  spezialName: {"de": "Geweih-Rammbock", "en": "Antler Ram", "fr": "Bélier à bois", "it": "Ariete di corna", "ru": "Таран рогами"},
  kind: "boss",
  scale: 1.5,
  outfit: "gi",
  shoes: "bare",
  glasses: true,
  tail: "small",
  fur: "#8d6e63",
  furDark: "#5d4037",
  light: "#d7ccc8",
  hoodie: "#fafafa",
  hoodieDark: "#e0e0e0",
  pants: "#fafafa",
  pantsDark: "#e0e0e0",
  special: {"type": "dash"},
  kopfvoran: true,
  // Kopf: x/y = Kopfmitte, Blick nach rechts. Gibt die Augenposition zurück (für die Streber-Brille), sonst nichts.
  kopf(c, ch, x, y, face, tick, open, { circ, ell, poly, line, eyes, mouth, heart, OUT }) {
    let E = null;
    const ant = (dir) => {   // großes Geweih
      c.lineWidth = 3.4; c.strokeStyle = OUT; c.beginPath();
      c.moveTo(x - 2 + dir * 2, y - 7); c.quadraticCurveTo(x - 6 + dir * 4, y - 22, x - 16 + dir * 6, y - 24);
      c.moveTo(x - 4 + dir * 3, y - 15); c.lineTo(x - 2 + dir * 6, y - 23);
      c.moveTo(x - 9 + dir * 4, y - 20); c.lineTo(x - 10 + dir * 5, y - 28);
      c.stroke(); c.lineWidth = 2; c.strokeStyle = '#d7b98e'; c.stroke();
    };
    ant(0); ant(1.6);
    ell(c, x - 7, y - 3, 5, 2.2, ch.fur, -0.4);
    ell(c, x + 2, y, 9.5, 8.5, ch.fur); ell(c, x + 9, y + 3, 6.5, 4.5, ch.light);
    circ(c, x + 15, y + 2, 2.3, '#3e2723', false);
    line(c, x - 8, y - 5, x + 9, y - 7, 2.2, '#e53935');   // rotes Stirnband
    E = [x + 3, y - 2]; eyes(c, E[0], E[1], face); mouth(c, x + 10, y + 6, face);
    return E;
  },
};
