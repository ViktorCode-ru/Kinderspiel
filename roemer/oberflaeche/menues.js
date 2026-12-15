// Bildschirme: Profile, Menü, Levels, Figuren, Verbesserungen, Karten, Pause, Ende
import { save, profil, sichern, sterneVon, geschafft, neuesProfil, sauber } from '../kern/speicher.js';
import { T, N } from '../lang.js';
import { LEVELS } from '../inhalt/level/index.js';
import { WELTEN } from '../inhalt/welten/index.js';
import { KARTEN } from '../inhalt/karten/index.js';
import { LISTE as FIGUREN } from '../inhalt/figuren/index.js';
import { FARBEN } from '../inhalt/farben.js';
import { VERB, PREISE } from '../inhalt/verbesserungen.js';
import { sfx, schalte } from './ton.js';
const $ = id => document.getElementById(id); let io, wo = '';
export const aktuell = () => wo;
const sterne = n => `<span class="sterne" aria-label="${n}/3">${[1, 2, 3].map(i => `<i class="${i <= n ? 'an' : ''}">★</i>`).join('')}</span>`;
const kopf = (titel, zurueck) => `<header>${zurueck ? `<button class="rund" data-tu="${zurueck}" aria-label="${T('zurueck')}">⬅️</button>` : '<span class="platz"></span>'}<h1>${titel}</h1><button class="rund" data-tu="ton" aria-label="${T('ton')}">${save.ton ? '🔊' : '🔇'}</button></header>`;
const geld = () => `<div class="geld">🪙 <b>${profil().muenzen}</b></div>`;
function zeige(name, html) { wo = name; const s = $('schirm'); s.className = name; s.innerHTML = html; s.hidden = false; }
export function weg() { wo = ''; $('schirm').hidden = true; $('schirm').innerHTML = ''; }

export const S = {
  profile() { zeige('profile', kopf(T('titel')) + `<div class="unten"><h2>${T('wer')}</h2><div class="reihe">${save.profile.map((p, i) => `<button class="karte profil" data-tu="nimm" data-v="${i}"><span class="bild" style="background:${FARBEN.find(f => f.id === p.farbe)?.c}">${FIGUREN.find(f => f.id === p.figur)?.symbol || '🙂'}</span><b>${sauber(p.name)}</b></button>`).join('')}${save.profile.length < 4 ? `<button class="karte profil" data-tu="neu"><span class="bild leer">➕</span><b>${T('neu')}</b></button>` : ''}</div></div>`); },
  name() { zeige('name', kopf(T('name'), 'profile') + `<form id="formular" class="mitte"><input id="eingabe" maxlength="12" autocomplete="off" aria-label="${T('name')}"><button class="gross" type="submit">✅</button></form>`); $('eingabe').focus(); $('formular').onsubmit = e => { e.preventDefault(); const n = sauber($('eingabe').value); if (!n) return; save.profile.push(neuesProfil(n, FARBEN[(save.profile.length * 2) % FARBEN.length].id)); save.aktiv = save.profile.length - 1; sichern(); io.held(); S.menue(); }; },
  menue() { const p = profil(); zeige('menue', kopf(sauber(p.name), 'profile') + geld() + `<div class="unten"><button class="gross spielen" data-tu="levels">▶️ ${T('spielen')}</button><div class="reihe"><button class="knopf" data-tu="figuren">🎨 ${T('figur')}</button><button class="knopf" data-tu="verb">💪 ${T('staerker')}</button></div></div>`); },
  levels() {
    const p = profil(), m = p.modus, endlosOk = geschafft(p, 3);
    zeige('levels', kopf(T('spielen'), 'menue') + `<div class="reihe modus">${['leicht', 'normal'].map(k => `<button class="knopf ${m === k ? 'an' : ''}" data-tu="modus" data-v="${k}" aria-pressed="${m === k}">${k === 'leicht' ? '🐢' : '🐇'} <span>${T(k)}<small>${T(k + 'Info')}</small></span></button>`).join('')}</div><div class="gitter">` +
      LEVELS.map(l => { const offen = l.nr === 1 || geschafft(p, l.nr - 1); return `<button class="level welt-${l.welt}" data-tu="level" data-v="${l.nr}" ${offen ? '' : 'disabled'} aria-label="${T('level', l.nr)}"><small>${offen ? WELTEN[l.welt].symbol : '🔒'}${l.boss ? ' 👑' : ''}</small><b>${l.nr}</b>${sterne(sterneVon(p, l.nr, m))}</button>`; }).join('') +
      `</div><button class="gross endlos" data-tu="endlos" ${endlosOk ? '' : 'disabled'}>♾️ <span>${T('endlos')}<small>${endlosOk ? (p.rekord ? T('rekord', p.rekord) : '') : '🔒 ' + T('endlosAb')}</small></span></button>`);
  },
  figuren() {
    const p = profil(); zeige('figuren', kopf(T('figur'), 'menue') + geld() + `<div class="unten"><div class="farben">${FARBEN.map(f => `<button data-tu="farbe" data-v="${f.id}" aria-label="${N(f)}" aria-pressed="${p.farbe === f.id}"><i style="background:${f.c}"></i></button>`).join('')}</div><div class="reihe figurenwahl">${FIGUREN.map(f => { const hat = p.figuren.includes(f.id); return `<button class="karte ${p.figur === f.id ? 'an' : ''}" data-tu="figur" data-v="${f.id}" aria-pressed="${p.figur === f.id}"><span class="sym">${f.symbol}</span><b>${N(f)}</b>${hat ? '' : `<small class="${p.muenzen >= f.preis ? '' : 'teuer'}">🪙 ${f.preis}</small>`}</button>`; }).join('')}</div></div>`);
  },
  verb() {
    const p = profil(); zeige('verb', kopf(T('staerker'), 'menue') + geld() + `<div class="unten liste">${VERB.map(v => { const s = p.verb[v.id] || 0, preis = PREISE[s]; return `<button class="zeile" data-tu="kaufe" data-v="${v.id}" ${preis ? '' : 'disabled'}><span class="sym">${v.symbol}</span><span class="text"><b>${N(v)}</b><span class="punkte">${PREISE.map((_, i) => `<i class="${i < s ? 'an' : ''}"></i>`).join('')}</span></span><span class="preis ${preis && p.muenzen < preis ? 'teuer' : ''}">${preis ? '🪙 ' + preis : T('voll')}</span></button>`; }).join('')}</div>`);
  },
  karten(auswahl) { zeige('karten', `<div class="mitte"><h1>${T('stufe')}</h1><div class="kartenreihe">${auswahl.map(id => `<button class="karte wahl" data-tu="karte" data-v="${id}"><span class="sym">${KARTEN[id].symbol}</span><b>${N(KARTEN[id])}</b></button>`).join('')}</div></div>`); },
  pause() { zeige('pause', `<div class="mitte"><h1>⏸️ ${T('pause')}</h1><button class="gross" data-tu="fortsetzen">▶️ ${T('weiter')}</button><div class="reihe"><button class="knopf" data-tu="nochmal">🔁 ${T('nochmal')}</button><button class="knopf" data-tu="ende">🏠 ${T('menue')}</button></div></div>`); },
  ende(G, rekord) {
    const ok = G.phase === 'gewonnen', letzter = G.L.nr === LEVELS.length;
    zeige('ende', `<div class="mitte"><h1>${ok ? '🎉 ' + T('gewonnen') : G.L.endlos ? T('runde', G.runde) : '💪 ' + T('verloren')}</h1>${ok ? `<div class="grossSterne">${sterne(G.sterne)}</div>` : ''}${rekord ? `<p>🏆 ${T('rekord', G.runde)}</p>` : ''}<p>${T('besiegt', G.besiegt)}</p><div class="geld gross">🪙 <b>+${G.muenzen}</b></div>${ok && !letzter ? `<button class="gross" data-tu="naechstes">▶️ ${T('weiter')}</button>` : `<button class="gross" data-tu="nochmal">🔁 ${T('nochmal')}</button>`}<div class="reihe">${ok && !letzter ? `<button class="knopf" data-tu="nochmal">🔁 ${T('nochmal')}</button>` : `<button class="knopf" data-tu="verb">💪 ${T('staerker')}</button>`}<button class="knopf" data-tu="ende">🏠 ${T('menue')}</button></div></div>`);
  },
};
const TU = {
  profile: S.profile, levels: S.levels, figuren: S.figuren, menue: () => S.menue(),
  verb() { if (wo === 'ende') io.ende(); S.verb(); },
  ton(b) { b.textContent = schalte() ? '🔊' : '🔇'; },
  nimm(b) { save.aktiv = +b.dataset.v; sichern(); io.held(); S.menue(); }, neu: S.name,
  modus(b) { profil().modus = b.dataset.v; sichern(); S.levels(); },
  level(b) { io.starte(+b.dataset.v); }, endlos() { io.starte(0); },
  farbe(b) { profil().farbe = b.dataset.v; sichern(); io.held(); S.figuren(); },
  figur(b) { const p = profil(), f = FIGUREN.find(x => x.id === b.dataset.v); if (!p.figuren.includes(f.id)) { if (p.muenzen < f.preis) { sfx('nein'); b.classList.add('wackel'); setTimeout(() => b.classList.remove('wackel'), 400); return; } p.muenzen -= f.preis; p.figuren.push(f.id); sfx('waffe'); } p.figur = f.id; sichern(); io.held(); S.figuren(); },
  kaufe(b) { const p = profil(), s = p.verb[b.dataset.v] || 0, preis = PREISE[s]; if (p.muenzen < preis) { sfx('nein'); b.classList.add('wackel'); setTimeout(() => b.classList.remove('wackel'), 400); return; } p.muenzen -= preis; p.verb[b.dataset.v] = s + 1; sfx('stufe'); sichern(); S.verb(); },
  karte(b) { io.karte(b.dataset.v); }, fortsetzen() { io.weiter(); }, nochmal() { io.nochmal(); }, ende() { io.ende(); S.levels(); }, naechstes() { io.naechstes(); },
};
export function init(x) {
  io = x;
  $('schirm').addEventListener('click', e => { const b = e.target.closest('button[data-tu]'); if (!b || b.disabled) return; sfx('knopf'); TU[b.dataset.tu](b); });
}
