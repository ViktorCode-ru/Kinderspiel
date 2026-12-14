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
};
