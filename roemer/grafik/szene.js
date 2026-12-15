// Zeichnet die 3D-Szene: liest den Spielzustand G, verändert ihn nie.
import * as THREE from '../lib/three.min.js';
import { Bau, Schar, mitGrob, box, kug, rb } from './baukasten.js';
import { H, heldBauen, waffeAn, fassBauen, kisteBauen, torBauen } from './teile.js';
import { WAFFEN } from '../inhalt/waffen/index.js';
import { GEGNER } from '../inhalt/gegner/index.js';
import { FIGUREN } from '../inhalt/figuren/index.js';
import { WELTEN } from '../inhalt/welten/index.js';
import { BONI } from '../inhalt/boni/index.js';
import { farbe } from '../inhalt/farben.js';
import { platz, FELD } from '../kern/spiel.js';

const PI = Math.PI, SICHTBAR = 40, V3 = (x, y, z) => new THREE.Vector3(x, y, z);
let ren, cam, sc, umgebung, sonne, hemi, glanz, matt, welt = null, weltId = '', truppe = null, truppeArt = '', buehne, zeit = 0, rollen = 0;
let blick = 'schau', schauDreh = 0, held = { figur: 'soldat', farbe: 'blau' }, dpr = 1, wackeln = 0;
const scharen = {}, dinge = new Map(), O = new THREE.Object3D(), FARB = new THREE.Color();

export function init(el) {
  ren = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFShadowMap; dpr = Math.min(devicePixelRatio || 1, 2); ren.setPixelRatio(dpr); el.append(ren.domElement);
  sc = new THREE.Scene(); cam = new THREE.PerspectiveCamera(50, 1, .1, 260);
  umgebung = (() => { const s = new THREE.Scene(); s.background = new THREE.Color('#9fb4c8'); for (const [x, y, z, w, h] of [[0, 9, 0, 9, 9], [-9, 4, 4, 4, 6], [9, 3, -3, 3, 6]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, .2, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 4, 4) })); m.position.set(x, y, z); m.lookAt(0, 0, 0); m.rotateX(PI / 2); s.add(m); } return new THREE.PMREMGenerator(ren).fromScene(s, .04).texture; })();
  sc.environment = umgebung; sc.environmentIntensity = .42;
  hemi = new THREE.HemisphereLight('#fff', '#b9e6a0', .75); sonne = new THREE.DirectionalLight('#fff', 1.75); sonne.castShadow = true; sonne.shadow.mapSize.set(1536, 1536); sonne.shadow.normalBias = .04; sonne.shadow.bias = -.0006; sc.add(hemi, sonne, sonne.target);
  glanz = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .34 }); matt = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, envMapIntensity: .4 });
  for (const g of Object.values(GEGNER)) scharen[g.id] = { def: g, schar: null };
  // Bühne für Menü und Figurenwahl
  buehne = new THREE.Group(); const b = new Bau(); b.add(H.zyl(2.1, 2.2, .3, 40), '#fff1d2', [0, -.15, 0]); b.add(H.zyl(2.35, 2.45, .24, 40), H.F.rot, [0, -.36, 0]); const m = new THREE.Mesh(b.netz(), glanz); m.receiveShadow = true; buehne.add(m); buehne.position.y = .34; sc.add(buehne);
  effekteBauen(); addEventListener('resize', groesse); groesse(); return ren;
}
function schar(id) { const s = scharen[id], d = s.def; return s.schar ??= (d.verhalten === 'boss' ? f => f() : mitGrob)(() => new Schar(d.zeichne(H), d.verhalten === 'boss' ? 2 : 160, glanz, sc, { huefte: d.huefte, schritt: d.schritt })); }
function setzeTruppe(waffe) {
  const art = held.figur + held.farbe + waffe; if (art === truppeArt) return; truppeArt = art;
  truppe?.weg(); truppe = new Schar(heldBauen(FIGUREN[held.figur] || FIGUREN.soldat, farbe(held.farbe), WAFFEN[waffe]), SICHTBAR, glanz, sc);
}
export function setzeHeld(h) { held = { ...held, ...h }; }

export function setzeWelt(id) {
  if (id === weltId) return; weltId = id; const w = WELTEN[id], f = w.farben;
  if (welt) { welt.traverse(o => { o.geometry?.dispose(); }); welt.removeFromParent(); }
  welt = new THREE.Group(); sc.add(welt); sc.background = new THREE.Color(w.himmel); sc.fog = new THREE.Fog(w.himmel, 60, 190);
  hemi.groundColor.set(w.bodenlicht); hemi.intensity = w.hemi; sonne.color.set(w.licht); sonne.intensity = w.sonne;
  let saat = 7; const R = () => (saat = (saat * 16807) % 2147483647) / 2147483647;
  const b = new Bau(); b.add(box(170, .2, 180), f.boden, [0, -.12, -50]); b.add(box(12.6, .1, 120), f.bahn, [0, 0, -43]);
  for (const s of [-1, 1]) { b.add(box(3, .04, 120), f.seite, [4.6 * s, .05, -43]); b.add(rb(.3, .34, 120, .1), f.rand, [6.3 * s, .1, -43]); b.add(box(.14, .05, 120), f.rand, [3.05 * s, .06, -43]); }
  mitGrob(() => w.ferne(H, b, R)); const fest = new THREE.Mesh(b.netz(), matt); fest.receiveShadow = true; welt.add(fest);
  const g = new Bau(); for (let i = 0; i < 2; i++) { g.add(box(6, .02, .1), f.fuge, [0, .055, -i * 3]); for (const x of i ? [-1, 1] : [0, -2, 2]) g.add(box(.08, .02, 3), f.fuge, [x, .055, -i * 3 - 1.5]); g.add(box(3, .02, .1), f.rand, [-4.6, .075, -i * 3]); g.add(box(3, .02, .1), f.rand, [4.6, .075, -i * 3]); }
  const fugen = new THREE.InstancedMesh(g.netz(), matt, 19); fugen.frustumCulled = false; fugen.receiveShadow = true; for (let i = 0; i < 19; i++) fugen.setMatrixAt(i, new THREE.Matrix4().makeTranslation(0, 0, 12 - i * 6));
  const d = new Bau(); mitGrob(() => w.deko(H, d, R)); const deko = new THREE.InstancedMesh(d.netz(), matt, 3); deko.frustumCulled = false; for (let i = 0; i < 3; i++) deko.setMatrixAt(i, new THREE.Matrix4().makeTranslation(0, 0, 10 - i * 60));
  welt.add(fugen, deko); welt.userData = { fugen, deko };
}

// ---------- Schilder, Tore, Fässer ----------
function schriftTafel(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; let alt = '';
  return { t, schreibe(text, bg, fg, rand) { if (alt === text + bg) return; alt = text + bg; const x = c.getContext('2d'); x.clearRect(0, 0, w, h); x.fillStyle = bg; x.beginPath(); x.roundRect(0, 0, w, h, h * .2); x.fill(); x.font = `700 ${h * (text.length > 3 ? .5 : .66)}px Fredoka, "Arial Rounded MT Bold", system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; if (rand) { x.strokeStyle = rand; x.lineWidth = h * .1; x.strokeText(text, w / 2, h * .54); } x.fillStyle = fg; x.fillText(text, w / 2, h * .54); t.needsUpdate = true; } };
}
const netze = {}; const netz = (k, f) => netze[k] ??= f().netz();
function dingBauen(d) {
  const g = new THREE.Group(), mesh = geo => { const m = new THREE.Mesh(geo, glanz); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; }, o = { g };
  if (d.art === 'tor') {
    o.gut = mesh(netz('torGut', () => torBauen('#2e9bff', '#1466bd'))); o.schlecht = mesh(netz('torSchlecht', () => torBauen('#f0475a', '#a81f33')));
    o.tafel = schriftTafel(256, 196); o.p = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.75), new THREE.MeshBasicMaterial({ map: o.tafel.t, transparent: true, opacity: .9 })); o.p.position.y = 1.1; g.add(o.p);
  } else {
    const f = mesh(d.art === 'fass' ? netz('fass', fassBauen) : netz('kiste', kisteBauen)); f.scale.setScalar(1.35); o.koerper = f;
    o.tafel = schriftTafel(230, 150); o.p = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .72), new THREE.MeshBasicMaterial({ map: o.tafel.t, transparent: true })); o.p.position.set(0, d.art === 'fass' ? .95 : .5, .95); g.add(o.p);
    if (d.art === 'fass') { o.waffe = mesh(netz('waffe' + d.waffe, () => waffeAn(new Bau(), WAFFEN[d.waffe], [0, 0, -.2], 1.9))); o.waffe.position.y = 2.75; }
  }
  sc.add(g); return o;
}
function zeichneDinge(G) {
  for (const d of G.dinge) {
    let o = dinge.get(d.nr); if (!o) dinge.set(d.nr, o = dingBauen(d)); o.da = zeit; o.g.position.set(d.x, .06, d.z);
    if (d.art === 'tor') { const b = BONI[d.bonus], gut = b.gut(d.wert); o.gut.visible = gut; o.schlecht.visible = !gut; o.tafel.schreibe(b.text(d.wert), gut ? '#2e9bff' : '#f0475a', '#ffffff', gut ? '#1466bd' : '#a81f33'); o.p.material.opacity = d.vorbei ? .25 : .9; }
    else { o.tafel.schreibe(String(Math.max(1, Math.ceil(d.leben))), '#ffffff', '#2b2440'); const s = d.blitz > 0 ? 1.45 : 1.35; o.koerper.scale.setScalar(s); if (o.waffe) { o.waffe.position.y = 2.75 + Math.sin(zeit * 3) * .12; o.waffe.rotation.y = PI / 2 + Math.sin(zeit * 1.3) * .6; } }
  }
  for (const [k, o] of dinge) if (o.da !== zeit) { o.g.removeFromParent(); o.tafel.t.dispose(); o.p.geometry.dispose(); o.p.material.dispose(); dinge.delete(k); }
}

// ---------- Schüsse und Effekte ----------
let kugeln, geschosse = {}, flocken, FL = [], flz = 0, schilde, ziele;
function effekteBauen() {
  kugeln = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial(), 260); kugeln.setColorAt(0, FARB.set('#fff')); kugeln.frustumCulled = false;
  flocken = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshStandardMaterial({ roughness: .9, emissive: '#555555' }), 320); flocken.setColorAt(0, FARB.set('#fff')); flocken.frustumCulled = false;
  FL = Array.from({ length: 320 }, () => ({ t: 9, d: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 0, c: '#fff' }));
  const g = { pfeil: b => { b.add(H.zyl(.03, .03, 1, 5), H.F.holz, [0, 0, 0], [PI / 2, 0, 0]); b.add(H.zyl(0, .09, .24, 6), H.F.silber, [0, 0, .6], [PI / 2, 0, 0]); b.add(H.box(.2, .02, .2), '#fff', [0, 0, -.45]); }, speer: b => { b.add(H.zyl(.08, .08, 3, 6), H.F.holz, [0, 0, 0], [PI / 2, 0, 0]); b.add(H.zyl(0, .24, .7, 8), H.F.silber, [0, 0, 1.8], [PI / 2, 0, 0]); }, kugel: b => b.add(H.kug(.55, 12, 9), '#8a7f76') };
  for (const k in g) { const b = new Bau(); g[k](b); const m = geschosse[k] = new THREE.InstancedMesh(b.netz(), glanz, 24); m.castShadow = true; m.frustumCulled = false; sc.add(m); }
  ziele = new THREE.InstancedMesh(new THREE.RingGeometry(.62, 1, 24).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#ff3b4e', transparent: true, opacity: .75 }), 24); ziele.frustumCulled = false;
  schilde = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14, 0, PI * 2, 0, PI / 2), new THREE.MeshStandardMaterial({ color: '#6fd3ff', transparent: true, opacity: .28, roughness: .1, depthWrite: false })); schilde.visible = false;
  sc.add(kugeln, flocken, ziele, schilde);
}
const flocke = o => { Object.assign(FL[flz], { t: 0, d: .6, vx: 0, vy: 0, vz: 0, g: 0 }, o); flz = (flz + 1) % FL.length; };
export function effekt(e) {
  const z = Math.random;
  if (e.art === 'puff') { const k = e.gross, n = k > 1.5 ? 24 : 6; for (let i = 0; i < n; i++) { const a = z() * 6.28; flocke({ x: e.x + Math.cos(a) * .3 * k, y: .5 + z() * 1.1 * k, z: e.z + Math.sin(a) * .3 * k, vx: Math.cos(a) * 1.8 * k, vy: 1.2 + z(), vz: Math.sin(a) * 1.5 * k, r: (.26 + z() * .18) * Math.min(2, k), c: i % 3 ? '#ffffff' : farbe(held.farbe).c, d: .45 + z() * .25 }); } }
  if (e.art === 'knall') { wackeln = Math.max(wackeln, .12); for (let i = 0; i < 12; i++) { const a = i * .52; flocke({ x: e.x, y: .6, z: e.z, vx: Math.cos(a) * 5, vy: 2.5 + z() * 2, vz: Math.sin(a) * 5, r: .3, c: ['#ff4d4d', '#ffd23d', '#37b24d'][i % 3], d: .4, g: -8 }); } }
  if (e.art === 'fass' || e.art === 'stufe' || e.art === 'gewonnen') { const n = e.art === 'fass' ? 18 : 40; for (let i = 0; i < n; i++) flocke({ x: (e.x ?? 0) + (z() - .5) * (e.art === 'fass' ? 1 : 7), y: 1 + z(), z: e.z ?? 1, vx: (z() - .5) * 6, vy: 4 + z() * 5, vz: (z() - .5) * 4, r: .13 + z() * .08, c: ['#ffd23d', '#ff5db1', '#37d0ff', '#4de08a', '#ff7a1a'][i % 5], d: 1.1, g: -11 }); }
  if (e.art === 'tor' && e.plus > 0) for (let i = 0; i < 14; i++) flocke({ x: e.x + (z() - .5) * 2, y: .4 + z(), z: 2, vy: 2 + z() * 2, r: .14, c: '#37d0ff', d: .7 });
  if (e.art === 'verlust') { wackeln = Math.max(wackeln, .2); for (let i = 0; i < Math.min(5, e.k) * 4; i++) { const a = z() * 6.28; flocke({ x: e.x + Math.cos(a) * .8, y: .7 + z(), z: e.z + Math.sin(a) * .6, vx: Math.cos(a) * 1.5, vy: 2, r: .24, c: '#ffffff' }); } }
  if (e.art === 'daneben') for (let i = 0; i < 4; i++) flocke({ x: e.x, y: .2, z: e.z, vx: (z() - .5) * 3, vy: 1.5, vz: (z() - .5) * 2, r: .18, c: '#d9c6a0', d: .4 });
}
function zeichneSchuesse(G, dt) {
  const n = Math.min(260, G.schuesse.length);
  for (let i = 0; i < n; i++) { const s = G.schuesse[i], k = s.w.kugel; O.position.set(s.x, 1.1, s.z); O.rotation.set(0, Math.atan2(s.vx, s.vz), 0); O.scale.set(k.groesse, k.groesse, k.groesse * (k.laenge || 1.7)); O.updateMatrix(); kugeln.setMatrixAt(i, O.matrix); kugeln.setColorAt(i, FARB.set(k.farbe)); }
  kugeln.count = n; kugeln.instanceMatrix.needsUpdate = true; kugeln.instanceColor.needsUpdate = true;
  const z = { pfeil: 0, speer: 0, kugel: 0 }; let q = 0;
  for (const p of G.pfeile) { const m = geschosse[p.form], rest = Math.max(0, (FELD.truppe - p.z) / 22); O.position.set(p.x, 1 + Math.sin(Math.min(1, rest) * PI) * 2.2, p.z); O.rotation.set(p.form === 'kugel' ? zeit * 6 : 0, Math.atan2(p.vx, p.vz), 0); O.scale.setScalar(1); O.updateMatrix(); if (z[p.form] < 24) m.setMatrixAt(z[p.form]++, O.matrix); if (q < 24 && p.kraft > 1) { O.position.set(p.zx, .12, FELD.truppe); O.rotation.set(0, 0, 0); O.scale.setScalar(p.r + .9 + Math.sin(zeit * 14) * .08); O.updateMatrix(); ziele.setMatrixAt(q++, O.matrix); } }
  for (const k in z) { geschosse[k].count = z[k]; geschosse[k].instanceMatrix.needsUpdate = true; } ziele.count = q; ziele.instanceMatrix.needsUpdate = true;
}
function zeichneFlocken(dt) {
  let n = 0;
  for (const f of FL) { if (f.t >= f.d) continue; f.t += dt; f.vy += (f.g || 0) * dt; f.x += f.vx * dt; f.y = Math.max(.1, f.y + f.vy * dt); f.z += f.vz * dt; const k = f.t / f.d, s = f.r * (f.g ? 1 - k * .6 : Math.sin(Math.min(1, .25 + k * .75) * PI) * 1.2); if (s <= 0) continue; O.position.set(f.x, f.y, f.z); O.rotation.set(0, 0, 0); O.scale.setScalar(s); O.updateMatrix(); flocken.setMatrixAt(n, O.matrix); flocken.setColorAt(n++, FARB.set(f.c)); }
  flocken.count = n; flocken.instanceMatrix.needsUpdate = true; flocken.instanceColor.needsUpdate = true;
}

// ---------- Kamera ----------
let altGroesse = '';
export function setzeBlick(b) { blick = b; groesse(); }
export function groesse() {
  if (!ren) return; const w = innerWidth, h = innerHeight, a = w / h, gr = `${w},${h},${dpr}`; if (gr !== altGroesse) { altGroesse = gr; ren.setSize(w, h, false); } cam.aspect = a; const c = sonne.shadow.camera;
  if (blick === 'spiel') { Object.assign(c, { left: -19, right: 19, top: 24, bottom: -22, near: 1, far: 70 }); sonne.target.position.set(0, 0, -13); sonne.position.set(-9, 18, -3); cam.fov = a < .75 ? 60 : 54; }
  else { Object.assign(c, { left: -4, right: 4, top: 5, bottom: -4, near: 1, far: 50 }); sonne.target.position.set(0, 0, 0); sonne.position.set(-6, 12, 9); cam.fov = 38; }
  c.updateProjectionMatrix(); sonne.target.updateMatrixWorld(); cam.updateProjectionMatrix(); kamera(0);
}
function kamera(dt) {
  const a = cam.aspect; wackeln = Math.max(0, wackeln - dt * .6); const q = (Math.random() - .5) * wackeln;
  if (blick === 'spiel') { cam.position.set(q, (a < .75 ? 10.5 : 9) + q, a < .75 ? 14.5 : 13); cam.lookAt(q, 0, a < .75 ? -8 : -9); }
  else { const hoch = a < 1, d = hoch ? Math.max(8, 3 / (Math.tan(19 * PI / 180) * a)) : 8.6; cam.position.set(hoch ? 0 : 1.9, d * .26, d); cam.lookAt(hoch ? 0 : 1.9, hoch ? -.2 - (d - 8) * .1 : .95, 0); }
}

// Ein Bild. G = laufendes Spiel oder null (Menü)
export function zeichne(G, dt) {
  zeit += dt; const laeuft = G && (G.phase === 'spiel');
  if (laeuft) rollen += dt * FELD.tempo; else if (!G) rollen += dt * .8;
  if (welt) { welt.userData.fugen.position.z = rollen % 6; welt.userData.deko.position.z = rollen % 60; }
  buehne.visible = !G; setzeTruppe(G ? G.waffe : 'mg');
  for (const id in scharen) scharen[id].schar?.start(); truppe.start();
  if (G) {
    for (const e of G.gegner) { const d = e.def, gr = (d.groesse || 1) * .92; schar(e.id).setze(e.x, .06, e.z, 0, gr, G.t * (e.v ? 2 + e.v * 1.2 : 2) / Math.sqrt(gr) + e.ph, e.v ? 1 : .3, e.blitz > 0 ? [1.9, 1.9, 1.9] : e.eis > 0 ? [.62, .95, 1.5] : null); }
    const n = Math.min(SICHTBAR, G.n), gr = .95 - .3 * Math.min(1, Math.max(0, n - 6) / 34), lauf = laeuft ? 1 : .2;
    for (let i = 0; i < n; i++) { const [px, pz] = platz(i); truppe.setze(G.x + px, .06, FELD.truppe + pz * .95, PI, gr, G.t * 9 + i * 1.3, .6 * lauf); }
    zeichneDinge(G); zeichneSchuesse(G, dt);
    schilde.visible = G.b.schild > 0; if (schilde.visible) { const r = 1 + .48 * Math.sqrt(n); schilde.position.set(G.x, 0, FELD.truppe); schilde.scale.set(r, Math.max(2, r * .8), r); }
  } else { truppe.setze(0, .34, 0, Math.sin(zeit * .6) * .55 + schauDreh, 1, zeit * 4, .5); if (dinge.size) zeichneDinge({ dinge: [] }); zeichneSchuesse({ schuesse: [], pfeile: [] }, dt); schilde.visible = false; }
  for (const id in scharen) scharen[id].schar?.fertig(); truppe.fertig();
  zeichneFlocken(dt); kamera(dt); ren.render(sc, cam);
}
export function drehe(d) { schauDreh += d; }
export function aufSchirm(x, y, z) { const v = V3(x, y, z).project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }

// Automatische Leistungsstufe: ist das Gerät zu langsam, wird zuerst die Auflösung, dann der Schatten verringert
let uhr = 0, bilder = 0; export let fps = 0, stufe = 0;
export function messen(dt) {
  if (dt > .5) return; uhr += dt; bilder++; if (uhr < 1.5) return; fps = Math.round(bilder / uhr); uhr = bilder = 0;
  if (fps >= 45) return;
  if (dpr > 1) { dpr = Math.max(1, dpr - .5); ren.setPixelRatio(dpr); stufe++; groesse(); } else if (ren.shadowMap.enabled) { ren.shadowMap.enabled = false; sonne.castShadow = false; glanz.needsUpdate = matt.needsUpdate = true; stufe++; } else if (dpr > .7) { dpr = .7; ren.setPixelRatio(dpr); stufe++; groesse(); }
}
export const info = () => ({ ...ren.info.render, fps, dpr, stufe });
