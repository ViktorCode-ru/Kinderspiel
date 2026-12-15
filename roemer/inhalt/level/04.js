// Reiter sind schnell und laufen im Zickzack.
export default {
  welt: 'wueste', staerke: 1.9,
  wellen: [
    { bei: 0, gegner: 'legionaer', anzahl: 15, reihe: 5 },
    { bei: 9, gegner: 'reiter', anzahl: 3, reihe: 3 },
    { bei: 13, gegner: 'legionaer', anzahl: 15, reihe: 5 },
    { bei: 21, gegner: 'reiter', anzahl: 5, reihe: 3 },
    { bei: 25, gegner: 'schildtraeger', anzahl: 5, reihe: 5 },
    { bei: 32, gegner: 'reiter', anzahl: 6, reihe: 3 },
    { bei: 36, gegner: 'legionaer', anzahl: 20, reihe: 5 },
  ],
  tore: [{ bei: 5, bonus: 'plus', wert: 4 }, { bei: 16, bonus: 'geteilt', wert: 2 }, { bei: 28, bonus: 'mal', wert: 2 }],
  faesser: [{ bei: 8, waffe: 'wasser', treffer: 24 }, { bei: 27, waffe: 'wasser', treffer: 49 }],
  kisten: [{ bei: 18, muenzen: 14, treffer: 20 }],
};
