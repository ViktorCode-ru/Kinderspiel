// deko(H, b, R): Dinge am Rand, x ab ±7.4, z von 0 bis –60 (wiederholt sich). ferne(H, b): Hintergrund ab z = –90. R() = Zufall 0–1.
export default {
  id: 'strasse', symbol: '🏛️', name: { de: 'Römerstraße', en: 'Roman road', fr: 'Voie romaine', it: 'Strada romana', ru: 'Римская дорога' },
  himmel: '#8fd6f5', licht: '#fff6e0', sonne: 1.75, hemi: 0.75, bodenlicht: '#b9e6a0',
  farben: { boden: '#74c053', bahn: '#f0dcb4', seite: '#dcb883', fuge: '#d8bd8a', rand: '#fff6e2' },
  deko(H, b, R) {
    for (let i = 0; i < 20; i++) { const s = i % 2 ? 1 : -1, x = s * (8.6 + R() * 9), z = -i * 3, h = .8 + R() * .6; b.add(H.zyl(.16, .2, .9, 7), H.F.holz2, [x, .4, z]); b.add(H.kug(.8, 11, 9), i % 3 ? '#2f9152' : '#3fa862', [x, 2.6 * h, z], [0, 0, 0], [1, 2.5 * h, 1]); }
    for (let i = 0; i < 16; i++) b.add(H.kug(.5, 8, 5), i % 4 ? '#5fb045' : '#ffd24a', [(i % 2 ? 1 : -1) * (7.5 + R() * 3), .1, -i * 3.7], [0, 0, 0], [1, .7, 1]);
  },
  ferne(H, b) {
    for (const [x, z, r] of [[-36, -106, 21], [34, -110, 23], [0, -131, 25], [64, -98, 20], [-68, -102, 21]]) b.add(H.kug(r, 24, 12), '#93d27c', [x, -r * .45, z]);
    const w = '#fff4de', t = -100; b.add(H.rb(20, .8, 8, .2), '#ead8b4', [0, .4, t]); b.add(H.rb(18.6, .8, 7, .2), w, [0, 1.1, t]); for (let i = 0; i < 7; i++) b.add(H.zyl(.6, .7, 8, 12), w, [-8 + i * 2.67, 5.4, t + 2]);
    b.add(H.box(16, 7, .5), '#d9c39a', [0, 5, t - 1]); b.add(H.rb(19, 1.1, 7, .2), '#f6e4c0', [0, 9.8, t]); b.add(H.zyl(1, 11, 3.4, 4), H.F.rot, [0, 12, t], [0, Math.PI / 4, 0], [1, 1, .45]);
    H.wolken(b, '#ffffff', [[-26, 28, -100], [22, 33, -105], [46, 26, -98]]);
  },
};
