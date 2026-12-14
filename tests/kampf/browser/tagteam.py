"""Tag-Team: Partnerwahl, Wechsel per 🔁, Bank erholt sich, Partner springt nach K.o. ein, Team-Ende, Anzeige."""
import asyncio, os, subprocess, sys, time
from playwright.async_api import async_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
PORT = 8790; fails = []
def check(ok, msg):
    print(('  ✅ ' if ok else '  ❌ ') + msg)
    if not ok: fails.append(msg)
NIX = "() => ({l:0,r:0,u:0,d:0,pP:0,kP:0,xP:0})"
async def main():
    srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 1280, 'height': 800}, locale='de-CH'); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(f'http://localhost:{PORT}/kampf/'); await pg.wait_for_timeout(400)
        await pg.evaluate("window.speechSynthesis && (speechSynthesis.speak = () => {})")
        vis = lambda i: pg.evaluate(f"!document.getElementById('{i}').classList.contains('hidden')")
        await pg.click('#profileRow .card >> nth=0')
        await pg.click('button:has-text("Tag-Team")'); check(await vis('scrMode'), 'Tag-Team → Schwierigkeit'); await pg.click('[data-mode=mittel]')
        check(await vis('scrFighter'), '→ Partnerwahl')
        titel = await pg.inner_text('#scrFighter h2'); check(titel == 'Wähle deinen Partner', f'Titel Partnerwahl ({titel})')
        eigen = await pg.evaluate('__K.S.ch'); n = await pg.locator('#fighterRow .card').count()
        await pg.click('#fighterRow .card:not(.locked) >> nth=1')
        await pg.wait_for_function("__K.G && __K.G.phase === 'fight'", timeout=20000)
        await pg.evaluate(f"__K.G.ai = {NIX}; __K.G.aiMaker = () => {NIX}; __K.G.ohneKiWechsel = true")
        st = await pg.evaluate("(() => { const G = __K.G; return { tag: G.tag, p: G.f[0].ch, p2: G.bank[0].ch, c: G.f[1].ch, c2: G.bank[1].ch, cls: document.body.classList.contains('tag'), btn: getComputedStyle(document.getElementById('bTag')).display } })()")
        check(st['tag'] and st['p'] == eigen and st['p2'] != eigen and st['c'] != st['c2'], f'Teams aufgestellt {st}')
        check(st['cls'] and st['btn'] != 'none', '🔁-Knopf und Bank sichtbar')
        # Wechsel per Knopf
        await pg.evaluate("__K.G.f[0].hp = 120"); x0 = await pg.evaluate('__K.G.f[0].x')
        await pg.evaluate("document.body.classList.add('touch')")   # Tablet-Steuerung einblenden
        await pg.click('#bTag'); await pg.wait_for_timeout(200)
        w = await pg.evaluate("({ ch: __K.G.f[0].ch, x: __K.G.f[0].x, bank: __K.G.bank[0].ch, face: true })")
        check(w['ch'] == st['p2'] and w['bank'] == eigen and abs(w['x'] - x0) < 10, f'🔁 wechselt ein, gleiche Stelle {w}')
        # Bank erholt sich
        h0 = await pg.evaluate('__K.G.bank[0].hp'); await pg.wait_for_timeout(1500); h1 = await pg.evaluate('__K.G.bank[0].hp')
        check(h1 > h0, f'Bank erholt sich ({h0:.1f} → {h1:.1f})')
        bw = await pg.evaluate("document.getElementById('bhp0').style.width"); check(bw.endswith('%') and bw != '100%', f'Bank-Lebensbalken ({bw})')
        # Tastatur F wechselt zurück
        await pg.keyboard.press('f'); await pg.wait_for_timeout(200)
        check(await pg.evaluate('__K.G.f[0].ch') == eigen, 'Taste F wechselt zurück')
        await pg.keyboard.press('f'); await pg.wait_for_timeout(200)
        # Wechsel nicht möglich, während man getroffen wird
        ok = await pg.evaluate("(() => { const f = __K.G.f[0]; f.state = 'hit'; f.stun = 20; __K.human.pend.t = 1; return true })()")
        await pg.wait_for_timeout(100); check(await pg.evaluate('__K.G.f[0].ch') == st['p2'], 'kein Wechsel während Treffer')
        await pg.evaluate("(() => { const f = __K.G.f[0]; f.state = 'idle'; f.stun = 0; })()")
        # K.o. des Gegners → Partner springt ein, Kampf läuft weiter
        await pg.evaluate("(() => { const G = __K.G, [p, c] = G.f; c.hp = 1; c.x = p.x + 26; c.dir = -1; p.dir = 1; __K.forceMove(p, 'punch'); })()")
        await pg.wait_for_function(f"__K.G.f[1].ch === '{st['c2']}'", timeout=6000)
        z = await pg.evaluate("({ ph: __K.G.phase, hp: __K.G.f[1].hp, wins: __K.G.wins.join() })")
        check(z['ph'] == 'fight' and z['hp'] > 0 and z['wins'] == '0,0', f'Partner springt ein, keine Runde vorbei {z}')
        await pg.evaluate(f"__K.G.ai = {NIX}")
        # zweiter K.o. → Team gewinnt
        await pg.wait_for_function("__K.G.phase === 'fight'")
        await pg.evaluate("(() => { const G = __K.G, [p, c] = G.f; c.hp = 1; c.x = p.x + 26; c.dir = -1; p.dir = 1; c.state = p.state = 'idle'; __K.forceMove(p, 'punch'); })()")
        await pg.wait_for_function("__K.G.phase === 'end' && __K.G.phaseT > 110", timeout=12000)
        check(await pg.evaluate('__K.G.final'), 'Team-Sieg ist sofort das Kampfende (Tanz + Buch)')
        await pg.keyboard.press('a'); await pg.wait_for_function("!document.getElementById('scrWin').classList.contains('hidden')", timeout=10000)
        check('Team' in await pg.inner_text('#winInfo'), 'Gewonnen-Bildschirm mit Team-Text')
        # Nochmal → neues Tag-Team; Niederlage nach zwei eigenen K.o.
        await pg.click('#btnRetry'); await pg.wait_for_function("__K.G && __K.G.phase === 'fight'", timeout=20000)
        await pg.evaluate(f"__K.G.ai = {NIX}; __K.G.aiMaker = () => {NIX}; __K.G.ohneKiWechsel = true")
        check(await pg.evaluate('__K.G.tag'), 'Nochmal → wieder Tag-Team')
        for i in range(2):
            await pg.wait_for_function("__K.G.phase === 'fight' && !__K.G.einwechseln", timeout=8000)
            await pg.evaluate("(() => { const G = __K.G, [p, c] = G.f; p.hp = 1; c.x = p.x + 26; c.dir = -1; p.dir = 1; c.state = p.state = 'idle'; __K.forceMove(c, 'punch'); })()")
            if i == 0: await pg.wait_for_function("__K.G.einwechseln || __K.G.f[0].hp > 1", timeout=6000)
        await pg.wait_for_function("__K.G.phase === 'end' && __K.G.phaseT > 110", timeout=12000); await pg.keyboard.press('a')
        await pg.wait_for_function("!document.getElementById('scrLose').classList.contains('hidden')", timeout=10000)
        check(True, 'beide eigenen K.o. → verloren')
        # Normale Kämpfe unverändert: kein Tag-Knopf
        await pg.click('#btnHome2') if await pg.locator('#btnHome2').count() else None
        await pg.reload(); await pg.wait_for_timeout(400); await pg.click('#profileRow .card >> nth=0')
        await pg.click('#btnVsCpu'); await pg.click('[data-mode=leicht]'); await pg.click('.st >> nth=0')
        await pg.wait_for_function("__K.G && __K.G.phase === 'fight'", timeout=20000)
        n = await pg.evaluate("({ tag: !!__K.G.tag, btn: getComputedStyle(document.getElementById('bTag')).display, bank: getComputedStyle(document.getElementById('bank0')).display })")
        check(not n['tag'] and n['btn'] == 'none' and n['bank'] == 'none', f'20 Level: kein Tag-Knopf, keine Bank {n}')
        check(not errs, f'keine JS-Fehler {errs[:2]}')
        await b.close()
    srv.terminate()
asyncio.run(main())
sys.exit(1 if fails else 0)
