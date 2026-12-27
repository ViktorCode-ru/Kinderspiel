"""Phase 3 und 4: Doppeltipp-Schritt, Trefferpause, Klänge zu den Ereignissen, Stimmen-Seite. Server auf 8813 nötig."""
import asyncio, sys
from collections import Counter
from playwright.async_api import async_playwright
FEHLER = []
def melde(ok, t): print(('✅ ' if ok else '❌ ') + t, flush=True); (None if ok else FEHLER.append(t))
V = 'window.__v'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 800, 'height': 500}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8813/kampf3d/kampf.html?tier=luchs&gegner=baer&lang=de&shell=1&ki=0.6')
        await pg.wait_for_function('window.__v && window.__spiel', timeout=180000)
        await pg.keyboard.press('ArrowDown'); await pg.wait_for_timeout(1500)
        info = await pg.evaluate('window.__tonInfo()')
        melde(info['ctx'] == 'running' and info['dateien'] >= 20, f'Ton bereit nach dem ersten Tastendruck {info}')
        # Doppeltipp: zweimal ▶ = schneller Schritt
        await pg.evaluate(f"window.__halt=true;window.__keinKI=true;{V}.A.x=-2;{V}.B.x=2;window.__log.length=0"); await pg.evaluate(V + '.schritt(30)')
        x0 = await pg.evaluate(V + '.A.x')
        await pg.keyboard.press('ArrowRight'); await pg.evaluate(V + '.schritt(3)'); await pg.keyboard.press('ArrowRight'); await pg.evaluate(V + '.schritt(25)')
        x1 = await pg.evaluate(V + '.A.x'); dash = await pg.evaluate("window.__log.filter(e=>e.art==='dash').length")
        melde(dash == 1 and x1 - x0 > 0.6, f'Zweimal ▶: schneller Schritt ({x0:.2f} → {x1:.2f})')
        await pg.keyboard.press('ArrowLeft'); await pg.evaluate(V + '.schritt(3)'); await pg.keyboard.press('ArrowLeft'); await pg.evaluate(V + '.schritt(4)')
        hop = await pg.evaluate("window.__log.filter(e=>e.art==='hopser').length"); y = await pg.evaluate(V + '.A.y')
        melde(hop == 1 and y > 0.02, f'Zweimal ◀: Rückwärtssprung (Höhe {y:.2f})')
        await pg.evaluate(V + '.schritt(60)')
        # Treffer: Klänge und Stimmen
        await pg.evaluate(f"window.__keinKI=true;window.__tonLog=[];{V}.A.x=-0.4;{V}.B.x=0.4")   # erst treffen (Gegner steht), dann wehrt er sich
        for i in range(40): await pg.keyboard.press('a' if i % 3 else 's'); await pg.evaluate(V + '.schritt(8)')
        await pg.evaluate(f"window.__keinKI=false;{V}.A.x=-0.4;{V}.B.x=0.4")
        await pg.keyboard.down('ArrowLeft')
        for i in range(30): await pg.evaluate(V + '.schritt(6)')
        await pg.keyboard.up('ArrowLeft')
        c = Counter(await pg.evaluate('window.__tonLog'))
        melde(c['t:wusch'] > 0 and (c['t:faust'] + c['t:tritt'] + c['t:wucht']) > 0 and c['s:uff'] > 0, f'Kampf klingt: {dict(c)}')
        # Stimmen-Seite
        await pg.goto('http://localhost:8813/kampf3d/stimmen.html?lang=de'); await pg.wait_for_timeout(800)
        n = await pg.evaluate("document.querySelectorAll('.ruf').length")
        melde(n == 6, f'Stimmen-Seite zeigt {n} Rufe zum Aufnehmen')
        melde(not errs, f'keine Fehler {errs[:2]}')
        await b.close()
    print('ALLES GRÜN' if not FEHLER else f'{len(FEHLER)} FEHLER'); sys.exit(1 if FEHLER else 0)
asyncio.run(main())
