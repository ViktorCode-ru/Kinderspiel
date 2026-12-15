export default {
  id: 'roboter', symbol: '🤖', preis: 400, name: { de: 'Roboter', en: 'Robot', fr: 'Robot', it: 'Robot', ru: 'Робот' },
  zeichne(H, b, c, d) {
    const g = '#8f98b8', l = '#7cf0b0'; H.held(b, { rumpf: c, weste: d, arme: g, hand: d, bein: g, schuh: H.F.tinte, sack: g, tasche: l });
    b.add(H.rb(.96, .78, .8, .16), c, [0, 1.68, 0]); b.add(H.rb(.74, .48, .1, .05), H.F.tinte, [0, 1.7, .39]); for (const s of [-1, 1]) { b.add(H.kug(.1, 8, 6), l, [.17 * s, 1.76, .43], [0, 0, 0], [1, 1, .5]); b.add(H.zyl(.14, .14, .12, 12), d, [.52 * s, 1.68, 0], [0, 0, Math.PI / 2]); } b.add(H.rb(.28, .05, .04, .02), l, [0, 1.55, .45]);
    b.add(H.zyl(.03, .03, .26, 6), g, [0, 2.18, 0]); b.add(H.kug(.11, 8, 6), H.F.gold, [0, 2.35, 0]);
  },
};
