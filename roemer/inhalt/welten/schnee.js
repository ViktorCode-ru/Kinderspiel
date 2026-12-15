export default {
  id: 'schnee', symbol: '🏔️', name: { de: 'Alpen im Winter', en: 'Alps in winter', fr: 'Alpes en hiver', it: 'Alpi d’inverno', ru: 'Зимние Альпы' },
  himmel: '#b5d8fb', licht: '#ffffff', sonne: 1.5, hemi: 0.8, bodenlicht: '#dbe8fa',
  farben: { boden: '#eef4fd', bahn: '#c5d5ec', seite: '#a7bddf', fuge: '#a9bfdf', rand: '#ffffff' },
  deko(H, b, R) {
    for (let i = 0; i < 20; i++) {
      const s = i % 2 ? 1 : -1, x = s * (8.7 + R() * 9), z = -i * 3, h = .8 + R() * .5;
      if (i === 7) { b.add(H.kug(.9, 12, 9), '#ffffff', [-8.6, .6, z]); b.add(H.kug(.62, 12, 9), '#ffffff', [-8.6, 1.7, z]); b.add(H.zyl(0, .1, .45, 6), '#ff8a1f', [-8.6, 1.7, z + .75], [Math.PI / 2, 0, 0]); for (const q of [-1, 1]) b.add(H.kug(.07, 6, 5), H.F.tinte, [-8.6 + q * .2, 1.88, z + .56]); b.add(H.zyl(.34, .34, .5, 10), H.F.tinte, [-8.6, 2.4, z]); continue; }
      b.add(H.zyl(.18, .22, .7, 6), H.F.holz2, [x, .3, z]); for (let k = 0; k < 3; k++) { b.add(H.zyl(0, (1.3 - k * .3) * h, 1.3 * h, 8), '#2f7d6b', [x, (1.2 + k * .8) * h, z]); } b.add(H.zyl(0, .42 * h, .55 * h, 8), '#ffffff', [x, 3.22 * h, z]);
    }
    for (let i = 0; i < 10; i++) b.add(H.kug(.8, 8, 6), '#ffffff', [(i % 2 ? 1 : -1) * (7.8 + R() * 3), 0, -i * 6], [0, 0, 0], [1.2, .5, 1]);
  },
  ferne(H, b) {
    for (const [x, z, r] of [[-42, -118, 30], [6, -135, 30], [46, -122, 34], [-84, -112, 28], [88, -115, 28]]) { b.add(H.zyl(0, r, r * 1.05, 7), '#7f9fd0', [x, r * .45, z], [0, r, 0]); b.add(H.zyl(0, r * .36, r * .38, 7), '#ffffff', [x, r * .8, z], [0, r, 0]); }
    H.wolken(b, '#ffffff', [[-24, 36, -108], [26, 40, -110]]);
  },
};
