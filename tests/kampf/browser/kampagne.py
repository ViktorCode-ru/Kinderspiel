import asyncio, subprocess, time
from playwright.async_api import async_playwright
import os
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))   # Repository
NOAI = "(() => { __K.G.ai = () => ({l:0,r:0,u:0,d:0,pP:0,kP:0,xP:0}); })()"
async def main():
    srv = subprocess.Popen(['python3','-m','http.server','8765'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    async with async_playwright() as p:
        b = await p.chromium.launch(); ctx = await b.new_context(viewport={'width':1280,'height':800}, has_touch=True)
        pg = await ctx.new_page(); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        await pg.goto('http://localhost:8765/kampf/'); await pg.wait_for_timeout(500)
        await pg.fill('#schoolName', 'Primarschule Sonnenhalde'); await pg.wait_for_timeout(200)
        await pg.screenshot(path='/tmp/c0_profile.png')
        await pg.click('#profileRow .card >> nth=0'); await pg.click('#btnCamp'); await pg.wait_for_timeout(200)
        await pg.screenshot(path='/tmp/c1_fighters.png')
        await pg.click('[data-mode=mittel]'); await pg.wait_for_timeout(300)
        await pg.screenshot(path='/tmp/c2_camp.png')
        # Alle Kämpfe bis vor den ersten Lehrer schnell "gewinnen"
        async def win_fight(node, shot=None):
            await pg.evaluate(f"__K.startCamp({node})")
            await pg.wait_for_function('__K.G && __K.G.phase==="fight"', timeout=20000)
            await pg.evaluate(NOAI)
            for r in range(2):
                await pg.wait_for_function('__K.G && __K.G.phase==="fight"', timeout=20000)
                await pg.evaluate("(() => { const [p,c]=__K.G.f; p.meter=100; c.x=p.x+20*c.sc+8; c.state='idle'; p.state='idle'; })()")
                await pg.keyboard.press('d'); await pg.wait_for_timeout(450)
                if shot and r == 0: await pg.screenshot(path=shot)
                await pg.wait_for_function("!__K.G || __K.G.phase === 'over' || (__K.G.phase === 'intro' && __K.G.round === 2)", timeout=12000)
            await pg.wait_for_timeout(400)
        for n in range(4): await win_fight(n)
        print('NACH 4 KÄMPFEN done =', await pg.evaluate("JSON.parse(localStorage.getItem('kampf-v3')).camp.Arthur.mittel.done"))
        await win_fight(4, '/tmp/c3_apple.png')
        print('GIFT vs Lehrer:', await pg.evaluate("document.getElementById('bKiss').textContent"))
        print('WIN INFO:', await pg.evaluate("document.getElementById('winInfo').textContent"))
        print('UNLOCK:', await pg.evaluate("JSON.stringify(JSON.parse(localStorage.getItem('kampf-v3')).unlock)"))
        # Friedrich: Judo-Wurf testen
        await pg.evaluate("__K.startCamp(20)"); await pg.wait_for_timeout(1200)
        await pg.screenshot(path='/tmp/c4_friedrich_intro.png')
        await pg.wait_for_function('__K.G && __K.G.phase==="fight"', timeout=20000)
        await pg.evaluate(NOAI)
        async def throw_test(escape):
            await pg.evaluate("(() => { const [p,c]=__K.G.f; c.x=p.x+34; p.state='idle'; c.state='idle'; p.hp=p.maxHp; })()"); await pg.wait_for_timeout(100)
            hp0 = await pg.evaluate("__K.G.f[0].hp")
            await pg.evaluate("__K.forceMove(__K.G.f[1], 'wurf')")
            await pg.wait_for_timeout(80)
            await pg.screenshot(path='/tmp/c5_grab.png' if not escape else '/tmp/c5b_grab.png')
            if escape: await pg.keyboard.press('a')
            await pg.wait_for_timeout(600)
            hp1 = await pg.evaluate("__K.G.f[0].hp")
            if not escape: await pg.screenshot(path='/tmp/c6_ippon.png')
            return hp0 - hp1
        print('WURF ohne Befreien: Schaden', await throw_test(False))
        await pg.wait_for_timeout(1500)
        print('WURF mit 👊: Schaden', await throw_test(True))
        print('ERR', errs[:6])
        await b.close()
    srv.terminate()
asyncio.run(main())
