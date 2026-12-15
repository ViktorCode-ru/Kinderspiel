// Bogenschützen bleiben hinten stehen und schießen.
export default {
  welt: 'wueste', staerke: 2.7,
  wellen: [
    { bei: 0, gegner: 'legionaer', anzahl: 15, reihe: 5 },
    { bei: 8, gegner: 'bogenschuetze', anzahl: 3, reihe: 3 },
    { bei: 13, gegner: 'schildtraeger', anzahl: 5, reihe: 5 },
    { bei: 20, gegner: 'bogenschuetze', anzahl: 4, reihe: 4 },
    { bei: 22, gegner: 'legionaer', anzahl: 20, reihe: 5 },
    { bei: 33, gegner: 'bogenschuetze', anzahl: 5, reihe: 5 },
    { bei: 36, gegner: 'reiter', anzahl: 6, reihe: 3 },
  ],
  tore: [{ bei: 4, bonus: 'plus', wert: 4 }, { bei: 17, bonus: 'plus', wert: -5 }, { bei: 29, bonus: 'mal', wert: 2 }],
  faesser: [{ bei: 8, waffe: 'bombe', treffer: 31 }, { bei: 25, waffe: 'mg', treffer: 42 }],
  kisten: [{ bei: 35, muenzen: 15, treffer: 24 }],
};
