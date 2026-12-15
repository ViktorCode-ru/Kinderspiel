// Trommler machen alle in ihrer Nähe schneller.
export default {
  welt: 'schnee', staerke: 3.7,
  wellen: [
    { bei: 0, gegner: 'legionaer', anzahl: 15, reihe: 5 },
    { bei: 8, gegner: 'trommler', anzahl: 1, reihe: 1 },
    { bei: 9, gegner: 'legionaer', anzahl: 20, reihe: 5 },
    { bei: 19, gegner: 'trommler', anzahl: 1, reihe: 1 },
    { bei: 20, gegner: 'schildtraeger', anzahl: 10, reihe: 5 },
    { bei: 31, gegner: 'reiter', anzahl: 8, reihe: 4 },
    { bei: 37, gegner: 'trommler', anzahl: 2, reihe: 2 },
    { bei: 38, gegner: 'legionaer', anzahl: 30, reihe: 5 },
  ],
  tore: [{ bei: 5, bonus: 'plus', wert: 5 }, { bei: 16, bonus: 'plus', wert: -6 }, { bei: 33, bonus: 'mal', wert: 2 }],
  faesser: [{ bei: 8, waffe: 'streuer', treffer: 41 }, { bei: 26, waffe: 'laser', treffer: 65 }],
  kisten: [{ bei: 22, muenzen: 18, treffer: 30 }],
};
