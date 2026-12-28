"""Phase 11: Lebendige Kämpfer. Blinzeln (Lider an allen Modellen), Zusatz-Bewegungen nur fürs Bild,
Treffer und Schaden bleiben gleich, keine Fehler, kaum Mehraufwand.
Aufruf: python3 tests/kampf3d/leben.py   (startet selbst einen Server auf Port 8817)"""
import asyncio, os, re, subprocess, sys, time
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PORT = 8817; FEHLER = []
def melde(ok, text): print(('✅ ' if ok else '❌ ') + text, flush=True); (None if ok else FEHLER.append(text))
V = 'window.__v'
async def seite(b, tier, gegner):
    pg = await b.new_page(viewport={'width': 1000, 'height': 600}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto(f'http://localhost:{PORT}/kampf3d/kampf.html?tier={tier}&gegner={gegner}&lang=de&shell=1')
    await pg.wait_for_function('window.__v && window.__spiel', timeout=240000)
    await pg.evaluate(f"window.__halt = true; window.__keinKI = true; {V}.A.x = -0.6; {V}.B.x = 0.6; {V}.schritt(5)")
    return pg, errs
async def main():
    m = open(os.path.join(ROOT, 'kampf3d', 'modell3d.js')).read()
    n_mod = len(re.findall(r"'[a-z]+_hy\.glb': \{", m)); n_aug = len(re.findall(r'\baugen: \{ l: ', m))
    melde(n_mod == n_aug and n_mod >= 10, f'Augen-Masse für alle {n_mod} Modelle ({n_aug})')
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
            pg, errs = await seite(b, 'baer', 'lama')
            l = await pg.evaluate('window.__lider()')
            melde(len(l) == 2 and all(x[1] for x in l), f'Beide Kämpfer haben Augenlider {l}')
            # Blinzeln: in 8 Spiel-Sekunden mindestens einmal zu
            zu = 0
            for i in range(160):
                await pg.evaluate(f'{V}.schritt(3)'); zu += sum(1 for x in await pg.evaluate('window.__lider()') if x[2])
            melde(zu >= 2, f'Blinzeln kommt vor ({zu} Bilder mit Lid)')
            # Nur fürs Bild: nach dem Zeichnen stehen die Knochen wieder wie vorher
            gleich = await pg.evaluate("""(() => { const k = window.__v.A, q = k.B.Spine.quaternion.clone(), y = k.root.position.y; window.__render && 0;
                const r = window.__kopfLeben('A'); return k.B.Spine.quaternion.equals(q) && k.root.position.y === y; })()""")
            melde(gleich, 'Zusatz-Bewegungen werden nach dem Bild wieder entfernt')
            # Treffer gleich: dieselbe Kombo mit und ohne lebendige Bewegung
            erg = []
            for leben in ('true', 'false'):
                await pg.evaluate(f"""{V}.setLeben({leben}); for (const k of [{V}.A, {V}.B]) {{ k.hp = 100; k.trick = null; k.setze('stand'); k.vx = 0; }}
                    {V}.A.x = -0.55; {V}.B.x = 0.55; {V}.A.komboZeit = {{}}; {V}.schritt(30); {V}.A.x = -0.55; {V}.B.x = 0.55; window.__starte('A', 'wuchtwurf')""")
                await pg.evaluate(f'{V}.schritt(150)')
                erg.append(await pg.evaluate(f'[{V}.B.hp, Math.round({V}.B.x * 100), {V}.B.zustand]'))
            melde(erg[0][0] == erg[1][0] and erg[0][1] == erg[1][1], f'Kombo trifft gleich mit und ohne lebendige Bewegung {erg}')
            await pg.evaluate(f'{V}.setLeben(true)')
            # Aufwand: 120 Bilder mit und ohne
            zeiten = []
            for leben in ('false', 'true', 'false', 'true'):
                await pg.evaluate(f'{V}.setLeben({leben})'); zeiten.append(await pg.evaluate(f'(() => {{ const t = performance.now(); {V}.schritt(120); return performance.now() - t; }})()'))
            aus, an = zeiten[0] + zeiten[2], zeiten[1] + zeiten[3]
            melde(an < aus * 1.15 + 50, f'Kaum Mehraufwand ({aus:.0f} ms ohne, {an:.0f} ms mit)')
            # Stand wechseln und Blick zu den Zuschauern kommen vor
            await pg.evaluate(f"{V}.setLeben(true); {V}.A.x = -2; {V}.B.x = 2; window.__lebenSetze('A', {{ gewBei: 0, blickBei: 0 }})")
            vor = await pg.evaluate("window.__leben('A').gewZiel"); await pg.evaluate(f'{V}.schritt(20)')
            nach = await pg.evaluate("window.__leben('A')")
            melde(nach['gewZiel'] == -vor and nach['blickBis'] > 0, 'Stand wechseln und Blick zu den Zuschauern')
            melde(not errs, f'keine Fehler {errs[:2]}'); await pg.close()
            for t, g in [('lama', 'ratte'), ('fuchs', 'gargol')]:
                pg, errs = await seite(b, t, g); await pg.evaluate(f'{V}.schritt(200)'); l = await pg.evaluate('window.__lider()')
                melde(all(x[1] for x in l) and not errs, f'{t} gegen {g}: Lider da, keine Fehler {errs[:2]}'); await pg.close()
            await b.close()
    finally: srv.terminate()
    print('ALLES GRÜN' if not FEHLER else f'{len(FEHLER)} FEHLER'); sys.exit(1 if FEHLER else 0)
asyncio.run(main())
