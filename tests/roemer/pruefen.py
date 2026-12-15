"""Alle Prüfungen von Römer-Alarm, schnellste zuerst. Bricht bei der ersten roten ab.
  python3 tests/roemer/pruefen.py            alles (~2 min)
  python3 tests/roemer/pruefen.py --bis 2    nur Daten + Spielregeln (~1 s)
  python3 tests/roemer/pruefen.py --nur balance"""
import os, subprocess, sys, time
HERE = os.path.dirname(os.path.abspath(__file__)); P = lambda n: os.path.join(HERE, n)
TESTS = [('daten', ['node', P('daten.mjs')]), ('kern', ['node', P('kern.mjs')]), ('balance', ['node', P('balance.mjs'), '14']), ('browser', [sys.executable, P('browser.py')])]
a = sys.argv[1:]
if '--nur' in a: TESTS = [t for t in TESTS if t[0] in a[a.index('--nur') + 1:]]
elif '--bis' in a: TESTS = TESTS[:int(a[a.index('--bis') + 1])]
for name, cmd in TESTS:
    t = time.time(); r = subprocess.run(cmd, capture_output=True, text=True); out = r.stdout + r.stderr
    print(('✅' if r.returncode == 0 else '❌'), name, f'({time.time() - t:.0f} s)')
    if r.returncode or '--nur' in a: print('\n'.join('   ' + l[:220] for l in out.splitlines()[-25:]))
    if r.returncode: sys.exit(1)
