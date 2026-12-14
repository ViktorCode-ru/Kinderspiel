// Steckbrief – siehe kampf/REZEPTE.md. Felder: Trefferdaten (total, reach, zone, hits …), name (5 Sprachen),
// kombo (Tastenfolge normal/leicht), trick (Freischalten), ki (wie oft der Computer ihn wählt), pose(P, f, e, H), Bewegung: jedesBild(f) / landung(f, K).
export default [
{
  id: 'salto',
  name: {"de": "Salto-Tritt", "en": "Flip Kick", "fr": "Salto frappé", "it": "Calcio salto", "ru": "Сальто-удар"},
  kombo: { normal: 'Ukk', leicht: 'Uk', luft: true },
  griff: 'U+k',   // Richtung + Knopf (Tablet-einfach): halten/antippen + Taste
  trick: { ab: 3, tasten: { normal: '▲🦶🦶', leicht: '▲🦶' } },
  ki: { luft: 1, luftKonter: 1 },
  total: 999, reach: 30, zone: 'over', anim: 'salto', air: true, inv: [2, 18], hits: [{ at: 18, len: 60, dmg: 16, knock: 6 }],
  jedesBild(f) { if (f.t === 1) { f.vy = Math.min(f.vy, -3.6); f.vx = 1.8 * f.dir; } },   // höher springen, nach vorn
  pose(P, f, e, { lerp, track, PZ, GUARD, smo, seg, mixP }) {
    const t = f.t;   // Vorwärtssalto in der Luft, dann Fersen-Hammer bis zur Landung
    track(P, t, [[0, PZ.tuck, 4], [18, PZ.heel, 5], [27, PZ.heelDn, 5]]); P.rot = 360 * smo(seg(t, 1, 19)); P.face = 'tense';
  },
},
];
