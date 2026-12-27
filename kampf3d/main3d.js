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
import { kombosFuer, istFrei, neuFrei, tastenText, text } from './kombos.js';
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
  return { dmgA: (p.dmgMul / 1.5).toFixed(3), dmgB: c.dmgMul.toFixed(3), hpB: (c.maxHp / 200).toFixed(3), pause: pause.toFixed(2), ki: ki.toFixed(3) };
}
// 1 gegen den Computer (20 Level, Kampagne)
io.fight3d = o => {
  const stufe = S.mode === 'leicht' ? 'leicht' : S.mode === 'monster' ? 'schwer' : 'mittel';
  const [p, c] = G.f;   // Küsse wie im 2D-Spiel: Geschenk je Paar (Lehrer: Apfel/Stern), Kuss-Varianten nur mit Griffen
  oeffne({ tier: S.ch, gegner: o.opp, stufe, profil: S.profile || '', nameA: S.pname || '', ...staerke(o),
    giftA: giftType(p, c), giftB: giftType(c, p), kvA: p.griffe.length ? 1 : 0, kvB: 0, ...(S.profile ? { sterne: totalStars(S.profile) } : {}) });
};
// Zu zweit: der Gastgeber rechnet (Figur links), der Gast zeigt gespiegelt
io.vs3d = (me, them, role) => {
  const dmg = m => ({ leicht: 1.5, mittel: 1.3 }[m] || 1) / 1.3;
  const host = role === 'host' ? me : them, gast = role === 'host' ? them : me;
  oeffne({ netz: role === 'host' ? 'host' : 'gast', tier: host.ch, gegner: gast.ch, nameA: host.name || '', nameB: gast.name || '',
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
  for (const k of liste) {
    const frei = istFrei(k, sterne);
    c.push((frei ? '' : '🔒 ') + tastenText(k) + ' ' + text(k.name, LANG) + (frei ? '' : ` · ${k.ab} ⭐`));
  }
  c.push(T('c.giftKiss'), T('c.kussTipp'));
  if (!matchMedia('(pointer: coarse)').matches) c.push(T('c.keys'));
  return c.map(x => `<span>${x}</span>`).join('');
};
io.neueTricks3d = () => {   // gezählt wird über die Sterne: was seit dem letzten Mal frei wurde
  const stil = stilVon(S.ch); if (!stil || !S.profile) return '';
  save.sterne3d ??= {}; const jetzt = totalStars(S.profile), vorher = save.sterne3d[S.profile];
  save.sterne3d[S.profile] = jetzt; persist();
  if (vorher == null) return '';   // erstes Mal: nichts nachholen, die Liste zeigt alles
  const neu = neuFrei(stil, vorher, jetzt); if (!neu.length) return '';
  return T(neu.length > 1 ? 'tr.newMany' : 'tr.new', { n: neu.map(k => text(k.name, LANG) + ' ' + tastenText(k)).join(' · ') });
};
