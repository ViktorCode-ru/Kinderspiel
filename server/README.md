# Pausenhof-Server

Kleiner Weiterleitungs-Server für den Mehrspieler-Modus von „Pausenhof-Champions“.
Läuft als Cloudflare Worker mit Durable Objects (kostenloser Workers-Plan reicht).

- Projektname in Cloudflare: **pausenhof-server** (muss zu `wrangler.jsonc` passen)
- Stammverzeichnis (Root directory): **server**
- Deploy-Befehl: `npx wrangler deploy`

Test im Browser: Die Adresse des Workers öffnen → „Pausenhof-Server läuft ✅“.
