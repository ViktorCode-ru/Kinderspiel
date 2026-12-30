// 3D-Spiel mit den Menüs des 2D-Spiels: Profile, 20 Level, Lehrer-Kampagne, Zu zweit (gleiche Verbindung, gleiche Bildschirme).
// Die Menüs kommen unverändert aus ../kampf/. Startet ein Kampf, läuft er hier in der 3D-Ansicht (kampf.html im Rahmen);
// das Ergebnis geht zurück an den Spielmodus (Sterne, Freischalten, Gewonnen/Verloren). Beim Mehrspieler hält das Menü die Verbindung.
import { G, S, endMatch, io } from '../kampf/kern/kampf.js';
import { N, netEnd, netReady, netSend, showNetStatus } from '../kampf/netz/netz.js';
import { leaveMatch } from '../kampf/oberflaeche/menues.js';
import { giftType, persist, save, totalStars } from '../kampf/kern/speicher.js';
import { LANG, T, addTexts } from '../kampf/lang.js';
import { diffT } from '../kampf/ki/ki.js';
import * as TON from '../kampf/oberflaeche/ton.js';
import { TIERE } from './tiere.js';
import { ARENEN_LISTE, ARENA_STIL } from './arenen/werkzeug.js';
import { kombosFuer, istFrei, neuFrei, tastenText, text } from './kombos.js';
import { BILDER, bildUrl } from './bilder3d.js';
import { FILME } from './daten/filme/liste.js';
import '../kampf/main.js';

let rahmen = null, gastBereit = false, wartend = [];
function oeffne(q) {
  schliesse(); gastBereit = false; wartend = [];
  rahmen = document.createElement('iframe'); rahmen.id = 'kampf3d'; rahmen.allow = 'autoplay';
  rahmen.src = '../kampf3d/kampf.html?' + new URLSearchParams({ shell: 1, ...q });
  try { TON.initAudio(); if (TON.musicGain) TON.musicGain.gain.value = 0.1; } catch (e) {}   // Ton fürs Kämpfen bereit (Menü-Klick erlaubt ihn), Musik leiser
  document.body.appendChild(rahmen); rahmen.onload = () => { try { rahmen.contentWindow.focus(); } catch (e) {} };
}
function schliesse() { if (rahmen) { rahmen.remove(); rahmen = null; } try { if (TON.musicGain) TON.musicGain.gain.value = 0.3; } catch (e) {} }
const fenster = () => rahmen && rahmen.contentWindow;

// Stärke wie im 2D-Spiel (kern/kampf.js startFight): Schaden je Modus und Level, Lebenspunkte der Bosse, Denkpause des Computers
// Stärke des Computers 0 … 1,3 (Phase 3): Leicht wie die 2D-KI, Mittel und Schwer deutlich stärker, Schwer bis zur Meister-Stufe über 1.
// Lehrer und Bosse +0,1. Gleiche Formel in tests/kampf3d/balance.py.
export function kiStaerke(level, mode, boss) {
  const x = Math.max(0, Math.min(1, (level - 1) / 19)), k = Math.pow(x, 1.3);
  const s = mode === 'leicht' ? diffT(level, mode) : mode === 'mittel' ? 0.28 + 0.6 * k : 0.75 + 0.3 * k;
  return Math.min(1.3, s + (boss ? 0.1 : 0));
}
function staerke(o) {
  const [p, c] = G.f, t = Math.max(0, Math.min(1, ((o.level || 1) - 1) / 19));
  const pause = (S.mode === 'leicht' ? 2.2 - 0.8 * t : S.mode === 'mittel' ? 1.6 - 0.8 * t : 1.0 - 0.5 * t);
  const ki = kiStaerke(o.level || 1, S.mode, o.boss);
  // Schwer: der Spieler macht fast so viel Schaden wie der Gegner (früher nur zwei Drittel); schwer wird es durch die schlauere KI, nicht durch ungleiche Treffer
  return { dmgA: (S.mode === 'monster' ? 0.9 : p.dmgMul / 1.5).toFixed(3), dmgB: Math.min(c.dmgMul, 1.2).toFixed(3), hpB: (c.maxHp / 200).toFixed(3), pause: pause.toFixed(2), ki: ki.toFixed(3) };
}
// Arena (Phase 8): Lehrer im Lehrerzimmer, sonst am Ort des Gegners (Kampfstil); Endkampf auf dem Schulhof; zu zweit Zufall
const schule = () => (save.school || '').trim().slice(0, 24) || T('school.default');
function arenaFuer(o, c) {
  if (o.title === 'final') return 'schulhof';
  if (o.title === 'teacher' || (c && c.kind === 'teacher')) return 'lehrerzimmer';
  return ARENA_STIL[(TIERE[o.opp] || {}).stil] || 'schulhof';
}
const zufallsArena = () => { const l = ARENEN_LISTE.filter(a => a !== 'lehrerzimmer'); return l[Math.floor(Math.random() * l.length)]; };
// 1 gegen den Computer (20 Level, Kampagne)
io.fight3d = o => {
  const stufe = S.mode === 'leicht' ? 'leicht' : S.mode === 'monster' ? 'schwer' : 'mittel';
  const [p, c] = G.f;   // Küsse wie im 2D-Spiel: Geschenk je Paar (Lehrer: Apfel/Stern), Kuss-Varianten nur mit Griffen
  oeffne({ tier: S.ch, gegner: o.opp, stufe, profil: S.profile || '', nameA: S.pname || '', ...staerke(o), arena: arenaFuer(o, c), schule: schule(),
    giftA: giftType(p, c), giftB: giftType(c, p), kvA: p.griffe.length ? 1 : 0, kvB: 0, ...(S.profile ? { sterne: totalStars(S.profile) } : {}) });
};
// Zu zweit: der Gastgeber rechnet (Figur links), der Gast zeigt gespiegelt
io.vs3d = (me, them, role) => {
  const dmg = m => ({ leicht: 1.5, mittel: 1.3 }[m] || 1) / 1.3;
  const host = role === 'host' ? me : them, gast = role === 'host' ? them : me;
  oeffne({ netz: role === 'host' ? 'host' : 'gast', tier: host.ch, gegner: gast.ch, nameA: host.name || '', nameB: gast.name || '', ...(role === 'host' ? { arena: zufallsArena(), schule: schule() } : {}),
    dmgA: dmg(host.mode).toFixed(3), dmgB: dmg(gast.mode).toFixed(3), giftA: giftType({ ch: host.ch }, { ch: gast.ch }), giftB: giftType({ ch: gast.ch }, { ch: host.ch }), kvA: 1, kvB: 1 });
};
io.leave3d = schliesse;
io.step3d = () => {   // jedes Bild: Verbindung prüfen; Gastgeber wartet, bis der Gast geladen hat
  if (!G || !G.net) return;
  const ok = netReady(); if (!ok) showNetStatus();
  const w = fenster(); if (w && G.net === 'host') w.__netPause = !ok || !gastBereit;
  if (w && G.net === 'guest' && w.__netSnap && wartend.length) { for (const m of wartend) w.__netSnap(m); wartend = []; }
};
io.netz3d = m => {
  const w = fenster();
  if (m.t === 's3' && G && G.net === 'guest') { if (w && w.__netSnap) w.__netSnap(m); else { wartend.push(m); if (wartend.length > 5) wartend.shift(); } }
  else if (m.t === 'i3' && G && G.net === 'host') { if (m.bereit) gastBereit = true; else if (w && w.__netEin) w.__netEin(m); }
};
window.__d3 = {
  ende(r) {   // Kampf vorbei (nur beim Rechnenden): Ergebnis an den Spielmodus
    if (!G) return; const [p] = G.f;
    G.wins = [r.siegeA, r.siegeB]; p.hp = Math.max(0, r.hpA) / 100 * p.maxHp;
    if (G.net === 'host') { schliesse(); netEnd(r.gewonnen); return; }
    schliesse(); endMatch(r.gewonnen);
  },
  home() { schliesse(); leaveMatch(); document.getElementById('btnHome').click(); },
  snap(m) { if (N.state !== 'ok') return false; return netSend({ t: 's3', ...m }) !== false; },
  ein(m) { if (N.state === 'ok') netSend({ t: 'i3', ...m }); },
  ton: { ctx: () => TON.actx, ziel: () => TON.master },   // Kampf-Klänge laufen über den Ton des Menüs (Ton an/aus gilt mit)
};
// Noch nicht in 3D: Tag-Team und Raum für 4 (brauchen vier Figuren gleichzeitig)
const aus = () => { for (const id of ['btnHost4']) { const b = document.getElementById(id); if (b) b.style.display = 'none'; }
  for (const b of document.querySelectorAll('#scrPlay .card')) if (/🤝/.test(b.textContent)) b.style.display = 'none'; };
aus(); new MutationObserver(aus).observe(document.getElementById('scrPlay'), { childList: true, subtree: true });
// Zu zweit: die Partner-Wahl (Tag-Team) überspringen, es kämpft jeder allein
new MutationObserver(() => { const b = document.getElementById('btnAllein'); if (b && !document.getElementById('scrFighter').classList.contains('hidden')) b.click(); })
  .observe(document.getElementById('scrFighter'), { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
window.__d3test = { get rahmen() { return rahmen; }, get G() { return G; }, S, N };

// ---------- Kombos aus dem Register (kombos.js): Trick-Liste im Menü und «Neuer Trick» nach dem Sieg ----------
const stilVon = ch => TIERE[ch] && TIERE[ch].stil;
addTexts({
  'd3.stimmen': { de: '🎙️ Eure Stimmen aufnehmen', en: '🎙️ Record your voices', fr: '🎙️ Enregistrer vos voix', it: '🎙️ Registra le vostre voci', ru: '🎙️ Записать ваши голоса' },
  'd3.block': { de: '🛡️ Weg vom Gegner halten = blocken (geduckt: tief blocken), danach KONTER!', en: '🛡️ Hold away from the opponent = block (crouched: low block), then COUNTER!', fr: '🛡️ Recule face à l’adversaire = bloquer (accroupi : en bas), puis CONTRE !', it: '🛡️ Tieni lontano dall’avversario = parare (accovacciato: in basso), poi CONTRATTACCO!', ru: '🛡️ Держи назад от соперника = блок (присев: нижний блок), потом КОНТРУДАР!' },
  'd3.griff': { de: 'Richtung halten + Knopf', en: 'Hold a direction + button', fr: 'Garde une direction + bouton', it: 'Tieni una direzione + tasto', ru: 'Держи направление + кнопку' },
  'd3.zeichen': { de: '⤴ = in der Luft · ↔ = ganz nah', en: '⤴ = in the air · ↔ = very close', fr: '⤴ = en l’air · ↔ = tout près', it: '⤴ = in aria · ↔ = vicinissimo', ru: '⤴ = в воздухе · ↔ = совсем близко' },
});
{ const b = document.getElementById('btnStimmen'); if (b) b.textContent = T('d3.stimmen'); }
io.comboText3d = () => {
  const stil = stilVon(S.ch); if (!stil) return null;   // Figur ohne 3D-Steckbrief: Liste des 2D-Spiels
  const sterne = S.vs || !S.profile ? null : totalStars(S.profile), c = [T('d3.griff'), T('d3.zeichen'), T('d3.block')];
  const liste = kombosFuer(stil).map((k, i) => ({ k, i })).sort((a, b) => (a.k.ab || 0) - (b.k.ab || 0) || a.i - b.i).map(x => x.k);   // freie zuerst, dann nach Sternen
  const filme = [], zeilen = [];
  for (const k of liste) {
    const frei = istFrei(k, sterne), zeile = (frei ? '' : '🔒 ') + tastenText(k) + ' ' + text(k.name, LANG) + (frei ? '' : ` · ${k.ab} ⭐`);
    if (hatFilm(S.ch, k.id)) filme.push(`<span class="zug3d${frei ? '' : ' zu'}"><img src="${filmUrl(S.ch, k.id)}" loading="lazy" alt=""><span>${zeile}</span></span>`);
    else zeilen.push(zeile);
  }
  c.push(...zeilen, T('c.giftKiss'), T('c.kussTipp'));
  if (!matchMedia('(pointer: coarse)').matches) c.push(T('c.keys'));
  return filme.join('') + c.map(x => `<span>${x}</span>`).join('');
};
let neueZuege = [];
io.neueTricks3d = () => {   // gezählt wird über die Sterne: was seit dem letzten Mal frei wurde
  const stil = stilVon(S.ch); if (!stil || !S.profile) return '';
  save.sterne3d ??= {}; const jetzt = totalStars(S.profile), vorher = save.sterne3d[S.profile];
  save.sterne3d[S.profile] = jetzt; persist();
  if (vorher == null) return '';   // erstes Mal: nichts nachholen, die Liste zeigt alles
  const neu = neuFrei(stil, vorher, jetzt); neueZuege = neu; if (!neu.length) return '';
  return T(neu.length > 1 ? 'tr.newMany' : 'tr.new', { n: neu.map(k => text(k.name, LANG) + ' ' + tastenText(k)).join(' · ') });
};

// ---------- Kämpferbilder aus den 3D-Modellen (Phase 6): Menüs zeigen das 3D-Modell, sonst das gezeichnete 2D-Bild ----------
function siegerBild() {   // Gewonnen-Bildschirm: die eigene Figur jubelt
  let im = document.getElementById('siegBild3d'); const w = document.getElementById('scrWin'); if (!w) return;
  if (!im) { im = document.createElement('img'); im.id = 'siegBild3d'; im.style.cssText = 'display:block;margin:4px auto;max-height:28vh;filter:drop-shadow(0 6px 10px rgba(0,0,0,.35))'; w.insertBefore(im, document.getElementById('winInfo')); }
  im.style.display = BILDER.has(S.ch) ? 'block' : 'none'; if (BILDER.has(S.ch)) im.src = bildUrl(S.ch, 'sieg');
}
// ---------- Trick-Filme (Phase 7): die eigene Figur zeigt jeden Zug an einem Übungspartner ----------
const hatFilm = (ch, id) => !!(FILME[ch] && FILME[ch].includes(id)), filmUrl = (ch, id) => `../kampf3d/daten/filme/${ch}_${id}.webp`;
{ const st = document.createElement('style'); st.textContent = `
  #trickPanel #comboInfo .zug3d { display: flex; flex-direction: column; align-items: center; gap: 2px; background: rgba(255,255,255,.12); border-radius: 14px; padding: 6px 8px 8px; text-align: center; }
  #trickPanel #comboInfo .zug3d img { width: 100%; max-width: 216px; aspect-ratio: 216 / 126; object-fit: contain; }
  #trickPanel #comboInfo .zug3d.zu img { filter: grayscale(1) brightness(.75); opacity: .7; }
  #trickPanel #comboInfo { grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); }
  #trickPanel #comboInfo > span:not(.zug3d) { grid-column: 1 / -1; }
  #neuFilm3d { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; margin: 4px 0; }
  #neuFilm3d img { width: min(216px, 40vw); aspect-ratio: 216 / 126; background: rgba(255,255,255,.18); border-radius: 14px; }`; document.head.appendChild(st); }
function neuFilme() {   // «🎉 Neuer Trick»: die neuen Züge als Film
  let box = document.getElementById('neuFilm3d'); const w = document.getElementById('scrWin'); if (!w) return;
  if (!box) { box = document.createElement('div'); box.id = 'neuFilm3d'; const info = document.getElementById('winInfo'); info.after(box); }
  const z = neueZuege.filter(k => hatFilm(S.ch, k.id)).slice(0, 2);
  box.innerHTML = z.map(k => `<img src="${filmUrl(S.ch, k.id)}" alt="">`).join(''); box.style.display = z.length ? 'flex' : 'none';
}
window.__d3test.neuFilme = ids => { neueZuege = ids.map(id => ({ id })); neuFilme(); };   // Test
const alteNeueTricks = io.neueTricks3d; io.neueTricks3d = () => { siegerBild(); neueZuege = []; const t = alteNeueTricks(); neuFilme(); return t; };
