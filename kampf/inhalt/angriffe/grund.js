// Steckbrief – siehe kampf/REZEPTE.md. Felder: Trefferdaten (total, reach, zone, hits …), name (5 Sprachen),
// kombo (Tastenfolge normal/leicht), trick (Freischalten), ki (wie oft der Computer ihn wählt), pose(P, f, e, H), Bewegung: jedesBild(f) / landung(f, K).
export default [
{
  id: 'punch',
  total: 16, reach: 30, zone: 'high', anim: 'punch', hits: [{ at: 4, len: 3, dmg: 5, knock: 2 }],
  pose(P, f, e, { lerp, track, PZ, GUARD, smo, seg, mixP }) {
    P.fU = lerp(38, 90, e); P.fF = lerp(150, 90, e); P.lean = 10 * e; P.fT = 18; P.bT = -22;
  },
},
{
  id: 'kick',
  total: 24, reach: 38, zone: 'mid',  anim: 'kick',  hits: [{ at: 7, len: 4, dmg: 8, knock: 3.5 }],
  pose(P, f, e, { lerp, track, PZ, GUARD, smo, seg, mixP }) {
    P.fT = lerp(12, 92, e); P.fS = lerp(-4, 96, e); P.bT = -12; P.bS = -14; P.lean = -16 * e; P.fU = 60; P.fF = 110; P.bU = -20; P.bF = 20;
  },
},
{
  id: 'lowkick',
  total: 22, reach: 36, zone: 'low',  anim: 'lowkick', crouch: true, hits: [{ at: 6, len: 4, dmg: 6, knock: 2.5 }],
  pose(P, f, e, { lerp, track, PZ, GUARD, smo, seg, mixP }) {
    Object.assign(P, { bT: 50, bS: -48, lean: 6, drop: 6 }); P.fT = lerp(70, 88, e); P.fS = lerp(-20, 90, e);
  },
},
{
  id: 'airkick',
  total: 999, reach: 30, zone: 'air', anim: 'airkick', air: true, hits: [{ at: 3, len: 40, dmg: 8, knock: 3 }],
  pose(P, f, e, { lerp, track, PZ, GUARD, smo, seg, mixP }) {
    Object.assign(P, { fT: 80, fS: 85, bT: 20, bS: -50, lean: -10, fU: 100, fF: 120 });
  },
},
{
  id: 'dash',
  total: 34, reach: 30, zone: 'mid', anim: 'dash', dash: [6, 20, 4.3], hits: [{ at: 6, len: 14, dmg: 14, knock: 8 }],
  pose(P, f, e, { lerp, track, PZ, GUARD, smo, seg, mixP }) {
    const head = ['bock', 'nashorn', 'rentier'].includes(f.ch);
    Object.assign(P, { lean: head ? 48 : 32, fT: 40, fS: 0, bT: -40, bS: -60, fU: head ? -20 : 92, fF: head ? 0 : 92, bU: -30, bF: -10 });
  },
},
{
  id: 'proj',
  total: 30, reach: 0, zone: 'mid', anim: 'cast', spawnAt: 10, hits: [],
  pose(P, f, e, { lerp, track, PZ, GUARD, smo, seg, mixP }) {
    P.fU = lerp(38, 90, e); P.fF = lerp(150, 90, e); P.bU = lerp(22, 85, e); P.bF = lerp(140, 85, e); P.lean = 8 * e;
    if (f.ch === 'drache' || f.ch === 'lama' || f.ch === 'elefant') P.head = 12 * e;
  },
},
{
  id: 'kiss',
  total: 36, reach: 30, zone: 'mid', anim: 'kiss', hits: [{ at: 8, len: 5, kiss: true }],
  pose(P, f, e, { lerp, track, PZ, GUARD, smo, seg, mixP }) {
    if (f.gift && f.gift !== 'kiss') { P.lean = 10 * e; P.fU = lerp(38, 85, e); P.fF = lerp(150, 80, e); P.face = 'happy'; return; }
    P.lean = 26 * e; P.fU = -30; P.fF = -20; P.bU = -40; P.bF = -30; P.head = 8 * e; P.face = e > 0.8 ? 'kiss' : 'normal'; P.fT = 30; P.bT = -20;
  },
},
{
  id: 'wurf',
  total: 50, reach: 24, zone: 'mid', anim: 'wurf', grab: true, hits: [{ at: 18, len: 4, grab: true, dmg: 22 }],
  pose(P, f, e, { lerp, track, PZ, GUARD, smo, seg, mixP }) {
    if (f.t < 18) Object.assign(P, { lean: 12, fU: 80, fF: 100, bU: 72, bF: 95, fT: 30, fS: -10, bT: -30, bS: -40, drop: 3, face: 'tense' });
    else Object.assign(P, { lean: -26, fU: 175, fF: 200, bU: 165, bF: 190, fT: 20, fS: 0, bT: -25, bS: -35, face: 'happy' });
  },
},
];
