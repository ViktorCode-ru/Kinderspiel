// Steckbrief – siehe kampf/REZEPTE.md. Felder: Trefferdaten (total, reach, zone, hits …), name (5 Sprachen),
// kombo (Tastenfolge normal/leicht), trick (Freischalten), ki (wie oft der Computer ihn wählt), pose(P, f, e, H), Bewegung: jedesBild(f) / landung(f, K).
export default [
{
  id: 'wirbel',
  name: {"de": "Wirbelfaust", "en": "Whirl Fist", "fr": "Poing tourbillon", "it": "Pugno vortice", "ru": "Кулак-вихрь"},
  kombo: { normal: 'ppp', leicht: 'ppp' },
  ki: { nah: 2, bestrafen: 1 },
  total: 34, reach: 33, zone: 'mid', anim: 'wirbel',
            hits: [{ at: 4, len: 3, dmg: 5, knock: 1 }, { at: 11, len: 3, dmg: 5, knock: 1 }, { at: 19, len: 4, dmg: 10, knock: 6 }],
  pose(P, f, e, { lerp, track, PZ, GUARD, smo, seg, mixP }) {
    const k = f.t < 10 ? 0 : f.t < 17 ? 1 : 2, local = f.t - [4, 11, 19][k], pe = local < 0 ? 0 : local < 5 ? 1 : Math.max(0, 1 - (local - 5) / 6);
    if (k === 1) { P.bU = lerp(22, 90, pe); P.bF = lerp(140, 90, pe); P.fU = 40; P.fF = 150; }
    else { P.fU = lerp(38, k === 2 ? 110 : 90, pe); P.fF = lerp(150, k === 2 ? 110 : 90, pe); }
    P.lean = 12 * pe; P.fT = 20; P.bT = -24;
  },
},
];
