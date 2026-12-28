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
  vorn(zyl(0.12, 0.12, 0.5, '#ffca28', -6.5, UNTEN, 3.4)); vorn(box(0.7, 0.35, 0.4, '#d32f2f', 6.2, UNTEN, 3.2));
  // Zuschauer unten in der Halle hinter dem Ring
  const zuschauer = W.zuschauerPlaetze(12, -8, 8, -4.6, -6.0).map(([x, z, r]) => [x, z, r, UNTEN]);
  return { grenzen: [-RX + 0.55, RX - 0.55], kamera: [-1.8, 1.8], himmel: '#3d4250', nebel: [22, 50], zuschauer,
    update(dt, info) { W.vorneAktualisieren(info.kamera, [info.A, info.B]); } };
}
