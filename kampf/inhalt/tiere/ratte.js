// Steckbrief Tier: Ratte Rudi (Streber) – siehe kampf/REZEPTE.md
// Farben (fur/furDark/light = Fell, hoodie/pants/shirt … = Kleidung), outfit, shoes, tail, special (Spezialangriff), scale (Lehrer 1.5)
export default {
  id: 'ratte',
  name: {"de": "Ratte Rudi", "en": "Rudy Rat", "fr": "Rat Raoul", "it": "Ratto Rino", "ru": "Крыс Кузя"},
  spezialName: {"de": "Radiergummi-Hagel", "en": "Eraser Hail", "fr": "Grêle de gommes", "it": "Grandine di gomme", "ru": "Град ластиков"},
  kind: "nerd",
  outfit: "nerd",
  shoes: "sandal",
  glasses: true,
  tail: "rat",
  fur: "#9e9e9e",
  furDark: "#757575",
  light: "#f8bbd0",
  hoodie: "#ffe0b2",
  hoodieDark: "#d6b386",
  pants: "#8d6e63",
  pantsDark: "#6d4c41",
  special: {"type": "proj", "fx": "eraser"},
  // Kopf: x/y = Kopfmitte, Blick nach rechts. Gibt die Augenposition zurück (für die Streber-Brille), sonst nichts.
  kopf(c, ch, x, y, face, tick, open, { circ, ell, poly, line, eyes, mouth, heart, OUT }) {
    let E = null;
    circ(c, x - 4, y - 9, 5.5, ch.fur); circ(c, x - 4, y - 9, 3.3, '#f8bbd0', false);
    ell(c, x, y, 9, 8.5, ch.fur);
    poly(c, [x + 3, y - 3, x + 16, y + 3, x + 3, y + 7], ch.fur);
    circ(c, x + 16, y + 3, 1.9, '#f06292', false);
    c.fillStyle = '#ffffff'; c.fillRect(x + 9, y + 5.5, 2, 3); c.strokeStyle = OUT; c.lineWidth = 0.6; c.strokeRect(x + 9, y + 5.5, 2, 3);
    c.strokeStyle = '#555'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(x + 12, y + 3); c.lineTo(x + 20, y + 1); c.moveTo(x + 12, y + 4); c.lineTo(x + 20, y + 6); c.stroke();
    E = [x + 3, y - 2]; eyes(c, E[0], E[1], face);
    return E;
  },
};
