"""Küsse wie im 2D-Spiel (Leiste, Schmatzer, daneben, Flugkuss, Falle, Kussregen, Herz-Schild) und Touch-Steuerung. Server auf 8813 nötig."""
import asyncio, sys
FEHLER = []
def melde(ok, t): print(('✅ ' if ok else '❌ ') + t); (None if ok else FEHLER.append(t))
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']); pg=await b.new_page(viewport={'width':1000,'height':620}, has_touch=True)
        errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        async def neu(ax=-0.8, bx=0.8):
            await pg.goto('http://localhost:8813/kampf3d/kampf.html?tier=fuchs&gegner=baer&lang=de'); await pg.wait_for_function('window.__v && window.__spiel', timeout=180000)
            await pg.evaluate(f'window.__halt=true;window.__keinKI=true;window.__v.A.x={ax};window.__v.B.x={bx};window.__v.B.vx=0'); await pg.evaluate('window.__v.schritt(30)')
        V='window.__v'
        # 1) Schmatzer ohne Leiste: nichts
        await neu(-0.45, 0.45)
        await pg.keyboard.press('d'); await pg.evaluate(V+'.schritt(5)'); melde(not await pg.evaluate(V+'.A.trick'), 'ohne Leiste kein Kuss')
        # 2) Schmatzer mit voller Leiste: Runde gewonnen
        await pg.evaluate(V+'.A.meter=100'); await pg.keyboard.press('d'); await pg.evaluate(V+'.schritt(150)')
        melde(await pg.evaluate('window.__spiel.siege.A') == 1 and await pg.evaluate(V+'.A.meter') == 0, 'Schmatzer mit voller Leiste gewinnt die Runde')
        await pg.evaluate('window.__bild()'); await pg.screenshot(path='/tmp/hy/k1.png')
        # 3) Schmatzer daneben (weit weg): Leiste 50
        await neu(-2.5, 2.5); await pg.evaluate(V+'.A.meter=100'); await pg.keyboard.press('d'); await pg.evaluate(V+'.schritt(200)')
        melde(await pg.evaluate(V+'.A.meter') == 50 and await pg.evaluate('window.__spiel.siege.A') == 0, 'Schmatzer daneben: halbe Leiste zurück')
        # 4) Flugkuss: ▶ antippen + 💋, halbe Leiste
        await neu(-1.6, 1.2); await pg.evaluate(V+'.A.meter=60')
        await pg.keyboard.down('ArrowRight'); await pg.evaluate(V+'.schritt(2)'); await pg.keyboard.press('d'); await pg.keyboard.up('ArrowRight')
        hp0 = await pg.evaluate(V+'.B.hp'); await pg.evaluate(V+'.schritt(150)')
        d1 = hp0 - await pg.evaluate(V+'.B.hp'); melde(0 < d1 <= 33 and await pg.evaluate(V+'.B.abdruck') == 'kiss', f'Flugkuss trifft (Schaden {d1:.0f}, höchstens 33), verliebt, Abdruck')
        await neu(-2.6, 2.6); await pg.evaluate(V+'.A.meter=60')
        await pg.keyboard.down('ArrowRight'); await pg.evaluate(V+'.schritt(2)'); await pg.keyboard.press('d'); await pg.keyboard.up('ArrowRight')
        hp0 = await pg.evaluate(V+'.B.hp'); await pg.evaluate(V+'.schritt(200)'); d2 = hp0 - await pg.evaluate(V+'.B.hp')
        melde(0 < d2 < d1, f'Flugkuss aus grösserer Entfernung schwächer ({d2:.0f} < {d1:.0f})')
        await pg.evaluate('window.__bild()'); await pg.screenshot(path='/tmp/hy/k2.png')
        # 4b) Nah dran mit voller Leiste: ▶ + 💋 ist der Schmatzer (gewinnt), mit halber Leiste weiter der Flugkuss
        for meter, soll in ((100, 'kuss'), (60, 'flugkuss')):
            await neu(-0.45, 0.45); await pg.evaluate(V+f'.A.meter={meter}')
            await pg.keyboard.down('ArrowRight'); await pg.evaluate(V+'.schritt(2)'); await pg.keyboard.press('d'); await pg.keyboard.up('ArrowRight'); await pg.evaluate(V+'.schritt(2)')
            zug = await pg.evaluate(V+'.A.trick && '+V+'.A.trick.tr.id'); await pg.evaluate(V+'.schritt(150)'); s = await pg.evaluate('window.__spiel.siege.A')
            melde(zug == soll and s == (1 if meter == 100 else 0), f'nah, ▶ + 💋, Leiste {meter}: {zug}, Runden gewonnen {s}')
        # 5) Falle: ▼ + 💋
        await neu(-1.6, 1.4); await pg.evaluate(V+'.A.meter=50')
        await pg.keyboard.down('ArrowDown'); await pg.evaluate(V+'.schritt(2)'); await pg.keyboard.press('d'); await pg.evaluate(V+'.schritt(80)'); await pg.keyboard.up('ArrowDown')
        f = await pg.evaluate("JSON.stringify(window.__v.geschosseTest ? 0 : 0)")
        await pg.evaluate(V+'.B.x=-0.6'); await pg.evaluate(V+'.schritt(4)'); hp0 = await pg.evaluate(V+'.B.hp')
        await pg.evaluate(V+'.B.x=-0.85'); await pg.evaluate(V+'.schritt(20)')
        d3 = hp0 - await pg.evaluate(V+'.B.hp'); melde(abs(d3 - 25) < 0.5, f'Lippenstift-Falle lässt ausrutschen, 1/4 Schaden ({d3:.0f})')
        # Schaden: Grundangriffe schwach, langsame Kombos stärker
        await neu(-0.4, 0.4); await pg.evaluate(V+'.A.x=-0.25;'+V+'.B.x=0.25;'+V+'.B.hp=100'); await pg.evaluate(V+'.schritt(20)'); hp0 = 100; await pg.keyboard.press('a'); await pg.evaluate(V+'.schritt(60)'); d4 = hp0 - await pg.evaluate(V+'.B.hp')
        melde(0 < d4 <= 7, f'Grundschlag macht wenig Schaden ({d4:.1f})' + ('' if d4 else str(await pg.evaluate('JSON.stringify(window.__log.slice(-4))'))))
        sf = await pg.evaluate("['jab','rakete','sturm','bombe','salto','rad'].map(i => window.__sf(i))")
        melde(sf[0] < sf[1] < sf[2] < sf[3] < sf[4] and sf[5] > sf[2], f'langsame Kombos machen mehr Schaden {[round(x,2) for x in sf]}')
        # Schmatzer lässt sich nicht unterbrechen
        await neu(-0.45, 0.45); await pg.evaluate(V+'.A.meter=100'); await pg.keyboard.press('d'); await pg.evaluate(V+'.schritt(12)')
        await pg.evaluate("window.__keinKI=false"); await pg.evaluate(V+'.schritt(150)')
        melde(await pg.evaluate('window.__spiel.siege.A') == 1, 'Schmatzer trifft trotz Gegenangriff')
        # 6) Kussregen: springen + 💋
        await neu(-1.2, 0.6); await pg.evaluate(V+'.A.meter=50')
        await pg.keyboard.press('ArrowUp'); await pg.evaluate(V+'.schritt(22)'); await pg.keyboard.press('d'); await pg.evaluate(V+'.schritt(3)')
        melde(await pg.evaluate(V+'.A.trick && '+V+'.A.trick.tr.id') == 'kussregen', 'Kussregen in der Luft')
        await pg.evaluate(V+'.schritt(20)'); await pg.evaluate('window.__bild()'); await pg.screenshot(path='/tmp/hy/k3.png')
        # 7) Herz-Schild: ◀ antippen + 💋
        await neu(-1.0, 1.0); await pg.evaluate(V+'.A.meter=50')
        await pg.keyboard.down('ArrowLeft'); await pg.evaluate(V+'.schritt(2)'); await pg.keyboard.press('d'); await pg.keyboard.up('ArrowLeft'); await pg.evaluate(V+'.schritt(3)')
        melde(await pg.evaluate(V+'.A.schild') > 0, 'Herz-Schild mit ◀ + 💋')
        # Touch: Steuerkreuz und Knöpfe sichtbar
        vis = await pg.evaluate("[getComputedStyle(document.getElementById('pad')).display, getComputedStyle(document.getElementById('btns')).display, document.body.classList.contains('touch')]")
        melde(vis == ['block', 'block', True], f'Touch-Steuerung wie im 2D-Spiel {vis}')
        await pg.evaluate(V+'.A.meter=100'); await pg.evaluate(V+'.schritt(2)')
        await pg.screenshot(path='/tmp/hy/k4.png')
        melde(not errs, f'keine Fehler {errs[:2]}'); await b.close()
asyncio.run(main())
print('ALLES GRÜN' if not FEHLER else f'{len(FEHLER)} FEHLER'); sys.exit(1 if FEHLER else 0)
