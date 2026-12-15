// Nachtangriff der Reiter.
export default {
  welt: 'nacht', staerke: 4,
  wellen: [
    { bei: 0, gegner: 'reiter', anzahl: 6, reihe: 3 },
    { bei: 7, gegner: 'legionaer', anzahl: 20, reihe: 5 },
    { bei: 16, gegner: 'reiter', anzahl: 9, reihe: 3 },
    { bei: 23, gegner: 'schildkroete', anzahl: 2, reihe: 2 },
    { bei: 30, gegner: 'reiter', anzahl: 9, reihe: 3 },
    { bei: 36, gegner: 'bogenschuetze', anzahl: 6, reihe: 5 },
    { bei: 41, gegner: 'legionaer', anzahl: 30, reihe: 5 },
  ],
  tore: [{ bei: 4, bonus: 'plus', wert: 6 }, { bei: 19, bonus: 'geteilt', wert: 2 }, { bei: 33, bonus: 'mal', wert: 2 }],
  faesser: [{ bei: 7, waffe: 'mg', treffer: 45 }, { bei: 27, waffe: 'mg', treffer: 91 }],
  kisten: [{ bei: 18, muenzen: 20, treffer: 32 }],
};
