// Trainingshalle der Ringer (Phase 8c): Ringermatte mit Kreis, Sprossenwand, Kletterseil, Medizinbälle, Bänke, hohe Fenster.
export function baue(W) {
  const { THREE, box, zyl, kugel, ebene, wand, textur, bildMat, schild, teil, bank, vorn } = W;
  const parkett = textur(256, 256, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = ['#d9a066', '#cf9558', '#e0aa72', '#c98d50'][i % 4]; g.fillRect(0, i * 16, w, 16); g.fillStyle = 'rgba(0,0,0,0.08)'; g.fillRect((i * 53) % w, i * 16, 2, 16); } }, [24, 16]);
  ebene(60, 40, null, 0, 0, -8, { mat: bildMat(parkett, { umriss: false }) });
  // Matte: blaues Quadrat, gelber Ring, roter Mittelkreis
  ebene(13, 8, '#1e5fb4', 0, 0.01, -0.6); const gelb = W.toon('#ffd54f', { umriss: false }), rot = W.toon('#e53935', { umriss: false });
  const r1 = new THREE.Mesh(new THREE.RingGeometry(3.3, 3.75, 72), gelb); r1.rotation.x = -Math.PI / 2; r1.position.set(0, 0.015, -0.6); W.gruppe.add(r1);
  const r2 = new THREE.Mesh(new THREE.RingGeometry(0.35, 0.5, 40), rot); r2.rotation.x = -Math.PI / 2; r2.position.set(0, 0.015, -0.6); W.gruppe.add(r2);
  box(13.2, 0.05, 8.2, '#174d94', 0, -0.03, -0.6, { umriss: false });
  // Wände
  const wandTex = textur(512, 256, (g, w, h) => { g.fillStyle = '#f1e7d0'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8b893'; g.fillRect(0, h * 0.62, w, h * 0.38); for (let x = 0; x < w; x += 64) { g.fillStyle = 'rgba(0,0,0,0.05)'; g.fillRect(x, 0, 2, h); } }, [6, 1]);
  wand(60, 12, null, 0, 0, -9, { mat: bildMat(wandTex, { umriss: false }) });
  for (const sx of [-1, 1]) wand(30, 12, null, sx * 18, 0, -0, { mat: bildMat(wandTex, { umriss: false }), ry: -sx * Math.PI / 2 });
  // hohe Fenster mit Licht
  for (let i = -3; i <= 3; i++) { box(2.2, 2.6, 0.1, '#6d8fb5', i * 4, 6.6, -8.95); box(2.0, 2.4, 0.12, '#cfe8ff', i * 4, 6.7, -8.9, { umriss: false }); }
  // Sprossenwand
  for (const x0 of [-8, -6.8, 6, 7.2]) { const g = teil(x0, 0, -8.7); for (const sx of [0, 1.1]) box(0.1, 3.4, 0.12, '#b5834f', sx, 0, 0, { in: g }); for (let y = 0.25; y < 3.4; y += 0.3) zyl(0.03, 0.03, 1.1, '#d9a066', 0.55, y, 0, { in: g, rz: Math.PI / 2, seg: 8 }); }
  // Kletterseil von der Decke
  zyl(0.04, 0.05, 7, '#c8a26a', -3.4, 2.2, -5.5, { seg: 8 }); kugel(0.09, '#a07a45', -3.4, 2.25, -5.5);
  // Banner
  const ban = schild(W.text('d3.ringer'), 5, 1.1, { grund: '#c62828', rand: '#8e1c1c' }); ban.position.set(0, 4.6, -8.85); W.gruppe.add(ban);
  // Bänke, Medizinbälle, Hütchen
  bank(-5.2, -4.6); bank(-2.2, -4.6); bank(2.6, -4.6); bank(5.6, -4.6);
  for (const [x, z, f] of [[-9.5, -3.4, '#6d4c41'], [-9.0, -3.9, '#8d6e63'], [9.4, -3.6, '#5d4037'], [10.1, -3.2, '#795548']]) kugel(0.28, f, x, 0.28, z);
  for (const [x, z] of [[-11, -2], [11, -2.4]]) zyl(0.02, 0.18, 0.4, '#ff7043', x, 0, z, { seg: 12 });
  // Deckenlampen
  for (let i = -2; i <= 2; i++) { box(2.5, 0.12, 0.5, '#eceff1', i * 5, 9, -4); }
  // Mattenstapel, Handtücher, Trinkflaschen, Anzeigetafel, Wimpelkette, Uhr, Springseil
  for (let i = 0; i < 5; i++) box(2.0, 0.12, 1.2, i % 2 ? '#1e5fb4' : '#c62828', -11.2, i * 0.12, -5.6, { ry: 0.05 * i });
  for (const [x, f] of [[-5.6, '#ffeb3b'], [-1.8, '#4fc3f7'], [2.9, '#f48fb1'], [6.0, '#a5d6a7']]) { box(0.5, 0.04, 0.3, f, x, 0.46, -4.6); zyl(0.04, 0.04, 0.22, '#29b6f6', x + 0.5, 0.46, -4.55, { seg: 8 }); }
  W.wandBild(3.2, 1.4, 6.5, 4.2, -8.9, (g, w, h) => { g.fillStyle = '#212121'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff5252'; g.font = 'bold 70px monospace'; g.textAlign = 'center'; g.fillText('3 : 2', w / 2, h * 0.62); g.fillStyle = '#ffd54f'; g.font = 'bold 26px sans-serif'; g.fillText('HEIM          GAST', w / 2, h * 0.22); }, { px: 384 });
  W.wandBild(1.0, 1.0, -6.5, 5.0, -8.9, (g, w, h) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.46, 0, 7); g.fill(); g.strokeStyle = '#263238'; g.lineWidth = 9; g.stroke(); g.lineCap = 'round'; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2, h * 0.22); g.moveTo(w / 2, h / 2); g.lineTo(w * 0.3, h * 0.6); g.stroke(); }, { transparent: true });
  for (let i = 0; i < 18; i++) { const x = -9 + i * 1.06; box(0.35, 0.4, 0.02, ['#e53935', '#fdd835', '#1e88e5', '#43a047'][i % 4], x, 5.6 - Math.sin(i / 17 * Math.PI) * 0.5, -8.8, { rz: 0 }); }
  W.bodenBild(1.2, 0.8, 4.2, 1.2, (g, w, h) => { g.strokeStyle = '#ff7043'; g.lineWidth = 8; g.beginPath(); g.moveTo(10, h * 0.5); g.bezierCurveTo(w * 0.3, 0, w * 0.6, h, w - 10, h * 0.4); g.stroke(); }, 256, 0.02);
  W.flecken(W.zufallsStellen(8, -6, 6, -4, 2.8), '#174d94', [0.2, 0.45], { deck: 0.35, y: 0.012 });
  vorn(kugel(0.3, '#8d6e63', -5.5, 0.3, 2.7)); vorn(box(0.9, 0.12, 0.6, '#1e5fb4', 4.8, 0, 2.6));
  const zuschauer = W.zuschauerPlaetze(9, -8, 8, -4.1, -5.2);
  return { grenzen: [-5.2, 5.2], kamera: [-3.4, 3.4], himmel: '#f1e7d0', nebel: [24, 60], zuschauer,
    update(dt, info) { W.vorneAktualisieren(info.kamera, [info.A, info.B]); } };
}
