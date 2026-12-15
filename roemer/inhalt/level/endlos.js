// Endlosmodus: jede Runde wird aus der Rundennummer gebaut und stärker als die letzte.
const WAFFEN = ['mg', 'streuer', 'wasser', 'bombe', 'eis', 'laser'], WELT = ['strasse', 'wueste', 'schnee', 'nacht'];
function runde(n, t, rnd) {
  const w = [], stark = Math.min(3, Math.floor(n / 3)), b = t + 1;
  w.push({ bei: b, gegner: 'legionaer', anzahl: 10 + Math.min(20, n * 2), reihe: 5 });
  if (n % 2) w.push({ bei: b + 8, gegner: 'schildtraeger', anzahl: 3 + stark * 2, reihe: 5 }); else w.push({ bei: b + 8, gegner: 'reiter', anzahl: 3 + stark * 2, reihe: 3 });
  if (n >= 3) w.push({ bei: b + 12, gegner: 'bogenschuetze', anzahl: 2 + stark, reihe: 5 });
  if (n >= 4 && n % 2 === 0) w.push({ bei: b + 15, gegner: 'schildkroete', anzahl: 1 + Math.floor(stark / 2), reihe: 3 });
  if (n % 5 === 0) w.push({ bei: b + 18, gegner: n % 10 ? 'zenturio' : 'elefant', anzahl: 1, reihe: 1 });
  const schlecht = rnd() < 0.25;
  return {
    staerke: 1.4 * 1.15 ** (n - 1), wellen: w,
    tore: [{ bei: b + 3, bonus: 'plus', wert: schlecht ? -4 : 3 }, ...(n % 4 === 0 ? [{ bei: b + 12, bonus: 'mal', wert: 2 }] : [])],
    faesser: n % 2 ? [{ bei: b + 6, waffe: WAFFEN[Math.floor(rnd() * WAFFEN.length)], treffer: Math.round(14 * 1.14 ** n) }] : [],
    kisten: n % 2 ? [] : [{ bei: b + 6, muenzen: 8 + n, treffer: Math.round(13 * 1.14 ** n) }],
  };
}
export const ENDLOS = tag => ({ nr: 0, endlos: true, welt: WELT[tag % WELT.length], staerke: 1, wellen: [{ bei: 0, gegner: 'legionaer', anzahl: 5, reihe: 5 }], weiter: runde });
