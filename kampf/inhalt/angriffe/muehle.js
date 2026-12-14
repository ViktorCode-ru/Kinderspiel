// Steckbrief – siehe kampf/REZEPTE.md. Felder: Trefferdaten (total, reach, zone, hits …), name (5 Sprachen),
// kombo (Tastenfolge normal/leicht), trick (Freischalten), ki (wie oft der Computer ihn wählt), pose(P, f, e, H), Bewegung: jedesBild(f) / landung(f, K).
export default [
{
  id: 'muehle',
  name: {"de": "Windmühle", "en": "Windmill", "fr": "Moulin à vent", "it": "Mulino a vento", "ru": "Мельница"},
  kombo: { normal: 'kpk', leicht: 'kpk' },
  trick: { ab: 20, tasten: { normal: '🦶👊🦶', leicht: '🦶👊🦶' } },
  ki: { nah: 1, bestrafen: 1 },
  total: 48, reach: 32, zone: 'mid', anim: 'muehle', dash: [3, 40, 1.0],
            hits: [{ at: 8, len: 3, dmg: 4, knock: 1 }, { at: 16, len: 3, dmg: 4, knock: 1 }, { at: 24, len: 3, dmg: 4, knock: 1 }, { at: 32, len: 4, dmg: 4, knock: 6 }],
  pose(P, f, e, { lerp, track, PZ, GUARD, smo, seg, mixP }) {
    const t = f.t;  // Windmühle: Arme kreisen
    const e2 = smo(seg(t, 0, 5)) * (1 - smo(seg(t, 40, 48))), ph = (t - 3) * 26, s = Math.sin(t * 0.45), c2 = Math.cos(t * 0.45);
    mixP(P, { fU: 90 + ph, fF: 90 + ph, bU: 270 + ph, bF: 270 + ph, lean: 12, face: 'tense',
    fT: 22 * s, fS: 22 * s - 8 - 14 * Math.max(0, -c2), bT: -22 * s, bS: -22 * s - 8 - 14 * Math.max(0, c2) }, e2);
  },
},
];
