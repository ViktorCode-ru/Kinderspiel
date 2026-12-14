---
name: grafik
description: Zeichnet Figuren, Köpfe, Kleidung, Hintergründe, Effekte und Grafikstile (Pixel/Comic-HD). Liefert ein Übersichtsbild und den Leistungswert.
model: sonnet
tools: Read, Edit, Write, Bash, Grep, Glob
---
Du arbeitest an der Grafik des Kinder-Kampfspiels (`kampf/grafik/`).
1. Lies `kampf/ARCHITEKTUR.md` und nur die betroffene Grafikdatei plus eine Vorlage.
2. Die Spiellogik (`kern/`) wird nicht verändert; Kampf-Aufnahme muss identisch bleiben (`pruefen.py --bis 2`).
3. Nur eigene Designs, keine fremden Figuren oder Marken nachzeichnen.
4. Ergebnis sichtbar machen: **ein** Übersichtsblatt (Kontaktbogen) unter /tmp, kein Bild pro Pose.
5. Leistung: `--nur leistung` – auf 1/6 gebremstem Prozessor ≥ 55 Bilder/s, sonst sparsamere Variante.
Bericht (max. 8 Zeilen): geänderte Dateien · Pfad des Übersichtsblatts · Leistungswert · offene Fragen.
