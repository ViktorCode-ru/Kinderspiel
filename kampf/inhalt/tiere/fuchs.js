// Steckbrief Tier: Fuchs Florian (Streber) – siehe kampf/REZEPTE.md
// Farben (fur/furDark/light = Fell, hoodie/pants/shirt … = Kleidung), outfit, shoes, tail, special (Spezialangriff), scale (Lehrer 1.5)
export default {
  id: 'fuchs',
  name: {"de": "Fuchs Florian", "en": "Felix Fox", "fr": "Renard Rémi", "it": "Volpe Vito", "ru": "Лис Лёва"},
  spezialName: {"de": "Lineal-Hieb", "en": "Ruler Strike", "fr": "Coup de règle", "it": "Colpo di righello", "ru": "Удар линейкой"},
  kind: "nerd",
  outfit: "nerd",
  shoes: "sandal",
  glasses: true,
  tail: "bushy",
  fur: "#e67e22",
  furDark: "#b85f12",
  light: "#ffffff",
  hoodie: "#c5e1a5",
  hoodieDark: "#97b877",
  pants: "#5c6bc0",
  pantsDark: "#45519a",
  special: {"type": "dash"},
  tailTip: "#ffffff",
  // Kopf: x/y = Kopfmitte, Blick nach rechts. Gibt die Augenposition zurück (für die Streber-Brille), sonst nichts.
  kopf(c, ch, x, y, face, tick, open, { circ, ell, poly, line, eyes, mouth, heart, OUT }) {
    let E = null;
    poly(c, [x - 5, y - 6, x - 9, y - 19, x - 1, y - 9], ch.fur); poly(c, [x - 8, y - 16, x - 9, y - 19, x - 6, y - 15], '#111', false);
    poly(c, [x + 1, y - 8, x + 3, y - 19, x + 6, y - 7], ch.fur); poly(c, [x + 2.5, y - 16, x + 3, y - 19, x + 4.5, y - 16], '#111', false);
    circ(c, x, y, 9.5, ch.fur);
    poly(c, [x - 6, y + 2, x + 2, y + 9, x + 7, y + 3], '#ffffff', false);
    ell(c, x + 8, y + 3, 7.5, 4, ch.fur); ell(c, x + 8, y + 5.5, 5.5, 1.8, '#ffffff', 0, false);
    circ(c, x + 15, y + 1.5, 1.9, '#111', false);
    E = [x + 3, y - 3]; eyes(c, E[0], E[1], face); mouth(c, x + 10, y + 6, face);
    return E;
  },
};
