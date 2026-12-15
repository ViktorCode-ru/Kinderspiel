"""Alle Prüfungen des Kampfspiels in Stufen – von schnell nach langsam. Bricht bei der ersten roten Stufe ab.

  python3 tests/kampf/pruefen.py            Stufen 1–3 (Daten, Kern, Browser)          ~5 min
  python3 tests/kampf/pruefen.py --bis 2    nur Daten + Kern ohne Browser                 ~2 s
  python3 tests/kampf/pruefen.py --netz     zusätzlich Mehrspieler (lokal + eigener Server) ~8 min
  python3 tests/kampf/pruefen.py --alles    alles inkl. Leistungsvergleich mit dem veröffentlichten Stand
  python3 tests/kampf/pruefen.py --nur mp_lokal   einzelne Prüfung(en)

Ausgabe: eine Zeile pro Prüfung, nur bei Fehlern die relevanten Zeilen.
Stufe 1 Daten:   Texte in allen Sprachen, Angriffe, Kombos, Tricks, Figuren, Kampagne
Stufe 2 Kern:    Kampf-Aufnahme in Node (Spielkern Bild für Bild wie die Referenz) + jede Kombo aus den Steckbriefen auslösen
Stufe 3 Browser: Kampf-Aufnahme im Browser, Figurenbilder pixelgenau + Tricks, Auftritt/Ende, Kombos/Block, Kampagne, Sprachen, Sprüche, Computergegner
Stufe 4 Netz:    Mehrspieler lokal (Funkloch, Kuss, Revanche), Effekte beim Gast, Server (Trennung, App weg)
Stufe 5 Leistung: Rechenzeit pro Bild alt (main) gegen neu bei gebremstem Prozessor
"""
import os, re, subprocess, sys, time
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
B = lambda n: ['python3', os.path.join(HERE, 'browser', n + '.py')]
STUFEN = [
    ('Daten', [('daten', ['node', os.path.join(HERE, 'daten_pruefen.mjs')])]),
    ('Kern', [('aufnahme_node', ['node', os.path.join(HERE, 'aufnahme_node.mjs')]), ('steckbriefe', ['node', os.path.join(HERE, 'steckbriefe_node.mjs')]), ('griffe', ['node', os.path.join(HERE, 'griffe_node.mjs')]), ('kuss', ['node', os.path.join(HERE, 'kuss_node.mjs')]), ('risse', ['node', os.path.join(HERE, 'risse_node.mjs')])]),
    ('Browser', [('aufnahme_browser', ['python3', os.path.join(HERE, 'aufnahme_browser.py')]), ('figuren_bild', B('figuren_bild')), ('szene_ab', B('szene_ab'))] +
                [(n, B(n)) for n in ['tricks', 'auftritt_ende', 'kombos_block', 'kampagne', 'sprachen_profile', 'sprueche', 'ki_stufen', 'modi_knoepfe', 'tagteam', 'griffe_touch']]),
    ('Netz', [(n, B(n)) for n in ['mp_lokal', 'mp_tagteam', 'mp_vier', 'mp_unterbrechung', 'effekte_gast', 'mp_server', 'mp_server_unterbrechung', 'mp_server_vier']] + [('mp_server_raum', ['node', os.path.join(HERE, 'server_raum.mjs')])]),
    ('Leistung', [('leistung', B('leistung'))]),
]
BAD = re.compile(r'❌|Traceback|Error:|ERR \[(?!\])|FEHLER:')

def server(on):
    """Eigenen Mehrspieler-Server lokal starten (wrangler dev auf Port 8787)."""
    if on:
        p = subprocess.Popen(['npx', 'wrangler', 'dev', '--port', '8787'], cwd=os.path.join(ROOT, 'server'), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        time.sleep(12); return p
    subprocess.run(['pkill', '-f', 'wrangler dev'], capture_output=True)

def run(name, cmd):
    t0 = time.time()
    r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, timeout=900)
    out = (r.stdout + r.stderr).splitlines()
    out = [l for l in out if not re.search(r'agent-proxy|cloudflare\.com|If a host|Allowed domains|Use the Read tool', l)]
    bad = r.returncode != 0 or any(BAD.search(l) for l in out)
    secs = f'{time.time() - t0:.0f} s'
    if not bad:
        summary = next((l for l in reversed(out) if l.startswith('✅')), '') if name in ('daten',) else ''
        print(f'  ✅ {name} ({secs})' + (f' – {summary[2:]}' if summary else ''))
        if name == 'leistung':
            for l in out:
                if 'Rechenzeit' in l: print('     ' + l.strip()[:150])
    else:
        print(f'  ❌ {name} ({secs})')
        hits = [l for l in out if BAD.search(l)] or out[-12:]
        for l in hits[:12]: print('     ' + l[:220])
    return not bad

def main():
    a = sys.argv[1:]
    bis = int(a[a.index('--bis') + 1]) if '--bis' in a else (5 if '--alles' in a else 4 if '--netz' in a else 3)
    nur = a[a.index('--nur') + 1:] if '--nur' in a else None
    ok = True
    for i, (stufe, tests) in enumerate(STUFEN, 1):
        if i > bis and not nur: break
        sel = [t for t in tests if not nur or t[0] in nur]
        if not sel: continue
        print(f'Stufe {i} {stufe}:')
        srv = server(True) if stufe == 'Netz' and any(n.startswith('mp_server') for n, _ in sel) else None
        if stufe == 'Leistung':   # veröffentlichter Stand als Vergleich
            subprocess.run(['git', 'worktree', 'remove', '--force', '/tmp/oldsite'], cwd=ROOT, capture_output=True)
            subprocess.run(['git', 'worktree', 'prune'], cwd=ROOT, capture_output=True)
            ref = 'origin/main' if subprocess.run(['git', 'rev-parse', '--verify', '-q', 'origin/main'], cwd=ROOT, capture_output=True).returncode == 0 else 'main'
            subprocess.run(['git', 'worktree', 'add', '--detach', '/tmp/oldsite', ref], cwd=ROOT, capture_output=True)
        try:
            res = [run(n, c) for n, c in sel]
        finally:
            if srv: server(False)
            if stufe == 'Leistung': subprocess.run(['git', 'worktree', 'remove', '--force', '/tmp/oldsite'], cwd=ROOT, capture_output=True)
        if not all(res): ok = False; print(f'⛔ Stufe {i} rot – Abbruch.'); break
    print('ALLES GRÜN ✅' if ok else 'NICHT GRÜN ❌')
    sys.exit(0 if ok else 1)
main()
