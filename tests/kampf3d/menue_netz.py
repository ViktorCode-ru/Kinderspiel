"""3D-Spiel mit den Menüs des 2D-Spiels: 20 Level (Ergebnis zurück ins Menü) und Zu zweit (zwei Fenster, ?local=1).
Aufruf: python3 tests/kampf3d/menue_netz.py   (startet selbst einen Server auf Port 8814)"""
import asyncio, os, subprocess, sys, time
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PORT = 8814; URL = f'http://localhost:{PORT}/kampf3d/index.html'
FEHLER = []
def melde(ok, text): print(('✅ ' if ok else '❌ ') + text); (None if ok else FEHLER.append(text))
RAHMEN_LAEUFT = "(()=>{const f=document.getElementById('kampf3d'); return !!(f && f.contentWindow.__spiel)})()"
W = "document.getElementById('kampf3d').contentWindow"

async def warte(pg, bed, sek=120):
    for _ in range(sek):
        if await pg.evaluate(bed): return True
        await pg.wait_for_timeout(1000)
    return False

async def einzel(b):
    pg = await b.new_page(viewport={'width': 1000, 'height': 620}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto(URL + '?lang=de'); await pg.wait_for_timeout(1500)
    await pg.click('#profileRow .prof')
    knoepfe = await pg.evaluate("[...document.querySelectorAll('#scrPlay .card')].filter(b=>b.offsetParent).length")
    melde(knoepfe == 3, f'Hauptmenü: 20 Level, Kampagne, Zu zweit ({knoepfe} Knöpfe)')
    await pg.click('#btnVsCpu'); await pg.click('#scrMode [data-mode="mittel"]')
    await pg.click('#scrStages .btnTricks'); await pg.wait_for_timeout(300)
    liste = await pg.evaluate("document.getElementById('comboInfo').innerText")
    melde('🔒' in liste and 'Popo-Bombe' in liste and 'Purzelbaum' not in liste, 'Trick-Liste zeigt die 3D-Kombos mit Schloss: ' + ' | '.join(liste.split(chr(10))[1:4]))
    await pg.click('#trickPanel .trickZu'); await pg.click('#stageGrid button')
    ok = await warte(pg, RAHMEN_LAEUFT)
    src = await pg.evaluate("document.getElementById('kampf3d').src")
    melde(ok and 'shell=1' in src and 'gegner=' in src and 'sterne=' in src, '20 Level → 3D-Kampf im Rahmen, Sterne für die Kombos mitgegeben')
    await pg.wait_for_timeout(2000)
    await pg.evaluate(W + ".__runde('A')"); await pg.wait_for_timeout(3600)
    await pg.evaluate(W + ".__runde('A')"); await pg.wait_for_timeout(3600)
    gew = await pg.evaluate("!document.getElementById('scrWin').classList.contains('hidden') && !document.getElementById('kampf3d')")
    sterne = await pg.evaluate("(()=>{const s=JSON.parse(localStorage.getItem('kampf-v3')); return JSON.stringify(s.p)})()")
    melde(gew and '"1":' in sterne, f'Sieg → Gewonnen-Bildschirm, Sterne gespeichert {sterne[:80]}')
    melde(not errs, f'keine Fehler {errs[:2]}')
    await pg.close()

async def zuzweit(b):
    ctx = await b.new_context(viewport={'width': 900, 'height': 560}); A = await ctx.new_page(); B = await ctx.new_page(); errs = []
    for nm, pg in (('A', A), ('B', B)):
        pg.on('pageerror', lambda e, nm=nm: errs.append(nm + ':' + str(e)))
        await pg.goto(URL + '?local=1&lang=de'); await pg.wait_for_timeout(800)
    await A.click('#profileRow .card >> nth=0'); await A.click('#btnVsNet'); await A.click('#btnHost'); await A.wait_for_timeout(300)
    code = await A.evaluate("[...document.querySelectorAll('#codeShow span')].map(s=>s.textContent)")
    await B.click('#profileRow .card >> nth=1'); await B.click('#btnVsNet'); await B.click('#btnJoin')
    syms = await B.evaluate("[...document.querySelectorAll('#symPad button')].map(s=>s.textContent)")
    for s in code: await B.click(f'#symPad button >> nth={syms.index(s)}')
    await B.wait_for_timeout(1500)
    await A.click('[data-mode=mittel]'); await B.click('[data-mode=leicht]')
    ok = await warte(A, RAHMEN_LAEUFT) and await warte(B, RAHMEN_LAEUFT)
    srcA, srcB = await A.evaluate("document.getElementById('kampf3d').src"), await B.evaluate("document.getElementById('kampf3d').src")
    melde(ok and 'netz=host' in srcA and 'netz=gast' in srcB, 'Zu zweit: beide Rahmen laufen (Gastgeber rechnet, Gast zeigt)')
    await A.wait_for_timeout(3000)
    x0 = await A.evaluate(W + ".__v.B.x")
    await B.evaluate(W + ".focus()")
    await B.keyboard.down('ArrowRight'); await B.wait_for_timeout(1500); await B.keyboard.up('ArrowRight')   # Gast sieht sich links: rechts = zum Gegner
    x1 = await A.evaluate(W + ".__v.B.x")
    melde(x1 < x0 - 0.1, f'Tasten des Gasts bewegen seine Figur beim Gastgeber ({x0:.2f} → {x1:.2f})')
    gx = await B.evaluate("[" + W + ".__v.A.x, " + W + ".__v.B.x]")
    melde(gx[1] < gx[0], f'Gast sieht gespiegelt: eigene Figur links ({gx})')
    for _ in range(30):   # Arena (Phase 8): der Gast baut dieselbe Arena wie der Gastgeber
        ah, ag = await A.evaluate(W + '.__arenaInfo()'), await B.evaluate(W + '.__arenaInfo()')
        if ah['id'] == ag['id'] and ah['schule'] == ag['schule']: break
        await B.wait_for_timeout(500)
    melde(ah['id'] == ag['id'] and ah['schule'] == ag['schule'], f"Gast hat dieselbe Arena wie der Gastgeber ({ah['id']} / {ag['id']}, {ah['schule']})")
    await B.wait_for_timeout(800)   # Phase 9: der Gast drückt nichts → seine Figur verteidigt sich beim Gastgeber von selbst; eine Taste beendet das
    ruhig = await A.evaluate(W + ".__istBlock('B')")
    await B.keyboard.down('ArrowLeft'); await B.wait_for_timeout(150); gedrueckt = await A.evaluate(W + ".__istBlock('B')") ; await B.keyboard.up('ArrowLeft')
    await B.keyboard.press('a'); await B.wait_for_timeout(120); nachTaste = await A.evaluate(W + ".__istBlock('B')")
    melde(ruhig and not nachTaste, f'Zu zweit: Gast-Figur wehrt von selbst ab, 👊 des Gasts beendet die Abwehr (ruhig {ruhig}, ◀ {gedrueckt}, nach 👊 {nachTaste})')
    gesehen = False   # Kombo-Effekte (Phase 5) kommen beim Gast an: Leuchtrand am Gastgeber-Kämpfer
    for z in ['heben', 'kranich', 'axtkick', 'flitzhagel', 'sturzflug', 'erdbeben', 'faechertritt', 'doppeltritt', 'luftwirbel', 'kitzeln']:
        await A.evaluate(W + f".__v.A.komboZeit = {{}}; {W}.__starte('A', '{z}')")
        for _ in range(12):
            await B.wait_for_timeout(100)
            if any(await B.evaluate(W + ".__aura()")): gesehen = True; break
        if gesehen: break
    melde(gesehen, f'Kombo-Effekt des Gastgebers auch beim Gast sichtbar ({z})')
    await A.evaluate(W + ".__runde('A')"); await A.wait_for_timeout(3600)
    await A.evaluate(W + ".__runde('A')"); await A.wait_for_timeout(4500)
    tA = await A.evaluate("document.getElementById('netEndTitle').textContent"); tB = await B.evaluate("document.getElementById('netEndTitle').textContent")
    melde(tA and tB and tA != tB, f'Ende auf beiden Geräten ({tA} | {tB})')
    await A.click('#btnNetAgain'); await B.click('#btnNetAgain')
    ok = await warte(A, RAHMEN_LAEUFT, 90) and await warte(B, RAHMEN_LAEUFT, 90)
    melde(ok, 'Revanche startet auf beiden Geräten')
    melde(not errs, f'keine Fehler {errs[:2]}')
    await ctx.close()

async def main():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
            await einzel(b); await zuzweit(b); await b.close()
    finally: srv.terminate()
    print('ALLES GRÜN' if not FEHLER else f'{len(FEHLER)} FEHLER'); sys.exit(1 if FEHLER else 0)
asyncio.run(main())
