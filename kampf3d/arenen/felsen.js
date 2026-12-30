// Kung-Fu (Arenen 2.0, realistisch): breiter Moosfelsen auf einer Lichtung im Herbstwald.
// Hintergrund: Ausschnitt eines 360°-Fotos (CC0, Poly Haven «autumn_hockey»), Felsen und Steine mit Foto-Materialien (CC0).
export function baue(W) {
  const { THREE, zw } = W;
  const pano = W.panorama('daten/panorama/herbstwald.webp', { breite: 108, oben: 40, unten: -30, farbe: '#f2efe9' });
  // Felsplatte: in der Kampfzone flach, zu den Rändern hin rund abfallend (eine Fläche, keine Nähte)
  const fels = W.foto('fels_moos', [1, 1], { rau: 0.95, normal: 1.2, farbe: '#efe4d2' }), stein = W.foto('fels', [1, 1], { rau: 0.9, farbe: '#d9d2c8' });
  {
    const g = new THREE.PlaneGeometry(20, 10, 120, 60); g.rotateX(-Math.PI / 2); const pos = g.attributes.position;
    const rausch = (x, z) => Math.sin(x * 1.7 + z * 0.9) * 0.5 + Math.sin(x * 0.6 - z * 2.3 + 1.3) * 0.35 + Math.sin(x * 3.9 + z * 3.1) * 0.15;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i) - 0.9;   // Platte reicht von z ≈ -5.9 bis 4.1
      const rx = 7.4 + 0.5 * Math.sin(z * 1.3), zHinten = -3.7 + 0.35 * Math.sin(x * 0.8 + 0.5);
      const aussen = Math.max(0, Math.abs(x) - rx) / 1.6 + Math.max(0, zHinten - z) / 1.1;   // 0 = auf der Platte
      let y = (Math.abs(x) < 5.6 && z > -2.9 && z < 2.5) ? 0.004 * rausch(x * 3, z * 3) : 0.05 * rausch(x, z) * Math.min(1, (Math.abs(x) - 5.2) * 0.5 + (-2.6 - z) * 0.6 + 0.5);
      if (aussen > 0) y -= 2.6 * (1 - Math.exp(-aussen * 1.4)) + 0.25 * rausch(x * 1.4, z * 1.4) * Math.min(1, aussen);
      pos.setXYZ(i, x, Math.max(-2.8, y), z);
    }
    g.computeVertexNormals(); W.weltUV(g, 2.6);
    const m = new THREE.Mesh(g, fels); m.position.set(0, 0, 0); W.gruppe.add(m);
  }
  // Steine am Rand der Platte und unten im Laub
  const steine = [[-6.6, -3.0, 1.1, 1.3], [6.9, -2.6, 0.95, 1.1], [-7.6, -0.6, 0.8, 1], [7.8, 0.3, 0.7, 1], [-4.9, -4.6, 1.5, 1.2], [5.2, -4.9, 1.3, 1.1], [0.6, -5.6, 1.8, 0.9], [-2.6, -5.2, 0.9, 1.2]];
  for (const [x, z, r, sy] of steine) { const s = new THREE.Mesh(W.felsGeo(r, 0.3, 3, zw(1, 1.4), 0.7 * sy, zw(0.8, 1.1)), stein); s.position.set(x, -0.15 - (z < -4 ? 1.2 : 0), z); s.rotation.y = zw(0, 6.28); W.gruppe.add(s); }
  for (let i = 0; i < 14; i++) { const x = zw(-5.4, 5.4), z = zw(-3.2, -2.6); if (Math.abs(x) < 1.2) continue;   // kleine Steine hinten auf der Platte
    const s = new THREE.Mesh(W.felsGeo(zw(0.06, 0.16), 0.35, 1), stein); s.position.set(x, 0, z); s.rotation.y = zw(0, 6.28); W.gruppe.add(s); }
  // Umgestürzter Baumstamm links hinten
  { const rinde = W.foto('rinde', [1, 2], { rau: 0.95 }); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 5.5, 20, 1), rinde);
    st.rotation.set(0, 0.35, Math.PI / 2 - 0.08); st.position.set(-8.4, -0.55, -3.6); W.gruppe.add(st);
    const ende = new THREE.Mesh(new THREE.CircleGeometry(0.32, 20), new THREE.MeshStandardMaterial({ color: '#b08a5e', roughness: 1 })); ende.material.userData.outlineParameters = { visible: false };
    ende.position.set(-5.83, -0.33, -2.68); ende.rotation.set(0, 0.35 + Math.PI / 2, 0); W.gruppe.add(ende); }
  // Herbstlaub: viele kleine Blätter (eine Zeichnung, tausendfach), dichter am Rand und unten
  {
    const tex = W.textur(64, 64, (g, w, h) => { g.translate(w / 2, h / 2); g.rotate(0.6); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 0, 26, 14, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-24, 0); g.lineTo(24, 0); g.stroke(); });
    const mat = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 }); mat.userData.outlineParameters = { visible: false };
    const farben = ['#c0582a', '#d98c2b', '#e3b23c', '#9b4a24', '#b8742d', '#7a3b1e'].map(c => new THREE.Color(c));
    const n = 650, im = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.16, 0.16), mat, n), o = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      let x, z, y = 0.008; const r = i / n;
      if (true) { x = zw(-7.2, 7.2); z = zw(-3.4, 2.4); if (Math.abs(x) < 4.8 && z > -2.4 && zw(0, 1) < 0.75) { x = zw(-7, 7); z = zw(-3.5, -2.6); } }   // Kampfzone eher frei
      else { x = zw(-14, 14); z = zw(-9, -4.2); y = -2.55; }
      o.position.set(x, y, z); o.rotation.set(-Math.PI / 2 + zw(-0.25, 0.25), 0, zw(0, 6.28)); const sk = zw(0.7, 1.4); o.scale.set(sk, sk, sk); o.updateMatrix();
      im.setMatrixAt(i, o.matrix); im.setColorAt(i, farben[Math.floor(zw(0, farben.length))]);
    }
    W.gruppe.add(im);
  }
  { const v = W.vorn(new THREE.Mesh(W.felsGeo(0.42, 0.3, 2, 1.3, 0.6, 1), stein)); v.position.set(-5.9, 0.05, 1.8); W.gruppe.add(v); }
  { const v = W.vorn(new THREE.Mesh(W.felsGeo(0.34, 0.3, 2, 1.2, 0.6, 1), stein)); v.position.set(5.7, 0.04, 2.0); W.gruppe.add(v); }
  const zuschauer = W.zuschauerPlaetze(8, -5.6, 5.6, -2.7, -3.2, 1.6);
  return { grenzen: [-4.9, 4.9], kamera: [-3.0, 3.0], himmel: '#cbbfae', nebel: [26, 110], zuschauer,
    update(dt, info) { pano.folgen(info.kamera); W.vorneAktualisieren(info.kamera, [info.A, info.B]); } };
}
