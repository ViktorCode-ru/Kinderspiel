"""Phase 6 + 7: Kämpferbilder aus den 3D-Modellen in den Menüs und Trick-Filme in der Trick-Liste.
Aufruf: python3 tests/kampf3d/bilder_filme.py   (startet selbst einen Server auf Port 8816)"""
import asyncio, json, os, subprocess, sys, time
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PORT = 8816; BASIS = f'http://localhost:{PORT}'
FEHLER = []
def melde(ok, text): print(('✅ ' if ok else '❌ ') + text); (None if ok else FEHLER.append(text))
W = "document.getElementById('kampf3d').contentWindow"
def plan():
    js = ("import {TIERE} from './tiere.js'; import {kombosFuer} from './kombos.js';"
          "console.log(JSON.stringify(Object.values(TIERE).filter(t => t.modell).map(t => [t.id, kombosFuer(t.stil).map(k => k.id)])))")
    return json.loads(subprocess.run(['node', '--input-type=module', '-e', js], capture_output=True, text=True, cwd=os.path.join(ROOT, 'kampf3d')).stdout)
def dateien():
    P = plan(); d = os.path.join(ROOT, 'kampf3d', 'daten')
    fehlt = [f'{t}_{a}' for t, _ in P for a in ('ganz', 'kopf', 'sieg') if not os.path.exists(os.path.join(d, 'bilder', f'{t}_{a}.webp'))]
    melde(not fehlt, f'Bilder für alle {len(P)} Tiere mit 3D-Modell (ganz, Kopf, Jubel) {fehlt[:4]}')
    filme = json.load(open(os.path.join(d, 'filme', 'liste.json')))
    fehlt = [f'{t}:{z}' for t, zs in P for z in zs if z not in filme.get(t, []) or not os.path.exists(os.path.join(d, 'filme', f'{t}_{z}.webp'))]
    n = sum(len(zs) for _, zs in P)
    melde(not fehlt, f'Trick-Filme für alle {n} Züge {fehlt[:6]}')
    gr = sum(os.path.getsize(os.path.join(d, 'filme', f)) for f in os.listdir(os.path.join(d, 'filme')))
    melde(gr < 14e6, f'Filme zusammen {gr / 1e6:.1f} MB')
async def menue(b):
    pg = await b.new_page(viewport={'width': 1000, 'height': 620}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto(BASIS + '/kampf3d/index.html?lang=de'); await pg.wait_for_timeout(2000)
    url = await pg.evaluate("import('/kampf/grafik/szene.js').then(m => [m.portraitQuelle.fn('baer', false), m.portraitQuelle.fn('baer', true), m.portraitQuelle.fn('drache', false)])")
    melde(url[0] and url[0].endswith('baer_ganz.webp') and url[1].endswith('baer_kopf.webp') and url[2] is None, f'Porträts: Bär aus dem 3D-Modell, Drache (ohne Modell) gezeichnet')
    leer = await pg.evaluate("""[...document.querySelectorAll('#profileRow canvas')].map(c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) n += d[i] > 0; return n; })""")
    melde(leer and all(n > 200 for n in leer), f'Profil-Bilder sind gemalt {leer}')
    await pg.click('#profileRow .prof'); await pg.click('#btnVsCpu'); await pg.click('#scrMode [data-mode="mittel"]')
    await pg.click('#scrStages .btnTricks'); await pg.wait_for_timeout(2500)
    info = await pg.evaluate("""(() => { const ims = [...document.querySelectorAll('#comboInfo .zug3d img')];
        return { n: ims.length, geladen: ims.filter(i => i.complete && i.naturalWidth > 0).length, zu: document.querySelectorAll('#comboInfo .zug3d.zu').length,
                 text: document.getElementById('comboInfo').innerText.slice(0, 80) }; })()""")
    melde(info['n'] >= 6 and info['geladen'] == info['n'] and info['zu'] >= 1, f'Trick-Liste: {info["n"]} Filme geladen, {info["zu"]} noch gesperrt')
    await pg.screenshot(path='/tmp/trickliste.png')
    await pg.click('#trickPanel .trickZu'); await pg.click('#stageGrid button')
    for _ in range(120):
        if await pg.evaluate(f"(()=>{{const f=document.getElementById('kampf3d'); return !!(f && f.contentWindow.__spiel)}})()"): break
        await pg.wait_for_timeout(1000)
    await pg.wait_for_timeout(2000)
    await pg.evaluate(W + ".__runde('A')"); await pg.wait_for_timeout(3600)
    await pg.evaluate(W + ".__runde('A')"); await pg.wait_for_timeout(3600)
    sieg = await pg.evaluate("(() => { const i = document.getElementById('siegBild3d'); return !!(i && i.style.display !== 'none' && i.complete && i.naturalWidth > 0 && i.src.endsWith('_sieg.webp')); })()")
    melde(sieg, 'Gewonnen-Bildschirm zeigt die jubelnde 3D-Figur')
    n = await pg.evaluate("window.__d3test.neuFilme(['umarmung', 'heben']); new Promise(r => setTimeout(r, 1500)).then(() => [...document.querySelectorAll('#neuFilm3d img')].filter(i => i.naturalWidth > 0).length)")
    melde(n == 2, f'«Neuer Trick» zeigt die neuen Züge als Film ({n})')
    await pg.screenshot(path='/tmp/sieg3d.png')
    melde(not errs, f'keine Fehler {errs[:2]}')
    await pg.close()
async def zweid(b):   # das 2D-Spiel bleibt, wie es war
    pg = await b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto(BASIS + '/kampf/index.html?lang=de'); await pg.wait_for_timeout(1500)
    fn = await pg.evaluate("import('/kampf/grafik/szene.js').then(m => m.portraitQuelle.fn)")
    melde(fn is None and not errs, '2D-Spiel: Porträts weiter gezeichnet, keine Fehler')
    await pg.close()
async def main():
    dateien()
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
            await menue(b); await zweid(b); await b.close()
    finally: srv.terminate()
    print('ALLES GRÜN' if not FEHLER else f'{len(FEHLER)} FEHLER'); sys.exit(1 if FEHLER else 0)
asyncio.run(main())
