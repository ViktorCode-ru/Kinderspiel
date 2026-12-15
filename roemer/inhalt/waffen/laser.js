export default {
  id: 'laser', symbol: '🌈',
  name: { de: 'Regenbogen-Strahler', en: 'Rainbow beamer', fr: 'Rayon arc-en-ciel', it: 'Raggio arcobaleno', ru: 'Радужный луч' },
  schaden: 1.5, proSekunde: 2.4, reichweite: 32, flug: 60, durchschlag: 99,
  kugel: { farbe: '#4df0ff', groesse: 0.13, laenge: 5 },
  zeichne(a, H) {
    a(H.rb(.22, .22, .6, .1), '#ffffff', [0, 0, .02]); ['#ff5db1', '#ffe23d', '#4de08a', '#37d0ff'].forEach((c, i) => a(H.ring(.12, .035, Math.PI * 2, 10), c, [0, 0, .36 + i * .11])); a(H.kug(.09, 8, 6), '#4df0ff', [0, 0, .8]);
  },
};
