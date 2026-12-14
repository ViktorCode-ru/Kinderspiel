# Kinderspiel – Projektregeln für Claude

Spiele für Arthur (5) und Robert (8), Android-Tablet + Windows, statisch über GitHub Pages (`main` = veröffentlicht).
Ordner: `kampf/` (Hauptspiel), `geldsuche/`, `ballon/`, `server/` (Cloudflare-Relay für Mehrspieler), `tests/`.

**Zuerst lesen statt suchen:** `kampf/ARCHITEKTUR.md` (welche Datei wofür, Regeln) und `kampf/REZEPTE.md` (Schritt für Schritt).
Nur die Dateien öffnen, die das Rezept nennt.

## Arbeitsweise (Tokens sparen)
- Prüfen in Stufen, schnellste zuerst: `python3 tests/kampf/pruefen.py --bis 2` (2 s) → `--nur <test>` → komplett.
- Ausgaben knapp halten; keine ganzen Dateien in Berichte kopieren; Bilder nur als ein Übersichtsblatt.
- Spielgefühl und Spielfluss dürfen sich nicht unbemerkt ändern: die Kampf-Aufnahme (`tests/kampf/referenz`) muss identisch bleiben,
  außer bei bewussten Spieländerungen (dann neu aufnehmen und begründen).
- Texte immer in allen 5 Sprachen (de, en, fr, it, ru). Kindgerecht, keine Gewalt-Details.
- Copyright: keine fremden Figuren/Marken nachzeichnen; nur eigene Designs.
- Veröffentlichen (push auf `main`) nur nach grüner Prüfung und nach OK des Nutzers.

## Agenten (`.claude/agents/`)
`inhalt` (Texte, Tricks, Tiere, Kleidung nach Rezept) · `kern` (Spielmechanik, Modi, Netz) · `grafik` (Zeichnen, Stil, Effekte) ·
`tester` (führt Prüfungen aus, meldet knapp) · `pruefer` (Review mit frischem Blick bei größeren Änderungen).
Kleine Änderungen lieber direkt in einer Sitzung erledigen – jeder Agent muss sich erst einlesen.
