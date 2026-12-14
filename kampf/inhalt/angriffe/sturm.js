// Steckbrief – siehe kampf/REZEPTE.md. Felder: Trefferdaten (total, reach, zone, hits …), name (5 Sprachen),
// kombo (Tastenfolge normal/leicht), trick (Freischalten), ki (wie oft der Computer ihn wählt), pose(P, f, e, H), Bewegung: jedesBild(f) / landung(f, K).
export default [
{
  id: 'sturm',
  name: {"de": "Sturmfaust", "en": "Storm Fist", "fr": "Poing tempête", "it": "Pugno tempesta", "ru": "Кулак-буря"},
  kombo: { normal: 'FFp', leicht: 'FFp' },
  griff: 'F+p',   // Richtung + Knopf (Tablet-einfach): halten/antippen + Taste
  ki: { nah: 1 },
  total: 32, reach: 30, zone: 'mid', anim: 'sturm', dash: [3, 15, 5.2],
            hits: [{ at: 5, len: 11, dmg: 13, knock: 7 }],
  pose(P, f, e, { lerp, track, PZ, GUARD, smo, seg, mixP }) {
    Object.assign(P, { lean: 34, fT: 45, fS: 5, bT: -45, bS: -65, fU: 92, fF: 92, bU: -40, bF: -20 });
  },
},
];
