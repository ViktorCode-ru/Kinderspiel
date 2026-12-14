import asyncio, subprocess, time
from playwright.async_api import async_playwright
import os
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))   # Repository
async def win_round_for(pg, who):   # who: 0 = Spieler/Gastgeber, 1 = Gegner/Gast
    await pg.evaluate(f"(() => {{ const G=__K.G; const w=G.f[{who}], l=G.f[{1-who}]; l.hp = 1; w.x = l.x + (w.x<l.x? -28 : 28); w.state='idle'; l.state='idle'; }})()")
async def main():
    srv = subprocess.Popen(['python3','-m','http.server','8765'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        # --- Einzelspieler: Spruch nur wenn der Computer gewinnt ---
        ctx = await b.new_context(viewport={'width':1280,'height':800}, locale='de-CH'); pg = await ctx.new_page()
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8765/kampf/'); await pg.wait_for_timeout(400)
        await pg.click('#profileRow .card >> nth=0'); await pg.click('#btnVsCpu'); await pg.click('[data-mode=leicht]'); await pg.click('.st >> nth=0')
        seen = []
        for r in range(6):
            await pg.wait_for_function('__K.G && __K.G.phase==="fight"', timeout=20000)
            cpu_wins = r % 3 != 2
            await pg.evaluate("(() => { const G=__K.G; G.ai = () => ({l:0,r:0,u:0,d:0,pP:0,kP:0,xP:0}); })()")
            await pg.evaluate(f"(() => {{ const G=__K.G, w=G.f[{1 if cpu_wins else 0}], l=G.f[{0 if cpu_wins else 1}]; l.hp=0.5; }})()")
            if cpu_wins: await pg.evaluate("(() => { const G=__K.G; G.f[1].x = G.f[0].x + 28; G.f[1].state='idle'; })(); __K.forceMove(__K.G.f[1], 'punch')")
            else: await pg.evaluate("(() => { const G=__K.G; G.f[1].x = G.f[0].x + 28; })(); __K.forceMove(__K.G.f[0], 'punch')")
            await pg.wait_for_timeout(1500)
            t = await pg.evaluate("__K.G && __K.G.taunt ? __K.T(__K.G.taunt.key) : null")
            if r == 0: await pg.screenshot(path='/tmp/t1_taunt.png')
            seen.append((('Computer' if cpu_wins else 'Spieler') + ' gewinnt', t))
            await pg.wait_for_function("!__K.G || __K.G.phase !== 'end'", timeout=12000); await pg.wait_for_timeout(300)
            if not await pg.evaluate("!!(__K.G && __K.G.phase!=='over')"):
                if await pg.evaluate("!document.getElementById('scrLose').classList.contains('hidden')"):
                    print('Verloren-Bildschirm:', await pg.evaluate("document.getElementById('loseInfo').textContent"))
                await pg.evaluate("document.querySelector('#scrLose:not(.hidden) #btnRetry2, #scrWin:not(.hidden) #btnRetry')?.click()")
                await pg.wait_for_timeout(300)
        for s in seen: print('  ', s)
        await ctx.close()
        # --- Mehrspieler mit verschiedenen Sprachen ---
        ca = await b.new_context(viewport={'width':1280,'height':800}, locale='de-CH'); cb = await b.new_context(viewport={'width':1280,'height':800}, locale='en-US')
        A = await ca.new_page(); B = await cb.new_page()
        for pg_, n in ((A,'A'),(B,'B')): pg_.on('pageerror', lambda e, n=n: errs.append(n+': '+str(e)))
        # zwei Kontexte → gemeinsamer Kanal braucht den Server: lokal per BroadcastChannel geht nur im selben Kontext.
        await ca.close(); await cb.close()
        ctx = await b.new_context(viewport={'width':1280,'height':800}, locale='de-CH')
        A = await ctx.new_page(); B = await ctx.new_page()
        for pg_, n in ((A,'A'),(B,'B')): pg_.on('pageerror', lambda e, n=n: errs.append(n+': '+str(e)))
        await A.goto('http://localhost:8765/kampf/?local=1'); await B.goto('http://localhost:8765/kampf/?local=1&lang=en'); await A.wait_for_timeout(400)
        print('Sprachen: Gastgeber', await A.evaluate("__K.LANG"), '| Gast', await B.evaluate("__K.LANG"))
        await A.click('#profileRow .card >> nth=0'); await A.click('#btnVsNet'); await A.click('#btnHost'); await A.wait_for_timeout(200)
        code = await A.evaluate("[...document.querySelectorAll('#codeShow span')].map(s=>s.textContent)")
        await B.click('#profileRow .card >> nth=1'); await B.click('#btnVsNet'); await B.click('#btnJoin')
        syms = await B.evaluate("[...document.querySelectorAll('#symPad button')].map(s=>s.textContent)")
        for s in code: await B.click(f'#symPad button >> nth={syms.index(s)}')
        await A.wait_for_timeout(1500)
        print('Gast sieht:', await B.evaluate("document.getElementById('joinMsg').textContent"), '| Gastgeber sieht:', await A.evaluate("document.getElementById('hostMsg').textContent"))
        await A.click('[data-mode=monster]'); await A.click('#btnAllein'); await B.click('[data-mode=leicht]'); await B.click('#btnAllein')
        await A.wait_for_timeout(600)
        print('Banner Gastgeber:', await A.evaluate("document.getElementById('banner').textContent"), '| Banner Gast:', await B.evaluate("document.getElementById('banner').textContent"))
        print('HUD Gast:', await B.evaluate("[document.getElementById('name0').textContent, document.getElementById('name1').textContent]"))
        await A.wait_for_function('__K.G && __K.G.phase==="fight"', timeout=20000)
        keys = []
        for r in range(2):
            await A.wait_for_function('__K.G && __K.G.phase==="fight"', timeout=20000)
            await A.evaluate("(() => { const G=__K.G; G.f[0].hp=0.5; G.f[1].x=G.f[0].x+28; G.f[1].state='idle'; })(); __K.forceMove(__K.G.f[1], 'punch')")
            await A.wait_for_timeout(1800)
            ka = await A.evaluate("__K.G && __K.G.taunt && __K.G.taunt.key"); kb = await B.evaluate("__K.G && __K.G.taunt && __K.G.taunt.key")
            wa = await A.evaluate("__K.G.taunt.w"); wb = await B.evaluate("__K.G.taunt.w")
            ta = await A.evaluate("__K.T(__K.G.taunt.key)"); tb = await B.evaluate("__K.T(__K.G.taunt.key)")
            keys.append(ka)
            print(f'  Runde {r+1}: Gastgeber zeigt [{ta}] über Figur {wa} | Gast zeigt [{tb}] über Figur {wb} | gleicher Spruch: {ka==kb}')
            if r == 0: await B.screenshot(path='/tmp/t2_taunt_guest_en.png')
            await A.wait_for_timeout(2500)
        print('Looooser im Mehrspieler:', 'tg2' in keys)
        print('ERR', errs[:5])
        await b.close()
    srv.terminate()
asyncio.run(main())
