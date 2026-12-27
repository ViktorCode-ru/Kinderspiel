"""Phase 2: Blocken, Konter, Losreissen, Abprallen ohne Hängenbleiben, KI wehrt sich, wildes Drücken gewinnt am Ende nicht.
Server auf 8813 nötig: python3 -m http.server 8813"""
import asyncio, sys
from playwright.async_api import async_playwright
FEHLER = []
def melde(ok, t): print(('✅ ' if ok else '❌ ') + t, flush=True); (None if ok else FEHLER.append(t))
V = 'window.__v'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width': 800, 'height': 500}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        async def lade(extra=''):
            await pg.goto('http://localhost:8813/kampf3d/kampf.html?tier=luchs&gegner=baer&lang=de&shell=1' + extra)
            await pg.wait_for_function('window.__v && window.__spiel', timeout=180000)
            await pg.evaluate('window.__halt=true;window.__keinKI=true')
        async def neu(ab=0.9):
            for t in ['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp']: await pg.keyboard.up(t)
            await pg.evaluate(f"{V}.A.trick=null;{V}.B.trick=null;{V}.A.setze('stand');{V}.B.setze('stand');{V}.A.hp=100;{V}.B.hp=100;{V}.A.x=-{ab/2};{V}.B.x={ab/2};{V}.A.meter=0;{V}.B.meter=0;window.__v.B.kiBlock=0")
            await pg.evaluate(V + '.schritt(90)'); await pg.evaluate(f"{V}.A.x=-{ab/2};{V}.B.x={ab/2};window.__log.length=0")
        anz = lambda art, von: pg.evaluate(f"window.__log.filter(e=>e.art==='{art}'&&e.von==='{von}').length")
        await lade()
        # 1) Blocken mit ◀ und Konter
        await neu(); await pg.evaluate(f"{V}.A.x=-50"); await pg.evaluate(V + '.schritt(1)'); await pg.evaluate(f"{V}.B.x={V}.A.x+0.85")   # links an der Wand: Blocken ohne wegzulaufen
        await pg.keyboard.down('ArrowLeft'); await pg.evaluate(V + '.schritt(2)')
        await pg.evaluate("window.__starte('B','jab')")
        for _ in range(30):
            await pg.evaluate(V + '.schritt(1)')
            if await anz('block', 'A'): break
        hp = await pg.evaluate(V + '.A.hp'); bl = await anz('block', 'A'); await pg.keyboard.up('ArrowLeft')
        melde(bl >= 1 and hp > 99, f'◀ halten blockt den Schlag (Block {bl}, Leben {hp:.1f})')
        await pg.keyboard.press('a'); await pg.evaluate(V + '.schritt(30)')
        melde(await anz('konter', 'A') >= 1, 'Treffer direkt nach dem Block ist ein KONTER')
        # 2) Losreissen nach 3 Zügen hintereinander
        await neu(0.7)
        for z in ['jab', 'cross', 'tritt1', 'tritt2', 'jab']:
            await pg.evaluate(f"{V}.A.trick=null;{V}.A.setze('stand');{V}.A.x={V}.B.x-0.7;window.__starte('A','{z}')"); await pg.evaluate(V + '.schritt(16)')
        melde(await anz('losgerissen', 'B') >= 1, 'Nach drei Treffern hintereinander reisst sich der Gegner los')
        # 3) Geblockter Gegner: Spieler drückt weiter und bleibt nie hängen
        await neu(0.8); await pg.evaluate("window.__setzeKI(0, 6)"); haengt = 0
        for i in range(30):
            await pg.keyboard.press('a' if i % 2 else 's'); await pg.evaluate(V + '.schritt(6)')
            haengt += await pg.evaluate(f"{V}.A.zustand==='trick' && !{V}.A.trick ? 1 : 0")
        await pg.evaluate(V + '.schritt(60)'); z = await pg.evaluate(V + '.A.zustand')
        melde(haengt == 0 and z == 'stand' and await anz('block', 'B') >= 1, f'Geblockt und weiter gedrückt: nie hängen geblieben (Block {await anz("block", "B")}, danach {z})')
        # 4) Kuss geht nicht los: Leiste bleibt
        await neu(0.8); await pg.evaluate(f"{V}.A.meter=100;{V}.A.prallBis=1e9")
        await pg.keyboard.press('d'); await pg.evaluate(V + '.schritt(5)')
        melde(await pg.evaluate(V + '.A.meter') == 100, 'Abgeprallt: Kuss-Leiste wird nicht verbraucht')
        await pg.evaluate(f"{V}.A.prallBis=0")
        # 5) Starker Computer blockt und schlägt zurück, schwacher kaum
        for s, name in [(0, 'schwach'), (1, 'stark')]:   # je zwei Durchgänge, damit der Zufall nicht entscheidet
            w = dict(block=0, los=0, treffer=0)
            for _ in range(2):
                await lade(f'&ki={s}'); await pg.evaluate('window.__keinKI=false'); await neu(0.9)
                for i in range(60): await pg.keyboard.press('a'); await pg.evaluate(V + '.schritt(8)')
                for art, nm in (('block', 'block'), ('los', 'losgerissen'), ('treffer', 'treffer')): w[art] += await anz(nm, 'B')
            if s == 0: schwach = w
            else: melde(w['treffer'] >= 6 and w['treffer'] > schwach['treffer'] + 4, f'Starker Computer wehrt sich gegen Dauerdrücken (2 Durchgänge: schwach {schwach}, stark {w})')
        # 6) Simulation: Dauerdrücken am Anfang meist Sieg, am Ende fast nie
        await pg.goto('http://localhost:8813/kampf3d/kampf.html?tier=luchs&gegner=baer&lang=de&sim=1'); await pg.wait_for_function('window.__simulation', timeout=180000)
        leicht = await pg.evaluate("window.__simulation.kaempfe({bot:'faust', runden:6, ki:0, dmgA:1, dmgB:0.55, seed:2})")
        schwer = await pg.evaluate("window.__simulation.kaempfe({bot:'faust', runden:6, ki:0.8, dmgA:1, dmgB:0.83, hpB:1.3, seed:2})")
        wl = sum(r['sieger'] == 'A' for r in leicht); ws = sum(r['sieger'] == 'A' for r in schwer)
        melde(wl >= 5 and ws <= 1, f'Dauerdrücken: Level 1 {wl}/6 gewonnen, Lehrer {ws}/6')
        melde(not errs, f'keine Fehler {errs[:2]}')
        await b.close()
    print('ALLES GRÜN' if not FEHLER else f'{len(FEHLER)} FEHLER'); sys.exit(1 if FEHLER else 0)
asyncio.run(main())
