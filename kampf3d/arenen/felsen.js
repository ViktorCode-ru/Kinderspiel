// Hoch oben auf einem Felsen (Phase 8c, Kung-Fu): flacher Gipfel über den Wolken, Nachbarfelsen, knorrige Kiefer, Gong.
export function baue(W) {
  const { THREE, box, zyl, kugel, teil, vorn, zw } = W;
  const fels = W.toon('#8d8577'), fels2 = W.toon('#a39a8a'), moos = W.toon('#7cb342', { umriss: false });
  // Gipfel: flache Platte, Kanten fallen ab
  const top = new THREE.Mesh(new THREE.CylinderGeometry(6.4, 5.2, 2.5, 9, 1), fels); top.scale.set(1, 1, 0.55); top.position.set(0, -1.25, -0.8); W.gruppe.add(top);
  const top2 = new THREE.Mesh(new THREE.CylinderGeometry(5.0, 3.0, 9, 8, 1), fels2); top2.scale.set(1, 1, 0.6); top2.position.set(0.4, -7, -0.8); W.gruppe.add(top2);
  const deck = new THREE.Mesh(new THREE.CircleGeometry(6.35, 9), W.toon('#9e9584', { umriss: false })); deck.rotation.x = -Math.PI / 2; deck.scale.set(1, 0.55, 1); deck.position.set(0, 0.002, -0.8); W.gruppe.add(deck);
  for (const [x, z, r] of [[-3.5, -2.6, 0.7], [4.2, -2.4, 0.55], [-5.2, -1.0, 0.5], [2.0, -3.0, 0.45]]) { const st = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), fels2); st.position.set(x, r * 0.4, z); st.rotation.set(zw(0, 3), zw(0, 3), 0); W.gruppe.add(st); }
  for (const [x, z] of [[-1.8, -2.9], [3.1, -2.7], [-4.4, -2.2]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.6, 10), moos); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.006, z); W.gruppe.add(m); }
  // Knorrige Kiefer
  { const g = teil(-4.3, 0, -2.4); zyl(0.12, 0.2, 1.4, '#6d4c41', 0, 0, 0, { in: g, rz: 0.25 }); zyl(0.08, 0.12, 1.2, '#6d4c41', 0.35, 1.2, 0, { in: g, rz: -0.6 });
    for (const [x, y, s] of [[-0.3, 1.5, 1], [0.9, 1.75, 0.9], [0.3, 2.1, 0.8]]) { const b = kugel(0.55 * s, '#2e7d32', x, y, 0, { in: g }); b.scale.set(1.4, 0.45, 1); } }
  // Gong im Holzgestell
  { const g = teil(3.8, 0, -2.2); for (const sx of [-0.8, 0.8]) box(0.14, 2.2, 0.14, '#8d5524', sx, 0, 0, { in: g }); box(1.9, 0.18, 0.18, '#8d5524', 0, 2.1, 0, { in: g }); box(2.1, 0.12, 0.22, '#a0522d', 0, 2.28, 0, { in: g });
    const gong = zyl(0.6, 0.6, 0.06, '#ffb300', 0, 1.25, 0, { in: g, rx: Math.PI / 2, seg: 28 }); zyl(0.22, 0.22, 0.07, '#ffca28', 0, 1.25, 0.01, { in: g, rx: Math.PI / 2, seg: 20 }); }
  // Wolken unter dem Gipfel und ringsum
  const wolke = (x, y, z, s) => { const g = teil(x, y, z); for (let i = 0; i < 5; i++) { const b = kugel(zw(0.8, 1.4) * s, '#ffffff', zw(-1.6, 1.6) * s, zw(-0.2, 0.3) * s, zw(-0.5, 0.5) * s, { in: g, seg: 12 }); b.scale.y = 0.6; b.material.userData.outlineParameters = { visible: false }; } return g; };
  const wolken = []; for (let i = 0; i < 16; i++) wolken.push([wolke(zw(-30, 30), zw(-6, -1.5), zw(-30, -6), zw(1.2, 2.6)), zw(0.1, 0.35)]);
  for (let i = 0; i < 6; i++) wolken.push([wolke(zw(-40, 40), zw(4, 12), zw(-60, -35), zw(3, 5)), zw(0.05, 0.15)]);
  // Nachbarfelsen in der Ferne, oben mit Bäumchen
  for (const [x, z, h, r] of [[-14, -14, 10, 2.4], [12, -18, 12, 3], [-26, -30, 14, 4], [22, -34, 16, 4.5], [-6, -40, 12, 3.5], [36, -50, 18, 6], [-40, -55, 18, 6]]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.8, r, h, 7), fels2); p.position.set(x, -h / 2 + zw(-1, 2), z); W.gruppe.add(p);
    W.baum(x + zw(-0.5, 0.5), z, r / 2.4, { farbe: '#2e7d32' }).position.y = p.position.y + h / 2; }
  // Steinchen, Gras mit Blumen, Bambus, Steinlaterne, Wimpelschnur zwischen Kiefer und Gong
  W.steinchen(160, -5.4, 5.4, -2.6, 1.0, ['#8d8577', '#a39a8a', '#776f63'], [0.03, 0.09]);
  W.gras([...W.zufallsStellen(26, -5.6, 5.6, -2.9, -1.6), ...W.zufallsStellen(8, -5.8, 5.8, 0.4, 1.2)], { hoch: 0.28, blumen: ['#ff80ab', '#ffffff', '#ce93d8'] });
  for (let i = 0; i < 6; i++) { const x = 5.0 + (i % 3) * 0.18, z = -2.3 - Math.floor(i / 3) * 0.2, h = 1.8 + i * 0.25; zyl(0.04, 0.045, h, '#9ccc65', x, 0, z, { seg: 6 }); for (let k = 0.5; k < h; k += 0.45) box(0.26, 0.02, 0.07, '#7cb342', x + 0.12, k, z, { rz: 0.5 }); }
  { const g = teil(-2.4, 0, -2.5); box(0.4, 0.12, 0.4, '#9e9e9e', 0, 0, 0, { in: g }); zyl(0.07, 0.09, 0.45, '#9e9e9e', 0, 0.12, 0, { in: g, seg: 8 }); box(0.36, 0.28, 0.36, '#bdbdbd', 0, 0.57, 0, { in: g }); box(0.16, 0.14, 0.38, '#ffe082', 0, 0.64, 0, { in: g, umriss: false }); zyl(0.02, 0.32, 0.18, '#9e9e9e', 0, 0.85, 0, { in: g, seg: 4 }); }
  for (let i = 0; i < 12; i++) { const u = (i + 0.5) / 12, x = -3.8 + u * 6.8, y = 2.1 - Math.sin(u * Math.PI) * 0.35; box(0.22, 0.26, 0.01, ['#e53935', '#fdd835', '#43a047', '#1e88e5', '#ffffff'][i % 5], x, y - 0.26, -2.3); }
  box(6.9, 0.015, 0.015, '#5d4037', -0.35, 2.05, -2.3);
  vorn(kugel(0.35, '#8d8577', -5.8, 0.1, 1.6)); vorn(kugel(0.28, '#8d8577', 5.6, 0.08, 1.8));
  const zuschauer = W.zuschauerPlaetze(8, -5.4, 5.4, -2.6, -3.1, 1.6);
  return { grenzen: [-4.9, 4.9], kamera: [-3.0, 3.0], himmel: '#f6c9a8', nebel: [20, 85], zuschauer,
    update(dt, info) { for (const [g, v] of wolken) { g.position.x += v * dt; if (g.position.x > 45) g.position.x = -45; } W.vorneAktualisieren(info.kamera, [info.A, info.B]); } };
}
