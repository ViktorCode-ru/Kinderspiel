# Pausenhof-Champions – Landkarte

Statische Web-App (GitHub Pages, kein Build). Einstieg `index.html` → `main.js` (ES-Module).

| Datei | Aufgabe | darf benutzen |
|---|---|---|
| `daten/spiel.js` | Figuren (CHARS), Zonen, Kampagne, Konstanten; reicht MOVES/COMBOS/TRICKS aus den Steckbriefen weiter | lang.js, inhalt |
| `inhalt/angriffe/*.js` | **Steckbrief je Angriff**: Trefferdaten, Name, Kombo, Freischalten, KI-Gewicht, Pose, Bewegung; `index.js` baut daraus MOVES, COMBOS, TRICKS, KI-Listen, POSEN | lang.js (addTexts) |
| `inhalt/tiere/*.js` | **Steckbrief je Tier**: Farben, Rolle, Spezialangriff, Namen, Kopf/Schwanz zeichnen; `index.js` baut CHARS, ORDER, NERDS, TEACHERS | lang.js |
| `inhalt/kleider/` | Kleiderschrank: Oberteile, Schuhe, `zufallsKleidung()` für Computergegner (`f.look`) | – |
| `inhalt/sprueche.js` | Sprüche nach Situation, alle Sprachen pro Zeile | lang.js |
| `kern/kampf.js` | **Spielkern ohne Bildschirm**: Kämpfer, Angriffe, Treffer, Geschosse, Runden, Auftritt, Ende, `simStep()` | daten, kern, ki |
| `kern/speicher.js` | Spielstand (localStorage), Sterne, freigeschaltete Tricks/Figuren | daten |
| `kern/eingabe.js` | Zustand der Spieler-Eingabe (`human`, `readHuman`) | – |
| `kern/mathe.js` | kleine Helfer | – |
| `ki/ki.js` | Computergegner (`makeAI`, Schwierigkeit `diffT`) | daten, kern |
| `grafik/figur.js` | Posen (`pose`) und Zeichnen der Figuren (`drawFighter`, Köpfe) | daten, kern/mathe |
| `grafik/stil.js` | Grafikstil `pixel`/`comic` (gespeichert, Schalter 👾/🎨 auf dem Startbildschirm), automatische Leistungsstufe (Auflösung 2 → 1,5 → 1) | hintergrund, speicher |
| `grafik/comic.js` | Comic-HD: runde schattierte Grundformen (ersetzen line/circ/ell/poly/eyes im Comic-Stil), vorgezeichnete Schuhe/Fäuste, Helfer `HC` für `kopfComic`/`oberteilComic` | – |
| `grafik/szene.js` | Bild zusammensetzen: Kamera, Zuschauer, Effekte, Sprechblasen, Anzeige | alles außer netz |
| `grafik/hintergrund.js` | Schulhof | daten, speicher |
| `oberflaeche/menues.js` | Bildschirme, Profile, Editor, Gewinn/Verlust (`matchOver`), Trick-Vorführung | alles |
| `oberflaeche/modi/*.js` | **Steckbrief je Spielmodus** (20 Level, Kampagne, Zu zweit): Knopf, Schwierigkeit, Ablauf der Knöpfe, Ende | menues (U) |
| `oberflaeche/ton.js` | Musik, Effekte (`sfx`), Sprachausgabe (`say`) | kern (emit) |
| `oberflaeche/steuerung.js` | Touch-Steuerkreuz, Knöpfe, Tastatur → `human` | kern/eingabe |
| `netz/netz.js` | Mehrspieler: Raum, Verbindung, Spielstände, Gast-Glättung | alles |
| `main.js` | verdrahtet `io`, Hauptschleife (60 Schritte/s), Start, `window.__K` (Testzugriff) | alles |
| `lang.js` | Texte in de/en/fr/it/ru, `T(key)`, `TX('@key')` | – |

## Regeln
- **Kern bleibt ohne Bildschirm.** In `kern/` und `ki/` kein `document`, `window`, Ton. Außenwelt nur über `io.*` (in `kern/kampf.js`, verdrahtet in `main.js`).
- `G` (laufendes Match) nur in `kern/kampf.js` zuweisen, sonst `setG()`.
- Zufall, der den Kampf beeinflusst: `rnd()` (festlegbar für die Kampf-Aufnahme). Optischer Zufall: `Math.random()`.
- Netz-Ereignisse tragen Textschlüssel (`'@w.bumm'`), nie fertige Texte – jedes Gerät zeigt seine Sprache.
- Neue Zustände ohne Steuerung (Tanz, Lesen …) in `STILL` eintragen.

## Grafikstile
Alle Zeichnungen laufen über die Grundformen in `grafik/figur.js` (`line`, `circ`, `ell`, `poly`, `eyes`). Im Comic-Stil leiten diese auf `grafik/comic.js` um – neue Tiere/Kleider erscheinen dadurch automatisch in beiden Stilen. Optional detaillierter: `kopfComic` (Tier-Steckbrief), `oberteilComic` (Kleiderschrank). Die Spielwelt rechnet immer in 400×225; `RES` skaliert nur das Bild.

## Prüfen
`python3 tests/kampf/pruefen.py` (Stufen 1–3) · `--bis 2` (2 s, ohne Browser) · `--netz` · `--alles` · `--nur <name>`.
Kampf-Aufnahme: `tests/kampf/referenz/*.json.gz`. Bewusste Spieländerung → neu aufnehmen mit `aufnahme_browser.py --speichern` und im Commit begründen.

## Tag-Team (Modus `oberflaeche/modi/tagteam.js`)
- `startFight({..., tag: { partner, gegnerPartner }})` legt `G.bank = [p2, c2]` an, `G.tag = true`, `G.siegeNoetig = 1`.
- `wechsel(seite, erzwungen)` im Kern tauscht `G.f[seite]` mit `G.bank[seite]` an derselben Stelle; danach wird die KI neu erzeugt (`G.aiMaker`), die Anzeige über `io.teamWechsel`.
- `tagStep`: Bank erholt sich (0.035 LP/Bild), Mensch wechselt mit 🔁 / Taste F (nur wenn er handeln kann und am Boden steht), Computer wechselt bei wenig Leben, wenn der Partner fitter ist.
- K.o. (auch Kuss) mit fittem Partner: kein Rundenende, „RAUS!“, Partner springt nach 70 Bildern ein. Zeit um: Team-Summe entscheidet.
- Normale Kämpfe berühren diese Wege nicht (Referenzkämpfe bleiben gleich).
- Mehrspieler: nach der Schwierigkeit wählt jeder einen Partner oder „Allein“. Wählt mindestens einer einen Partner, wird es ein Tag-Team (fehlender Partner = Zufall). Der Gastgeber rechnet alles; der Spielstand trägt die aktive Figur (`pack()[10]`) und das Bank-Leben (`bk`); der Gast tauscht seine Figuren mit `tagSync`. Gast-Wechsel kommt als `in` mit `w: 1`.

## Tag-Team zu viert (`netz/vier.js`)
- Server (`server/src/index.js`): pro Raum 1 Gastgeber + bis 3 Gäste; Gast → Gastgeber, Gastgeber → alle Gäste; Wiederverbinden ersetzt nur die Verbindung mit demselben Geräte-Token; 5. Gerät bekommt `_full`.
- Plätze: 0 = Gastgeber, 1–3 in Beitritts-Reihenfolge. Team Blau = 0 + 2, Team Rot = 1 + 3. Gäste schicken im 4er-Raum `s` (Platz) mit; Nachrichten mit `an` sind nur für ein Gerät.
- Ablauf: `hello` → `welcome {platz, vier}` → `lobby` (Namen, bereit) → bei 3 Gästen `alle` → Stärke wählen (`pick`) → `start {vier, spieler[4]}`.
- Spiel: jede Figur hat `platz`; der Gastgeber liest die Eingabe des Platzes der kämpfenden Figur (`G.eingabe0` / `G.ai`); Bank-Plätze können nur rufen (🙋, `@w.ruf`). `pack()[14]` = Platz, `tagSync` tauscht beim Gast nach Platz.
- Ansicht: `setSpiegel()` – Team Rot sieht gespiegelt (eigenes Team links), Team Blau nicht.
- Robustheit: Gastgeber prüft jeden Platz (`plaetzePruefen`): fehlt einer, steht das Spiel (`netReady`) und alle sehen „Warte auf …“; nach 90 s Ende für alle. Tests: `mp_vier.py` (lokal), `mp_server_vier.py` (echter Server), `server_raum.mjs`.
