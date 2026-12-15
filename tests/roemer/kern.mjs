// Spielregeln ohne Bildschirm
import * as K from '../../roemer/kern/spiel.js';
import { WAFFEN } from '../../roemer/inhalt/waffen/index.js';
let rot = 0; const ok = (b, t) => { if (!b) { rot++; console.log('❌', t); } };
const leer = { welt: 'strasse', staerke: 1, wellen: [{ bei: 999, gegner: 'legionaer', anzahl: 1 }] }, lauf = s => { for (let i = 0; i < s * 60; i++) K.schritt(); };
const neu = (o, opt = {}) => K.neuesSpiel({ level: { ...leer, ...o }, modus: 'normal', saat: 3, ...opt });
let g = neu({ tore: [{ bei: 0, bonus: 'plus', wert: 3 }] }); g.waffe = 'laser'; g.ziel = K.FELD.tor; const vor = g.n; lauf(14); ok(K.G.n > vor + 3, 'Beschuss erhöht das Tor nicht'); ok(K.G.n <= vor + 3 + 8, 'Tor wächst unbegrenzt');
g = neu({ tore: [{ bei: 0, bonus: 'mal', wert: 2 }] }); g.ziel = K.FELD.tor; lauf(14); ok(K.G.n === 8, '×2 verdoppelt nicht');
g = neu({ tore: [{ bei: 0, bonus: 'geteilt', wert: 2 }] }); g.ziel = K.FELD.tor; lauf(14); ok(K.G.n === 2, '÷2 halbiert nicht');
g = neu({ tore: [{ bei: 0, bonus: 'mal', wert: 2 }] }); g.ziel = 4; lauf(14); ok(K.G.n === 4, 'Tor wirkt, obwohl man vorbeiläuft');
for (const id in WAFFEN) { g = neu({ faesser: [{ bei: 0, waffe: id, treffer: 5 }] }); g.ziel = K.FELD.fass; lauf(14); ok(K.G.waffe === id, `Fass gibt ${id} nicht`); g = neu({ wellen: [{ bei: 0, gegner: 'legionaer', anzahl: 5, reihe: 5 }] }); g.waffe = id; g.n = 10; for (let i = 0; i < 60 * 25 && K.G.phase === 'spiel'; i++) { const e = K.G.gegner[0]; if (e) K.G.ziel = e.x; K.schritt(); } ok(K.G.phase === 'gewonnen', `Mit ${id} ist die erste Welle nicht zu schaffen`); }
g = neu({ wellen: [{ bei: 0, gegner: 'schildtraeger', anzahl: 10, reihe: 5 }] }); g.waffe = 'pistole'; g.b.schaden = 0; lauf(40); ok(K.G.phase === 'verloren', 'Ohne Schaden muss man verlieren');
g = neu({ wellen: [{ bei: 0, gegner: 'legionaer', anzahl: 2, reihe: 2 }] }); g.b.schaden = 0; g.b.schild = 5; lauf(30); ok(K.G.n === 4 && K.G.b.schild === 3, 'Schutzschild hält nicht ab');
g = neu({}); g.xp = 8; K.schritt(); ok(K.G.phase === 'karte' && new Set(K.G.auswahl).size === 3, 'Level-Up zeigt keine 3 verschiedenen Karten'); const t = K.G.t; lauf(1); ok(K.G.t === t, 'Spiel läuft während der Kartenwahl weiter'); K.waehle('gibtsnicht'); ok(K.G.phase === 'karte', 'Ungültige Karte angenommen'); K.waehle(K.G.auswahl[1]); ok(K.G.phase === 'spiel', 'Karte setzt nicht fort');
const spur = saat => { neu({ wellen: [{ bei: 0, gegner: 'reiter', anzahl: 9, reihe: 3 }] }, { saat }); lauf(12); return K.G.gegner.map(e => e.x.toFixed(4)).join() + K.G.n + K.G.besiegt; }; ok(spur(5) === spur(5), 'Gleiche Saat ergibt nicht das gleiche Spiel');
g = neu({}); g.n = 59; K.mehrKaempfer(50); ok(K.G.n === K.MAX_TRUPPE, 'Truppe größer als erlaubt');
console.log(rot ? `❌ ${rot} Fehler` : '✅ Spielregeln stimmen'); process.exit(rot ? 1 : 0);
