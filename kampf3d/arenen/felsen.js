// Kung-Fu (Arenen 2.0): Moosfelsen auf einer Lichtung im Herbstpark – ganz aus 3D-Objekten (keine Foto-Kulisse).
// Laubbäume mit Ästen, Fichtengruppe, Bretterzaun, Picknicktische, Bänke, Hütte mit Ziegeldach, Fahrradständer, Laub, fallende Blätter.
// Foto-Materialien (CC0, Poly Haven / ambientCG): Moosfels, Fels, Rinde, Bretter, Dachziegel, Waldboden.
import { natur } from './natur.js';
export function baue(W) {
  const { THREE, zw } = W, N = natur(W), BODEN = -0.9;
  const sky = N.himmel('#a9b0b8', '#cbc4b6');
  // ---- Boden mit Herbstlaub, ein Kiesweg ----
  { const t = N.laubBoden(1024); t.repeat.set(40, 30); const m = new THREE.Mesh(new THREE.PlaneGeometry(160, 120), new THREE.MeshStandardMaterial({ map: t, roughness: 1 }));
    m.material.userData.outlineParameters = { visible: false }; m.rotation.x = -Math.PI / 2; m.position.set(0, BODEN, -50); W.gruppe.add(m); }
  { const pts = [], n = 40; for (let i = 0; i <= n; i++) { const x = -60 + i * 3; pts.push(new THREE.Vector3(x, 0, -15 - 3 * Math.sin(x * 0.07) - (x > 10 ? (x - 10) * 0.25 : 0))); }
    const kurve = new THREE.CatmullRomCurve3(pts), pos = [], uv = [], idx = [], M = 200;
    for (let i = 0; i <= M; i++) { const t = i / M, p = kurve.getPointAt(t), tan = kurve.getTangentAt(t), q = new THREE.Vector3(-tan.z, 0, tan.x).multiplyScalar(1.4);
      pos.push(p.x - q.x, BODEN + 0.01, p.z - q.z, p.x + q.x, BODEN + 0.01, p.z + q.z); uv.push(0, t * 60, 1, t * 60); if (i < M) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    W.gruppe.add(new THREE.Mesh(g, W.foto('waldboden', [1, 1], { farbe: '#c7b8a2' }))); }
  // ---- Felsplatte (Kampfplatz) ----
  const fels = W.foto('fels_moos', [1, 1], { rau: 0.95, normal: 1.2, farbe: '#efe4d2' }), stein = W.foto('fels', [1, 1], { rau: 0.9, farbe: '#d9d2c8' });
  {
    const g = new THREE.PlaneGeometry(20, 10, 120, 60); g.rotateX(-Math.PI / 2); const pos = g.attributes.position;
    const rausch = (x, z) => Math.sin(x * 1.7 + z * 0.9) * 0.5 + Math.sin(x * 0.6 - z * 2.3 + 1.3) * 0.35 + Math.sin(x * 3.9 + z * 3.1) * 0.15;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i) - 0.9, rx = 7.4 + 0.5 * Math.sin(z * 1.3), zHinten = -3.7 + 0.35 * Math.sin(x * 0.8 + 0.5);
      const aussen = Math.max(0, Math.abs(x) - rx) / 1.2 + Math.max(0, zHinten - z) / 0.9;
      let y = (Math.abs(x) < 5.6 && z > -2.9 && z < 2.5) ? 0.004 * rausch(x * 3, z * 3) : 0.05 * rausch(x, z) * Math.min(1, (Math.abs(x) - 5.2) * 0.5 + (-2.6 - z) * 0.6 + 0.5);
      if (aussen > 0) y -= 1.15 * (1 - Math.exp(-aussen * 1.6)) + 0.15 * rausch(x * 1.4, z * 1.4) * Math.min(1, aussen);
      pos.setXYZ(i, x, Math.max(BODEN - 0.2, y), z);
    }
    g.computeVertexNormals(); W.weltUV(g, 2.6); W.gruppe.add(new THREE.Mesh(g, fels));
  }
  for (const [x, z, r, sy] of [[-6.6, -3.2, 0.9, 1.2], [6.9, -2.9, 0.8, 1.1], [-7.8, -0.6, 0.7, 1], [7.9, 0.3, 0.6, 1], [-3.8, -5.0, 0.7, 1], [3.6, -5.3, 0.55, 1]]) {
    const s = new THREE.Mesh(W.felsGeo(r, 0.3, 3, zw(1, 1.4), 0.7 * sy, zw(0.8, 1.1)), stein); s.position.set(x, z < -4 ? BODEN + 0.1 : -0.25, z); s.rotation.y = zw(0, 6.28); W.gruppe.add(s); }
  for (let i = 0; i < 12; i++) { const x = zw(-5.4, 5.4), z = zw(-3.2, -2.6); if (Math.abs(x) < 1.2) continue;
    const s = new THREE.Mesh(W.felsGeo(zw(0.06, 0.15), 0.35, 1), stein); s.position.set(x, 0, z); s.rotation.y = zw(0, 6.28); W.gruppe.add(s); }
  // ---- Bäume: nah gross und detailliert, weiter hinten einfacher; Fichtengruppe in der Mitte ----
  const nah = [[-9, -9, 15], [10.5, -10, 16], [-17, -13, 14], [18, -14, 15], [-4.5, -19, 13], [4, -22, 14], [-12, -24, 12], [14, -27, 13], [-23, -20, 14], [25, -22, 13]];
  for (const [x, z, h] of nah) N.laubbaum(x, z, { hoch: h, y: BODEN, tiefe: 3, dichte: 2.2, blatt: 1.35 });
  for (let i = 0; i < 34; i++) { const z = zw(-32, -68), x = zw(-55, 55); if (Math.abs(x - 3) < 7 && z > -40) continue; N.laubbaum(x, z, { hoch: zw(11, 17), y: BODEN, tiefe: 2, dichte: 2.6, blatt: 1.6, ab: 0.3 }); }
  for (let i = 0; i < 70; i++) N.laubbaum(zw(-85, 85), zw(-70, -115), { hoch: zw(13, 20), y: BODEN, tiefe: 1, dichte: 4, blatt: 2.4, ab: 0.12, aeste: 1.6 });   // ferner Waldrand
  for (let i = 0; i < 60; i++) N.busch(zw(-90, 90), zw(-45, -110), { y: BODEN, r: zw(2, 4) });   // Unterholz
  for (const [x, z, h] of [[0.5, -34, 14], [3.5, -36, 16], [6.2, -33, 12], [8.8, -37, 15], [-2.6, -38, 13]]) N.fichte(x, z, { hoch: h, y: BODEN });
  for (let i = 0; i < 18; i++) N.busch(zw(-30, 30), zw(-26, -31), { y: BODEN });
  for (let i = 0; i < 6; i++) N.busch(zw(-14, 14) + (i % 2 ? 9 : -9), zw(-7, -10), { y: BODEN, r: zw(0.6, 1) });
  // ---- Park: Bretterzaun, Picknicktische, Bänke, Hütte, Fahrradständer, Laterne, Baumstamm ----
  const bretter = W.foto('bretter', [1, 1], { rau: 0.9, farbe: '#a08a76' }), dunkel = W.foto('bretter', [1, 1], { rau: 0.9, farbe: '#5b4a3e' }), metall = new THREE.MeshStandardMaterial({ color: '#7c8288', roughness: 0.45, metalness: 0.6 });
  metall.userData.outlineParameters = { visible: false };
  const teile = new Map(); const kasten = (mat, w, h, d, x, y, z, ry = 0) => { const g = new THREE.BoxGeometry(w, h, d); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * Math.max(w, d) / 1.5, u.getY(i) * h / 1.5);
    g.rotateY(ry); g.translate(x, y, z); if (!teile.has(mat)) teile.set(mat, []); teile.get(mat).push(g); };
  for (let x = 6; x < 34; x += 0.16) kasten(dunkel, 0.15, 1.9 + 0.05 * Math.sin(x * 7), 0.04, x, BODEN + 0.95, -29.5);   // Bretterzaun
  for (const y of [0.4, 1.5]) kasten(dunkel, 28, 0.1, 0.08, 20, BODEN + y, -29.42);
  const tisch = (x, z, ry) => { const c = Math.cos(ry), s = Math.sin(ry), P = (dx, dz) => [x + dx * c + dz * s, z - dx * s + dz * c];
    for (const dz of [-0.35, -0.12, 0.12, 0.35]) { const [px, pz] = P(0, dz); kasten(bretter, 1.9, 0.05, 0.2, px, BODEN + 0.75, pz, ry); }
    for (const dz of [-0.75, 0.75]) for (const d2 of [-0.1, 0.1]) { const [px, pz] = P(0, dz + d2); kasten(bretter, 1.9, 0.04, 0.18, px, BODEN + 0.45, pz, ry); }
    for (const dx of [-0.75, 0.75]) for (const dz of [-0.55, 0.55]) { const [px, pz] = P(dx, dz); kasten(bretter, 0.08, 0.8, 0.08, px, BODEN + 0.4, pz, ry); } };
  tisch(-14, -17, 0.1); tisch(-9.5, -18.5, -0.15); tisch(-19, -16.5, 0.3);
  const bank = (x, z, ry) => { for (const dz of [-0.15, 0.0, 0.15]) kasten(bretter, 1.8, 0.04, 0.12, x, BODEN + 0.45, z + dz, ry); for (const dy of [0.7, 0.85]) kasten(bretter, 1.8, 0.1, 0.03, x, BODEN + dy, z - 0.24, ry);
    for (const dx of [-0.75, 0.75]) { kasten(metall, 0.05, 0.45, 0.4, x + dx, BODEN + 0.22, z, ry); kasten(metall, 0.05, 0.5, 0.05, x + dx, BODEN + 0.7, z - 0.24, ry); } };
  bank(-4, -12.6, 0); bank(13, -16.3, -0.2);
  // Hütte mit Ziegeldach
  { const x = 22, z = -42; kasten(bretter, 6, 2.6, 4, x, BODEN + 1.3, z); kasten(dunkel, 1.0, 1.9, 0.05, x - 1, BODEN + 0.95, z + 2.01); kasten(dunkel, 0.9, 0.7, 0.05, x + 1.6, BODEN + 1.6, z + 2.01);
    const dach = W.foto('dach_rot', [3, 2], { rau: 0.8, farbe: '#d58b78' }); for (const s of [-1, 1]) { const g = new THREE.BoxGeometry(6.8, 0.12, 2.75); g.rotateX(s * 0.55); g.translate(x, BODEN + 3.25, z + s * 1.16); W.gruppe.add(new THREE.Mesh(g, dach)); }
    const giebel = new THREE.Shape([new THREE.Vector2(-2, 0), new THREE.Vector2(2, 0), new THREE.Vector2(0, 1.25)]); for (const dx of [-3, 3]) { const g = new THREE.ShapeGeometry(giebel); g.rotateY(Math.PI / 2); g.translate(x + dx, BODEN + 2.6, z); W.gruppe.add(new THREE.Mesh(g, bretter)); } }
  // Fahrradständer (Bügel aus Rohr)
  for (let i = 0; i < 6; i++) { const x = 7 + i * 1.3, z = -19.5 - i * 0.25; const k = new THREE.CatmullRomCurve3([new THREE.Vector3(x - 0.35, BODEN, z), new THREE.Vector3(x - 0.35, BODEN + 0.7, z), new THREE.Vector3(x, BODEN + 0.85, z), new THREE.Vector3(x + 0.35, BODEN + 0.7, z), new THREE.Vector3(x + 0.35, BODEN, z)]);
    const g = new THREE.TubeGeometry(k, 16, 0.03, 6); if (!teile.has(metall)) teile.set(metall, []); teile.get(metall).push(g); }
  // Laterne
  { const x = -7, z = -21; kasten(metall, 0.1, 3.6, 0.1, x, BODEN + 1.8, z); kasten(metall, 0.35, 0.45, 0.35, x, BODEN + 3.75, z);
    const glas = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.35, 0.28), new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#7a6a3a', roughness: 0.3 })); glas.material.userData.outlineParameters = { visible: false }; glas.position.set(x, BODEN + 3.75, z); W.gruppe.add(glas); }
  for (const [mat, liste] of teile) { const g = W.opt.merge(liste.map(g => g.index ? g.toNonIndexed() : g), false); W.gruppe.add(new THREE.Mesh(g, mat)); }
  N.ast([new THREE.Vector3(-13, BODEN + 0.3, -9.5), new THREE.Vector3(-10.5, BODEN + 0.32, -10.4), new THREE.Vector3(-8.2, BODEN + 0.28, -11.6)], 0.32, 0.26, 12);   // umgestürzter Stamm
  N.fertig();
  // ---- Laub auf dem Felsen und fallende Blätter ----
  const blattTex = W.textur(64, 64, (g, w, h) => { g.translate(w / 2, h / 2); g.rotate(0.6); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-28, 0); g.quadraticCurveTo(0, -16, 28, 0); g.quadraticCurveTo(0, 16, -28, 0); g.fill(); g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-26, 0); g.lineTo(26, 0); g.stroke(); });
  const blattMat = new THREE.MeshStandardMaterial({ map: blattTex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 }); blattMat.userData.outlineParameters = { visible: false };
  const farben = ['#c0582a', '#d98c2b', '#e3b23c', '#9b4a24', '#b8742d', '#7a3b1e'].map(c => new THREE.Color(c)), o = new THREE.Object3D();
  { const n = 600, im = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.16, 0.16), blattMat, n);
    for (let i = 0; i < n; i++) { let x = zw(-7.2, 7.2), z = zw(-3.4, 2.4); if (Math.abs(x) < 4.8 && z > -2.4 && zw(0, 1) < 0.75) { x = zw(-7, 7); z = zw(-3.5, -2.6); }
      o.position.set(x, 0.008, z); o.rotation.set(-Math.PI / 2 + zw(-0.25, 0.25), 0, zw(0, 6.28)); o.scale.setScalar(zw(0.7, 1.4)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, farben[Math.floor(zw(0, farben.length))]); }
    W.gruppe.add(im); }
  const fallend = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.14, 0.14), blattMat, 40), fb = [];
  for (let i = 0; i < 40; i++) { fb.push({ x: zw(-14, 14), y: zw(0, 9), z: zw(-14, -2), v: zw(0.35, 0.7), p: zw(0, 6.28), w: zw(1, 2.5) }); fallend.setColorAt(i, farben[i % farben.length]); }
  fallend.frustumCulled = false; W.gruppe.add(fallend);
  const zuschauer = W.zuschauerPlaetze(8, -5.6, 5.6, -2.7, -3.2, 1.6);
  return { grenzen: [-4.9, 4.9], kamera: [-3.0, 3.0], himmel: '#bdb4a3', nebel: [30, 160], zuschauer,
    update(dt, info) {
      sky.folgen(info.kamera); W.vorneAktualisieren(info.kamera, [info.A, info.B]);
      for (let i = 0; i < fb.length; i++) { const b = fb[i]; b.y -= b.v * dt; b.p += b.w * dt; if (b.y < BODEN) { b.y = 9 + zw(0, 2); b.x = zw(-14, 14); }
        o.position.set(b.x + Math.sin(b.p) * 0.4, b.y, b.z); o.rotation.set(b.p, b.p * 0.7, 0); o.scale.setScalar(1); o.updateMatrix(); fallend.setMatrixAt(i, o.matrix); }
      fallend.instanceMatrix.needsUpdate = true;
    } };
}
