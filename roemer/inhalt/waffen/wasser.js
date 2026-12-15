export default {
  id: 'wasser', symbol: '💦',
  name: { de: 'Wasserwerfer', en: 'Water blaster', fr: 'Canon à eau', it: 'Cannone ad acqua', ru: 'Водомёт' },
  schaden: 0.95, proSekunde: 4.2, reichweite: 25, flug: 36, stoss: 0.35,
  kugel: { farbe: '#37a8ff', groesse: 0.2 },
  zeichne(a, H) {
    a(H.rb(.2, .2, .6, .08), '#ffd23d', [0, 0, .05]); a(H.zyl(.14, .14, .4, 12), '#37a8ff', [0, .22, -.08], [Math.PI / 2, 0, 0]); a(H.zyl(.05, .09, .24, 10), '#ff5d5d', [0, 0, .46], [Math.PI / 2, 0, 0]);
  },
};
