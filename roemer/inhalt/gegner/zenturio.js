export default {
  id: 'zenturio', name: { de: 'Zenturio', en: 'Centurion', fr: 'Centurion', it: 'Centurione', ru: 'Центурион' },
  leben: 170, tempo: 5, kraft: 4, radius: 1.5, groesse: 3, xp: 12, muenzen: 15, verhalten: 'boss', halt: -22,
  wurf: { alle: 3, anzahl: 1, kraft: 2, radius: 0.5, flug: 12, form: 'speer' },
  ruf: { alle: 7, gegner: 'legionaer', anzahl: 5 },
  zeichne: H => H.roemer({ helm: 'quer', ruestung: H.F.gold, streifen: H.F.gold2, schild: 'klein', schwert: true, umhang: true }),
};
