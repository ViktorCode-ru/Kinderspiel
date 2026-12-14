"""Kampf-Aufnahme im Browser.
  python3 tests/kampf/aufnahme_browser.py            → mit den gespeicherten Referenzkämpfen vergleichen
  python3 tests/kampf/aufnahme_browser.py --speichern → Referenzkämpfe neu speichern (nur bewusst!)
Ausgabe: eine Zeile pro Szenario, bei Abweichung das erste abweichende Bild."""
import asyncio, gzip, json, os, subprocess, sys, time
from playwright.async_api import async_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
REF = os.path.join(os.path.dirname(__file__), 'referenz')
PORT = int(os.environ.get('PORT', 8790))

def diff(alt, neu):
    for i, (a, b) in enumerate(zip(alt, neu)):
        if a != b:
            fa, fb = a.split('|'), b.split('|')
            return f'Bild {i + 1}: ' + '; '.join(f'Feld {k}: {x} → {y}' for k, (x, y) in enumerate(zip(fa, fb)) if x != y)[:400]
    if len(alt) != len(neu): return f'Länge {len(alt)} → {len(neu)}'
    return None

async def main():
    save = '--speichern' in sys.argv
    srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1); ok = True
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch()
            ctx = await b.new_context(viewport={'width': 1280, 'height': 800}, locale='de-CH')
            await ctx.add_init_script("window.requestAnimationFrame = () => 0; window.speechSynthesis && (speechSynthesis.speak = () => {});")
            pg = await ctx.new_page(); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto(f'http://localhost:{PORT}/kampf/'); await pg.wait_for_function('window.__K')
            await pg.add_script_tag(url=f'http://localhost:{PORT}/tests/kampf/aufnahme.mjs', type='module'); await pg.wait_for_function('window.AUFNAHME')
            names = await pg.evaluate('AUFNAHME.SZENARIEN.map(s => s.name)')
            os.makedirs(REF, exist_ok=True)
            for i, name in enumerate(names):
                rows = await pg.evaluate(f'AUFNAHME.spiele(__K, AUFNAHME.SZENARIEN[{i}])')
                path = os.path.join(REF, name + '.json.gz')
                end = rows[-1].split('|')
                info = f'{len(rows)} Bilder, Ende: Phase {end[1]}, Runde {end[3]}, Stand {end[4]}'
                if save:
                    with gzip.open(path, 'wt') as fh: json.dump(rows, fh)
                    print(f'💾 {name}: {info}')
                else:
                    with gzip.open(path, 'rt') as fh: ref = json.load(fh)
                    d = diff(ref, rows)
                    print(('✅ ' if not d else '❌ ') + f'{name}: ' + (info if not d else d)); ok = ok and not d
            if errs: print('❌ JS-Fehler:', errs[:3]); ok = False
            await b.close()
    finally:
        srv.terminate()
    sys.exit(0 if ok else 1)
asyncio.run(main())
