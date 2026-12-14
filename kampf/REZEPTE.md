# Rezepte – häufige Änderungen Schritt für Schritt

> Stand Phase 1. Ab Phase 2 werden Tricks/Tiere/Kleidung/Sprüche zu Steckbriefen (je eine Datei) – dann wird dieses Rezept kürzer.
> Immer zum Schluss: `python3 tests/kampf/pruefen.py --bis 2`, dann die betroffene Browser-Prüfung (`--nur …`).

## Neuer Spruch
1. `inhalt/sprueche.js`: eine Zeile in die passende Liste (`gewinner`, `nurComputer`, `streber`, `lehrer`, `boss`, `lehrerAuftritt` …),
   mit eindeutigem `key` und allen 5 Sprachen.
2. Prüfen: `pruefen.py --bis 2` + `--nur sprueche`. Neue Gewinner-Sprüche ändern die Zufallswahl → Referenzkämpfe neu aufnehmen.

## Neuer Trick (Bewegungsablauf)
1. Kopie eines ähnlichen Steckbriefs in `inhalt/angriffe/` (z. B. `rad.js` am Boden, `salto.js` in der Luft, `bombe.js` mit Landung).
   Felder: `id`, `name` (5 Sprachen), `kombo` (normal/leicht, `luft`), `trick` (`ab` Sternen, Tastenanzeige), `ki` (Listen: nah, bestrafen,
   luft, luftKonter, ausweichen, anlauf – Zahl = Gewicht), Trefferdaten (`total`, `reach`, `zone`, `hits`, `dash`, `inv`, `air`, `both`),
   Bewegung (`jedesBild(f)`, `nachLandung`, `landung(f, K)`), `pose(P, f, e, H)` mit `track(P, t, [[bild, Pose, Überblendung], …])` und `PZ`.
2. In `inhalt/angriffe/index.js` importieren und in `LISTE` eintragen (Reihenfolge = Reihenfolge in den KI-Listen).
3. Prüfen: `pruefen.py --bis 2` (Daten: Tasten-Konflikte, Texte), `--nur tricks figuren_bild`.
   Neue Kombos/KI-Einträge ändern die Referenzkämpfe → bewusst neu aufnehmen (`aufnahme_browser.py --speichern`) + Figurenbilder (`figuren_bild.py --speichern`).

## Neues Tier
1. `daten/spiel.js` → `CHARS`: Farben, `kind`, `outfit`, `shoes`, `tail`, `special`, ggf. `scale`.
2. `grafik/figur.js` → `drawHead()`: Kopf zeichnen (Vorlage: ähnliches Tier).
3. `lang.js`: `ch.<id>`, `sp.<id>` in 5 Sprachen. Für Kampagne/Auswahl: `ORDER`, `NERDS`, `TEACHERS`, `CAMPAIGN`.
4. Prüfen: Stufe 1 + Bildergalerie (`tests/kampf/browser/tricks.py` als Vorlage).

## Neue Kleidung
`grafik/figur.js` → `drawFighter()`: Zweig für `of === '<name>'` (Oberkörper) bzw. `shoe()`; Figur in `CHARS` darauf setzen.
