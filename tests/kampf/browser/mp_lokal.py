import asyncio, subprocess, time
from playwright.async_api import async_playwright
import os
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))   # Repository
async def main():
    srv = subprocess.Popen(['python3','-m','http.server','8765'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width':1280,'height':800}, has_touch=True)
        A = await ctx.new_page(); B = await ctx.new_page(); errs=[]
        for pg,n in ((A,'A'),(B,'B')):
            pg.on('pageerror', lambda e, n=n: errs.append(n+': '+str(e)))
            pg.on('console', lambda m, n=n: errs.append(n+': '+m.text) if m.type=='error' else None)
            await pg.goto('http://localhost:8765/kampf/?local=1'); await pg.wait_for_timeout(400)
        # A = Arthur, Gastgeber
        await A.click('#profileRow .card >> nth=0'); await A.click('#btnVsNet'); await A.click('#btnHost'); await A.wait_for_timeout(300)
        await A.screenshot(path='/tmp/m1_host.png')
        code = await A.evaluate("[...document.querySelectorAll('#codeShow span')].map(s=>s.textContent)")
        print('CODE', code)
        # B = Robert, falscher Code zuerst
        await B.click('#profileRow .card >> nth=1'); await B.click('#btnVsNet'); await B.click('#btnJoin')
        syms = await B.evaluate("[...document.querySelectorAll('#symPad button')].map(s=>s.textContent)")
        wrong = [syms[(syms.index(code[0])+1)%10]] + code[1:]
        for s in wrong: await B.click(f'#symPad button >> nth={syms.index(s)}')
        await B.wait_for_timeout(16000)
        print('WRONG:', await B.evaluate("document.getElementById('joinMsg').textContent"))
        for s in code: await B.click(f'#symPad button >> nth={syms.index(s)}')
        await B.wait_for_timeout(300)
        await B.screenshot(path='/tmp/m2_join.png')
        await B.wait_for_timeout(1200)
        # Kämpfer wählen: A Drache normal, B Bär leicht
        await A.click('[data-mode=monster]'); await A.click('#btnAllein'); await A.wait_for_timeout(200)
        await A.screenshot(path='/tmp/m3_wait.png')
        await B.click('[data-mode=leicht]'); await B.click('#btnAllein')
        await A.wait_for_timeout(2500)
        # B läuft nach rechts (auf seinem Bildschirm = zum Gegner) und schlägt
        await B.keyboard.down('ArrowRight'); await B.wait_for_timeout(600); await B.keyboard.up('ArrowRight')
        for k in 'aak': 
            await B.keyboard.press(k if k!='k' else 's'); await B.wait_for_timeout(120)
        await B.wait_for_timeout(150)
        await A.screenshot(path='/tmp/m4_hostview.png'); await B.screenshot(path='/tmp/m5_guestview.png')
        sa = await A.evaluate("(()=>{const G=__K.G; return {ph:G.phase, hp:G.f.map(f=>Math.round(f.hp)), x:G.f.map(f=>Math.round(f.x))}})()")
        sb = await B.evaluate("(()=>{const G=__K.G; return {ph:G.phase, hp:G.f.map(f=>Math.round(f.hp)), x:G.f.map(f=>Math.round(f.x))}})()")
        print('HOST', sa); print('GUEST', sb)
        # Funkloch beim Gast: 6 Sekunden nichts
        t0 = await A.evaluate("__K.G.timer")
        await B.evaluate("__K.netDrop(6000)")
        await A.wait_for_timeout(5000)
        print('WÄHREND FUNKLOCH host:', await A.evaluate("__K.N.state"), 'guest:', await B.evaluate("__K.N.state"), 'Overlay:', await A.evaluate("document.getElementById('netOvText').textContent"))
        await A.screenshot(path='/tmp/m9_reconnect.png')
        t1 = await A.evaluate("__K.G.timer")
        await A.wait_for_timeout(5500)
        t2 = await A.evaluate("__K.G.timer")
        print('NACH FUNKLOCH host:', await A.evaluate("__K.N.state"), 'guest:', await B.evaluate("__K.N.state"), '| Timer lief weiter:', t2 < t1, '| pausiert während Loch:', t0 - t1 < 120)
        print('RTT ms', await B.evaluate("Math.round(__K.N.rtt)"))
        # Gast küsst: Meter voll setzen auf Host
        await A.wait_for_timeout(1200)
        await A.evaluate("(()=>{const G=__K.G; const [h,g]=G.f; g.meter=100; h.x=g.x-26; h.state='idle'; })()")
        await B.wait_for_timeout(100)
        print('BEFORE', await A.evaluate("(()=>{const g=__K.G.f[1]; return {st:g.state, m:g.meter, y:g.y, rin:__K.N.rin}})()"))
        await B.keyboard.press('d')
        for i in range(6):
            await A.wait_for_timeout(40)
            print('  ', await A.evaluate("(()=>{const g=__K.G.f[1]; return {st:g.state, mk:g.moveKey, m:g.meter, t:g.t, rin:{...__K.N.rin}}})()"), await B.evaluate("__K.human.pend.x"))
        await B.wait_for_timeout(700)
        await B.screenshot(path='/tmp/m6_guestkiss.png')
        print('AFTER KISS host wins', await A.evaluate("__K.G.wins"), 'guest wins', await B.evaluate("__K.G.wins"))
        # Match schnell beenden: zweite Runde per Kuss
        await A.wait_for_timeout(3800)
        await A.evaluate("(()=>{const G=__K.G; const [h,g]=G.f; g.meter=100; h.x=g.x-26; h.state='idle'; })()")
        await B.evaluate("window.__st = []; window.__iv2 = setInterval(() => { const G = __K.G; if (G) for (const f of G.f) if (!__st.includes(f.state)) __st.push(f.state); }, 20)")
        await A.evaluate("window.__st = []; window.__iv2 = setInterval(() => { const G = __K.G; if (G) for (const f of G.f) if (!__st.includes(f.state)) __st.push(f.state); }, 20)")
        await B.wait_for_timeout(100); await B.keyboard.press('d')
        await B.wait_for_function("document.getElementById('netEndScore').textContent.length > 0", timeout=15000); await B.wait_for_timeout(600)
        print('ZUSTÄNDE Gastgeber:', await A.evaluate("__st"), '| Gast:', await B.evaluate("__st"))
        await A.screenshot(path='/tmp/m7_hostend.png'); await B.screenshot(path='/tmp/m8_guestend.png')
        print('END A', await A.evaluate("document.getElementById('netEndScore').textContent"), '| B', await B.evaluate("document.getElementById('netEndScore').textContent"))
        # Revanche
        await A.click('#btnNetAgain'); await B.wait_for_timeout(200); await B.click('#btnNetAgain'); await A.wait_for_timeout(800)
        print('REMATCH', await A.evaluate("__K.G && __K.G.phase"), await B.evaluate("__K.G && __K.G.phase"))
        # Gast verlässt
        await B.click('#btnHome'); await A.wait_for_timeout(500)
        print('LEFT', await A.evaluate("document.getElementById('netMsgText').textContent"))
        print('ERR', errs[:10])
        await b.close()
    srv.terminate()
asyncio.run(main())
