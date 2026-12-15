export default {
  id: 'streuer', symbol: '🎉',
  name: { de: 'Konfetti-Kanone', en: 'Confetti cannon', fr: 'Canon à confettis', it: 'Spara-coriandoli', ru: 'Конфетти-пушка' },
  schaden: 0.75, proSekunde: 2, reichweite: 20, flug: 36, kugeln: 5, streuung: 0.07,
  kugel: { farbe: '#ff5db1', groesse: 0.13 },
  zeichne(a, H) {
    a(H.zyl(.13, .13, .5, 10), '#8b55e6', [0, 0, .1], [Math.PI / 2, 0, 0]); a(H.zyl(.26, .13, .34, 12), '#ff5db1', [0, 0, .5], [Math.PI / 2, 0, 0]); a(H.ring(.25, .04), '#ffe23d', [0, 0, .67]); a(H.rb(.14, .2, .22, .06), '#ffe23d', [0, -.02, -.26]);
  },
};
