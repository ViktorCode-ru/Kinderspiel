// Der Kriegselefant.
export default {
  welt: 'wueste', staerke: 2.4,
  wellen: [
    { bei: 0, gegner: 'legionaer', anzahl: 20, reihe: 5 },
    { bei: 9, gegner: 'schildtraeger', anzahl: 5, reihe: 5 },
    { bei: 16, gegner: 'reiter', anzahl: 6, reihe: 3 },
    { bei: 22, gegner: 'legionaer', anzahl: 20, reihe: 5 },
    { bei: 31, gegner: 'schildtraeger', anzahl: 5, reihe: 5 },
  ],
  tore: [{ bei: 5, bonus: 'plus', wert: 5 }, { bei: 18, bonus: 'plus', wert: 4 }, { bei: 32, bonus: 'mal', wert: 2 }, { bei: 50, bonus: 'plus', wert: 4 }],
  faesser: [{ bei: 7, waffe: 'bombe', treffer: 34 }, { bei: 26, waffe: 'bombe', treffer: 71 }],
  kisten: [{ bei: 20, muenzen: 16, treffer: 24 }],
  boss: { bei: 38, gegner: 'elefant' },
};
