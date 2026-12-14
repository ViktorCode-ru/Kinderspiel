import asyncio, subprocess, time, json
from playwright.async_api import async_playwright
import os
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))   # Repository
JS = """([level, mode, smart]) => {
  const K = window.__K; K.S.profile = 'Test'; K.S.ch = 'baer'; K.S.mode = mode; K.S.vs = false;
  K.startMatch(level);
  let res = null, n = 0, myDmg = 0, steps = 0;
  const h = K.human;
  while (n < 60 * 60 * 8) {
    const G = K.G; if (!G || G.phase === 'over') break;
    n++;
    // Spieler: läuft zum Gegner und drückt wild Knöpfe (wie ein Kind)
    if (G.phase === 'fight' && n % 6 === 0) {
      const [p, c] = G.f, d = Math.abs(c.x - p.x);
      h.keyL = h.keyR = h.keyU = h.keyD = 0;
      const fwd = c.x > p.x ? 'keyR' : 'keyL', back = c.x > p.x ? 'keyL' : 'keyR';
      if (d > 40) h[fwd] = 1;
      else {
        const r = Math.random();
        if (smart && c.state === 'attack' && Math.random() < 0.5) h[back] = 1;
        else if (r < 0.45) h.pend.p++; else if (r < 0.8) h.pend.k++; else if (r < 0.9) h[fwd] = 1; else h.keyU = 1;
      }
      if (p.meter >= 100 && d < 34) h.pend.x++;
    }
    K.step();
  }
  const G = K.G;
  return { wins: G ? G.wins : null, frames: n, hp: G ? G.f.map(f => Math.round(f.hp)) : null };
}"""
async def main():
    srv = subprocess.Popen(['python3','-m','http.server','8765'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8765/kampf/'); await pg.wait_for_timeout(500)
        await pg.evaluate("window.speechSynthesis && (window.speechSynthesis.speak = () => {})")
        for mode in ['leicht']:
            for lvl in [13, 20]:
                won = 0; rounds = [0,0]
                for i in range(10):
                    r = await pg.evaluate(JS, [lvl, mode, False])
                    if r['wins']: rounds[0]+=r['wins'][0]; rounds[1]+=r['wins'][1]; won += r['wins'][0] >= 2
                print(f'{mode:7s} Level {lvl:2d}: Spieler gewinnt {won}/10 Kämpfe, Runden {rounds[0]}:{rounds[1]}', flush=True)
        print('ERR', errs[:5])
        await b.close()
    srv.terminate()
asyncio.run(main())
