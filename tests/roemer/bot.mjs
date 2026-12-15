// Einfacher Computerspieler für die Prüfungen. geschick 0–1: wie gut er reagiert (0.4 ≈ kleines Kind)
export function bot(K, geschick = 1) {
  const { G, FELD } = K; let uhr = 0;
  return () => {
    const g = K.G; if (g.phase === 'karte') { const i = Math.floor(Math.random() * g.auswahl.length); K.waehle(g.auswahl[geschick > 0.6 && g.auswahl.includes('freunde') ? g.auswahl.indexOf('freunde') : i]); return; }
    if (--uhr > 0) return; uhr = Math.round(8 + (1 - geschick) * 40);
    const nah = g.gegner.filter(e => e.z > -30), eng = nah.some(e => e.z > -9);
    const tor = g.dinge.find(d => d.art === 'tor' && d.z > -26 && d.z < 2), fass = g.dinge.find(d => d.art !== 'tor' && d.z > -24 && d.z < 1);
    const gut = tor && (tor.bonus === 'mal' || (tor.bonus === 'plus' && tor.wert > 0));
    let z = 0;
    if (tor && gut && tor.z > -9) z = FELD.tor; else if (fass && !eng) z = FELD.fass; else if (tor && tor.bonus === 'plus' && !eng && tor.z < -4) z = FELD.tor;
    else if (nah.length) { const e = nah.reduce((a, b) => (a.z > b.z ? a : b)); z = e.x; }
    if (Math.random() > 0.5 + geschick / 2) z += (Math.random() - 0.5) * 6;
    if (tor && !gut && tor.z > -5 && z < -2.6) z = -2;
    g.ziel = z;
  };
}
export function spiele(K, opt, geschick, maxSek = 400) {
  K.neuesSpiel(opt); const b = bot(K, geschick);
  let n = 0; while (!['gewonnen', 'verloren'].includes(K.G.phase) && n < maxSek * 60) { b(); K.schritt(); K.G.ereignisse.length = 0; n++; }
  return K.G;
}
