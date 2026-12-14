"""Bildstreifen eines Angriffs oder Zustands – zum Ansehen beim Bauen neuer Tricks (Agenten: Bild mit Read öffnen!).
  python3 tests/kampf/pose_streifen.py salto            → /tmp/pose_salto.png (Bär, Bilder 0 … Ende)
  python3 tests/kampf/pose_streifen.py dance nashorn    → Zustand 'dance' mit Herr Horn
"""
import asyncio, base64, io, os, subprocess, sys, time
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PORT = int(os.environ.get('PORT', 8794))
async def main(name, ch):
    srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(); pg = await b.new_page()
            await pg.add_init_script("window.requestAnimationFrame = () => 0;")
            await pg.goto(f'http://localhost:{PORT}/kampf/'); await pg.wait_for_function('window.__K')
            imgs = await pg.evaluate("""([name, ch]) => { const K = __K, cv = document.createElement('canvas'); cv.width = 130; cv.height = 150; const g = cv.getContext('2d'); const out = [];
              const m = K.MOVES[name], total = m ? Math.min(m.total, 60) : 60;
              for (let i = 0; i < 8; i++) { const t = Math.round(1 + i * (total - 1) / 7), f = K.makeFighter(ch, 55, 1, false); f.seed = 0;
                if (m) { f.state = 'attack'; f.move = m; f.moveKey = name; } else f.state = name; f.t = t;
                const k = 1 / (f.sc || 1); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#e3f2fd'; g.fillRect(0, 0, 130, 150); g.fillStyle = '#9e9e9e'; g.fillRect(0, 136, 130, 14);
                g.setTransform(k, 0, 0, k, 65 - 65 * k, 0); K.drawFighter(g, f, 0, 136 / k, t); out.push([t, cv.toDataURL()]); }
              return out; }""", [name, ch])
            await b.close()
    finally:
        srv.terminate()
    s = Image.new('RGB', (130 * len(imgs), 165), 'white'); d = ImageDraw.Draw(s)
    for i, (t, u) in enumerate(imgs):
        s.paste(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB'), (i * 130, 0)); d.text((i * 130 + 50, 151), f'Bild {t}', fill='black')
    out = f'/tmp/pose_{name}.png'; s.resize((s.width * 2, s.height * 2), Image.NEAREST).save(out); print(out)
asyncio.run(main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else 'baer'))
