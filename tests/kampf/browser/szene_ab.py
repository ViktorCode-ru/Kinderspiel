"""A/B-Bildvergleich des ganzen Spielbilds (Hintergrund, Zuschauer, Figuren, Effekte, Anzeige):
veröffentlichter Stand (git main) gegen Arbeitsstand – gleicher Kampf, fester Zufall, feste Zeit, Bilder müssen identisch sein.
  python3 tests/kampf/browser/szene_ab.py [git-ref]      (Standard: main)   ·   Umgebung STIL=comic → Arbeitsstand im Comic-Stil (nur Ansicht)"""
import asyncio, hashlib, os, subprocess, sys, time, base64
from playwright.async_api import async_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
REF = sys.argv[1] if len(sys.argv) > 1 else 'main'
INIT = """
(() => { let a = 12345; Math.random = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  let T = 0; performance.now = () => T; window.__tick = () => { T += 17; window.__loop && window.__loop(T); };
  window.requestAnimationFrame = cb => { window.__loop = cb; return 0; };
  window.speechSynthesis && (speechSynthesis.speak = () => {}); })();"""
FRAMES = [5, 60, 130, 200, 260, 330, 420, 520, 640, 760, 900]
async def shots(port, folder):
    srv = subprocess.Popen(['python3', '-m', 'http.server', str(port)], cwd=folder, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(); ctx = await b.new_context(viewport={'width': 1200, 'height': 675}, device_scale_factor=1, locale='de-CH')
            await ctx.add_init_script(INIT + ';window.__ohneGriffe = true; window.__ohneRisse = true;'); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto(f'http://localhost:{port}/kampf/')
            for _ in range(100):   # eigene Warteschleife: die Seitenuhr ist für feste Spielzeit angehalten
                if await pg.evaluate('!!(window.__K && window.__loop)'): break
                await pg.wait_for_timeout(100)
            if os.environ.get('STIL') and folder == ROOT: await pg.evaluate(f"__K.setStil && __K.setStil('{os.environ['STIL']}')")
            await pg.evaluate("""(() => { const K = __K; K.save.p.AB = { baer: { monster: { unlocked: 20, stars: { 1: 3, 2: 3, 3: 3, 4: 3, 5: 3, 6: 3, 7: 3, 8: 3, 9: 3, 10: 3 } } } };
              Object.assign(K.S, { profile: 'AB', pname: 'AB', ch: 'baer', mode: 'monster', vs: false }); K.startCamp(4); })()""")
            out = []
            for n in range(FRAMES[-1] + 1):
                H = "__K.human"
                key = ['', 'keyR', '', 'keyU', '', 'keyD', ''][(n // 25) % 7]
                await pg.evaluate(f"(() => {{ const h = {H}; h.keyL = h.keyR = h.keyU = h.keyD = 0; {f'h.{key} = 1;' if key else ''} if ({n} % 9 === 0) h.pend.p = 1; if ({n} % 13 === 0) h.pend.k = 1; __tick(); }})()")
                if n in FRAMES: out.append((n, await pg.evaluate("document.getElementById('c').toDataURL()")))
            await b.close()
            return out, errs
    finally:
        srv.terminate()
async def main():
    subprocess.run(['git', 'worktree', 'remove', '--force', '/tmp/ab_alt'], cwd=ROOT, capture_output=True); subprocess.run(['git', 'worktree', 'prune'], cwd=ROOT, capture_output=True)
    subprocess.run(['git', 'worktree', 'add', '--detach', '/tmp/ab_alt', REF], cwd=ROOT, capture_output=True, check=True)
    try:
        alt, e1 = await shots(8795, '/tmp/ab_alt'); neu, e2 = await shots(8796, ROOT)
    finally:
        subprocess.run(['git', 'worktree', 'remove', '--force', '/tmp/ab_alt'], cwd=ROOT, capture_output=True)
    h = lambda u: hashlib.md5(u.encode()).hexdigest()[:10]
    bad = [n for (n, a), (_, b) in zip(alt, neu) if h(a) != h(b)]
    for n, u in neu:
        if n in (260, 640): open(f'/tmp/szene_{n}.png', 'wb').write(base64.b64decode(u.split(',')[1]))
    if e1 or e2: print('❌ JS-Fehler', (e1 + e2)[:3]); sys.exit(1)
    if bad and not os.environ.get('STIL'): print(f'❌ Spielbild: {len(bad)} von {len(neu)} Bildern anders als {REF} (Bilder {bad})'); sys.exit(1)
    print(f'✅ Spielbild: {len(neu)} Bilder identisch mit {REF}' if not bad else f'ℹ️ Stil {os.environ["STIL"]}: Bilder unter /tmp/szene_*.png')
asyncio.run(main())
