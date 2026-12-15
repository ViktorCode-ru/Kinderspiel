// Baukasten: Grundformen (Kugel, Zylinder, runder Quader …) zu einem einzigen Netz verschmelzen.
// Alle Figuren, Waffen und Welten entstehen daraus – keine fremden Modelle.
import * as THREE from '../lib/three.min.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), lager = {};
let grob = false;   // weniger Dreiecke für große Mengen
export function mitGrob(f) { grob = true; try { return f(); } finally { grob = false; } }
const merke = (k, f) => lager[k] ??= f();
export const box = (w, h, d) => merke(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d));
export function rb(w, h, d, r = .06) {   // Quader mit runden Kanten
  if (grob && r <= .06) return box(w, h, d);
  return merke(`rb${w},${h},${d},${r}`, () => {
    const g = new THREE.BoxGeometry(w, h, d, 3, 3, 3), p = g.attributes.position, n = g.attributes.normal, v = V(), q = V(), L = V(w / 2, h / 2, d / 2);
    r = Math.min(r, w / 2, h / 2, d / 2);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      for (const a of 'xyz') { const t = Math.round((v[a] / L[a] + 1) * 1.5); v[a] = [-L[a], -L[a] + r, L[a] - r, L[a]][t]; }
      for (const a of 'xyz') q[a] = Math.max(-L[a] + r, Math.min(L[a] - r, v[a]));
      v.sub(q).normalize(); n.setXYZ(i, v.x, v.y, v.z); v.multiplyScalar(r).add(q); p.setXYZ(i, v.x, v.y, v.z);
    }
    return g;
  });
}
export function kug(r, a = 14, b = 10, t = Math.PI) { if (grob) { a = Math.max(6, Math.round(a * .7)); b = Math.max(4, Math.round(b * .62)); } return merke(`k${r},${a},${b},${t}`, () => new THREE.SphereGeometry(r, a, b, 0, Math.PI * 2, 0, t)); }
export function zyl(o, u, h, s = 12) { if (grob) s = Math.max(4, Math.round(s * .7)); return merke(`z${o},${u},${h},${s}`, () => new THREE.CylinderGeometry(o, u, h, s)); }
export function ring(r, t, a = Math.PI * 2, n = 16) { const k = grob ? 4 : 6; if (grob) n = Math.max(5, Math.round(n * .6)); return merke(`r${r},${t},${a},${n},${k}`, () => new THREE.TorusGeometry(r, t, k, n, a)); }

// Sammelt Bauteile je Gliedmaße (koerper, beinL, beinR, armL, armR)
export class Bau {
  constructor() { this.t = {}; this.vor = new THREE.Matrix4(); }
  add(g, farbe, pos = [0, 0, 0], dreh = [0, 0, 0], sk = [1, 1, 1], glied = 'koerper') {
    const m = new THREE.Matrix4().compose(V(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...dreh)), V(...sk)).premultiply(this.vor);
    (this.t[glied] ??= []).push({ g, farbe, m }); return this;
  }
  netz(glied = 'koerper') {
    const P = [], N = [], C = [], I = [], v = V(), c = new THREE.Color(), nm = new THREE.Matrix3(); let o = 0;
    for (const { g, farbe, m } of this.t[glied] || []) {
      const p = g.attributes.position, n = g.attributes.normal; c.set(farbe); nm.getNormalMatrix(m);
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); C.push(c.r, c.g, c.b); }
      for (let i = 0; i < g.index.count; i++) I.push(g.index.getX(i) + o); o += p.count;
    }
    const g = new THREE.BufferGeometry(), f = (k, a) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); f('position', P); f('normal', N); f('color', C); g.setIndex(I); return g;
  }
}

// Viele gleiche Figuren mit wenigen Zeichenbefehlen, Arme und Beine bewegen sich
const GLIEDER = ['koerper', 'beinL', 'beinR', 'armL', 'armR'], A = new THREE.Matrix4(), B = new THREE.Matrix4(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = V(), S = V(), F = new THREE.Color();
export class Schar {
  constructor(bau, max, material, eltern, { huefte = .62, schritt = .7, schatten = true } = {}) {
    this.max = max; this.huefte = huefte; this.weite = schritt; this.n = 0;
    this.teile = GLIEDER.filter(g => bau.t[g]).map(g => { const m = new THREE.InstancedMesh(bau.netz(g), material, max); m.castShadow = schatten; m.receiveShadow = true; m.frustumCulled = false; m.count = 0; m.setColorAt(0, F.set('#fff')); eltern.add(m); return [g, m]; });
  }
  start() { this.n = 0; }
  setze(x, y, z, dreh, gr, ph, schwung = 1, farbe = null) {
    const i = this.n; if (i >= this.max) return; this.n++;
    E.set(0, dreh, Math.sin(ph) * .045 * schwung); M.compose(P.set(x, y + Math.abs(Math.sin(ph)) * .07 * schwung * gr, z), Q.setFromEuler(E), S.set(gr, gr, gr));
    F.setRGB(...(farbe || [1, 1, 1]));
    for (const [g, m] of this.teile) {
      m.setColorAt(i, F);
      if (g === 'koerper') { m.setMatrixAt(i, M); continue; }
      const bein = g[0] === 'b', py = bein ? this.huefte : 1.2, w = (g === 'beinL' || g === 'armR' ? 1 : -1) * Math.sin(ph) * (bein ? this.weite : .18) * schwung;
      A.makeRotationX(w).setPosition(0, py, 0); B.makeTranslation(0, -py, 0); m.setMatrixAt(i, A.multiply(B).premultiply(M));
    }
  }
  fertig() { for (const [, m] of this.teile) { m.count = this.n; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } }
  weg() { for (const [, m] of this.teile) { m.removeFromParent(); m.geometry.dispose(); m.dispose(); } }
}
