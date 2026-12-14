import asyncio, subprocess, time, json
from playwright.async_api import async_playwright
import os
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))   # Repository
PORT = 8765
NOAI = "__K.G.ai = () => ({l:0,r:0,u:0,d:0,pP:0,kP:0,xP:0})"
fails = []
def check(ok, msg):
    print(('  ✅ ' if ok else '  ❌ ') + msg)
    if not ok: fails.append(msg)

async def setup(b, mode, stars):
    ctx = await b.new_context(viewport={'width': 1280, 'height': 800}, locale='de-CH')
    pg = await ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto(f'http://localhost:{PORT}/kampf/'); await pg.wait_for_timeout(400)
    await pg.evaluate("window.speechSynthesis && (speechSynthesis.speak = () => {})")
    await pg.evaluate(f"(() => {{ const st = {{}}; for (let i = 1; i <= Math.ceil({stars} / 3); i++) st[i] = 3; __K.save.p['Arthur'] = {{ baer: {{ {mode}: {{ unlocked: 20, stars: st }} }} }}; __K.save.camp['Arthur'] = {{}}; }})()")
    await pg.click('#profileRow .card >> nth=0'); await pg.click('#btnVsCpu'); await pg.click(f'[data-mode={mode}]')
    await pg.click('.st >> nth=0'); await pg.wait_for_function('__K.G && __K.G.phase==="fight"', timeout=20000)
    await pg.evaluate(NOAI)
    return ctx, pg, errs

async def place(pg, dist):
    await pg.evaluate(f"(() => {{ const [p,c]=__K.G.f; p.x=200; c.x=200+{dist}; p.y=c.y=0; p.vy=c.vy=0; c.state='idle'; c.hp=c.maxHp; p.state='idle'; p.move=null; p.buffer=[]; p.dir=1; c.dir=-1; c.vx=p.vx=0; }})()")
    await pg.wait_for_timeout(200)

async def watch(pg, ms=1100):
    # merkt sich alle Angriffe des Spielers und den Schaden am Gegner
    await pg.evaluate("window.__seen = []; window.__hp0 = __K.G.f[1].hp; clearInterval(window.__iv); window.__iv = setInterval(() => { const k = __K.G.f[0].moveKey; if (__K.G.f[0].state === 'attack' && !__seen.includes(k)) __seen.push(k); }, 8)")
    return ms

async def result(pg, ms):
    await pg.wait_for_timeout(ms)
    return await pg.evaluate("(() => { clearInterval(window.__iv); return { seen: __seen, dmg: Math.round((__hp0 - __K.G.f[1].hp) * 10) / 10 }; })()")

async def tap(pg, key, ms=45):
    await pg.keyboard.down(key); await pg.wait_for_timeout(ms); await pg.keyboard.up(key)

SEQ = {
    'salto': [('tap', 'ArrowUp'), ('w', 70), ('key', 's'), ('w', 80), ('key', 's')],
    'salto_leicht': [('tap', 'ArrowUp'), ('w', 70), ('key', 's')],
    'rad': [('tap', 'ArrowRight'), ('w', 50), ('tap', 'ArrowRight'), ('w', 40), ('key', 's')],
    'rolle': [('down', 'ArrowDown'), ('w', 60), ('key', 'a'), ('w', 80), ('key', 'a'), ('w', 40), ('up', 'ArrowDown')],
    'rolle_leicht': [('down', 'ArrowDown'), ('w', 60), ('key', 'a'), ('w', 40), ('up', 'ArrowDown')],
    'muehle': [('key', 's'), ('w', 90), ('key', 'a'), ('w', 90), ('key', 's')],
    'bombe': [('tap', 'ArrowUp'), ('w', 180), ('tap', 'ArrowDown', 40), ('w', 30), ('key', 's')],
    'rakete_leicht': [('key', 'a'), ('w', 80), ('key', 's')],
}
async def play(pg, name):
    for st in SEQ[name]:
        if st[0] == 'tap': await tap(pg, st[1], st[2] if len(st) > 2 else 45)
        elif st[0] == 'w': await pg.wait_for_timeout(st[1])
        elif st[0] == 'key': await pg.keyboard.press(st[1])
        elif st[0] == 'down': await pg.keyboard.down(st[1])
        elif st[0] == 'up': await pg.keyboard.up(st[1])

async def main():
    srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        # ---- 1) Normal (Monster): alle 5 Tricks per Tastatur, je 16 Schaden ----
        print('Monster-Modus (Kombos „normal“), alle Tricks frei:')
        ctx, pg, errs = await setup(b, 'monster', 30)
        tr = await pg.evaluate("__K.G.f[0].combos.map(c => c.seq + '>' + c.move)")
        print('   Kombos:', ' '.join(tr))
        for name, dist, want, need in [('salto', 70, 'salto', 16), ('rad', 70, 'rad', 16), ('rolle', 60, 'rolle', 16), ('muehle', 30, 'muehle', 12), ('bombe', 40, 'bombe', 16)]:
            ok = False
            for attempt in range(3):
                await place(pg, dist); ms = await watch(pg); await play(pg, name); r = await result(pg, 1300)
                if want in r['seen']: ok = True; break
            check(want in r['seen'], f"{name}: ausgelöst (gesehen: {r['seen']})")
            check(r['dmg'] >= need, f"{name}: Schaden {r['dmg']} (erwartet ≥ {need})")
            await pg.wait_for_timeout(400)
        # Popo-Bombe trifft auch hinter sich (beidseitig)
        await pg.evaluate("(() => { const [p,c]=__K.G.f; p.x=300; c.x=275; c.hp=c.maxHp; c.state='idle'; p.state='idle'; p.y=-30; p.vy=0; })()")
        await pg.evaluate("__K.forceMove(__K.G.f[0], 'bombe')"); await pg.wait_for_timeout(900)
        d = await pg.evaluate("Math.round(__K.G.f[1].maxHp - __K.G.f[1].hp)")
        check(d >= 16, f'Popo-Bombe trifft auch Gegner hinter sich: Schaden {d}')
        # Purzelbaum: unverwundbar während des Rollens
        await place(pg, 30)
        await pg.evaluate("__K.forceMove(__K.G.f[0], 'rolle')")
        await pg.wait_for_function("__K.G.f[0].t >= 9")
        hp0 = await pg.evaluate("__K.G.f[0].hp"); await pg.evaluate("(() => { const c=__K.G.f[1]; c.x = __K.G.f[0].x + 26; __K.forceMove(c, 'punch'); })()")
        await pg.wait_for_timeout(250); hp1 = await pg.evaluate("__K.G.f[0].hp")
        check(abs(hp0 - hp1) < 0.01, f'Purzelbaum: Schlag während des Rollens trifft nicht ({hp0}→{hp1})')
        await pg.wait_for_timeout(700); await place(pg, 26)
        hp0 = await pg.evaluate("__K.G.f[0].hp"); await pg.evaluate("__K.forceMove(__K.G.f[1], 'punch')"); await pg.wait_for_timeout(300)
        hp1 = await pg.evaluate("__K.G.f[0].hp"); check(hp1 < hp0, f'Gegenprobe: derselbe Schlag trifft im Stehen ({hp0}→{hp1})')
        # Bestehende Kombos funktionieren noch
        await place(pg, 34); ms = await watch(pg)
        await pg.keyboard.press('a'); await pg.wait_for_timeout(70); await pg.keyboard.press('a'); await pg.wait_for_timeout(70); await pg.keyboard.press('a')
        r = await result(pg, 900); check('wirbel' in r['seen'], f"Wirbelfaust 👊👊👊 geht weiter ({r['seen']})")
        await place(pg, 34); ms = await watch(pg)
        await pg.keyboard.press('a'); await pg.wait_for_timeout(70); await pg.keyboard.press('a'); await pg.wait_for_timeout(70); await pg.keyboard.press('s')
        r = await result(pg, 900); check('rakete' in r['seen'], f"Raketentritt 👊👊🦶 geht weiter ({r['seen']})")
        check(not errs, f'keine JS-Fehler ({errs[:2]})')
        await ctx.close()

        # ---- 2) Leicht: kurze Kombos, Windmühle vor Raketentritt ----
        print('Leicht-Modus:')
        ctx, pg, errs = await setup(b, 'leicht', 30)
        for name, dist, want in [('salto_leicht', 70, 'salto'), ('rad', 70, 'rad'), ('rolle_leicht', 60, 'rolle'), ('muehle', 30, 'muehle'), ('bombe', 40, 'bombe'), ('rakete_leicht', 34, 'rakete')]:
            ok = False
            for attempt in range(3):
                await place(pg, dist); await watch(pg); await play(pg, name); r = await result(pg, 1300)
                if want in r['seen']: ok = True; break
            check(ok, f"{name}: ergibt {want} (gesehen: {r['seen']})")
            await pg.wait_for_timeout(300)
        check(not errs, f'keine JS-Fehler ({errs[:2]})')
        await ctx.close()

        # ---- 3) Freischalten nach Sternen ----
        print('Freischalten:')
        ctx, pg, errs = await setup(b, 'monster', 0)
        tr = await pg.evaluate("__K.G.f[0].combos.map(c => c.move)")
        check(not any(t in tr for t in ['salto', 'rad', 'rolle', 'muehle', 'bombe']), f'0 ⭐: keine Tricks in den Kombos')
        await place(pg, 70); await watch(pg); await play(pg, 'rad'); r = await result(pg, 900)
        check('rad' not in r['seen'], f"0 ⭐: ▶▶🦶 ist ein normaler Tritt ({r['seen']})")
        for st, want in [(2, 0), (3, 1), (8, 2), (14, 3), (20, 4), (27, 5)]:
            n = await pg.evaluate(f"(() => {{ const s = {{}}; let left = {st}, i = 1; while (left > 0) {{ s[i++] = Math.min(3, left); left -= 3; }} __K.save.p['Arthur'] = {{ baer: {{ monster: {{ unlocked: 20, stars: s }} }} }}; return __K.tricksFor('Arthur').length; }})()")
            check(n == want, f'{st} ⭐ → {n} Tricks (erwartet {want})')
        await ctx.close()
        await b.close()
    srv.terminate()
    print('\nFEHLER:' if fails else '\nALLES OK', fails)
asyncio.run(main())
