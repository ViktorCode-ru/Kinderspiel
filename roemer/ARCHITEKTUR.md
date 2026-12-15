# Römer-Alarm – Landkarte

Statische Web-App (GitHub Pages, kein Build), 3D mit Three.js. Einstieg `index.html` → `main.js` (ES-Module).
Genre: Lane Shooter. Die Armee läuft auf die eigene Truppe zu, links Tore, rechts Fässer, Level-Up mit Karten.

| Ordner/Datei | Aufgabe | darf benutzen |
|---|---|---|
| `kern/spiel.js` | **Spielkern ohne Bildschirm**: Zustand `G`, `schritt()` (1/60 s), Schüsse, Treffer, Tore, Level-Up, Sieg | inhalt, kern |
| `kern/zufall.js` | `rnd()` mit Saat: Zufall, der das Spiel beeinflusst | – |
| `kern/speicher.js` | Profile, Sterne, Münzen (localStorage `roemer-v1`) | – |
| `inhalt/waffen,gegner,figuren,welten/` | **Steckbrief je Datei** (Werte + `zeichne(H, …)`), `index.js` = Liste | – (H kommt als Parameter) |
| `inhalt/level/` | Levels als reine Daten, `endlos.js` baut Runden | – |
| `inhalt/boni, karten, farben.js, verbesserungen.js` | Tore, Level-Up-Karten, Teamfarben, Käufe | – |
| `grafik/baukasten.js` | Grundformen verschmelzen (`Bau`), viele Figuren zeichnen (`Schar`) | lib |
| `grafik/teile.js` | Bauteile für Figuren (`H.roemer`, `H.held`, `H.schild` …), Fass, Kiste, Tor | baukasten |
| `grafik/szene.js` | 3D-Bild aus `G` zusammensetzen, Effekte, Kamera, automatische Leistungsstufe | alles außer oberflaeche |
| `eingabe/steuerung.js` | Finger, Maus, Tastatur → `G.ziel` | – |
| `oberflaeche/` | `menues.js` Bildschirme, `anzeige.js` Anzeige im Spiel, `ton.js` Musik und Geräusche | alles |
| `lang.js` | Texte der Oberfläche: de, en, fr, it, ru | – |
| `main.js` | verdrahtet alles, Hauptschleife, `window.__R` (Zugriff für Prüfungen) | alles |

## Regeln
- **Kern ohne Bildschirm:** in `kern/spiel.js` kein `document`, `window`, Ton, Three.js. Meldungen nach außen nur über `G.ereignisse`.
- **Kern kennt keine Namen:** kein `if (id === 'laser')`. Neue Wirkung = neues Feld im Steckbrief, das der Kern für alle auswertet.
- **Grafik ändert `G` nie.** Optischer Zufall `Math.random()`, Spielzufall nur `rnd()`.
- Maße: x –6 bis 6 (Mitte ±3, links Tore –4.65, rechts Fässer 4.65), z von –62 (hinten) bis 2 (Truppe).
- Namen in allen 5 Sprachen. Kindgerecht: Farbkleckse statt Munition, Gegner verpuffen, kein Blut. Nur eigene Designs.

## Prüfen
`python3 tests/roemer/pruefen.py` (alles, ~2 min) · `--bis 2` (ohne Browser) · `--nur balance`.
Die Browser-Prüfung legt ein Übersichtsblatt an: `/tmp/roemer_blatt.jpg` ansehen!
