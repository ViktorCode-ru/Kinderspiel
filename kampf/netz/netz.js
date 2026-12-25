import { ROUND_TIME, STAGE_W, VW } from '../daten/spiel.js';
import { crowdReact, drawFace } from '../grafik/szene.js';
import { COMBOS, MOVES } from '../inhalt/angriffe/index.js';
import { ORDER } from '../inhalt/tiere/index.js';
import { readHuman } from '../kern/eingabe.js';
import { G, S, ageFx, io, makeFighter, setG, startRound } from '../kern/kampf.js';
import { lerp } from '../kern/mathe.js';
import { combosFor, giftType, griffeFor, persist, save } from '../kern/speicher.js';
import { T, TX } from '../lang.js';
import { bankAnzeige, fehlenderPlatz, geraetToken, lobbyZeigen, onNet4, plaetzePruefen, sendLobby, startVs4, teamNamen } from './vier.js';
import { banner, hideAll, leaveMatch, show, showMode, teamWechsel } from '../oberflaeche/menues.js';
import { say, sfx } from '../oberflaeche/ton.js';

// ============================================================
//  Mehrspieler über zwei Geräte (PeerJS / WebRTC) – robust
//  - Gastgeber rechnet das Spiel, Gast schickt nur Eingaben
//  - Herzschlag erkennt tote Verbindungen, Gast wählt sich automatisch neu ein
//  - Störungen des Vermittlungsservers beenden das Spiel NICHT
// ============================================================
export const SYMS = ['🐻', '🍎', '⭐', '🚗', '🌈', '🐟', '⚽', '🍦', '🚀', '🌻'];
export const ID_PREFIX = 'pausenhof-champions-v1-';
export const LOCAL = new URLSearchParams(location.search).has('local');   // Test: zwei Fenster im selben Browser
// Eigener Mehrspieler-Server (Cloudflare). Leer = Direktverbindung über PeerJS als Notlösung.
export const SERVER_URL = 'https://pausenhof-server.vviktor-tomm.workers.dev';
export const SERVER = (new URLSearchParams(location.search).get('server') || SERVER_URL).replace(/\/$/, '');
export const QP = new URLSearchParams(location.search);
export const NET = { pingEvery: 500, lagAfter: 1500, deadAfter: 4000, deadAway: 30000, retryEvery: 2500, giveUp: 90000, joinTimeout: 15000,
  snapFight: +QP.get('snap') || 3,      // im Kampf: Spielstand alle 3 Bilder = 20× pro Sekunde
  snapIdle: +QP.get('snapIdle') || 12,  // Intro, Rundenende, Pause: 5× pro Sekunde
  interp: QP.get('interp') !== '0',     // Gast glättet zwischen zwei Spielständen
  oppDelay: QP.has('od') ? +QP.get('od') : null, oppAhead: +QP.get('oa') || 0,   // Testschalter für die Gegner-Glättung
  pingIdle: 600, pingMax: 3000,         // Herzschlag nur bei Funkstille, spätestens alle 3 s (für die 📶-Anzeige)
  hbAlways: QP.has('hbAlways'), lag: +QP.get('lag') || 0, trace: QP.has('trace') };
export const N = { role: null, peer: null, conn: null, bc: null, ws: null, token: null, state: 'idle', session: null, other: null, hostId: null,
  vier: false, platz: 0, gaeste: {}, lobby: [], alle: false, spiegel: true, warteAuf: null, warteBis: 0,   // Tag-Team zu viert (Plätze 0–3, 0 = Gastgeber)
  myPick: null, otherPick: null, again: { me: false, other: false }, rin: { b: 0, p: 0, k: 0, x: 0 },
  last: 0, rtt: 0, lostAt: 0, otherAway: false, timer: null, retry: null, wake: null, lastBits: -1,
  lastStart: null, lastEnd: null, simDropUntil: 0, joinStarted: 0, lastSent: 0, lastPing: 0, cnt: {} };
export const now = () => performance.now();
export const overlay = document.getElementById('netOverlay'), ovText = document.getElementById('netOvText'), ovBtn = document.getElementById('netOvHome');
export function loadPeer() {
  if (window.Peer) return Promise.resolve();
  return new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'lib/peerjs.min.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
}
export function makePeer(id) { return id ? new Peer(id, { debug: 1, pingInterval: 4000 }) : new Peer({ debug: 1, pingInterval: 4000 }); }
export function netSend(m) {
  if (N.vier && N.role === 'guest' && N.platz) m.s = N.platz;   // Gast im 4er-Raum: Absender-Platz
  const ok = netSendRaw(m);
  if (ok) { N.lastSent = now(); N.cnt[m.t] = (N.cnt[m.t] || 0) + 1; }
  return ok;
}
export function netSendRaw(m) {
  if (now() < N.simDropUntil) return false;                        // Test: Funkloch simulieren
  try {
    if (N.bc) {
      const msg = { from: N.role, m }, bc = N.bc;
      if (NET.lag) setTimeout(() => { try { bc.postMessage(msg); } catch (e) {} }, NET.lag * (0.5 + Math.random()));   // Test: schwankende Leitung
      else bc.postMessage(msg);
      return true;
    }
    if (SERVER) {
      const w = N.ws;
      if (!w || w.readyState !== 1) return false;
      if (m.t === 'st' && w.bufferedAmount > 16000) return false;   // Leitung staut → Spielstand auslassen
      w.send(JSON.stringify(m)); return true;
    }
    const c = N.conn;
    if (!c || !c.open) return false;
    if (m.t === 'st' && c.dataChannel && c.dataChannel.bufferedAmount > 16000) return false;   // Leitung staut → Spielstand auslassen
    c.send(m); return true;
  } catch (e) { return false; }
}
export function wakeOn() { try { if ('wakeLock' in navigator && !N.wake && !document.hidden) navigator.wakeLock.request('screen').then(w => { N.wake = w; w.addEventListener('release', () => { N.wake = null; }); }).catch(() => {}); } catch (e) {} }
export function wakeOff() { try { N.wake && N.wake.release(); } catch (e) {} N.wake = null; }
export function netClose(silent) {
  if (N.state === 'ok' && !silent) netSend({ t: 'bye' });
  clearInterval(N.timer); clearInterval(N.retry);
  try { N.conn && N.conn.close(); } catch (e) {}
  try { N.peer && N.peer.destroy(); } catch (e) {}
  try { N.bc && N.bc.close(); } catch (e) {}
  try { if (N.ws) { const w = N.ws; N.ws = null; w.close(1000); } } catch (e) {}
  wakeOff();
  Object.assign(N, { role: null, peer: null, conn: null, bc: null, ws: null, token: null, state: 'idle', session: null, other: null, hostId: null,
    vier: false, platz: 0, gaeste: {}, lobby: [], alle: false, warteAuf: null, warteBis: 0,
    myPick: null, otherPick: null, again: { me: false, other: false }, timer: null, retry: null, otherAway: false,
    lastStart: null, lastEnd: null, lastBits: -1 });
  S.vs = false;
  overlay.classList.add('hidden'); document.getElementById('netq').classList.add('hidden');
}
export function netLost(text) {
  if (!N.role) return;
  netClose(true); leaveMatch();
  document.getElementById('netMsgText').textContent = text;
  show('scrNetMsg');
}
// ---------- Herzschlag & Überwachung ----------
export function startHeartbeat() {
  clearInterval(N.timer);
  N.timer = setInterval(() => {
    if (!N.role) return;
    if (N.state === 'ok') {
      if (NET.hbAlways || now() - N.lastSent > NET.pingIdle || now() - N.lastPing > NET.pingMax) {
        netSend({ t: 'ping', ts: now(), b: N.lastBits < 0 ? 0 : N.lastBits }); N.lastPing = now();
      }
      const limit = N.otherAway ? NET.deadAway : NET.deadAfter;
      if (now() - N.last > limit) broken('@r.noAnswer');
      if (N.vier && N.role === 'host') plaetzePruefen();
    }
    showNetStatus();
  }, NET.pingEvery);
}
export function netReady() {
  if (N.vier && N.role === 'host') return N.state === 'ok' && !fehlenderPlatz();
  return N.state === 'ok' && !N.otherAway && now() - N.last < NET.lagAfter;
}
export function showNetStatus() {
  const q = document.getElementById('netq');
  if (!N.role || !G || !G.net) { q.classList.add('hidden'); }
  else {
    q.classList.remove('hidden');
    const ms = Math.round(N.rtt);
    q.textContent = '📶 ' + (N.state === 'ok' ? ms + ' ms' : '…');
    q.className = ms < 90 ? 'good' : ms < 220 ? 'mid' : 'bad';
  }
  if (!N.role) { overlay.classList.add('hidden'); return; }
  let txt = null, btn = false;
  if (N.state === 'reconnecting') {
    const left = Math.max(0, Math.ceil((NET.giveUp - (now() - N.lostAt)) / 1000));
    txt = T('n.reconnect', { s: left }); btn = true;
  } else if (N.vier && N.role === 'host' && N.state === 'ok' && G && G.net && fehlenderPlatz()) { txt = T('n.waitFor', { n: fehlenderPlatz().name }); btn = true; }
  else if (N.vier && N.role === 'guest' && N.state === 'ok' && now() < N.warteBis) { txt = T('n.waitFor', { n: N.warteAuf }); btn = true; }
  else if (N.state === 'ok' && N.otherAway) { txt = T('n.away', { n: N.other }); btn = true; }
  else if (N.state === 'ok' && G && G.net && now() - N.last > NET.lagAfter) txt = T('n.wobbly');
  overlay.classList.toggle('hidden', !txt);
  if (txt) { ovText.textContent = txt; ovBtn.classList.toggle('hidden', !btn); }
}
export function broken(reason) {
  if (N.state !== 'ok') return;
  N.state = 'reconnecting'; N.lostAt = now(); N.otherAway = false;
  console.log('Verbindung unterbrochen:', reason);
  if (!N.bc && !SERVER) { try { N.conn && N.conn.close(); } catch (e) {} N.conn = null; }
  clearInterval(N.retry);
  N.retry = setInterval(() => {
    if (N.state !== 'reconnecting') { clearInterval(N.retry); return; }
    if (now() - N.lostAt > NET.giveUp) { netLost(T('n.lostWhy', { r: TX(reason) })); return; }
    if (N.role === 'guest') guestDial(); else hostKeepAlive();
  }, NET.retryEvery);
  if (N.role === 'guest') guestDial(); else hostKeepAlive();
  showNetStatus();
}
export function resumed() {
  N.state = 'ok'; N.last = now(); clearInterval(N.retry);
  showNetStatus(); wakeOn();
}
// ---------- Gastgeber ----------
export async function hostRoom(vier) {
  netClose(true); N.role = 'host'; S.vs = true; N.vier = !!vier; N.platz = 0;
  document.getElementById('scrHost').classList.toggle('vier', N.vier); lobbyZeigen();
  const code = [0, 0, 0, 0].map(() => Math.floor(Math.random() * SYMS.length));
  document.getElementById('codeShow').innerHTML = code.map(i => `<span>${SYMS[i]}</span>`).join('');
  const msg = document.getElementById('hostMsg');
  show('scrHost'); startHeartbeat();
  N.hostId = ID_PREFIX + code.join('');
  if (LOCAL) { N.bc = new BroadcastChannel(N.hostId); N.bc.onmessage = e => { if (e.data.from !== 'host') onNet(e.data.m); }; msg.textContent = T('n.waiting'); return; }
  msg.textContent = T('n.opening');
  if (SERVER) { N.token = geraetToken(); wsOpen(); return; }
  try { await loadPeer(); } catch (e) { return netLost(T('n.noInternet')); }
  if (N.role !== 'host') return;
  hostPeer();
}
export function hostPeer() {
  const msg = document.getElementById('hostMsg');
  try { N.peer && N.peer.destroy(); } catch (e) {}
  const peer = N.peer = makePeer(N.hostId);
  peer.on('open', () => { if (!N.other) msg.textContent = T('n.waiting'); });
  peer.on('disconnected', () => {   // nur der Vermittlungsserver ist weg – die Spielverbindung läuft weiter
    setTimeout(() => { try { if (N.peer === peer && peer.disconnected && !peer.destroyed) peer.reconnect(); } catch (e) {} }, 1500);
  });
  peer.on('error', err => {
    if (N.peer !== peer) return;
    if (err.type === 'unavailable-id') {
      if (!N.other) { hostRoom(); return; }            // Code vergeben → neuer Code
      setTimeout(() => { if (N.peer === peer && N.role === 'host') hostPeer(); }, 3000);   // Server hält alte Sitzung noch kurz fest
      return;
    }
    if (!N.other) msg.textContent = T('n.retry');
    if (peer.destroyed || err.type === 'network' || err.type === 'server-error' || err.type === 'socket-error' || err.type === 'socket-closed')
      setTimeout(() => { if (N.peer === peer && N.role === 'host') { try { peer.disconnected && !peer.destroyed ? peer.reconnect() : hostPeer(); } catch (e) { hostPeer(); } } }, 3000);
  });
  peer.on('connection', conn => {
    if (N.state === 'ok' && N.conn && N.conn.open) { conn.on('open', () => conn.close()); return; }   // es spielt schon jemand
    const old = N.conn; N.conn = conn; wireConn(conn);
    try { old && old !== conn && old.close(); } catch (e) {}
  });
}
export function hostKeepAlive() {   // während der Gast neu wählt: beim Server erreichbar bleiben
  if (SERVER && !LOCAL) { if (!N.ws || N.ws.readyState > 1) wsOpen(); return; }
  if (LOCAL || !N.peer) return;
  try { if (N.peer.destroyed) hostPeer(); else if (N.peer.disconnected) N.peer.reconnect(); } catch (e) {}
}
// ---------- Gast ----------
export async function joinRoom(code) {
  netClose(true); N.role = 'guest'; S.vs = true;
  const msg = document.getElementById('joinMsg'); msg.textContent = T('n.connecting');
  N.hostId = ID_PREFIX + code.join(''); N.joinStarted = now(); N.notFound = LOCAL;
  startHeartbeat();
  if (LOCAL) {
    N.bc = new BroadcastChannel(N.hostId); N.bc.onmessage = e => { if (e.data.from !== 'guest') onNet(e.data.m); };
    N.token = geraetToken(); netSend({ t: 'hello', name: S.pname, session: null, tk: N.token });
  } else if (SERVER) {
    N.token = geraetToken(); guestDial();
  } else {
    try { await loadPeer(); } catch (e) { joinFailed(T('n.noInternet')); return; }
    if (N.role !== 'guest') return;
    guestDial();
  }
  // erste Verbindung: regelmäßig nachfassen, bis der Gastgeber antwortet
  clearInterval(N.retry);
  N.retry = setInterval(() => {
    if (N.role !== 'guest' || N.session) { clearInterval(N.retry); return; }
    if (now() - N.joinStarted > NET.joinTimeout) { joinFailed(T(N.notFound ? 'n.noRoom' : 'n.fail')); return; }
    if (LOCAL) netSend({ t: 'hello', name: S.pname, session: null, tk: N.token }); else guestDial();
  }, NET.retryEvery);
}
export function joinFailed(text) { document.getElementById('joinMsg').textContent = text; netClose(true); resetSlots(); }
export function guestDial() {
  if (LOCAL) { netSend({ t: 'hello', name: S.pname, session: N.session, tk: N.token }); return; }
  if (SERVER) {
    if (!N.ws || N.ws.readyState > 1) wsOpen();
    else if (N.ws.readyState === 1) netSend({ t: 'hello', name: S.pname, session: N.session, tk: N.token });
    return;
  }
  const dial = () => {
    try { N.conn && N.conn.close(); } catch (e) {}
    const c = N.peer.connect(N.hostId, { reliable: true, serialization: 'json' });
    N.conn = c; wireConn(c);
  };
  try {
    if (!N.peer || N.peer.destroyed) {
      const peer = N.peer = makePeer();
      peer.on('open', () => { if (N.peer === peer) dial(); });
      peer.on('disconnected', () => setTimeout(() => { try { if (N.peer === peer && peer.disconnected && !peer.destroyed) peer.reconnect(); } catch (e) {} }, 1500));
      peer.on('error', err => { if (N.peer !== peer) return; if (err.type === 'peer-unavailable') N.notFound = true; if (peer.destroyed) N.peer = null; });
    } else if (N.peer.disconnected) { N.peer.reconnect(); }
    else if (N.peer.open) dial();
  } catch (e) { N.peer = null; }
}
export function wsOpen() {
  try { if (N.ws) { const old = N.ws; N.ws = null; old.close(1000); } } catch (e) {}
  const url = SERVER.replace(/^http/, 'ws') + '/room/' + N.hostId + '?role=' + N.role + '&token=' + N.token;
  let ws;
  try { ws = N.ws = new WebSocket(url); } catch (e) { N.ws = null; return; }
  ws.onopen = () => {
    if (N.ws !== ws) return;
    if (N.role === 'host' && !N.other) document.getElementById('hostMsg').textContent = T('n.waiting');
    if (N.role === 'guest') netSend({ t: 'hello', name: S.pname, session: N.session, tk: N.token });
  };
  ws.onmessage = e => {
    if (N.ws !== ws) return;
    let m; try { m = JSON.parse(e.data); } catch (err) { return; }
    if (m.t === '_taken') { if (N.role === 'host' && !N.other && !Object.keys(N.gaeste).length) hostRoom(N.vier); return; }   // Code schon vergeben → neuer Code
    if (m.t === '_full') { if (N.role === 'guest' && !N.session) joinFailed(T('n.full')); return; }   // Raum voll
    if (m.t === '_peer') {
      if (N.role === 'guest' && !N.session) { N.notFound = !m.on; if (m.on) netSend({ t: 'hello', name: S.pname, session: null, tk: N.token }); }
      return;
    }
    onNet(m);
  };
  ws.onclose = () => {
    if (N.ws !== ws) return;
    N.ws = null;
    if (N.state === 'ok') broken('@r.server');
    else if (N.role === 'host' && !N.other) { document.getElementById('hostMsg').textContent = T('n.serverDown'); setTimeout(() => { if (N.role === 'host' && !N.ws) wsOpen(); }, 3000); }
  };
  ws.onerror = () => {};
}
export function wireConn(conn) {
  conn.on('open', () => {
    if (conn !== N.conn) return;
    N.last = now();
    if (N.role === 'guest') netSend({ t: 'hello', name: S.pname, session: N.session });
  });
  conn.on('data', m => { if (conn === N.conn) onNet(m); });
  const dead = () => { if (conn === N.conn && N.state === 'ok') broken('@r.closed'); };
  conn.on('close', dead); conn.on('error', dead);
}
// ---------- Nachrichten ----------
export function onNet(m) {
  if (now() < N.simDropUntil || !m || !m.t) return;
  N.last = now();
  if (N.role === 'guest' && m.an !== undefined && m.an !== N.token && m.an !== N.platz) return;   // Nachricht für ein anderes Gerät
  if (N.role === 'host' && N.state === 'reconnecting' && N.session && m.t !== 'hello' && (!N.vier || (m.s && N.gaeste[m.s]))) resumed();   // eigene Leitung war weg, Gast ist noch da
  if (N.role === 'host' && N.vier) { onNet4(m); return; }
  switch (m.t) {
    case 'hello':   // nur beim Gastgeber
      if (N.role !== 'host') return;
      if (N.session && m.session === N.session) {          // Gast ist zurück → weiter wie vorher
        netSend({ t: 'welcome', session: N.session, name: S.pname, resume: true });
        resumed(); resendState();
      } else if (!N.other) {                                // erster Kontakt
        N.session = Math.random().toString(36).slice(2, 10); N.other = m.name;
        netSend({ t: 'welcome', session: N.session, name: S.pname });
        resumed(); connected();
      } else if (m.tk) netSend({ t: 'voll', an: m.tk });   // es spielt schon jemand
      break;
    case 'welcome':  // nur beim Gast
      if (N.role !== 'guest') return;
      if (!N.session) {
        N.session = m.session; N.other = m.name; resumed();
        if (m.vier) { N.vier = true; N.platz = m.platz; document.getElementById('joinMsg').textContent = T('n.here', { n: m.name }); sfx.win(); wakeOn(); lobbyZeigen(); }
        else connected();
      }
      else if (m.session === N.session) { resumed(); if (N.myPick && !(G && G.net)) netSend({ t: 'pick', ch: N.myPick.ch, mode: N.myPick.mode, partner: N.myPick.partner }); }
      break;
    case 'voll': if (N.role === 'guest' && !N.session) joinFailed(T('n.full')); break;
    case 'lobby': if (N.role === 'guest') { N.lobby = m.namen; N.lobbyBereit = m.bereit || []; lobbyZeigen(); updateWait(); } break;
    case 'alle': if (N.role === 'guest' && !(G && G.net)) { N.alle = true; setTimeout(() => { if (N.role && !(G && G.net)) showMode(); }, 900); } break;
    case 'zurueck': if (N.role === 'guest' && !(G && G.net)) { N.alle = false; N.myPick = null; show('scrJoin'); lobbyZeigen(); } break;
    case 'warte': if (N.role === 'guest') { N.warteAuf = m.n; N.warteBis = now() + 1500; showNetStatus(); } break;
    case 'nochmal': if (N.role === 'guest') { N.nochmalZahl = m.n; updateAgain(); } break;
    case 'ping': netSend({ t: 'pong', ts: m.ts }); if (N.role === 'host' && typeof m.b === 'number') N.rin.b = m.b; break;
    case 'pong': if (m.an !== undefined && m.an !== N.platz) break; N.rtt = N.rtt ? N.rtt * 0.7 + (now() - m.ts) * 0.3 : now() - m.ts; break;
    case 'pick': N.otherPick = { ch: m.ch, mode: m.mode, name: N.other, partner: m.partner || null }; updateWait(); tryStart(); break;
    case 'start': if (N.role === 'guest' && !(G && G.net)) { if (m.vier) startVs4(m, 'guest'); else startGuestMatch(m); } break;
    case 'in': if (N.role === 'host') { N.rin.b = m.b; N.rin.p += m.p; N.rin.k += m.k; N.rin.x += m.x; N.rin.t += m.w || 0; N.urgent = true; } break;
    case 'st': if (N.role === 'guest' && G && G.net === 'guest') applySnap(m); break;
    case 's3': case 'i3': case 'e3': if (io.netz3d) io.netz3d(m); break;   // 3D-Spiel: Bild-Stand, Eingaben, Ereignisse
    case 'end': if (N.role === 'guest' && G && G.net) netEnd(N.spiegel ? m.w === 1 : m.w === 0); break;   // gespiegelt = Team rechts beim Gastgeber
    case 'again': N.again.other = true; updateAgain(); break;
    case 'away': N.otherAway = true; showNetStatus(); break;
    case 'back': N.otherAway = false; showNetStatus(); break;
    case 'bye': netLost(T('n.left', { n: m.n || N.other || T('n.player') })); break;
  }
}
export function resendState() {   // nach Wiederverbindung: Gast auf den aktuellen Stand bringen
  if (G && G.net === 'host' && N.lastStart) netSend(N.lastStart);
  else if (!G && N.lastEnd) netSend(N.lastEnd);
}
export function connected() {
  const t = T('n.here', { n: N.other });
  document.getElementById('hostMsg').textContent = t; document.getElementById('joinMsg').textContent = t;
  sfx.win(); wakeOn();
  setTimeout(() => { if (N.role) showMode(); }, 900);
}
document.addEventListener('visibilitychange', () => {
  if (!N.role) return;
  if (document.hidden) netSend({ t: 'away' });
  else { netSend({ t: 'back' }); wakeOn(); N.last = Math.max(N.last, now() - 1000); if (N.state === 'reconnecting' && N.role === 'guest') guestDial(); }
});
// ---------- Auswahl & Start ----------
export function netPick(partner) {   // partner: Tag-Team-Partner oder null (allein)
  N.myPick = { ch: S.ch, mode: S.mode, name: S.pname, partner: partner || null };
  if (N.vier && N.role === 'host') { sendLobby(); updateWait(); show('scrWait'); tryStart(); return; }
  netSend({ t: 'pick', ch: S.ch, mode: S.mode, partner: partner || null });
  updateWait(); show('scrWait'); tryStart();
}
export function updateWait() {
  if (N.vier) { const b = N.role === 'host' ? [!!N.myPick, ...[1, 2, 3].map(i => !!(N.gaeste[i] && N.gaeste[i].pick))] : N.lobbyBereit || []; document.getElementById('waitMsg').textContent = T('n.bereitVon', { a: b.filter(Boolean).length, b: 4 }); lobbyZeigen(); return; }
  document.getElementById('waitMsg').textContent = N.otherPick ? T('n.isReady', { n: N.other }) : T('n.waitFor', { n: N.other || T('n.player') });
}
export function tryStart() {
  if (N.vier) {
    if (N.role !== 'host' || !N.myPick || (G && G.net) || [1, 2, 3].some(i => !N.gaeste[i] || !N.gaeste[i].pick)) return;
    const m = { t: 'start', vier: true, spieler: [N.myPick, ...[1, 2, 3].map(i => ({ ...N.gaeste[i].pick, name: N.gaeste[i].name }))] };
    N.lastStart = m; N.lastEnd = null; netSend(m); N.again = { me: false, other: false }; for (const i of [1, 2, 3]) N.gaeste[i].again = false;
    startVs4(m, 'host'); return;
  }
  if (N.role !== 'host' || !N.myPick || !N.otherPick || (G && G.net)) return;
  const m = { t: 'start', host: { ...N.myPick }, guest: { ...N.otherPick } };
  if (m.host.partner || m.guest.partner) for (const w of [m.host, m.guest]) if (!w.partner) {   // Tag-Team, sobald einer einen Partner wählt; sonst Zufallspartner
    const frei = ORDER.filter(k => ![m.host.ch, m.guest.ch, m.host.partner, m.guest.partner].includes(k)); w.partner = frei[Math.floor(Math.random() * frei.length)];
  }
  N.lastStart = m; N.lastEnd = null; netSend(m); N.again = { me: false, other: false };
  startVs(m.host, m.guest, 'host');
}
export function startGuestMatch(m) { N.again = { me: false, other: false }; startVs(m.guest, m.host, 'guest'); }
export function startVs(me, them, role) {
  setSpiegel(role === 'guest');
  const p = makeFighter(me.ch, 260, 1, false), c = makeFighter(them.ch, 380, -1, true);
  const cmb = m => m === 'monster' || m === 'normal' ? COMBOS.normal : COMBOS.leicht, dmg = m => ({ leicht: 1.5, mittel: 1.3 }[m] || 1);
  p.combos = combosFor(me.mode, null); c.combos = combosFor(them.mode, null); p.griffe = c.griffe = griffeFor(null);   // im Mehrspieler sind alle Tricks frei
  p.dmgMul = dmg(me.mode); c.dmgMul = dmg(them.mode);   // Schadens-Bonus je Stärke (leicht ×1,5, mittel ×1,3)
  p.gift = giftType(p, c); c.gift = giftType(c, p);
  p.dname = me.name; c.dname = them.name;
  setG({ f: [p, c], frame: 0, phase: 'intro', phaseT: 0, round: 1, wins: [0, 0], timer: ROUND_TIME * 60,
    projs: [], words: [], bursts: [], parts: [], hitstop: 0, shake: 0, camX: 120, net: role, events: [] });
  N.rin = { b: 0, p: 0, k: 0, x: 0, t: 0 }; N.last = now(); N.lastBits = -1;
  G.ai = readRemote;
  if (io.vs3d) { G.phase = 'd3'; hideAll(); wakeOn(); io.vs3d(me, them, role); return; }   // 3D-Spiel: Kampf in der 3D-Ansicht, gleiche Verbindung
  const tag = !!(me.partner && them.partner);
  if (tag) {   // Tag-Team: gleiche Regeln wie gegen den Computer (kern/kampf.js), der Gast spiegelt nur
    const p2 = makeFighter(me.partner, 200, 1, false), c2 = makeFighter(them.partner, 440, -1, true);
    Object.assign(p2, { combos: p.combos, griffe: p.griffe, dmgMul: p.dmgMul, dname: me.name }); Object.assign(c2, { combos: c.combos, griffe: c.griffe, dmgMul: c.dmgMul, dname: them.name });
    p2.gift = giftType(p2, c); c2.gift = giftType(c2, p);
    Object.assign(G, { tag: true, bank: [p2, c2], siegeNoetig: 1, aiMaker: () => readRemote });
    drawFace('bf0', p2.ch); drawFace('bf1', c2.ch);
  }
  document.body.classList.toggle('tag', tag);
  drawFace('face0', p.ch); drawFace('face1', c.ch);
  document.getElementById('name0').textContent = me.name;
  document.getElementById('name1').textContent = them.name;
  hideAll(); document.getElementById('hud').classList.remove('hidden'); document.body.classList.add('fighting');
  wakeOn();
  if (role === 'host') startRound();
}
export function readRemote() {
  const b = N.rin.b, o = { l: b & 1, r: b & 2, u: b & 4, d: b & 8, pP: N.rin.p > 0, kP: N.rin.k > 0, xP: N.rin.x > 0, tP: N.rin.t > 0 };
  N.rin.p = N.rin.k = N.rin.x = N.rin.t = 0; return o;
}
// Gastgeber → Gast: Spielstand 30× pro Sekunde (Effekte gehen nie verloren)
export const r1 = v => Math.round(v * 10) / 10;
export const pack = f => [r1(f.x), r1(f.y), f.dir, f.state, f.t, f.moveKey || '', r1(f.hp), Math.round(f.meter), r1(f.walk), f.maxHp, f.ch, (f.schild > 0 ? 1 : 0) | (f.verliebt > 0 ? 2 : 0), f.abdruck || '', Math.round(f.schaden || 0), f.platz ?? -1];
export function sendSnapshot() {
  if (N.state !== 'ok') return;
  const since = G.frame - (G.lastSnap ?? -999), rate = G.phase === 'fight' ? NET.snapFight : NET.snapIdle;
  if (since < rate && !((G.events.length || N.urgent) && since >= 1)) return;   // Treffer, Effekte & Antwort auf Gast-Eingaben sofort, sonst im Takt
  const ok = netSend({ t: 'st', fr: G.frame, ph: G.phase, pt: G.phaseT, tm: G.timer, w: G.wins, sh: G.shake, lo: G.loser ? G.f.indexOf(G.loser) : -1,
    f: [pack(G.f[0]), pack(G.f[1])], bk: G.tag ? G.bank.map(b => b ? r1(b.hp) : 0) : undefined, pj: G.projs.map(p => [r1(p.x), r1(p.y), p.vx, p.kind, p.t, p.r, p.vy || 0, p.gift || '']), ev: G.events });
  if (ok) { G.events = []; G.lastSnap = G.frame; N.urgent = false; }
  else if (G.events.length > 200) G.events.splice(0, G.events.length - 200);
}
// Der Gast sieht alles gespiegelt: die eigene Figur steht links
export let mir = x => STAGE_W - x;
let SG = -1;   // Richtungs-Vorzeichen: -1 = gespiegelt (Gast in Team rechts), 1 = wie beim Gastgeber
const H = i => N.spiegel ? 1 - i : i;   // Index beim Gastgeber für die eigene Seite i
export function setSpiegel(sp) { N.spiegel = sp; mir = sp ? x => STAGE_W - x : x => x; SG = sp ? -1 : 1; }
export function unpack(f, a) {
  f.x = mir(a[0]); f.y = a[1]; f.dir = SG * a[2]; f.state = a[3]; f.t = a[4];
  f.moveKey = a[5]; f.move = a[5] ? MOVES[a[5]] : null; f.hp = a[6]; f.meter = a[7]; f.walk = a[8]; if (a[9]) f.maxHp = a[9];
}
export function playEvent(e) {
  if (e.k === 'w') { G.words.push({ text: e.text, args: e.args, x: mir(e.x), y: e.y, col: e.col, scale: e.scale, stroke: e.stroke, t: 0, rot: (Math.random() - 0.5) * 0.4 }); crowdReact(mir(e.x)); }
  else if (e.k === 'tn') { G.taunt = { key: e.key, w: H(e.w) }; G.lastTaunt = e.key; crowdReact(0, true); }
  else if (e.k === 'u') G.bursts.push({ x: mir(e.x), y: e.y, t: 0, life: e.life, size: e.size, col: e.col });
  else if (e.k === 'q') G.parts.push({ type: e.type, col: e.col, x: mir(e.x), y: e.y, vx: SG * e.vx, vy: e.vy, life: e.life });
  else if (e.k === 'x') sfx[e.n] && sfx[e.n]();
  else if (e.k === 'b') banner(e.text, e.args, e.top);
  else if (e.k === 's') say(e.text, e.pitch, e.args);
  if (e.k === 'b' && e.text === '@b.go') setTimeout(() => { if (G && G.phase === 'fight') hideAll(); }, 500);
}
// Figur zwischen zwei Spielständen A und B (a = 0..1) darstellen
export function setFighter(f, A, B, a, since) {
  let x = A[0], y = A[1], t = A[4] + since, walk = A[8];
  if (B && Math.abs(B[0] - A[0]) < 60 && Math.abs(B[1] - A[1]) < 60) {   // große Sprünge (neue Runde) nicht verschmieren
    x = lerp(A[0], B[0], a); y = lerp(A[1], B[1], a); walk = lerp(A[8], B[8], a);
    if (B[3] === A[3] && B[5] === A[5] && B[4] >= A[4]) t = lerp(A[4], B[4], a);
  }
  f.x = mir(x); f.y = y; f.dir = SG * A[2]; f.state = A[3]; f.t = Math.round(t);
  f.moveKey = A[5]; f.move = A[5] ? MOVES[A[5]] : null; f.hp = A[6]; f.meter = A[7]; f.walk = walk; if (A[9]) f.maxHp = A[9];
  f.schild = A[11] & 1 ? 1 : 0; f.verliebt = A[11] & 2 ? 1 : 0; f.abdruck = A[12] || null; f.schaden = A[13] || 0;
}
// Tag-Team beim Gast: steht laut Spielstand die andere Figur im Ring, die eigenen Objekte tauschen
export function tagSync(side, A) {   // A = Spielstand der Figur: Platz (4er) oder Tier (2er) bestimmt, wer im Ring steht
  const k = A[14] >= 0 ? A[14] : A[10], id = f => (A[14] >= 0 ? f.platz : f.ch);
  if (!G.tag || k == null || id(G.f[side]) === k || !G.bank[side] || id(G.bank[side]) !== k) return;
  const out = G.f[side]; G.f[side] = G.bank[side]; G.bank[side] = out; teamWechsel();
}
export function applyState(m, n, a, since, ohneMich) {
  const i0 = H(0), i1 = H(1);   // Gastgeber-Index der eigenen Seite (links) und der Gegenseite
  tagSync(1, m.f[i1]); if (!ohneMich) tagSync(0, m.f[i0]);
  if (G.tag && m.bk) { G.bank[0].hp = m.bk[i0]; G.bank[1].hp = m.bk[i1]; }
  const [me, them] = G.f;
  if (!ohneMich) setFighter(me, m.f[i0], n && n.f[i0], a, since);
  setFighter(them, m.f[i1], n && n.f[i1], a, since);
  G.phase = m.ph === 'over' ? 'end' : m.ph; G.phaseT = m.pt; G.timer = m.tm; G.wins = [m.w[i0], m.w[i1]];
  if (G.shownSnap !== m) { G.shake = m.sh; G.shownSnap = m; }
  G.loser = m.lo === i0 ? me : m.lo === i1 ? them : null;
  G.projs = m.pj.map(p => ({ x: mir(p[0] + p[2] * since), y: p[1] + (p[6] || 0) * since, vx: SG * p[2], vy: p[6] || 0, kind: p[3], t: p[4] + since, r: p[5], gift: p[7] || 'kiss' }));
}
export function applySnap(m) {
  if (!NET.interp || m.fr == null) {   // alte Methode: sofort anzeigen
    applyState(m, null, 0, 0); for (const e of m.ev) playEvent(e); return;
  }
  const t = now();
  G.evq ||= []; for (const e of m.ev) G.evq.push({ fr: m.fr, e });   // Effekte genau dann zeigen, wenn das Bild dort ankommt
  G.snaps ||= [];
  const last = G.snaps[G.snaps.length - 1];
  if (last && m.fr <= last.fr) return;   // veraltet (überholt)
  if (last) {
    G.snapGap = G.snapGap ? G.snapGap * 0.8 + Math.min(12, m.fr - last.fr) * 0.2 : m.fr - last.fr;
    const dev = Math.abs((t - last.recv) - (m.fr - last.fr) * 1000 / 60);
    G.jit = (G.jit || 0) * 0.9 + dev * 0.1;
  }
  G.snaps.push({ fr: m.fr, m, recv: t });
  if (G.snaps.length > 40) G.snaps.splice(0, G.snaps.length - 40);
  if (G.rclock == null) G.rclock = m.fr;
}
// Stand einer Figur zu einem (gebrochenen) Zeitpunkt im Spielstand-Puffer; kurz über den neuesten Stand hinaus wird vorausberechnet
export function frameAt(clock, idx, maxAhead) {
  const S2 = G.snaps; let i = S2.length - 1; while (i > 0 && S2[i].fr > clock) i--;
  const A = S2[i], B = S2[i + 1];
  if (B) return { A: A.m.f[idx], B: B.m.f[idx], a: Math.max(0, Math.min(1, (clock - A.fr) / (B.fr - A.fr))), since: 0, m: A.m, n: B.m };
  const P = S2[i - 1], ahead = Math.max(0, Math.min(maxAhead, clock - A.fr));
  let X = A.m.f[idx];
  if (ahead > 0 && P && A.fr > P.fr) {   // Vorausberechnung aus der letzten Bewegung
    const pf = P.m.f[idx], k = ahead / (A.fr - P.fr);
    if (pf[3] === X[3] && Math.abs(X[0] - pf[0]) < 40) { X = X.slice(); X[0] += (X[0] - pf[0]) * k; X[1] = Math.min(0, X[1] + (X[1] - pf[1]) * k); }
  }
  return { A: X, B: null, a: 0, since: ahead, m: A.m, n: null };
}
export function guestInterp() {
  const S2 = G.snaps; if (!S2 || !S2.length) return;
  const last = S2[S2.length - 1];
  // Gegner: um einen Spielstand-Abstand + kleine Reserve verzögert, damit er ruckelfrei läuft
  const delay = NET.oppDelay != null && G.phase === 'fight' ? NET.oppDelay : Math.max(2, Math.min(14, (G.snapGap || 3) + Math.min(1.5, (G.jit || 0) / 16.7)));
  const est = last.fr + (now() - last.recv) * 0.06;   // geschätztes aktuelles Bild beim Gastgeber
  G.rclock += 1;
  const diff = (est - delay) - G.rclock;
  if (Math.abs(diff) > 24) G.rclock = est - delay; else G.rclock += diff * 0.08;
  if (G.rclock > last.fr + NET.oppAhead) G.rclock = last.fr + NET.oppAhead;
  // eigene Figur: so aktuell wie möglich (neuester Stand + höchstens 2 Bilder Vorausberechnung)
  G.oclock = Math.min(Math.max(G.rclock, est), last.fr + 2);
  const o = frameAt(G.rclock, H(1), NET.oppAhead), me = frameAt(G.oclock, H(0), 2);
  applyState(o.m, o.n, o.a, o.since, true);
  tagSync(0, me.A);   // eigene Figur nach dem neuesten Stand
  setFighter(G.f[0], me.A, me.B, me.a, me.since);
  let i = S2.length - 1; while (i > 0 && S2[i].fr > G.rclock) i--;
  if (i > 1) S2.splice(0, i - 1);
  if (G.evq && G.evq.length) { const due = G.evq.filter(q => q.fr <= G.rclock + 0.5); if (due.length) { G.evq = G.evq.filter(q => q.fr > G.rclock + 0.5); due.forEach(q => playEvent(q.e)); } }
}
export function guestStep() {
  G.frame++;
  const i = readHuman();
  const b = (N.spiegel ? (i.r ? 1 : 0) | (i.l ? 2 : 0) : (i.l ? 1 : 0) | (i.r ? 2 : 0)) | (i.u ? 4 : 0) | (i.d ? 8 : 0);   // gespiegelt: links/rechts getauscht
  const p = i.pP ? 1 : 0, k = i.kP ? 1 : 0, x = i.xP ? 1 : 0, t = i.tP ? 1 : 0;
  if (G.vier && G.bank[0] && G.bank[0].platz === G.ich) {   // zu viert auf der Bank: nur „rufen“ schicken (spart Nachrichten)
    if (t && N.state === 'ok') netSend({ t: 'in', b: 0, p: 0, k: 0, x: 0, w: 1 });
    N.lastBits = -1;
  } else if (N.state === 'ok' && (b !== N.lastBits || p || k || x || t)) { if (netSend(t ? { t: 'in', b, p, k, x, w: 1 } : { t: 'in', b, p, k, x })) N.lastBits = b; }
  if (NET.interp) guestInterp();
  if (G.vier) bankAnzeige();
  if (NET.trace && G.f) (window.__trG ||= []).push([performance.timeOrigin + now(), mir(G.f[1].x), mir(G.f[0].x), G.rclock ?? -1]);
  const [a, c] = G.f, mid = (a.x + c.x) / 2;
  G.camX += (Math.max(0, Math.min(STAGE_W - VW, mid - VW / 2)) - G.camX) * 0.12;
  ageFx();
}
export function netEnd(won) {
  if (N.role === 'host') { N.lastEnd = { t: 'end', w: won ? 0 : 1 }; netSend(N.lastEnd); }
  leaveMatch();
  const gegen = N.vier ? '🤝 ' + teamNamen(false).join(' & ') : N.other;
  save.vs ??= {}; const key = S.profile + '|' + gegen; save.vs[key] ??= [0, 0]; save.vs[key][won ? 0 : 1]++; persist();
  document.getElementById('netEndTitle').textContent = T(won ? 'n.won' : 'n.lostMatch');
  document.getElementById('netEndScore').textContent = (N.vier ? teamNamen(true).join(' & ') : S.pname) + '  ' + save.vs[key][0] + ' : ' + save.vs[key][1] + '  ' + gegen;
  document.getElementById('netEndWait').textContent = '';
  if (won) { sfx.win(); say('@s.won', 1.5); }
  show('scrNetEnd');
}
export function updateAgain() {
  const el = document.getElementById('netEndWait');
  if (N.vier) {
    const n = N.role === 'host' ? (N.again.me ? 1 : 0) + [1, 2, 3].filter(i => N.gaeste[i] && N.gaeste[i].again).length : N.nochmalZahl || 0;
    el.textContent = n ? T('n.nochmalVon', { a: n }) : '';
    if (N.role === 'host') { netSend({ t: 'nochmal', n }); if (n === 4) { el.textContent = T('n.letsgo'); tryStart(); } }
    return;
  }
  if (N.again.me && N.again.other) { el.textContent = T('n.letsgo'); tryStart(); return; }
  el.textContent = N.again.me ? T('n.waitFor', { n: N.other }) : N.again.other ? T('n.again', { n: N.other }) : '';
}
document.getElementById('netOvHome').onclick = () => { sfx.click(); netClose(); showPlay(); };
// Menüs für den Mehrspieler
export let joinCode = [];
export function showPlay() {
  netClose(true); leaveMatch();
  document.getElementById('playTitle').textContent = S.pname;
  let w = 0; for (const k in (save.vs || {})) if (k.startsWith(S.profile + '|')) w += save.vs[k][0];
  document.getElementById('vsScore').textContent = w ? '🏆 ' + w : '';
  show('scrPlay');
}
export function renderSlots() {
  document.getElementById('codeSlots').innerHTML = [0, 1, 2, 3].map(i => joinCode[i] !== undefined ? `<span>${SYMS[joinCode[i]]}</span>` : '<span class="empty"></span>').join('');
}
export function resetSlots() { joinCode = []; renderSlots(); }
export function showJoin() {
  netClose(true); resetSlots(); document.getElementById('joinMsg').textContent = ''; show('scrJoin');
}
(function buildPad() {
  const padEl = document.getElementById('symPad');
  SYMS.forEach((s, i) => {
    const b = document.createElement('button'); b.textContent = s;
    b.onclick = () => { if (joinCode.length >= 4 || N.role) return; sfx.click(); joinCode.push(i); renderSlots(); if (joinCode.length === 4) joinRoom(joinCode.slice()); };
    padEl.appendChild(b);
  });
  const del = document.createElement('button'); del.textContent = '⌫';
  del.onclick = () => { if (N.role) return; joinCode.pop(); renderSlots(); document.getElementById('joinMsg').textContent = ''; };
  padEl.appendChild(del);
})();
document.getElementById('btnHost').onclick = () => { sfx.click(); hostRoom(); };
document.getElementById('btnHost4').onclick = () => { sfx.click(); hostRoom(true); };
document.getElementById('btnJoin').onclick = () => { sfx.click(); showJoin(); };
document.getElementById('btnNetMsgOk').onclick = () => { sfx.click(); showPlay(); };
document.getElementById('btnNetHome').onclick = () => { sfx.click(); netClose(); showPlay(); };
document.getElementById('btnNetAgain').onclick = () => { sfx.click(); if (!N.role) return; N.again.me = true; netSend({ t: 'again' }); updateAgain(); };
