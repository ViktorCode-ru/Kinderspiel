// Alle Hintergründe. Neue Welt = neue Datei in diesem Ordner + hier zwei Zeilen (siehe REZEPTE.md).
import strasse from './strasse.js';
import wueste from './wueste.js';
import schnee from './schnee.js';
import nacht from './nacht.js';
export const LISTE = [strasse, wueste, schnee, nacht];
export const WELTEN = Object.fromEntries(LISTE.map(w => [w.id, w]));
