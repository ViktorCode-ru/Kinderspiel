// Steckbrief Tier: Wolf Wendelin (Streber) – siehe kampf/REZEPTE.md
// Farben (fur/furDark/light = Fell, hoodie/pants/shirt … = Kleidung), outfit, shoes, tail, special (Spezialangriff), scale (Lehrer 1.5)
export default {
  id: 'wolf',
  name: {"de": "Wolf Wendelin", "en": "Wally Wolf", "fr": "Loup Léon", "it": "Lupo Lino", "ru": "Волк Валера"},
  spezialName: {"de": "Papierflieger", "en": "Paper Plane", "fr": "Avion en papier", "it": "Aeroplanino", "ru": "Бумажный самолётик"},
  kind: "nerd",
  outfit: "nerd",
  shoes: "sandal",
  glasses: true,
  tail: "bushy",
  fur: "#8a9099",
  furDark: "#5f656d",
  light: "#e0e3e6",
  hoodie: "#fff59d",
  hoodieDark: "#d8cc6a",
  pants: "#795548",
  pantsDark: "#5d4037",
  special: {"type": "proj", "fx": "plane"},
  // Kopf: x/y = Kopfmitte, Blick nach rechts. Gibt die Augenposition zurück (für die Streber-Brille), sonst nichts.
  kopf(c, ch, x, y, face, tick, open, { circ, ell, poly, line, eyes, mouth, heart, OUT }) {
    let E = null;
    poly(c, [x - 6, y - 6, x - 9, y - 18, x - 1, y - 9], ch.fur); poly(c, [x + 1, y - 8, x + 2, y - 18, x + 6, y - 7], ch.fur);
    circ(c, x, y, 9.5, ch.fur);
    ell(c, x + 8, y + 3, 8, 4.2, ch.fur); ell(c, x + 8, y + 5.5, 6, 2, ch.light, 0, false);
    poly(c, [x - 8, y + 3, x - 3, y + 9, x + 1, y + 5], ch.light, false);
    circ(c, x + 15.5, y + 1.5, 2, '#111', false);
    E = [x + 3, y - 3]; eyes(c, E[0], E[1], face); mouth(c, x + 10, y + 6, face);
    return E;
  },
};
