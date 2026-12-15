export default {
  id: 'trommler', name: { de: 'Trommler', en: 'Drummer', fr: 'Tambour', it: 'Tamburino', ru: 'Барабанщик' },
  leben: 7, tempo: 3.6, kraft: 1, radius: 0.55, xp: 3, muenzen: 1, verhalten: 'gerade',
  antrieb: { weite: 9, faktor: 1.35 },
  zeichne(H) {
    const b = H.roemer({ helm: 'glatt', ruestung: H.F.gold, streifen: H.F.gold2, froh: true }), F = H.F;
    b.add(H.zyl(.46, .46, .46, 14), F.holz, [0, .84, .62]); b.add(H.zyl(.48, .48, .08, 14), F.gold, [0, 1.06, .62]); b.add(H.zyl(.43, .43, .03, 14), '#fff6e3', [0, 1.11, .62]);
    for (const s of [-1, 1]) { const g = s < 0 ? 'armL' : 'armR'; b.add(H.zyl(.03, .03, .7, 6), F.holz2, [.42 * s, 1.2, .5], [1.1, 0, .35 * s], [1, 1, 1], g); b.add(H.kug(.06, 6, 5), '#fff6e3', [.3 * s, 1.36, .82], [0, 0, 0], [1, 1, 1], g); }
    return b;
  },
};
