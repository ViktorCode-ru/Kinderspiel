export default {
  id: 'bogenschuetze', name: { de: 'Bogenschütze', en: 'Archer', fr: 'Archer', it: 'Arciere', ru: 'Лучник' },
  leben: 3, tempo: 4.6, kraft: 1, radius: 0.5, abstand: 1.5, xp: 2, muenzen: 0.5, verhalten: 'schuetze', halt: -20,
  wurf: { alle: 3.2, anzahl: 1, kraft: 1, radius: 0.2, flug: 13, form: 'pfeil' },
  zeichne(H) {
    const b = H.roemer({ helm: 'kapuze', ruestung: '#6fa46a', streifen: '#4e7f4b', rock: '#8b5e34' });
    b.add(H.ring(.62, .045, Math.PI, 14), '#b5713c', [-.52, 1.05, .42], [0, 0, Math.PI / 2], [1, 1, 1], 'armL'); b.add(H.zyl(.012, .012, 1.24, 4), '#f4efe6', [-.52, 1.05, .42], [0, 0, 0], [1, 1, 1], 'armL'); b.add(H.zyl(.02, .02, .9, 5), '#7a4522', [-.5, 1.05, .5], [0, 0, Math.PI / 2], [1, 1, 1], 'armL');
    return b;
  },
};
