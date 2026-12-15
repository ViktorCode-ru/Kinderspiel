export default {
  id: 'schildtraeger', name: { de: 'Schildträger', en: 'Shield bearer', fr: 'Porte-bouclier', it: 'Scudiero', ru: 'Щитоносец' },
  leben: 8, tempo: 3.4, kraft: 2, radius: 0.6, abstand: 1.3, groesse: 1.12, xp: 2, muenzen: 0.6, verhalten: 'gerade',
  zeichne: H => H.roemer({ helm: 'kamm', schild: 'gross' }),
};
