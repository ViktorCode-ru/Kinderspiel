"""Knöpfe der Spielmodi: Hauptmenü → Modus → Schwierigkeit → Kampf; nach Sieg/Niederlage „Weiter“, „Nochmal“, „Menü“, HUD-🏠."""
import asyncio, os, subprocess, sys, time
from playwright.async_api import async_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
PORT = 8789; fails = []
def check(ok, msg):
    print(('  ✅ ' if ok else '  ❌ ') + msg)
    if not ok: fails.append(msg)
async def main():
    srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 1280, 'height': 800}, locale='de-CH'); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(f'http://localhost:{PORT}/kampf/'); await pg.wait_for_timeout(400)
        await pg.evaluate("window.speechSynthesis && (speechSynthesis.speak = () => {})")
        vis = lambda i: pg.evaluate(f"!document.getElementById('{i}').classList.contains('hidden')")
        async def fight(): await pg.wait_for_function("__K.G && __K.G.phase === 'fight'", timeout=20000); await pg.evaluate("__K.G.ai = () => ({l:0,r:0,u:0,d:0,pP:0,kP:0,xP:0})")
        async def ende(win):
            w = 'true' if win else 'false'
            await pg.evaluate(f"(() => {{ const G = __K.G, [p, c] = G.f, win = {w}; G.wins = win ? [1, 0] : [0, 1]; (win ? c : p).hp = 1; c.x = p.x + 26; c.dir = -1; p.dir = 1; c.state = p.state = 'idle'; __K.forceMove(win ? p : c, 'punch'); }})()")
            await pg.wait_for_function("__K.G.phase === 'end' && __K.G.phaseT > 110", timeout=10000); await pg.keyboard.press('a')
            await pg.wait_for_function(f"!document.getElementById('{'scrWin' if win else 'scrLose'}').classList.contains('hidden')", timeout=10000)
        await pg.click('#profileRow .card >> nth=0')
        # 20 Level
        await pg.click('#btnVsCpu'); check(await vis('scrMode'), '20 Level → Schwierigkeit'); await pg.click('[data-mode=leicht]')
        check(await vis('scrStages'), '→ Levelauswahl'); await pg.click('.st >> nth=0'); await fight()
        await ende(True); check(await vis('scrWin'), 'Sieg → Gewonnen-Bildschirm')
        await pg.click('#btnNext'); await fight(); check(await pg.evaluate('__K.S.stage') == 2, 'Weiter → Level 2')
        await ende(False); check(await vis('scrLose'), 'Niederlage → Nochmal?-Bildschirm')
        await pg.click('#btnRetry2'); await fight(); check(await pg.evaluate('__K.S.stage') == 2, 'Nochmal → wieder Level 2')
        await pg.click('#btnHome'); check(await vis('scrStages'), 'HUD 🏠 → Levelauswahl')
        # Kampagne
        await pg.reload(); await pg.wait_for_timeout(400); await pg.evaluate("window.speechSynthesis && (speechSynthesis.speak = () => {})")
        await pg.click('#profileRow .card >> nth=0')
        await pg.click('#btnCamp'); check(await vis('scrMode'), 'Kampagne → Schwierigkeit'); await pg.click('[data-mode=mittel]')
        check(await vis('scrCamp'), '→ Kampagnen-Karte'); await pg.click('#campGrid .st >> nth=0'); await fight()
        await ende(True); await pg.click('#btnNext'); await fight(); check(await pg.evaluate('__K.S.node') == 1, 'Kampagne: Weiter → Kampf 2')
        await ende(False); await pg.click('#btnStages2'); check(await vis('scrCamp'), 'Kampagne: Menü → Karte')
        check(not errs, f'keine JS-Fehler {errs[:2]}')
        await b.close()
    srv.terminate()
    print('\nALLES OK' if not fails else '\nFEHLER: ' + str(fails))
asyncio.run(main())
