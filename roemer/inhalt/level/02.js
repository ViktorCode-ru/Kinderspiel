// Die ersten Schildträger.
export default {
  welt: 'strasse', staerke: 2.1,
  wellen: [
    { bei: 0, gegner: 'legionaer', anzahl: 10, reihe: 5 },
    { bei: 7, gegner: 'schildtraeger', anzahl: 3, reihe: 3 },
    { bei: 12, gegner: 'legionaer', anzahl: 15, reihe: 5 },
    { bei: 20, gegner: 'schildtraeger', anzahl: 4, reihe: 4 },
    { bei: 22, gegner: 'legionaer', anzahl: 10, reihe: 5 },
    { bei: 31, gegner: 'legionaer', anzahl: 25, reihe: 5 },
  ],
  tore: [{ bei: 4, bonus: 'plus', wert: 3 }, { bei: 14, bonus: 'plus', wert: -4 }, { bei: 26, bonus: 'mal', wert: 2 }],
  faesser: [{ bei: 9, waffe: 'streuer', treffer: 23 }],
  kisten: [{ bei: 21, muenzen: 12, treffer: 16 }],
};
