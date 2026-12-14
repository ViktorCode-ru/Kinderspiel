// Steckbrief Tier: Luchs Leopold (Streber) – siehe kampf/REZEPTE.md
// Farben (fur/furDark/light = Fell, hoodie/pants/shirt … = Kleidung), outfit, shoes, tail, special (Spezialangriff), scale (Lehrer 1.5)
export default {
  id: 'luchs',
  name: {"de": "Luchs Leopold", "en": "Lenny Lynx", "fr": "Lynx Louis", "it": "Lince Leo", "ru": "Рысь Родион"},
  spezialName: {"de": "Bücherwurf", "en": "Book Toss", "fr": "Lancer de livres", "it": "Lancio di libri", "ru": "Бросок книги"},
  kind: "nerd",
  outfit: "nerd",
  shoes: "sandal",
  glasses: true,
  tail: "stub",
  fur: "#c9a26b",
  furDark: "#9c7a4a",
  light: "#f3e3c8",
  hoodie: "#b3e5fc",
  hoodieDark: "#81b9d4",
  pants: "#556b2f",
  pantsDark: "#3e4f22",
  special: {"type": "proj", "fx": "book"},
  // Kopf: x/y = Kopfmitte, Blick nach rechts. Gibt die Augenposition zurück (für die Streber-Brille), sonst nichts.
  kopf(c, ch, x, y, face, tick, open, { circ, ell, poly, line, eyes, mouth, heart, OUT }) {
    let E = null;
    poly(c, [x - 5, y - 7, x - 7, y - 17, x - 1, y - 9], ch.fur); line(c, x - 7, y - 17, x - 7, y - 21, 1, '#111');
    poly(c, [x + 1, y - 8, x + 3, y - 18, x + 6, y - 7], ch.fur); line(c, x + 3, y - 18, x + 3, y - 22, 1, '#111');
    poly(c, [x - 9, y, x - 13, y + 7, x - 6, y + 5, x - 7, y + 10, x - 1, y + 7], ch.light);
    circ(c, x, y, 10, ch.fur);
    c.fillStyle = ch.furDark; for (const [dx, dy] of [[-5, -4], [-3, 3], [-6, 1], [1, -6]]) c.fillRect(x + dx, y + dy, 1.6, 1.6);
    ell(c, x + 6, y + 3, 5, 3.8, ch.light); circ(c, x + 10.5, y + 1.5, 1.6, '#e57373', false);
    c.strokeStyle = '#555'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(x + 8, y + 4); c.lineTo(x + 15, y + 3); c.moveTo(x + 8, y + 5); c.lineTo(x + 15, y + 6); c.stroke();
    E = [x + 3, y - 3]; eyes(c, E[0], E[1], face); mouth(c, x + 7, y + 6, face);
    return E;
  },
};
