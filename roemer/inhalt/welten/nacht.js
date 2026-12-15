export default {
  id: 'nacht', symbol: '🌙', name: { de: 'Lager bei Nacht', en: 'Camp at night', fr: 'Camp de nuit', it: 'Campo di notte', ru: 'Ночной лагерь' },
  himmel: '#2b2a66', licht: '#cfd6ff', sonne: 1.5, hemi: 0.95, bodenlicht: '#5a5fa8',
  farben: { boden: '#3d6a63', bahn: '#8f8bc4', seite: '#6a66a6', fuge: '#7773b3', rand: '#d9d5ff' },
  deko(H, b, R) {
    for (let i = 0; i < 14; i++) {
      const s = i % 2 ? 1 : -1, x = s * (9.4 + R() * 7), z = -i * 4.2;
      if (i % 3 === 2) { b.add(H.zyl(.09, .11, 1.9, 6), H.F.holz2, [s * 7.6, .95, z]); b.add(H.kug(.26, 8, 6), '#ffb02e', [s * 7.6, 2.05, z], [0, 0, 0], [1, 1.5, 1]); b.add(H.kug(.15, 8, 6), '#fff2a8', [s * 7.6, 2, z + .14]); continue; }
      b.add(H.zyl(.05, 1.7, 2.6, 8), i % 2 ? H.F.rot : '#ffd166', [x, 1.3, z]); b.add(H.zyl(.05, 1.0, 2.5, 4), i % 2 ? '#ffd166' : H.F.rot, [x, 1.25, z + .75]); b.add(H.zyl(.04, .04, .9, 5), H.F.holz, [x, 2.9, z]); b.add(H.rb(.5, .28, .05, .02), H.F.gold, [x + .25, 3.2, z]);
    }
    for (let i = 0; i < 12; i++) b.add(H.kug(.55, 8, 5), '#4d8477', [(i % 2 ? 1 : -1) * (7.6 + R() * 8), .1, -i * 5], [0, 0, 0], [1, .7, 1]);
  },
  ferne(H, b, R) {
    for (const [x, z, r] of [[-40, -105, 24], [36, -110, 26], [0, -125, 24], [76, -100, 22], [-78, -102, 22]]) b.add(H.kug(r, 22, 11), '#3c4a86', [x, -r * .5, z]);
    b.add(H.kug(5, 20, 14), '#fff1b8', [15, 34, -138]); b.add(H.kug(4.6, 20, 14), '#2b2a66', [18, 36, -134]);
    for (let i = 0; i < 60; i++) b.add(H.box(.35, .35, .35), '#fff6d8', [(R() - .5) * 170, 18 + R() * 45, -142], [0, 0, .78]);
  },
};
