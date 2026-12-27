import { CAMPAIGN, STAGES } from '../daten/spiel.js';
import { drawFighter } from '../grafik/figur.js';
import { drawBg } from '../grafik/hintergrund.js';
import { STIL, setStil } from '../grafik/stil.js';
import { drawFace, portrait } from '../grafik/szene.js';
import { ANGRIFFE, MOVES, TRICKS, TRICK_KEYS, griffText, zeichen } from '../inhalt/angriffe/index.js';
import { CHARS, ORDER, TEACHERS } from '../inhalt/tiere/index.js';
import { G, S, emit, io, makeFighter, opponentFor, setG, startCamp, startFight, startMatch } from '../kern/kampf.js';
import { campProg, cleanName, persist, prog, save, totalStars, tricksFor, unlocked } from '../kern/speicher.js';
import { T, TX } from '../lang.js';
import { N, netClose, netEnd, netPick, showPlay } from '../netz/netz.js';
import { bankAnzeige } from '../netz/vier.js';
import { MODI, MODUS_LISTE } from './modi/index.js';
import { hasTouch } from './steuerung.js';
import { actx, initAudio, master, say, sfx } from './ton.js';

export function newTricks() {   // noch nicht vorgestellte, aber freigeschaltete Tricks
  save.tricksSeen ??= {};
  const own = tricksFor(S.profile), seen = save.tricksSeen[S.profile] || 0;
  if (own.length <= seen) return [];
  save.tricksSeen[S.profile] = own.length; persist();
  return own.slice(seen);
}
export function announceTricks() {
  if (io.neueTricks3d) {   // 3D-Spiel: neue Kombos aus dem Register, ohne 2D-Vorführung
    const txt = io.neueTricks3d(), info = document.getElementById('winInfo');
    document.getElementById('scrWin').classList.remove('demo'); document.getElementById('trickDemo').classList.add('hidden');
    if (txt) info.textContent = (info.textContent ? info.textContent + '  ' : '') + txt;
    return;
  }
  const list = newTricks(), info = document.getElementById('winInfo'), cv = document.getElementById('trickDemo');
  document.getElementById('scrWin').classList.toggle('demo', list.length > 0);
  if (!list.length) { cv.classList.add('hidden'); return; }
  const tk = TRICK_KEYS[S.mode === 'monster' ? 'normal' : 'leicht'];
  const txt = T(list.length > 1 ? 'tr.newMany' : 'tr.new', { n: list.map(k => T('c.' + k) + ' ' + tk[k]).join(' · ') });
  info.textContent = (info.textContent ? info.textContent + '  ' : '') + txt;
  cv.classList.remove('hidden'); trickDemo(cv, list);
}
// Kleine Vorführung der neuen Tricks mit der eigenen Figur
export let demoRun = 0;
export function trickDemo(cv, list) {
  const run = ++demoRun, g = cv.getContext('2d'), Wd = cv.width, Hd = cv.height, GY = Hd - 10;
  const f = makeFighter(S.ch, 0, 1, false), k0 = 0.8 / f.sc;
  let i = -1, D = null, tick = 0;
  const next = () => {
    i = (i + 1) % list.length; const k = list[i], air = MOVES[k].air;
    D = { k, at: 0, rest: 0, x: 34, y: 0, vy: air ? -6.4 : 0, ph: air ? 'jump' : 'atk' };
  };
  next();
  const frame = () => {
    if (run !== demoRun || cv.classList.contains('hidden') || document.getElementById('scrWin').classList.contains('hidden')) return;
    tick++;
    const m = MOVES[D.k];
    if (D.ph === 'jump') { f.state = 'jump'; f.t = D.at; D.y += D.vy; D.vy += 0.32; if (++D.at >= 8) { D.ph = 'atk'; D.at = 0; } }
    else if (D.ph === 'atk') {
      D.at++; f.state = 'attack'; f.move = m; f.moveKey = D.k; f.t = D.at;
      if (m.air) {
        // dieselben Bewegungsregeln wie im Kampf (Steckbrief: jedesBild / nachLandung)
        const g2 = { t: D.at, vy: D.vy, vx: D.vx ?? 0, dir: 1 }; if (m.jedesBild) m.jedesBild(g2); D.vy = g2.vy; D.vx = g2.vx;
        D.vy += 0.32; D.y += D.vy; D.x += D.vx;
        if (D.y >= 0) { D.y = 0; if (m.nachLandung) { D.k2 = m.nachLandung; D.ph = 'land'; D.at = 0; } else D.ph = 'rest'; }
      } else {
        if (m.dash && D.at >= m.dash[0] && D.at < m.dash[1]) D.x += m.dash[2] * 0.8;
        if (D.at >= m.total) D.ph = 'rest';
      }
    } else if (D.ph === 'land') { D.at++; f.state = 'attack'; f.move = MOVES[D.k2]; f.moveKey = D.k2; f.t = D.at; if (D.at >= MOVES[D.k2].total) D.ph = 'rest'; }
    else { f.state = 'idle'; f.move = null; f.t = D.rest; if (++D.rest > 40) next(); }
    f.x = D.x; f.y = D.y;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, Wd, Hd);
    const K2 = k0 * f.sc, camY = Math.max(0, -D.y * K2 - 18);   // Kamera geht bei Sprüngen mit
    g.setTransform(1, 0, 0, 1, 0, camY);
    g.fillStyle = '#9e9e9e'; g.fillRect(0, GY, Wd, Hd); g.fillStyle = '#bdbdbd'; g.fillRect(0, GY, Wd, 1.5);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(f.x * K2 + 6, GY + 1, 12, 2.6, 0, 0, 7); g.fill();
    g.setTransform(K2, 0, 0, K2, 6, camY);
    drawFighter(g, f, 0, GY / (k0 * f.sc), tick);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.font = 'bold 9px sans-serif'; g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 2.5; g.textAlign = 'left';
    const label = T('c.' + D.k); g.strokeText(label, 4, 11); g.fillText(label, 4, 11);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
// ============================================================
//  Menüs
// ============================================================
export const screens = ['scrProfile', 'scrChar', 'scrPlay', 'scrCamp', 'scrNet', 'scrHost', 'scrJoin', 'scrWait', 'scrNetMsg', 'scrNetEnd', 'scrFighter', 'scrMode', 'scrStages', 'scrBanner', 'scrWin', 'scrLose'];
export function hideAll() { screens.forEach(s => document.getElementById(s).classList.add('hidden')); }
export function show(id) { hideAll(); document.getElementById('trickPanel').classList.add('hidden'); document.getElementById(id).classList.remove('hidden'); }
export let bannerTimer = null;
export function banner(text, args, top) {
  emit({ k: 'b', text, args, top });
  const b = document.getElementById('banner'); b.textContent = TX(text, args);
  document.getElementById('scrBanner').classList.toggle('top', !!top);   // Sieger-Banner oben, damit die Sprechblasen frei bleiben
  b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
  show('scrBanner'); clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => { if (!document.getElementById('scrBanner').classList.contains('hidden')) hideAll(); }, 1300);
}
export function leaveMatch() { if (io.leave3d) io.leave3d(); setG(null); document.getElementById('hud').classList.add('hidden'); document.body.classList.remove('fighting'); }
export function showProfiles() {
  netClose(true); leaveMatch();
  const row = document.getElementById('profileRow'); row.innerHTML = '';
  for (const c of save.chars) {
    const b = document.createElement('button'); b.className = 'card small prof';
    const cv = document.createElement('canvas'); cv.width = 80; cv.height = 80; portrait(cv, c.ch); b.appendChild(cv);
    const n = document.createElement('span'); n.textContent = c.name; b.appendChild(n);
    const st = document.createElement('small'); st.textContent = '⭐ ' + totalStars(c.id); b.appendChild(st);
    const ed = document.createElement('span'); ed.className = 'edit'; ed.textContent = '✏️';
    ed.onclick = e => { e.stopPropagation(); sfx.click(); showChar(c.id); };
    b.appendChild(ed);
    b.onclick = () => { initAudio(); sfx.click(); S.profile = c.id; S.pname = c.name; S.ch = c.ch; showPlay(); };
    row.appendChild(b);
  }
  if (save.chars.length < 6) {
    const b = document.createElement('button'); b.className = 'card small add';
    b.innerHTML = `<span class="big">➕</span><span>${T('char.new')}</span>`;
    b.onclick = () => { initAudio(); sfx.click(); showChar(null); };
    row.appendChild(b);
  }
  show('scrProfile');
}
// Charakter anlegen / ändern
export let editId = null, editCh = 'baer', delArmed = false;
export function showChar(id) {
  editId = id; delArmed = false;
  const c = id ? save.chars.find(x => x.id === id) : null;
  editCh = c ? c.ch : 'baer';
  document.getElementById('charName').value = c ? c.name : '';
  document.getElementById('charMsg').textContent = '';
  const del = document.getElementById('btnCharDel'); del.textContent = '🗑';
  del.classList.toggle('hidden', !c || save.chars.length <= 1);
  renderAnimals(); show('scrChar');
}
export function renderAnimals() {
  const row = document.getElementById('animalRow'); row.innerHTML = '';
  const u = editId ? unlocked(editId) : {};
  for (const ch of [...ORDER, ...TEACHERS, 'rentier']) {
    const open = ORDER.includes(ch) || u[ch];
    const b = document.createElement('button'); b.className = 'card tiny' + (open ? '' : ' locked') + (ch === editCh ? ' sel' : '');
    const cv = document.createElement('canvas'); cv.width = 80; cv.height = 80; portrait(cv, ch); b.appendChild(cv);
    const s2 = document.createElement('span'); s2.textContent = open ? CHARS[ch].name : '🔒'; b.appendChild(s2);
    if (open) b.onclick = () => { sfx.click(); editCh = ch; renderAnimals(); };
    row.appendChild(b);
  }
}
document.getElementById('btnCharOk').onclick = () => {
  const name = cleanName(document.getElementById('charName').value);
  if (!name) { document.getElementById('charMsg').textContent = T('char.needName'); return; }
  sfx.click();
  const c = editId ? save.chars.find(x => x.id === editId) : null;
  if (c) { c.name = name; c.ch = editCh; }
  else save.chars.push({ id: 'c' + Date.now().toString(36), name, ch: editCh });
  persist(); showProfiles();
};
document.getElementById('btnCharDel').onclick = () => {
  const btn = document.getElementById('btnCharDel');
  if (!delArmed) { delArmed = true; btn.textContent = T('char.sure'); return; }
  save.chars = save.chars.filter(x => x.id !== editId);
  delete save.p[editId]; delete save.camp[editId]; delete save.unlock[editId];
  persist(); showProfiles();
};
{ const inp = document.getElementById('charName');
  inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') document.getElementById('btnCharOk').click(); }); }
export const MODE_ICON = { leicht: '🐢', mittel: '🐇', monster: '👹' };
export function showFighters(waehle, titel, ohne, allein) {   // allein: zusätzliche Karte „👤 ohne Partner“   // ohne Rückruf: eigene Figur wählen; sonst z. B. Tag-Team-Partner
  const row = document.getElementById('fighterRow'); row.innerHTML = '';
  document.querySelector('#scrFighter h2').textContent = T(titel || 'pick.fighter');
  const u = unlocked(S.profile);
  if (allein) {
    const b = document.createElement('button'); b.className = 'card small'; b.id = 'btnAllein';
    b.innerHTML = `<span class="big">👤</span><span>${T('tag.allein')}</span>`; b.onclick = () => { sfx.click(); allein(); }; row.appendChild(b);
  }
  for (const ch of [...ORDER, ...TEACHERS, 'rentier']) {
    if (ch === ohne) continue;
    const open = ORDER.includes(ch) || u[ch];
    const b = document.createElement('button'); b.className = 'card small' + (open ? '' : ' locked');
    const cv = document.createElement('canvas'); cv.width = 80; cv.height = 80; portrait(cv, ch);
    b.appendChild(cv); const s = document.createElement('span'); s.textContent = open ? CHARS[ch].name : '🔒'; b.appendChild(s);
    if (open) b.onclick = () => { sfx.click(); if (waehle) waehle(ch); else { S.ch = ch; showMode(); } };
    row.appendChild(b);
  }
  show('scrFighter');
}
export function showMode() { document.getElementById('modeTitle').textContent = S.pname + ' – ' + CHARS[S.ch].name; show('scrMode'); }
document.querySelectorAll('#scrMode .card').forEach(b => b.onclick = () => { sfx.click(); S.mode = b.dataset.mode; S.vs ? (N.vier ? netPick(null) : showFighters(ch => netPick(ch), 'tag.partnerNet', S.ch, () => netPick(null))) : modus().waehlen(U); });
export function comboText() {
  if (io.comboText3d) { const t = io.comboText3d(); if (t) return t; }   // 3D-Spiel: Liste aus dem Kombo-Register (kampf3d/kombos.js)
  const sp = CHARS[S.ch].special.name;
  const n = k => T('c.' + k);
  const lk = S.mode === 'monster' ? 'normal' : 'leicht', own = S.vs ? tricksFor(null) : tricksFor(S.profile), c = [];
  for (const d of ANGRIFFE) {   // Tricks mit Richtung + Knopf zeigen das, die übrigen ihre Tastenfolge
    if (!d.kombo || (TRICKS.some(t => t.k === d.id) && !own.includes(d.id))) continue;
    c.push((d.griff ? griffText(d.griff, d.kombo.luft) : zeichen(d.kombo[lk])) + ' ' + (d.id === 'special' ? sp : n(d.id)));
  }
  c.unshift(T('c.griff'));
  const next = S.vs ? null : TRICKS.find(t => !own.includes(t.k));
  if (next) c.push('🔒 ' + T('tr.next', { n: next.at }));
  c.push(T('c.block'), T(CHARS[S.ch].kind === 'teacher' ? 'c.giftStar' : 'c.giftKiss'), T('c.kussTipp'));
  if (!hasTouch) c.push(T('c.keys'));
  return c.map(x => `<span>${x}</span>`).join('');
}
export function showCamp() {
  leaveMatch(); S.camp = true;
  const cp = campProg(S.profile, S.mode);
  document.getElementById('campTitle').textContent = '🏫 ' + ((save.school || '').trim() || T('camp.title')) + '  ' + MODE_ICON[S.mode];
  const grid = document.getElementById('campGrid'); grid.innerHTML = '';
  CAMPAIGN.forEach((n, i) => {
    const b = document.createElement('button'), open = i <= cp.done, st = cp.stars[i] || 0;
    b.className = 'st' + (n.teacher ? ' boss' : '') + (n.final ? ' boss final' : '') + (open ? '' : ' locked');
    if (open) {
      const cv = document.createElement('canvas'); cv.width = 32; cv.height = 32; portrait(cv, n.opp, true); b.appendChild(cv);
      const t = document.createElement('span');
      t.innerHTML = (n.final ? T('camp.final') : n.teacher ? CHARS[n.opp].name : String(i + 1)) + '<br>' + '⭐'.repeat(st) + '☆'.repeat(3 - st);
      b.appendChild(t);
      b.onclick = () => { initAudio(); sfx.click(); startCamp(i); };
    } else b.textContent = n.final ? '👑' : n.teacher ? '🎓' : '🔒';
    grid.appendChild(b);
  });
  document.getElementById('comboInfo').innerHTML = comboText();
  show('scrCamp');
}
// Trick-Liste öffnen/schließen (Knopf 📜 auf Level- und Kampagnen-Karte; Tippen daneben oder ✖ schließt)
const trickPanel = document.getElementById('trickPanel');
document.querySelectorAll('.btnTricks').forEach(b => b.onclick = () => { sfx.click(); trickPanel.classList.remove('hidden'); });
trickPanel.onclick = e => { if (e.target === trickPanel || e.target.classList.contains('trickZu')) { sfx.click(); trickPanel.classList.add('hidden'); } };
export function showStages() {
  leaveMatch();
  const pr = prog(S.profile, S.ch, S.mode);
  S.camp = false;
  document.getElementById('stagesTitle').textContent = CHARS[S.ch].name + '  ' + MODE_ICON[S.mode];
  const grid = document.getElementById('stageGrid'); grid.innerHTML = '';
  for (let s = 1; s <= STAGES; s++) {
    const b = document.createElement('button'), open = s <= pr.unlocked, st = pr.stars[s] || 0;
    b.className = 'st' + (open ? '' : ' locked') + (s % 5 === 0 ? ' boss' : '');
    if (open) {
      const cv = document.createElement('canvas'); cv.width = 32; cv.height = 32; portrait(cv, opponentFor(S.ch, s), true);
      b.appendChild(cv);
      const t = document.createElement('span'); t.innerHTML = (s % 5 === 0 ? '👑' : '') + s + '<br>' + '⭐'.repeat(st) + '☆'.repeat(3 - st); b.appendChild(t);
      b.onclick = () => { initAudio(); sfx.click(); startMatch(s); };
    } else b.textContent = s % 5 === 0 ? '👑' : '🔒';
    grid.appendChild(b);
  }
  document.getElementById('comboInfo').innerHTML = comboText();
  show('scrStages');
}
document.querySelectorAll('[data-back]').forEach(b => b.onclick = () => {
  sfx.click(); const to = b.dataset.back;
  if (to === 'profile') showProfiles(); else if (to === 'fighter') showFighters(); else if (to === 'char') showChar(editId); else if (to === 'mode') showMode(); else if (to === 'camp') showCamp();
  else if (to === 'play') showPlay(); else if (to === 'netcancel') { netClose(); showPlay(); }
});
export const btnSound = document.getElementById('btnSound'), btnSound2 = document.getElementById('btnSound2');
export function setSound(on) {
  save.sound = on; persist(); if (master) master.gain.value = on ? 1 : 0;
  if (!on && 'speechSynthesis' in window) speechSynthesis.cancel();
  for (const b of [btnSound, btnSound2]) b.textContent = on ? '🔊' : '🔇';
}
for (const b of [btnSound, btnSound2]) b.onclick = () => { initAudio(); setSound(!save.sound); };
// Grafikstil umschalten (Pixel ↔ Comic-HD), wird gespeichert
export function zeigeStil() { const b = document.getElementById('btnGfx'); b.textContent = STIL === 'comic' ? '🎨' : '👾'; b.title = T(STIL === 'comic' ? 'gfx.comic' : 'gfx.pixel'); }
document.getElementById('btnGfx').onclick = () => { sfx.click(); setStil(STIL === 'comic' ? 'pixel' : 'comic'); zeigeStil(); };
document.getElementById('btnHome').onclick = () => { sfx.click(); modus().menue(U); };
document.getElementById('btnStages').onclick = document.getElementById('btnStages2').onclick = () => { sfx.click(); modus().menue(U); };
document.getElementById('btnRetry').onclick = document.getElementById('btnRetry2').onclick = () => { sfx.click(); modus().nochmal(U); };
document.getElementById('btnNext').onclick = () => { sfx.click(); modus().weiter(U); };
// Spielmodi (oberflaeche/modi/): Knöpfe im Hauptmenü
export function waehleModus(m) {
  S.modus = m.id; S.vs = !!m.netz; S.camp = m.id === 'kampagne';
  if (m.schwierigkeit) showMode(); else m.waehlen(U);
}
for (const m of MODUS_LISTE) {
  let b = typeof m.knopf === 'string' ? document.getElementById(m.knopf) : null;
  if (!b) {   // neuer Modus: Knopf automatisch anlegen
    b = document.createElement('button'); b.className = 'card'; b.innerHTML = `<span class="big">${m.knopf.icon}</span><span>${T(m.knopf.text)}</span>`;
    document.querySelector('#scrPlay .row').appendChild(b);
  }
  b.onclick = () => { sfx.click(); waehleModus(m); };
}
{  // Schulname im Eingangsmenü
  const inp = document.getElementById('schoolName');
  inp.value = save.school || '';
  inp.addEventListener('input', () => { save.school = inp.value.slice(0, 24); persist(); drawBg(); });
  inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') inp.blur(); });
}
document.addEventListener('visibilitychange', () => { if (actx) document.hidden ? actx.suspend() : actx.resume(); });

export function modus() { return MODI[S.modus] || (G && G.net ? MODI.mehrspieler : S.camp ? MODI.kampagne : MODI.level); }
// Werkzeugkasten für die Modus-Steckbriefe
export const U = {
  get G() { return G; }, S, T, sfx, say, persist, prog, campProg, unlocked, STAGES, CAMPAIGN, startMatch, startCamp, showStages, showCamp, show, startFight, showFighters: (...a) => showFighters(...a),
  showPlay: (...a) => showPlay(...a), netClose: (...a) => netClose(...a), netEnd: (...a) => netEnd(...a),
  sterne: () => G.wins[1] === 0 ? (G.f[0].hp > G.f[0].maxHp / 2 ? 3 : 2) : 1,
  zeigeVerloren() { document.getElementById('loseInfo').textContent = T('lose.info', { n: TX(G.f[1].dname) }) + (G.lastTaunt ? '  💬 ' + T(G.lastTaunt) : ''); show('scrLose'); },
  zeigeGewonnen(stars, info, letzter) {
    document.getElementById('winStars').innerHTML = [1, 2, 3].map(i => `<span class="${i <= stars ? '' : 'off'}" style="animation-delay:${i * 0.25}s">⭐</span>`).join('');
    document.getElementById('winInfo').textContent = info;
    document.getElementById('btnNext').classList.toggle('hidden', !!letzter);
    show('scrWin'); announceTricks();
  },
};
export function matchOver(won) {   // Kampf vorbei: Anzeige und Fortschritt übernimmt der Modus
  document.getElementById('hud').classList.add('hidden'); document.body.classList.remove('fighting');
  document.getElementById('winInfo').textContent = '';
  modus().nachKampf(U, won);
}
export function teamWechsel() {   // Tag-Team: Anzeige nach einem Wechsel
  const [p, c] = G.f;
  drawFace('face0', p.ch); drawFace('face1', c.ch);
  if (!G.net) { document.getElementById('name0').textContent = TX(p.dname); document.getElementById('name1').textContent = CHARS[c.ch].name; }
  if (G.vier) { document.getElementById('name0').textContent = p.dname; document.getElementById('name1').textContent = c.dname; bankAnzeige(); }   // zu viert: Name des kämpfenden Kindes
  if (G.bank[0]) drawFace('bf0', G.bank[0].ch); if (G.bank[1]) drawFace('bf1', G.bank[1].ch);
}
export function fightStarted(p, c) {   // Anzeige zu Kampfbeginn
  document.body.classList.toggle('tag', !!G.tag);
  if (G.tag) { drawFace('bf0', G.bank[0].ch); drawFace('bf1', G.bank[1].ch); }
  drawFace('face0', p.ch); drawFace('face1', c.ch);
  document.getElementById('name0').textContent = S.pname;
  document.getElementById('name1').textContent = (c.boss ? '👑 ' : '') + CHARS[c.ch].name;
  hideAll(); document.getElementById('hud').classList.remove('hidden');
  document.body.classList.add('fighting');
}
