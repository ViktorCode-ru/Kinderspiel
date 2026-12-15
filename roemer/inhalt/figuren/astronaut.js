export default {
  id: 'astronaut', symbol: '🚀', preis: 250, name: { de: 'Astronaut', en: 'Astronaut', fr: 'Astronaute', it: 'Astronauta', ru: 'Космонавт' },
  zeichne(H, b, c, d) {
    const w = '#f4f6fc'; H.held(b, { rumpf: w, weste: w, arme: w, hand: c, bein: '#dfe4ef', schuh: c, guertel: c, sack: '#c9d0e0', tasche: c }); H.kopf(b, H.F.haut, .9); H.gesicht(b, false);
    b.add(H.kug(.56, 18, 12), w, [0, 1.66, -.12]); b.add(H.ring(.43, .08, Math.PI * 2, 20), c, [0, 1.62, .24]); b.add(H.rb(.3, .18, .06, .03), d, [0, 1.06, .31]); for (const s of [-1, 1]) b.add(H.kug(.11, 8, 6), c, [.55 * s, 1.66, -.08]);
    b.add(H.zyl(.02, .02, .35, 6), '#9aa1c2', [.3, 2.25, -.15]); b.add(H.kug(.08, 8, 6), '#ff5d5d', [.3, 2.44, -.15]);
  },
};
