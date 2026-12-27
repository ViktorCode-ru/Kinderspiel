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
4. Prüfen: `python3 -m http.server 8813` im Repo, dann `python3 tests/kampf3d/kombos.py`
   (Belegung, Texte, Auslösen per Taste, Freischalten, neue Kombo). Danach `tests/kampf3d/pruefen.py`.

## Freischalten

Das Menü schickt die Sterne des Profils als `sterne=` an `kampf.html`. Ohne diese Angabe (Mehrspieler, `frei.html`,
Tests) ist alles frei. Gesperrte Kombos lösen den normalen Schlag oder Tritt aus.
