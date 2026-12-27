"""Trick-Filme (Phase 7): jedes Tier mit 3D-Modell zeigt jeden Zug seines Kampfstils an einer Übungsfigur.
Aufruf: python3 tests/kampf3d/filme.py [tier ...]   (Server auf 8813, dauert lange).
Ergebnis: kampf3d/daten/filme/<tier>_<zug>.webp (kleiner Endlos-Film) und liste.js. Neues Modell oder neue Kombo: neu laufen lassen."""
import asyncio, base64, io, json, os, subprocess, sys
from PIL import Image
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ZIEL = os.path.join(ROOT, 'kampf3d', 'daten', 'filme')
W, H, JEDES, MAX = 216, 126, 4, 170   # Bildgrösse, jeder 4. Spielschritt (15 Bilder/s), höchstens ~2.8 s
def node(js):
    return json.loads(subprocess.run(['node', '--input-type=module', '-e', js], capture_output=True, text=True, cwd=os.path.join(ROOT, 'kampf3d')).stdout)
def plan():
    return node("import {TIERE} from './tiere.js'; import {kombosFuer} from './kombos.js';"
                "console.log(JSON.stringify(Object.values(TIERE).filter(t => t.modell).map(t => [t.id, kombosFuer(t.stil).map(k => [k.id, k.eingabe])])))")
UEBUNG = lambda tier: 'luchs' if tier == 'bock' else 'bock'   # Übungspartner: ein Mitschüler
async def film(pg, tier, zug, eingabe):
    await pg.evaluate("""() => { const v = window.__v; for (const k of [v.A, v.B]) Object.assign(k, { hp: 100, komboZeit: {}, wdh: 0, serie: 0, vx: 0, vy: 0, y: 0, trick: null });
        v.A.setze('stand'); v.B.setze('stand'); v.A.x = -0.55; v.B.x = 0.55; v.A.dir = 1; v.B.dir = -1; v.schritt(40); v.A.x = -0.55; v.B.x = 0.55; v.schritt(2); }""")
    bilder, cx, cy = [], None, 0.0
    async def bild():   # Kamera folgt sanft der Mitte und hebt sich bei hohen Sprüngen
        nonlocal cx, cy
        m, y = await pg.evaluate("(() => { const v = window.__v; return [(v.A.root.position.x + v.B.root.position.x) / 2, v.A.root.position.y]; })()")
        cx = m if cx is None else cx * 0.85 + m * 0.15
        cy = cy * 0.7 + max(0.0, y - 0.3) * 0.8 * 0.3
        u = await pg.evaluate(f"window.__filmBild({W}, {H}, {cx}, {cy})")
        bilder.append(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA'))
    for _ in range(3): await bild(); await pg.evaluate(f"window.__v.schritt({JEDES})")
    if eingabe == 'LD+k':   # Bombe: erst hoch, dann nach unten
        await pg.evaluate("window.__luftZug('airkick'); window.__v.A.geplant = null")
        for _ in range(4): await pg.evaluate(f"window.__v.schritt({JEDES})"); await bild()
    if eingabe in ('L+p', 'L+k'): await pg.evaluate(f"window.__luftZug('{zug}')"); ok = False
    else: ok = await pg.evaluate(f"window.__starte('A', '{zug}') !== false && !!window.__v.A.trick")
    ruhig = 0
    for i in range(MAX // JEDES):
        await pg.evaluate(f"window.__v.schritt({JEDES})"); await bild()
        ok = ok or await pg.evaluate(f"!!(window.__v.A.trick && window.__v.A.trick.tr.id === '{zug}')")
        fertig = await pg.evaluate("!window.__v.A.trick && ['stand', 'duck'].includes(window.__v.A.zustand) && !window.__v.B.trick && ['stand', 'duck'].includes(window.__v.B.zustand)")
        ruhig = ruhig + 1 if fertig else 0
        if ruhig >= 5: break
    for _ in range(3): await pg.evaluate(f"window.__v.schritt({JEDES})"); await bild()
    pfad = os.path.join(ZIEL, f'{tier}_{zug}.webp')
    bilder[0].save(pfad, 'WEBP', save_all=True, append_images=bilder[1:], duration=1000 * JEDES // 60, loop=0, quality=62, method=4, minimize_size=True)
    return ok, len(bilder), os.path.getsize(pfad)
async def main():
    nur = set(sys.argv[1:]); os.makedirs(ZIEL, exist_ok=True)
    alle = plan(); liste = {}
    lj = os.path.join(ZIEL, 'liste.json')
    if os.path.exists(lj): liste = json.load(open(lj))
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
        for tier, zuege in alle:
            if nur and tier not in nur: continue
            pg = await b.new_page(viewport={'width': 600, 'height': 400})
            await pg.goto(f'http://localhost:8813/kampf3d/kampf.html?tier={tier}&gegner={UEBUNG(tier)}&lang=de&foto=1')
            await pg.wait_for_function('window.__v && window.__filmBild && window.__spiel', timeout=240000)
            await pg.evaluate("window.__halt = true; window.__keinKI = true")
            liste[tier] = []
            for zug, eingabe in zuege:
                ok, n, gr = await film(pg, tier, zug, eingabe)
                print(tier, zug, 'ok' if ok else 'NICHT GESTARTET', n, 'Bilder', gr // 1024, 'KB', flush=True)
                if ok: liste[tier].append(zug)
            await pg.close()
            json.dump(liste, open(lj, 'w'))
            open(os.path.join(ZIEL, 'liste.js'), 'w').write('// erzeugt von tests/kampf3d/filme.py: Trick-Filme je Tier\nexport const FILME = ' + json.dumps(liste) + ';\n')
        await b.close()
asyncio.run(main())
