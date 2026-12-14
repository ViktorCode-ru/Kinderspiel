import asyncio, subprocess, time
from playwright.async_api import async_playwright
from PIL import Image
import os
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))   # Repository
PORT = 8765
fails = []
def check(ok, msg):
    print(('  ✅ ' if ok else '  ❌ ') + msg)
    if not ok: fails.append(msg)
LOG = """window.__log = []; clearInterval(window.__iv); window.__iv = setInterval(() => { const G = __K.G; if (!G) return;
  const [p, c] = G.f; const last = __log[__log.length - 1];
  const row = [G.phase, G.phaseT, p.state, c.state, G.bubble ? G.bubble.key : '', document.getElementById('scrWin').classList.contains('hidden') ? '' : 'WIN',
               document.getElementById('scrLose').classList.contains('hidden') ? '' : 'LOSE', G.round];
  if (!last || last.join() !== row.join()) __log.push(row); }, 5)"""
async def new(b):
    ctx = await b.new_context(viewport={'width': 1280, 'height': 800}, locale='de-CH')
    pg = await ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto(f'http://localhost:{PORT}/kampf/'); await pg.wait_for_timeout(400)
    await pg.evaluate("window.speechSynthesis && (speechSynthesis.speak = () => {})")
    await pg.evaluate("(() => { const st = {}; for (let i = 1; i <= 10; i++) st[i] = 3; __K.save.p['Arthur'] = { baer: { mittel: { unlocked: 20, stars: st } } }; __K.save.tricksSeen = {}; })()")
    await pg.click('#profileRow .card >> nth=0'); await pg.click('#btnCamp'); await pg.click('[data-mode=mittel]')
    return ctx, pg, errs
def first(log, cond):
    for r in log:
        if cond(r): return r
    return None

async def main():
    srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        shots = []
        # ---- A) Lehrer-Auftritt ----
        print('A) Auftritt Herr Horn:')
        ctx, pg, errs = await new(b)
        await pg.evaluate(LOG); await pg.evaluate("__K.startCamp(4)")
        await pg.wait_for_function("__K.G.f[1].state === 'intro_point' && __K.G.f[1].t > 30"); await pg.screenshot(path='/tmp/ie_point.png'); shots.append('/tmp/ie_point.png')
        await pg.wait_for_function("__K.G.f[1].state === 'intro_wag' && __K.G.f[1].t > 30"); await pg.screenshot(path='/tmp/ie_wag.png'); shots.append('/tmp/ie_wag.png')
        await pg.wait_for_function("__log.some(r => r[0] === 'fight')", timeout=10000); await pg.wait_for_timeout(100)
        log = await pg.evaluate("__log")
        r1 = first(log, lambda r: r[3] == 'intro_point'); r2 = first(log, lambda r: r[3] == 'intro_wag'); r3 = first(log, lambda r: r[2] == 'scared'); rf = first(log, lambda r: r[0] == 'fight')
        check(r1 and r1[4] == 'in1', f'Lehrer zeigt mit dem Finger + „{r1 and r1[4]}“ ab Bild {r1 and r1[1]}')
        check(r2 and r2[4] == 'in2', f'erhobener Zeigefinger + „{r2 and r2[4]}“ ab Bild {r2 and r2[1]}')
        check(r3 is not None, 'Schüler hat Angst (Schweißtropfen)')
        check(rf and 255 <= rf[1] <= 265, f'Kampf beginnt bei Bild {rf and rf[1]} (≈ 4,3 s)')
        st = await pg.evaluate("[__K.G.f[0].state, __K.G.f[1].state]")
        check(st[0] not in ('scared',) and st[1] not in ('intro_point', 'intro_wag'), f'bei Kampfbeginn normale Haltung {st}')
        # B) Überspringen
        print('B) Überspringen per Tipp:')
        await pg.evaluate(LOG); await pg.evaluate("__K.startCamp(4)")
        await pg.wait_for_function("__K.G.phaseT >= 70"); t0 = time.time(); await pg.keyboard.press('a')
        await pg.wait_for_function("__K.G.phase === 'fight'", timeout=5000); dt = time.time() - t0
        check(dt < 1.2, f'Kampf beginnt {dt:.2f} s nach dem Tippen')
        hp = await pg.evaluate("[__K.G.f[0].state, __K.G.f[0].moveKey]")
        check(hp[0] != 'attack', f'der Überspring-Tipp löst keinen Schlag aus ({hp})')
        # C) Friedrich
        print('C) Auftritt Friedrich:')
        await pg.evaluate(LOG); await pg.evaluate("__K.startCamp(20)")
        await pg.wait_for_function("__log.some(r => r[0] === 'fight')", timeout=10000)
        log = await pg.evaluate("__log")
        keys = [r[4] for r in log if r[4]]
        check('inF1' in keys and 'inF2' in keys, f'Friedrich-Sprüche {sorted(set(keys))}')
        rf = first(log, lambda r: r[0] == 'fight'); check(rf and 295 <= rf[1] <= 305, f'Kampf beginnt bei Bild {rf and rf[1]} (nach Judo-Hinweis)')
        # D) Normaler Kampf ohne Auftritt
        print('D) Normaler Kampf (Streber):')
        await pg.evaluate(LOG); await pg.evaluate("__K.startCamp(1)")
        await pg.wait_for_function("__log.some(r => r[0] === 'fight')", timeout=10000)
        log = await pg.evaluate("__log"); rf = first(log, lambda r: r[0] == 'fight')
        check(rf and 108 <= rf[1] <= 112 and not any(r[4] for r in log) and not any(r[3].startswith('intro') for r in log), f'Intro unverändert (Kampf bei Bild {rf and rf[1]}, keine Sprechblase)')

        # ---- E) Sieg im letzten Durchgang ----
        print('E) Sieg (letzte Runde):')
        await pg.evaluate(LOG)
        await pg.evaluate("(() => { const G = __K.G, [p, c] = G.f; G.ai = () => ({l:0,r:0,u:0,d:0,pP:0,kP:0,xP:0}); G.wins = [1, 0]; c.hp = 1; c.x = p.x + 26; __K.forceMove(p, 'punch'); })()")
        await pg.wait_for_function("__K.G.f[0].state === 'dance' && __K.G.f[1].state === 'read' && __K.G.f[1].t > 60", timeout=8000)
        await pg.screenshot(path='/tmp/ie_win.png'); shots.append('/tmp/ie_win.png')
        await pg.wait_for_function("!document.getElementById('scrWin').classList.contains('hidden')", timeout=10000)
        await pg.wait_for_timeout(900); await pg.screenshot(path='/tmp/ie_winscreen.png'); shots.append('/tmp/ie_winscreen.png')
        log = await pg.evaluate("__log")
        rd = first(log, lambda r: r[2] == 'dance'); rr = first(log, lambda r: r[3] == 'read'); rw = first(log, lambda r: r[5] == 'WIN')
        last_end = max([r[1] for r in log if r[0] == 'end'] or [0])
        check(rd and rd[1] == 45, f'Gewinner tanzt ab Bild {rd and rd[1]}')
        check(rr and 50 <= rr[1] <= 60, f'Verlierer setzt sich und liest ab Bild {rr and rr[1]}')
        check(325 <= last_end <= 331, f'Endszene dauert {last_end} Bilder (≈ 5,5 s)')
        info = await pg.evaluate("[document.getElementById('winInfo').textContent, !document.getElementById('trickDemo').classList.contains('hidden')]")
        check('Neue Tricks' in info[0] and info[1], f'Gewinn-Bildschirm stellt Tricks vor: „{info[0][:90]}…“, Vorführung sichtbar={info[1]}')
        # zweiter Sieg: keine erneute Vorstellung
        await pg.evaluate(LOG); await pg.evaluate("__K.startCamp(1)"); await pg.wait_for_function("__log.some(r => r[0] === 'fight')", timeout=10000)
        await pg.evaluate("(() => { const G = __K.G, [p, c] = G.f; G.ai = () => ({l:0,r:0,u:0,d:0,pP:0,kP:0,xP:0}); G.wins = [1, 0]; c.hp = 1; c.x = p.x + 26; __K.forceMove(p, 'punch'); })()")
        await pg.wait_for_function("__K.G.phase === 'end' && __K.G.phaseT > 110")
        t0 = time.time(); await pg.keyboard.press('a')
        await pg.wait_for_function("!document.getElementById('scrWin').classList.contains('hidden')", timeout=10000)
        check(time.time() - t0 < 0.8, f'Tippen überspringt die Endszene ({time.time() - t0:.2f} s)')
        info = await pg.evaluate("[document.getElementById('winInfo').textContent, document.getElementById('trickDemo').classList.contains('hidden')]")
        check('Trick' not in info[0] and info[1], 'bereits vorgestellte Tricks werden nicht nochmal angekündigt')
        # ---- F) Zwischenrunde: wie bisher ----
        print('F) Zwischenrunde:')
        await pg.evaluate(LOG); await pg.evaluate("__K.startCamp(1)"); await pg.wait_for_function("__log.some(r => r[0] === 'fight')", timeout=10000)
        await pg.evaluate("(() => { const G = __K.G, [p, c] = G.f; G.ai = () => ({l:0,r:0,u:0,d:0,pP:0,kP:0,xP:0}); c.hp = 1; c.x = p.x + 26; __K.forceMove(p, 'punch'); })()")
        await pg.wait_for_function("__K.G.round === 2 && __K.G.phase === 'intro'", timeout=8000)
        log = await pg.evaluate("__log")
        check(any(r[2] == 'victory' for r in log) and not any(r[2] == 'dance' or r[3] == 'read' for r in log), 'Runde 1 endet wie bisher (Siegerpose, kein Buch)')
        last_end = max([r[1] for r in log if r[0] == 'end'] or [0]); check(185 <= last_end <= 191, f'Zwischenrunde dauert {last_end} Bilder wie bisher')
        # ---- G) Niederlage ----
        print('G) Niederlage:')
        await pg.evaluate(LOG)
        await pg.evaluate("(() => { const G = __K.G; G.wins = [0, 1]; })()"); await pg.wait_for_function("__K.G.phase === 'fight'", timeout=8000)
        await pg.evaluate("(() => { const G = __K.G, [p, c] = G.f; G.ai = () => ({l:0,r:0,u:0,d:0,pP:0,kP:0,xP:0}); p.hp = 1; c.x = p.x + 26; c.dir = -1; __K.forceMove(c, 'punch'); })()")
        await pg.wait_for_function("__K.G.f[1].state === 'dance' && __K.G.f[0].state === 'read' && __K.G.f[0].t > 70", timeout=8000)
        await pg.screenshot(path='/tmp/ie_lose.png'); shots.append('/tmp/ie_lose.png')
        await pg.wait_for_function("!document.getElementById('scrLose').classList.contains('hidden')", timeout=10000)
        check(True, 'Computer tanzt, Spieler liest, danach „Nochmal?“-Bildschirm')
        # ---- H) Kuss-K.o. in der letzten Runde ----
        print('H) Kuss in der letzten Runde:')
        await pg.evaluate(LOG); await pg.evaluate("__K.startCamp(1)"); await pg.wait_for_function("__log.some(r => r[0] === 'fight')", timeout=10000)
        await pg.evaluate("(() => { const G = __K.G, [p, c] = G.f; G.ai = () => ({l:0,r:0,u:0,d:0,pP:0,kP:0,xP:0}); G.wins = [1, 0]; p.meter = 100; c.x = p.x + 24; __K.forceMove(p, 'kiss'); })()")
        await pg.wait_for_function("__log.some(r => r[3] === 'read')", timeout=8000)
        log = await pg.evaluate("__log"); rr = first(log, lambda r: r[3] == 'read'); rg = first(log, lambda r: r[3] == 'giveup')
        check(rg and rr and rr[1] >= 80, f'erst „STOPP!“ (ab Bild {rg and rg[1]}), dann Buch ab Bild {rr and rr[1]}')
        check(not errs, f'keine JS-Fehler ({errs[:3]})')
        await ctx.close()
        await b.close()
    srv.terminate()
    ims = [Image.open(s).crop((160, 120, 1120, 740)).resize((480, 310), Image.LANCZOS) for s in shots]
    out = Image.new('RGB', (480 * 3, 310 * 2), 'white')
    for i, im in enumerate(ims): out.paste(im, ((i % 3) * 480, (i // 3) * 310))
    out.save('/tmp/ie_sheet.jpg', quality=85)
    print('\nFEHLER:' if fails else '\nALLES OK', fails)
asyncio.run(main())
