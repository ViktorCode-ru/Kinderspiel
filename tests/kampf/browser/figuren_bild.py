"""Bildprüfung der Figuren: jede Figur in jedem Zustand und jedem Angriff zu mehreren Zeitpunkten zeichnen
und mit den gespeicherten Prüfsummen vergleichen (pixelgenau).
  python3 tests/kampf/browser/figuren_bild.py               → vergleichen
  python3 tests/kampf/browser/figuren_bild.py --speichern   → Referenz neu speichern (nur bei gewollter Grafikänderung)
Bei Abweichung: Übersichtsblatt /tmp/figuren_abweichung.png (links alt-Prüfsumme unbekannt → nur neu, markiert)."""
import asyncio, hashlib, json, os, subprocess, sys, time, base64
from playwright.async_api import async_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
REF = os.path.join(ROOT, 'tests', 'kampf', 'referenz', 'figuren_bild.json')
PORT = int(os.environ.get('PORT', 8791))
JS = """(() => {
  const K = __K, out = [], cv = document.createElement('canvas'); cv.width = 120; cv.height = 130; const g = cv.getContext('2d');
  const STATES = ['idle', 'walk', 'crouch', 'block', 'jump', 'hit', 'giveup', 'victory', 'dance', 'read', 'intro_point', 'intro_wag', 'scared'];
  const draw = (ch, setup, tick) => { const f = K.makeFighter(ch, 60, 1, false); f.seed = 0; f.walk = 1.3; setup(f);
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 120, 130); g.setTransform(0.8, 0, 0, 0.8, 12, 0); K.drawFighter(g, f, 0, 150 / (f.sc || 1) * (f.sc || 1), tick); return cv.toDataURL(); };
  for (const ch of Object.keys(K.CHARS)) {
    for (const s of STATES) for (const t of [0, 20, 60]) out.push([`${ch}/${s}/${t}`, draw(ch, f => { f.state = s; f.t = t; f.y = s === 'jump' ? -20 : 0; }, t)]);
    for (const k of Object.keys(K.MOVES)) for (const t of [1, 6, 12, 20, 30]) out.push([`${ch}/${k}/${t}`, draw(ch, f => { f.state = 'attack'; f.move = K.MOVES[k]; f.moveKey = k; f.t = t; f.y = K.MOVES[k].air ? -20 : 0; f.gift = 'kiss'; }, t)]);
  }
  // jedes Kleidungsstück mit festen Farben (Kleiderschrank)
  const LOOK = { hoodie: '#1e88e5', hoodieDark: '#1565c0', pants: '#455a64', pantsDark: '#37474f', shirt: '#ffffff', tie: '#c62828', skirt: '#6a1b9a', scarf: '#fdd835', shoe: '#e53935', sole: '#ffffff' };
  for (const of of ['hoodie', 'tshirt', 'pulli', 'nerd', 'suit', 'vest', 'skirt', 'dress', 'gi']) for (const s of ['idle', 'walk'])
    out.push([`look/${of}/${s}`, draw('baer', f => { f.state = s; f.t = 10; f.look = { ...LOOK, outfit: of }; }, 10)]);
  // zerreißende Kleidung: jede Stufe für jedes Kleidungsstück, Stufe 3 für jede Figur in eigener Kleidung (auch im Angriff)
  for (const of of ['hoodie', 'tshirt', 'pulli', 'nerd', 'suit', 'vest', 'skirt', 'dress', 'gi']) for (const st of [1, 2, 3]) for (const s of ['idle', 'walk'])
    out.push([`risse/${of}/${st}/${s}`, draw('baer', f => { f.state = s; f.t = 10; f.look = { ...LOOK, outfit: of }; f.schaden = [0, 50, 150, 270][st]; }, 10)]);
  for (const ch of Object.keys(K.CHARS)) for (const [s, k] of [['idle'], ['attack', 'kick'], ['attack', 'punch']])
    out.push([`risse/${ch}/3/${k || s}`, draw(ch, f => { f.state = s; f.t = 8; if (k) { f.move = K.MOVES[k]; f.moveKey = k; } f.schaden = 300; }, 8)]);
  return out;
})()"""
async def main():
    save = '--speichern' in sys.argv
    srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(); ctx = await b.new_context(locale='de-CH')
            await ctx.add_init_script("window.requestAnimationFrame = () => 0;")
            pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto(f'http://localhost:{PORT}/kampf/'); await pg.wait_for_function('window.__K')
            imgs = await pg.evaluate(JS)
            await pg.evaluate("__K.setStil('comic', false)")   # Comic-HD-Stil ebenso absichern
            imgs += [('comic/' + k, v) for k, v in await pg.evaluate(JS)]
            await pg.evaluate("__K.setStil('pixel', false)")
            await b.close()
    finally:
        srv.terminate()
    cur = {k: hashlib.md5(v.encode()).hexdigest()[:12] for k, v in imgs}
    if errs: print('❌ JS-Fehler:', errs[:3]); sys.exit(1)
    if save:
        json.dump(cur, open(REF, 'w'), indent=0, sort_keys=True); print(f'💾 {len(cur)} Figurenbilder gespeichert'); return
    ref = json.load(open(REF))
    bad = [k for k in ref if cur.get(k) != ref[k]]; new = [k for k in cur if k not in ref]
    if bad or new:
        from PIL import Image; import io
        sel = [v for k, v in imgs if k in bad[:40]]
        if sel:
            sheet = Image.new('RGB', (120 * min(10, len(sel)), 130 * ((len(sel) + 9) // 10)), 'white')
            for i, v in enumerate(sel): sheet.paste(Image.open(io.BytesIO(base64.b64decode(v.split(',')[1]))), ((i % 10) * 120, (i // 10) * 130))
            sheet.save('/tmp/figuren_abweichung.png')
        print(f'❌ Figurenbilder: {len(bad)} abweichend, {len(new)} neu, z. B. {(bad or new)[:6]} (Blatt: /tmp/figuren_abweichung.png)'); sys.exit(1)
    print(f'✅ Figurenbilder: {len(cur)} pixelgenau gleich')
asyncio.run(main())
