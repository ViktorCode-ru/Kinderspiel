"""Tag-Team zu viert über den echten Server (wrangler dev :8787), 4 getrennte Browser wie 4 Tablets:
Verbindungsabbruch eines Gasts, des Gastgebers, App-Neustart eines Gasts (gleiches Gerät), Verlassen mitten im Spiel,
dazu Nachrichten-Messung für das Cloudflare-Budget."""
import asyncio, os, subprocess, sys, time, random
from playwright.async_api import async_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
PORT = int(os.environ.get('PORT', 8796)); SRV = 'http://127.0.0.1:8787'; fails = []
def check(ok, msg):
    print(('  ✅ ' if ok else '  ❌ ') + msg)
    if not ok: fails.append(msg)
async def main():
    web = subprocess.Popen(['python3', '-m', 'http.server', str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []; ctxs = [await b.new_context(viewport={'width': 1000, 'height': 600}, locale='de-CH') for _ in range(4)]
        pages = [await c.new_page() for c in ctxs]; A, B, C, D = pages
        url = f'http://localhost:{PORT}/kampf/?server={SRV}'
        for i, pg in enumerate(pages):
            pg.on('pageerror', lambda e, i=i: errs.append(f'{"ABCD"[i]}: {e}'))
            await pg.goto(url); await pg.wait_for_timeout(300); await pg.evaluate("window.speechSynthesis && (speechSynthesis.speak = () => {})")
        await A.click('#profileRow .card >> nth=0'); await A.click('#btnVsNet'); await A.click('#btnHost4')
        await A.wait_for_function("document.getElementById('hostMsg').textContent.includes('Warte') || document.getElementById('hostMsg').textContent.includes('frei')", timeout=10000)
        code = await A.evaluate("[...document.querySelectorAll('#codeShow span')].map(s=>s.textContent)")
        async def beitreten(pg, nth):
            await pg.click(f'#profileRow .card >> nth={nth}'); await pg.click('#btnVsNet'); await pg.click('#btnJoin')
            syms = await pg.evaluate("[...document.querySelectorAll('#symPad button')].map(s=>s.textContent)")
            for s in code: await pg.click(f'#symPad button >> nth={syms.index(s)}')
            await pg.wait_for_function("__K.N.session", timeout=15000)
        for pg, nth in ((B, 1), (C, 0), (D, 1)): await beitreten(pg, nth)
        for pg in pages: await pg.wait_for_function("!document.getElementById('scrMode').classList.contains('hidden')", timeout=10000)
        for pg in pages: await pg.click('[data-mode=mittel]')
        for pg in pages: await pg.wait_for_function("__K.G && __K.G.phase === 'fight'", timeout=25000)
        check(True, 'über den Server: 4 Geräte im Kampf')
        # Nachrichten messen: alle hämmern 20 s
        for pg in pages: await pg.evaluate("__K.N.cnt = {}")
        t0 = time.time(); keys = ['ArrowRight', 'ArrowLeft', 'ArrowUp', 'a', 's', 'd', 'f']
        while time.time() - t0 < 20:
            for pg in pages:
                k = random.choice(keys)
                if k.startswith('Arrow'): await pg.keyboard.down(k)
                else: await pg.keyboard.press(k)
            await A.wait_for_timeout(random.randint(60, 160))
            for pg in pages:
                for k in keys[:3]: await pg.keyboard.up(k)
        dt = time.time() - t0; cnt = [await pg.evaluate("Object.values(__K.N.cnt).reduce((a, b) => a + b, 0)") for pg in pages]
        rate = sum(cnt) / dt
        print(f'     Nachrichten an den Server: {rate:.1f}/s (Gastgeber {cnt[0]/dt:.1f}, Gäste {[round(c/dt, 1) for c in cnt[1:]]})')
        check(rate < 70, f'Nachrichtenrate im Rahmen ({rate:.1f}/s)')
        # Gast C: Verbindung bricht ab → wählt sich neu ein, Spiel läuft weiter
        await A.wait_for_function("__K.G.phase === 'fight'", timeout=15000)
        await C.evaluate("__K.N.ws.close()"); await C.wait_for_timeout(300)
        await C.wait_for_function("__K.N.state === 'ok'", timeout=15000); await A.wait_for_timeout(1500)
        f1 = await A.evaluate("__K.G.frame"); await A.wait_for_timeout(800); f2 = await A.evaluate("__K.G.frame")
        check(f2 > f1, 'Gast-Verbindung weg → neu verbunden, Spiel läuft weiter')
        # Gastgeber: Verbindung bricht ab → alle wieder verbunden
        await A.evaluate("__K.N.ws.close()")
        for pg in pages: await pg.wait_for_function("__K.N.state === 'ok'", timeout=20000)
        await A.wait_for_timeout(1500); f3 = await A.evaluate("__K.G.frame"); await A.wait_for_timeout(800)
        check(await A.evaluate("__K.G.frame") > f3, 'Gastgeber-Verbindung weg → alle wieder verbunden, Spiel läuft')
        # App-Neustart von D (gleiches Gerät): neue Seite, gleicher Code → bekommt seinen Platz zurück
        await D.goto(url); await D.wait_for_timeout(300); await D.evaluate("window.speechSynthesis && (speechSynthesis.speak = () => {})")
        await beitreten(D, 1)
        check(await D.evaluate("__K.N.platz") == 3, 'App-Neustart: Kind bekommt seinen Platz zurück')
        await D.wait_for_function("__K.G && __K.G.vier", timeout=10000)
        check(True, 'und ist sofort wieder im laufenden Kampf')
        # B verlässt das Spiel → alle sehen „hat verlassen“
        await B.click('#netOvHome') if await B.is_visible('#netOvHome') else await B.evaluate("__K.N && document.getElementById('netOvHome').click()")
        for pg in (A, C, D): await pg.wait_for_function("!document.getElementById('scrNetMsg').classList.contains('hidden')", timeout=12000)
        t = await C.evaluate("document.getElementById('netMsgText').textContent")
        check('verlassen' in t, f'ein Kind geht → alle sehen es ({t})')
        check(not errs, f'keine JS-Fehler {errs[:3]}')
        await b.close()
    web.terminate()
asyncio.run(main())
sys.exit(1 if fails else 0)
