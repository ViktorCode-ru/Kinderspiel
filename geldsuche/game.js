import * as THREE from './lib/three.min.js';

// ============================================================
//  Einstellungen
// ============================================================
const PLAYERS = [
  { name: 'Arthur', icon: '🐻', shirt: 0xff8f00, extra: 'bear' },
  { name: 'Robert', icon: '🐲', shirt: 0x43a047, extra: 'horns' },
];
const GOAL = 10;                 // 10 Franken pro Level
const LEVELS = 10;
const YARD = { x: 15, z: 9 };    // Schulhof: x -15..15, z -9..9
const WALK = 4, RUN = 7.5, TURN = 2.6;   // Tempo gehen/rennen, Drehgeschwindigkeit

function levelConfig(level, mode) {
  const easy = mode === 'leicht';
  const L = level - 1;
  return {
    enemies: [1, 1, 2, 2, 3, 3, 3, 4, 4, 5][L],
    enemySpeed: (1.4 + 0.25 * L) * (easy ? 0.7 : 1),
    chase: (3.5 + 0.45 * L) * (easy ? 0.8 : 1),
    props: Math.min(3 + level, PROPS.length),
    targetTime: 25 + 2 * level,
  };
}

// Münzen (Schweizer Franken)
const COINS = {
  leicht: [{ v: 1, w: 1 }],
  normal: [{ v: 0.5, w: 30 }, { v: 1, w: 35 }, { v: 2, w: 25 }, { v: 5, w: 10 }],
};
const COIN_R = { 0.5: 0.5, 1: 0.6, 2: 0.68, 5: 0.78 };

// Hindernisse auf dem Schulhof (kommen mit jedem Level dazu)
const PROPS = [
  { t: 'tree', x: -10, z: -5 }, { t: 'bench', x: 6, z: -6 }, { t: 'tree', x: 10, z: 4 },
  { t: 'climb', x: -6, z: 4 }, { t: 'tree', x: 2, z: -2 }, { t: 'bench', x: -3, z: 7 },
  { t: 'hoop', x: 12, z: -3 }, { t: 'tree', x: -12, z: 2 }, { t: 'bench', x: 4, z: 5 },
  { t: 'tree', x: -2, z: -6.5 }, { t: 'climb', x: 8, z: 0 }, { t: 'tree', x: -7, z: -1 },
  { t: 'bench', x: -9, z: 7 }, { t: 'tree', x: 13, z: 7 },
];

// ============================================================
//  Speicher (Highscore pro Kind und Modus, pro Gerät)
// ============================================================
const KEY = 'geldsuche-v1';
let save = { sound: true, p: {} };
try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} }
function prog(name, mode) {
  save.p[name] ??= {};
  save.p[name][mode] ??= { unlocked: 1, stars: {}, best: {} };
  return save.p[name][mode];
}
function totalStars(name) {
  let s = 0;
  for (const m of ['leicht', 'normal']) {
    const st = save.p[name]?.[m]?.stars || {};
    for (const k in st) s += st[k];
  }
  return s;
}

// ============================================================
//  Ton: Musik + Effekte (Web Audio)
// ============================================================
let actx = null, master, musicGain, musicBuf = null, musicSrc = null, musicLoading = false;
function initAudio() {
  if (!actx) {
    try {
      actx = new (window.AudioContext || window.webkitAudioContext)();
      master = actx.createGain(); master.connect(actx.destination);
      musicGain = actx.createGain(); musicGain.gain.value = 0.35; musicGain.connect(master);
      master.gain.value = save.sound ? 1 : 0;
    } catch (e) { return; }
  }
  if (actx.state === 'suspended') actx.resume();
  if (!musicBuf && !musicLoading) {
    musicLoading = true;
    fetch('audio/musik.mp3').then(r => r.arrayBuffer()).then(b => actx.decodeAudioData(b))
      .then(buf => { musicBuf = buf; startMusic(); }).catch(() => {});
  }
}
function startMusic() {
  if (!actx || !musicBuf || musicSrc) return;
  musicSrc = actx.createBufferSource(); musicSrc.buffer = musicBuf; musicSrc.loop = true;
  musicSrc.connect(musicGain); musicSrc.start();
}
function setSound(on) {
  save.sound = on; persist();
  if (master) master.gain.value = on ? 1 : 0;
  for (const b of [btnSound, btnSound2]) b.textContent = on ? '🔊' : '🔇';
}
function tone(freq, t0, dur, type = 'sine', vol = 0.3, slideTo) {
  const o = actx.createOscillator(), g = actx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  o.connect(g).connect(master); o.start(t0); o.stop(t0 + dur + 0.05);
}
const sfx = {
  coin() { if (!actx) return; const t = actx.currentTime; tone(988, t, 0.08, 'square', 0.15); tone(1319, t + 0.07, 0.25, 'square', 0.15); },
  kiss() {
    if (!actx) return;
    const t = actx.currentTime, len = 0.12;
    const buf = actx.createBuffer(1, actx.sampleRate * len, actx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
    const n = actx.createBufferSource(); n.buffer = buf;
    const f = actx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 2;
    const g = actx.createGain(); g.gain.value = 1.2;
    n.connect(f).connect(g).connect(master); n.start(t);
    tone(500, t, 0.18, 'sine', 0.35, 180);
  },
  win() { if (!actx) return; const t = actx.currentTime; [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.13, 0.35, 'triangle', 0.25)); },
  lose() { if (!actx) return; const t = actx.currentTime; [392, 330, 262].forEach((f, i) => tone(f, t + i * 0.2, 0.4, 'triangle', 0.25)); },
  click() { if (!actx) return; tone(660, actx.currentTime, 0.06, 'sine', 0.15); },
};

// ============================================================
//  3D-Szene
// ============================================================
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 45, 80);
const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200);

scene.add(new THREE.HemisphereLight(0xffffff, 0x7cb342, 1.6));
const sun = new THREE.DirectionalLight(0xffffff, 1.8);
sun.position.set(-10, 25, 12);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 15, bottom: -15, near: 1, far: 60 });
scene.add(sun);

const mat = (c) => new THREE.MeshToonMaterial({ color: c });
function mesh(geo, color, shadow = true) {
  const m = new THREE.Mesh(geo, typeof color === 'number' ? mat(color) : color);
  m.castShadow = shadow; return m;
}

// --- Boden, Schulhaus, Umgebung ---
(function buildWorld() {
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(120, 80), mat(0x8bc34a));
  grass.rotation.x = -Math.PI / 2; grass.position.y = -0.02; grass.receiveShadow = true; scene.add(grass);

  // Pausenplatz mit Spielfeld-Markierungen (Canvas-Textur)
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 614;
  const g = cv.getContext('2d');
  g.fillStyle = '#b0aaa0'; g.fillRect(0, 0, 1024, 614);
  for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.06})`; g.fillRect(Math.random() * 1024, Math.random() * 614, 3, 3); }
  g.strokeStyle = '#fff'; g.lineWidth = 6;
  g.strokeRect(330, 120, 364, 374); g.beginPath(); g.moveTo(330, 307); g.lineTo(694, 307); g.stroke();
  g.beginPath(); g.arc(512, 307, 50, 0, Math.PI * 2); g.stroke();
  // Himmel-und-Hölle
  const hop = ['#f44336', '#2196f3', '#ffeb3b', '#4caf50', '#9c27b0', '#ff9800'];
  hop.forEach((c, i) => { g.fillStyle = c; g.fillRect(90, 420 - i * 55, 60, 50); });
  g.fillStyle = '#fff'; g.font = 'bold 36px sans-serif';
  hop.forEach((c, i) => g.fillText(String(i + 1), 108, 458 - i * 55));
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(YARD.x * 2 + 2, YARD.z * 2 + 2), new THREE.MeshToonMaterial({ map: tex }));
  yard.rotation.x = -Math.PI / 2; yard.receiveShadow = true; scene.add(yard);

  // Schulhaus hinten
  const school = new THREE.Group();
  const body = mesh(new THREE.BoxGeometry(34, 8, 4), 0xffe0b2); body.position.y = 4; school.add(body);
  const roof = mesh(new THREE.BoxGeometry(35, 1, 5), 0xc62828); roof.position.y = 8.5; school.add(roof);
  for (let i = -15; i <= 15; i += 4) {
    for (const y of [2.5, 5.8]) {
      const w = mesh(new THREE.BoxGeometry(2, 1.6, 0.2), 0x81d4fa, false); w.position.set(i, y, 2.05); school.add(w);
    }
  }
  const door = mesh(new THREE.BoxGeometry(3, 3.4, 0.2), 0x6d4c41, false); door.position.set(1, 1.7, 2.1); school.add(door);
  // Uhr
  const clock = mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.2, 24), 0xffffff, false);
  clock.rotation.x = Math.PI / 2; clock.position.set(1, 6.6, 2.1); school.add(clock);
  school.position.set(0, 0, -YARD.z - 3.2); scene.add(school);

  // Zaun links/rechts/vorne (niedrig)
  const fenceMat = mat(0x8d6e63);
  const post = new THREE.CylinderGeometry(0.08, 0.08, 1, 6);
  const addFence = (x1, z1, x2, z2) => {
    const len = Math.hypot(x2 - x1, z2 - z1), n = Math.round(len / 1.5);
    for (let i = 0; i <= n; i++) {
      const p = new THREE.Mesh(post, fenceMat);
      p.position.set(x1 + (x2 - x1) * i / n, 0.5, z1 + (z2 - z1) * i / n); scene.add(p);
    }
    const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.12, 0.08), fenceMat);
    rail.position.set((x1 + x2) / 2, 0.85, (z1 + z2) / 2); rail.rotation.y = -Math.atan2(z2 - z1, x2 - x1); scene.add(rail);
  };
  addFence(-YARD.x - 1, -YARD.z - 1, -YARD.x - 1, YARD.z + 1);
  addFence(YARD.x + 1, -YARD.z - 1, YARD.x + 1, YARD.z + 1);
  addFence(-YARD.x - 1, YARD.z + 1, YARD.x + 1, YARD.z + 1);
})();

// --- Hindernisse ---
const propGroup = new THREE.Group(); scene.add(propGroup);
let colliders = [];   // {type:'c', x,z,r} oder {type:'b', x,z,hx,hz}
function makeProp(p) {
  const g = new THREE.Group();
  if (p.t === 'tree') {
    const trunk = mesh(new THREE.CylinderGeometry(0.3, 0.4, 2, 8), 0x795548); trunk.position.y = 1; g.add(trunk);
    const top = mesh(new THREE.SphereGeometry(1.5, 10, 8), 0x388e3c); top.position.y = 2.8; g.add(top);
    const top2 = mesh(new THREE.SphereGeometry(1.0, 10, 8), 0x43a047); top2.position.set(0.5, 3.8, 0.2); g.add(top2);
    colliders.push({ type: 'c', x: p.x, z: p.z, r: 0.6 });
  } else if (p.t === 'bench') {
    const seat = mesh(new THREE.BoxGeometry(3, 0.2, 0.8), 0xa1887f); seat.position.y = 0.6; g.add(seat);
    const back = mesh(new THREE.BoxGeometry(3, 0.6, 0.15), 0xa1887f); back.position.set(0, 1.0, -0.35); g.add(back);
    for (const x of [-1.3, 1.3]) { const l = mesh(new THREE.BoxGeometry(0.15, 0.6, 0.7), 0x5d4037); l.position.set(x, 0.3, 0); g.add(l); }
    colliders.push({ type: 'b', x: p.x, z: p.z, hx: 1.6, hz: 0.5 });
  } else if (p.t === 'climb') {
    const cols = [0xe53935, 0x1e88e5, 0xfdd835];
    for (const x of [-1.2, 1.2]) for (const z of [-1, 1]) {
      const pole = mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.4, 8), cols[0]); pole.position.set(x, 1.2, z); g.add(pole);
    }
    for (let i = 0; i < 4; i++) {
      const bar = mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.4, 8), cols[1 + (i % 2)]);
      bar.rotation.z = Math.PI / 2; bar.position.set(0, 0.6 + i * 0.55, i % 2 ? 1 : -1); g.add(bar);
    }
    const top = mesh(new THREE.BoxGeometry(2.6, 0.12, 2.2), 0x1e88e5); top.position.y = 2.4; g.add(top);
    colliders.push({ type: 'b', x: p.x, z: p.z, hx: 1.35, hz: 1.15 });
  } else if (p.t === 'hoop') {
    const pole = mesh(new THREE.CylinderGeometry(0.12, 0.12, 3.6, 8), 0x616161); pole.position.y = 1.8; g.add(pole);
    const board = mesh(new THREE.BoxGeometry(0.15, 1.1, 1.6), 0xffffff); board.position.set(-0.2, 3.6, 0); g.add(board);
    const ring = mesh(new THREE.TorusGeometry(0.35, 0.05, 6, 16), 0xff5722); ring.rotation.x = Math.PI / 2; ring.position.set(-0.6, 3.2, 0); g.add(ring);
    colliders.push({ type: 'c', x: p.x, z: p.z, r: 0.35 });
  }
  g.position.set(p.x, 0, p.z);
  propGroup.add(g);
}
function buildProps(n) {
  propGroup.clear(); colliders = [];
  PROPS.slice(0, n).forEach(makeProp);
}

// --- Figuren ---
function makeKid({ shirt, pants = 0x1565c0, hair = 0x4e342e, skin = 0xffcc99, extra, bad }) {
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  const legGeo = new THREE.CapsuleGeometry(0.16, 0.5, 4, 8);
  const legs = [-0.18, 0.18].map(x => { const l = mesh(legGeo, pants); l.position.set(x, 0.42, 0); body.add(l); return l; });
  const torso = mesh(new THREE.CapsuleGeometry(0.36, 0.45, 4, 10), shirt); torso.position.y = 1.08; body.add(torso);
  const armGeo = new THREE.CapsuleGeometry(0.11, 0.45, 4, 8);
  const arms = [-0.48, 0.48].map(x => { const a = mesh(armGeo, shirt); a.position.set(x, 1.1, 0); body.add(a); return a; });
  const head = new THREE.Group(); head.position.y = 1.95; body.add(head);
  head.add(mesh(new THREE.SphereGeometry(0.5, 16, 12), skin));
  const hairM = mesh(new THREE.SphereGeometry(0.53, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2.2), hair);
  hairM.rotation.x = -0.25; head.add(hairM);
  for (const x of [-0.17, 0.17]) {
    const eye = mesh(new THREE.SphereGeometry(0.11, 10, 8), 0xffffff, false); eye.position.set(x, 0.08, 0.42); head.add(eye);
    const pupil = mesh(new THREE.SphereGeometry(0.06, 8, 6), 0x111111, false); pupil.position.set(x, 0.08, 0.52); head.add(pupil);
  }
  let drool = null;
  if (bad) {
    // Kussmund + Sabber
    const lips = mesh(new THREE.TorusGeometry(0.11, 0.06, 8, 16), 0xe91e63, false); lips.position.set(0, -0.2, 0.47); head.add(lips);
    const brows = mesh(new THREE.BoxGeometry(0.5, 0.06, 0.05), 0x3e2723, false); brows.position.set(0, 0.26, 0.47); head.add(brows);
    drool = mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshToonMaterial({ color: 0x80deea, transparent: true, opacity: 0.85 }), false);
    drool.position.set(0.05, -0.3, 0.5); head.add(drool);
  } else {
    const smile = mesh(new THREE.TorusGeometry(0.15, 0.035, 6, 16, Math.PI), 0x8d2a2a, false);
    smile.rotation.z = Math.PI; smile.position.set(0, -0.15, 0.46); head.add(smile);
  }
  if (extra === 'bear') {
    for (const x of [-0.35, 0.35]) { const e = mesh(new THREE.SphereGeometry(0.17, 10, 8), 0x6d4c41); e.position.set(x, 0.42, -0.05); head.add(e); }
  } else if (extra === 'horns') {
    for (const x of [-0.25, 0.25]) {
      const h = mesh(new THREE.ConeGeometry(0.1, 0.35, 8), 0x9e9e9e); h.position.set(x, 0.55, 0); h.rotation.z = x > 0 ? -0.35 : 0.35; head.add(h);
    }
  } else if (extra === 'cap') {
    const cap = mesh(new THREE.CylinderGeometry(0.5, 0.52, 0.18, 16), shirt); cap.position.y = 0.4; head.add(cap);
    const peak = mesh(new THREE.BoxGeometry(0.5, 0.05, 0.4), shirt); peak.position.set(0, 0.33, 0.5); head.add(peak);
  }
  root.scale.setScalar(1.25);
  root.userData = { legs, arms, body, head, drool, phase: Math.random() * 6 };
  return root;
}
function animateKid(k, moving, dt, t) {
  const u = k.userData;
  u.phase += dt * (moving ? 9 * Math.max(0.7, u.runFactor || 1) : 3);
  const s = moving ? Math.sin(u.phase) * 0.7 : 0;
  u.legs[0].rotation.x = s; u.legs[1].rotation.x = -s;
  u.arms[0].rotation.x = -s; u.arms[1].rotation.x = s;
  u.body.position.y = moving ? Math.abs(Math.sin(u.phase)) * 0.08 : Math.sin(u.phase) * 0.02;
  if (u.drool) {
    const p = (t * 0.8 + u.phase * 0.05) % 1;
    u.drool.position.y = -0.3 - p * 0.9; u.drool.scale.setScalar(0.6 + p); u.drool.material.opacity = 0.9 * (1 - p);
  }
}

// --- Münzen ---
const coinGeos = {}, coinMats = {};
function coinLook(v) {
  if (!coinMats[v]) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 128;
    const g = cv.getContext('2d');
    g.fillStyle = '#e8e8e8'; g.beginPath(); g.arc(64, 64, 62, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#9e9e9e'; g.lineWidth = 6; g.beginPath(); g.arc(64, 64, 54, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#555'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'bold 64px sans-serif'; g.fillText(v === 0.5 ? '½' : String(v), 64, 62);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    tex.center.set(0.5, 0.5); tex.rotation = Math.PI / 2;
    const face = new THREE.MeshToonMaterial({ map: tex, emissive: 0x333333 });
    const rim = new THREE.MeshToonMaterial({ color: 0xbdbdbd, emissive: 0x222222 });
    coinMats[v] = [rim, face, face];
    coinGeos[v] = new THREE.CylinderGeometry(COIN_R[v], COIN_R[v], 0.1, 24);
  }
  return [coinGeos[v], coinMats[v]];
}
function makeCoin(v) {
  const [geo, m] = coinLook(v);
  const c = new THREE.Mesh(geo, m); c.rotation.x = Math.PI / 2 - 0.6; c.castShadow = true;
  const holder = new THREE.Group(); holder.add(c);
  const glow = new THREE.Mesh(new THREE.CircleGeometry(COIN_R[v] * 1.3, 20),
    new THREE.MeshBasicMaterial({ color: 0xfff176, transparent: true, opacity: 0.45 }));
  glow.rotation.x = -Math.PI / 2; glow.position.y = -0.84;
  holder.add(glow);
  holder.userData = { v, spin: Math.random() * 6 };
  return holder;
}

// ============================================================
//  Kamera passt sich dem Bildschirm an
// ============================================================
function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  updateCamera(1);
}
const camLook = new THREE.Vector3(0, 0, 1.2);
function updateCamera(a) {
  const k = Math.max(1, (16 / 9) / camera.aspect);
  let tx = 0, tz = 1.2, oy = 24 * k, oz = 17 * k;
  if (S.hero) {
    const h = S.hero.position, fx = Math.sin(S.heading), fz = Math.cos(S.heading);
    camLook.lerp(new THREE.Vector3(h.x + fx * 4, 0.5, h.z + fz * 4), a);
    camera.position.lerp(new THREE.Vector3(h.x - fx * 10.5 * k, 9.5 * k, h.z - fz * 10.5 * k), a);
    camera.lookAt(camLook);
    return;
  }
  camLook.lerp(new THREE.Vector3(tx, 0, tz), a);
  camera.position.lerp(new THREE.Vector3(camLook.x, oy, camLook.z + oz), a);
  camera.lookAt(camLook);
}
window.addEventListener('resize', resize);

// ============================================================
//  Spielzustand
// ============================================================
const S = { state: 'menu', player: null, mode: 'leicht', level: 1, money: 0, lives: 3, time: 0, livesLost: 0,
  hero: null, heading: Math.PI, enemies: [], coins: [], knock: new THREE.Vector2(), invuln: 0, keys: {},
  steer: 0, speed: 0, useKeys: false };
const dynGroup = new THREE.Group(); scene.add(dynGroup);
const labels = document.getElementById('labels');

function rnd(a, b) { return a + Math.random() * (b - a); }
function blocked(x, z, r) {
  for (const c of colliders) {
    if (c.type === 'c' ? Math.hypot(x - c.x, z - c.z) < c.r + r : Math.abs(x - c.x) < c.hx + r && Math.abs(z - c.z) < c.hz + r) return true;
  }
  return false;
}
function freeSpot(r, avoid, minDist) {
  for (let i = 0; i < 200; i++) {
    const x = rnd(-YARD.x + 1, YARD.x - 1), z = rnd(-YARD.z + 1, YARD.z - 1);
    if (blocked(x, z, r + 0.3)) continue;
    if (avoid && Math.hypot(x - avoid.x, z - avoid.z) < minDist) continue;
    return { x, z };
  }
  return { x: 0, z: 0 };
}
// Figur aus Hindernissen und vom Rand wegschieben
function resolve(p, r) {
  for (const c of colliders) {
    if (c.type === 'c') {
      const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), m = c.r + r;
      if (d < m && d > 0.0001) { p.x = c.x + dx / d * m; p.z = c.z + dz / d * m; }
    } else {
      const cx = Math.max(c.x - c.hx, Math.min(p.x, c.x + c.hx)), cz = Math.max(c.z - c.hz, Math.min(p.z, c.z + c.hz));
      const dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz);
      if (d < r) {
        if (d > 0.0001) { p.x = cx + dx / d * r; p.z = cz + dz / d * r; }
        else { // Mittelpunkt in der Box: zur nächsten Seite schieben
          const ox = c.hx + r - Math.abs(p.x - c.x), oz = c.hz + r - Math.abs(p.z - c.z);
          if (ox < oz) p.x += Math.sign(p.x - c.x || 1) * ox; else p.z += Math.sign(p.z - c.z || 1) * oz;
        }
      }
    }
  }
  p.x = Math.max(-YARD.x + r, Math.min(YARD.x - r, p.x));
  p.z = Math.max(-YARD.z + r, Math.min(YARD.z - r, p.z));
}

function pickCoinValue() {
  const list = COINS[S.mode], sum = list.reduce((a, c) => a + c.w, 0);
  let r = Math.random() * sum;
  for (const c of list) { if ((r -= c.w) <= 0) return c.v; }
  return 1;
}
function spawnCoin(value, at) {
  const c = makeCoin(value ?? pickCoinValue());
  const p = at || freeSpot(0.6, S.hero?.position, 3);
  c.position.set(p.x, 0.85, p.z);
  dynGroup.add(c); S.coins.push(c);
  return c;
}

function startLevel(level) {
  S.level = level; S.money = 0; S.lives = 3; S.livesLost = 0; S.time = 0; S.invuln = 0; S.heading = Math.PI; resetSticks();
  S.knock.set(0, 0);
  const cfg = S.cfg = levelConfig(level, S.mode);
  dynGroup.clear(); labels.innerHTML = ''; S.enemies = []; S.coins = [];
  buildProps(cfg.props);

  const pl = PLAYERS.find(p => p.name === S.player);
  S.hero = makeKid({ shirt: pl.shirt, extra: pl.extra });
  S.hero.position.set(0, 0, YARD.z - 2); resolve(S.hero.position, 0.5);
  S.hero.rotation.y = S.heading;
  dynGroup.add(S.hero);
  dynGroup.add(arrow);

  const badShirts = [0x6a1b9a, 0x37474f, 0xad1457, 0x4527a0, 0x00695c];
  for (let i = 0; i < cfg.enemies; i++) {
    const e = makeKid({ shirt: badShirts[i % badShirts.length], pants: 0x263238, hair: 0x212121, skin: 0xf0b48a, extra: 'cap', bad: true });
    const p = freeSpot(0.5, S.hero.position, 9);
    e.position.set(p.x, 0, p.z);
    const bubble = document.createElement('div'); bubble.className = 'bubble hidden'; bubble.textContent = 'Willst du mich küssen? 💋';
    labels.appendChild(bubble);
    e.userData.bubble = bubble; e.userData.wander = freeSpot(0.5); e.userData.wait = 0;
    dynGroup.add(e); S.enemies.push(e);
  }
  for (let i = 0; i < 5; i++) spawnCoin();
  updateHud();

  show('scrBanner');
  document.getElementById('bannerTitle').textContent = 'Level ' + level;
  document.getElementById('bannerSub').textContent = '🪙 ' + GOAL + ' Fr.';
  document.getElementById('hud').classList.remove('hidden');
  S.state = 'intro'; S.introT = 1.6;
}

function updateHud() {
  document.getElementById('hudLevel').textContent = S.level;
  document.getElementById('hudMoney').textContent = fmt(S.money) + ' / ' + GOAL + ' Fr.';
  document.getElementById('bar').style.width = Math.min(100, S.money / GOAL * 100) + '%';
  const hl = document.getElementById('hudLives');
  if (S.mode === 'leicht') hl.classList.add('hidden');
  else { hl.classList.remove('hidden'); hl.textContent = '❤️'.repeat(S.lives) + '🤍'.repeat(3 - S.lives); }
}
function fmt(v) { return Number.isInteger(v) ? String(v) : v.toFixed(2); }

function floatText(text, pos, cls = '') {
  const v = new THREE.Vector3(pos.x, 2.6, pos.z).project(camera);
  const el = document.createElement('div'); el.className = 'float ' + cls; el.textContent = text;
  el.style.left = (v.x + 1) / 2 * window.innerWidth + 'px'; el.style.top = (1 - v.y) / 2 * window.innerHeight + 'px';
  labels.appendChild(el); setTimeout(() => el.remove(), 1000);
}

function hitByEnemy(e) {
  sfx.kiss();
  floatText('💋 Schmatz!', S.hero.position, 'kiss');
  if (navigator.vibrate) navigator.vibrate(120);
  const dx = S.hero.position.x - e.position.x, dz = S.hero.position.z - e.position.z, d = Math.hypot(dx, dz) || 1;
  S.knock.set(dx / d * 12, dz / d * 12);
  S.invuln = 1.6;
  e.userData.wait = 1.2;   // Gegner wartet kurz
  if (S.mode === 'leicht') {
    if (S.money >= 1) {   // eine Münze fällt runter und rollt weg
      S.money -= 1; updateHud();
      const p = freeSpot(0.6, S.hero.position, 2.5);
      const c = spawnCoin(1, { x: S.hero.position.x, z: S.hero.position.z });
      c.userData.roll = { x: p.x, z: p.z };
    }
  } else {
    S.lives--; S.livesLost++; updateHud();
    if (S.lives <= 0) { endLevel(false); }
  }
}

function endLevel(won) {
  S.state = 'over';
  for (const e of S.enemies) e.userData.bubble.classList.add('hidden');
  document.getElementById('hud').classList.add('hidden');
  if (!won) { sfx.lose(); setTimeout(() => show('scrLose'), 500); return; }
  sfx.win();
  const cfg = S.cfg;
  let stars;
  if (S.mode === 'leicht') stars = S.time <= cfg.targetTime ? 3 : S.time <= cfg.targetTime * 1.5 ? 2 : 1;
  else stars = S.livesLost === 0 && S.time <= cfg.targetTime ? 3 : S.livesLost <= 1 ? 2 : 1;
  const pr = prog(S.player, S.mode);
  pr.stars[S.level] = Math.max(pr.stars[S.level] || 0, stars);
  const prevBest = pr.best[S.level];
  if (!prevBest || S.time < prevBest) pr.best[S.level] = Math.round(S.time * 10) / 10;
  if (S.level < LEVELS) pr.unlocked = Math.max(pr.unlocked, S.level + 1);
  persist();
  document.getElementById('winStars').innerHTML =
    [1, 2, 3].map(i => `<span class="${i <= stars ? '' : 'off'}" style="animation-delay:${i * 0.25}s">⭐</span>`).join('');
  const rec = !prevBest || S.time < prevBest ? ' 🏆 Rekord!' : '';
  document.getElementById('winInfo').textContent = '⏱️ ' + Math.round(S.time) + ' s' + rec;
  document.getElementById('btnNext').classList.toggle('hidden', S.level >= LEVELS);
  setTimeout(() => show('scrWin'), 400);
}

// ============================================================
//  Steuerung: zwei Daumen (links lenken, rechts Tempo) + Pfeiltasten
// ============================================================
const touchLayer = document.getElementById('touch');
const knobL = document.getElementById('knobL'), knobR = document.getElementById('knobR');
const trackR = document.getElementById('trackR');
const hasTouch = navigator.maxTouchPoints > 0 || 'ontouchstart' in window;
document.body.classList.toggle('no-touch', !hasTouch);
const sticks = { L: null, R: null };   // aktive Finger: {id, x0}
function resetSticks() {
  sticks.L = sticks.R = null; S.steer = 0; S.speed = 0;
  knobL.style.transform = 'translateX(0px)'; setSpeedKnob(0);
}
function setSpeedKnob(v) {   // v: 0 (unten, stehen) .. 1 (oben, rennen)
  const h = trackR.clientHeight - knobR.offsetHeight;
  knobR.style.transform = `translateY(${-v * h}px)`;
}
function speedFromY(y) {
  const r = trackR.getBoundingClientRect(), pad = knobR.offsetHeight / 2;
  return Math.max(0, Math.min(1, (r.bottom - pad - y) / (r.height - 2 * pad)));
}
function onDown(e) {
  if (S.state !== 'play' && S.state !== 'intro') return;
  e.preventDefault(); S.useKeys = false;
  if (e.clientX < window.innerWidth / 2) { sticks.L = { id: e.pointerId, x0: e.clientX }; }
  else { sticks.R = { id: e.pointerId }; S.speed = speedFromY(e.clientY); setSpeedKnob(S.speed); }
  touchLayer.setPointerCapture?.(e.pointerId);
}
function onMove(e) {
  if (sticks.L && e.pointerId === sticks.L.id) {
    const dx = Math.max(-80, Math.min(80, e.clientX - sticks.L.x0));
    S.steer = dx / 80; knobL.style.transform = `translateX(${dx}px)`;
  } else if (sticks.R && e.pointerId === sticks.R.id) {
    S.speed = speedFromY(e.clientY); setSpeedKnob(S.speed);
  }
}
function onUp(e) {
  if (sticks.L && e.pointerId === sticks.L.id) { sticks.L = null; S.steer = 0; knobL.style.transform = 'translateX(0px)'; }
  if (sticks.R && e.pointerId === sticks.R.id) { sticks.R = null; S.speed = 0; setSpeedKnob(0); }
}
touchLayer.addEventListener('pointerdown', onDown);
touchLayer.addEventListener('pointermove', onMove);
touchLayer.addEventListener('pointerup', onUp);
touchLayer.addEventListener('pointercancel', onUp);
window.addEventListener('keydown', e => {
  S.keys[e.key] = true;
  if (e.key.startsWith('Arrow')) { e.preventDefault(); S.useKeys = true; }
});
window.addEventListener('keyup', e => { S.keys[e.key] = false; });

// Pfeil zur nächsten Münze
const arrow = new THREE.Group();
{
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.9, 12), new THREE.MeshBasicMaterial({ color: 0xffd600 }));
  cone.rotation.x = Math.PI / 2; arrow.add(cone);
}

// ============================================================
//  Spiel-Schleife
// ============================================================
let lastT = performance.now(), t = 0;
function loop() {
  const now = performance.now(), dt = Math.min((now - lastT) / 1000, 0.05); lastT = now; t += dt;

  if (S.state === 'intro') {
    S.introT -= dt;
    if (S.introT <= 0) { hideAll(); S.state = 'play'; }
  }
  document.body.classList.toggle('playing', S.state === 'play' || S.state === 'intro');
  {
  }

  if (S.hero && (S.state === 'play' || S.state === 'intro' || S.state === 'over')) {
    const h = S.hero.position, playing = S.state === 'play';
    let moving = false;

    if (playing) {
      S.time += dt;
      // Bewegung: lenken + Tempo
      let steer = S.steer, v;
      if (S.useKeys) {
        const k = S.keys;
        steer = (k.ArrowRight ? 1 : 0) - (k.ArrowLeft ? 1 : 0);
        v = k.ArrowUp ? RUN : k.ArrowDown ? 0 : WALK;
      } else {
        v = S.speed < 0.12 ? 0 : 1.5 + (RUN - 1.5) * (S.speed - 0.12) / 0.88;
      }
      S.heading -= steer * TURN * dt;
      S.hero.rotation.y = S.heading;
      if (v > 0 && S.knock.length() < 3) {
        h.x += Math.sin(S.heading) * v * dt; h.z += Math.cos(S.heading) * v * dt; moving = true;
      }
      S.hero.userData.runFactor = v / WALK;
      h.x += S.knock.x * dt; h.z += S.knock.y * dt; S.knock.multiplyScalar(Math.pow(0.02, dt));
      resolve(h, 0.5);

      // Münzen einsammeln
      for (let i = S.coins.length - 1; i >= 0; i--) {
        const c = S.coins[i];
        if (c.userData.roll) continue;
        if (Math.hypot(c.position.x - h.x, c.position.z - h.z) < 0.95) {
          S.money = Math.round((S.money + c.userData.v) * 100) / 100;
          sfx.coin(); floatText('+' + (c.userData.v === 0.5 ? '50 Rp.' : c.userData.v + ' Fr.'), c.position);
          dynGroup.remove(c); S.coins.splice(i, 1);
          updateHud();
          if (S.money >= GOAL) { endLevel(true); break; }
          if (S.coins.length < 5) spawnCoin();
        }
      }
      S.invuln = Math.max(0, S.invuln - dt);
    }
    // Pfeil zeigt zur nächsten Münze
    let best = null, bd = 1e9;
    for (const c of S.coins) { const d = Math.hypot(c.position.x - h.x, c.position.z - h.z); if (d < bd) { bd = d; best = c; } }
    arrow.visible = !!best && bd > 2.5 && S.state === 'play';
    if (best) {
      const ang = Math.atan2(best.position.x - h.x, best.position.z - h.z);
      arrow.position.set(h.x + Math.sin(ang) * 1.9, 0.35 + Math.sin(t * 6) * 0.08, h.z + Math.cos(ang) * 1.9);
      arrow.rotation.y = ang;
    }
    S.hero.visible = !(S.invuln > 0 && Math.floor(t * 12) % 2);
    animateKid(S.hero, moving, dt, t);

    // Gegner
    for (const e of S.enemies) {
      const u = e.userData, p = e.position;
      const dh = Math.hypot(h.x - p.x, h.z - p.z);
      let mv = false;
      if (playing) {
        if (u.wait > 0) u.wait -= dt;
        else {
          const chasing = dh < S.cfg.chase && S.invuln <= 0;
          const tgt = chasing ? h : u.wander;
          const dx = tgt.x - p.x, dz = tgt.z - p.z, d = Math.hypot(dx, dz);
          if (!chasing && d < 0.5) { u.wander = freeSpot(0.5); u.wait = rnd(0.3, 1.5); }
          else if (d > 0.01) {
            const sp = S.cfg.enemySpeed * (chasing ? 1.15 : 0.7);
            p.x += dx / d * sp * dt; p.z += dz / d * sp * dt; e.rotation.y = Math.atan2(dx, dz); mv = true;
          }
        }
        // Gegner nicht übereinander
        for (const o of S.enemies) if (o !== e) {
          const ox = p.x - o.position.x, oz = p.z - o.position.z, od = Math.hypot(ox, oz);
          if (od < 1 && od > 0.001) { p.x += ox / od * (1 - od) * 0.5; p.z += oz / od * (1 - od) * 0.5; }
        }
        resolve(p, 0.5);
        if (dh < 1.0 && S.invuln <= 0 && S.state === 'play') hitByEnemy(e);
      }
      animateKid(e, mv, dt, t);
      // Sprechblase
      const b = u.bubble;
      if (playing && dh < S.cfg.chase + 1.5) {
        const v = new THREE.Vector3(p.x, 2.9, p.z).project(camera);
        b.style.left = (v.x + 1) / 2 * window.innerWidth + 'px'; b.style.top = (1 - v.y) / 2 * window.innerHeight + 'px';
        b.classList.remove('hidden');
      } else b.classList.add('hidden');
    }

    // Münzen drehen / wegrollen
    for (const c of S.coins) {
      c.userData.spin += dt * 2.5;
      c.rotation.y = Math.atan2(camera.position.x - c.position.x, camera.position.z - c.position.z) + Math.sin(c.userData.spin) * 0.6;
      c.position.y = 0.85 + Math.sin(c.userData.spin * 1.3) * 0.12;
      const r = c.userData.roll;
      if (r) {
        const dx = r.x - c.position.x, dz = r.z - c.position.z, d = Math.hypot(dx, dz);
        if (d < 0.1) c.userData.roll = null;
        else { const s = Math.min(d, 6 * dt); c.position.x += dx / d * s; c.position.z += dz / d * s; }
      }
    }
  }
  updateCamera(1 - Math.pow(0.02, dt));
  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}

// ============================================================
//  Menüs
// ============================================================
const screens = ['scrPlayer', 'scrMode', 'scrLevels', 'scrBanner', 'scrWin', 'scrLose'];
function hideAll() { screens.forEach(s => document.getElementById(s).classList.add('hidden')); }
function show(id) { hideAll(); document.getElementById(id).classList.remove('hidden'); }

function showPlayers() {
  S.state = 'menu'; S.hero = null; dynGroup.clear(); labels.innerHTML = '';
  document.getElementById('hud').classList.add('hidden');
  buildProps(6);
  const row = document.getElementById('playerRow'); row.innerHTML = '';
  for (const p of PLAYERS) {
    const b = document.createElement('button'); b.className = 'card';
    b.innerHTML = `<span class="big">${p.icon}</span><span>${p.name}</span><small>⭐ ${totalStars(p.name)}</small>`;
    b.onclick = () => { initAudio(); sfx.click(); S.player = p.name; showMode(); };
    row.appendChild(b);
  }
  show('scrPlayer');
}
function showMode() {
  const p = PLAYERS.find(x => x.name === S.player);
  document.getElementById('modeTitle').textContent = p.icon + ' ' + p.name;
  show('scrMode');
}
document.querySelectorAll('#scrMode .card').forEach(b => b.onclick = () => { sfx.click(); S.mode = b.dataset.mode; showLevels(); });
function showLevels() {
  S.state = 'menu'; S.hero = null; dynGroup.clear(); labels.innerHTML = '';
  document.getElementById('hud').classList.add('hidden');
  const p = PLAYERS.find(x => x.name === S.player), pr = prog(S.player, S.mode);
  document.getElementById('levelsTitle').textContent = p.icon + ' ' + p.name + '  ' + (S.mode === 'leicht' ? '🐢' : '🐇');
  const grid = document.getElementById('levelGrid'); grid.innerHTML = '';
  for (let l = 1; l <= LEVELS; l++) {
    const b = document.createElement('button'), open = l <= pr.unlocked, st = pr.stars[l] || 0;
    b.className = 'lv' + (open ? '' : ' locked');
    b.innerHTML = open ? `${l}<small>${'⭐'.repeat(st)}${'☆'.repeat(3 - st)}</small>` : '🔒';
    if (open) b.onclick = () => { initAudio(); sfx.click(); startLevel(l); };
    grid.appendChild(b);
  }
  show('scrLevels');
}
document.querySelectorAll('[data-back]').forEach(b => b.onclick = () => {
  sfx.click();
  const to = b.dataset.back; if (to === 'scrPlayer') showPlayers(); else if (to === 'scrMode') showMode(); else show(to);
});
const btnSound = document.getElementById('btnSound'), btnSound2 = document.getElementById('btnSound2');
for (const b of [btnSound, btnSound2]) b.onclick = () => { initAudio(); setSound(!save.sound); };
document.getElementById('btnHome').onclick = () => { sfx.click(); showLevels(); };
document.getElementById('btnLevels').onclick = document.getElementById('btnLevels2').onclick = () => { sfx.click(); showLevels(); };
document.getElementById('btnRetry').onclick = document.getElementById('btnRetry2').onclick = () => { sfx.click(); startLevel(S.level); };
document.getElementById('btnNext').onclick = () => { sfx.click(); startLevel(Math.min(LEVELS, S.level + 1)); };

// Musik pausieren, wenn die App im Hintergrund ist
document.addEventListener('visibilitychange', () => {
  if (!actx) return;
  if (document.hidden) actx.suspend(); else actx.resume();
});

resize();
setSound(save.sound);
showPlayers();
loop();

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('service-worker.js');

// Für Tests
window.__S = S;
