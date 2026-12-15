export default {
  id: 'elefant', name: { de: 'Kriegselefant', en: 'War elephant', fr: 'Éléphant de guerre', it: 'Elefante da guerra', ru: 'Боевой слон' },
  leben: 280, tempo: 4, kraft: 6, radius: 2.1, groesse: 1.9, xp: 20, muenzen: 30, verhalten: 'boss', halt: -24, huefte: 1.1, schritt: 0.22,
  wurf: { alle: 3.4, anzahl: 3, kraft: 2, radius: 0.45, flug: 12, form: 'kugel' },
  ruf: { alle: 9, gegner: 'schildtraeger', anzahl: 3 },
  zeichne(H) {
    const b = new H.Bau(), g = '#a3aec2', g2 = '#7f8ca3', F = H.F;
    for (const [k, x, z] of [['beinL', -.62, .5], ['beinR', .62, .5], ['beinR', -.62, -.7], ['beinL', .62, -.7]]) { b.add(H.zyl(.32, .36, 1.1, 12), g2, [x, .55, z], [0, 0, 0], [1, 1, 1], k); b.add(H.zyl(.38, .4, .14, 12), '#f3ead8', [x, .07, z], [0, 0, 0], [1, 1, 1], k); }
    b.add(H.kug(1.15, 18, 14), g, [0, 1.75, -.1], [0, 0, 0], [1, .95, 1.25]); b.add(H.kug(.8, 18, 14), g, [0, 2.1, 1.25]);
    for (const s of [-1, 1]) { b.add(H.kug(.62, 14, 10), g2, [1.02 * s, 2.2, 1.1], [0, -.35 * s, 0], [1, 1.15, .18]); b.add(H.kug(.44, 14, 10), '#e8b0b0', [1.03 * s, 2.18, 1.17], [0, -.35 * s, 0], [1, 1.15, .2]); b.add(H.kug(.09, 8, 6), F.tinte, [.36 * s, 2.3, 1.95]); b.add(H.zyl(.02, .11, .75, 8), '#fff6e3', [.42 * s, 1.6, 2.05], [1.95, 0, -.15 * s]); }
    for (let i = 0; i < 7; i++) b.add(H.kug(.25 - .018 * i, 10, 8), i % 2 ? g : g2, [0, 1.9 - .22 * i, 1.98 + .1 * Math.sin(i * .9) + (i > 4 ? .09 * (i - 4) : 0)]);
    b.add(H.rb(.9, .12, .8, .05), F.gold, [0, 2.82, 1.1], [.35, 0, 0]); b.add(H.rb(2, .2, 1.5, .09), F.rot, [0, 2.72, -.15]); b.add(H.rb(2.36, .9, 1.1, .09), F.rot, [0, 2.1, -.15]); b.add(H.rb(2.4, .12, 1.14, .05), F.gold, [0, 1.68, -.15]);
    b.add(H.rb(1.3, .9, 1.1, .06), F.holz, [0, 3.2, -.15]); for (const y of [3, 3.35]) b.add(H.rb(1.34, .07, 1.14, .03), F.holz2, [0, y, -.15]);
    for (const x of [-.52, 0, .52]) for (const z of [-.6, .3]) b.add(H.rb(.26, .24, .2, .05), F.holz2, [x, 3.72, z]);
    return b;
  },
};
