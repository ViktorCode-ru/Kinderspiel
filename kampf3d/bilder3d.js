// Kämpferbilder aus den 3D-Modellen (Phase 6): wird vor den Menüs geladen, damit schon das erste Bild aus dem 3D-Modell kommt.
// Figuren ohne 3D-Modell behalten das gezeichnete 2D-Bild. Bilder erzeugt tests/kampf3d/bilder.py.
import { portraitQuelle } from '../kampf/grafik/szene.js';
import { BILDER_LISTE } from './daten/bilder/liste.js';
export const BILDER = new Set(BILDER_LISTE);
export const bildUrl = (ch, art) => new URL(`./daten/bilder/${ch}_${art}.webp`, import.meta.url).href;
portraitQuelle.fn = (ch, head) => BILDER.has(ch) ? bildUrl(ch, head ? 'kopf' : 'ganz') : null;
for (const t of BILDER) new Image().src = bildUrl(t, 'ganz');
