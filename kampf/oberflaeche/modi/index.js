// Spielmodi. Neuer Modus = neue Datei hier + Eintrag in LISTE (siehe kampf/REZEPTE.md).
// Ein Modus legt fest: Knopf im Hauptmenü, ob eine Schwierigkeit gewählt wird, was nach der Wahl kommt (waehlen),
// was „Menü“/„Nochmal“/„Weiter“ tun und was nach dem Kampf passiert (nachKampf). U = Werkzeugkasten der Oberfläche.
import level from './level.js';
import kampagne from './kampagne.js';
import mehrspieler from './mehrspieler.js';
import tagteam from './tagteam.js';
export const MODUS_LISTE = [level, kampagne, mehrspieler, tagteam];
export const MODI = Object.fromEntries(MODUS_LISTE.map(m => [m.id, m]));
