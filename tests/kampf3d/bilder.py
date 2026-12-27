"""Fotostudio (Phase 6): rendert jedes Tier mit 3D-Modell als Bild für die Menüs (ganze Figur, Kopf, Jubel).
Aufruf: python3 tests/kampf3d/bilder.py [tier ...]   (Server auf 8813). Ergebnis: kampf3d/daten/bilder/<tier>_<art>.webp
Neues Modell: einmal laufen lassen, die Bilder mit ins Repo legen."""
import asyncio, base64, io, json, os, re, sys
from PIL import Image
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ZIEL = os.path.join(ROOT, 'kampf3d', 'daten', 'bilder')
def tiere_mit_modell():
    import subprocess
    out = subprocess.run(['node', '-e', f"import('{os.path.join(ROOT, 'kampf3d', 'tiere.js')}').then(m => console.log(JSON.stringify(Object.values(m.TIERE).filter(t => t.modell).map(t => t.id))))"], capture_output=True, text=True).stdout
    return json.loads(out)
async def main():
    liste = sys.argv[1:] or tiere_mit_modell(); os.makedirs(ZIEL, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
        for tier in liste:
            pg = await b.new_page(viewport={'width': 512, 'height': 512})
            await pg.goto(f'http://localhost:8813/kampf3d/kampf.html?tier={tier}&gegner={tier}&lang=de&foto=1')
            await pg.wait_for_function('window.__v && window.__foto', timeout=180000)
            for art, gr in [('ganz', 320), ('kopf', 160), ('sieg', 320)]:
                url = await pg.evaluate(f"window.__foto('{art}', {gr})")
                im = Image.open(io.BytesIO(base64.b64decode(url.split(',')[1]))).convert('RGBA')
                bb = im.getbbox()
                if art != 'kopf' and bb: im = im.crop((max(0, bb[0] - 6), max(0, bb[1] - 6), min(im.width, bb[2] + 6), min(im.height, bb[3] + 6)))
                im.save(os.path.join(ZIEL, f'{tier}_{art}.webp'), 'WEBP', quality=86, method=6)
            print(tier, 'ok', flush=True); await pg.close()
        await b.close()
    lj = os.path.join(ZIEL, 'liste.json'); alle = sorted(set(liste) | set(json.load(open(lj)) if os.path.exists(lj) else []))
    json.dump(alle, open(lj, 'w'))
    open(os.path.join(ZIEL, 'liste.js'), 'w').write('// erzeugt von tests/kampf3d/bilder.py: Tiere mit Bildern aus dem 3D-Modell\nexport const BILDER_LISTE = ' + json.dumps(alle) + ';\n')
asyncio.run(main())
