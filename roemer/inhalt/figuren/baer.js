export default {
  id: 'baer', symbol: '🐻', preis: 0, name: { de: 'Bär', en: 'Bear', fr: 'Ours', it: 'Orso', ru: 'Медведь' },
  zeichne(H, b, c, d) {
    const f = '#a4693f', h = '#e0b484';
    H.held(b, { rumpf: c, weste: c, arme: c, hand: f, bein: f, schuh: '#7c4722', ohneSack: true }); H.kopf(b, f, 1.1);
    b.add(H.kug(.24, 12, 8), h, [0, 1.5, .4], [0, 0, 0], [1, .8, .7]); b.add(H.kug(.075, 8, 6), H.F.tinte, [0, 1.57, .58]); for (const s of [-1, 1]) { b.add(H.kug(.065, 8, 6), H.F.tinte, [.17 * s, 1.72, .42]); b.add(H.kug(.17, 10, 8), f, [.34 * s, 2.02, -.02]); b.add(H.kug(.1, 8, 6), h, [.34 * s, 2.03, .1]); }
    b.add(H.ring(.45, .07, Math.PI * 2, 18), c, [0, 1.84, 0], [Math.PI / 2 - .15, 0, 0]); b.add(H.rb(.2, .16, .12, .05), d, [0, 1.8, -.48]); b.add(H.kug(.13, 8, 6), f, [0, .76, -.34]);
  },
};
