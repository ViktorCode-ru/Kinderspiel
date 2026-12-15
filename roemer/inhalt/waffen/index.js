// Alle Waffen. Neue Waffe = neue Datei in diesem Ordner + hier zwei Zeilen (siehe REZEPTE.md).
import pistole from './pistole.js';
import mg from './mg.js';
import streuer from './streuer.js';
import bombe from './bombe.js';
import laser from './laser.js';
import eis from './eis.js';
import wasser from './wasser.js';
export const LISTE = [pistole, mg, streuer, bombe, laser, eis, wasser];
export const WAFFEN = Object.fromEntries(LISTE.map(w => [w.id, w]));
