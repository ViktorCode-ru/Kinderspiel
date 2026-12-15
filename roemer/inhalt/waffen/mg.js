export default {
  id: 'mg', symbol: '⚡',
  name: { de: 'Schnell-Blaster', en: 'Rapid blaster', fr: 'Blaster rapide', it: 'Blaster veloce', ru: 'Скорострел' },
  schaden: 0.8, proSekunde: 5.2, reichweite: 28, flug: 46,
  kugel: { farbe: '#ffe23d', groesse: 0.14 },
  zeichne(a, H) {
    a(H.rb(.22, .26, .62, .08), '#2e9bff', [0, 0, .05]); a(H.zyl(.06, .06, .5, 10), '#e8ecf5', [0, .03, .56], [Math.PI / 2, 0, 0]); a(H.zyl(.1, .1, .14, 10), '#ff7a1a', [0, .03, .84], [Math.PI / 2, 0, 0]);
    a(H.kug(.17, 10, 8), '#ffe23d', [0, .24, 0]); a(H.rb(.14, .18, .24, .06), '#ff7a1a', [0, -.02, -.34]);
  },
};
