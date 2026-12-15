import asyncio, subprocess, time, statistics as st
from playwright.async_api import async_playwright
import os
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))   # Repository
SETUPS = [('ALT (vorherige Version)', 8766, ''), ('NEU Pixel', 8765, ''), ('NEU Comic-HD (automatisch)', 8765, '&gfx=comic'), ('NEU Comic-HD, Kleider Stufe 3', 8765, '&gfx=comic&risse')]
async def measure(b, port, q, throttle):
    ctx = await b.new_context(viewport={'width':1280,'height':800}); pg = await ctx.new_page()
    await pg.goto(f'http://localhost:{port}/kampf/?perf{q}'); await pg.wait_for_timeout(500)
    await pg.evaluate("window.speechSynthesis && (speechSynthesis.speak = () => {})")
    await pg.click('#profileRow .card >> nth=0'); await pg.click('#btnVsCpu')
    if await pg.is_visible('#fighterRow'): await pg.click('#fighterRow .card >> nth=0')
    await pg.click('[data-mode=monster]'); await pg.click('.st >> nth=0')
    await pg.wait_for_function('window.__K && __K.G && __K.G.phase==="fight"', timeout=20000)
    if 'risse' in q: await pg.evaluate('__K.G.f.forEach(f => f.schaden = 300)')   # schlimmster Fall: beide ganz zerrissen
    # Zuschauer jubeln lassen + große Figuren: Gegner auf Friedrich setzen (falls vorhanden)
    cdp = await ctx.new_cdp_session(pg); await cdp.send('Emulation.setCPUThrottlingRate', {'rate': throttle})
    await pg.evaluate("window.__fw = []; window.__fd = [];")
    t0 = time.time()
    while time.time() - t0 < 12:   # Spieler drückt dauernd Knöpfe → viele Effekte, Zuschauer jubeln
        for k in ['ArrowRight', 'a', 's', 'a', 'ArrowUp', 's']:
            if k.startswith('Arrow'): await pg.keyboard.down(k); await pg.wait_for_timeout(120); await pg.keyboard.up(k)
            else: await pg.keyboard.press(k); await pg.wait_for_timeout(120)
    fw = await pg.evaluate("window.__fw"); fd = await pg.evaluate("window.__fd")
    await ctx.close()
    fw = fw[10:]; fd = fd[10:]
    return dict(work=st.mean(fw), p95=sorted(fw)[int(len(fw)*0.95)], mx=max(fw), slow=sum(1 for x in fw if x > 16.7) / len(fw) * 100,
                fps=1000 / st.mean(fd), frames=len(fw))
async def main():
    s1 = subprocess.Popen(['python3','-m','http.server','8765'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    s2 = subprocess.Popen(['python3','-m','http.server','8766'], cwd='/tmp/oldsite', stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        thr = 6
        print(f'--- Prozessor auf 1/{thr} gebremst, je 3 Durchgänge (abwechselnd) ---')
        res = {n: [] for n, _, _ in SETUPS}
        for rep in range(3):
            for name, port, q in SETUPS:
                res[name].append(await measure(b, port, q, thr))
        for name in res:
            R = res[name]
            print(f"  {name:26s} Rechenzeit/Bild Ø {st.mean(r['work'] for r in R):5.2f} ms | 95%: {st.mean(r['p95'] for r in R):5.2f} ms | max {max(r['mx'] for r in R):5.1f} ms | über 16,7 ms: {st.mean(r['slow'] for r in R):4.2f} % | Bilder/s je Durchgang: {[round(r['fps'],1) for r in R]}")
        await b.close()
    s1.terminate(); s2.terminate()
asyncio.run(main())
