// Steckbrief Tier: Drache (Kind) – siehe kampf/REZEPTE.md
// Farben (fur/furDark/light = Fell, hoodie/pants/shirt … = Kleidung), outfit, shoes, tail, special (Spezialangriff), scale (Lehrer 1.5)
export default {
  id: 'drache',
  name: {"de": "Drache", "en": "Dragon", "fr": "Dragon", "it": "Drago", "ru": "Дракон"},
  spezialName: {"de": "Feuerball", "en": "Fireball", "fr": "Boule de feu", "it": "Palla di fuoco", "ru": "Огненный шар"},
  fur: "#d32f2f",
  furDark: "#9a1b1b",
  light: "#ffd54f",
  hoodie: "#fdd835",
  hoodieDark: "#c7a500",
  pants: "#263238",
  pantsDark: "#141b1f",
  shoe: "#e53935",
  sole: "#ffffff",
  special: {"type": "proj", "fx": "fire"},
  kopfZaubern: true,
  // Kopf: x/y = Kopfmitte, Blick nach rechts. Gibt die Augenposition zurück (für die Streber-Brille), sonst nichts.
  kopf(c, ch, x, y, face, tick, open, { circ, ell, poly, line, eyes, mouth, heart, OUT }) {
    let E = null;
    for (let i = 0; i < 4; i++) poly(c, [x - 6, y - 8 + i * 5, x - 16 - (i % 2) * 3, y - 6 + i * 5, x - 7, y - 4 + i * 5], '#26a69a');
    c.lineWidth = 4; c.strokeStyle = OUT; c.beginPath(); c.moveTo(x - 1, y - 8); c.quadraticCurveTo(x - 6, y - 18, x - 14, y - 17); c.stroke();
    c.lineWidth = 2.4; c.strokeStyle = '#ffca28'; c.stroke();
    circ(c, x, y, 10, ch.fur);
    c.fillStyle = OUT; c.beginPath(); c.roundRect(x + 1, y - 3, 15, 10, 3); c.fill();
    c.fillStyle = ch.fur; c.beginPath(); c.roundRect(x + 2, y - 2, 13, 8, 3); c.fill();
    c.fillStyle = '#fff'; for (let i = 0; i < 4; i++) c.fillRect(x + 5 + i * 3, y + 4, 2, 2);
    c.fillStyle = OUT; c.fillRect(x + 13, y - 1, 1.5, 1.5);
    c.strokeStyle = '#ffca28'; c.lineWidth = 1; c.beginPath(); c.moveTo(x + 14, y + 1); c.quadraticCurveTo(x + 20, y + 2, x + 21, y + 8 + Math.sin(tick * 0.2)); c.stroke();
    if (face === 'normal' || face === 'tense' || face === 'happy') { circ(c, x + 2, y - 4, 3, '#fff'); circ(c, x + 3, y - 4, 1.5, '#111', false); }
    else eyes(c, x + 2, y - 4, face);
    if (face === 'kiss') heart(c, x + 18, y + 2, 3.2, '#ec407a');
    if (face === 'stop' || face === 'hurt') { c.fillStyle = '#3e0000'; c.fillRect(x + 6, y + 3, 6, 2); }
    return E;
  },
  // hinter der Figur (vor Arm und Beinen gezeichnet)
  hinten(c, ch, { sx, sy, hipY, tick }, { circ, ell, poly, line, OUT }) {
    c.lineWidth = 7; c.strokeStyle = OUT; c.beginPath(); c.moveTo(-3, hipY - 2); c.quadraticCurveTo(-18, hipY - 12, -26, hipY + 4 + Math.sin(tick * 0.1) * 2); c.stroke();
    c.lineWidth = 5; c.strokeStyle = ch.fur; c.stroke();
    for (let i = 0; i < 3; i++) poly(c, [-10 - i * 6, hipY - 8 + i * 2, -13 - i * 6, hipY - 14 + i * 3, -16 - i * 6, hipY - 6 + i * 3], '#26a69a');
  },
};
