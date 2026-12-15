export default {
  id: 'ritter', symbol: '🛡️', preis: 150, name: { de: 'Ritter', en: 'Knight', fr: 'Chevalier', it: 'Cavaliere', ru: 'Рыцарь' },
  zeichne(H, b, c, d) {
    const F = H.F; H.held(b, { rumpf: F.silber, weste: c, arme: F.silber2, hand: F.silber, bein: F.silber2, schuh: '#6f8196', ohneSack: true });
    b.add(H.rb(.8, 1.05, .1, .05), c, [0, .95, -.36], [.14, 0, 0]);
    b.add(H.rb(.86, .88, .86, .3), F.silber, [0, 1.64, 0]); b.add(H.rb(.66, .18, .1, .04), F.tinte, [0, 1.7, .41]); for (const s of [-1, 1]) { b.add(H.kug(.055, 6, 5), '#ffffff', [.15 * s, 1.7, .46]); b.add(H.box(.04, .16, .04), F.silber2, [.12 * s, 1.42, .42]); } b.add(H.box(.04, .16, .04), F.silber2, [0, 1.42, .43]); b.add(H.rb(.08, .12, .9, .03), F.silber2, [0, 2.06, 0]);
    b.add(H.kug(.2, 10, 8), c, [0, 2.26, -.16], [.5, 0, 0], [.6, 1, 2.1]); b.add(H.kug(.14, 8, 6), d, [0, 2.2, -.5], [0, 0, 0], [.6, 1, 1.4]);
  },
};
