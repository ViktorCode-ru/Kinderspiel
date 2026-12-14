# Rezepte – häufige Änderungen Schritt für Schritt

> Stand Phase 1. Ab Phase 2 werden Tricks/Tiere/Kleidung/Sprüche zu Steckbriefen (je eine Datei) – dann wird dieses Rezept kürzer.
> Immer zum Schluss: `python3 tests/kampf/pruefen.py --bis 2`, dann die betroffene Browser-Prüfung (`--nur …`).

## Neuer Spruch
1. `lang.js`: Schlüssel in **allen 5 Sprachen** ergänzen (z. B. `tg9`).
2. Situation: Gewinner-Sprüche → Liste `pool` in `taunt()` (`kern/kampf.js`); Lehrer-Auftritt → `introStep()`.
3. Prüfen: Stufe 1 (Daten) + `--nur sprueche`.

## Neuer Trick (Bewegungsablauf)
1. `daten/spiel.js` → `MOVES`: Trefferfenster (`hits`: at, len, dmg, knock), `zone`, `reach`, ggf. `dash`, `air`, `inv`.
2. `daten/spiel.js` → `COMBOS.normal` + `COMBOS.leicht` (Folge), `TRICKS` (ab Sternen), `TRICK_KEYS`.
3. `grafik/figur.js` → `pose()`: `case '<anim>'` mit `track(P, t, [[bild, Pose, Überblendung], …])`, Bausteine in `PZ`.
4. Sonderbewegung (springen/fallen) in `updateFighter()` (`kern/kampf.js`), Landung im Physik-Block.
5. KI: Auswahllisten in `ki/ki.js` (`pick([...])`). Vorführung: `trickDemo()` in `oberflaeche/menues.js`.
6. `lang.js`: `c.<name>` in 5 Sprachen. Prüfen: Stufen 1–2 + `--nur tricks`. Referenzkämpfe neu aufnehmen (Kombos ändern den Ablauf).

## Neues Tier
1. `daten/spiel.js` → `CHARS`: Farben, `kind`, `outfit`, `shoes`, `tail`, `special`, ggf. `scale`.
2. `grafik/figur.js` → `drawHead()`: Kopf zeichnen (Vorlage: ähnliches Tier).
3. `lang.js`: `ch.<id>`, `sp.<id>` in 5 Sprachen. Für Kampagne/Auswahl: `ORDER`, `NERDS`, `TEACHERS`, `CAMPAIGN`.
4. Prüfen: Stufe 1 + Bildergalerie (`tests/kampf/browser/tricks.py` als Vorlage).

## Neue Kleidung
`grafik/figur.js` → `drawFighter()`: Zweig für `of === '<name>'` (Oberkörper) bzw. `shoe()`; Figur in `CHARS` darauf setzen.
