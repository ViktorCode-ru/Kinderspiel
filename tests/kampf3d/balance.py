"""Kampf-Balance (Phase 2): Spieler-Bots gegen den Computer auf mehreren Kampagnen-Stufen, mehrere Tierpaare.
Aufruf: python3 tests/kampf3d/balance.py [runden] [--bots faust,kind] [--json datei]   (Server auf 8813 nötig)
Szenarien wie im Menü: Stärke KI = 2D-Kurve diffT(level, modus) (+0,1 bei Lehrern), Schaden und Leben wie im 2D-Spiel."""
import asyncio, json, sys, argparse, os
PORT = os.environ.get('PORT', '8813')
from playwright.async_api import async_playwright

def diffT(level, mode):
    x = (level - 1) / 19
    return (x * 0.25) ** 0.7 if mode == 'leicht' else (x * 0.6) ** 0.7 if mode == 'mittel' else 0.15 + 0.85 * x ** 0.7
def lerp(a, b, t): return a + (b - a) * t
def kiStaerke(level, mode, boss=False):   # wie kampf3d/main3d.js
    k = max(0, min(1, (level - 1) / 19)) ** 1.3
    s = diffT(level, mode) if mode == 'leicht' else 0.28 + 0.6 * k if mode == 'mittel' else 0.75 + 0.3 * k
    return min(1.3, s + (0.1 if boss else 0))
def szenario(name, mode, level, boss=False):
    t = diffT(level, mode); over = (level - 1) / 19 if mode == 'monster' else 0
    dmgB = (lerp(0.4, 0.55, t) if mode == 'leicht' else lerp(0.55, 0.95, t) if mode == 'mittel' else lerp(0.8, 1.4, t)) * (1 + 0.25 * over)
    return dict(name=name, ki=kiStaerke(level, mode, boss), dmgA={'leicht': 1.2, 'mittel': 1.0}.get(mode, 0.9), dmgB=min(dmgB, 1.2), hpB=(1.3 if boss else 1) * (1 + 0.3 * over))
SZ = [szenario('Leicht Level 1', 'leicht', 1), szenario('Leicht Level 10', 'leicht', 10), szenario('Leicht Level 20 Lehrer', 'leicht', 20, True),
      szenario('Mittel Level 1', 'mittel', 1), szenario('Mittel Level 10', 'mittel', 10), szenario('Mittel Level 20 Lehrer', 'mittel', 20, True),
      szenario('Schwer Level 1', 'monster', 1), szenario('Schwer Level 20 Lehrer', 'monster', 20, True)]
PAARE = [('luchs', 'baer'), ('baer', 'lama'), ('lama', 'luchs'), ('gargol', 'ratte'), ('ratte', 'gargol')]
BOTS = ['faust', 'tritt', 'wechsel', 'zufall', 'kind', 'kombo', 'strategie', 'nichts', 'kuesser']

async def paar(b, tier, gegner, bots, runden, ergebnis):
    pg = await b.new_page(viewport={'width': 320, 'height': 200})
    await pg.goto(f'http://localhost:{PORT}/kampf3d/kampf.html?tier={tier}&gegner={gegner}&lang=de&sim=1')
    await pg.wait_for_function('window.__simulation', timeout=240000)
    for i, sz in enumerate(SZ):
        for bot in bots:
            r = await pg.evaluate(f"window.__simulation.kaempfe({{bot:'{bot}', runden:{runden}, ki:{sz['ki']}, dmgA:{sz['dmgA']}, dmgB:{sz['dmgB']}, hpB:{sz['hpB']}, seed:{7 + i}}})")
            ergebnis.setdefault((i, bot), []).extend(r)
    await pg.close()

async def main():
    ap = argparse.ArgumentParser(); ap.add_argument('runden', nargs='?', type=int, default=10); ap.add_argument('--bots', default=','.join(BOTS))
    ap.add_argument('--paare', type=int, default=len(PAARE)); ap.add_argument('--nur'); ap.add_argument('--json'); a = ap.parse_args()
    bots = a.bots.split(','); erg = {}
    global SZ
    if a.nur: SZ = [z for z in SZ if a.nur.lower() in z['name'].lower()]
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
        paare = PAARE[:a.paare]
        for k in range(0, len(paare), 2):   # zwei Seiten gleichzeitig (zwei Rechenkerne)
            await asyncio.gather(*[paar(b, t, g, bots, a.runden, erg) for t, g in paare[k:k + 2]])
        await b.close()
    print('Siegquote Spieler-Bot (Rundendauer)'.ljust(26) + ''.join(x.ljust(12) for x in bots))
    tab = {}
    for i, sz in enumerate(SZ):
        z = []
        for bot in bots:
            r = erg[(i, bot)]; w = sum(x['sieger'] == 'A' for x in r) / len(r); t = sum(x['zeit'] for x in r) / len(r)
            tab[f"{sz['name']}|{bot}"] = dict(sieg=round(w, 3), zeit=round(t, 1), n=len(r), trA=sum(x['trA'] for x in r) / len(r), trB=sum(x['trB'] for x in r) / len(r),
                                              blockB=sum(x['blockB'] for x in r) / len(r), komboB=sum(x['komboB'] for x in r) / len(r))
            z.append(f'{round(100 * w):3d}% {t:3.0f}s')
        print(sz['name'].ljust(26) + ''.join(x.ljust(12) for x in z))
    if a.json: json.dump(tab, open(a.json, 'w'), indent=1, ensure_ascii=False)
asyncio.run(main())
