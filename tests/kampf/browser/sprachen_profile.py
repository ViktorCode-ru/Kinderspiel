import os
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))   # Repository
# Übernahme alter Profile + Sprachen + Charakter-Editor
import asyncio, subprocess, time, json
from playwright.async_api import async_playwright
OLD = {"sound": True, "school": "Primarschule Sonnenhalde",
       "p": {"Arthur": {"baer": {"monster": {"unlocked": 5, "stars": {"1": 3, "2": 2, "3": 1, "4": 3}}}}},
       "camp": {"Arthur": {"mittel": {"done": 5, "stars": {"0": 3, "1": 3, "2": 2, "3": 3, "4": 2}}}},
       "unlock": {"Arthur": {"nashorn": True}}, "vs": {"Arthur|Robert": [2, 1], "Robert|Arthur": [1, 2]}}
async def main():
    srv = subprocess.Popen(['python3','-m','http.server','8765'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        # 1) Übernahme alter Spielstände
        ctx = await b.new_context(viewport={'width':1280,'height':800}, locale='de-CH')
        pg = await ctx.new_page(); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8765/kampf/'); await pg.evaluate(f"localStorage.setItem('kampf-v3', {json.dumps(json.dumps(OLD))})")
        await pg.reload(); await pg.wait_for_timeout(600)
        cards = await pg.evaluate("[...document.querySelectorAll('#profileRow .card')].map(c => c.innerText.replace(/\\n/g,' '))")
        print('PROFILE:', cards, '| Sprache:', await pg.evaluate("__K.LANG"))
        await pg.screenshot(path='/tmp/i0_profiles_de.png')
        await pg.click('#profileRow .card >> nth=0'); await pg.wait_for_timeout(200)
        print('Arthur Spielmodus-Titel:', await pg.evaluate("document.getElementById('playTitle').textContent"), '| Siege:', await pg.evaluate("document.getElementById('vsScore').textContent"))
        await pg.click('#btnCamp'); await pg.click('[data-mode=mittel]'); await pg.wait_for_timeout(200)
        print('Kampagne offen bis Kampf:', await pg.evaluate("[...document.querySelectorAll('#campGrid .st')].filter(t=>!t.classList.contains('locked')).length"))
        # 2) Charakter-Editor: Arthur bearbeiten, Herr Horn wählbar (freigeschaltet), Friedrich gesperrt
        await pg.reload(); await pg.wait_for_timeout(400)
        await pg.click('#profileRow .card >> nth=0 >> .edit'); await pg.wait_for_timeout(200)
        await pg.screenshot(path='/tmp/i1_editor.png')
        open_ = await pg.evaluate("[...document.querySelectorAll('#animalRow .card')].filter(c=>!c.classList.contains('locked')).map(c=>c.innerText)")
        print('Wählbare Tiere Arthur:', open_)
        # Grenzfälle Name
        for name in ['', '   ', 'A'*30, '<b>Max</b>', '🐻 Bärli 🐻', 'Анна']:
            await pg.fill('#charName', name); await pg.click('#btnCharOk'); await pg.wait_for_timeout(150)
            vis = await pg.evaluate("!document.getElementById('scrChar').classList.contains('hidden')")
            saved = await pg.evaluate("__K.save.chars[0].name")
            print(f'  Name {name!r:16} → gespeichert: {saved!r}, Editor noch offen: {vis}')
            if not vis: await pg.click('#profileRow .card >> nth=0 >> .edit'); await pg.wait_for_timeout(100)
        await pg.fill('#charName', 'Arthur'); await pg.click('#animalRow .card >> nth=4'); await pg.click('#btnCharOk'); await pg.wait_for_timeout(200)
        print('Arthur ist jetzt:', await pg.evaluate("JSON.stringify(__K.save.chars[0])"))
        # Neuer Charakter anlegen, dann löschen (Sicherheitsabfrage)
        await pg.click('#profileRow .add'); await pg.fill('#charName', 'Lena'); await pg.click('#animalRow .card >> nth=2'); await pg.click('#btnCharOk'); await pg.wait_for_timeout(200)
        print('Nach Neu:', await pg.evaluate("__K.save.chars.map(c=>c.name+':'+c.ch).join(', ')"))
        await pg.click('#profileRow .card >> nth=2 >> .edit'); await pg.click('#btnCharDel'); 
        print('Nach 1. Tipp Löschen:', await pg.evaluate("__K.save.chars.length"), await pg.evaluate("document.getElementById('btnCharDel').textContent"))
        await pg.click('#btnCharDel'); await pg.wait_for_timeout(200)
        print('Nach 2. Tipp Löschen:', await pg.evaluate("__K.save.chars.map(c=>c.name).join(', ')"))
        await pg.reload(); await pg.wait_for_timeout(400)
        print('Nach Neuladen:', await pg.evaluate("__K.save.chars.map(c=>c.name+':'+c.ch).join(', ')"))
        await ctx.close()
        # 3) Alle Sprachen: Bildschirme + abgeschnittene Texte
        for L in ['de', 'en', 'fr', 'it', 'ru', 'ja']:
            ctx = await b.new_context(viewport={'width':1024,'height':600}, locale=L)
            pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(L+': '+str(e)))
            await pg.goto('http://localhost:8765/kampf/'); await pg.wait_for_timeout(500)
            lang = await pg.evaluate("__K.LANG")
            shots = []
            async def check(name):
                over = await pg.evaluate("""[...document.querySelectorAll('.screen:not(.hidden) *')].filter(e => e.offsetParent && e.children.length===0 && e.textContent.trim() && (e.scrollWidth > e.clientWidth + 2) && getComputedStyle(e).overflow !== 'visible').map(e => e.textContent.trim().slice(0,30))""")
                offscreen = await pg.evaluate("""[...document.querySelectorAll('.screen:not(.hidden) button, .screen:not(.hidden) h1, .screen:not(.hidden) h2')].filter(e => { const r = e.getBoundingClientRect(); return e.offsetParent && (r.right > innerWidth + 1 || r.left < -1 || r.bottom > innerHeight + 1); }).map(e => e.textContent.trim().slice(0,20))""")
                shots.append((name, over, offscreen))
            await check('Profile')
            await pg.click('#profileRow .card >> nth=0'); await check('Spielmodus')
            await pg.click('#btnVsCpu'); await check('Stufe')
            await pg.click('[data-mode=monster]'); await check('Level'); await pg.screenshot(path=f'/tmp/i2_levels_{L}.png')
            await pg.click('.st >> nth=0'); await pg.wait_for_timeout(500); await pg.screenshot(path=f'/tmp/i3_fight_{L}.png')
            hud = await pg.evaluate("[document.getElementById('name0').textContent, document.getElementById('name1').textContent, document.getElementById('banner').textContent]")
            print(f'[{L} → {lang}]', 'HUD/Banner:', hud, '| Probleme:', [(n, o, f) for n, o, f in shots if o or f] or 'keine')
            await ctx.close()
        print('ERR', errs[:5])
        await b.close()
    srv.terminate()
asyncio.run(main())
