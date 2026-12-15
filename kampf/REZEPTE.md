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
   **Tasten:** nur `F` (vorwärts antippen), `D` (ducken), `U` (springen) + `p` (👊), `k` (🦶). Regel „Richtung = wie, Taste = womit“.
   Vorwärts immer doppelt (`FF…`) – einmal ▶ + Taste passiert beim Laufen ständig (das Prüfprogramm lehnt es ab).
   **Aussehen ansehen:** `python3 tests/kampf/pose_streifen.py <id>` → Bildstreifen `/tmp/pose_<id>.png` öffnen und prüfen, ob die Bewegung
   aussieht wie beschrieben (Hände/Füße am Boden? Kopf oben/unten? Trefferbild passt zum Fuß/zur Faust?). Erst dann weiter.
2. In `inhalt/angriffe/index.js` importieren und in `LISTE` eintragen (Reihenfolge = Reihenfolge in den KI-Listen).
3. Prüfen: `pruefen.py --bis 2` (Daten: Tasten-Konflikte, Texte), `--nur tricks figuren_bild`.
   Neue Kombos/KI-Einträge ändern die Referenzkämpfe → bewusst neu aufnehmen (`aufnahme_browser.py --speichern`) + Figurenbilder (`figuren_bild.py --speichern`).

## Neues Tier
1. Kopie eines ähnlichen Steckbriefs in `inhalt/tiere/` (Kind: `baer.js`, Streber: `wolf.js`, Lehrer: `nashorn.js`).
   Felder: `id`, `name` + `spezialName` (5 Sprachen), `kind` (leer = Kind, `nerd`, `teacher`, `boss`), Fell-/Kleiderfarben, `outfit`,
   `shoes`, `tail` (bushy, rat, thin, curl, fluffy, stub, small), `special` (`dash` oder `proj` + `fx`), optional `scale`, `glasses`,
   `kopfvoran` (Spezialangriff mit dem Kopf), `kopfZaubern`, `tailTip`. `kopf(…)` zeichnet den Kopf (Vorlage anpassen), optional `hinten(…)`.
   Comic-Stil kommt automatisch (runde Grundformen); optional `kopfComic(…)` für einen detaillierteren Comic-Kopf (Vorlage `baer.js`).
2. In `inhalt/tiere/index.js` importieren und in `LISTE` eintragen (Kinder sind dann wählbar, Streber/Lehrer kommen in die Kampagne).
3. Prüfen: `pruefen.py --bis 2`, Bilder ansehen und `figuren_bild.py --speichern` (neue Bilder), Referenzkämpfe nur bei geänderter Kampagne neu.

## Neue Kleidung
1. `inhalt/kleider/kleidung.js`: Eintrag mit `fuer`, optional `aermel` ('kurz'/'dick') und `rock`, und `oberteil(c, ch, g, H)` (Vorlage: `pulli`).
   Schuhe: `inhalt/kleider/schuhe.js`.
2. Für Zufallskleidung der Gegner: in `zufallsKleidung()` (`inhalt/kleider/index.js`) in die passende Auswahl aufnehmen, Farben in `FARBEN`.
   Optional `oberteilComic(…)` für mehr Details im Comic-Stil (Vorlage `hoodie`).
3. Prüfen: `figuren_bild.py` (neue Bilder speichern, beide Stile) + `pose_streifen.py` bzw. Übersicht ansehen.

## Neuer Spielmodus
1. Neue Datei in `oberflaeche/modi/` (Vorlage `level.js`): `id`, `knopf` (`{ icon, text }` → Knopf erscheint automatisch im Hauptmenü,
   Text-Schlüssel in `lang.js`), `schwierigkeit` (true = erst Leicht/Mittel/Monster wählen), `waehlen(U)`, `menue(U)`, `nochmal(U)`,
   `weiter(U)`, `nachKampf(U, won)`. `U` = Werkzeugkasten (startMatch, startCamp, show, zeigeGewonnen, zeigeVerloren, sterne, prog …).
2. In `oberflaeche/modi/index.js` in `MODUS_LISTE` eintragen.
3. Braucht der Modus neue Kampfregeln (z. B. Tag-Team), gehören sie in den Kern (`kern/kampf.js`, Agent „kern“).
4. Prüfen: `--nur modi_knoepfe` + eigener Ablauf-Test.

## Richtung + Knopf (griff)
- Im Angriffs-Steckbrief `griff: 'D+p'` = ▼ halten + 👊. Richtungen: F vor, B zurück, D runter, U hoch; `'+p'` = ohne Richtung (nur sinnvoll mit `kombo.luft`).
- F und B zählen nur, wenn sie frisch angetippt wurden (≤ 20 Bilder vor der Taste) – sonst würde jeder Schlag beim Laufen/Blocken zum Trick.
- Jede Kombination (Richtung + Knopf + Luft/Boden) darf nur einmal vorkommen; `tests/kampf/griffe_node.mjs` prüft das und jede Zuordnung automatisch.
- Nur Menschen nutzen Griffe (`griffeFor`), der Computer wählt seine Angriffe weiter selbst. Die alten Tastenfolgen (`kombo`) funktionieren weiterhin.
- Belegt: ▶👊 Sturm, ▶🦶 Rad, ◀👊 eigener Spezialangriff, ◀🦶 Rakete, ▼👊 Purzelbaum, ▼🦶 Feger, Luft: 👊 Hammer, ▲🦶 Salto, ▼🦶 Popo-Bombe. Kuss-Knopf mit Richtung: siehe unten.

## Kuss-Varianten (inhalt/angriffe/kuss.js)
- Steckbrief mit `kuss: 'F'|'B'|'D'|'L'` (L = in der Luft) wird automatisch dem Kuss-Knopf + Richtung zugeordnet (`KUSS`). Kostet die halbe Leiste; 💋 ohne Richtung bleibt der Schmatzer (volle Leiste, Rundensieg).
- `wirftAt` (Bild oder Liste) ruft `kussWurf(f)` im Kern auf: dort entsteht das Geschoss (`kuss`, `regen`, `falle`) bzw. das Herz-Schild (`f.schild`).
- Treffer setzen `verliebt` (Herzchen) und `abdruck` (Geschenk auf der Backe bis Rundenende); Aussehen in `grafik/szene.js` (`geschenk()` zeichnet Kussmund/Apfel/Stern selbst).
- Netz: Figuren-Flags in `pack()[11..12]`, Geschosse mit `vy` und `gift`. Tests: `tests/kampf/kuss_node.mjs`, Netz in `mp_tagteam.py`.

## Zerreißende Kleidung (Variante A)
- Stufe 0–3 aus dem gesamten Schaden im Match (`f.schaden`, gezählt in `zaehleSchaden` im Kern; Grenzen `RISS_AB` in `inhalt/kleider/index.js`). Neues Match = heil, neue Runde = Risse bleiben. Reine Optik.
- Kleidungsstück: `risse: { unten: '#farbe' | 'fur' | 'shirt' }` = was unter Löchern im Oberteil sichtbar ist; optional `risseExtra(c, ch, g, stufe, KH)` für Besonderes (Saum-Zacken, Knopf weg, Krawatte schief).
- Zeichnen in `grafik/risse.js` (Löcher, Zacken-Kante), eingehängt in `grafik/figur.js` (Rumpf, Arme, Beine). Positionen fest pro Tier + Kleidung (`rissPlan`).
- Neues Kleidungsstück: `risse` angeben, dann `tests/kampf/browser/figuren_bild.py --speichern` für die neuen Bilder; ohne Schaden darf sich kein altes Bild ändern.
- Netz: `pack()[13]` = Schaden. Tests: `risse_node.mjs`, Bilder `risse/...` in figuren_bild, Leistung „Kleider Stufe 3“, Netz in `mp_tagteam.py`.
