// Kleiderschrank: jedes Oberteil zeichnet den Oberkörper. g = Körperpunkte (Schulter sx/sy, Hüfte hipY, tp(k) = Punkt auf dem
// Oberkörper 0 = Hüfte … 1 = Schulter, ax/ay–bx/by = Brustlinie, lean = Vorbeugen). Farben kommen aus ch (Tier oder zufällige Kleidung).
// aermel: 'kurz' (Unterarm zeigt Fell), 'dick' (Judo); rock: schmalere Beine.
export default {
  hoodie: { risse: { unten: '#f5f5f5' }, risseExtra(c, ch, g, st, { poly }) { if (st < 2) return; const [px, py] = g.tp(0.28); poly(c, [px - 3.5, py + 2, px + 5.5, py + 2, px + 4, py + 6], ch.hoodieDark); },   // Bauchtasche hängt
  fuer: 'Kind',
  oberteilComic(c, ch, g, { part, ellP, capsule, shadeCol }) {   // Comic-HD: Kapuze, Bauchtasche, Bund, Kordeln
    const { sx, sy, hipY } = g;
    part(c, [ellP(sx - 4, sy + 1, 6.5, 4.6, -0.5)], ch.hoodieDark);                         // Kapuze im Nacken
    part(c, [capsule(0, hipY - 1, sx, sy + 2, 7.4, 7.9)], ch.hoodie, { full: true });
    const [px, py] = g.tp(0.28), pk = new Path2D(); pk.roundRect(px - 3.5, py - 3, 9, 5, 2);   // Bauchtasche
    part(c, [pk], shadeCol(ch.hoodie, -0.08), { shine: false, ow: 1, ol: shadeCol(ch.hoodie, -0.35) });
    const [wbx, wby] = g.tp(0.02); part(c, [capsule(wbx - 7, wby, wbx + 7, wby, 1.6, 1.6)], ch.hoodieDark, { shine: false });   // Bund
    c.strokeStyle = '#fff'; c.lineWidth = 0.9; c.lineCap = 'round';
    c.beginPath(); c.moveTo(sx + 1.5, sy + 3); c.lineTo(sx + 1.2, sy + 8); c.moveTo(sx + 4.5, sy + 3); c.lineTo(sx + 4.8, sy + 7.5); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(sx + 1.2, sy + 8.4, 0.9, 0, 7); c.arc(sx + 4.8, sy + 7.9, 0.9, 0, 7); c.fill();
  },
  oberteil(c, ch, g, { line }) {
    line(c, 0, g.hipY - 2, g.sx, g.sy + 2, 14, ch.hoodie);
    const [px, py] = g.tp(0.3); c.fillStyle = ch.hoodieDark; c.fillRect(px - 4, py - 3, 9, 4);   // Bauchtasche
    c.fillStyle = '#ffffff'; c.fillRect(g.sx + 1, g.sy + 3, 1, 4); c.fillRect(g.sx + 4, g.sy + 3, 1, 4);   // Kordeln
  } },
  tshirt: { risse: { unten: '#f5f5f5' },
  fuer: 'Kind', aermel: 'kurz', oberteil(c, ch, g, { line, star }) {
    line(c, 0, g.hipY - 2, g.sx, g.sy + 2, 14, ch.hoodie);
    const [px, py] = g.tp(0.6); star(c, px + 2, py, 3.2, ch.hoodieDark);   // Stern-Aufdruck
  } },
  pulli: { risse: { unten: '#f5f5f5' },
  fuer: 'Kind', oberteil(c, ch, g, { line }) {
    line(c, 0, g.hipY - 2, g.sx, g.sy + 2, 14, ch.hoodie);
    for (const k of [0.35, 0.6]) { const [vx, vy] = g.tp(k); c.fillStyle = ch.hoodieDark; c.fillRect(vx - 6, vy - 1, 12, 2.2); }   // Streifen
    line(c, g.sx - 3, g.sy + 1, g.sx + 4, g.sy + 1, 2.4, ch.hoodieDark);   // Kragen
  } },
  nerd: { risse: { unten: '#fafafa' },
  fuer: 'Streber', aermel: 'kurz', oberteil(c, ch, g, { line, poly, OUT }) {
    const { sx, sy, hipY } = g;
    line(c, 0, hipY - 2, sx, sy + 2, 14, ch.hoodie);                        // Hemd
    const [mx, my] = g.tp(0.6); line(c, 0, hipY - 1, mx, my, 14.5, ch.pants);    // Hochwasserhose bis zur Brust
    c.lineWidth = 1.5; c.strokeStyle = OUT; c.beginPath(); c.moveTo(mx - 7, my); c.lineTo(mx + 7, my); c.stroke();
    const [qx, qy] = g.tp(0.78); c.fillStyle = '#ffffff'; c.fillRect(qx + 1, qy - 2, 4, 4);   // Kugelschreiber-Etui
    c.fillStyle = '#1e88e5'; c.fillRect(qx + 1.5, qy - 4, 1, 3); c.fillStyle = '#e53935'; c.fillRect(qx + 3.5, qy - 4, 1, 3);
    c.fillStyle = '#ffffff'; poly(c, [sx - 3, sy + 2, sx, sy + 5, sx + 3, sy + 2], '#ffffff');   // Kragen
  } },
  suit: { risse: { unten: 'shirt' }, risseExtra(c, ch, g, st, { line, circ }) {   // Knopf weg, ab Stufe 3 Krawatte halb ab und schief
    if (st >= 2) { const [bx, by] = g.tp(0.3); circ(c, bx + 2.5, by, 1.3, ch.hoodie); }
    if (st >= 3) line(c, g.sx + 1, g.sy + 6, g.sx + 6, g.sy + 10, 1.8, ch.tie); },
  fuer: 'Lehrer',
  oberteilComic(c, ch, g, { part, polyP, capsule, shadeCol, sin }) {   // Comic-HD: Revers, Krawatte mit Knoten, Knöpfe
    const { sx, sy, hipY } = g;
    part(c, [capsule(0, hipY - 1, sx, sy + 2, 7.8, 8.2)], ch.hoodie, { full: true });
    part(c, [polyP([sx - 2.6, sy - 0.5, sx + 4.8, sy - 0.5, sx + 1.2, sy + 10])], ch.shirt, { shine: false });   // Hemd
    const dl = shadeCol(ch.hoodie, -0.28);
    part(c, [polyP([sx - 3, sy, sx - 0.5, sy + 1, sx + 1.2, sy + 10.5, sx - 2, sy + 6])], dl, { shine: false });   // Revers
    part(c, [polyP([sx + 5.2, sy, sx + 3, sy + 1, sx + 1.2, sy + 10.5, sx + 4.8, sy + 6])], dl, { shine: false });
    const tx = sx + 1.1, ty = sy + 1.3, ex2 = sx + 1.1 + sin(g.lean) * 2;   // Krawatte mit Knoten
    part(c, [polyP([tx - 1.3, ty, tx + 1.3, ty, tx + 0.8, ty + 2, tx - 0.8, ty + 2])], ch.tie);
    part(c, [polyP([tx - 0.8, ty + 2, tx + 0.8, ty + 2, ex2 + 1.6, sy + 11, ex2, sy + 13, ex2 - 1.6, sy + 11])], ch.tie);
    for (const k of [0.3, 0.5]) { const [bx2, by2] = g.tp(k); c.fillStyle = '#2b1b14'; c.beginPath(); c.arc(bx2 + 2.5, by2, 0.9, 0, 7); c.fill(); }
  },
  oberteil(c, ch, g, { line, poly, sin }) {
    const { sx, sy, hipY } = g;
    line(c, 0, hipY - 2, sx, sy + 2, 15, ch.hoodie);
    poly(c, [sx - 2, sy + 1, sx + 4, sy + 1, sx + 1, sy + 9], ch.shirt);
    line(c, sx + 1, sy + 3, sx + 1 + sin(g.lean) * 2, sy + 12, 1.6, ch.tie);
  } },
  vest: { risse: { unten: 'shirt' },
  fuer: 'Lehrer', oberteil(c, ch, g, { line, sin }) {
    const { sx, sy, hipY } = g;
    line(c, 0, hipY - 2, sx, sy + 2, 14, ch.shirt);
    line(c, g.ax, g.ay, g.bx, g.by, 12, ch.hoodie);
    for (let k = 0.25; k < 0.85; k += 0.2) { const [vx, vy] = g.tp(k); c.fillStyle = ch.hoodieDark; c.fillRect(vx - 5, vy, 10, 1); }
    line(c, sx + 1, sy + 3, sx + 1 + sin(g.lean) * 2, sy + 11, 1.6, ch.tie);
  } },
  skirt: { risse: { unten: '#fff3e0' }, risseExtra(c, ch, g, st, { poly }) { if (st < 2) return; const y = g.hipY + 13; for (const x of st >= 3 ? [-12+3, -2, 12-5] : [-2, 12-6]) poly(c, [x - 2.2, y + 0.5, x + 2.2, y + 0.5, x, y - 4], ch.pants); },   // Zacken im Saum
  fuer: 'Lehrerin', rock: true, oberteil(c, ch, g, { line, poly }) {
    const { sx, sy, hipY } = g;
    line(c, 0, hipY - 2, sx, sy + 2, 15, ch.hoodie);
    line(c, g.ax + 1, g.ay, g.bx + 1, g.by, 4, ch.shirt);
    for (let i = 0; i < 4; i++) { c.fillStyle = '#ffffff'; c.fillRect(sx - 3 + i * 2, sy + 3 + (i % 2), 1.4, 1.4); }   // Perlenkette
    poly(c, [-8, hipY - 3, 8, hipY - 3, 12, hipY + 13, -12, hipY + 13], ch.skirt);
  } },
  dress: { risse: { unten: '#fff3e0' }, risseExtra(c, ch, g, st, { poly }) { if (st < 2) return; const y = g.hipY + 18; for (const x of st >= 3 ? [-13+3, -2, 13-5] : [-2, 13-6]) poly(c, [x - 2.2, y + 0.5, x + 2.2, y + 0.5, x, y - 4], ch.pants); },   // Zacken im Saum
  fuer: 'Lehrerin', rock: true, oberteil(c, ch, g, { line, poly }) {
    const { sx, sy, hipY } = g;
    line(c, 0, hipY - 2, sx, sy + 2, 14, ch.hoodie);
    poly(c, [-8, hipY - 3, 8, hipY - 3, 13, hipY + 18, -13, hipY + 18], ch.skirt);
    line(c, sx - 4, sy + 1, sx + 5, sy + 1, 3.5, ch.scarf); line(c, sx + 4, sy + 1, sx + 6, sy + 9, 3, ch.scarf);
  } },
  gi: { risse: { unten: 'fur' },
  fuer: 'Judoka', aermel: 'dick', oberteil(c, ch, g, { line }) {
    const { sx, sy, hipY, ax, ay } = g;
    line(c, 0, hipY - 2, sx, sy + 2, 16, ch.hoodie);
    c.strokeStyle = '#9e9e9e'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(sx - 4, sy + 2); c.lineTo(ax + 3, ay - 3); c.moveTo(sx + 5, sy + 2); c.lineTo(ax - 2, ay - 5); c.stroke();
    const [gx, gy] = g.tp(0.12); line(c, gx - 7, gy, gx + 7, gy, 2.6, '#212121');   // schwarzer Gürtel
    line(c, gx + 2, gy, gx + 5, gy + 6, 1.8, '#212121'); line(c, gx + 2, gy, gx - 1, gy + 6, 1.8, '#212121');
  } },
};
