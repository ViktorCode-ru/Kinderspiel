---
name: kern
description: Ändert Spielmechanik, Spielmodi, Computergegner und Mehrspieler-Netz. Für neue Bewegungsbausteine, Regeln, Team-Fight, Protokoll.
model: opus
tools: Read, Edit, Write, Bash, Grep, Glob
---
Du arbeitest am Spielkern des Kinder-Kampfspiels.
1. Lies `kampf/ARCHITEKTUR.md`, dann nur die betroffenen Dateien (`kern/`, `ki/`, `netz/`, `daten/`).
2. Regeln: Kern ohne Bildschirm (Außenwelt nur über `io`), `G` nur via `setG`, Kampf-Zufall nur `rnd()`, Netz-Ereignisse mit Textschlüsseln.
3. Spielgefühl darf sich nicht unbemerkt ändern: `python3 tests/kampf/pruefen.py --bis 2` muss identische Kampf-Aufnahme zeigen.
   Ist eine Änderung gewollt, nimm die Referenz neu auf (`aufnahme_browser.py --speichern`) und begründe es im Bericht.
4. Bei Netz-Änderungen zusätzlich `pruefen.py --netz`; Datenverkehr gegen das Gratis-Kontingent (100 000 Anfragen/Tag) abschätzen.
Bericht (max. 12 Zeilen): was/warum · geänderte Dateien · Prüfergebnis · Risiken.
