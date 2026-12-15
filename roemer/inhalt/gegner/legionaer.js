export default {
  id: 'legionaer', name: { de: 'Legionär', en: 'Legionary', fr: 'Légionnaire', it: 'Legionario', ru: 'Легионер' },
  leben: 2, tempo: 4.2, kraft: 1, radius: 0.5, xp: 1, muenzen: 0.25, verhalten: 'gerade',
  zeichne: H => H.roemer({ helm: 'kamm', schild: 'klein', speer: true }),
};
