// Die Schildkröte zerfällt in drei Legionäre.
export default {
  welt: 'schnee', staerke: 4,
  wellen: [
    { bei: 0, gegner: 'legionaer', anzahl: 20, reihe: 5 },
    { bei: 9, gegner: 'schildkroete', anzahl: 1, reihe: 1 },
    { bei: 15, gegner: 'legionaer', anzahl: 20, reihe: 5 },
    { bei: 24, gegner: 'schildkroete', anzahl: 2, reihe: 2 },
    { bei: 30, gegner: 'bogenschuetze', anzahl: 5, reihe: 5 },
    { bei: 37, gegner: 'schildkroete', anzahl: 2, reihe: 2 },
    { bei: 40, gegner: 'legionaer', anzahl: 20, reihe: 5 },
  ],
  tore: [{ bei: 5, bonus: 'plus', wert: 5 }, { bei: 20, bonus: 'geteilt', wert: 2 }, { bei: 33, bonus: 'mal', wert: 2 }],
  faesser: [{ bei: 8, waffe: 'eis', treffer: 44 }, { bei: 28, waffe: 'eis', treffer: 84 }],
  kisten: [{ bei: 18, muenzen: 18, treffer: 28 }],
};
