// Alle Gegner. Neuer Gegner = neue Datei in diesem Ordner + hier zwei Zeilen (siehe REZEPTE.md).
import legionaer from './legionaer.js';
import schildtraeger from './schildtraeger.js';
import bogenschuetze from './bogenschuetze.js';
import reiter from './reiter.js';
import schildkroete from './schildkroete.js';
import trommler from './trommler.js';
import zenturio from './zenturio.js';
import elefant from './elefant.js';
export const LISTE = [legionaer, schildtraeger, bogenschuetze, reiter, schildkroete, trommler, zenturio, elefant];
export const GEGNER = Object.fromEntries(LISTE.map(g => [g.id, g]));
