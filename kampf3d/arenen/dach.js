// Auf dem Schuldach (Phase 8c, Luftkämpfer): flaches Dach, Lüftungsrohre, Antenne, Wetterhahn, Wolken, Vögel, Stadt unten.
export function baue(W) {
  const { THREE, box, zyl, kugel, ebene, textur, bildMat, teil, vorn, zw } = W;
  const kies = textur(128, 128, (g, w, h) => { g.fillStyle = '#a1a1a8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { g.fillStyle = ['#8e8e96', '#b9b9c0', '#7d7d85'][i % 3]; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); } }, [10, 4]);
  const D0 = -3.4, D1 = 2.4, DX = 9;   // Dachfläche
  const dachBox = new THREE.Mesh(new THREE.BoxGeometry(DX * 2, 14, D1 - D0), [W.toon('#e9bf7a'), W.toon('#e9bf7a'), bildMat(kies, { umriss: false }), W.toon('#e9bf7a'), W.toon('#e9bf7a'), W.toon('#e9bf7a')]);
  dachBox.position.set(0, -7, (D0 + D1) / 2); W.gruppe.add(dachBox);
  box(DX * 2 + 0.3, 0.45, 0.3, '#7e3d8f', 0, 0, D0 - 0.05);   // Brüstung hinten
  for (const sx of [-1, 1]) box(0.3, 0.45, D1 - D0, '#7e3d8f', sx * DX, 0, (D0 + D1) / 2);
  // Rand rundherum: Brüstung hinten und an den Seiten mit hellen Abdecksteinen, vorne eine niedrige Kante mit Regenrinne
  for (let x = -DX; x < DX; x += 1.0) box(0.98, 0.08, 0.42, '#d9d2c5', x + 0.5, 0.45, D0 - 0.05);
  for (const sx of [-1, 1]) for (let z = D0; z < D1; z += 1.0) box(0.42, 0.08, 0.98, '#d9d2c5', sx * DX, 0.45, z + 0.5);
  box(DX * 2, 0.16, 0.22, '#9e9e9e', 0, 0, D1 - 0.08); box(DX * 2 + 0.2, 0.12, 0.2, '#78909c', 0, -0.18, D1 + 0.12);
  for (const x of [-DX + 0.25, DX - 0.25]) zyl(0.07, 0.07, 3, '#78909c', x, -3.1, D1 + 0.18, { seg: 8 });
  // Blitzableiter-Draht auf der Brüstung, Abläufe, Kies, Steinchen, Moos, Pfützen, Grasbüschel mit Löwenzahn
  for (let x = -DX + 0.5; x < DX; x += 1.5) box(0.03, 0.18, 0.03, '#90a4ae', x, 0.53, D0 - 0.05); box(DX * 2 - 1, 0.025, 0.025, '#90a4ae', 0, 0.7, D0 - 0.05);
  for (const [x, z] of [[-8.3, -2.9], [8.3, -2.9], [-8.3, 1.9], [8.3, 1.9]]) { zyl(0.17, 0.17, 0.04, '#546e7a', x, 0, z, { seg: 12 }); zyl(0.12, 0.12, 0.05, '#37474f', x, 0, z, { seg: 12 }); }
  W.steinchen(420, -DX + 0.3, DX - 0.3, D0 + 0.2, D1 - 0.25, ['#9e9e9e', '#bdbdbd', '#8a8a8a', '#c7b9a6', '#a1887f'], [0.02, 0.055]);
  W.steinchen(26, -DX + 0.3, DX - 0.3, D0 + 0.2, D1 - 0.25, ['#8d8d8d', '#b0a69a'], [0.07, 0.12]);
  W.flecken([...W.randStellen(9, -DX + 0.5, DX - 0.5, D0 + 0.25, 0.1), [-DX + 0.35, -1.2], [DX - 0.35, 0.4], [-DX + 0.4, 1.6]], '#7c9a3c', [0.18, 0.4], { deck: 0.7 });
  W.flecken([[-7.6, 1.6], [7.2, -2.4]], '#90a8c0', [0.35, 0.55], { deck: 0.5 });
  W.gras([...W.randStellen(24, -DX + 0.4, DX - 0.4, D0 + 0.12, 0.05), ...W.randStellen(5, D0 + 0.4, D1 - 0.5, 0).map(([z]) => [-DX + 0.3, z]), ...W.randStellen(5, D0 + 0.4, D1 - 0.5, 0).map(([z]) => [DX - 0.3, z]), [-3.9, -2.5], [2.3, -2.55], [5.2, -2.1]],
    { blumen: ['#fdd835', '#ffffff'] });
  // Liegengebliebenes: Ball, Frisbee, Eimer; ein Vogel auf der Brüstung; Solarmodule hinten rechts
  kugel(0.13, '#e53935', -7.4, 0.13, -2.7); kugel(0.06, '#cddc39', 6.9, 0.06, 1.3); zyl(0.17, 0.17, 0.03, '#29b6f6', 3.8, 0, 1.2, { seg: 16 });
  { const g = teil(-5.0, 0, -2.9); zyl(0.16, 0.12, 0.3, '#fb8c00', 0, 0, 0, { in: g, seg: 12 }); }
  { const v = teil(1.2, 0.53, D0 - 0.05); kugel(0.09, '#5d4037', 0, 0.09, 0, { in: v }); kugel(0.06, '#5d4037', 0.08, 0.17, 0, { in: v }); box(0.05, 0.02, 0.02, '#ffa000', 0.14, 0.17, 0, { in: v }); }
  for (let i = 0; i < 3; i++) { const g = teil(3.6 + i * 1.15, 0, -1.9); box(1.05, 0.04, 0.7, '#1a237e', 0, 0.42, 0, { in: g, rx: -0.45 }); box(0.05, 0.42, 0.05, '#90a4ae', 0, 0, 0.2, { in: g }); }
  // Dachaufbauten
  { const g = teil(-6.8, 0, -2.4); box(1.6, 2.2, 1.4, '#d7b36a', 0, 0, 0, { in: g }); box(0.8, 1.6, 0.05, '#6b3f2a', 0, 0, 0.72, { in: g }); box(1.8, 0.15, 1.6, '#7e3d8f', 0, 2.2, 0, { in: g }); }
  for (const [x, z] of [[-3.6, -2.7], [2.6, -2.8]]) { zyl(0.28, 0.28, 0.9, '#b0bec5', x, 0, z); zyl(0.35, 0.28, 0.25, '#90a4ae', x, 0.9, z); }
  { const g = teil(5.8, 0, -2.5); box(1.4, 0.9, 1.0, '#90a4ae', 0, 0, 0, { in: g }); zyl(0.32, 0.32, 0.08, '#607d8b', 0, 0.9, 0, { in: g, seg: 14 }); }
  zyl(0.04, 0.04, 4.2, '#546e7a', 7.8, 0, -2.9, { seg: 6 }); for (const y of [3.2, 3.7]) box(1.2, 0.04, 0.04, '#546e7a', 7.8, y, -2.9);
  const hahn = teil(-6.8, 2.35, -2.4); zyl(0.03, 0.03, 1.0, '#424242', 0, 0, 0, { in: hahn, seg: 6 }); const pfeil = teil(0, 1.05, 0, { in: hahn }); box(0.7, 0.04, 0.04, '#424242', 0, 0, 0, { in: pfeil }); box(0.25, 0.3, 0.02, '#fbc02d', -0.28, 0.02, 0, { in: pfeil });
  // Stadt unten
  for (let i = 0; i < 40; i++) { const x = zw(-70, 70), z = zw(-80, -18), h = zw(5, 12.5), w = zw(3, 8);
    const f = ['#f0d9b5', '#e1c699', '#c9d7e3', '#f5e1da', '#d7ccc8'][i % 5]; box(w, h, w * 0.8, f, x, -14, z); box(w + 0.2, 0.4, w * 0.8 + 0.2, "#8d6e63", x, -14 + h, z); }
  // Wolken und Vögel
  const wolke = (x, y, z, s) => { const g = teil(x, y, z); for (let i = 0; i < 5; i++) { const b = kugel(zw(0.8, 1.3) * s, '#ffffff', zw(-1.6, 1.6) * s, zw(-0.2, 0.3) * s, zw(-0.5, 0.5) * s, { in: g, seg: 12 }); b.scale.y = 0.6; b.material.userData.outlineParameters = { visible: false }; } return g; };
  const wolken = []; for (let i = 0; i < 12; i++) wolken.push([wolke(zw(-50, 50), zw(5, 14), zw(-70, -20), zw(2, 4)), zw(0.2, 0.6)]);
  const voegel = []; for (let i = 0; i < 6; i++) { const g = teil(zw(-20, 20), zw(5, 8), zw(-20, -10)); for (const s of [-1, 1]) box(0.5, 0.05, 0.05, '#263238', s * 0.22, 0, 0, { in: g, rz: s * 0.4 }); voegel.push([g, zw(1, 2.2), zw(0, 6)]); }
  vorn(zyl(0.1, 0.1, 0.55, '#78909c', -5.2, 0, 2.0, { seg: 8 })); vorn(box(0.6, 0.3, 0.4, '#8d6e63', 5.4, 0, 2.1));
  const zuschauer = W.zuschauerPlaetze(6, -7.5, 7.5, -2.7, -3.05, 1.8);
  return { grenzen: [-5.0, 5.0], kamera: [-3.2, 3.2], himmel: '#8fd0ff', nebel: [35, 120], zuschauer,
    update(dt, info) { const t = info.spielZeit;
      for (const [g, v] of wolken) { g.position.x += v * dt; if (g.position.x > 60) g.position.x = -60; }
      for (const [g, v, p] of voegel) { g.position.x += v * dt; if (g.position.x > 28) g.position.x = -28; g.position.y += Math.sin(t * 2 + p) * 0.004; g.children.forEach((c, i) => { c.rotation.z = (i ? 1 : -1) * (0.2 + 0.5 * Math.abs(Math.sin(t * 6 + p))); }); }
      pfeil.rotation.y = Math.sin(t * 0.4) * 0.8; W.vorneAktualisieren(info.kamera, [info.A, info.B]); } };
}
