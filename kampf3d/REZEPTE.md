# Rezepte für das 3D-Spiel (`kampf3d/`)

## Neue Kombo hinzufügen

Alles steht in **`kombos.js`**, ein Eintrag pro Kombo. Tasten, Freischalten, Texte, Trick-Liste im Menü und
«🎉 Neuer Trick» entstehen daraus von selbst.

1. In `KOMBOS` beim passenden Kampfstil einen Eintrag einfügen. Die Stelle zählt: passen zwei Einträge auf
   denselben Druck, gewinnt der obere.
2. Felder:
   - `id`: kurzer Name ohne Leerzeichen, im ganzen Spiel eindeutig.
   - `stil`: `ringer`, `kickboxer`, `kungfu`, `flitzer`, `luft` oder `alle`.
   - `eingabe`: `F+p` (▶ + 👊), `B+k` (◀ + 🦶), `U+k` (▲ + 🦶), `D+p` (▼ + 👊), `N+p` (ganz nah + 👊),
     `ppp` / `kkk` / `pkp` (Tastenfolge), `L+p` / `LD+k` (in der Luft).
   - `ab`: Sterne zum Freischalten (Level und Lehrer-Kampagne zusammen). Bisherige Stufen: 3, 8, 14, 20, 27.
   - `art`: `kombo` (wird freigeschaltet) oder `grund` (immer da).
   - `name`, `kurz`: Texte in **de, en, fr, it, ru**, kindgerecht, keine Gewalt-Details.
3. Bewegung:
   - Gibt es den Zug schon in `kampf.html` (Liste `TRICKS`), reicht die gleiche `id`.
   - Ganz neuer Zug: Feld `zug` mit der Bewegung, z. B. aus einem Mixamo-Clip der Figur:
     ```js
     zug: { teile: [['wirbel', 0.25, 1.9]],          // Clip, ab Sekunde, bis Sekunde (optional 4. Wert: Tempo)
            treffer: [[0, 0.5, 5], [0, 0.85, 5]],    // Teil, Clip-Zeit, Schaden
            start: 0.25, abstand: 0.9, glieder: ['LeftHand', 'RightHand'] }
     ```
     Clip-Namen: `Object.keys(window.__v.A.lib)` in der Konsole von `kampf.html`.
4. Effekte (optional): ohne Angabe leuchtet die Figur in der Farbe ihres Kampfstils, die Glieder aus `glieder`
   ziehen eine weisse Spur und ein Treffer zeigt einen Stern. Abweichungen im Feld `effekt`, z. B.
   `effekt: { spur: ['RightFoot'], stern: false }` oder `effekt: { leuchten: false }`.
5. Film erzeugen (siehe «Trick-Filme» unten). Prüfen: `python3 -m http.server 8813` im Repo, dann `python3 tests/kampf3d/kombos.py`
   (Belegung, Texte, Auslösen per Taste, Freischalten, neue Kombo). Danach `tests/kampf3d/pruefen.py`.

## Freischalten

Das Menü schickt die Sterne des Profils als `sterne=` an `kampf.html`. Ohne diese Angabe (Mehrspieler, `frei.html`,
Tests) ist alles frei. Gesperrte Kombos lösen den normalen Schlag oder Tritt aus.

## Kämpferbilder aus dem 3D-Modell

Die Menüs zeigen für Tiere mit 3D-Modell ein Bild des Modells (ganz, Kopf, Jubel), sonst das gezeichnete 2D-Bild.
Neues Modell oder geänderte Figur: Server starten, dann `python3 tests/kampf3d/bilder.py [tier …]`. Das schreibt
`daten/bilder/<tier>_{ganz,kopf,sieg}.webp` sowie `liste.json` und `liste.js`.

## Trick-Filme

Die Trick-Liste zeigt jeden Zug als kleinen Film der eigenen Figur. Nach einer neuen Kombo oder einem neuen Modell:
`python3 tests/kampf3d/filme.py [tier …]` (Server auf 8813, für alle Tiere gut eine halbe Stunde). Ergebnis:
`daten/filme/<tier>_<zug>.webp` und `liste.js`. Züge ohne Film stehen weiter als Textzeile in der Liste.
`tests/kampf3d/bilder_filme.py` prüft, dass zu jedem Zug ein Film da ist.

## Augenlider (Blinzeln) für ein neues Modell

Jedes Modell in `modell3d.js` braucht `augen: { l: [x, y], r: [x, y], b, h, lid: '#farbe' }` (Modell-Masse wie `mund`).
Ablesen: Server starten, `kampf3d/werkzeug/augen.html` öffnen und in der Konsole `bild('<name>_hy.glb')` aufrufen; das Bild
zeigt den Kopf von vorne mit Raster. `pruefe(name, augen)` zeichnet die Augen-Ellipsen zur Kontrolle ein.
`tests/kampf3d/leben.py` prüft, dass jedes Modell Augen-Masse hat.

## Neue Arena

Jede Arena ist eine Datei in `arenen/` mit `export function baue(W)`. `W` ist das Werkzeug aus `arenen/werkzeug.js`
(Kisten, Zylinder, Kugeln, Böden, Wände, Schilder, Bäume, Bänke, Zäune, `vorn()` für Dinge nah an der Kamera,
`zuschauerPlaetze()`), alles im Toon-Look, ohne Dateien. Die Kämpfer stehen auf y = 0, z = 0; hinten ist z negativ.
`baue` gibt zurück: `grenzen` (Kampfgrenzen links/rechts), `kamera` (wie weit die Kamera seitlich fahren darf), `himmel`,
`nebel`, `zuschauer` (Liste `[x, z, Drehung, Höhe]`) und optional `update(dt, info)` und `losGeht()` (beim ersten «Los!»).
Dann den Namen in `ARENEN_LISTE` eintragen (und bei Bedarf in `ARENA_STIL`). `tests/kampf3d/arenen.py` prüft jede Arena.

## Zuschauer

Die Zuschauer sind vereinfachte Tier-Modelle (`daten/zuschauer/`) mit zwei Jubel-Posen und einer Kleider-Maske für
zufällige Farben. Neues Modell oder geänderte Figur: Server starten, dann `python3 tests/kampf3d/zuschauer.py [tier …]`
(braucht `gltf-transform` aus npm). Masken-Vorschau in `/tmp/zuschauer/`.
