"""Tag-Team zu zweit über das Netz (lokal): Partnerwahl, Zufallspartner, Wechsel des Gasts, Einspringen, Bank-Abgleich, Funkloch, Ende."""
import asyncio, os, subprocess, sys, time
from playwright.async_api import async_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
PORT = 8792; fails = []
def check(ok, msg):
    print(('  ✅ ' if ok else '  ❌ ') + msg)
    if not ok: fails.append(msg)
async def main():
    srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    async with async_playwright() as p:
        b = await p.chromium.launch(); ctx = await b.new_context(viewport={'width': 1280, 'height': 800}, has_touch=True, locale='de-CH')
        A = await ctx.new_page(); B = await ctx.new_page(); errs = []
        for pg, n in ((A, 'A'), (B, 'B')):
            pg.on('pageerror', lambda e, n=n: errs.append(n + ': ' + str(e)))
            await pg.goto(f'http://localhost:{PORT}/kampf/?local=1'); await pg.wait_for_timeout(400)
            await pg.evaluate("window.speechSynthesis && (speechSynthesis.speak = () => {})")
        await A.click('#profileRow .card >> nth=0'); await A.click('#btnVsNet'); await A.click('#btnHost'); await A.wait_for_timeout(300)
        code = await A.evaluate("[...document.querySelectorAll('#codeShow span')].map(s=>s.textContent)")
        await B.click('#profileRow .card >> nth=1'); await B.click('#btnVsNet'); await B.click('#btnJoin')
        syms = await B.evaluate("[...document.querySelectorAll('#symPad button')].map(s=>s.textContent)")
        for s in code: await B.click(f'#symPad button >> nth={syms.index(s)}')
        await A.wait_for_function("!document.getElementById('scrMode').classList.contains('hidden')", timeout=15000)
        await B.wait_for_function("!document.getElementById('scrMode').classList.contains('hidden')", timeout=15000)
        await A.click('[data-mode=monster]')
        check(await A.inner_text('#scrFighter h2') == 'Tag-Team? Wähle einen Partner' and await A.locator('#btnAllein').count() == 1, 'Partnerwahl mit „Allein“-Karte')
        await A.click('#fighterRow .card:not(.locked):not(#btnAllein) >> nth=1')
        await B.click('[data-mode=leicht]'); await B.click('#btnAllein')
        for pg in (A, B): await pg.wait_for_function("__K.G && __K.G.phase === 'fight'", timeout=20000)
        ha = await A.evaluate("({ tag: __K.G.tag, f: __K.G.f.map(f => f.ch), b: __K.G.bank.map(f => f.ch) })")
        gb = await B.evaluate("({ tag: __K.G.tag, f: __K.G.f.map(f => f.ch), b: __K.G.bank.map(f => f.ch), cls: document.body.classList.contains('tag') })")
        check(ha['tag'] and gb['tag'] and gb['cls'], f'beide im Tag-Team (Gast ohne Wahl bekommt Zufallspartner) {ha} {gb}')
        check(ha['f'] == gb['f'][::-1] and ha['b'] == gb['b'][::-1], 'Teams auf beiden Geräten gleich (gespiegelt)')
        mul = await A.evaluate("[__K.G.f[0].dmgMul, __K.G.f[1].dmgMul, __K.G.bank[0].dmgMul, __K.G.bank[1].dmgMul]")
        check(mul == [1, 1.5, 1, 1.5], f'Schadens-Bonus je Stärke (Monster ×1, leicht ×1,5) {mul}')
        # Gast wechselt mit 🔁
        await B.click('#bTag')
        await A.wait_for_function(f"__K.G.f[1].ch === '{gb['b'][0]}'", timeout=3000)
        await B.wait_for_timeout(300)
        g2 = await B.evaluate("({ f: __K.G.f[0].ch, b: __K.G.bank[0].ch })")
        check(g2['f'] == gb['b'][0] and g2['b'] == gb['f'][0], f'Gast-Wechsel kommt beim Gastgeber an und wird beim Gast gezeigt {g2}')
        # Bank-Leben abgeglichen
        await A.evaluate("__K.G.bank[1].hp = 77"); await A.wait_for_timeout(400)
        hb = await B.evaluate("__K.G.bank[0].hp"); check(abs(hb - 77) < 2, f'Bank-Leben abgeglichen ({hb})')
        # Gastgeber wechselt mit Taste F
        await A.keyboard.press('f'); await B.wait_for_function(f"__K.G.f[1].ch === '{ha['b'][0]}'", timeout=3000)
        check(True, 'Gastgeber-Wechsel kommt beim Gast an')
        # Kuss-Variante übers Netz: Gast wirft einen Flugkuss (▶ + 💋)
        await A.evaluate("(() => { const [p, c] = __K.G.f; p.x = 180; c.x = 420; c.meter = 100; p.state = c.state = 'idle'; })()"); await B.wait_for_timeout(300)
        await B.keyboard.down('ArrowRight'); await B.wait_for_timeout(60); await B.keyboard.press('d'); await B.wait_for_timeout(80); await B.keyboard.up('ArrowRight')
        ok_host = await A.wait_for_function("__K.G.projs.some(p => p.kind === 'kuss')", timeout=3000) is not None
        await B.wait_for_function("__K.G.projs.some(p => p.kind === 'kuss' && p.gift)", timeout=3000)
        check(ok_host, 'Gast-Flugkuss kommt beim Gastgeber an und wird beim Gast gezeigt')
        await B.wait_for_function("__K.G.f[1].verliebt > 0 && __K.G.f[1].abdruck", timeout=6000)
        check(True, 'Gast sieht Gegner verliebt mit Kussabdruck')
        hs = await A.evaluate("__K.G.f.map(f => Math.round(f.schaden))"); await B.wait_for_timeout(300); gs = await B.evaluate("__K.G.f.map(f => Math.round(f.schaden))")
        check(max(hs) > 0 and abs(hs[1] - gs[0]) <= 1 and abs(hs[0] - gs[1]) <= 1, f'Kleider-Schaden auf beiden Geräten gleich {hs} {gs}')
        await A.wait_for_timeout(1500)
        # K.o. der aktiven Gast-Figur → Partner springt ein
        cur = await A.evaluate("__K.G.f[1].ch"); other = await A.evaluate("__K.G.bank[1].ch")
        await A.evaluate("(() => { const G = __K.G, [p, c] = G.f; c.hp = 1; c.x = p.x + 26; c.dir = -1; p.dir = 1; c.state = p.state = 'idle'; __K.forceMove(p, 'punch'); })()")
        await B.wait_for_function(f"__K.G.f[0].ch === '{other}' && __K.G.phase === 'fight'", timeout=6000)
        check(True, 'Gast: Partner springt nach K.o. ein')
        # Funkloch beim Gast
        await B.evaluate("__K.netDrop(3000)"); await A.wait_for_timeout(6000)
        st = [await A.evaluate("__K.N.state"), await B.evaluate("__K.N.state")]
        same = await A.evaluate("__K.G.f.map(f=>f.ch).join()") == ','.join((await B.evaluate("__K.G.f.map(f=>f.ch)"))[::-1])
        check(st == ['ok', 'ok'] and same, f'nach Funkloch wieder verbunden und gleich {st}')
        # Ende: letzte Gast-Figur k.o.
        await A.wait_for_function("__K.G.phase === 'fight' && !__K.G.einwechseln", timeout=8000)
        await A.evaluate("(() => { const G = __K.G, [p, c] = G.f; c.hp = 1; c.x = p.x + 26; c.dir = -1; p.dir = 1; c.state = p.state = 'idle'; __K.forceMove(p, 'punch'); })()")
        await A.wait_for_function("__K.G.phase === 'end' && __K.G.phaseT > 110", timeout=12000)
        check(await A.evaluate("__K.G.final"), 'Team-Sieg beendet den Kampf')
        await A.keyboard.press('a'); await B.keyboard.press('a')
        await B.wait_for_function("document.getElementById('netEndScore').textContent.length > 0", timeout=15000)
        t = await B.evaluate("document.getElementById('netEndTitle').textContent"); ta = await A.evaluate("document.getElementById('netEndTitle').textContent")
        check(t != ta and len(t) > 0, f'Ende: Gast „{t}“, Gastgeber „{ta}“')
        cls = await B.evaluate("document.body.classList.contains('fighting')"); check(not cls, 'Kampfansicht beendet')
        check(not errs, f'keine JS-Fehler {errs[:3]}')
        await b.close()
    srv.terminate()
asyncio.run(main())
sys.exit(1 if fails else 0)
