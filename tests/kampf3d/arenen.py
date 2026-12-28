"""Phase 8: 3D-Arenen, Kamera, Zuschauer, Ladezeit.
Aufruf: python3 tests/kampf3d/arenen.py   (startet selbst einen Server auf Port 8818; vergleicht die Ladezeit mit dem Stand vor Phase 8)"""
import asyncio, os, subprocess, sys, time
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PORT = 8818; FEHLER = []
def melde(ok, text): print(('✅ ' if ok else '❌ ') + text, flush=True); (None if ok else FEHLER.append(text))
ARENEN = ['schulhof', 'ringerhalle', 'boxring', 'felsen', 'rennbahn', 'dach', 'lehrerzimmer']
V = 'window.__v'
async def laden(b, url, vw=1280, vh=720, touch=False):
    pg = await b.new_page(viewport={'width': vw, 'height': vh}, has_touch=touch); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    t = time.time(); await pg.goto(url); await pg.wait_for_function('window.__v && window.__spiel', timeout=240000); return pg, errs, time.time() - t
async def kopf_frei(pg, wer):   # Kopf unter den Lebensbalken, Füsse im Bild
    return await pg.evaluate(f"""(() => {{ const k = window.__v.{wer}, hud = document.getElementById('hud').getBoundingClientRect(); const [x, y] = window.__kopfPunkt('{wer.replace('B','B')}');
        return {{ kopf: y, hud: hud.bottom, h: innerHeight }}; }})()""")
async def main():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
            for a in ARENEN:
                pg, errs, dt = await laden(b, f'http://localhost:{PORT}/kampf3d/kampf.html?tier=elefant&gegner=gargol&lang=de&shell=1&arena={a}&schule=Test')
                info = await pg.evaluate('window.__arenaInfo()')
                await pg.evaluate(f"window.__halt = true; window.__keinKI = true; {V}.rechne(200); {V}.A.x = -1.2; {V}.B.x = 1.2; {V}.A.vx = {V}.B.vx = 0; {V}.rechne(2); {V}.schritt(1)")
                fr = await pg.evaluate(f"(() => {{ const hud = document.getElementById('hud').getBoundingClientRect().bottom; const kopf = (w) => {{ const k = window.__v[w], v = k.B.HeadTopEnd || k.B.Head; return window.__kopfPunkt(w)[1]; }}; return [kopf('A'), kopf('B'), hud, innerHeight]; }})()")
                await pg.evaluate(f"{V}.A.vy = 6; {V}.A.y = 0.01; {V}.A.setze('luft'); {V}.rechne(14); {V}.schritt(1)")
                sp = await pg.evaluate("window.__kopfPunkt('A')[1]")
                hud = fr[2]; frei = min(fr[0], fr[1], sp) - hud
                melde(info['id'] == a and not errs and frei > 0, f"{a}: gebaut ({info['kinder']} Teile, Grenzen {info['grenzen']}), Köpfe unter den Balken auch im Sprung (Abstand {frei:.0f} px), {dt:.1f} s")
                if a in ('schulhof', 'rennbahn'):
                    try:
                        await pg.wait_for_function('window.__arenaInfo().zuschauer > 0', timeout=120000); z = await pg.evaluate('window.__arenaInfo()')
                        melde(z['zuschauer'] >= 8 and len(set(z['farben'])) >= 5, f"{a}: {z['zuschauer']} Zuschauer mit verschiedenen Farben")
                    except Exception as e: melde(False, f'{a}: Zuschauer laden nicht ({e})')
                await pg.close()
            # Handy quer mit Touch-Knöpfen
            pg, errs, _ = await laden(b, f'http://localhost:{PORT}/kampf3d/kampf.html?tier=elefant&gegner=nashorn&lang=de&shell=1', 844, 390, True)
            await pg.evaluate(f"window.__halt = true; window.__keinKI = true; {V}.rechne(200); {V}.A.x = -1; {V}.B.x = 1; {V}.rechne(2); {V}.schritt(1)")
            k = await pg.evaluate("[window.__kopfPunkt('A')[1], window.__kopfPunkt('B')[1], document.getElementById('hud').getBoundingClientRect().bottom]")
            melde(min(k[0], k[1]) > k[2] and not errs, f'Handy quer: Köpfe unter den Balken ({min(k[0], k[1]):.0f} > {k[2]:.0f} px)')
            await pg.close()
            # Ladezeit: gegen den Stand vor Phase 8 (Commit 9ffb3dd), je zweimal, Bestwert
            alt = '/tmp/kinderspiel_alt'
            if not os.path.exists(alt): subprocess.run(['git', 'worktree', 'add', '-f', alt, '9ffb3dd'], cwd=ROOT, capture_output=True)
            srv2 = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT + 1)], cwd=alt, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
            try:
                z = {'alt': [], 'neu': []}
                for _ in range(2):
                    for name, port in (('alt', PORT + 1), ('neu', PORT)):
                        pg, errs, dt = await laden(b, f'http://localhost:{port}/kampf3d/kampf.html?tier=baer&gegner=lama&lang=de&shell=1'); z[name].append(dt); await pg.close()
                a0, n0 = min(z['alt']), min(z['neu'])
                melde(n0 < a0 + 0.5, f'Ladezeit bis Kampfstart: vorher {a0:.1f} s, jetzt {n0:.1f} s (Ziel: höchstens 0,5 s länger)')
            finally: srv2.terminate()
            await b.close()
    finally: srv.terminate()
    print('ALLES GRÜN' if not FEHLER else f'{len(FEHLER)} FEHLER'); sys.exit(1 if FEHLER else 0)
asyncio.run(main())
