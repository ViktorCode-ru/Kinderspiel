// Steckbrief Tier: Gargol (Kind) – siehe kampf/REZEPTE.md
// Farben (fur/furDark/light = Fell, hoodie/pants/shirt … = Kleidung), outfit, shoes, tail, special (Spezialangriff), scale (Lehrer 1.5)
export default {
  id: 'gargol',
  name: {"de": "Gargol", "en": "Gargoyle", "fr": "Gargouille", "it": "Gargoyle", "ru": "Гаргулья"},
  spezialName: {"de": "Flügelsturm", "en": "Wing Storm", "fr": "Tempête d'ailes", "it": "Tempesta d'ali", "ru": "Буря крыльев"},
  fur: "#8e9aab",
  furDark: "#66717f",
  light: "#b8c2cf",
  hoodie: "#00897b",
  hoodieDark: "#00695c",
  pants: "#4e5b63",
  pantsDark: "#37434a",
  shoe: "#212121",
  sole: "#fdd835",
  special: {"type": "proj", "fx": "gust"},
  // Kopf: x/y = Kopfmitte, Blick nach rechts. Gibt die Augenposition zurück (für die Streber-Brille), sonst nichts.
  kopf(c, ch, x, y, face, tick, open, { circ, ell, poly, line, eyes, mouth, heart, OUT }) {
    let E = null;
    poly(c, [x - 3, y - 8, x - 8, y - 18, x + 1, y - 10], '#5d6672');
    poly(c, [x + 3, y - 9, x + 3, y - 19, x + 7, y - 8], '#5d6672');
    poly(c, [x - 8, y - 3, x - 17, y - 10, x - 7, y - 7], ch.fur);
    circ(c, x, y, 10, ch.fur);
    c.strokeStyle = ch.furDark; c.lineWidth = 1; c.beginPath(); c.moveTo(x - 6, y + 4); c.lineTo(x - 3, y + 1); c.lineTo(x - 4, y - 2); c.stroke();
    ell(c, x + 7, y + 3, 5.5, 4, ch.light);
    poly(c, [x + 6, y + 6, x + 7, y + 9, x + 8, y + 6], '#fff', false);
    c.fillStyle = OUT; c.fillRect(x, y - 6, 8, 1.6);
    if (face === 'normal' || face === 'tense' || face === 'happy') { circ(c, x + 4, y - 2, 2.4, '#ffeb3b', false); circ(c, x + 4.5, y - 2, 1, '#ff6f00', false); }
    else eyes(c, x + 4, y - 2, face);
    mouth(c, x + 9, y + 4, face === 'normal' ? 'none' : face);
    return E;
  },
  // hinter der Figur (vor Arm und Beinen gezeichnet)
  hinten(c, ch, { sx, sy, hipY, tick }, { circ, ell, poly, line, OUT }) {
    const fl = Math.sin(tick * 0.18) * 3;
    poly(c, [sx - 2, sy + 2, sx - 20, sy - 14 - fl, sx - 15, sy - 5, sx - 23, sy + 1 - fl * 0.5, sx - 13, sy + 4, sx - 18, sy + 11, sx - 5, sy + 9], ch.furDark);
    c.strokeStyle = OUT; c.lineWidth = 1; c.beginPath(); c.moveTo(sx - 2, sy + 2); c.lineTo(sx - 15, sy - 5); c.moveTo(sx - 2, sy + 2); c.lineTo(sx - 13, sy + 4); c.stroke();
  },
};
