import asyncio, subprocess, time
from playwright.async_api import async_playwright
import os
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))   # Repository
async def main():
    srv = subprocess.Popen(['python3','-m','http.server','8765'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    async with async_playwright() as p:
        b = await p.chromium.launch(); ctx = await b.new_context(viewport={'width':1280,'height':800})
        A = await ctx.new_page(); B = await ctx.new_page(); errs=[]
        for pg,n in ((A,'A'),(B,'B')):
            pg.on('pageerror', lambda e, n=n: errs.append(n+': '+str(e)))
            await pg.goto('http://localhost:8765/kampf/?server=http://127.0.0.1:8787'); await pg.wait_for_timeout(300)
        await A.click('#profileRow .card >> nth=0'); await A.click('#btnVsNet'); await A.click('#btnHost'); await A.wait_for_timeout(200)
        code = await A.evaluate("[...document.querySelectorAll('#codeShow span')].map(s=>s.textContent)")
        await B.click('#profileRow .card >> nth=1'); await B.click('#btnVsNet'); await B.click('#btnJoin')
        syms = await B.evaluate("[...document.querySelectorAll('#symPad button')].map(s=>s.textContent)")
        for s in code: await B.click(f'#symPad button >> nth={syms.index(s)}')
        await A.wait_for_timeout(1500)
        # Funkloch in der Kämpfer-Auswahl, Gast wählt währenddessen
        await B.evaluate("__K.netDrop(7000)")
        await B.click('[data-mode=leicht]'); await B.click('#btnAllein')
        await A.wait_for_timeout(1000)
        await A.click('[data-mode=monster]'); await A.click('#btnAllein')
        await A.wait_for_timeout(9000)
        print('NACH LOCH IM MENÜ: host', await A.evaluate("__K.N.state"), 'guest', await B.evaluate("__K.N.state"), '| Kampf läuft:', await A.evaluate("!!(__K.G && __K.G.net)"), await B.evaluate("!!(__K.G && __K.G.net)"))
        # App-Wechsel simulieren: Gast meldet "away"
        await A.wait_for_timeout(2500)
        await B.evaluate("(() => { Object.defineProperty(document, 'hidden', {value: true, configurable: true}); document.dispatchEvent(new Event('visibilitychange')); })()")
        await A.wait_for_timeout(800)
        tA = await A.evaluate("__K.G.timer"); await A.wait_for_timeout(1500); tB = await A.evaluate("__K.G.timer")
        print('APP WEG: Overlay', await A.evaluate("document.getElementById('netOvText').textContent"), '| pausiert:', tA == tB)
        await A.screenshot(path='/tmp/m10_away.png')
        await B.evaluate("(() => { Object.defineProperty(document, 'hidden', {value: false, configurable: true}); document.dispatchEvent(new Event('visibilitychange')); })()")
        await A.wait_for_timeout(1500)
        print('ZURÜCK: läuft wieder', (await A.evaluate("__K.G.timer")) < tB, '| Overlay versteckt', await A.evaluate("document.getElementById('netOverlay').classList.contains('hidden')"))
        print('ERR', errs[:5])
        await b.close()
    srv.terminate()
asyncio.run(main())
