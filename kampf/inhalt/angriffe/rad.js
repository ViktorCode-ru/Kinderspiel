// Steckbrief – siehe kampf/REZEPTE.md. Felder: Trefferdaten (total, reach, zone, hits …), name (5 Sprachen),
// kombo (Tastenfolge normal/leicht), trick (Freischalten), ki (wie oft der Computer ihn wählt), pose(P, f, e, H), Bewegung: jedesBild(f) / landung(f, K).
export default [
{
  id: 'rad',
  name: {"de": "Rad", "en": "Cartwheel", "fr": "La roue", "it": "La ruota", "ru": "Колесо"},
  kombo: { normal: 'FFk', leicht: 'FFk' },
  griff: 'F+k',   // Richtung + Knopf (Tablet-einfach): halten/antippen + Taste
  trick: { ab: 8, tasten: { normal: '▶▶🦶', leicht: '▶▶🦶' } },
  ki: { nah: 1, anlauf: 1 },
  total: 40, reach: 34, zone: 'mid', anim: 'rad', dash: [5, 30, 2.2], hits: [{ at: 11, len: 5, dmg: 8, knock: 2 }, { at: 21, len: 6, dmg: 8, knock: 6 }],
  pose(P, f, e, { lerp, track, PZ, GUARD, smo, seg, mixP }) {
    const t = f.t;     // Radschlag nach vorn
    track(P, t, [[0, PZ.radUp, 6], [6, PZ.rad, 5], [30, GUARD, 10]]);
    P.rot = 360 * smo(seg(t, 6, 30)); P.dy = -9 * Math.sin(Math.PI * smo(seg(t, 6, 30))); P.face = 'tense';
  },
},
];
