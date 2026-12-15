export default {
  id: 'reiter', name: { de: 'Reiter', en: 'Rider', fr: 'Cavalier', it: 'Cavaliere', ru: 'Всадник' },
  leben: 5, tempo: 7.6, kraft: 2, radius: 0.65, abstand: 1.7, xp: 2, muenzen: 0.6, verhalten: 'zickzack', huefte: 0.85, schritt: 0.6,
  zeichne(H) {
    const b = new H.Bau(), p = '#9a6238', d = '#6a4029';
    for (const [g, x, z] of [['beinL', -.26, .45], ['beinR', .26, .45], ['beinR', -.26, -.5], ['beinL', .26, -.5]]) { b.add(H.rb(.2, .8, .22, .08), d, [x, .45, z], [0, 0, 0], [1, 1, 1], g); b.add(H.rb(.24, .16, .28, .06), H.F.tinte, [x, .08, z], [0, 0, 0], [1, 1, 1], g); }
    b.add(H.rb(.72, .66, 1.45, .25), p, [0, 1.05, -.05]); b.add(H.rb(.4, .85, .42, .16), p, [0, 1.6, .72], [.5, 0, 0]); b.add(H.rb(.36, .36, .68, .14), p, [0, 1.95, 1.05], [.25, 0, 0]); b.add(H.rb(.3, .24, .2, .08), '#d9ab80', [0, 1.85, 1.36]);
    for (const s of [-1, 1]) { b.add(H.zyl(0, .08, .2, 6), p, [.13 * s, 2.22, .88]); b.add(H.kug(.05, 6, 5), H.F.tinte, [.19 * s, 2.02, 1.15]); }
    b.add(H.rb(.12, .8, .2, .05), d, [0, 1.85, .5], [.5, 0, 0]); b.add(H.rb(.86, .12, .6, .05), H.F.rot, [0, 1.4, -.1]);
    H.roemer({ helm: 'kamm', speer: true, ohneBeine: true, in: b, hoch: .62, z: -.12 });
    return b;
  },
};
