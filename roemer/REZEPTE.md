# Rezepte – Römer-Alarm erweitern

Immer zum Schluss: `python3 tests/roemer/pruefen.py`, dann `/tmp/roemer_blatt.jpg` ansehen.

## Neues Level
1. `inhalt/level/12.js` kopieren, z. B. als `13.js`, und Werte ändern:
   `welt`, `staerke` (Lebenspunkte-Faktor aller Gegner), `wellen` (`bei` = Sekunde, `gegner`, `anzahl`, `reihe` = nebeneinander),
   `tore` (`bonus`: `plus`, `mal`, `geteilt`; negativer `wert` bei `plus` = Falle), `faesser` (`waffe`, `treffer`), `kisten`, optional `boss`.
2. In `inhalt/level/index.js` eine `import`-Zeile und den Namen in der Liste ergänzen. Levelauswahl und Freischalten passen sich an.
3. `node tests/roemer/balance.mjs`: „leicht/Kind“ und „normal/gut“ sollen mindestens 75 % schaffen. Sonst `staerke` ändern.

## Neue Waffe
1. Ähnliche Datei in `inhalt/waffen/` kopieren. Felder: `schaden`, `proSekunde`, `reichweite`, `flug` (Tempo), `kugel` (Farbe, Größe);
   optional `kugeln` + `streuung`, `umkreis` (Knall), `durchschlag`, `eis` (Sekunden langsam), `stoss` (schiebt zurück). `zeichne(a, H)` baut das Aussehen.
2. In `inhalt/waffen/index.js` importieren und in `LISTE` eintragen. In ein Level-Fass legen (`waffe: 'id'`), für Endlos in `level/endlos.js`.

## Neuer Gegner
1. Ähnliche Datei in `inhalt/gegner/` kopieren. Felder: `leben`, `tempo`, `kraft` (wie viele Kämpfer er kostet), `radius`, `xp`, `muenzen`,
   `verhalten` (`gerade`, `zickzack`, `schuetze`, `boss`); optional `groesse`, `abstand`, `halt` (bleibt bei z stehen), `wurf`, `ruf`, `antrieb`, `zerfaellt`.
   Menschen: `H.roemer({ helm, schild, speer, schwert, umhang, ruestung })`.
2. In `inhalt/gegner/index.js` eintragen, dann in einem Level verwenden.

## Neue Figur · Farbe · Hintergrund · Karte
- **Figur:** Datei in `inhalt/figuren/` (Vorlage `soldat.js`), `c` = Teamfarbe benutzen, `preis` in Münzen; in `index.js` eintragen.
- **Farbe:** eine Zeile in `inhalt/farben.js`.
- **Hintergrund:** Datei in `inhalt/welten/` (Vorlage `strasse.js`): Farben, `deko` am Rand, `ferne` hinten; in `index.js` eintragen; in `style.css` eine Zeile `.welt-<id>` für die Levelkachel.
- **Level-Up-Karte:** ein Eintrag in `inhalt/karten/index.js`.
