"""Richtung + Knopf am Tablet: Steuerkreuz (Daumen) + Aktionsknopf lösen die Tricks aus; Kombo-Liste zeigt die neuen Griffe."""
import asyncio, os, subprocess, sys, time
from playwright.async_api import async_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
PORT = 8793; fails = []
def check(ok, msg):
    print(('  ✅ ' if ok else '  ❌ ') + msg)
    if not ok: fails.append(msg)
async def main():
    srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    async with async_playwright() as p:
        b = await p.chromium.launch(); ctx = await b.new_context(viewport={'width': 1280, 'height': 800}, has_touch=True, locale='de-CH')
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(f'http://localhost:{PORT}/kampf/'); await pg.wait_for_timeout(400)
        await pg.evaluate("speechSynthesis.speak = () => {}")
        await pg.click('#profileRow .card >> nth=0'); await pg.click('#btnVsCpu'); await pg.click('[data-mode=mittel]')
        liste = await pg.evaluate("document.getElementById('comboInfo').textContent"); print('    ', liste[:200])
        check('▶+👊' in liste and '◀+👊' in liste and '▼+🦶' in liste, 'Kombo-Liste zeigt Richtung + Knopf')
        await pg.click('#scrStages .btnTricks'); vis = await pg.evaluate("!document.getElementById('trickPanel').classList.contains('hidden')")
        await pg.click('#trickPanel .trickZu'); zu = await pg.evaluate("document.getElementById('trickPanel').classList.contains('hidden')")
        check(vis and zu, '📜-Knopf öffnet und ✖ schließt die Trick-Liste')
        await pg.click('.st >> nth=0')
        await pg.wait_for_function("__K.G && __K.G.phase === 'fight'", timeout=20000)
        await pg.evaluate("__K.G.ai = () => ({l:0,r:0,u:0,d:0,pP:0,kP:0,xP:0})")
        pad = await pg.locator('#pad').bounding_box(); cx, cy = pad['x'] + pad['width'] / 2, pad['y'] + pad['height'] / 2
        async def versuch(dx, dy, knopf, vorher=60):
            await pg.evaluate("(() => { const [p, c] = __K.G.f; p.state = 'idle'; p.x = 240; c.x = 330; p.move = null; })()")
            await pg.mouse.move(cx, cy); await pg.mouse.down(); await pg.mouse.move(cx + dx, cy + dy, steps=2); await pg.wait_for_timeout(vorher)
            await pg.locator(f'.act[data-b={knopf}]').dispatch_event('pointerdown'); await pg.wait_for_timeout(120)
            mk = await pg.evaluate("__K.G.f[0].moveKey"); await pg.mouse.up(); await pg.locator(f'.act[data-b={knopf}]').dispatch_event('pointerup')
            await pg.wait_for_timeout(1200); return mk
        await pg.evaluate("document.body.classList.add('touch')")
        r = await versuch(0, 60, 'k'); check(r == 'feger', f'Daumen ▼ + 🦶 = Feger ({r})')
        r = await versuch(60, 0, 'p'); check(r == 'sturm', f'Daumen ▶ + 👊 = Sturm ({r})')
        r = await versuch(60, 0, 'p', 900); check(r == 'punch', f'lange laufen + 👊 = Schlag ({r})')
        r = await versuch(-60, 0, 'p'); check(r in ('dash', 'proj'), f'Daumen ◀ + 👊 = eigener Spezialangriff ({r})')
        check(not errs, f'keine JS-Fehler {errs[:2]}')
        await b.close()
    srv.terminate()
asyncio.run(main())
sys.exit(1 if fails else 0)
