"""Kombo-Register (kampf3d/kombos.js): gleiche Tastenbelegung wie vorher, jede Kombo per Taste auslösbar,
Texte in 5 Sprachen, Freischalten mit Sternen, neue Kombo mit einem Eintrag. Server auf 8813 nötig."""
import asyncio, json, sys
FEHLER = []
def melde(ok, t): print(('✅ ' if ok else '❌ ') + t, flush=True); (None if ok else FEHLER.append(t))
from playwright.async_api import async_playwright

# Die Belegung vor dem Register (aus kampf.html, Stand 27.12.2026), als Vergleich
ALT = r"""
const DUCK = { ringer: ['d_ringer_f', 'd_ringer_t'], kickboxer: ['d_kick_f', 'd_kick_t'], kungfu: ['d_kf_f', 'd_kf_t'], flitzer: ['d_fl_f', 'd_fl_t'], luft: ['d_lu_f', 'd_lu_t'] };
function alt(STIL, k, h, vorn, hinten, unten, duck, luft, zuletzt, nah) {
  if ((unten || duck) && !luft) return DUCK[STIL][k === 'p' ? 0 : 1];
  if (luft) return k === 'p' ? 'hammer' : unten ? 'bombe' : 'airkick';
  return ({
    ringer: () => k === 'p' ? (h.up ? 'heben' : vorn ? 'umarmung' : hinten ? 'ansturm' : zuletzt.endsWith('ppp') ? 'sumo' : nah ? 'wurf' : null) : (h.up ? 'erdbeben' : zuletzt.endsWith('kkk') ? 'stampfer' : vorn ? 'beinfang' : hinten ? 'wuchtwurf' : null),
    kickboxer: () => k === 'p' ? (vorn ? 'geweih' : null) : (h.up ? 'axtkick' : hinten ? 'huftritt' : vorn ? 'weitsprung' : zuletzt.endsWith('kkk') ? 'doppeltritt' : null),
    kungfu: () => k === 'p' ? (vorn ? 'kralle' : hinten ? 'ausweichen' : zuletzt.endsWith('ppp') ? 'krallenwirbel' : null) : (h.up ? 'kranich' : zuletzt.endsWith('kkk') ? 'faechertritt' : null),
    flitzer: () => k === 'p' ? (vorn ? 'durchtauchen' : hinten ? 'kitzeln' : zuletzt.endsWith('ppp') ? 'flitzhagel' : null) : (h.up ? 'eingraben' : null),
    luft: () => k === 'p' ? (h.up ? 'schweben' : hinten ? 'fluegelschlag' : zuletzt.endsWith('ppp') ? 'luftwirbel' : null) : (h.up ? 'sturzflug' : null),
  })[STIL]();
}"""
VERGLEICH = ALT + r"""
const R = await import('/kampf3d/kombos.js'); let n = 0, falsch = [];
for (const STIL of ['ringer', 'kickboxer', 'kungfu', 'flitzer', 'luft']) for (const k of ['p', 'k'])
 for (let m = 0; m < 64; m++) { const up = !!(m & 1), vorn = !!(m & 2), hinten = !!(m & 4), unten = !!(m & 8), duck = !!(m & 16), luft = !!(m & 32);
  for (const zuletzt of ['', 'p', 'pp', 'ppp', 'kpp', 'k', 'kk', 'kkk', 'pkkk', 'pk']) for (const nah of [false, true]) {
   n++; const a = alt(STIL, k, { up }, vorn, hinten, unten, duck, luft, zuletzt + k, nah);
   const geduckt = (unten || duck) && !luft;
   const b = R.waehle({ stil: STIL, knopf: k, hoch: up, vorn, hinten, unten: geduckt || (luft && unten), luft, folge: zuletzt + k, nah, sterne: null });
   if ((b ? b.id : null) !== a) falsch.push([STIL, k, m, zuletzt, nah, a, b && b.id]); } }
return { n, falsch: falsch.slice(0, 8), anzahl: falsch.length };"""

TIER = {'ringer': 'baer', 'kickboxer': 'lama', 'kungfu': 'luchs', 'flitzer': 'ratte', 'luft': 'gargol'}
NEU = """
KOMBOS.push({ id: 'testwirbel', stil: 'kungfu', eingabe: 'pkp', ab: 0, art: 'kombo',
  name: { de: 'Testwirbel', en: 'Test Spin', fr: 'Tourbillon test', it: 'Giro di prova', ru: 'Пробный вихрь' },
  kurz: { de: '👊 🦶 👊', en: '👊 🦶 👊', fr: '👊 🦶 👊', it: '👊 🦶 👊', ru: '👊 🦶 👊' },
  zug: { teile: [['wirbel', 0.25, 1.9]], treffer: [[0, 0.5, 5], [0, 0.85, 5]], start: 0.25, abstand: 0.9, glieder: ['LeftHand', 'RightHand'] } });
"""

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width': 900, 'height': 560}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        V = 'window.__v'
        # 1) Gleiche Belegung wie vorher
        await pg.goto('http://localhost:8813/kampf3d/kombos.js')
        r = await pg.evaluate('async () => {' + VERGLEICH + '}')
        melde(r['anzahl'] == 0, f"Register wählt bei {r['n']} Tasten-Lagen denselben Zug wie vorher {r['falsch']}")
        # 2) Texte und Felder
        t = await pg.evaluate("""async () => { const R = await import('/kampf3d/kombos.js'); const L = ['de','en','fr','it','ru'], f = [], ids = new Set();
          for (const k of R.KOMBOS) { if (ids.has(k.id)) f.push('doppelt ' + k.id); ids.add(k.id);
            for (const s of L) { if (!k.name[s]) f.push(k.id + ' name ' + s); if (!k.kurz[s]) f.push(k.id + ' kurz ' + s); }
            if (!['grund', 'kombo'].includes(k.art)) f.push(k.id + ' art'); if (typeof k.ab !== 'number') f.push(k.id + ' ab'); R.eingabeTeile(k.eingabe); R.tastenText(k); }
          for (const s of Object.keys(R.STIL_NAMEN)) for (const l of L) if (!R.STIL_NAMEN[s][l]) f.push('stil ' + s + ' ' + l);
          if (R.neuFrei('kungfu', 2, 8).map(k => k.id).join() !== 'kralle,krallenwirbel' || R.neuFrei('kungfu', 8, 8).length) f.push('neuFrei');
          return { n: R.KOMBOS.length, f }; }""")
        melde(not t['f'], f"{t['n']} Einträge mit Namen und Erklärung in 5 Sprachen {t['f'][:5]}")
        # 3) Jede Kombo per Taste im echten Spiel, je Kampfstil
        async def lade(tier, extra=''):
            await pg.goto(f'http://localhost:8813/kampf3d/kampf.html?tier={tier}&gegner=elefant&lang=de{extra}')
            await pg.wait_for_function('window.__v && window.__spiel', timeout=180000)
            await pg.evaluate('window.__halt=true;window.__keinKI=true')
        async def zuruecksetzen(ab=1.4):
            await pg.keyboard.up('ArrowLeft'); await pg.keyboard.up('ArrowRight'); await pg.keyboard.up('ArrowDown'); await pg.keyboard.up('ArrowUp')
            await pg.evaluate(f"{V}.A.trick=null;{V}.B.trick=null;{V}.A.setze('stand');{V}.B.setze('stand');{V}.A.y=0;{V}.A.vy=0;{V}.B.y=0;{V}.A.hp=100;{V}.B.hp=100;{V}.A.x=-{ab/2};{V}.B.x={ab/2};{V}.B.vx=0;{V}.A.vx=0;window.__spiel.kussRunde=false")
            await pg.evaluate(V + '.schritt(70)'); await pg.evaluate(f"{V}.A.x=-{ab/2};{V}.B.x={ab/2};window.__log.length=0")
        async def ausloesen(e):
            if '+' not in e:
                for c in e: await pg.keyboard.press({'p': 'a', 'k': 's'}[c]); await pg.evaluate(V + '.schritt(14)')
                return
            vor, kn = e.split('+'); taste = {'p': 'a', 'k': 's'}[kn]
            if 'L' in vor:
                await pg.keyboard.press('ArrowUp')
                for _ in range(60):
                    await pg.evaluate(V + '.schritt(2)')
                    if await pg.evaluate(V + '.A.y') > 0.35: break
            halten = {'F': 'ArrowRight', 'B': 'ArrowLeft', 'U': 'ArrowUp', 'D': 'ArrowDown'}.get(vor.replace('L', '').replace('N', ''))
            if halten: await pg.keyboard.down(halten); await pg.evaluate(V + '.schritt(2)')
            await pg.keyboard.press(taste)
            if halten: await pg.keyboard.up(halten)
        async def gestartet(n=3):
            await pg.evaluate(V + f'.schritt({n})')
            return [e['zug'] for e in await pg.evaluate("window.__log.filter(e => e.art === 'start' && e.von === 'A')")]
        for stil, tier in TIER.items():
            await lade(tier)
            liste = await pg.evaluate(f"(async () => (await import('/kampf3d/kombos.js')).kombosFuer('{stil}').map(k => [k.id, k.eingabe]))()")
            ok, fehlt, nicht = [], [], []
            for kid, e in liste:
                if not await pg.evaluate(f"window.__trGibt('{kid}')"): fehlt.append(kid); continue
                await zuruecksetzen(0.3 if e.startswith('N') else 1.4)
                await ausloesen(e); z = await gestartet(40 if e.startswith('L') else 3)
                (ok if kid in z else nicht).append(kid if kid in z else f'{kid}({e})→{z}')
            melde(not nicht and not fehlt, f"{stil} ({tier}): {len(ok)} Züge per Taste ausgelöst {nicht} {('fehlt: ' + str(fehlt)) if fehlt else ''}")
        # 4) Freischalten: mit 0 Sternen nur Grundzüge, ab der Schwelle die Kombo
        await lade('luchs', '&sterne=0'); await zuruecksetzen(); await ausloesen('F+p'); z0 = await gestartet()
        await lade('luchs', '&sterne=3'); await zuruecksetzen(); await ausloesen('F+p'); z3 = await gestartet()
        await lade('luchs', '&sterne=3'); await zuruecksetzen(); await ausloesen('ppp'); z3b = await gestartet()
        await lade('luchs', '&sterne=8'); await zuruecksetzen(); await ausloesen('ppp'); z8 = await gestartet()
        melde('kralle' not in z0 and 'kralle' in z3 and 'krallenwirbel' not in z3b and 'krallenwirbel' in z8,
              f'Sterne schalten frei: 0 ⭐ {z0}, 3 ⭐ {z3}, 3 ⭐ ppp {z3b}, 8 ⭐ ppp {z8}')
        await lade('baer', '&sterne=0'); await zuruecksetzen(); await ausloesen('D+k'); zd = await gestartet()
        await zuruecksetzen(); await ausloesen('L+p'); zl = await gestartet(40)
        melde('d_ringer_t' in zd and 'hammer' in zl, f'Grundzüge (Ducken, Sprung) ohne Sterne frei {zd} {zl}')
        # 5) Neue Kombo nur mit einem Eintrag im Register (Bewegung im Feld «zug»)
        async def mit_neu(route):
            r = await route.fetch(); body = await r.text(); await route.fulfill(response=r, body=body + NEU)
        await pg.route('**/kampf3d/kombos.js', mit_neu)
        await lade('luchs'); await zuruecksetzen(); await ausloesen('pkp'); zn = await gestartet()
        hp = await pg.evaluate(V + '.B.hp'); await pg.evaluate(V + '.schritt(120)'); hp2 = await pg.evaluate(V + '.B.hp')
        melde('testwirbel' in zn and hp2 < hp, f'neue Kombo aus einem Eintrag läuft und trifft {zn} ({hp:.0f} → {hp2:.0f})')
        await pg.unroute('**/kampf3d/kombos.js')
        melde(not errs, f'keine Fehler {errs[:3]}')
        await b.close()
    print('ALLES GRÜN' if not FEHLER else f'{len(FEHLER)} FEHLER'); sys.exit(1 if FEHLER else 0)
asyncio.run(main())
