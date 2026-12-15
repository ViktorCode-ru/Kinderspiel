// Alle Levels in Reihenfolge. Neues Level = neue Datei (z. B. 13.js, Vorlage kopieren) + hier zwei Stellen.
// Felder: bei = Sekunde, gegner = Name aus inhalt/gegner, reihe = wie viele nebeneinander,
// staerke = Lebenspunkte-Faktor aller Gegner, bonus = Name aus inhalt/boni. Siehe REZEPTE.md.
import l01 from './01.js';
import l02 from './02.js';
import l03 from './03.js';
import l04 from './04.js';
import l05 from './05.js';
import l06 from './06.js';
import l07 from './07.js';
import l08 from './08.js';
import l09 from './09.js';
import l10 from './10.js';
import l11 from './11.js';
import l12 from './12.js';
export const LEVELS = [l01, l02, l03, l04, l05, l06, l07, l08, l09, l10, l11, l12].map((l, i) => ({ nr: i + 1, ...l }));
