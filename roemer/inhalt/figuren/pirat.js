export default {
  id: 'pirat', symbol: '🏴‍☠️', preis: 100, name: { de: 'Pirat', en: 'Pirate', fr: 'Pirate', it: 'Pirata', ru: 'Пират' },
  zeichne(H, b, c, d) {
    H.held(b, { rumpf: '#ffffff', weste: c, arme: '#ffffff', bein: '#5b4636', guertel: d, ohneSack: true }); H.kopf(b); H.gesicht(b, false);
    for (const y of [.9, 1.12]) b.add(H.rb(.84, .09, .56, .03), c, [0, y, 0]);
    b.add(H.rb(.2, .17, .06, .03), H.F.tinte, [.17, 1.6, .43]); b.add(H.ring(.435, .02, Math.PI * 2, 18), H.F.tinte, [0, 1.68, 0], [Math.PI / 2, .25, 0]);
    b.add(H.kug(.46, 14, 8, Math.PI * .5), c, [0, 1.8, -.02]); b.add(H.rb(1.25, .42, .12, .06), c, [0, 1.98, .4], [-.15, 0, 0]); b.add(H.rb(1.25, .42, .12, .06), d, [0, 1.98, -.42], [.15, 0, 0]); b.add(H.rb(1.27, .07, .13, .03), H.F.gold, [0, 2.2, .37], [-.15, 0, 0]); b.add(H.kug(.11, 8, 6), '#ffffff', [0, 1.98, .47]);
  },
};
