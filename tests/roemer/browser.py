"""Browser-Prüfung: startet das echte Spiel, klickt sich durch alle Bildschirme, spielt mit dem Computerspieler und
legt ein Übersichtsblatt an (/tmp/roemer_blatt.jpg). Danach: alle Waffen, Figuren, Welten, Sprachen ohne Fehler, Zeichenaufwand."""
import functools, http.server, os, sys, threading, io
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_address[1]}/roemer/'
bilder, fehler = [], []
def ok(b, text):
    if not b and text not in fehler: fehler.append(text); print('❌', text)
VOR = """async (o) => { const B = await import('/tests/roemer/bot.mjs'), R = window.__R, b = B.bot(R.K, 1); let n = 0;
  while (n++ < o.schritte && R.K.G.phase !== 'gewonnen' && R.K.G.phase !== 'verloren' && !(o.karte && R.K.G.phase === 'karte')) { b(); R.K.schritt(); if (n % 60 === 0) R.K.G.ereignisse.length = 0; } return { t: R.K.G.t, n: R.K.G.n, phase: R.K.G.phase, gegner: R.K.G.gegner.length }; }"""
with sync_playwright() as p:
    br = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    def seite(w, h, lang='de'):
        c = br.new_context(viewport={'width': w, 'height': h}, has_touch=True, locale='de-CH'); g = c.new_page(); g.set_default_timeout(60000)
        g.on('pageerror', lambda e: ok(False, f'Fehler auf der Seite: {str(e)[:200]}')); g.on('console', lambda m: ok(False, 'Konsole: ' + m.text[:200]) if m.type == 'error' else None)
        g.on('response', lambda r: ok(r.status < 400, f'{r.status} {r.url}'))
        g.goto(URL + '?lang=' + lang); g.wait_for_function('window.__bereit'); return g
    def foto(g, warte=500): g.wait_for_timeout(warte); bilder.append(g.screenshot(type='jpeg', quality=85))
    g = seite(600, 960)
    tippe = lambda s: g.locator(s).first.click()
    foto(g); tippe('[data-tu=nimm]'); foto(g); tippe('[data-tu=figuren]'); tippe('[data-tu=figur][data-v=baer]'); tippe('[data-tu=farbe][data-v=orange]'); foto(g)
    tippe('[data-tu=menue]'); tippe('[data-tu=verb]'); foto(g, 100); tippe('[data-tu=menue]'); tippe('[data-tu=levels]'); foto(g, 100)
    ok(g.locator('[data-tu=level]:not([disabled])').count() == 1, 'Am Anfang darf nur Level 1 offen sein'); ok(g.locator('[data-tu=endlos]').is_disabled(), 'Endlos muss am Anfang zu sein')
    tippe('[data-tu=level]'); foto(g, 900)
    x0 = g.evaluate('__R.K.G.x'); g.mouse.move(300, 700); g.mouse.down(); g.mouse.move(120, 700, steps=5); g.wait_for_timeout(900); g.mouse.up(); ok(g.evaluate('__R.K.G.ziel') < x0 - 1, 'Wischen bewegt die Truppe nicht')
    r = g.evaluate(VOR, {'schritte': 6000, 'karte': True}); ok(r['phase'] == 'karte', f'Kein Level-Up: {r}'); g.wait_for_selector('.wahl'); foto(g)
    tippe('.wahl'); ok(g.evaluate('__R.K.G.phase') == 'spiel', 'Karte wählen setzt das Spiel nicht fort')
    tippe('#btnPause'); foto(g, 100); t = g.evaluate('__R.K.G.t'); g.wait_for_timeout(400); ok(g.evaluate('__R.K.G.t') == t, 'Pause hält nicht an'); tippe('[data-tu=fortsetzen]')
    r = g.evaluate(VOR, {'schritte': 30000}); ok(r['phase'] == 'gewonnen', f'Level 1 nicht gewonnen: {r}'); g.wait_for_selector('#schirm.ende'); foto(g)
    ok(g.evaluate('__R.profil().muenzen') > 20, 'Keine Münzen bekommen'); ok(g.evaluate("JSON.parse(localStorage['roemer-v1']).profile[0].sterne.leicht1") >= 1, 'Sterne nicht gespeichert')
    tippe('[data-tu=naechstes]'); ok(g.evaluate('__R.K.G.L.nr') == 2, 'Weiter startet nicht Level 2')
    g.reload(); g.wait_for_function('window.__bereit'); ok(g.evaluate('__R.profil().muenzen') > 20 and g.evaluate("__R.profil().figur") == 'baer', 'Spielstand nach Neustart weg')
    # Szenen: verschiedene Welten, Waffen und Bosse mitten im Spiel
    for nr, sek, waffe, figur, farbe in [(3, 41, 'mg', 'soldat', 'blau'), (5, 24, 'streuer', 'pirat', 'rosa'), (7, 30, 'eis', 'ritter', 'gruen'), (12, 52, 'laser', 'astronaut', 'lila'), (8, 24, 'bombe', 'roboter', 'tuerkis')]:
        g.evaluate("([n, f, c]) => { Object.assign(__R.profil(), { figur: f, farbe: c }); __R.held(); __R.starte(n); __R.K.G.n = 30; }", [nr, figur, farbe]); g.evaluate(VOR, {'schritte': sek * 60})
        g.evaluate("(w) => { const G = __R.K.G; if (G.phase === 'karte') __R.K.waehle(G.auswahl[0]); G.waffe = w; G.n = Math.max(G.n, 24); G.ereignisse.length = 0; for (let i = 0; i < 25; i++) __R.K.schritt(); if (G.phase === 'karte') __R.K.waehle(G.auswahl[0]); G.ereignisse.length = 0; }", waffe); foto(g, 700)
        i = g.evaluate('__R.szene.info()'); ok(i['triangles'] < 900000 and i['calls'] < 260, f'Level {nr}: zu viel zu zeichnen ({i["triangles"]} Dreiecke, {i["calls"]} Befehle)'); print(f'   Level {nr}: {i["triangles"] // 1000}k Dreiecke, {i["calls"]} Zeichenbefehle')
    g.context.close()
    for lang in ['ru', 'fr']:
        g = seite(390, 800, lang); tippe('[data-tu=nimm]'); tippe('[data-tu=levels]'); foto(g, 200); g.evaluate("__R.starte(1)"); g.evaluate("__R.S.karten(['feuerrate', 'durch', 'glueck'])"); foto(g)
        ok(g.evaluate("document.documentElement.scrollWidth <= innerWidth"), f'{lang}: Seite breiter als der Bildschirm'); g.context.close()
    g = seite(1200, 800); tippe('[data-tu=nimm]'); foto(g); g.evaluate('__R.starte(4)'); g.evaluate(VOR, {'schritte': 1200}); foto(g); g.context.close(); br.close()
try:
    from PIL import Image
    I = [Image.open(io.BytesIO(b)) for b in bilder]; I = [i.resize((int(i.width * 480 / i.height), 480)) for i in I]; zeilen, x = [[]], 0
    for i in I:
        if x + i.width > 2200: zeilen.append([]); x = 0
        zeilen[-1].append((x, i)); x += i.width + 8
    o = Image.new('RGB', (2200, 488 * len(zeilen)))
    for n, z in enumerate(zeilen):
        for x, i in z: o.paste(i, (x, n * 488))
    o.save('/tmp/roemer_blatt.jpg', quality=88); print('   Übersichtsblatt: /tmp/roemer_blatt.jpg')
except ImportError: pass
print(f'❌ {len(fehler)} Fehler' if fehler else '✅ Browser in Ordnung'); sys.exit(1 if fehler else 0)
