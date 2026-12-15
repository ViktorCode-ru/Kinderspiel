export default {
  id: 'schildkroete', name: { de: 'Schildkröte', en: 'Tortoise', fr: 'Tortue', it: 'Testuggine', ru: 'Черепаха' },
  leben: 34, tempo: 2.7, kraft: 5, radius: 1.35, abstand: 3, xp: 5, muenzen: 2, verhalten: 'gerade',
  zerfaellt: { gegner: 'legionaer', anzahl: 3 },
  zeichne(H) {
    const b = new H.Bau(), F = H.F;
    for (const x of [-.9, -.3, .3, .9]) for (const z of [.35, -.45]) { const g = (x + z) * 10 % 2 > 0 ? 'beinL' : 'beinR'; b.add(H.rb(.2, .4, .22, .07), F.haut, [x, .25, z], [0, 0, 0], [1, 1, 1], g); b.add(H.rb(.24, .14, .34, .06), F.holz2, [x, .08, z + .03], [0, 0, 0], [1, 1, 1], g); }
    for (const x of [-.9, -.3, .3, .9]) { H.schild(b, x, .8, .72, .58, 1); b.add(H.kug(.24, 10, 8), F.haut, [x, 1.45, .4]); for (const s of [-1, 1]) b.add(H.kug(.045, 6, 5), F.tinte, [x + .09 * s, 1.43, .62]); b.add(H.kug(.27, 10, 6, Math.PI * .5), F.silber, [x, 1.5, .38]); }
    for (const x of [-.9, -.3, .3, .9]) for (const z of [.2, -.5]) { b.add(H.rb(.58, .1, .68, .05), F.gold, [x, 1.86, z], [.1, 0, 0]); b.add(H.rb(.46, .1, .56, .05), F.rot, [x, 1.9, z], [.1, 0, 0]); b.add(H.kug(.1, 8, 6), F.gold, [x, 1.96, z]); }
    for (const s of [-1, 1]) for (const z of [.25, -.4]) { b.add(H.rb(.1, 1, .6, .05), F.gold, [1.24 * s, .85, z]); b.add(H.rb(.12, .88, .48, .05), F.rot, [1.25 * s, .85, z]); }
    return b;
  },
};
