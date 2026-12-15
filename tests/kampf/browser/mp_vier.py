"""Tag-Team zu viert (lokal, 4 Fenster): Warteraum + Raum voll, Teams & Ansicht, Eingaben je Platz, Bank-Rufen,
Wechsel, Einspringen, Funkloch bei einem Kind (Pause für alle), Ende pro Team, Nochmal zu viert."""
import asyncio, os, subprocess, sys, time
from playwright.async_api import async_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
PORT = int(os.environ.get('PORT', 8795)); fails = []
def check(ok, msg):
    print(('  ✅ ' if ok else '  ❌ ') + msg)
    if not ok: fails.append(msg)
async def main():
    srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    async with async_playwright() as p:
        b = await p.chromium.launch(); ctx = await b.new_context(viewport={'width': 1100, 'height': 650}, has_touch=True, locale='de-CH')
        pages = [await ctx.new_page() for _ in range(5)]; A, B, C, D, E = pages; errs = []
        for i, pg in enumerate(pages):
            pg.on('pageerror', lambda e, i=i: errs.append(f'{"ABCDE"[i]}: {e}'))
            await pg.goto(f'http://localhost:{PORT}/kampf/?local=1'); await pg.wait_for_timeout(300)
            await pg.evaluate("window.speechSynthesis && (speechSynthesis.speak = () => {})")
        await A.click('#profileRow .card >> nth=0'); await A.click('#btnVsNet'); await A.click('#btnHost4'); await A.wait_for_timeout(300)
        code = await A.evaluate("[...document.querySelectorAll('#codeShow span')].map(s=>s.textContent)")
        async def beitreten(pg, nth):
            await pg.click(f'#profileRow .card >> nth={nth}'); await pg.click('#btnVsNet'); await pg.click('#btnJoin')
            syms = await pg.evaluate("[...document.querySelectorAll('#symPad button')].map(s=>s.textContent)")
            for s in code: await pg.click(f'#symPad button >> nth={syms.index(s)}')
        for pg, nth in ((B, 1), (C, 0), (D, 1)): await beitreten(pg, nth); await pg.wait_for_function("__K.N.session", timeout=8000)
        plaetze = [await pg.evaluate("__K.N.platz") for pg in (B, C, D)]
        check(plaetze == [1, 2, 3], f'Plätze in Reihenfolge des Beitretens {plaetze}')
        lob = await C.evaluate("document.querySelector('#scrJoin .lobby').textContent")
        check(lob.count('🔵') == 2 and lob.count('🔴') == 2 and '…' not in lob, f'Warteraum zeigt 4 Kinder in 2 Teams ({lob})')
        await beitreten(E, 0); await E.wait_for_timeout(2500)
        msg = await E.evaluate("document.getElementById('joinMsg').textContent")
        check('voll' in msg, f'5. Kind: Raum voll ({msg})')
        for pg in (A, B, C, D): await pg.wait_for_function("!document.getElementById('scrMode').classList.contains('hidden')", timeout=8000)
        check(True, 'alle 4 kommen zur Stärke-Wahl')
        for pg, m in ((A, 'monster'), (B, 'leicht'), (C, 'mittel'), (D, 'leicht')): await pg.click(f'[data-mode={m}]')
        for pg in (A, B, C, D): await pg.wait_for_function("__K.G && __K.G.phase === 'fight'", timeout=20000)
        st = await A.evaluate("({ f: __K.G.f.map(f => f.platz), b: __K.G.bank.map(f => f.platz), mul: [...__K.G.f, ...__K.G.bank].map(f => f.dmgMul) })")
        check(st['f'] == [0, 1] and st['b'] == [2, 3] and st['mul'] == [1, 1.5, 1.3, 1.5], f'Gastgeber: Blau 0+2 links, Rot 1+3 rechts, Bonus je Stärke {st}')
        sb = await B.evaluate("({ f: __K.G.f.map(f => f.platz), b: __K.G.bank.map(f => f.platz), sp: __K.N.spiegel })")
        sc = await C.evaluate("({ f: __K.G.f.map(f => f.platz), b: __K.G.bank.map(f => f.platz), sp: __K.N.spiegel, bank: document.body.classList.contains('aufBank'), k: document.getElementById('bTag').textContent })")
        check(sb['f'] == [1, 0] and sb['sp'], f'Team Rot sieht sich links (gespiegelt) {sb}')
        check(sc['f'] == [0, 1] and not sc['sp'] and sc['bank'] and sc['k'] == '🙋', f'Team Blau Kind 2: ungespiegelt, wartet auf der Bank mit 🙋 {sc}')
        nix = "() => ({l:0,r:0,u:0,d:0,pP:0,kP:0,xP:0})"
        # Eingaben je Platz: B (Rot, aktiv) läuft nach „links“ auf seinem Bildschirm = zur Mitte; C auf der Bank bewegt nichts
        await A.evaluate("(() => { const [p, c] = __K.G.f; p.x = 200; c.x = 440; })()"); await A.wait_for_timeout(200)
        x0 = await A.evaluate("[__K.G.f[0].x, __K.G.f[1].x]")
        await B.keyboard.down('ArrowRight'); await C.keyboard.down('ArrowRight'); await A.wait_for_timeout(600); await B.keyboard.up('ArrowRight'); await C.keyboard.up('ArrowRight')
        x1 = await A.evaluate("[__K.G.f[0].x, __K.G.f[1].x]")
        check(x1[1] < x0[1] - 5, f'Rot (B) läuft auf seinem Bildschirm nach rechts = beim Gastgeber nach links {x0} → {x1}')
        check(abs(x1[0] - x0[0]) < 1, 'Kind auf der Bank (C) bewegt die kämpfende Blau-Figur nicht')
        # Bank ruft
        await C.keyboard.press('f'); await A.wait_for_timeout(300)
        ruf = await A.evaluate("__K.G.words.some(w => w.text === '@w.ruf')"); rufB = await B.evaluate("__K.G.words.some(w => w.text === '@w.ruf')")
        check(ruf and rufB and await A.evaluate("__K.G.f[0].platz") == 0, '🙋 von der Bank erscheint überall, ohne Wechsel')
        # Gastgeber wechselt → C kämpft
        await A.keyboard.press('f'); await C.wait_for_function("__K.G.f[0].platz === 2", timeout=3000)
        await C.wait_for_timeout(200)
        dranC = await C.evaluate("!document.getElementById('dranMsg').classList.contains('hidden')"); bankA = await A.evaluate("document.body.classList.contains('aufBank')")
        check(dranC and bankA and await A.evaluate("__K.G.f[0].platz") == 2, 'Wechsel: bei C „Du bist dran!“, Gastgeber jetzt auf der Bank')
        await C.keyboard.press('a'); await A.wait_for_timeout(120)
        check(await A.evaluate("__K.G.f[0].state === 'attack' && __K.G.f[0].platz === 2"), 'C steuert jetzt die kämpfende Figur')
        await A.keyboard.press('a'); await A.wait_for_timeout(500)
        # K.o. Rot aktiv → D springt ein
        await A.evaluate("(() => { const G = __K.G, [p, c] = G.f; c.hp = 1; c.x = p.x + 26; c.dir = -1; p.dir = 1; p.state = c.state = 'idle'; __K.forceMove(p, 'punch'); })()")
        await D.wait_for_function("__K.G.f[0].platz === 3 && __K.G.phase === 'fight'", timeout=6000)
        check(not await D.evaluate("document.body.classList.contains('aufBank')"), 'Rot: D springt nach K.o. ein und ist dran')
        # Funkloch bei C (kämpft): alle pausieren, „Warte auf …“
        await C.evaluate("__K.netDrop(4000)"); await A.wait_for_timeout(2500)
        f1 = await A.evaluate("__K.G.frame"); await A.wait_for_timeout(600); f2 = await A.evaluate("__K.G.frame")
        ovB = await B.evaluate("document.getElementById('netOvText').textContent + '|' + !document.getElementById('netOverlay').classList.contains('hidden')")
        check(f1 == f2 and 'Warte' in ovB and ovB.endswith('true'), f'Funkloch bei einem Kind: Spiel steht für alle ({ovB})')
        await A.wait_for_timeout(4000); f3 = await A.evaluate("__K.G.frame")
        st2 = [await pg.evaluate("__K.N.state") for pg in (A, B, C, D)]
        check(f3 > f2 and st2 == ['ok'] * 4, f'danach läuft es weiter {st2}')
        # Ende: letzte Rot-Figur k.o.
        await A.wait_for_function("__K.G.phase === 'fight' && !__K.G.einwechseln", timeout=8000)
        await A.evaluate("(() => { const G = __K.G, [p, c] = G.f; c.hp = 1; c.x = p.x + 26; c.dir = -1; p.dir = 1; p.state = c.state = 'idle'; __K.forceMove(p, 'punch'); })()")
        await A.wait_for_function("__K.G.phase === 'end' && __K.G.phaseT > 110", timeout=12000)
        for pg in (A, B, C, D): await pg.keyboard.press('a')
        for pg in (A, B, C, D): await pg.wait_for_function("document.getElementById('netEndScore').textContent.length > 0", timeout=15000)
        tit = [await pg.evaluate("document.getElementById('netEndTitle').textContent") for pg in (A, B, C, D)]
        check(tit[0] == tit[2] and tit[1] == tit[3] and tit[0] != tit[1] and 'Gewonnen' in tit[0], f'Ende: Blau gewinnt auf beiden Blau-Geräten, Rot verliert {tit}')
        # Nochmal zu viert
        for pg in (A, B, C): await pg.click('#btnNetAgain')
        await A.wait_for_timeout(500); w = await D.evaluate("document.getElementById('netEndWait').textContent")
        check('3 von 4' in w, f'„3 von 4 wollen nochmal“ ({w})')
        await D.click('#btnNetAgain')
        for pg in (A, B, C, D): await pg.wait_for_function("__K.G && __K.G.vier && __K.G.phase !== 'end' && __K.G.wins.join() === '0,0' && __K.G.f[0].hp === __K.G.f[0].maxHp", timeout=10000)
        check(True, 'Nochmal: neuer Kampf zu viert startet überall')
        check(not errs, f'keine JS-Fehler {errs[:3]}')
        await b.close()
    srv.terminate()
asyncio.run(main())
sys.exit(1 if fails else 0)
