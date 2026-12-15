// Alle Spielfiguren. Neue Figur = neue Datei in diesem Ordner + hier zwei Zeilen (siehe REZEPTE.md).
import soldat from './soldat.js';
import baer from './baer.js';
import pirat from './pirat.js';
import ritter from './ritter.js';
import astronaut from './astronaut.js';
import roboter from './roboter.js';
export const LISTE = [soldat, baer, pirat, ritter, astronaut, roboter];
export const FIGUREN = Object.fromEntries(LISTE.map(f => [f.id, f]));
