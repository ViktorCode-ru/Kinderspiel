// Steckbrief Tier: Erdmännchen Emil (Streber) – siehe kampf/REZEPTE.md
// Farben (fur/furDark/light = Fell, hoodie/pants/shirt … = Kleidung), outfit, shoes, tail, special (Spezialangriff), scale (Lehrer 1.5)
export default {
  id: 'erdmann',
  name: {"de": "Erdmännchen Emil", "en": "Milo Meerkat", "fr": "Suricate Simon", "it": "Suricato Sandro", "ru": "Сурикат Семён"},
  spezialName: {"de": "Taschenrechner-Blitz", "en": "Calculator Zap", "fr": "Éclair calculatrice", "it": "Lampo calcolatrice", "ru": "Молния-калькулятор"},
  kind: "nerd",
  outfit: "nerd",
  shoes: "sandal",
  glasses: true,
  tail: "thin",
  fur: "#c8a27a",
  furDark: "#8d6e4f",
  light: "#efdcc3",
  hoodie: "#f8bbd0",
  hoodieDark: "#d48aa3",
  pants: "#455a64",
  pantsDark: "#34444c",
  special: {"type": "proj", "fx": "calc"},
  // Kopf: x/y = Kopfmitte, Blick nach rechts. Gibt die Augenposition zurück (für die Streber-Brille), sonst nichts.
  kopf(c, ch, x, y, face, tick, open, { circ, ell, poly, line, eyes, mouth, heart, OUT }) {
    let E = null;
    ell(c, x, y, 8, 9.5, ch.fur); circ(c, x - 5, y - 3, 2.5, ch.furDark);
    poly(c, [x + 4, y - 2, x + 14, y + 3, x + 4, y + 6], ch.fur);
    circ(c, x + 13.5, y + 3, 1.6, '#3e2723', false);
    ell(c, x + 3, y - 2, 3.8, 3.2, '#5d4037', 0, false);
    E = [x + 3, y - 2]; eyes(c, E[0], E[1], face, open ? '#000' : '#111'); mouth(c, x + 8, y + 5, face);
    return E;
  },
};
