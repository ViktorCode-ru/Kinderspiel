// Boxring in der Trainingshalle (Phase 8c): gekämpft wird im Ring, die Seile sind die Grenzen; Sandsäcke, Springseile, Spiegelwand.
export function baue(W) {
  const { THREE, box, zyl, kugel, ebene, wand, textur, bildMat, schild, teil, vorn } = W;
  const UNTEN = -0.9;   // Hallenboden: der Ring steht erhöht, die Kämpfer auf dem Ringboden (y = 0)
  ebene(60, 40, '#3d4250', 0, UNTEN, -8);
  const ringTex = textur(256, 256, (g, w, h) => { g.fillStyle = '#e8e2d4'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,0.04)'; for (let i = 0; i < 400; i++) g.fillRect(Math.random() * w, Math.random() * h, 3, 3); g.strokeStyle = '#1565c0'; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16); });
  const RX = 4.4, RZ0 = -3.6, RZ1 = 2.2;
  const boden = new THREE.Mesh(new THREE.BoxGeometry(RX * 2 + 0.6, -UNTEN, RZ1 - RZ0 + 0.6), [W.toon('#1565c0'), W.toon('#1565c0'), bildMat(ringTex, { umriss: false }), W.toon('#1565c0'), W.toon('#0d47a1'), W.toon('#1565c0')]);
  boden.position.set(0, UNTEN / 2, (RZ0 + RZ1) / 2); W.gruppe.add(boden);
  // Eckpfosten und Seile (hinten und an den Seiten; vorne offen, damit nichts die Kämpfer verdeckt)
  const pf = [[-RX, RZ0, '#e53935'], [RX, RZ0, '#1e88e5'], [-RX, RZ1, '#fafafa'], [RX, RZ1, '#fafafa']];
  for (const [x, z, f] of pf) { zyl(0.09, 0.09, 1.65, '#90a4ae', x, 0, z, { seg: 10 }); box(0.3, 1.2, 0.3, f, x, 0.3, z); }
  const seil = W.toon('#ef5350');
  for (const h of [0.45, 0.9, 1.35]) { const s1 = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, RX * 2, 8), seil); s1.rotation.z = Math.PI / 2; s1.position.set(0, h, RZ0); W.gruppe.add(s1);
    for (const sx of [-1, 1]) { const s2 = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, RZ1 - RZ0, 8), seil); s2.rotation.x = Math.PI / 2; s2.position.set(sx * RX, h, (RZ0 + RZ1) / 2); W.gruppe.add(s2); } }
  // Halle: Spiegelwand, Sandsäcke, Bänke, Licht
  const wandTex = textur(256, 128, (g, w, h) => { g.fillStyle = '#5c6070'; g.fillRect(0, 0, w, h); g.fillStyle = '#4a4e5c'; for (let y = 0; y < h; y += 16) g.fillRect(0, y, w, 2); });
  wand(60, 12, null, 0, UNTEN, -10, { mat: bildMat(wandTex, { umriss: false }) });
  for (let i = -3; i <= 3; i++) box(3.4, 2.6, 0.08, '#b3e5fc', i * 4, UNTEN + 0.6, -9.9, { umriss: false });
  const ban = schild(W.text('d3.boxen'), 5.6, 1.2, { grund: '#212121', rand: '#ffd54f', schrift: '#ffd54f' }); ban.position.set(0, 4.3, -9.85); W.gruppe.add(ban);
  for (const [x, z] of [[-7.5, -2.5], [7.8, -3.2], [-10.5, -6], [10.8, -6.5]]) { zyl(0.02, 0.02, 2.0, '#37474f', x, 2.2, z, { seg: 6 }); zyl(0.32, 0.32, 1.3, x > 0 ? '#c62828' : '#283593', x, 0.9 + UNTEN + 0.1, z); }
  for (let i = -2; i <= 2; i++) { kugel(0.35, '#fff9c4', i * 4.2, 7.5, -2); zyl(0.05, 0.05, 2.5, '#263238', i * 4.2, 7.7, -2, { seg: 6 }); }
  // Spot auf den Ring
  const spot = new THREE.Mesh(new THREE.CircleGeometry(4.2, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.08, depthWrite: false })); spot.rotation.x = -Math.PI / 2; spot.position.set(0, 0.012, -0.7); spot.material.userData.outlineParameters = { visible: false }; W.gruppe.add(spot);
  // Ecken: Hocker und Eimer, Handtücher über den Seilen, Schulname auf der Ringschürze, Stufen, Handschuhe, Plakate, Birnenball
  for (const [x, f] of [[-RX - 0.6, '#e53935'], [RX + 0.6, '#1e88e5']]) { box(0.45, 0.05, 0.45, f, x, UNTEN + 0.55, RZ0 + 0.4); for (const [a, b] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) box(0.04, 0.55, 0.04, '#90a4ae', x + a, UNTEN, RZ0 + 0.4 + b);
    zyl(0.17, 0.14, 0.32, '#cfd8dc', x, UNTEN, RZ0 + 1.1, { seg: 12 }); box(0.5, 0.35, 0.03, '#fafafa', x * 0.985, 1.1, RZ0, { rz: 0.1 }); }
  { const s = W.schild(W.schulname, 3.6, 0.4, { grund: '#0d47a1', rand: '#0d47a1', schrift: '#ffffff', gross: 0.7 }); s.position.set(0, UNTEN * 0.5, RZ1 + 0.31); W.gruppe.add(s); }
  for (let i = 0; i < 3; i++) box(0.9, 0.12, 0.3, '#78909c', -RX - 0.2 + 0.0, UNTEN + i * 0.3, RZ1 + 0.8 - i * 0.3);
  for (const [x, f] of [[-9.5, '#e53935'], [-8.9, '#1e88e5'], [9.2, '#e53935']]) { kugel(0.16, f, x, 2.1, -9.7); box(0.06, 0.25, 0.06, '#5d4037', x, 2.2, -9.8); }
  for (const [x, t, f] of [[-6.5, 'TRAIN', '#ffd54f'], [6.5, 'FIGHT!', '#ff7043']]) W.wandBild(1.8, 2.4, x, 2.6, -9.9, (g, w, h) => { g.fillStyle = '#263238'; g.fillRect(0, 0, w, h); g.fillStyle = f; g.fillRect(14, 14, w - 28, h * 0.55); g.fillStyle = '#263238'; g.beginPath(); g.arc(w / 2, h * 0.32, w * 0.18, 0, 7); g.fill(); g.fillStyle = f; g.font = 'bold 44px sans-serif'; g.textAlign = 'center'; g.fillText(t, w / 2, h * 0.84); });
  { const g = teil(10.5, 0, -4.5); box(0.6, 0.1, 0.6, '#5d4037', 0, 2.4, 0, { in: g }); kugel(0.2, '#c62828', 0, 2.1, 0, { in: g }); zyl(0.02, 0.02, 0.25, '#37474f', 0, 2.2, 0, { in: g, seg: 6 }); }
  W.flecken(W.zufallsStellen(6, -3.6, 3.6, RZ0 + 0.4, RZ1 - 0.4), '#bfb7a6', [0.15, 0.35], { deck: 0.3, y: 0.002 });
  vorn(zyl(0.12, 0.12, 0.5, '#ffca28', -6.5, UNTEN, 3.4)); vorn(box(0.7, 0.35, 0.4, '#d32f2f', 6.2, UNTEN, 3.2));
  // Zuschauer unten in der Halle hinter dem Ring
  const zuschauer = W.zuschauerPlaetze(12, -8, 8, -4.6, -6.0).map(([x, z, r]) => [x, z, r, UNTEN]);
  return { grenzen: [-RX + 0.55, RX - 0.55], kamera: [-1.8, 1.8], himmel: '#3d4250', nebel: [22, 50], zuschauer,
    update(dt, info) { W.vorneAktualisieren(info.kamera, [info.A, info.B]); } };
}
