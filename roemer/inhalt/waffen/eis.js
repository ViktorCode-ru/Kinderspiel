export default {
  id: 'eis', symbol: '❄️',
  name: { de: 'Eiskanone', en: 'Ice cannon', fr: 'Canon à glace', it: 'Cannone di ghiaccio', ru: 'Ледяная пушка' },
  schaden: 0.95, proSekunde: 3.4, reichweite: 27, flug: 38, eis: 2,
  kugel: { farbe: '#c9f4ff', groesse: 0.2 },
  zeichne(a, H) {
    a(H.rb(.24, .24, .5, .1), '#5ac8fa', [0, 0, .02]); a(H.zyl(.2, .1, .3, 12), '#2f7fc1', [0, 0, .4], [Math.PI / 2, 0, 0]); a(H.kug(.18, 10, 8), '#ffffff', [0, .24, -.04]); a(H.kug(.11, 8, 6), '#e6fbff', [0, 0, .55]);
  },
};
