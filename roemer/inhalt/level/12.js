// Das große Finale.
export default {
  welt: 'nacht', staerke: 4.2,
  wellen: [
    { bei: 0, gegner: 'legionaer', anzahl: 25, reihe: 5 },
    { bei: 9, gegner: 'schildkroete', anzahl: 2, reihe: 2 },
    { bei: 16, gegner: 'reiter', anzahl: 9, reihe: 3 },
    { bei: 22, gegner: 'trommler', anzahl: 1, reihe: 1 },
    { bei: 23, gegner: 'schildtraeger', anzahl: 10, reihe: 5 },
    { bei: 33, gegner: 'bogenschuetze', anzahl: 6, reihe: 5 },
    { bei: 38, gegner: 'legionaer', anzahl: 30, reihe: 5 },
  ],
  tore: [{ bei: 5, bonus: 'plus', wert: 6 }, { bei: 19, bonus: 'plus', wert: 5 }, { bei: 40, bonus: 'mal', wert: 2 }, { bei: 58, bonus: 'plus', wert: 6 }],
  faesser: [{ bei: 7, waffe: 'laser', treffer: 50 }, { bei: 28, waffe: 'laser', treffer: 96 }],
  kisten: [{ bei: 22, muenzen: 30, treffer: 36 }],
  boss: { bei: 46, gegner: 'elefant' },
};
