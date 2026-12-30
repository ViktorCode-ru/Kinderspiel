"""Phase 9 (Verteidigung von selbst) und Phase 10 (Kuss abwehren). Server auf 8813 nötig: python3 -m http.server 8813
Prüft: nichts drücken → Abwehr; eine Taste beendet sie; geblockt kommen 20 % durch; Griffe gehen durch;
Kuss-Anlauf wird durch einen Treffer abgewehrt; gegen den gelandeten Kuss hilft Abwehr nicht; die KI schlägt in den Anlauf."""
import asyncio, sys, os
from playwright.async_api import async_playwright
FEHLER = []
def melde(ok, t): print(('✅ ' if ok else '❌ ') + t, flush=True); (None if ok else FEHLER.append(t))
V = 'window.__v'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width': 800, 'height': 500}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8813/kampf3d/kampf.html?tier=luchs&gegner=baer&lang=de&shell=1')
        await pg.wait_for_function('window.__v && window.__spiel', timeout=180000)
        await pg.evaluate('window.__halt=true;window.__keinKI=true;window.__simRunde=()=>{}')   # Rundenende setzt die Figuren nicht zurück
        async def neu(ab=0.85):
            for t in ['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp']: await pg.keyboard.up(t)
            await pg.evaluate("window.__spiel.kussRunde=false;window.__spiel.siege.A=0;window.__spiel.siege.B=0")
            await pg.evaluate(f"{V}.A.trick=null;{V}.B.trick=null;{V}.A.setze('stand');{V}.B.setze('stand');{V}.A.hp=100;{V}.B.hp=100;{V}.A.meter=0;{V}.B.meter=0;{V}.A.kissHit=true;{V}.B.kissHit=true;{V}.A.vx={V}.B.vx={V}.A.schub={V}.B.schub=0;window.__spiel.ende=false")
            await pg.evaluate(f"{V}.A.x=-{ab/2};{V}.B.x={ab/2};{V}.rechne(60)"); await pg.evaluate(f"{V}.A.x=-{ab/2};{V}.B.x={ab/2};{V}.A.vx={V}.B.vx={V}.A.schub={V}.B.schub=0;window.__log.length=0")
        anz = lambda art, von: pg.evaluate(f"window.__log.filter(e=>e.art==='{art}'&&e.von==='{von}').length")
        async def jabAufA(halten=None):   # B schlägt A, A hält dabei evtl. eine Taste; Rückgabe (Schaden, Block)
            await neu()
            if halten: await pg.keyboard.down(halten)
            await pg.evaluate("window.__starte('B','jab')"); hp = 100
            for _ in range(40):
                await pg.evaluate(V + '.rechne(1)')
                if halten == 'ArrowRight': await pg.evaluate(f"{V}.A.x=-0.425;{V}.B.x=0.425")   # hingehen, aber am Platz bleiben
                if await anz('treffer', 'B') or await anz('block', 'A'): break
            await pg.evaluate(V + '.rechne(3)')
            if halten: await pg.keyboard.up(halten)
            return 100 - await pg.evaluate(V + '.A.hp'), await anz('block', 'A')
        # ---- Phase 9 ----
        if not os.environ.get('NUR10'):
            await neu(); await pg.evaluate(V + '.rechne(15)')
            melde(await pg.evaluate("window.__istBlock('A')"), 'Nichts drücken (0,25 s): die Figur verteidigt sich von selbst')
            melde(not await pg.evaluate("window.__istBlock('B')"), 'Der Computer-Gegner blockt nicht von selbst (nur nach seiner Stärke)')
            await pg.keyboard.down('ArrowRight'); await pg.evaluate(V + '.rechne(2)')
            melde(not await pg.evaluate("window.__istBlock('A')"), '▶ gedrückt: keine Abwehr (die Figur geht)')
            await pg.keyboard.up('ArrowRight'); await pg.evaluate(V + '.rechne(5)')
            melde(not await pg.evaluate("window.__istBlock('A')"), 'gleich nach dem Loslassen noch keine Abwehr (erst nach 0,2 s)')
            await pg.evaluate(V + '.rechne(10)'); melde(await pg.evaluate("window.__istBlock('A')"), '… und nach 0,2 s wieder Abwehr')
            await pg.keyboard.press('a'); await pg.evaluate(V + '.rechne(1)')
            melde(not await pg.evaluate("window.__istBlock('A')"), '👊 drücken beendet die Abwehr sofort')
            await neu(); await pg.keyboard.down('ArrowDown'); await pg.evaluate(V + '.rechne(16)')
            z = await pg.evaluate(V + '.A.zustand'); melde(z == 'duck' and await pg.evaluate("window.__istBlock('A')"), f'Ducken ohne weitere Taste = Abwehr unten ({z})')
            await pg.keyboard.up('ArrowDown'); await pg.evaluate(V + '.rechne(5)')
            voll, bl0 = await jabAufA('ArrowRight'); geb, bl1 = await jabAufA()
            melde(bl0 == 0 and voll > 0, f'Beim Hingehen trifft der Schlag voll (Schaden {voll:.2f})')
            melde(bl1 >= 1 and abs(geb / voll - 0.2) < 0.03, f'Stehen geblieben: Schlag geblockt, es kommen {100 * geb / max(voll, 1e-9):.0f} % durch (Soll 20 %)')
            await neu(); await pg.evaluate(V + '.A.hp=1.5'); await pg.evaluate("window.__starte('B','cross')"); await pg.evaluate(V + '.rechne(60)')
            melde(await pg.evaluate(V + '.A.hp') >= 1 and await pg.evaluate(V + ".A.zustand") != 'ko', 'Ein geblockter Schlag macht nie K.o.')
            await neu(0.6); await pg.evaluate("window.__starte('B','wurf')"); await pg.evaluate(V + '.rechne(90)')
            melde(await anz('block', 'A') == 0 and (await anz('treffer', 'B') >= 1 or await pg.evaluate(V + '.A.hp') < 100), 'Würfe gehen durch die Abwehr von selbst durch')
        # ---- Phase 10 ----
        await neu(0.9); await pg.evaluate(f"{V}.B.meter=0;{V}.B.kissHit=false;window.__starte('B','kuss')"); anl = 0
        for i in range(60):
            await pg.evaluate(V + '.rechne(1)')
            if not await pg.evaluate("window.__kussImAnlauf('B')"): break
            anl += 1
        melde(0.3 <= anl / 60 <= 0.9, f'Der nahe Kuss hat einen sichtbaren Anlauf ({anl / 60:.2f} s)')
        # Schlag in den Anlauf
        await neu(0.9); await pg.evaluate(f"{V}.B.meter=0;{V}.B.kissHit=false;window.__starte('B','kuss')"); await pg.evaluate(V + '.rechne(4)')
        await pg.evaluate("window.__starte('A','jab')"); await pg.evaluate(V + '.rechne(90)')
        ab = await anz('kussAbgewehrt', 'B'); m = await pg.evaluate(V + '.B.meter'); sA = await pg.evaluate('window.__spiel.siege.B')
        melde(ab == 1 and m == 50 and sA == 0, f'Schlag in den Anlauf wehrt den Kuss ab (abgewehrt {ab}, Leiste {m}, Runde nicht verloren)')
        if not ab: print(await pg.evaluate(f"[{V}.A.x,{V}.B.x,{V}.A.zustand,{V}.B.zustand]")); print(await pg.evaluate("JSON.stringify(window.__log.slice(0,12))"))
        melde(await pg.evaluate(V + '.B.zustand') in ('stand', 'taumeln') and not await pg.evaluate(V + '.B.trick'), 'Der Küsser taumelt kurz und kann danach normal weiter')
        # Abwehr hilft gegen den gelandeten Kuss nicht
        await neu(0.9); await pg.evaluate(f"{V}.A.x=-50"); await pg.evaluate(V + '.rechne(1)'); await pg.keyboard.down('ArrowLeft'); await pg.evaluate(V + '.rechne(15)')   # an der Wand: blocken ohne wegzulaufen
        await pg.evaluate(f"{V}.B.x={V}.A.x+0.9;{V}.B.meter=0;{V}.B.kissHit=false;window.__starte('B','kuss')")
        for _ in range(120):
            await pg.evaluate(V + '.rechne(1)')
            if await pg.evaluate(V + '.B.kissHit'): break
        await pg.keyboard.up('ArrowLeft')
        melde(await pg.evaluate(V + '.B.kissHit') and await anz('block', 'A') == 0, 'Blocken (◀ halten) hilft gegen den nahen Kuss nicht')
        # Treffer nach dem Kontakt unterbricht nicht mehr
        await neu(0.9); await pg.evaluate(f"window.__spiel.siege.B=0;{V}.B.meter=0;{V}.B.kissHit=false;window.__starte('B','kuss')")
        for _ in range(120):
            await pg.evaluate(V + '.rechne(1)')
            if not await pg.evaluate("window.__kussImAnlauf('B')"): break
        await pg.evaluate("window.__starte('A','jab')"); await pg.evaluate(V + '.rechne(90)')
        melde(await anz('kussAbgewehrt', 'B') == 0, 'Nach dem Anlauf ist der Schmatzer standfest (kein Abwehren mehr)')
        # KI schlägt in den Anlauf: schwer oft, leicht selten
        async def kiAbwehr(s, n=10):
            ok = los = 0
            for i in range(n):
                await pg.evaluate('window.__keinKI=true'); await neu(0.9)
                if not await pg.evaluate(f"window.__setzeKI({s},0);window.__keinKI=false;{V}.B.denk=0.8;{V}.A.meter=0;{V}.A.kissHit=false;window.__starte('A','kuss')"): continue
                los += 1; await pg.evaluate(V + '.rechne(70)'); ok += 1 if await anz('kussAbgewehrt', 'A') else 0
            await pg.evaluate('window.__keinKI=true'); return ok / max(los, 1)
        leicht, schwer = await kiAbwehr(0.1), await kiAbwehr(1.2, 20)
        melde(0.15 <= schwer <= 0.65 and leicht <= 0.3 and schwer > leicht, f'KI wehrt Küsse im Anlauf ab: Leicht {leicht:.0%}, Schwer {schwer:.0%}')
        melde(not errs, f'keine Skriptfehler {errs[:2]}')
        await b.close()
    print('\nALLES GRÜN' if not FEHLER else f'\n{len(FEHLER)} FEHLER'); sys.exit(1 if FEHLER else 0)
asyncio.run(main())
