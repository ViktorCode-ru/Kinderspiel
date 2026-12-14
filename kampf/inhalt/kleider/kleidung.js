// Kleiderschrank: jedes Oberteil zeichnet den Oberkörper. g = Körperpunkte (Schulter sx/sy, Hüfte hipY, tp(k) = Punkt auf dem
// Oberkörper 0 = Hüfte … 1 = Schulter, ax/ay–bx/by = Brustlinie, lean = Vorbeugen). Farben kommen aus ch (Tier oder zufällige Kleidung).
// aermel: 'kurz' (Unterarm zeigt Fell), 'dick' (Judo); rock: schmalere Beine.
export default {
  hoodie: { fuer: 'Kind', oberteil(c, ch, g, { line }) {
    line(c, 0, g.hipY - 2, g.sx, g.sy + 2, 14, ch.hoodie);
    const [px, py] = g.tp(0.3); c.fillStyle = ch.hoodieDark; c.fillRect(px - 4, py - 3, 9, 4);   // Bauchtasche
    c.fillStyle = '#ffffff'; c.fillRect(g.sx + 1, g.sy + 3, 1, 4); c.fillRect(g.sx + 4, g.sy + 3, 1, 4);   // Kordeln
  } },
  tshirt: { fuer: 'Kind', aermel: 'kurz', oberteil(c, ch, g, { line, star }) {
    line(c, 0, g.hipY - 2, g.sx, g.sy + 2, 14, ch.hoodie);
    const [px, py] = g.tp(0.6); star(c, px + 2, py, 3.2, ch.hoodieDark);   // Stern-Aufdruck
  } },
  pulli: { fuer: 'Kind', oberteil(c, ch, g, { line }) {
    line(c, 0, g.hipY - 2, g.sx, g.sy + 2, 14, ch.hoodie);
    for (const k of [0.35, 0.6]) { const [vx, vy] = g.tp(k); c.fillStyle = ch.hoodieDark; c.fillRect(vx - 6, vy - 1, 12, 2.2); }   // Streifen
    line(c, g.sx - 3, g.sy + 1, g.sx + 4, g.sy + 1, 2.4, ch.hoodieDark);   // Kragen
  } },
  nerd: { fuer: 'Streber', aermel: 'kurz', oberteil(c, ch, g, { line, poly, OUT }) {
    const { sx, sy, hipY } = g;
    line(c, 0, hipY - 2, sx, sy + 2, 14, ch.hoodie);                        // Hemd
    const [mx, my] = g.tp(0.6); line(c, 0, hipY - 1, mx, my, 14.5, ch.pants);    // Hochwasserhose bis zur Brust
    c.lineWidth = 1.5; c.strokeStyle = OUT; c.beginPath(); c.moveTo(mx - 7, my); c.lineTo(mx + 7, my); c.stroke();
    const [qx, qy] = g.tp(0.78); c.fillStyle = '#ffffff'; c.fillRect(qx + 1, qy - 2, 4, 4);   // Kugelschreiber-Etui
    c.fillStyle = '#1e88e5'; c.fillRect(qx + 1.5, qy - 4, 1, 3); c.fillStyle = '#e53935'; c.fillRect(qx + 3.5, qy - 4, 1, 3);
    c.fillStyle = '#ffffff'; poly(c, [sx - 3, sy + 2, sx, sy + 5, sx + 3, sy + 2], '#ffffff');   // Kragen
  } },
  suit: { fuer: 'Lehrer', oberteil(c, ch, g, { line, poly, sin }) {
    const { sx, sy, hipY } = g;
    line(c, 0, hipY - 2, sx, sy + 2, 15, ch.hoodie);
    poly(c, [sx - 2, sy + 1, sx + 4, sy + 1, sx + 1, sy + 9], ch.shirt);
    line(c, sx + 1, sy + 3, sx + 1 + sin(g.lean) * 2, sy + 12, 1.6, ch.tie);
  } },
  vest: { fuer: 'Lehrer', oberteil(c, ch, g, { line, sin }) {
    const { sx, sy, hipY } = g;
    line(c, 0, hipY - 2, sx, sy + 2, 14, ch.shirt);
    line(c, g.ax, g.ay, g.bx, g.by, 12, ch.hoodie);
    for (let k = 0.25; k < 0.85; k += 0.2) { const [vx, vy] = g.tp(k); c.fillStyle = ch.hoodieDark; c.fillRect(vx - 5, vy, 10, 1); }
    line(c, sx + 1, sy + 3, sx + 1 + sin(g.lean) * 2, sy + 11, 1.6, ch.tie);
  } },
  skirt: { fuer: 'Lehrerin', rock: true, oberteil(c, ch, g, { line, poly }) {
    const { sx, sy, hipY } = g;
    line(c, 0, hipY - 2, sx, sy + 2, 15, ch.hoodie);
    line(c, g.ax + 1, g.ay, g.bx + 1, g.by, 4, ch.shirt);
    for (let i = 0; i < 4; i++) { c.fillStyle = '#ffffff'; c.fillRect(sx - 3 + i * 2, sy + 3 + (i % 2), 1.4, 1.4); }   // Perlenkette
    poly(c, [-8, hipY - 3, 8, hipY - 3, 12, hipY + 13, -12, hipY + 13], ch.skirt);
  } },
  dress: { fuer: 'Lehrerin', rock: true, oberteil(c, ch, g, { line, poly }) {
    const { sx, sy, hipY } = g;
    line(c, 0, hipY - 2, sx, sy + 2, 14, ch.hoodie);
    poly(c, [-8, hipY - 3, 8, hipY - 3, 13, hipY + 18, -13, hipY + 18], ch.skirt);
    line(c, sx - 4, sy + 1, sx + 5, sy + 1, 3.5, ch.scarf); line(c, sx + 4, sy + 1, sx + 6, sy + 9, 3, ch.scarf);
  } },
  gi: { fuer: 'Judoka', aermel: 'dick', oberteil(c, ch, g, { line }) {
    const { sx, sy, hipY, ax, ay } = g;
    line(c, 0, hipY - 2, sx, sy + 2, 16, ch.hoodie);
    c.strokeStyle = '#9e9e9e'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(sx - 4, sy + 2); c.lineTo(ax + 3, ay - 3); c.moveTo(sx + 5, sy + 2); c.lineTo(ax - 2, ay - 5); c.stroke();
    const [gx, gy] = g.tp(0.12); line(c, gx - 7, gy, gx + 7, gy, 2.6, '#212121');   // schwarzer Gürtel
    line(c, gx + 2, gy, gx + 5, gy + 6, 1.8, '#212121'); line(c, gx + 2, gy, gx - 1, gy + 6, 1.8, '#212121');
  } },
};
