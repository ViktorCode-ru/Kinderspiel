// Rennbahn am Sportplatz (Phase 8c, Flitzer): rote Laufbahn mit Linien, Startblöcke, Hürden, Ziellinie, Tribüne mit Zuschauern.
export function baue(W) {
  const { THREE, box, zyl, ebene, textur, bildMat, schild, teil, vorn, zw } = W;
  const bahn = textur(256, 256, (g, w, h) => { g.fillStyle = '#c8553d'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.08)'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }, [30, 4]);
  ebene(90, 8.4, null, 0, 0, -1.4, { mat: bildMat(bahn, { umriss: false }) });
  const weiss = W.toon('#ffffff', { umriss: false });
  for (const z of [2.8, 1.4, -0.7, -2.1, -3.5, -4.9, -5.6]) ebene(90, 0.06, null, 0, 0.004, z, { mat: weiss });
  ebene(0.35, 8.4, null, 3.6, 0.005, -1.4, { mat: weiss });   // Ziellinie
  { const z = textur(64, 64, (g, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#111' : '#fff'; g.fillRect(i * 16, j * 16, 16, 16); } }, [1, 12]);
    ebene(0.35, 8.4, null, 3.95, 0.006, -1.4, { mat: bildMat(z, { umriss: false }) }); }
  // Rasen innen und Sprunggrube
  const gras = textur(128, 128, (g, w, h) => { g.fillStyle = '#66bb6a'; g.fillRect(0, 0, w, h); g.fillStyle = '#5aad5e'; for (let i = 0; i < w; i += 16) g.fillRect(i, 0, 8, h); }, [20, 6]);
  ebene(90, 30, null, 0, -0.005, -20.6, { mat: bildMat(gras, { umriss: false }) }); ebene(90, 20, '#8bc34a', 0, -0.01, 12.8);
  ebene(4, 2, '#e8d49a', -9, 0.003, -8);
  // Hürden auf den Nachbarbahnen, Startblöcke
  for (const [x, z] of [[-6.5, -2.8], [-2.5, -4.2], [1.5, -2.8], [5.5, -4.2], [9.5, -2.8], [-10.5, -4.2]]) { const g = teil(x, 0, z); for (const sx of [-0.5, 0.5]) box(0.05, 0.75, 0.05, '#eeeeee', sx, 0, 0, { in: g }); box(1.1, 0.12, 0.04, '#e53935', 0, 0.7, 0, { in: g }); box(1.1, 0.06, 0.04, '#ffffff', 0, 0.62, 0, { in: g }); }
  for (const z of [-2.8, -4.2]) { const g = teil(-12.5, 0, z); box(0.2, 0.15, 0.25, '#455a64', 0, 0, -0.1, { in: g, rz: 0.5 }); box(0.2, 0.15, 0.25, '#455a64', 0.35, 0, 0.1, { in: g, rz: 0.5 }); }
  // Tribüne mit Dach und Fahnen
  const stufen = 4, zT = -7.2;
  for (let i = 0; i < stufen; i++) { box(22, 0.45, 0.9, i % 2 ? '#90a4ae' : '#b0bec5', 0, i * 0.45, zT - i * 0.9); box(22, 0.08, 0.35, '#1e88e5', 0, i * 0.45 + 0.45, zT - i * 0.9 + 0.1); }
  for (const x of [-11, 11]) box(0.2, 4.2, 0.2, '#607d8b', x, 0, zT - 3.2); box(23, 0.2, 3.8, '#eceff1', 0, 4.2, zT - 1.6);
  const sch = schild(W.schulname, 6, 1.1, { grund: '#fdd835', rand: '#f9a825', schrift: '#1a237e' }); sch.position.set(0, 3.7, zT + 0.25); W.gruppe.add(sch);
  for (const [x, f] of [[-14, '#e53935'], [-16.5, '#fdd835'], [14, '#1e88e5'], [16.5, '#43a047']]) { zyl(0.04, 0.04, 4, '#cfd8dc', x, 0, -6, { seg: 6 }); box(0.9, 0.55, 0.02, f, x + 0.45, 3.3, -6); }
  for (const [x, z, s] of [[-24, -14, 1.6], [-19, -16, 1.4], [20, -15, 1.7], [26, -13, 1.5], [-30, -22, 2.2], [32, -24, 2.2]]) W.baum(x, z, s);
  // Bahnnummern, Hütchen, Trinkflaschen, Gras am Bahnrand, Anzeigetafel, Rechen an der Sprunggrube
  [2.1, 0.35, -1.4, -2.8, -4.2].forEach((z, i) => W.bodenBild(0.6, 0.6, -14.5, z, (g, w, h) => { g.fillStyle = '#ffffff'; g.font = 'bold 96px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(i + 1, w / 2, h / 2); }, 128));
  for (const [x, z] of [[-8.5, -5.3], [-7.2, -5.3], [7.8, -5.3], [9.1, -5.3], [12, 2.95]]) zyl(0.02, 0.13, 0.32, '#ff6f00', x, 0, z, { seg: 10 });
  for (const [x, f] of [[-10.2, '#29b6f6'], [-9.9, '#ef5350'], [10.4, '#66bb6a']]) zyl(0.04, 0.04, 0.22, f, x, 0, -5.55, { seg: 8 });
  W.gras([...W.randStellen(50, -24, 24, -5.75, 0.08), ...W.randStellen(40, -24, 24, 2.95, 0.06)], { hoch: 0.2 });
  W.wandBild(3.6, 1.3, 0, 5.0, zT - 3.3, (g, w, h) => { g.fillStyle = '#1b1b1b'; g.fillRect(0, 0, w, h); g.fillStyle = '#76ff03'; g.font = 'bold 64px monospace'; g.textAlign = 'center'; g.fillText('00:12.4', w / 2, h * 0.68); }, { px: 384 });
  box(0.05, 1.4, 0.05, '#8d6e63', -10.5, 0, -7.1, { rz: 1.2 }); box(0.6, 0.06, 0.1, '#8d6e63', -11.1, 0.05, -7.1);
  vorn(box(0.5, 0.4, 0.4, '#3949ab', -4.8, 0, 3.0)); vorn(zyl(0.13, 0.13, 0.7, '#ffffff', 6, 0, 3.2, { seg: 10 }));
  // Zuschauer: auf der Tribüne (sitzen höher) und am Rand der Bahn
  const zuschauer = [];
  for (let i = 0; i < 9; i++) { const r = i % 3; zuschauer.push([-8.5 + i * 2.1 + zw(-0.3, 0.3), zT - r * 0.9 - 0.1, 0, (r + 1) * 0.45]); }
  for (const p of W.zuschauerPlaetze(3, -6, 6, -5.9, -6.1)) zuschauer.push(p);
  return { grenzen: [-5.2, 5.2], kamera: [-3.6, 3.6], himmel: '#9fd8ff', nebel: [35, 110], zuschauer,
    update(dt, info) { W.vorneAktualisieren(info.kamera, [info.A, info.B]); } };
}
