// Steckbrief – siehe kampf/REZEPTE.md. Felder: Trefferdaten (total, reach, zone, hits …), name (5 Sprachen),
// kombo (Tastenfolge normal/leicht), trick (Freischalten), ki (wie oft der Computer ihn wählt), pose(P, f, e, H), Bewegung: jedesBild(f) / landung(f, K).
export default [
{
  id: 'bombe',
  name: {"de": "Popo-Bombe", "en": "Bum Bomb", "fr": "Bombe-fesses", "it": "Bomba-sedere", "ru": "Попа-бомба"},
  kombo: { normal: 'Dk', leicht: 'Dk', luft: true },
  griff: 'D+k',   // Richtung + Knopf (Tablet-einfach): halten/antippen + Taste
  trick: { ab: 27, tasten: { normal: '▲ ▼🦶', leicht: '▲ ▼🦶' } },
  ki: { luft: 1, luftKonter: 1 },
  total: 999, reach: 0, zone: 'low', anim: 'bombe', air: true, hits: [],
  texte: { 'w.bumm': {"de": "BUMM!", "en": "BOOM!", "fr": "BOUM !", "it": "BUM!", "ru": "БУМ!"} },
  jedesBild(f) { if (f.t === 1) { f.vy = Math.min(f.vy, -2.2); f.vx = 0.5 * f.dir; } else if (f.t > 8) f.vy += 0.55; },   // schneller fallen
  nachLandung: 'bombeLand',   // nach dem Aufprall sitzt die Figur kurz (Schockwelle trifft beidseitig)
  landung(f, K) {   // Effekte beim Aufprall
    K.addWord('@w.bumm', f.x, K.GROUND - 62 * f.sc, '#ff7043', 1.4, '#3e2723');
    K.addBurst({ x: f.x, y: K.GROUND - 4, t: 0, life: 16, size: 26, col: '#ffcc80' });
    for (let i = 0; i < 14; i++) K.addPart({ type: 'dust', x: f.x + (i - 6.5) * 4, y: K.GROUND - 1, vx: (i - 6.5) * 0.35, vy: -Math.random() * 1.4, life: 26 });
    K.G.shake = 10; K.io.sfx.big();
  },
  pose(P, f, e, { lerp, track, PZ, GUARD, smo, seg, mixP }) {
    track(P, f.t, [[0, PZ.sitAir, 5]]); return;   // Popo voraus nach unten
  },
},
{
  id: 'bombeLand',
  total: 30, reach: 36, zone: 'low', anim: 'bombeLand', both: true, hits: [{ at: 1, len: 4, dmg: 16, knock: 6, trip: true }],
  pose(P, f, e, { lerp, track, PZ, GUARD, smo, seg, mixP }) {
    const t = f.t;
    track(P, t, [[0, { ...PZ.sit, face: 'happy' }, 1], [14, GUARD, 12]]); P.dy = t < 10 ? -6 * Math.sin(Math.PI * seg(t, 0, 10)) : 0;
  },
},
];
