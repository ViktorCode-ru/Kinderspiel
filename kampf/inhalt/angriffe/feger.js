// Steckbrief – siehe kampf/REZEPTE.md. Felder: Trefferdaten (total, reach, zone, hits …), name (5 Sprachen),
// kombo (Tastenfolge normal/leicht), trick (Freischalten), ki (wie oft der Computer ihn wählt), pose(P, f, e, H), Bewegung: jedesBild(f) / landung(f, K).
export default [
{
  id: 'feger',
  name: {"de": "Bodenfeger", "en": "Floor Sweeper", "fr": "Balayette", "it": "Spazzata", "ru": "Подсечка"},
  kombo: { normal: 'Dkk', leicht: 'Dk' },
  griff: 'D+k',   // Richtung + Knopf (Tablet-einfach): halten/antippen + Taste
  ki: { nah: 2, bestrafen: 1 },
  total: 34, reach: 44, zone: 'low', anim: 'feger', crouch: true,
            hits: [{ at: 7, len: 8, dmg: 12, knock: 3, trip: true }],
  pose(P, f, e, { lerp, track, PZ, GUARD, smo, seg, mixP }) {
    Object.assign(P, { bT: 55, bS: -50, lean: 12, drop: 8, fU: 60, fF: 30, bU: -10, bF: 10 });
    P.fT = lerp(70, 96, e); P.fS = lerp(-20, 96, e);
  },
},
];
