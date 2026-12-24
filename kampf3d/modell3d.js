// 3D-Modelle (Hunyuan3D) auf das Kampf-Skelett einer Figur setzen: Gelenke einpassen, Haut-Gewichte, Schrei-Mund, Arme frei vom Kopf.
// Jedes Modell hat hier seine Masse (gemessen an Vorder- und Seitenansicht, Meter im Original, Blick nach +z).
import * as THREE from 'three';
import { DecalGeometry } from 'three/addons/geometries/DecalGeometry.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export const MODELLE = {
  'fuchs_hy.glb': {
    F: 1.5, versatz: [0.055, 0.03],
    Z: { Hips: [0, 0.42, 0], LeftUpLeg: [0.075, 0.40, 0], LeftLeg: [0.062, 0.222, 0.005], LeftFoot: [0.062, 0.085, -0.02], LeftToeBase: [0.064, 0.025, 0.08], LeftToeEnd: [0.066, 0.02, 0.12],
      RightUpLeg: [-0.075, 0.40, 0], RightLeg: [-0.12, 0.222, 0.005], RightFoot: [-0.165, 0.085, -0.02], RightToeBase: [-0.175, 0.025, 0.08], RightToeEnd: [-0.18, 0.02, 0.12],
      Neck: [0, 0.695, 0.0], Head: [0, 0.745, 0.01], HeadTopEnd: [0, 0.98, 0.0],
      LeftArm: [0.095, 0.64, 0.0], LeftForeArm: [0.178, 0.585, 0.03], LeftHand: [0.25, 0.53, 0.055], LeftHandMiddle1: [0.292, 0.545, 0.065],
      RightArm: [-0.095, 0.64, 0.0], RightForeArm: [-0.182, 0.575, 0.03], RightHand: [-0.268, 0.52, 0.055], RightHandMiddle1: [-0.31, 0.527, 0.065] },
    // Zone je Punkt: 'hips' (Schwanz), 'kopf', 'hals' (Kopf 70 % / Hals 30 %), 'rock' (halb Hüfte, halb Beine), 'bein', 'oben'
    zone(q, armL, armR) {
      const haar = q.y > 0.655 && q.x > -0.245 && q.z > -0.17;
      if (!haar && q.y > 0.3 && q.y < 0.86 && ((q.z < -0.065 && q.y < 0.62 && q.x < 0.1 && armL > 0.08 && armR > 0.08) || q.z < -0.17 || (q.x < -0.16 && armR > 0.085 && q.z < -0.03))) return 'hips';
      if (q.y > 0.735 || (q.y > 0.655 && (Math.abs(q.x) > 0.125 || q.z < -0.06))) return q.y > 0.735 || Math.abs(q.x) > 0.125 || q.z < -0.06 ? 'kopf' : 'hals';
      if (q.y < 0.475 && q.y > 0.36) return 'rock';
      return q.y < 0.36 ? 'bein' : 'oben';
    },
    rock: [0.475, 0.16],   // Rock: Oberkante, Höhe des Übergangs
    mund: { x: -0.025, y: 0.752, b: 0.08, h: 0.06, oben: 0.767, ecke: 0.771, hb: 0.034, tief: 0.04, dreh: 0 },
    kopf: { c: [-0.02, 0.865, 0], r: 0.165 },
  },
  'bock_hy.glb': {
    F: 1.6, versatz: [0, 0.025],
    Z: { Hips: [0, 0.53, 0], LeftUpLeg: [0.05, 0.51, 0], LeftLeg: [0.056, 0.29, -0.02], LeftFoot: [0.085, 0.10, -0.045], LeftToeBase: [0.09, 0.03, 0.04], LeftToeEnd: [0.09, 0.02, 0.07],
      RightUpLeg: [-0.05, 0.51, 0], RightLeg: [-0.062, 0.29, -0.02], RightFoot: [-0.073, 0.10, -0.045], RightToeBase: [-0.08, 0.03, 0.04], RightToeEnd: [-0.08, 0.02, 0.07],
      Neck: [0, 0.81, -0.01], Head: [0, 0.85, 0.0], HeadTopEnd: [0, 1.09, -0.01],
      LeftArm: [0.085, 0.735, -0.01], LeftForeArm: [0.169, 0.688, -0.02], LeftHand: [0.263, 0.634, -0.02], LeftHandMiddle1: [0.315, 0.61, -0.01],
      RightArm: [-0.088, 0.735, -0.01], RightForeArm: [-0.18, 0.682, -0.02], RightHand: [-0.265, 0.629, -0.02], RightHandMiddle1: [-0.318, 0.605, -0.01] },
    zone(q, armL, armR) {
      if (q.z < -0.065 && Math.abs(q.x) < 0.13 && q.y > 0.44 && q.y < 0.67) return 'hips';                 // Stummelschwanz
      if (Math.min(armL, armR) < 0.07 && Math.abs(q.x) > 0.13) return 'oben';                                 // Arme und Hände (hängen tief)
      if (q.y > 0.855 || (q.y > 0.80 && q.z > 0.035 && Math.abs(q.x) < 0.04)) return 'kopf';             // Kopf, Hörner, Ohren, Bärtchen
      if (q.y < 0.50) return 'bein';
      if (q.y < 0.60) return 'becken';
      return 'oben';
    },
    mund: { x: 0.005, y: 0.875, b: 0.09, h: 0.05, oben: 0.8838, ecke: 0.8948, hb: 0.0376, tief: 0.03, dreh: 0.09 },
    kopf: { c: [0, 0.96, -0.01], r: 0.15 },
  },
  'rentier_hy.glb': {   // steht in Kampfhaltung: linkes Bein und linke Faust vorne (an den Punkten des Modells gemessen)
    F: 1.65, versatz: [0, -0.015],
    Z: { Hips: [0, 0.40, 0.005], LeftUpLeg: [0.06, 0.38, 0.02], LeftLeg: [0.135, 0.23, 0.085], LeftFoot: [0.187, 0.074, 0.049], LeftToeBase: [0.205, 0.02, 0.125], LeftToeEnd: [0.21, 0.015, 0.165],
      RightUpLeg: [-0.06, 0.38, -0.01], RightLeg: [-0.149, 0.231, -0.128], RightFoot: [-0.199, 0.074, -0.164], RightToeBase: [-0.25, 0.02, -0.085], RightToeEnd: [-0.26, 0.015, -0.063],
      Neck: [0, 0.665, 0.005], Head: [0, 0.695, 0.02], HeadTopEnd: [0, 0.91, 0.01],
      LeftArm: [0.13, 0.62, 0.005], LeftForeArm: [0.225, 0.59, 0.045], LeftHand: [0.28, 0.54, 0.145], LeftHandMiddle1: [0.30, 0.535, 0.215],
      RightArm: [-0.14, 0.632, 0.005], RightForeArm: [-0.255, 0.571, 0.0], RightHand: [-0.32, 0.54, 0.055], RightHandMiddle1: [-0.335, 0.535, 0.135] },
    zone(q, armL, armR) {
      if (q.z < -0.115 && q.y > 0.32 && q.y < 0.48 && Math.abs(q.x) < 0.1) return 'hips';                     // Gürtelenden hinten
      if (Math.min(armL, armR) < 0.07 && Math.abs(q.x) > 0.13) return 'oben';                                 // Arme und Fäuste
      if (q.y > 0.69) return 'kopf';                                                                         // Kopf, Geweih, Ohren
      if (q.y < 0.36) return 'bein';
      if (q.y < 0.47) return 'rock';                                                                         // Gürtel und Jackensaum: halb Hüfte, halb Beine
      return 'oben';
    },
    rock: [0.47, 0.14],
    mund: { x: -0.0096, y: 0.704, b: 0.05, h: 0.035, oben: 0.7122, ecke: 0.706, hb: 0.016, tief: 0.019, dreh: 0 },
    kopf: { c: [-0.005, 0.80, 0.0], r: 0.14 },
  },
};

export function modellEinbauen(scene, k, fg, M) {
  const B = k.B, WP = b => b.getWorldPosition(new THREE.Vector3()), F = M.F;
  k.mixer.stopAllAction(); k.mixer.uncacheRoot(k.model); k.laufend = null;   // sonst setzt der Mixer später die X-Bot-Masse zurück
  k.root.position.set(0, 0, 0); k.root.rotation.set(0, 0, 0); k.root.updateMatrixWorld(true);
  const hipsAlt = B.Hips.position.clone();
  let fm = null; fg.scene.updateMatrixWorld(true); fg.scene.traverse(o => { if (o.isMesh && !fm) fm = o; });
  const geo = fm.geometry.clone(); geo.applyMatrix4(fm.matrixWorld); geo.translate(-M.versatz[0], 0, -M.versatz[1]); geo.scale(F, F, F);
  const Z = {}; for (const [n, p] of Object.entries(M.Z)) Z[n] = V(...p).multiplyScalar(F);
  const KETTE = { LeftUpLeg: 'LeftLeg', LeftLeg: 'LeftFoot', LeftFoot: 'LeftToeBase', LeftToeBase: 'LeftToeEnd', RightUpLeg: 'RightLeg', RightLeg: 'RightFoot', RightFoot: 'RightToeBase', RightToeBase: 'RightToeEnd',
    LeftShoulder: 'LeftArm', LeftArm: 'LeftForeArm', LeftForeArm: 'LeftHand', LeftHand: 'LeftHandMiddle1', RightShoulder: 'RightArm', RightArm: 'RightForeArm', RightForeArm: 'RightHand', RightHand: 'RightHandMiddle1', Spine2: 'Neck', Neck: 'Head', Head: 'HeadTopEnd' };
  const upd = () => k.root.updateMatrixWorld(true);
  function ausrichten(b, c, ziel) { upd(); const pb = WP(b), d = ziel.clone().sub(pb), v = WP(c).sub(pb); c.position.multiplyScalar(d.length() / v.length());
    const q = new THREE.Quaternion().setFromUnitVectors(v.normalize(), d.clone().normalize()), bw = b.getWorldQuaternion(new THREE.Quaternion()), pw = b.parent.getWorldQuaternion(new THREE.Quaternion());
    b.quaternion.copy(pw.invert().multiply(q).multiply(bw)); upd(); }
  // Rolle um die eigene Achse festhalten (Beine: wohin das Knie zeigt; Füsse: Sohle flach). Bezug im Knochen, gemessen in der X-Bot-Ruhehaltung.
  upd(); const BEZUG = {};
  for (const n of ['LeftUpLeg', 'LeftLeg', 'RightUpLeg', 'RightLeg']) BEZUG[n] = V(0, 0, 1).applyQuaternion(B[n].getWorldQuaternion(new THREE.Quaternion()).invert());
  for (const n of ['LeftFoot', 'LeftToeBase', 'RightFoot', 'RightToeBase']) BEZUG[n] = V(0, 1, 0).applyQuaternion(B[n].getWorldQuaternion(new THREE.Quaternion()).invert());
  function knieVorn(s) {   // Richtung, in die das Knie zeigt: weg von der Linie Hüfte–Knöchel, sonst Fussrichtung
    const h = Z[s + 'UpLeg'], kn = Z[s + 'Leg'], f = Z[s + 'Foot'], l = f.clone().sub(h), t = clamp(kn.clone().sub(h).dot(l) / l.lengthSq(), 0, 1);
    const aus = kn.clone().sub(h.clone().addScaledVector(l, t)), fuss = Z[s + 'ToeBase'].clone().sub(f).setY(0);
    return aus.length() > 0.012 * F ? aus.normalize().lerp(fuss.normalize(), 0.3).normalize() : fuss.normalize();
  }
  function ausrichtenRolle(b, c, ziel, refNeu) {   // wie ausrichten, dazu dreht der Bezug des Knochens in Richtung refNeu
    upd(); const pb = WP(b), d = ziel.clone().sub(pb), v = WP(c).sub(pb); c.position.multiplyScalar(d.length() / v.length());
    const bw = b.getWorldQuaternion(new THREE.Quaternion()), refAlt = BEZUG[b.name.replace('mixamorig', '').replace(/[^A-Za-z0-9]/g, '')].clone().applyQuaternion(bw);
    const basis = (x, r) => { x = x.clone().normalize(); const y = r.clone().addScaledVector(x, -r.dot(x)).normalize(), z = x.clone().cross(y); return new THREE.Matrix4().makeBasis(x, y, z); };
    const R = basis(d, refNeu).multiply(basis(v, refAlt).invert()), q = new THREE.Quaternion().setFromRotationMatrix(R), pw = b.parent.getWorldQuaternion(new THREE.Quaternion());
    b.quaternion.copy(pw.invert().multiply(q).multiply(bw)); upd();
  }
  upd(); B.Hips.position.copy(B.Hips.parent.worldToLocal(Z.Hips.clone())); upd();
  for (const n of ['LeftUpLeg', 'RightUpLeg']) B[n].position.copy(B.Hips.worldToLocal(Z[n].clone())); upd();
  { const kk = (Z.Neck.y - Z.Hips.y) / (WP(B.Neck).y - WP(B.Hips).y); for (const n of ['Spine', 'Spine1', 'Spine2', 'Neck', 'LeftShoulder', 'RightShoulder']) B[n].position.multiplyScalar(kk); upd(); }
  for (const sd of ['Left', 'Right']) { const kv = knieVorn(sd);
    ausrichtenRolle(B[sd + 'UpLeg'], B[sd + 'Leg'], Z[sd + 'Leg'], kv); ausrichtenRolle(B[sd + 'Leg'], B[sd + 'Foot'], Z[sd + 'Foot'], kv);
    ausrichtenRolle(B[sd + 'Foot'], B[sd + 'ToeBase'], Z[sd + 'ToeBase'], V(0, 1, 0)); ausrichtenRolle(B[sd + 'ToeBase'], B[sd + 'ToeEnd'], Z[sd + 'ToeEnd'], V(0, 1, 0)); }
  for (const n of ['Spine2', 'Neck', 'Head', 'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand']) ausrichten(B[n], B[KETTE[n]], Z[KETTE[n]]);
  for (const s of ['Left', 'Right']) { const h = B[s + 'Hand']; h.traverse(o => { if (o !== h && o.isBone && o.parent !== h) o.position.multiplyScalar(0.55); }); for (const c of h.children) if (c.isBone && !/Middle1/.test(c.name)) c.position.multiplyScalar(0.7); }
  upd();
  // Haut-Gewichte
  const BONES = []; k.model.traverse(o => { if (o.isBone) BONES.push(o); }); const BI = new Map(BONES.map((b, i) => [b, i]));
  const KIND = { Hips: 'Spine', Spine: 'Spine1', Spine1: 'Spine2', Spine2: 'Neck', Neck: 'Head', Head: 'HeadTopEnd', LeftShoulder: 'LeftArm', LeftArm: 'LeftForeArm', LeftForeArm: 'LeftHand', LeftHand: 'LeftHandMiddle1', RightShoulder: 'RightArm', RightArm: 'RightForeArm', RightForeArm: 'RightHand', RightHand: 'RightHandMiddle1', LeftUpLeg: 'LeftLeg', LeftLeg: 'LeftFoot', LeftFoot: 'LeftToeBase', LeftToeBase: 'LeftToeEnd', RightUpLeg: 'RightLeg', RightLeg: 'RightFoot', RightFoot: 'RightToeBase', RightToeBase: 'RightToeEnd' };
  const SEG = Object.keys(KIND).map(n => [BI.get(B[n]), WP(B[n]), WP(B[KIND[n]]), n]);
  const P = geo.attributes.position, N = P.count, si = new Uint16Array(N * 4), sw = new Float32Array(N * 4), p = new THREE.Vector3(), t1 = new THREE.Vector3();
  const nur = n => [[BI.get(B[n]), 1]];
  const segAbst = (a, c) => { t1.copy(c).sub(a); const l = t1.lengthSq(), t = l ? clamp(p.clone().sub(a).dot(t1) / l, 0, 1) : 0; return p.distanceTo(a.clone().addScaledVector(t1, t)); };
  const nachAbstand = erlaubt => SEG.filter(sg => erlaubt.includes(sg[3])).map(([b, a, c]) => [b, 1 / Math.pow(segAbst(a, c) / F + 0.01, 5)]).sort((x, y) => y[1] - x[1]).slice(0, 4);
  const BEIN = ['Hips', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase', 'RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase'];
  const OBEN = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand'];
  const ARMR = SEG.filter(sg => ['RightArm', 'RightForeArm', 'RightHand'].includes(sg[3])), ARML = SEG.filter(sg => ['LeftArm', 'LeftForeArm', 'LeftHand'].includes(sg[3]));
  const ZONE = new Uint8Array(N), ZNR = { oben: 0, hips: 1, kopf: 2, hals: 2, rock: 3, bein: 4, becken: 5 };
  for (let v = 0; v < N; v++) {
    p.fromBufferAttribute(P, v); const q = p.clone().divideScalar(F);
    const armR = Math.min(...ARMR.map(([, a, c]) => segAbst(a, c))) / F, armL = Math.min(...ARML.map(([, a, c]) => segAbst(a, c))) / F;
    const z = M.zone(q, armL, armR); ZONE[v] = ZNR[z]; let w;
    if (z === 'hips') w = nur('Hips');
    else if (z === 'kopf') w = nur('Head');
    else if (z === 'hals') w = [[BI.get(B.Head), 0.7], [BI.get(B.Neck), 0.3]];
    else if (z === 'rock') { const r = nachAbstand(BEIN), u = clamp((M.rock[0] - q.y) / M.rock[1], 0, 1) * 0.75, s0 = r.reduce((a, x) => a + x[1], 0); w = [[BI.get(B.Hips), 1 - u], ...r.map(([b, x]) => [b, u * x / s0])]; }
    else if (z === 'becken') w = nachAbstand([...BEIN, 'Spine']);
    else w = nachAbstand(z === 'bein' ? BEIN : OBEN);
    const m = new Map(); for (const [b, x] of w) m.set(b, (m.get(b) || 0) + x);
    const l = [...m].sort((a, b) => b[1] - a[1]).slice(0, 4), sum = l.reduce((a, x) => a + x[1], 0);
    l.forEach(([b, x], i) => { si[v * 4 + i] = b; sw[v * 4 + i] = x / sum; });
  }
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  // Dreiecke weg, die Unterarm/Hand mit Rumpf oder Beinen verbinden (entstehen, wo die Hand in der Ausgangshaltung den Körper berührt)
  { const gruppe = i => { const n = BONES[si[i * 4]].name; return /ForeArm|Hand/.test(n) ? 1 : /Hips|Spine|UpLeg|Leg|Foot|Toe/.test(n) ? 2 : 0; };
    const idx = geo.index.array, neu = []; let weg = 0;
    for (let i = 0; i < idx.length; i += 3) { const g = [gruppe(idx[i]), gruppe(idx[i + 1]), gruppe(idx[i + 2])]; if (g.includes(1) && g.includes(2)) { weg++; continue; } neu.push(idx[i], idx[i + 1], idx[i + 2]); }
    geo.setIndex(neu); k.dreieckeWeg = weg; }
  const skeleton = new THREE.Skeleton(BONES);
  const mat = fm.material.clone(); mat.userData.outlineParameters = { visible: false };
  const mesh = new THREE.SkinnedMesh(geo, mat); mesh.bind(skeleton, new THREE.Matrix4()); mesh.frustumCulled = false; scene.add(mesh);
  k.model.traverse(o => { if (o.isMesh && o !== mesh) o.visible = false; });   // Modellpuppe ausblenden, Skelett bleibt
  // Schrei-Mund: aufgeklebt, folgt dem Kopf
  const U = M.mund, PX = 4000, MX = U.x * F, MY = U.y * F;
  const can = document.createElement('canvas'); can.width = U.b * PX; can.height = U.h * PX; const g = can.getContext('2d');
  const tex = new THREE.CanvasTexture(can); tex.colorSpace = THREE.SRGBColorSpace;
  const tmp = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); tmp.updateMatrixWorld(true);
  const hit = new THREE.Raycaster(V(MX, MY, 2), V(0, 0, -1)).intersectObject(tmp)[0], mz = hit ? hit.point.z : 0.1 * F;
  const mg = new DecalGeometry(tmp, V(MX, MY, mz), new THREE.Euler(0, 0, U.dreh), V(U.b * F, U.h * F, 0.05 * F)), mn = mg.attributes.position.count;
  const ki = new Uint16Array(mn * 4), kw = new Float32Array(mn * 4); for (let i = 0; i < mn; i++) { ki[i * 4] = BI.get(B.Head); kw[i * 4] = 1; }
  mg.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(ki, 4)); mg.setAttribute('skinWeight', new THREE.Float32BufferAttribute(kw, 4));
  const mund = new THREE.SkinnedMesh(mg, new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, roughness: 0.6 }));
  mund.material.userData.outlineParameters = { visible: false }; mund.bind(skeleton, new THREE.Matrix4()); mund.frustumCulled = false; mund.visible = false; scene.add(mund);
  let alt = -1;
  function mundSetzen(o) {
    o = Math.round(clamp(o, 0, 1) * 40) / 40; mund.visible = o > 0.02 && mesh.visible; if (o === alt) return; alt = o; if (o <= 0.02) return;
    const w = can.width, yM = (U.h / 2 - (U.oben - U.y)) * PX, yE = (U.h / 2 - (U.ecke - U.y)) * PX, xl = w / 2 - U.hb * PX, xr = w / 2 + U.hb * PX;
    const unten = yM + (0.3 + 0.7 * o) * U.tief * PX, L = xl + (xr - xl) * 0.045 * o, R = xr - (xr - xl) * 0.045 * o, bz = 0.5 * U.hb * PX;
    const pfad = () => { g.beginPath(); g.moveTo(xl, yE); g.quadraticCurveTo(w / 2, yM * 2 - yE + 6, xr, yE); g.bezierCurveTo(R + 4, yE + (unten - yE) * 0.75, w / 2 + bz, unten, w / 2, unten); g.bezierCurveTo(w / 2 - bz, unten, L - 4, yE + (unten - yE) * 0.75, xl, yE); g.closePath(); };
    g.clearRect(0, 0, w, can.height); pfad(); g.fillStyle = '#5c1717'; g.fill(); g.save(); pfad(); g.clip();
    g.fillStyle = '#e46f7c'; g.beginPath(); g.ellipse(w / 2, unten + 8, bz * 1.1, 10 + 0.85 * U.tief * PX * o, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fbf6f2'; g.beginPath(); g.moveTo(xl, yE - 2); g.quadraticCurveTo(w / 2, yM * 2 - yE + 6, xr, yE - 2); g.lineTo(xr, yE + 9); g.quadraticCurveTo(w / 2, yM * 2 - yE + 17, xl, yE + 9); g.fill();
    g.restore(); pfad(); g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = '#2b0c08'; g.stroke(); tex.needsUpdate = true;
  }
  // Kopf frei halten: Hand oder Ellbogen im (grossen) Kopf → Oberarm seitlich wegdrehen
  const KM = B.Head.worldToLocal(V(...M.kopf.c).multiplyScalar(F)), KR = M.kopf.r * F;
  function kopfFrei() {
    k.root.updateMatrixWorld(true); const _q = new THREE.Quaternion(), _p = new THREE.Quaternion();
    for (const s of ['Left', 'Right']) { const arm = B[s + 'Arm'];
      for (let i = 0; i < 16; i++) { if (i) k.root.updateMatrixWorld(true); const c = B.Head.localToWorld(KM.clone());
        const S = WP(arm), E = WP(B[s + 'ForeArm']), H = WP(B[s + 'Hand']), Mi = E.clone().lerp(H, 0.5);
        const ziel = H.distanceTo(c) < KR + 0.035 * F ? H : Mi.distanceTo(c) < KR + 0.04 * F ? Mi : E.distanceTo(c) < KR + 0.045 * F ? E : null; if (!ziel) break;
        const ax = c.clone().sub(S).cross(ziel.clone().sub(S)); if (ax.lengthSq() < 1e-10) ax.set(0, 0, 1); ax.normalize(); _q.setFromAxisAngle(ax, 4 * Math.PI / 180);
        const bw = arm.getWorldQuaternion(new THREE.Quaternion()); arm.parent.getWorldQuaternion(_p); arm.quaternion.copy(_p.invert().multiply(_q).multiply(bw)); } }
    k.root.updateMatrixWorld(true);
  }
  k.hipsBind = B.Hips.position.clone(); k.fuchsR = B.Hips.position.y / hipsAlt.y; k.ikS = k.fuchsR * 1.05;
  return { mesh, mund, mundSetzen, kopfFrei, ZONE, geo };
}
