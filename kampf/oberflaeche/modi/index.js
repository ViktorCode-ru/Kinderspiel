// Spielmodi. Neuer Modus = neue Datei hier + Eintrag in LISTE (siehe kampf/REZEPTE.md).
// Ein Modus legt fest: Knopf im Hauptmenü, ob eine Schwierigkeit gewählt wird, was nach der Wahl kommt (waehlen),
// was „Menü“/„Nochmal“/„Weiter“ tun und was nach dem Kampf passiert (nachKampf). U = Werkzeugkasten der Oberfläche.
import level from './level.js';
import kampagne from './kampagne.js';
import mehrspieler from './mehrspieler.js';
export const MODUS_LISTE = [level, kampagne, mehrspieler];
export const MODI = Object.fromEntries(MODUS_LISTE.map(m => [m.id, m]));
