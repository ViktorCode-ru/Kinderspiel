import { T, addTexts } from '../../lang.js';

// Alle Tiere. Neues Tier = neue Datei in diesem Ordner + hier eine Zeile (siehe kampf/REZEPTE.md).
import baer from './baer.js';
import gargol from './gargol.js';
import drache from './drache.js';
import bock from './bock.js';
import wolf from './wolf.js';
import luchs from './luchs.js';
import erdmann from './erdmann.js';
import fuchs from './fuchs.js';
import ratte from './ratte.js';
import nashorn from './nashorn.js';
import elefant from './elefant.js';
import wildschwein from './wildschwein.js';
import lama from './lama.js';
import rentier from './rentier.js';

export const LISTE = [baer, gargol, drache, bock, wolf, luchs, erdmann, fuchs, ratte, nashorn, elefant, wildschwein, lama, rentier];
export const CHARS = {}, KOEPFE = {}, KOEPFE_COMIC = {}, HINTEN = {};
for (const t of LISTE) {
  addTexts({ ['ch.' + t.id]: t.name, ['sp.' + t.id]: t.spezialName });
  const { id, name, spezialName, kopf, kopfComic, hinten, ...daten } = t;
  CHARS[id] = { ...daten, special: { ...daten.special }, name: T('ch.' + id) };
  CHARS[id].special.name = T('sp.' + id);
  KOEPFE[id] = kopf; if (kopfComic) KOEPFE_COMIC[id] = kopfComic; if (hinten) HINTEN[id] = hinten;
}
const nach = kind => LISTE.filter(t => t.kind === kind).map(t => t.id);
export const ORDER = nach(undefined), NERDS = nach('nerd'), TEACHERS = nach('teacher');   // Kinder (wählbar), Streber, Lehrer
