#!/usr/bin/env python3
"""Prüfung Pausenhof-Champions 3D (Etappe 1): Menü, Laden je Kampfstil, freie Kämpfe ohne Physik-Fehler, Rundenablauf.
Aufruf: python3 tests/kampf3d/pruefen.py [--schnell]   (startet selbst einen Server auf Port 8813)"""
import asyncio, subprocess, sys, os, time, json
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PORT = 8813; URL = f'http://localhost:{PORT}/kampf3d/'
SCHNELL = '--schnell' in sys.argv
FEHLER = []
def melde(ok, text):
    print(('✅ ' if ok else '❌ ') + text)
    if not ok: FEHLER.append(text)
async def seite(b, pfad, warte='window.__v && window.__spiel'):
    pg = await b.new_page(viewport={'width': 1000, 'height': 620}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    await pg.goto(URL + pfad); await pg.wait_for_function(warte, timeout=180000); return pg, errs
async def main():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
            # 1) Menü bis zum Kampf
            pg, errs = await seite(b, 'frei.html?lang=de', 'window.__menu')   # frühere Startseite (Freikampf), bleibt als Prüfseite
            await pg.fill('#name', 'Testkind'); await pg.click('#bSpielen'); await pg.click('#tiere .tier[data-id="fuchs"]')
            await pg.click('#gegner .tier[data-id="baer"]'); await pg.click('#stufen button[data-s="leicht"]'); await pg.click('#bLos')
            await pg.wait_for_function('window.__v && window.__spiel', timeout=180000)
            melde('tier=fuchs' in pg.url and 'gegner=baer' in pg.url and 'stufe=leicht' in pg.url and not errs, f'Menü → Kampf ({pg.url.split("?")[1]}) {errs[:2]}')
            # 2) Kampfablauf: zwei gewonnene Runden → Endbild, Sterne gespeichert
            await pg.evaluate("window.__runde('A')"); await pg.wait_for_timeout(3600)
            r1 = await pg.evaluate("[window.__spiel.siege.A, window.__spiel.runde, window.__v.B.hp]")
            await pg.evaluate("window.__runde('A')"); await pg.wait_for_timeout(3300)
            ende = await pg.evaluate("[document.getElementById('ende').classList.contains('auf'), window.__ende, JSON.parse(localStorage.getItem('kampf3d-v1')).p['Testkind']]")
            melde(r1 == [1, 2, 100] and ende[0] and ende[1]['gewonnen'] and ende[2].get('fuchs', 0) >= 1, f'Runden und Endbild: {r1} {ende}')
            await pg.close()
            # 3) Jeder Kampfstil lädt (Spieler und Gegner), freie Kämpfe ohne Physik-Fehler
            paare = [('baer', 'ratte'), ('fuchs', 'baer'), ('bock', 'fuchs'), ('rentier', 'bock'), ('ratte', 'fuchs'), ('lama', 'ratte'), ('drache', 'luchs'), ('gargol', 'baer'), ('luchs', 'gargol'), ('nashorn', 'baer'), ('elefant', 'luchs'), ('lama', 'elefant')]
            if SCHNELL: paare = paare[:2]
            for a, g in paare:
                pg, errs = await seite(b, f'kampf.html?tier={a}&gegner={g}&lang=en')
                info = await pg.evaluate("[document.getElementById('nameA').textContent, document.getElementById('nameB').textContent]")
                await pg.evaluate('window.__halt = true')
                sek = 15 if SCHNELL else 30
                r = await pg.evaluate(f'window.__t.freierKampf({sek}, 4)')
                melde(not errs and r['physikAnzahl'] == 0 and r['treffer'] > 5, f'{a} gegen {g} {info}: {r["treffer"]} Treffer, Physik-Fehler {r["physikAnzahl"]} {r["physik"][:2]} {errs[:2]}')
                await pg.close()
            await b.close()
    finally: srv.terminate()
    print('\n' + ('ALLES GRÜN' if not FEHLER else f'{len(FEHLER)} FEHLER'))
    sys.exit(1 if FEHLER else 0)
asyncio.run(main())
