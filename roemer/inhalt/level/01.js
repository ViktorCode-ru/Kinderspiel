// Erste Wellen: nur Legionäre, viele Geschenke.
export default {
  welt: 'strasse', staerke: 1.5,
  wellen: [
    { bei: 0, gegner: 'legionaer', anzahl: 5, reihe: 5 },
    { bei: 5, gegner: 'legionaer', anzahl: 10, reihe: 5 },
    { bei: 12, gegner: 'legionaer', anzahl: 10, reihe: 5 },
    { bei: 19, gegner: 'legionaer', anzahl: 15, reihe: 5 },
    { bei: 27, gegner: 'legionaer', anzahl: 20, reihe: 5 },
  ],
  tore: [{ bei: 3, bonus: 'plus', wert: 3 }, { bei: 15, bonus: 'plus', wert: 4 }, { bei: 24, bonus: 'mal', wert: 2 }],
  faesser: [{ bei: 8, waffe: 'mg', treffer: 15 }],
  kisten: [{ bei: 20, muenzen: 10, treffer: 12 }],
};
