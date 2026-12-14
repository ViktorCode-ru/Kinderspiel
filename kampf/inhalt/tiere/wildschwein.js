// Steckbrief Tier: Herr Borste (Lehrer) – siehe kampf/REZEPTE.md
// Farben (fur/furDark/light = Fell, hoodie/pants/shirt … = Kleidung), outfit, shoes, tail, special (Spezialangriff), scale (Lehrer 1.5)
export default {
  id: 'wildschwein',
  name: {"de": "Herr Borste", "en": "Mr. Bristle", "fr": "M. Poil", "it": "Prof. Setola", "ru": "Г-н Щетинин"},
  spezialName: {"de": "Schlammwurf", "en": "Mud Throw", "fr": "Lancer de boue", "it": "Lancio di fango", "ru": "Бросок грязи"},
  kind: "teacher",
  scale: 1.5,
  outfit: "vest",
  shoes: "leather",
  tail: "curl",
  fur: "#5d4037",
  furDark: "#3e2723",
  light: "#a1887f",
  hoodie: "#2e7d32",
  hoodieDark: "#1b5e20",
  shirt: "#e3f2fd",
  tie: "#1565c0",
  pants: "#424242",
  pantsDark: "#212121",
  special: {"type": "proj", "fx": "mud"},
  // Kopf: x/y = Kopfmitte, Blick nach rechts. Gibt die Augenposition zurück (für die Streber-Brille), sonst nichts.
  kopf(c, ch, x, y, face, tick, open, { circ, ell, poly, line, eyes, mouth, heart, OUT }) {
    let E = null;
    for (let i = 0; i < 5; i++) poly(c, [x - 8 + i * 3, y - 7, x - 9 + i * 3, y - 13 - (i % 2) * 2, x - 5 + i * 3, y - 8], ch.furDark);
    poly(c, [x - 6, y - 5, x - 10, y - 12, x - 2, y - 8], ch.fur);
    ell(c, x + 1, y, 10, 9, ch.fur);
    ell(c, x + 10, y + 3, 6, 5, ch.light); c.fillStyle = '#3e2723'; c.fillRect(x + 13, y + 1, 1.5, 2); c.fillRect(x + 13, y + 4, 1.5, 2);
    poly(c, [x + 6, y + 6, x + 9, y + 1, x + 9, y + 7], '#fffde7');
    E = [x + 2, y - 3]; eyes(c, E[0], E[1], face); mouth(c, x + 9, y + 8, face);
    return E;
  },
};
