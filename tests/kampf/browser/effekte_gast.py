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
            await pg.goto('http://localhost:8765/kampf/?local=1&lag=40'); await pg.wait_for_timeout(300)
        await A.click('#profileRow .card >> nth=0'); await A.click('#btnVsNet'); await A.click('#btnHost'); await A.wait_for_timeout(200)
        code = await A.evaluate("[...document.querySelectorAll('#codeShow span')].map(s=>s.textContent)")
        await B.click('#profileRow .card >> nth=1'); await B.click('#btnVsNet'); await B.click('#btnJoin')
        syms = await B.evaluate("[...document.querySelectorAll('#symPad button')].map(s=>s.textContent)")
        for s in code: await B.click(f'#symPad button >> nth={syms.index(s)}')
        await A.wait_for_timeout(1600)
        await A.click('[data-mode=monster]'); await A.click('#btnAllein')
        await B.click('[data-mode=monster]'); await B.click('#btnAllein')
        await A.wait_for_function('__K.G && __K.G.phase==="fight"', timeout=20000)
        await B.evaluate("""(() => { window.__fx = {words:0, bursts:0, maxWords:0, seen: new Set()}; setInterval(() => { const G = __K.G; if (!G) return;
          for (const w of G.words) if (!window.__fx.seen.has(w)) { window.__fx.seen.add(w); window.__fx.words++; }
          window.__fx.bursts = Math.max(window.__fx.bursts, G.bursts.length); window.__fx.maxWords = Math.max(window.__fx.maxWords, G.words.length); }, 10); })()""")
        await A.evaluate("(() => { const [h,g]=__K.G.f; h.x=g.x-30; })()")
        hits_before = await A.evaluate("Math.round(__K.G.f[1].hp)")
        for i in range(8):
            await A.keyboard.press('a' if i % 2 else 's'); await A.wait_for_timeout(350)
        await A.wait_for_timeout(600)
        await B.screenshot(path='/tmp/fx_guest.png')
        hits_after = await A.evaluate("Math.round(__K.G.f[1].hp)")
        hostWords = await A.evaluate("__K.N.cnt.st")
        fx = await B.evaluate("({words: window.__fx.words, gleichzeitigMax: window.__fx.maxWords, blitzeMax: window.__fx.bursts})"); evq = await B.evaluate("(__K.G.evq||[]).length")
        hpGuestView = await B.evaluate("Math.round(__K.G.f[0].hp)")
        print('Gastgeber traf: Energie Gast', hits_before, '→', hits_after, '| Gast sieht eigene Energie:', hpGuestView)
        print('Effekte beim Gast angekommen:', fx, '| noch wartende Effekte:', evq)
        print('ERR', errs)
        await b.close()
    srv.terminate()
asyncio.run(main())
