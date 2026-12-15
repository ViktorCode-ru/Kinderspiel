// Der Zenturio ist zurück, stärker.
export default {
  welt: 'schnee', staerke: 3.1,
  wellen: [
    { bei: 0, gegner: 'legionaer', anzahl: 20, reihe: 5 },
    { bei: 8, gegner: 'bogenschuetze', anzahl: 5, reihe: 5 },
    { bei: 13, gegner: 'schildkroete', anzahl: 2, reihe: 2 },
    { bei: 22, gegner: 'trommler', anzahl: 1, reihe: 1 },
    { bei: 23, gegner: 'legionaer', anzahl: 25, reihe: 5 },
    { bei: 34, gegner: 'schildtraeger', anzahl: 10, reihe: 5 },
  ],
  tore: [{ bei: 5, bonus: 'plus', wert: 5 }, { bei: 18, bonus: 'plus', wert: 4 }, { bei: 36, bonus: 'mal', wert: 2 }, { bei: 54, bonus: 'plus', wert: 4 }],
  faesser: [{ bei: 7, waffe: 'laser', treffer: 43 }, { bei: 28, waffe: 'laser', treffer: 87 }],
  kisten: [{ bei: 20, muenzen: 20, treffer: 30 }],
  boss: { bei: 42, gegner: 'zenturio' },
};
