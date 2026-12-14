// Steckbrief – siehe kampf/REZEPTE.md. Felder: Trefferdaten (total, reach, zone, hits …), name (5 Sprachen),
// kombo (Tastenfolge normal/leicht), trick (Freischalten), ki (wie oft der Computer ihn wählt), pose(P, f, e, H), Bewegung: jedesBild(f) / landung(f, K).
export default [
{
  id: 'rakete',
  name: {"de": "Raketentritt", "en": "Rocket Kick", "fr": "Coup fusée", "it": "Calcio razzo", "ru": "Удар-ракета"},
  kombo: { normal: 'ppk', leicht: 'pk' },
  griff: 'B+k',   // Richtung + Knopf (Tablet-einfach): halten/antippen + Taste
  ki: { nah: 1, bestrafen: 1 },
  total: 38, reach: 34, zone: 'rise', anim: 'rakete', launch: { vy: -5.4, vx: 1.6 },
            hits: [{ at: 5, len: 12, dmg: 14, knock: 7 }],
  pose(P, f, e, { lerp, track, PZ, GUARD, smo, seg, mixP }) {
    Object.assign(P, { fT: 110, fS: 130, bT: -10, bS: -30, lean: -24, fU: 140, fF: 170, bU: -30, bF: 0 });
  },
},
];
