// Schuhe (am Fuß gezeichnet, Spitze nach rechts). socke: weiße Socke am Unterschenkel (Streber-Sandalen).
export default {
  sneaker: { zeichne(c, ch) { c.fillStyle = ch.shoe; c.fillRect(-3, -2.5, 9, 4); c.fillStyle = ch.sole; c.fillRect(-3, 0.5, 9, 1.5); } },
  sandal: { socke: true, zeichne(c) { c.fillStyle = '#ffffff'; c.fillRect(-3, -2.5, 9, 4); c.fillStyle = '#8d6e63'; c.fillRect(-3, 0.5, 9, 1.5); c.fillRect(-1, -2.5, 1.5, 3); c.fillRect(3, -2.5, 1.5, 3); } },
  leather: { zeichne(c) { c.fillStyle = '#3e2723'; c.fillRect(-3, -2.5, 9, 4); c.fillStyle = '#6d4c41'; c.fillRect(0, -2, 3, 1); } },
  flat: { zeichne(c) { c.fillStyle = '#4e342e'; c.fillRect(-3, -1.5, 9, 3); } },
  bare: { zeichne(c, ch) { c.fillStyle = '#3e2723'; c.fillRect(-3, -2.5, 9, 4); c.fillStyle = ch.fur; c.fillRect(-3, -2.5, 9, 2); } },
};
