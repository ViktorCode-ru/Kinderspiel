// Der erste Boss.
export default {
  welt: 'strasse', staerke: 1.7,
  wellen: [
    { bei: 0, gegner: 'legionaer', anzahl: 15, reihe: 5 },
    { bei: 8, gegner: 'schildtraeger', anzahl: 4, reihe: 4 },
    { bei: 13, gegner: 'legionaer', anzahl: 15, reihe: 5 },
    { bei: 22, gegner: 'schildtraeger', anzahl: 5, reihe: 5 },
    { bei: 26, gegner: 'legionaer', anzahl: 15, reihe: 5 },
  ],
  tore: [{ bei: 4, bonus: 'plus', wert: 4 }, { bei: 15, bonus: 'plus', wert: 3 }, { bei: 29, bonus: 'mal', wert: 2 }, { bei: 46, bonus: 'plus', wert: 3 }],
  faesser: [{ bei: 7, waffe: 'mg', treffer: 25 }, { bei: 24, waffe: 'mg', treffer: 48 }],
  kisten: [{ bei: 17, muenzen: 12, treffer: 18 }],
  boss: { bei: 34, gegner: 'zenturio' },
};
