export default {
  id: 'wueste', symbol: '🏜️', name: { de: 'Wüste', en: 'Desert', fr: 'Désert', it: 'Deserto', ru: 'Пустыня' },
  himmel: '#ffd08a', licht: '#fff0cf', sonne: 1.8, hemi: 0.8, bodenlicht: '#f5cf95',
  farben: { boden: '#f0c071', bahn: '#fff0cc', seite: '#e0a45c', fuge: '#e6c68d', rand: '#fffaf0' },
  deko(H, b, R) {
    for (let i = 0; i < 18; i++) {
      const s = i % 2 ? 1 : -1, x = s * (8.6 + R() * 9), z = -i * 3.3, c = i % 3 ? '#3f9a5a' : '#55b36c', h = 1.6 + R() * 1.3;
      if (i % 5 === 4) { b.add(H.kug(1, 9, 7), '#cf9450', [x, .3, z], [0, R() * 3, 0], [1.2, .8, 1]); continue; }
      b.add(H.rb(.7, h, .7, .3), c, [x, h / 2, z]); b.add(H.rb(.9, .4, .4, .18), c, [x + .55, h * .5, z]); b.add(H.rb(.4, .9, .4, .18), c, [x + .95, h * .5 + .35, z]); if (i % 2) b.add(H.kug(.2, 8, 6), '#ff5d8f', [x, h + .08, z]);
    }
  },
  ferne(H, b) {
    for (const [x, z, r] of [[-38, -112, 26], [30, -122, 30], [72, -108, 20]]) b.add(H.zyl(.2, r, r * .95, 4), '#eeb25e', [x, r * .47 - 1, z], [0, Math.PI / 4, 0]);
    for (const [x, z, r] of [[-70, -100, 18], [60, -96, 16], [4, -118, 20]]) b.add(H.kug(r, 20, 10), '#f7cf88', [x, -r * .62, z]);
    b.add(H.kug(6, 20, 14), '#fff6c9', [2, 27, -140]); H.wolken(b, '#fff3df', [[-30, 34, -115], [36, 30, -110]]);
  },
};
