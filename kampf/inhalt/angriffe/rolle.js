// Steckbrief – siehe kampf/REZEPTE.md. Felder: Trefferdaten (total, reach, zone, hits …), name (5 Sprachen),
// kombo (Tastenfolge normal/leicht), trick (Freischalten), ki (wie oft der Computer ihn wählt), pose(P, f, e, H), Bewegung: jedesBild(f) / landung(f, K).
export default [
{
  id: 'rolle',
  name: {"de": "Purzelbaum", "en": "Roly-Poly", "fr": "Roulade", "it": "Capriola", "ru": "Кувырок"},
  kombo: { normal: 'Dpp', leicht: 'Dp' },
  griff: 'D+p',   // Richtung + Knopf (Tablet-einfach): halten/antippen + Taste
  trick: { ab: 14, tasten: { normal: '▼👊👊', leicht: '▼👊' } },
  ki: { nah: 1, bestrafen: 1, ausweichen: 1 },
  total: 46, reach: 30, zone: 'rise', anim: 'rolle', crouch: true, dash: [5, 28, 2.3], inv: [5, 28], hits: [{ at: 31, len: 5, dmg: 16, knock: 7 }],
  pose(P, f, e, { lerp, track, PZ, GUARD, smo, seg, mixP }) {
    const t = f.t;   // Purzelbaum + Aufwärtshaken
    track(P, t, [[0, PZ.crouch, 6], [6, PZ.ball, 4], [28, PZ.crouch, 4], [31, PZ.upper, 4], [40, GUARD, 6]]);
    P.rot = 360 * smo(seg(t, 7, 28)); P.dy = t >= 6 && t < 29 ? -4 : t >= 31 && t < 41 ? -14 * Math.sin(Math.PI * seg(t, 31, 41)) : 0;
  },
},
];
