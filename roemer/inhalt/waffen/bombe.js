export default {
  id: 'bombe', symbol: '💥',
  name: { de: 'Farbbomben-Werfer', en: 'Paint bomb launcher', fr: 'Lance-bombes de peinture', it: 'Lancia-bombe di colore', ru: 'Краскомёт' },
  schaden: 3, proSekunde: 0.95, reichweite: 30, flug: 28, umkreis: 1.9,
  kugel: { farbe: '#ff4d4d', groesse: 0.32 },
  zeichne(a, H) {
    a(H.zyl(.17, .17, .95, 12), '#37b24d', [0, .05, .15], [Math.PI / 2, 0, 0]); a(H.zyl(.22, .22, .14, 12), '#1f7a33', [0, .05, .6], [Math.PI / 2, 0, 0]); a(H.zyl(.22, .22, .12, 12), '#1f7a33', [0, .05, -.32], [Math.PI / 2, 0, 0]); a(H.kug(.17, 10, 8), '#ff4d4d', [0, .05, .68]);
  },
};
