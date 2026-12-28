// Lehrerzimmer (Phase 8d): Kampf gegen die Lehrer. Zu Beginn rutschen Tische und Stühle an die Wände und machen Platz.
// Kaffeemaschine, Kopierer, Pinnwand mit Stundenplan, Hefte, Pflanze; Mitschüler schauen durch Fenster und Tür.
export function baue(W) {
  const { THREE, box, zyl, kugel, ebene, wand, textur, bildMat, schild, teil, vorn, zw } = W;
  const ZW = -4.6;   // Rückwand
  const boden = textur(128, 128, (g, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#c9b18b' : '#d6c09b'; g.fillRect(i * 16, j * 16, 16, 16); } }, [24, 12]);
  ebene(40, 20, null, 0, 0, -2, { mat: bildMat(boden, { umriss: false }) });
  const wandTex = textur(256, 256, (g, w, h) => { g.fillStyle = '#dfe9d6'; g.fillRect(0, 0, w, h); g.fillStyle = '#b9cbb0'; g.fillRect(0, h * 0.7, w, h * 0.3); g.fillStyle = '#8fa886'; g.fillRect(0, h * 0.69, w, 4); }, [6, 1]);
  // Rückwand mit Fensterloch (draussen: Himmel und Schulhof) und Türöffnung rechts
  const wm = bildMat(wandTex, { umriss: false });
  wand(15.8, 6, null, -12.6, 0, ZW, { mat: wm }); wand(3.6, 6, null, 3.3, 0, ZW, { mat: wm }); wand(15.4, 6, null, 14.0, 0, ZW, { mat: wm });
  wand(6.2, 1.0, null, -1.6, 0, ZW, { mat: wm }); wand(6.2, 3.1, null, -1.6, 2.9, ZW, { mat: wm });   // unter und über dem Fenster
  wand(1.2, 2.6, null, 5.7, 3.4, ZW, { mat: wm });   // über der Tür
  // Fensterrahmen (Fenster von x −4.7 bis 1.5, y 1.0 … 2.9)
  for (const x of [-4.7, -1.6, 1.5]) box(0.1, 1.9, 0.12, '#ffffff', x, 1.0, ZW); for (const y of [1.0, 2.9]) box(6.3, 0.1, 0.12, '#ffffff', -1.6, y - 0.05, ZW);
  box(6.5, 0.08, 0.35, '#eeeeee', -1.6, 0.95, ZW + 0.15);   // Fensterbank
  // draussen
  wand(60, 20, '#a9dcff', 0, -2, -14); ebene(60, 10, '#9a9aa6', 0, -0.02, -9.5); W.baum(-3, -9, 1.2); W.baum(2.5, -11, 1.4); W.zaun(-14, 14, -7.5, 1.6);
  // Tür (offen) mit Türrahmen und Schild
  box(0.12, 3.4, 0.14, '#8d6e63', 5.12, 0, ZW); box(0.12, 3.4, 0.14, '#8d6e63', 6.28, 0, ZW); box(1.28, 0.12, 0.14, '#8d6e63', 5.7, 3.34, ZW);
  { const tuer = box(1.05, 3.25, 0.06, '#a1887f', 0, 0, 0, { in: teil(6.25, 0, ZW + 0.03, { ry: -1.2 }) }); tuer.position.x = -0.52; }
  ebene(1.1, 4, '#cfd8dc', 5.7, 0.001, ZW - 2);   // Gang draussen
  const sch = schild(W.text('d3.lehrerzimmer'), 2.0, 0.38, { grund: '#ffffff', rand: '#455a64', schrift: '#263238', gross: 0.55 }); sch.position.set(5.7, 3.8, ZW + 0.08); W.gruppe.add(sch);
  // Seitenwände
  for (const sx of [-1, 1]) wand(16, 6, null, sx * 8.5, 0, 2, { mat: wm, ry: -sx * Math.PI / 2 });
  box(17, 0.2, 14, '#f5f5f5', 0, 5.9, -1.5, { umriss: false });   // Decke
  for (const x of [-4, 0, 4]) box(1.6, 0.06, 0.6, '#fffde7', x, 5.84, -1.5, { umriss: false });
  // Einrichtung an den Wänden
  { const g = teil(-7.0, 0, -3.9); box(2.6, 0.9, 0.7, '#8d6e63', 0, 0, 0, { in: g }); box(2.7, 0.06, 0.8, '#d7ccc8', 0, 0.9, 0, { in: g });   // Küchenzeile
    box(0.45, 0.6, 0.4, '#37474f', -0.7, 0.96, 0, { in: g }); box(0.25, 0.12, 0.1, '#ef5350', -0.7, 1.35, 0.2, { in: g }); zyl(0.07, 0.06, 0.12, '#ffffff', -0.5, 0.96, 0.1, { in: g, seg: 10 });
    for (let i = 0; i < 4; i++) zyl(0.05, 0.045, 0.1, ['#e53935', '#fdd835', '#1e88e5', '#43a047'][i], 0.2 + i * 0.18, 0.96, 0.15, { in: g, seg: 10 }); }
  { const g = teil(7.2, 0, -3.6); box(1.0, 1.0, 0.8, '#eceff1', 0, 0, 0, { in: g }); box(1.0, 0.12, 0.8, '#90a4ae', 0, 1.0, 0, { in: g }); box(0.6, 0.04, 0.5, '#455a64', 0, 1.12, 0, { in: g }); box(0.3, 0.05, 0.05, '#66bb6a', 0.3, 0.85, 0.42, { in: g }); }
  const pinn = textur(384, 256, (g, w, h) => { g.fillStyle = '#c49a6c'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.fillRect(20, 20, 200, 150);
    const fa = ['#ef9a9a', '#90caf9', '#a5d6a7', '#fff59d', '#ce93d8']; for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) { g.fillStyle = fa[(r * 2 + c) % 5]; g.fillRect(26 + c * 38, 26 + r * 28, 34, 24); }
    for (const [x, y, f] of [[240, 30, '#fff59d'], [300, 60, '#80deea'], [250, 130, '#f48fb1'], [320, 170, '#c5e1a5']]) { g.fillStyle = f; g.fillRect(x, y, 50, 50); g.fillStyle = '#e53935'; g.beginPath(); g.arc(x + 25, y + 5, 5, 0, 7); g.fill(); } });
  { const p = new THREE.Mesh(new THREE.PlaneGeometry(3, 2), bildMat(pinn, { umriss: false })); p.position.set(-7.0 + 4.0, 3.1, ZW + 0.04); W.gruppe.add(p); }
  { const g = teil(-7.6, 0, -1.2); zyl(0.28, 0.22, 0.5, '#bf6f3c', 0, 0, 0, { in: g }); for (let i = 0; i < 6; i++) { const b = kugel(0.3, '#43a047', zw(-0.25, 0.25), zw(0.7, 1.2), zw(-0.2, 0.2), { in: g }); b.scale.y = 1.4; } }
  for (const [x, z, n] of [[-7.1, -3.8, 4], [6.9, -3.5, 3]]) for (let i = 0; i < n; i++) box(0.32, 0.05, 0.24, ['#1e88e5', '#e53935', '#fdd835', '#43a047'][i % 4], x + 0.6 * (x < 0 ? 1 : -1), 0.96 + (x < 0 ? 0 : 0.21) + i * 0.05, z, { ry: zw(-0.3, 0.3) });
  // Uhr, Garderobe mit Jacken, Bücherregal, Heizung unter dem Fenster, Kinderzeichnungen
  W.wandBild(0.8, 0.8, 1.9, 4.2, ZW + 0.05, (g, w, h) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.46, 0, 7); g.fill(); g.strokeStyle = '#263238'; g.lineWidth = 9; g.stroke(); g.lineCap = 'round'; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2, h * 0.24); g.moveTo(w / 2, h / 2); g.lineTo(w * 0.7, h * 0.62); g.stroke(); }, { transparent: true });
  { const g = teil(-8.3, 0, -0.6, { ry: Math.PI / 2 }); box(1.6, 0.06, 0.08, '#8d6e63', 0, 1.8, 0, { in: g }); for (const [x, f] of [[-0.5, '#e53935'], [0, '#1e88e5'], [0.5, '#fbc02d']]) { box(0.42, 0.75, 0.16, f, x, 1.05, 0.06, { in: g }); } }
  { const g = teil(8.25, 0, -1.2, { ry: -Math.PI / 2 }); box(1.8, 2.2, 0.4, '#a1887f', 0, 0, 0, { in: g }); for (let r = 0; r < 4; r++) { box(1.7, 0.04, 0.38, '#8d6e63', 0, 0.1 + r * 0.53, 0.01, { in: g }); for (let b = 0; b < 9; b++) box(0.12, 0.34 + (b % 3) * 0.05, 0.28, ['#e53935', '#1e88e5', '#43a047', '#fdd835', '#8e24aa'][(b + r) % 5], -0.75 + b * 0.16, 0.14 + r * 0.53, 0.05, { in: g }); } }
  box(5.6, 0.6, 0.12, '#eceff1', -1.6, 0.25, ZW + 0.1); for (let x = -4.3; x < 1.2; x += 0.22) box(0.06, 0.55, 0.14, '#cfd8dc', x, 0.27, ZW + 0.12);
  for (const [x, f] of [[3.0, '#fff59d'], [3.9, '#b3e5fc']]) W.wandBild(0.75, 0.55, x, 2.2, ZW + 0.04, (g, w, h) => { g.fillStyle = f; g.fillRect(0, 0, w, h); g.fillStyle = '#fdd835'; g.beginPath(); g.arc(w * 0.75, h * 0.25, 22, 0, 7); g.fill(); g.fillStyle = '#43a047'; g.fillRect(0, h * 0.72, w, h * 0.28); g.fillStyle = '#e53935'; g.fillRect(w * 0.2, h * 0.42, w * 0.25, h * 0.3); g.beginPath(); g.moveTo(w * 0.15, h * 0.42); g.lineTo(w * 0.325, h * 0.22); g.lineTo(w * 0.5, h * 0.42); g.fill(); });
  // Möbel: stehen am Anfang im Raum und rutschen zur Seite (Tische, Stühle)
  const moebel = [];
  const tisch = (x, z) => { const g = teil(x, 0, z); box(1.6, 0.06, 0.9, '#bcaaa4', 0, 0.74, 0, { in: g }); for (const [a, b] of [[-0.7, -0.35], [0.7, -0.35], [-0.7, 0.35], [0.7, 0.35]]) box(0.06, 0.74, 0.06, '#78909c', a, 0, b, { in: g });
    box(0.3, 0.04, 0.22, '#ffffff', zw(-0.4, 0.4), 0.8, zw(-0.2, 0.2), { in: g, ry: zw(-0.5, 0.5) }); zyl(0.05, 0.045, 0.1, '#ffca28', zw(-0.5, 0.5), 0.8, 0.1, { in: g, seg: 10 }); return g; };
  const stuhl = (x, z, ry) => { const g = teil(x, 0, z, { ry }); box(0.45, 0.05, 0.45, '#5c6bc0', 0, 0.45, 0, { in: g }); box(0.45, 0.45, 0.05, '#5c6bc0', 0, 0.5, -0.2, { in: g });
    for (const [a, b] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) box(0.04, 0.45, 0.04, '#90a4ae', a, 0, b, { in: g }); return g; };
  const plan = [   // [Teil, Start x, Start z, Ziel x, Ziel z]
    [tisch(0, 0), -0.9, -0.2, -5.3, -3.4], [tisch(0, 0), 0.9, 0.2, 3.6, -3.5],
    [stuhl(0, 0, 0.3), -1.6, 0.9, -6.4, -2.2], [stuhl(0, 0, -0.4), 1.5, 1.0, 6.3, -2.0], [stuhl(0, 0, 2.8), -0.3, -1.1, -2.8, -3.9], [stuhl(0, 0, 3.4), 0.6, -1.0, 1.8, -3.9],
    [stuhl(0, 0, 1.2), -2.4, 0.2, -7.4, 0.6], [stuhl(0, 0, -1.4), 2.4, -0.3, 7.3, 0.4]];
  for (const [g, x, z] of plan) g.position.set(x, 0, z);
  let t0 = null; const DAUER = 1.1;   // beim ersten «Los!» rutschen die Möbel
  vorn(stuhl(-5.6, 2.6, 0.5)); vorn(box(0.4, 0.7, 0.4, '#90a4ae', 6.0, 0, 2.7));   // Papierkorb vorne
  // Zuschauer: Mitschüler hinter dem Fenster und an der Tür
  const zuschauer = [[-4.0, -5.4, 0, -0.1], [-2.6, -5.6, 0, -0.1], [-1.2, -5.5, 0, -0.1], [0.4, -5.6, 0, -0.1], [5.7, -5.4, 0, 0], [5.5, -6.3, 0, 0]];
  return { grenzen: [-4.6, 4.6], kamera: [-2.4, 2.4], himmel: '#dfe9d6', nebel: null, zuschauer, zuschauerKlein: true,
    losGeht() { if (t0 === null) t0 = performance.now(); },
    update(dt, info) {
      const u = t0 === null ? 0 : Math.min(1, Math.max(0, (performance.now() - t0) / 1000 / DAUER)), e = 1 - Math.pow(1 - u, 3);
      for (const [g, x0, z0, x1, z1] of plan) { g.position.x = x0 + (x1 - x0) * e; g.position.z = z0 + (z1 - z0) * e; g.rotation.z = u > 0 && u < 1 ? Math.sin(u * 40) * 0.015 : 0; }
      W.vorneAktualisieren(info.kamera, [info.A, info.B]); } };
}
