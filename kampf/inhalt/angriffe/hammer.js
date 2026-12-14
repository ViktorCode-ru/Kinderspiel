// Steckbrief – siehe kampf/REZEPTE.md. Felder: Trefferdaten (total, reach, zone, hits …), name (5 Sprachen),
// kombo (Tastenfolge normal/leicht), trick (Freischalten), ki (wie oft der Computer ihn wählt), pose(P, f, e, H), Bewegung: jedesBild(f) / landung(f, K).
export default [
{
  id: 'hammer',
  name: {"de": "Himmelshammer", "en": "Sky Hammer", "fr": "Marteau céleste", "it": "Martello celeste", "ru": "Небесный молот"},
  kombo: { normal: 'Upp', leicht: 'Up', luft: true },
  griff: '+p',   // Richtung + Knopf (Tablet-einfach): halten/antippen + Taste
  ki: { luft: 1, luftKonter: 2 },
  total: 999, reach: 30, zone: 'over', anim: 'hammer', air: true,
            hits: [{ at: 3, len: 6, dmg: 7, knock: 2 }, { at: 12, len: 30, dmg: 10, knock: 5 }],
  jedesBild(f) { if (f.t === 1) f.vy = Math.min(f.vy, -1.5); if (f.t === 12) f.vy = 5; },
  pose(P, f, e, { lerp, track, PZ, GUARD, smo, seg, mixP }) {
    if (f.t < 12) Object.assign(P, { fU: 172, fF: 182, bU: 160, bF: 176, fT: 60, fS: -20, bT: 20, bS: -40, lean: -10 });
    else Object.assign(P, { fU: 105, fF: 70, bU: 100, bF: 65, fT: 50, fS: 0, bT: 10, bS: -30, lean: 22 });
  },
},
];
