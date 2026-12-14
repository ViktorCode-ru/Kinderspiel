import asyncio, subprocess, time
from playwright.async_api import async_playwright
import os
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))   # Repository
async def main():
    srv = subprocess.Popen(['python3','-m','http.server','8765'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    async with async_playwright() as p:
        b = await p.chromium.launch(); ctx = await b.new_context(viewport={'width':1280,'height':800}, has_touch=True)
        pg = await ctx.new_page(); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8765/kampf/'); await pg.wait_for_timeout(500)
        await pg.click('#profileRow .card >> nth=0'); await pg.click('#btnVsCpu'); await pg.click('[data-mode=monster]')
        await pg.wait_for_timeout(300); await pg.screenshot(path='/tmp/n0_stages.png')
        await pg.click('.st >> nth=0'); await pg.wait_for_function('__K.G && __K.G.phase==="fight"', timeout=20000)
        await pg.evaluate("(() => { __K.G.ai = () => ({l:0,r:0,u:0,d:0,pP:0,kP:0,xP:0}); })()")
        async def place(dist, edge=False):
            await pg.evaluate(f"(() => {{ const [p,c]=__K.G.f; if ({'true' if edge else 'false'}) {{ c.x=624; p.x=624-{dist}; }} else c.x=p.x+{dist}; c.state='idle'; c.hp=c.maxHp; p.state='idle'; p.buffer=[]; }})()"); await pg.wait_for_timeout(250)
        async def info(): return await pg.evaluate("(() => { const [p,c]=__K.G.f; return {mk:p.moveKey, st:p.state, chp:Math.round(c.hp), cst:c.state, maxhp:c.maxHp} })()")
        # Sturmfaust ▶▶👊
        await place(90)
        await pg.keyboard.press('ArrowRight'); await pg.wait_for_timeout(60); await pg.keyboard.press('ArrowRight'); await pg.wait_for_timeout(60); await pg.keyboard.press('a')
        await pg.wait_for_timeout(130); await pg.screenshot(path='/tmp/n1_sturm.png'); print('STURM', await info())
        await pg.wait_for_timeout(700)
        # Bodenfeger ▼🦶🦶
        await place(34)
        await pg.keyboard.down('ArrowDown'); await pg.wait_for_timeout(60); await pg.keyboard.press('s'); await pg.wait_for_timeout(90); await pg.keyboard.press('s')
        await pg.wait_for_timeout(160); await pg.screenshot(path='/tmp/n2_feger.png'); print('FEGER', await info())
        await pg.keyboard.up('ArrowDown'); await pg.wait_for_timeout(900)
        # Himmelshammer ▲👊👊
        await place(60)
        await pg.keyboard.down('ArrowRight'); await pg.keyboard.down('ArrowUp'); await pg.wait_for_timeout(60); await pg.keyboard.up('ArrowUp'); await pg.keyboard.press('a'); await pg.wait_for_timeout(90); await pg.keyboard.press('a'); await pg.keyboard.up('ArrowRight')
        await pg.wait_for_timeout(200); await pg.screenshot(path='/tmp/n3_hammer.png'); print('HAMMER', await info())
        await pg.wait_for_timeout(900)
        # Block: Gegner blockt stehend gegen Kick (mitte) → geblockt; gegen Bodenfeger stehend → Treffer
        await pg.evaluate("(() => { __K.G.ai = () => { const [p,c]=__K.G.f; return {l:0,r:1,u:0,d:0,pP:0,kP:0,xP:0}; }; })()")  # Gegner hält zurück (nach rechts)
        await place(30, True); hp0 = (await info())['chp']
        await pg.keyboard.press('s'); await pg.wait_for_timeout(500); hp1 = (await info())['chp']
        print('KICK gegen Block: Schaden', hp0-hp1)
        await place(34, True); hp0 = (await info())['chp']
        await pg.keyboard.down('ArrowDown'); await pg.wait_for_timeout(60); await pg.keyboard.press('s'); await pg.wait_for_timeout(90); await pg.keyboard.press('s'); await pg.wait_for_timeout(500); await pg.keyboard.up('ArrowDown')
        hp1 = (await info())['chp']; print('FEGER gegen Stand-Block: Schaden', hp0-hp1)
        print('ERR', errs)
        await b.close()
    srv.terminate()
asyncio.run(main())
