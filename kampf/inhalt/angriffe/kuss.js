// Steckbrief – siehe kampf/REZEPTE.md. Kuss-Varianten (Kuss-Knopf + Richtung, nur Menschen):
// 💋 allein = Schmatzer (volle Leiste, siehe grund.js 'kiss'); diese hier kosten die halbe Leiste und gewinnen die Runde nicht sofort.
// wirftAt: in diesen Bildern ruft der Kern kussWurf(f) auf (Flugkuss, Küsschen, Falle, Schild).
const KUSSMUND = (P, e) => { P.face = 'kiss'; P.head = 6 * e; };
export default [
{
  id: 'flugkuss', kuss: 'F',
  name: {"de": "Flugkuss", "en": "Flying Kiss", "fr": "Bisou volant", "it": "Bacio volante", "ru": "Воздушный поцелуй"},
  total: 30, reach: 0, zone: 'mid', anim: 'flugkuss', wirftAt: 11, hits: [],
  pose(P, f, e, { lerp, seg, smo }) {   // Hand an den Mund, dann Arm nach vorne – Kusshand
    const a = smo(seg(f.t, 0, 9)), b = smo(seg(f.t, 9, 14));
    P.fU = lerp(lerp(38, 150, a), 90, b); P.fF = lerp(lerp(150, 175, a), 60, b); P.lean = lerp(-6 * a, 12, b); P.fT = 14; P.bT = -18; KUSSMUND(P, 1 - b * 0.5);
  },
},
{
  id: 'kussregen', kuss: 'L',
  name: {"de": "Kussregen", "en": "Kiss Rain", "fr": "Pluie de bisous", "it": "Pioggia di baci", "ru": "Дождь поцелуев"},
  total: 999, reach: 0, zone: 'air', anim: 'kussregen', air: true, wirftAt: [5, 10, 15, 20, 25], hits: [],
  pose(P, f, e, { lerp }) {   // in der Luft Küsschen nach unten werfen
    const w = Math.sin(f.t * 0.6); Object.assign(P, { fT: 60, fS: 70, bT: 30, bS: -40, lean: 18, fU: 120 + 30 * w, fF: 70, bU: 100 - 30 * w, bF: 60 }); KUSSMUND(P, 1);
  },
},
{
  id: 'falle', kuss: 'D',
  name: {"de": "Lippenstift-Falle", "en": "Lipstick Trap", "fr": "Piège à rouge", "it": "Trappola rossetto", "ru": "Помадная ловушка"},
  total: 28, reach: 0, zone: 'low', anim: 'falle', crouch: true, wirftAt: 13, hits: [],
  pose(P, f, e, { lerp, track, PZ, seg, smo }) {   // ducken und einen Kussabdruck auf den Boden drücken
    track(P, f.t, [[0, PZ.crouch, 5]]); const a = smo(seg(f.t, 6, 13)); P.fU = lerp(60, 15, a); P.fF = lerp(120, 10, a); P.lean = 20 * a; KUSSMUND(P, a);
  },
},
{
  id: 'schild', kuss: 'B',
  name: {"de": "Herz-Schild", "en": "Heart Shield", "fr": "Bouclier cœur", "it": "Scudo cuore", "ru": "Щит-сердце"},
  total: 26, reach: 0, zone: 'mid', anim: 'schild', wirftAt: 7, hits: [],
  pose(P, f, e, { lerp, seg, smo }) {   // Kusshand nach vorne, beide Arme öffnen ein Herz
    const a = smo(seg(f.t, 0, 7)); P.fU = lerp(38, 120, a); P.fF = lerp(150, 120, a); P.bU = lerp(-40, 110, a); P.bF = lerp(-30, 120, a); P.lean = -4 * a; KUSSMUND(P, a);
  },
},
];
