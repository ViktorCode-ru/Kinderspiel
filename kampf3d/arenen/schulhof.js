// Schulhof vor dem Hauptgebäude (Phase 8a): Schulhaus mit Schulname, Zaun, Bäume, Basketballkorb, Bank, Trinkbrunnen, Fahrradständer.
export function baue(W) {
  const { THREE, box, zyl, kugel, ring, ebene, textur, bildMat, schild, teil, baum, bank, zaun, vorn, zw } = W;
  // Boden: Pausenhof-Asphalt mit Spielfeld-Linien
  const asphalt = textur(256, 256, (g, w, h) => { g.fillStyle = '#9a9aa6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.07)'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }, [20, 14]);
  ebene(90, 60, null, 0, 0, -10, { mat: bildMat(asphalt, { umriss: false }) });
  const linie = W.toon('#ffffff', { umriss: false });
  const kreis = new THREE.Mesh(new THREE.RingGeometry(1.55, 1.68, 64), linie); kreis.rotation.x = -Math.PI / 2; kreis.position.set(0, 0.004, -0.2); W.gruppe.add(kreis);
  ebene(0.12, 9, null, 0, 0.004, -2.2, { mat: linie }); ebene(26, 0.12, null, 0, 0.004, -2.9, { mat: linie });
  for (const sx of [-1, 1]) { const b = new THREE.Mesh(new THREE.RingGeometry(2.9, 3.02, 48, 1, sx > 0 ? Math.PI / 2 : -Math.PI / 2, Math.PI), linie); b.rotation.x = -Math.PI / 2; b.position.set(sx * 9.5, 0.004, -0.6); W.gruppe.add(b); }
  // Schulhaus
  const breit = 46, hoch = 11, tief = 6, z0 = -22;
  const fassade = textur(1024, 290, (g, w, h) => {
    g.fillStyle = '#f4cf8d'; g.fillRect(0, 0, w, h); g.fillStyle = '#7e3d8f'; g.fillRect(0, 0, w, 26);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 15; c++) { const x = 22 + c * 66.5, y = 48 + r * 78; if (r === 2 && c >= 6 && c <= 8) continue;
      g.fillStyle = '#5c84c4'; g.fillRect(x - 3, y - 3, 46, 56); g.fillStyle = '#8fc2f2'; g.fillRect(x, y, 40, 50); g.fillStyle = '#d7ecff'; g.fillRect(x + 3, y + 3, 14, 20); g.fillStyle = '#5c84c4'; g.fillRect(x + 19, y, 3, 50); g.fillRect(x, y + 24, 40, 3); }
    g.fillStyle = '#6b3f2a'; g.fillRect(w / 2 - 46, h - 92, 92, 92); g.fillStyle = '#8a5537'; g.fillRect(w / 2 - 41, h - 86, 39, 86); g.fillRect(w / 2 + 2, h - 86, 39, 86); g.fillStyle = '#ffd54f'; g.fillRect(w / 2 + 8, h - 46, 6, 6);
  });
  const haus = new THREE.Mesh(new THREE.BoxGeometry(breit, hoch, tief), [W.toon('#e9bf7a'), W.toon('#e9bf7a'), W.toon('#7e3d8f'), W.toon('#7e3d8f'), bildMat(fassade), W.toon('#e9bf7a')]);
  haus.position.set(0, hoch / 2, z0); W.gruppe.add(haus);
  box(breit + 0.6, 0.5, tief + 0.6, '#6a2f78', 0, hoch, z0);   // Dachrand
  const sch = schild(W.schulname, 6.2, 1.3); sch.position.set(0, 4.1, z0 + tief / 2 + 0.05); W.gruppe.add(sch);
  box(3.4, 0.18, 1.6, '#c9c9d2', 0, 0, z0 + tief / 2 + 0.8);   // Stufe vor dem Eingang
  // hinter dem Zaun und weiter hinten
  zaun(-26, 26, -4.2, 2.2);
  for (const [x, z, s] of [[-12, -6, 1.2], [-7.5, -7.5, 1.4], [-2.5, -8.2, 1.1], [5.5, -6.8, 1.35], [10.5, -7.6, 1.25], [15, -6.2, 1.1], [-17, -7, 1.3], [19, -8, 1.4], [-22, -9, 1.5], [24, -10, 1.6]]) baum(x, z, s);
  for (const [x, z] of [[-30, -25], [-18, -27], [-6, -30], [8, -28], [20, -26], [32, -24]]) baum(x, z, 2.4);
  // Basketballkorb
  { const g = teil(7.2, 0, -2.9); zyl(0.07, 0.07, 3.1, '#455a64', 0, 0, 0, { in: g }); box(1.2, 0.8, 0.06, '#ffffff', 0, 2.75, 0.25, { in: g }); box(0.4, 0.3, 0.07, '#ff7043', 0, 2.85, 0.27, { in: g });
    ring(0.23, 0.02, '#ff5722', 0, 2.8, 0.52, { in: g, rx: Math.PI / 2 }); box(0.06, 0.06, 0.25, '#455a64', 0, 2.9, 0.12, { in: g }); }
  bank(-6.4, -3.1); bank(-9.2, -3.1);
  // Trinkbrunnen
  { const g = teil(-3.3, 0, -3.3); zyl(0.22, 0.26, 0.9, '#b0bec5', 0, 0, 0, { in: g }); zyl(0.32, 0.28, 0.12, '#90a4ae', 0, 0.9, 0, { in: g }); zyl(0.03, 0.03, 0.18, '#78909c', 0, 1.0, 0.05, { in: g }); }
  // Fahrradständer mit Rädern
  { const g = teil(3.4, 0, -3.5); for (let i = 0; i < 4; i++) { const b = W.ring(0.26, 0.025, '#546e7a', -0.6 + i * 0.4, 0.26, 0, { in: g, ry: Math.PI / 2 }); }
    for (const [x, f] of [[-0.6, '#e53935'], [0.2, '#1e88e5']]) { const r = teil(x, 0, 0.05, { in: g, ry: Math.PI / 2 }); W.ring(0.3, 0.035, '#263238', -0.42, 0.3, 0, { in: r }); W.ring(0.3, 0.035, '#263238', 0.42, 0.3, 0, { in: r }); box(0.9, 0.05, 0.05, f, 0, 0.55, 0, { in: r }); box(0.05, 0.35, 0.05, f, -0.1, 0.3, 0, { in: r }); } }
  // Laternen
  for (const x of [-14, 14]) { zyl(0.06, 0.08, 3.6, '#37474f', x, 0, -3.6, { seg: 8 }); kugel(0.22, '#fff59d', x, 3.7, -3.6); }
  // ganz vorne: wandert schnell vorbei (wird durchsichtig, wenn es einen Kämpfer verdeckt)
  vorn(kugel(0.24, '#ff7043', -5.2, 0.24, 2.6)); vorn(box(0.55, 0.45, 0.3, '#3f51b5', 4.6, 0, 2.9, { ry: 0.4 }));
  vorn(zyl(0.09, 0.09, 1.0, '#ffca28', 11, 0, 2.4, { seg: 10 }));
  // Kreidezeichnungen: Himmel und Hölle, Sonne, Blume, Herz
  W.bodenBild(2.6, 1.3, -3.2, 1.0, (g, w, h) => { g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 6; g.fillStyle = 'rgba(255,255,255,0.85)'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const f = [[0, 1], [1, 1], [2, 0], [2, 2], [3, 1], [4, 0], [4, 2], [5, 1]]; const q = 78; f.forEach(([c, r], i) => { const x = 20 + c * q, y = 20 + r * (h - 40) / 3; g.strokeRect(x, y, q, (h - 40) / 3); g.fillText(i + 1, x + q / 2, y + (h - 40) / 6); });
    g.beginPath(); g.arc(20 + 6 * q + 40, h / 2, 40, -Math.PI / 2, Math.PI / 2); g.stroke(); });
  W.bodenBild(1.1, 1.1, 2.6, 1.3, (g, w, h) => { g.strokeStyle = 'rgba(255,235,59,0.9)'; g.lineWidth = 8; g.beginPath(); g.arc(w / 2, h / 2, w * 0.18, 0, 7); g.stroke(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * w * 0.25, h / 2 + Math.sin(a) * h * 0.25); g.lineTo(w / 2 + Math.cos(a) * w * 0.42, h / 2 + Math.sin(a) * h * 0.42); g.stroke(); } });
  W.bodenBild(0.8, 0.8, 5.4, -1.6, (g, w, h) => { g.strokeStyle = 'rgba(244,143,177,0.9)'; g.lineWidth = 7; for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28; g.beginPath(); g.arc(w / 2 + Math.cos(a) * w * 0.2, h / 2 + Math.sin(a) * h * 0.2, w * 0.13, 0, 7); g.stroke(); } g.fillStyle = 'rgba(255,235,59,0.9)'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.1, 0, 7); g.fill(); });
  W.bodenBild(0.6, 0.6, -6.2, 1.8, (g, w, h) => { g.fillStyle = 'rgba(239,83,80,0.85)'; g.beginPath(); g.moveTo(w / 2, h * 0.8); g.bezierCurveTo(w * 0.05, h * 0.45, w * 0.25, h * 0.1, w / 2, h * 0.35); g.bezierCurveTo(w * 0.75, h * 0.1, w * 0.95, h * 0.45, w / 2, h * 0.8); g.fill(); });
  // Risse, Gully, Pfütze, Laub unter den Bäumen, Gras am Zaun, Blumenbeet am Schulhaus
  W.bodenBild(3, 1, -0.8, -1.9, (g, w, h) => { g.strokeStyle = 'rgba(60,60,70,0.45)'; g.lineWidth = 3; g.beginPath(); g.moveTo(10, h * 0.6); for (let x = 10; x < w; x += 40) g.lineTo(x, h * (0.3 + Math.random() * 0.4)); g.stroke(); });
  zyl(0.32, 0.32, 0.02, '#616161', 1.8, 0, -2.4, { seg: 18 }); W.bodenBild(0.62, 0.62, 1.8, -2.4, (g, w, h) => { g.strokeStyle = '#424242'; g.lineWidth = 6; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(i * w / 6, 8); g.lineTo(i * w / 6, h - 8); g.stroke(); } }, 128, 0.025);
  W.flecken([[-1.5, 1.9], [6.2, 0.9]], '#8fa3b8', [0.35, 0.6], { deck: 0.45 });
  W.laub([...W.zufallsStellen(40, -14, 14, -4.1, -3.4), ...W.zufallsStellen(50, -18, 18, -9, -4.5), ...W.zufallsStellen(12, -8, 8, -2.5, 2.5)]);
  W.gras([...W.randStellen(46, -20, 20, -4.12, 0.05)], { hoch: 0.3, blumen: ['#ffffff', '#fdd835', '#e91e63'] });
  for (let x = -20; x <= 20; x += 2.2) if (Math.abs(x) > 2.6) kugel(0.55, ['#43a047', '#388e3c', '#66bb6a'][Math.abs(Math.round(x)) % 3], x, 0.35, -18.6, { seg: 12 });
  for (const x of [-22.5, 22.5]) zyl(0.12, 0.12, 11, '#9e9e9e', x, 0, -18.9, { seg: 8 });
  { const u = W.wandBild(1.4, 1.4, 0, 7.6, -18.95, (g, w, h) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.46, 0, 7); g.fill(); g.strokeStyle = '#37474f'; g.lineWidth = 10; g.stroke(); g.lineCap = 'round'; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2, h * 0.2); g.moveTo(w / 2, h / 2); g.lineTo(w * 0.72, h / 2); g.stroke(); }, { transparent: true }); }
  // Mülleimer, Schultasche an der Bank, Kreideschachtel
  { const g = teil(-4.6, 0, -3.3); zyl(0.25, 0.22, 0.75, '#2e7d32', 0, 0, 0, { in: g, seg: 14 }); zyl(0.27, 0.27, 0.06, '#1b5e20', 0, 0.75, 0, { in: g, seg: 14 }); }
  box(0.4, 0.45, 0.22, '#e53935', -7.6, 0, -2.75, { ry: 0.3 }); box(0.25, 0.05, 0.12, '#ffffff', -2.0, 0, 1.6, { ry: 0.6 });
  // Zuschauer-Plätze (Phase 8b): x, z, Blick zur Mitte
  const zuschauer = W.zuschauerPlaetze(9, -8, 8, -2.7, -3.8);
  return { grenzen: [-5.2, 5.2], kamera: [-3.6, 3.6], himmel: '#a9dcff', nebel: [30, 90], zuschauer,
    update(dt, info) { W.vorneAktualisieren(info.kamera, [info.A, info.B]); } };
}
