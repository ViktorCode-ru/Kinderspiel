import { ROUND_TIME } from '../daten/spiel.js';
import { drawFace } from '../grafik/szene.js';
import { readHuman } from '../kern/eingabe.js';
import { G, S, addWord, makeFighter, setG, startRound } from '../kern/kampf.js';
import { combosFor, giftType, griffeFor, persist, save } from '../kern/speicher.js';
import { T } from '../lang.js';
import { LOCAL, N, NET, netLost, netSend, now, resendState, resumed, setSpiegel, showNetStatus, tryStart, updateAgain, updateWait, wakeOn } from './netz.js';
import { hideAll, show, showMode } from '../oberflaeche/menues.js';
import { sfx } from '../oberflaeche/ton.js';

// ============================================================
//  Tag-Team zu viert (2 gegen 2, vier Geräte)
//  Plätze: 0 = Gastgeber, 1–3 = Gäste in der Reihenfolge des Beitretens.
//  Team Blau = Plätze 0 + 2 (beim Gastgeber links), Team Rot = Plätze 1 + 3.
//  Der Gastgeber rechnet alles; jede Figur gehört einem Platz und hört nur auf dessen Eingaben.
//  Wer auf der Bank sitzt, kann mit 🔁/F „rufen“ (🙋), das kämpfende Kind wechselt.
// ============================================================

export const TEAM = p => p % 2;   // 0 = Blau, 1 = Rot
export function geraetToken() {   // festes Gerätekennzeichen: Wiederverbinden nach App-Neustart ersetzt die alte Verbindung
  if (LOCAL) return Math.random().toString(36).slice(2, 12);   // Test: mehrere Fenster im selben Browser
  if (!save.netTok) { save.netTok = Math.random().toString(36).slice(2, 12); persist(); }
  return save.netTok;
}
const leer = () => ({ b: 0, p: 0, k: 0, x: 0, t: 0 });
// ---------- Warteraum ----------
export function namenListe() { return N.role === 'host' ? [S.pname, ...[1, 2, 3].map(i => (N.gaeste[i] ? N.gaeste[i].name : null))] : N.lobby || []; }
export function sendLobby() {
  if (N.role !== 'host' || !N.vier) return;
  const bereit = [!!N.myPick, ...[1, 2, 3].map(i => !!(N.gaeste[i] && N.gaeste[i].pick))];
  netSend({ t: 'lobby', namen: namenListe(), bereit }); lobbyZeigen();
}
export function lobbyZeigen() {
  const namen = namenListe(), bereit = N.role === 'host' ? [!!N.myPick, ...[1, 2, 3].map(i => !!(N.gaeste[i] && N.gaeste[i].pick))] : N.lobbyBereit || [];
  const html = N.vier ? [0, 1, 2, 3].map(i => `<span class="sitz ${TEAM(i) ? 'rot' : 'blau'}${i === N.platz ? ' ich' : ''}">${TEAM(i) ? '🔴' : '🔵'} ${namen[i] || '…'}${bereit[i] ? ' ✅' : ''}</span>`).join('') : '';
  for (const el of document.querySelectorAll('.lobby')) el.innerHTML = html;
}
export function teamNamen(eigenes) {   // Namen des eigenen bzw. gegnerischen Teams
  const namen = namenListe(), t = TEAM(N.platz);
  return [0, 1, 2, 3].filter(i => (TEAM(i) === t) === eigenes).map(i => namen[i] || '?');
}
// ---------- Nachrichten beim Gastgeber ----------
function platzVon(m) {
  for (const i of [1, 2, 3]) { const g = N.gaeste[i]; if (g && ((m.session && g.session === m.session) || (m.tk && g.tk === m.tk))) return i; }
  return 0;
}
export function onNet4(m) {
  const s = m.s && N.gaeste[m.s] ? m.s : 0, g = s ? N.gaeste[s] : null;
  if (g) g.last = now();
  switch (m.t) {
    case 'hello': {
      const alt = platzVon(m);
      if (alt) {   // bekannter Gast ist zurück (auch nach App-Neustart, gleiches Gerät)
        const a = N.gaeste[alt]; Object.assign(a, { last: now(), away: false, tk: m.tk || a.tk });
        netSend({ t: 'welcome', an: m.tk, session: a.session, name: S.pname, vier: true, platz: alt, resume: true });
        if (N.state !== 'ok') resumed();
        if (G && G.net) resendState(); else { sendLobby(); if (N.alle) netSend({ t: 'alle', an: alt }); }
        return;
      }
      const frei = [1, 2, 3].find(i => !N.gaeste[i]);
      if (!N.session) N.session = 'vier';   // Raum hat Gäste (für das Wiederverbinden des Gastgebers)
      if (!frei || N.alle || (G && G.net)) { if (m.tk) netSend({ t: 'voll', an: m.tk }); return; }
      N.gaeste[frei] = { name: m.name, session: Math.random().toString(36).slice(2, 10), tk: m.tk, last: now(), rin: leer(), pick: null, again: false, away: false, ruf: 0 };
      netSend({ t: 'welcome', an: m.tk, session: N.gaeste[frei].session, name: S.pname, vier: true, platz: frei });
      if (N.state !== 'ok') resumed();
      sfx.win(); sendLobby();
      const n = Object.keys(N.gaeste).length;
      document.getElementById('hostMsg').textContent = n < 3 ? T('n.platzFrei', { n: 3 - n }) : T('n.letsgo');
      if (n === 3) { N.alle = true; netSend({ t: 'alle' }); wakeOn(); setTimeout(() => { if (N.role && !(G && G.net)) showMode(); }, 900); }
      return;
    }
    case 'ping': netSend({ t: 'pong', ts: m.ts, an: s }); if (g && typeof m.b === 'number') g.rin.b = m.b; return;
    case 'pong': N.rtt = N.rtt ? N.rtt * 0.7 + (now() - m.ts) * 0.3 : now() - m.ts; return;
    case 'pick': if (g) { g.pick = { ch: m.ch, mode: m.mode, name: g.name }; sendLobby(); updateWait(); tryStart(); } return;
    case 'in': if (g) { g.rin.b = m.b; g.rin.p += m.p; g.rin.k += m.k; g.rin.x += m.x; g.rin.t += m.w || 0; N.urgent = true; } return;
    case 'again': if (g) { g.again = true; updateAgain(); } return;
    case 'away': if (g) { g.away = true; showNetStatus(); } return;
    case 'back': if (g) { g.away = false; showNetStatus(); } return;
    case 'bye':
      if (!g) return;
      if (G && G.net) { netSend({ t: 'bye', n: g.name }); netLost(T('n.left', { n: g.name })); return; }   // mitten im Spiel: Ende für alle
      delete N.gaeste[s];   // im Warteraum: Platz wird wieder frei
      if (N.alle) { N.alle = false; N.myPick = null; for (const i of [1, 2, 3]) if (N.gaeste[i]) N.gaeste[i].pick = null; netSend({ t: 'zurueck' }); show('scrHost'); }
      document.getElementById('hostMsg').textContent = T('n.platzFrei', { n: 3 - Object.keys(N.gaeste).length });
      sendLobby(); return;
  }
}
// ---------- Überwachung der Plätze (beim Gastgeber, jeder Herzschlag) ----------
export function fehlenderPlatz() {
  for (const i of [1, 2, 3]) { const g = N.gaeste[i]; if (g && (g.away || now() - g.last > NET.lagAfter)) return g; }
  return null;
}
export function plaetzePruefen() {
  if (!(G && G.net)) return;
  const g = fehlenderPlatz();
  if (!g) return;
  netSend({ t: 'warte', n: g.name });   // die anderen Geräte zeigen „Warte auf …“
  if (now() - g.last > (g.away ? NET.deadAway : 0) + NET.giveUp) { netSend({ t: 'bye', n: g.name }); netLost(T('n.left', { n: g.name })); }
}
// ---------- Start ----------
const DMG = { leicht: 1.5, mittel: 1.3 };
export function startVs4(m, role) {
  const sp = m.spieler, ich = role === 'host' ? 0 : N.platz, spiegel = TEAM(ich) === 1;
  setSpiegel(spiegel);
  const L = spiegel ? [1, 3] : [0, 2], R = spiegel ? [0, 2] : [1, 3];   // eigenes Team immer links
  const mk = (platz, x, dir, rechts) => {
    const w = sp[platz], f = makeFighter(w.ch, x, dir, rechts);
    return Object.assign(f, { platz, dname: w.name, combos: combosFor(w.mode, null), griffe: griffeFor(null), dmgMul: DMG[w.mode] || 1 });
  };
  const p = mk(L[0], 260, 1, false), p2 = mk(L[1], 200, 1, false), c = mk(R[0], 380, -1, true), c2 = mk(R[1], 440, -1, true);
  p.gift = giftType(p, c); p2.gift = giftType(p2, c); c.gift = giftType(c, p); c2.gift = giftType(c2, p);
  setG({ f: [p, c], frame: 0, phase: 'intro', phaseT: 0, round: 1, wins: [0, 0], timer: ROUND_TIME * 60,
    projs: [], words: [], bursts: [], parts: [], hitstop: 0, shake: 0, camX: 120, net: role, events: [] });
  Object.assign(G, { tag: true, vier: true, ich, bank: [p2, c2], siegeNoetig: 1 });
  for (const i of [1, 2, 3]) if (N.gaeste[i]) N.gaeste[i].rin = leer();
  if (role === 'host') { G.eingabe0 = () => eingabe(0); G.ai = () => eingabe(1); G.aiMaker = () => G.ai; }
  N.last = now(); N.lastBits = -1; N.warteBis = 0;
  document.body.classList.add('tag');
  drawFace('face0', p.ch); drawFace('face1', c.ch); drawFace('bf0', p2.ch); drawFace('bf1', c2.ch);
  document.getElementById('name0').textContent = p.dname; document.getElementById('name1').textContent = c.dname;
  hideAll(); document.getElementById('hud').classList.remove('hidden'); document.body.classList.add('fighting');
  wakeOn(); warAufBank = null; bankAnzeige();
  if (role === 'host') startRound();
}
// ---------- Eingaben beim Gastgeber: jede Figur hört auf ihren Platz ----------
function vonPlatz(i) {
  if (i === 0) return readHuman();
  const r = N.gaeste[i].rin, b = r.b, o = { l: b & 1, r: b & 2, u: b & 4, d: b & 8, pP: r.p > 0, kP: r.k > 0, xP: r.x > 0, tP: r.t > 0 };
  r.p = r.k = r.x = r.t = 0; return o;
}
function eingabe(side) {
  if (side === 0) for (const i of [0, 1, 2, 3]) if (i !== G.f[0].platz && i !== G.f[1].platz) { const o = vonPlatz(i); if (o.tP) rufe(i); }   // Bank: nur „rufen“
  return vonPlatz(G.f[side].platz);
}
export function rufe(i) {   // Kind auf der Bank möchte rein: 🙋 über der kämpfenden Figur seines Teams
  const g = i ? N.gaeste[i] : null, name = i ? g && g.name : S.pname, f = G.f.find(x => TEAM(x.platz) === TEAM(i));
  if (!f || (g && now() - g.ruf < 1200) || (!g && now() - (N.rufHost || 0) < 1200)) return;
  if (g) g.ruf = now(); else N.rufHost = now();
  addWord('@w.ruf', f.x, 60, '#ffeb3b', 1, '#000', { n: name });
}
export function resetEingaben() { for (const i of [1, 2, 3]) if (N.gaeste[i]) Object.assign(N.gaeste[i].rin, { p: 0, k: 0, x: 0, t: 0 }); }
// ---------- Anzeige: wer kämpft, wer wartet ----------
let warAufBank = null;
export function bankAnzeige() {
  if (!G || !G.vier) return;
  const bank = !!(G.bank[0] && G.bank[0].platz === G.ich);
  if (bank === warAufBank) return;
  document.body.classList.toggle('aufBank', bank);
  document.getElementById('bTag').textContent = bank ? '🙋' : '🔁';
  if (warAufBank === true && !bank) dran();
  warAufBank = bank;
}
function dran() {   // nur auf diesem Gerät: „Du bist dran!“
  const el = document.getElementById('dranMsg'); if (!el) return;
  el.textContent = T('n.dran'); el.classList.remove('hidden'); sfx.click();
  clearTimeout(dran.t); dran.t = setTimeout(() => el.classList.add('hidden'), 1600);
}
