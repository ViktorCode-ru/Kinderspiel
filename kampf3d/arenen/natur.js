// Natur aus 3D-Objekten (Arenen 2.0): Laubbäume mit echten Ästen, Fichten, Büsche, Laubboden, Himmel.
// Alles wird im Code erzeugt (keine Fotos als Kulisse). Viele Teile werden zu wenigen Meshes zusammengefasst,
// damit es auch auf dem Handy flüssig bleibt: alle Stämme/Äste = 1 Mesh, alle Blätter = 1 InstancedMesh je Blattart.
export function natur(W) {
  const { THREE, zw } = W;
  const holz = [], blaetter = { laub: [], nadel: [], busch: [] };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  // ---- Ast: Röhre entlang einer Kurve, die dünner wird (UV: rundherum × entlang) ----
  function ast(punkte, r0, r1, rund = 6, laengsSeg = null) {
    const kurve = new THREE.CatmullRomCurve3(punkte), n = laengsSeg || Math.max(2, punkte.length * 2), pos = [], uv = [], idx = [];
    const fr = kurve.computeFrenetFrames(n, false), laenge = kurve.getLength();
    for (let i = 0; i <= n; i++) {
      const t = i / n, p = kurve.getPointAt(t), r = r0 + (r1 - r0) * t, N = fr.normals[i], B = fr.binormals[i];
      for (let j = 0; j <= rund; j++) { const a = j / rund * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
        pos.push(p.x + r * (c * N.x + s * B.x), p.y + r * (c * N.y + s * B.y), p.z + r * (c * N.z + s * B.z)); uv.push(j / rund * Math.max(1, r0 * 6), t * laenge / 1.2); }
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < rund; j++) { const a = i * (rund + 1) + j, b = a + rund + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    holz.push(g); return kurve;
  }
  const _o = new THREE.Object3D();
  function blatt(art, p, gr, farbe, kipp = 1) {   // eine Blattbüschel-Karte (Instanz)
    _o.position.copy(p); _o.rotation.set(zw(-1, 1) * kipp, zw(0, 6.28), zw(-1, 1) * kipp); _o.scale.setScalar(gr); _o.updateMatrix();
    blaetter[art].push([_o.matrix.clone(), farbe]);
  }

  // ---- Laubbaum im Herbst: Stamm, 2–3 Astebenen, Blattbüschel an den Spitzen ----
  function laubbaum(x, z, o = {}) {
    const h = o.hoch || zw(9, 15), r = o.dick || h * 0.022, farben = o.farben || ['#d9a032', '#e6b93f', '#c9781f', '#b5602a', '#9caa3c', '#e8c75a'],
      tiefe = o.tiefe ?? 3, dichte = o.dichte ?? 1, y0 = o.y ?? 0;
    const neig = V(zw(-0.25, 0.25), 1, zw(-0.25, 0.25)).normalize(), pts = [];
    for (let i = 0; i <= 5; i++) { const t = i / 5; pts.push(V(x + neig.x * h * t + zw(-0.15, 0.15) * t, y0 + h * 0.62 * t, z + neig.z * h * t * 0.5 + zw(-0.15, 0.15) * t)); }
    pts[0].y = y0 - 0.3;
    const stamm = ast(pts, r, r * 0.45, 8);
    const kinder = (kurve, rStart, laenge, stufe) => {
      const n = stufe === 1 ? Math.round(zw(5, 7) * (o.aeste || 1)) : Math.round(zw(2, 4));
      for (let i = 0; i < n; i++) {
        const t = stufe === 1 ? zw(o.ab ?? 0.45, 1) : zw(0.3, 0.95), p = kurve.getPointAt(t), tan = kurve.getTangentAt(t);
        const seite = V(zw(-1, 1), 0, zw(-1, 1)).normalize(), dir = tan.clone().multiplyScalar(stufe === 1 ? 0.9 : 0.6).add(seite.multiplyScalar(stufe === 1 ? 0.9 : 1)).add(V(0, zw(0.1, 0.5), 0)).normalize();
        const L = laenge * zw(0.6, 1), q = [p.clone()];
        for (let k = 1; k <= 3; k++) { const s = k / 3; q.push(p.clone().addScaledVector(dir, L * s).add(V(zw(-0.2, 0.2), -0.12 * L * s * s + zw(-0.1, 0.25), zw(-0.2, 0.2)))); }
        const rr = rStart * zw(0.45, 0.6), kk = ast(q, rr, rr * 0.3, stufe === 1 ? 6 : 4, 4);
        if (stufe < tiefe) kinder(kk, rr, L * 0.55, stufe + 1);
        // Blätter an den äusseren Ästen
        if (stufe >= tiefe - 1) { const m = Math.round((stufe === tiefe ? 7 : 3) * dichte);
          for (let b = 0; b < m; b++) { const tp = kk.getPointAt(zw(0.35, 1)); blatt('laub', tp.add(V(zw(-0.5, 0.5), zw(-0.3, 0.5), zw(-0.5, 0.5))), zw(1.1, 1.8) * (o.blatt || 1), farben[Math.floor(zw(0, farben.length))]); } }
      }
    };
    kinder(stamm, r, h * 0.42, 1);
  }

  // ---- Fichte: Stamm und Etagen aus Zweig-Karten ----
  function fichte(x, z, o = {}) {
    const h = o.hoch || zw(10, 16), y0 = o.y ?? 0; ast([V(x, y0 - 0.3, z), V(x, y0 + h * 0.5, z), V(x, y0 + h, z)], h * 0.018, 0.02, 6);
    const etagen = Math.round(h * 2.2);
    for (let e = 0; e < etagen; e++) { const t = e / etagen, y = y0 + h * (0.18 + 0.82 * t), R = (1 - t) * h * 0.24 + 0.25, n = Math.max(3, Math.round(R * 4.5));
      for (let i = 0; i < n; i++) { const a = i / n * 6.28 + zw(0, 0.6), rr = R * zw(0.55, 1);
        _o.position.set(x + Math.cos(a) * rr * 0.5, y - rr * 0.18, z + Math.sin(a) * rr * 0.5); _o.rotation.set(0, -a, -0.45 - t * 0.2); _o.rotateX(zw(-0.4, 0.4));
        _o.scale.set(rr, rr * 0.55, 1); _o.updateMatrix(); blaetter.nadel.push([_o.matrix.clone(), new THREE.Color().setHSL(0.36, 0.3, zw(0.28, 0.45))]); } }
  }
  function busch(x, z, o = {}) {
    const r = o.r || zw(0.8, 1.5), farben = o.farben || ['#6f8a2e', '#8c9a35', '#b08a2a', '#5f7a2a'], y0 = o.y ?? 0;
    for (let i = 0; i < Math.round(r * 14); i++) { const a = zw(0, 6.28), d = zw(0, r);
      blatt('busch', V(x + Math.cos(a) * d, y0 + zw(0.2, r * 1.1) * (1 - d / r * 0.5), z + Math.sin(a) * d * 0.7), zw(0.7, 1.1), farben[Math.floor(zw(0, farben.length))], 1.4); }
  }

  // ---- Texturen (im Code gezeichnet) ----
  function blattBild() {   // Büschel aus Buchen-/Ahornblättern, hell (wird je Instanz eingefärbt)
    return W.textur(256, 256, (g, w, h) => {
      for (let i = 0; i < 46; i++) { const x = 30 + Math.random() * 196, y = 30 + Math.random() * 196, l = 16 + Math.random() * 14, a = Math.random() * 6.28, hell = 170 + Math.random() * 85;
        g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = `rgb(${hell},${hell},${hell * 0.92})`;
        g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(-l * 0.2, -l * 0.55, l, 0); g.quadraticCurveTo(-l * 0.2, l * 0.55, -l, 0); g.fill();
        g.strokeStyle = `rgba(60,40,20,0.35)`; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-l, 0); g.lineTo(l * 0.9, 0); g.stroke();
        for (let v = -0.6; v < 0.8; v += 0.3) { g.beginPath(); g.moveTo(l * v, 0); g.lineTo(l * (v + 0.25), -l * 0.3); g.moveTo(l * v, 0); g.lineTo(l * (v + 0.25), l * 0.3); g.stroke(); }
        g.restore(); }
      g.strokeStyle = 'rgba(70,50,30,0.8)'; g.lineWidth = 2.5; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + (Math.random() - 0.5) * 200, 128 + (Math.random() - 0.5) * 200); g.stroke(); }
    });
  }
  function nadelBild() {   // Fichtenzweig von der Seite
    return W.textur(256, 128, (g, w, h) => {
      g.strokeStyle = '#3b2a1c'; g.lineWidth = 3; g.beginPath(); g.moveTo(4, 64); g.lineTo(250, 64); g.stroke();
      for (let i = 0; i < 520; i++) { const t = Math.random(), x = 6 + t * 240, l = (1 - t * 0.6) * (8 + Math.random() * 46), a = (Math.random() < 0.5 ? -1 : 1) * (0.4 + Math.random() * 1.0);
        g.strokeStyle = `hsl(${120 + Math.random() * 30},${30 + Math.random() * 25}%,${12 + Math.random() * 22}%)`; g.lineWidth = 1.6;
        g.beginPath(); g.moveTo(x, 64); g.lineTo(x + Math.cos(a) * l * 0.5, 64 + Math.sin(a) * l); g.stroke(); }
    });
  }
  function laubBoden(px = 1024) {   // Boden voller Herbstlaub (kachelbar)
    const t = W.textur(px, px, (g, w, h) => {
      g.fillStyle = '#5a3a22'; g.fillRect(0, 0, w, h);
      const farben = ['#8a3d1c', '#a24a1e', '#b8642a', '#c97f2e', '#d9a03a', '#7a3418', '#6b4a28', '#a8862e', '#c45a24'];
      for (let i = 0; i < 4200; i++) { const x = Math.random() * w, y = Math.random() * h, l = 6 + Math.random() * 12, a = Math.random() * 6.28;
        for (const [dx, dy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) { if (x + dx < -20 || x + dx > w + 20 || y + dy < -20 || y + dy > h + 20) continue;
          g.save(); g.translate(x + dx, y + dy); g.rotate(a); g.fillStyle = farben[i % farben.length]; g.globalAlpha = 0.85 + Math.random() * 0.15;
          g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(0, -l * 0.6, l, 0); g.quadraticCurveTo(0, l * 0.6, -l, 0); g.fill();
          g.globalAlpha = 0.3; g.strokeStyle = '#3a2210'; g.lineWidth = 1; g.beginPath(); g.moveTo(-l, 0); g.lineTo(l, 0); g.stroke(); g.restore(); } }
    }, [1, 1]);
    return t;
  }
  function himmel(farbeOben = '#c9ccd1', farbeUnten = '#e9e2d6') {   // bedeckter Herbsthimmel mit weichen Wolken
    const t = W.textur(1024, 512, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, farbeOben); gr.addColorStop(0.55, farbeUnten); gr.addColorStop(1, farbeUnten); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 260; i++) { const x = Math.random() * w, y = Math.random() * h * 0.5, r = 20 + Math.random() * 70; const rg = g.createRadialGradient(x, y, 0, x, y, r);
        const c = Math.random() < 0.5 ? '255,255,255' : '150,150,158'; rg.addColorStop(0, `rgba(${c},0.18)`); rg.addColorStop(1, `rgba(${c},0)`); g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2); }
    });
    const m = new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false }); m.userData.outlineParameters = { visible: false };
    const s = new THREE.Mesh(new THREE.SphereGeometry(160, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), m); s.renderOrder = -10; s.frustumCulled = false; W.gruppe.add(s);
    s.folgen = k => s.position.set(k.position.x, 0, k.position.z); return s;
  }

  // ---- Zum Schluss: alles zu wenigen Meshes zusammenfassen ----
  function fertig(o = {}) {
    if (holz.length) { const g = W.opt.merge(holz, false); const m = new THREE.Mesh(g, W.foto('rinde', [1, 1], { rau: 1, farbe: o.rinde || '#d6cdc2' })); W.gruppe.add(m); }
    const mache = (liste, bild, extra = {}) => { if (!liste.length) return;
      const mat = new THREE.MeshStandardMaterial({ map: bild, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.85, ...extra }); mat.userData.outlineParameters = { visible: false };
      const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), mat, liste.length), c = new THREE.Color();
      liste.forEach(([m, f], i) => { im.setMatrixAt(i, m); im.setColorAt(i, f.isColor ? f : c.set(f)); }); im.frustumCulled = false; W.gruppe.add(im); return im; };
    const bb = blattBild(); mache(blaetter.laub, bb); mache(blaetter.busch, bb); mache(blaetter.nadel, nadelBild());
  }
  return { ast, laubbaum, fichte, busch, laubBoden, himmel, fertig, blatt };
}
