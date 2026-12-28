// Werkzeug für die 3D-Arenen (Phase 8): einfache Formen im Toon-Look der Figuren, ohne Dateien zu laden.
// Koordinaten in Metern: die Kämpfer stehen auf y = 0, z = 0 und bewegen sich entlang x; die Kamera schaut aus +z.
export const ARENEN_LISTE = ['schulhof', 'ringerhalle', 'boxring', 'felsen', 'rennbahn', 'dach', 'lehrerzimmer'];
export const ARENA_STIL = { ringer: 'ringerhalle', kickboxer: 'boxring', kungfu: 'felsen', flitzer: 'rennbahn', luft: 'dach' };

export function arenaWerkzeug(THREE, gruppe, opt) {
  const mats = new Map(), vorne = [];
  let saat = 12345;
  const zufall = () => { saat = (saat * 16807) % 2147483647; return (saat - 1) / 2147483646; };   // gleich auf jedem Gerät
  const zw = (a, b) => a + zufall() * (b - a);
  function toon(farbe, extra = {}) {
    const key = farbe + JSON.stringify(extra); if (!extra.neu && mats.has(key)) return mats.get(key);
    const m = new THREE.MeshToonMaterial({ color: new THREE.Color(farbe), gradientMap: opt.stufen, ...Object.fromEntries(Object.entries(extra).filter(([k]) => k !== 'neu' && k !== 'umriss')) });
    if (extra.umriss === false) m.userData.outlineParameters = { visible: false };
    mats.set(key, m); return m;
  }
  function setze(mesh, x = 0, y = 0, z = 0, o = {}) {
    mesh.position.set(x, y, z); if (o.ry) mesh.rotation.y = o.ry; if (o.rx) mesh.rotation.x = o.rx; if (o.rz) mesh.rotation.z = o.rz;
    if (o.umriss === false) mesh.material.userData.outlineParameters = { visible: false };
    (o.in || gruppe).add(mesh); return mesh;
  }
  const box = (w, h, d, farbe, x, y, z, o = {}) => setze(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), o.mat || toon(farbe, o.umriss === false ? { umriss: false } : {})), x, y + h / 2, z, o);
  const zyl = (r1, r2, h, farbe, x, y, z, o = {}) => setze(new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, o.seg || 16), o.mat || toon(farbe)), x, y + h / 2, z, o);
  const kugel = (r, farbe, x, y, z, o = {}) => setze(new THREE.Mesh(new THREE.SphereGeometry(r, o.seg || 18, Math.max(8, (o.seg || 18) * 0.6 | 0)), o.mat || toon(farbe)), x, y, z, o);
  const ring = (r, dicke, farbe, x, y, z, o = {}) => setze(new THREE.Mesh(new THREE.TorusGeometry(r, dicke, 8, 28), o.mat || toon(farbe)), x, y, z, o);
  function ebene(w, d, farbe, x, y, z, o = {}) {   // waagrecht (Boden), ohne Umriss
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), o.mat || toon(farbe, { umriss: false })); m.rotation.x = -Math.PI / 2;
    m.material.userData.outlineParameters = { visible: false }; m.position.set(x, y, z); (o.in || gruppe).add(m); return m;
  }
  function wand(w, h, farbe, x, y, z, o = {}) {   // senkrecht, schaut nach +z
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), o.mat || toon(farbe, { umriss: false })); m.material.userData.outlineParameters = { visible: false };
    m.position.set(x, y + h / 2, z); if (o.ry) m.rotation.y = o.ry; (o.in || gruppe).add(m); return m;
  }
  function textur(bw, bh, malen, wdh) {   // Canvas-Bild als Textur
    const c = document.createElement('canvas'); c.width = bw; c.height = bh; const g = c.getContext('2d'); malen(g, bw, bh);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    if (wdh) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...wdh); } return t;
  }
  const bildMat = (tex, o = {}) => { const m = new THREE.MeshToonMaterial({ map: tex, gradientMap: opt.stufen, transparent: !!o.transparent, alphaTest: o.alphaTest || 0, side: o.doppelt ? THREE.DoubleSide : THREE.FrontSide }); if (o.umriss === false) m.userData.outlineParameters = { visible: false }; return m; };
  function schild(text, w, h, o = {}) {   // Schild mit Schrift (Schulname …)
    const px = 256, tex = textur(Math.round(px * w / h), px, (g, W, H) => {
      g.fillStyle = o.grund || '#1565c0'; g.fillRect(0, 0, W, H); g.strokeStyle = o.rand || '#0d3c80'; g.lineWidth = H * 0.08; g.strokeRect(0, 0, W, H);
      let fs = H * (o.gross || 0.62); g.font = `900 ${fs}px system-ui, sans-serif`; while (g.measureText(text).width > W * 0.9 && fs > 10) { fs *= 0.92; g.font = `900 ${fs}px system-ui, sans-serif`; }
      g.fillStyle = o.schrift || '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, W / 2, H * 0.54);
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), bildMat(tex, { umriss: false })); return m;
  }
  const teil = (x = 0, y = 0, z = 0, o = {}) => { const g = new THREE.Group(); g.position.set(x, y, z); if (o.ry) g.rotation.y = o.ry; (o.in || gruppe).add(g); return g; };
  // Häufige Dinge
  function baum(x, z, s = 1, o = {}) {
    const g = teil(x, 0, z, o); zyl(0.12 * s, 0.17 * s, 1.5 * s, '#7b5236', 0, 0, 0, { in: g });
    const gr = o.farbe || ['#4caf50', '#43a047', '#66bb6a'][Math.floor(zufall() * 3)];
    kugel(0.85 * s, gr, 0, 1.9 * s, 0, { in: g }); kugel(0.62 * s, gr, 0.5 * s, 1.55 * s, 0.2 * s, { in: g }); kugel(0.6 * s, gr, -0.45 * s, 1.7 * s, -0.1 * s, { in: g }); return g;
  }
  function bank(x, z, o = {}) {
    const g = teil(x, 0, z, o); box(1.6, 0.06, 0.36, '#c58b4f', 0, 0.42, 0, { in: g }); box(1.6, 0.3, 0.05, '#c58b4f', 0, 0.55, -0.17, { in: g });
    for (const sx of [-0.65, 0.65]) box(0.06, 0.42, 0.3, '#5d6470', sx, 0, 0, { in: g }); return g;
  }
  function zaun(x0, x1, z, h = 2, o = {}) {   // Maschendraht zwischen Pfosten
    const tex = textur(128, 128, (g, W) => { g.strokeStyle = o.draht || 'rgba(110,120,135,0.95)'; g.lineWidth = 5; for (let i = -W; i < 2 * W; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + W, W); g.stroke(); g.beginPath(); g.moveTo(i + W, 0); g.lineTo(i, W); g.stroke(); } }, [(x1 - x0) / 0.8, h / 0.8]);
    const netz = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, h), bildMat(tex, { transparent: true, alphaTest: 0.3, umriss: false, doppelt: true }));
    netz.position.set((x0 + x1) / 2, h / 2, z); gruppe.add(netz);
    for (let x = x0; x <= x1 + 1e-6; x += o.abstand || 2.5) zyl(0.05, 0.05, h + 0.1, o.pfosten || '#607080', x, 0, z, { seg: 8 });
    box(x1 - x0, 0.06, 0.06, o.pfosten || '#607080', (x0 + x1) / 2, h, z); return netz;
  }
  function vorn(obj) { vorne.push(obj); obj.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; } }); return obj; }   // vorne an der Kamera: wird durchsichtig, wenn es einen Kämpfer verdeckt
  const _v = new THREE.Vector3(), _w = new THREE.Vector3();
  function vorneAktualisieren(kamera, figs) {
    for (const o of vorne) {
      _v.setFromMatrixPosition(o.matrixWorld).project(kamera); let deck = false;
      for (const k of figs) { _w.set(k.x, 0.6, 0).project(kamera); if (Math.abs(_v.x - _w.x) < 0.22) deck = true; }
      const ziel = deck ? 0.3 : 1; o.traverse(m => { if (m.isMesh) m.material.opacity += (ziel - m.material.opacity) * 0.15; });
    }
  }
  function zuschauerPlaetze(n, x0, x1, z0, z1, luecke = 0) {   // gleichmässig verteilt mit etwas Zufall, Mitte optional frei
    const l = []; for (let i = 0; i < n; i++) { let x = x0 + (x1 - x0) * (i + 0.15 + 0.7 * zufall()) / n; if (Math.abs(x) < luecke) x = Math.sign(x || 1) * (luecke + zufall() * 0.6); l.push([x, zw(z0, z1), 0]); }
    return l;
  }
  // Kleinkram in Mengen (Steinchen, Gras, Laub …): viele kleine Teile werden zu einem Körper zusammengefügt, damit es schnell bleibt
  function sammel(farbe, o = {}) {
    const liste = [], _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
    return {
      add(geo, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
        _m.compose(new THREE.Vector3(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
        const g = (geo.index ? geo.toNonIndexed() : geo.clone()); for (const n of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(n)) g.deleteAttribute(n);
        g.applyMatrix4(_m); liste.push(g);
      },
      fertig() { if (!liste.length || !opt.merge) return null; const m = new THREE.Mesh(opt.merge(liste), o.mat || toon(farbe, o.umriss === false ? { umriss: false } : {}));
        if (o.umriss === false) m.material.userData.outlineParameters = { visible: false }; (o.in || gruppe).add(m); return m; },
    };
  }
  const GEO = { stein: new THREE.DodecahedronGeometry(1, 0), halm: new THREE.ConeGeometry(1, 1, 4, 1), kugel: new THREE.SphereGeometry(1, 8, 6), blatt: new THREE.PlaneGeometry(1, 1), scheibe: new THREE.CircleGeometry(1, 14) };
  GEO.halm.translate(0, 0.5, 0); GEO.blatt.rotateX(-Math.PI / 2); GEO.scheibe.rotateX(-Math.PI / 2);
  // Steinchen: n Stück in einem Rechteck (x0..x1, z0..z1), flach liegend, mehrere Grautöne
  function steinchen(n, x0, x1, z0, z1, farben = ['#9e9e9e', '#bdbdbd', '#8d8d8d', '#c7b9a6'], gr = [0.025, 0.07], y = 0) {
    const s = farben.map(f => sammel(f)); for (let i = 0; i < n; i++) { const r = zw(gr[0], gr[1]); s[i % s.length].add(GEO.stein, zw(x0, x1), y + r * 0.25, zw(z0, z1), zw(0, 3), zw(0, 3), 0, r, r * 0.55, r * zw(0.8, 1.2)); }
    s.forEach(x => x.fertig());
  }
  // Grasbüschel an Stellen [x, z] (oder zufällig im Rechteck), Halme leicht geneigt
  function gras(stellen, o = {}) {
    const s = (o.farben || ['#7cb342', '#689f38', '#9ccc65']).map(f => sammel(f, { umriss: false }));
    stellen.forEach(([x, z], j) => { const n = o.halme || 7, h = o.hoch || 0.22; for (let i = 0; i < n; i++) { const a = i / n * 6.28 + zw(0, 0.6);
      s[(i + j) % s.length].add(GEO.halm, x + Math.cos(a) * 0.03, o.y || 0, z + Math.sin(a) * 0.03, Math.sin(a) * zw(0.15, 0.5), 0, -Math.cos(a) * zw(0.15, 0.5), zw(0.012, 0.02), h * zw(0.55, 1.1), zw(0.012, 0.02)); } });
    s.forEach(x => x.fertig());
    if (o.blumen) { const b = o.blumen.map(f => sammel(f)), st = sammel('#558b2f', { umriss: false }); stellen.forEach(([x, z], j) => { if (zufall() < 0.4) { const yy = (o.hoch || 0.22) * zw(0.9, 1.3); st.add(GEO.halm, x, o.y || 0, z, 0, 0, 0, 0.008, yy, 0.008); b[j % b.length].add(GEO.kugel, x, (o.y || 0) + yy, z, 0, 0, 0, 0.035); } }); b.forEach(x => x.fertig()); st.fertig(); }
  }
  const zufallsStellen = (n, x0, x1, z0, z1) => Array.from({ length: n }, () => [zw(x0, x1), zw(z0, z1)]);
  const randStellen = (n, x0, x1, z, streu = 0.08) => Array.from({ length: n }, (_, i) => [x0 + (x1 - x0) * (i + zufall()) / n, z + zw(-streu, streu)]);
  function flecken(stellen, farbe, gr = [0.2, 0.5], o = {}) {   // flache Flecken: Moos, Pfützen, Ölflecken
    const m = o.mat || new THREE.MeshBasicMaterial({ color: new THREE.Color(farbe), transparent: true, opacity: o.deck ?? 0.55, depthWrite: false }); m.userData.outlineParameters = { visible: false };
    const s = sammel(null, { mat: m, umriss: false }); for (const [x, z] of stellen) { const r = zw(gr[0], gr[1]); s.add(GEO.scheibe, x, (o.y || 0) + 0.004, z, 0, zw(0, 3), 0, r, 1, r * zw(0.5, 0.9)); } const me = s.fertig(); if (me) me.renderOrder = 2; return me;
  }
  function laub(stellen, farben = ['#e65100', '#f9a825', '#bf360c', '#ffb300'], y = 0) {
    const s = farben.map(f => sammel(f, { umriss: false, mat: Object.assign(toon(f, { umriss: false, side: THREE.DoubleSide, neu: true })) }));
    stellen.forEach(([x, z], i) => s[i % s.length].add(GEO.blatt, x, y + 0.006 + zufall() * 0.004, z, 0, zw(0, 6), 0, zw(0.08, 0.14), 1, zw(0.05, 0.09))); s.forEach(x => x.fertig());
  }
  function bodenBild(w, d, x, z, malen, px = 512, y = 0.005) {   // Kreidezeichnungen, Markierungen, Risse: durchsichtiges Bild auf dem Boden
    const t = textur(px, Math.round(px * d / w), malen); const m = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }); m.userData.outlineParameters = { visible: false };
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); p.rotation.x = -Math.PI / 2; p.position.set(x, y, z); p.renderOrder = 3; gruppe.add(p); return p;
  }
  function wandBild(w, h, x, y, z, malen, o = {}) {   // Plakat, Uhr, Schild an der Wand
    const t = textur(o.px || 256, Math.round((o.px || 256) * h / w), malen); const m = bildMat(t, { umriss: false, transparent: !!o.transparent });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); if (o.ry) p.rotation.y = o.ry; gruppe.add(p); return p;
  }
  return { THREE, gruppe, toon, zuschauerPlaetze, sammel, GEO, steinchen, gras, zufallsStellen, randStellen, flecken, laub, bodenBild, wandBild, box, zyl, kugel, ring, ebene, wand, textur, bildMat, schild, teil, baum, bank, zaun, vorn, vorneAktualisieren, zufall, zw, schulname: opt.schulname, text: k => (opt.T ? opt.T(k) : k), opt };
}
