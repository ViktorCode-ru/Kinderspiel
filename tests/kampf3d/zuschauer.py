"""Zuschauer-Modelle bauen (Phase 8b): je Tier mit 3D-Modell eine vereinfachte Figur (etwa 8000 Dreiecke) in Ruhe-Pose,
zwei Jubel-Posen als Morph-Ziele, kleine Bemalung (256 px) mit Kleider-Maske im Alphakanal, gepackt mit meshopt.
Aufruf: python3 tests/kampf3d/zuschauer.py [tier ...]   (Server auf 8813). Braucht gltf-transform (npm) und Pillow/numpy.
Ergebnis: kampf3d/daten/zuschauer/<tier>.glb und liste.js; Vorschau der Masken in /tmp/zuschauer/."""
import asyncio, base64, io, json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageFilter
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ZIEL = os.path.join(ROOT, 'kampf3d', 'daten', 'zuschauer'); TMP = '/tmp/zuschauer'
POSEN = [['idle', 0.5], ['sieg', 0.9], ['sieg', 0.6]]   # Ruhe, Arme hoch, Muskeln zeigen
def lab(rgb):   # sRGB 0..1 → Lab
    c = np.where(rgb > 0.04045, ((rgb + 0.055) / 1.055) ** 2.4, rgb / 12.92)
    xyz = c @ np.array([[0.4124, 0.2126, 0.0193], [0.3576, 0.7152, 0.1192], [0.1805, 0.0722, 0.9505]]) / np.array([0.9505, 1.0, 1.089])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)
def maske(bild, uv, zone, flipY):
    """Kleidung = Farben, die am Kopf nicht vorkommen (Fell, Haut, Haare, Augen sind am Kopf)."""
    a = np.asarray(bild.convert('RGB'), dtype=np.float32) / 255; H, W = a.shape[:2]
    kopf = uv[zone == 2]; px = np.clip((kopf[:, 0] % 1) * W, 0, W - 1).astype(int); py = np.clip(((1 - kopf[:, 1]) if flipY else kopf[:, 1]) % 1 * H, 0, H - 1).astype(int)
    L = lab(a).reshape(-1, 3); rng = np.random.default_rng(1); probe = L[rng.choice(len(L), 6000, replace=False)]
    z = probe[rng.choice(len(probe), 9, replace=False)]   # k-Mittel über die ganze Bemalung: 9 Farbgruppen
    for _ in range(30):
        nr = np.argmin(((probe[:, None, :] - z[None]) ** 2).sum(-1), 1)
        z = np.array([probe[nr == i].mean(0) if (nr == i).any() else z[i] for i in range(len(z))])
    gruppe = lambda X: np.argmin(((X[:, None, :] - z[None]) ** 2).sum(-1), 1)
    kopfAnteil = np.bincount(gruppe(lab(a[py, px])), minlength=len(z)) / len(px)
    alleAnteil = np.bincount(gruppe(L), minlength=len(z)) / len(L)
    kleid = (kopfAnteil < 0.15 * alleAnteil) & (alleAnteil > 0.01) & (z[:, 0] > 8)   # kommt am Kopf (fast) nicht vor, ist nicht fast schwarz
    m = kleid[gruppe(L)].reshape(H, W).astype(np.uint8) * 255
    return Image.fromarray(m).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(1.2))
def b64(a): return base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
async def main():
    os.makedirs(ZIEL, exist_ok=True); os.makedirs(TMP, exist_ok=True)
    js = "import {TIERE} from './tiere.js'; console.log(JSON.stringify(Object.values(TIERE).filter(t => t.modell).map(t => t.id)))"
    alle = json.loads(subprocess.run(['node', '--input-type=module', '-e', js], capture_output=True, text=True, cwd=os.path.join(ROOT, 'kampf3d')).stdout)
    nur = set(sys.argv[1:]) or set(alle); fertig = []
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
        for t in alle:
            if t not in nur: continue
            pg = await b.new_page(viewport={'width': 400, 'height': 400})
            await pg.goto(f'http://localhost:8813/kampf3d/kampf.html?tier={t}&gegner={t}&lang=de&foto=1')
            await pg.wait_for_function('!!(window.__v && window.__zuschauerBacken)', timeout=240000)
            d = await pg.evaluate(f'window.__zuschauerBacken({json.dumps(POSEN)})'); await pg.close()
            N = d['N']; uv = np.frombuffer(base64.b64decode(d['uv']), dtype=np.float32).reshape(N, 2); zone = np.frombuffer(base64.b64decode(d['zone']), dtype=np.float32)
            bild = Image.open(io.BytesIO(base64.b64decode(d['bild'].split(',')[1]))).convert('RGB')
            m = maske(bild, uv, zone, d['flipY'])
            klein = bild.resize((256, 256), Image.LANCZOS); klein.putalpha(m.resize((256, 256), Image.LANCZOS))
            tex = f'{TMP}/{t}.webp'; klein.save(tex, 'WEBP', quality=82, alpha_quality=60)
            vor = Image.new('RGB', (512, 256)); vor.paste(bild.resize((256, 256)), (0, 0)); vor.paste(Image.merge('RGB', [m.resize((256, 256))] * 3), (256, 0)); vor.save(f'{TMP}/{t}_maske.png')
            json.dump({'N': N, 'posen': d['posen'], 'uv': d['uv'], 'index': d['index'], 'textur': tex}, open(f'{TMP}/{t}.json', 'w'))
            roh = f'{TMP}/{t}_roh.glb'; r = subprocess.run(['node', os.path.join(ROOT, 'kampf3d', 'werkzeug', 'zuschauer_bauen.mjs'), f'{TMP}/{t}.json', roh, '8000'], capture_output=True, text=True)
            if r.returncode: print(t, 'FEHLER', r.stderr[-600:]); continue
            ziel = os.path.join(ZIEL, f'{t}.glb'); subprocess.run(['gltf-transform', 'meshopt', roh, ziel], capture_output=True)
            print(t, r.stdout.strip(), os.path.getsize(ziel) // 1024, 'KB', flush=True); fertig.append(t)
        await b.close()
    vorh = sorted(f[:-4] for f in os.listdir(ZIEL) if f.endswith('.glb'))
    open(os.path.join(ZIEL, 'liste.js'), 'w').write('// erzeugt von tests/kampf3d/zuschauer.py: Tiere mit Zuschauer-Modell\nexport const ZUSCHAUER = ' + json.dumps(vorh) + ';\n')
asyncio.run(main())
