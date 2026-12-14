// Steckbrief Tier: Ziegenbock (Kind) – siehe kampf/REZEPTE.md
// Farben (fur/furDark/light = Fell, hoodie/pants/shirt … = Kleidung), outfit, shoes, tail, special (Spezialangriff), scale (Lehrer 1.5)
export default {
  id: 'bock',
  name: {"de": "Ziegenbock", "en": "Billy Goat", "fr": "Bouc", "it": "Caprone", "ru": "Козлик"},
  spezialName: {"de": "Hörnerstoß", "en": "Horn Charge", "fr": "Coup de cornes", "it": "Cornata", "ru": "Удар рогами"},
  fur: "#f2efe6",
  furDark: "#cdc6b2",
  light: "#ffffff",
  hoodie: "#7cb342",
  hoodieDark: "#558b2f",
  pants: "#6d4c41",
  pantsDark: "#4e342e",
  shoe: "#1e88e5",
  sole: "#ffffff",
  special: {"type": "dash"},
  kopfvoran: true,
  // Kopf: x/y = Kopfmitte, Blick nach rechts. Gibt die Augenposition zurück (für die Streber-Brille), sonst nichts.
  kopf(c, ch, x, y, face, tick, open, { circ, ell, poly, line, eyes, mouth, heart, OUT }) {
    let E = null;
    c.lineWidth = 4.5; c.strokeStyle = OUT; c.beginPath(); c.moveTo(x - 1, y - 7); c.quadraticCurveTo(x - 6, y - 18, x - 14, y - 9); c.stroke();
    c.lineWidth = 3; c.strokeStyle = '#c8a165'; c.stroke();
    ell(c, x - 7, y - 1, 5.5, 2.2, ch.furDark, -0.3);
    circ(c, x, y, 9, ch.fur);
    ell(c, x + 7, y + 3, 7, 4.8, ch.fur);
    circ(c, x + 13, y + 2, 1.8, '#f48fb1', false);
    poly(c, [x + 3, y + 7, x + 7, y + 16, x + 10, y + 7], '#d7d2c3');
    if (face === 'normal' || face === 'tense' || face === 'happy') { circ(c, x + 2, y - 2, 2.4, '#fdd835'); c.fillStyle = '#111'; c.fillRect(x + 0.6, y - 2.6, 3, 1.2); }
    else eyes(c, x + 2, y - 2, face);
    mouth(c, x + 9, y + 6, face);
    return E;
  },
  // hinter der Figur (vor Arm und Beinen gezeichnet)
  hinten(c, ch, { sx, sy, hipY, tick }, { circ, ell, poly, line, OUT }) {
    poly(c, [-5, hipY - 4, -11, hipY - 12, -8, hipY - 2], ch.fur);
  
  },
};
