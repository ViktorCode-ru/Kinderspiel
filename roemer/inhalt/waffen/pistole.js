export default {
  id: 'pistole', symbol: '🔫',
  name: { de: 'Klecks-Blaster', en: 'Splat blaster', fr: 'Pistolet à peinture', it: 'Spara-macchie', ru: 'Краскострел' },
  schaden: 1, proSekunde: 2.4, reichweite: 27, flug: 40,
  kugel: { farbe: '#ffe23d', groesse: 0.17 },
  // a(form, farbe, [x, y, z], [drehung]) – Waffe zeigt nach +z, Griff bei 0/0/0
  zeichne(a, H) {
    a(H.rb(.2, .2, .5, .08), '#ff7a1a', [0, 0, .05]); a(H.zyl(.07, .07, .2, 10), '#37d0ff', [0, .02, .38], [Math.PI / 2, 0, 0]); a(H.kug(.1, 8, 6), '#ffe23d', [0, .16, 0]);
  },
};
