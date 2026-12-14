// Steckbrief Tier: Bär (Kind) – siehe kampf/REZEPTE.md
// Farben (fur/furDark/light = Fell, hoodie/pants/shirt … = Kleidung), outfit, shoes, tail, special (Spezialangriff), scale (Lehrer 1.5)
export default {
  id: 'baer',
  name: {"de": "Bär", "en": "Bear", "fr": "Ours", "it": "Orso", "ru": "Медведь"},
  spezialName: {"de": "Bärentatze", "en": "Bear Paw", "fr": "Patte d'ours", "it": "Zampata d'orso", "ru": "Медвежья лапа"},
  fur: "#8d5a2b",
  furDark: "#6b4220",
  light: "#e3b98a",
  hoodie: "#ff8f00",
  hoodieDark: "#c56000",
  pants: "#3f6fb5",
  pantsDark: "#2c4f86",
  shoe: "#ffffff",
  sole: "#e53935",
  special: {"type": "dash"},
  // Kopf: x/y = Kopfmitte, Blick nach rechts. Gibt die Augenposition zurück (für die Streber-Brille), sonst nichts.
  kopf(c, ch, x, y, face, tick, open, { circ, ell, poly, line, eyes, mouth, heart, OUT }) {
    let E = null;
    circ(c, x - 6, y - 9, 4.2, ch.fur); circ(c, x - 6, y - 9, 2, ch.light, false);
    circ(c, x + 4, y - 10, 4.2, ch.fur); circ(c, x + 4, y - 10, 2, ch.light, false);
    circ(c, x, y, 11, ch.fur);
    ell(c, x + 6, y + 3, 5.5, 4, ch.light);
    circ(c, x + 10.5, y + 1, 2, '#111', false);
    eyes(c, x + 3, y - 3, face); mouth(c, x + 7, y + 5.5, face);
    return E;
  },
};
