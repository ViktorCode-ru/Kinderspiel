// Kampf-Simulation für die Balance (Phase 2). Wird nur mit ?sim=1 geladen; das Spiel selbst braucht diese Datei nicht.
// Spieler-Bots drücken dieselben Tasten wie ein Kind (über halt + eingabe), der Computer-Gegner ist die echte KI.
// Ein Kampf läuft ohne Bild, etwa 50-mal schneller als echt. Aufruf aus tests/kampf3d/balance.py.

const zufall = seed => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

export function einrichten(I) {
  const { A, B, halt } = I;
  let f = 0, plan = [];
  const nach = (n, fn) => plan.push({ f: f + n, fn });
  const hin = () => (B.x > A.x ? 'right' : 'left'), weg = () => (B.x > A.x ? 'left' : 'right');
  const an = k => { if (!halt[k]) { halt[k] = true; I.eingabe(k); } };
  const aus = k => { if (halt[k]) { halt[k] = false; if (k === 'down') I.duckAuf(); I.eingabe(null); } };
  const tippe = k => { halt[k] = true; I.eingabe(k); halt[k] = false; };
  const allesLos = () => { for (const k of ['left', 'right', 'up', 'down']) halt[k] = false; };
  const abstand = () => Math.abs(B.x - A.x);
  const reich = () => I.nahAbst(A, B) + 0.45;
  const frei = () => !A.trick && ['stand', 'landung'].includes(A.zustand);
  const KNOPF = { p: 'punch', k: 'kick' };
  function tippeFolge(s, abst = 12) { [...s].forEach((c, i) => nach(i * abst, () => tippe(KNOPF[c]))); return s.length * abst; }
  function eingeben(e) {   // Eingabe aus dem Kombo-Register in Tastendrücke über mehrere Bilder
    if (!e.includes('+')) return tippeFolge(e);
    const [vor, kn] = e.split('+'), r = vor.replace(/[LN]/g, ''), h = { F: hin(), B: weg(), U: 'up', D: 'down' }[r];
    if (h) { an(h); nach(2, () => tippe(KNOPF[kn])); nach(6, () => aus(h)); return 8; }
    tippe(KNOPF[kn]); return 2;
  }
  const kombos = () => I.KOMBOS.filter(k => (k.stil === I.STIL) && k.art === 'kombo' && I.TR[k.id] && !k.eingabe.startsWith('L'));
  const sah = { start: null };   // was der Bot vom Gegner gesehen hat
  const BOTS = {
    nichts: () => {},   // Phase 9: steht nur herum (verteidigt sich von selbst) – darf nicht gewinnen
    kuesser: st => {   // Phase 10: geht nah ran, schlägt, küsst sofort, wenn die Leiste voll ist
      if (f < (st.bis || 0)) return; allesLos();
      if (abstand() > reich()) { an(hin()); st.bis = f + 6; return; }
      if (!frei()) return;
      if ((A.meter || 0) >= 100) { tippe('kuss'); st.bis = f + 40; return; }
      tippe(Math.random() < 0.5 ? 'punch' : 'kick'); st.bis = f + 14;
    },
    faust: () => { if (f % 8 === 0) tippe('punch'); abstand() > 1.0 ? an(hin()) : aus(hin()); },
    tritt: () => { if (f % 8 === 0) tippe('kick'); abstand() > 1.0 ? an(hin()) : aus(hin()); },
    wechsel: () => { if (f % 8 === 0) tippe((f / 8) % 2 ? 'kick' : 'punch'); abstand() > 1.0 ? an(hin()) : aus(hin()); },
    zufall: () => { if (f % 8 === 0) { allesLos(); const w = Math.random(); if (w < 0.3) tippe('punch'); else if (w < 0.6) tippe('kick'); else if (w < 0.65) tippe('kuss'); else if (w < 0.72) tippe('up'); else if (w < 0.85) an(hin()); else if (w < 0.92) an(weg()); else an('down'); } },
    kind: st => {   // 5-jährig: langsam, viel Zufall, blockt selten
      if (f < st.bis) return; allesLos(); const w = Math.random(), n = 30 + Math.floor(Math.random() * 30);
      if (abstand() > 1.3 || w < 0.35) { an(hin()); st.bis = f + n; return; }
      if (w < 0.75) { const t = Math.random() < 0.5 ? 'punch' : 'kick', m = 1 + Math.floor(Math.random() * 3); for (let i = 0; i < m; i++) nach(i * 10, () => tippe(t)); st.bis = f + m * 10 + n; return; }
      if (w < 0.85) { tippe('up'); nach(12, () => tippe(Math.random() < 0.5 ? 'punch' : 'kick')); st.bis = f + n; return; }
      if (w < 0.92 && (A.meter || 0) >= 100) { tippe('kuss'); st.bis = f + n; return; }
      an(weg()); st.bis = f + 36;
    },
    kombo: st => {   // kennt alle Kombos, setzt sie, blockt nicht
      if (f < st.bis) return; allesLos();
      if (abstand() > reich()) { an(hin()); st.bis = f + 6; return; }
      if (!frei()) return;
      if ((A.meter || 0) >= 100 && Math.random() < 0.5) { tippe('kuss'); st.bis = f + 30; return; }
      const m = kombos().filter(k => (I.TR[k.id].reich || 1) >= abstand() - 0.05);
      if (m.length && Math.random() < 0.7) { const k = m[Math.floor(Math.random() * m.length)]; st.bis = f + eingeben(k.eingabe) + 20 + Math.floor(Math.random() * 20); return; }
      tippeFolge(Math.random() < 0.5 ? 'pp' : 'kk', 14); st.bis = f + 40;
    },
    strategie: st => {   // blockt, wenn der Gegner angreift, kontert, bestraft Lücken, hält Abstand, nutzt Kombos und Kuss
      const g = B.trick && B.trick.tr.id !== 'opfer' ? B.trick : null, d = abstand();
      if (g && g !== sah.start) { sah.start = g; st.reagiere = f + 12; }   // 0,2 s Reaktion
      if (!g && sah.start) { sah.start = null; st.luecke = f + 18; aus(weg()); aus('down'); }
      if (g && st.reagiere && f >= st.reagiere && d < (g.tr.reich || 1.2) + 0.5) { st.reagiere = 0; allesLos(); an(weg()); if (/^d_.*_t$/.test(g.tr.id)) an('down'); st.bis = f + 2; return; }
      if (g && halt[weg()]) return;   // weiter blocken
      if (f < st.bis) return;
      if (!frei()) return;
      const angreifen = (A.konterBis > I.zeit()) || st.luecke > f;
      if (!angreifen && d < reich() + 0.3 && !(A.meter >= 100) && Math.random() > 0.04) { if (!halt[weg()]) { allesLos(); an(weg()); } return; }   // nah: Deckung halten
      allesLos();
      if (d > reich() + 0.1) { if (angreifen || Math.random() < 0.08) { an(hin()); st.bis = f + 6; } return; }
      if ((A.meter || 0) >= 100) { tippe('kuss'); st.bis = f + 30; return; }
      if (angreifen || Math.random() < 0.06) {
        st.luecke = 0; const m = kombos().filter(k => (I.TR[k.id].reich || 1) >= d - 0.05);
        if (m.length && Math.random() < 0.75) { const k = m[Math.floor(Math.random() * m.length)]; st.bis = f + eingeben(k.eingabe) + 24; }
        else { tippeFolge('pk', 14); st.bis = f + 34; }
      }
    },
  };

  function runde(botName, maxSek) {
    I.neu(); allesLos(); plan = []; f = 0; I.LOG.length = 0; sah.start = null; A.meter = 0; B.meter = 0;
    let sieger = null; const st = { bis: 0 }; window.__simRunde = v => { sieger = v === A ? 'A' : 'B'; };
    while (!sieger && f < maxSek * 60) {
      for (const p of plan.filter(p => p.f <= f)) p.fn(); plan = plan.filter(p => p.f > f);
      BOTS[botName](st); I.schritt(1 / 60, true); f++;
    }
    window.__simRunde = null; allesLos();
    const z = (art, von) => I.LOG.filter(e => e.art === art && (!von || e.von === von)).length;
    const kset = new Set(I.KOMBOS.filter(k => k.art === 'kombo').map(k => k.id));
    return { sieger: sieger || (A.hp > B.hp ? 'A' : A.hp < B.hp ? 'B' : '='), zeit: +(f / 60).toFixed(1), zeitAus: !sieger, hpA: Math.round(A.hp), hpB: Math.round(B.hp),
      trA: z('treffer', 'A'), trB: z('treffer', 'B'), blockA: z('block', 'A'), blockB: z('block', 'B'), losA: z('losgerissen', 'A'), losB: z('losgerissen', 'B'),
      konterA: z('konter', 'A'), konterB: z('konter', 'B'), komboA: I.LOG.filter(e => e.art === 'start' && e.von === 'A' && kset.has(e.zug)).length,
      komboB: I.LOG.filter(e => e.art === 'start' && e.von === 'B' && kset.has(e.zug)).length };
  }
  // Viele Runden: { bot, runden, ki, seed, maxSek, bal, kiWerte } → Liste der Runden
  function kaempfe(o) {
    const orig = Math.random; Math.random = zufall(o.seed || 1); I.kampfModus();
    if (o.ki != null) I.KI.s = o.ki;
    if (o.bal) Object.assign(I.BAL, o.bal);
    if (o.kiWerte) Object.assign(window.__kiWerte, o.kiWerte);
    A.dmgMul = o.dmgA ?? 1; B.dmgMul = o.dmgB ?? 1; B.hpMul = o.hpB ?? 1;
    const r = []; try { for (let i = 0; i < (o.runden || 10); i++) r.push(runde(o.bot, o.maxSek || 99)); } finally { Math.random = orig; }
    return r;
  }
  return { kaempfe, bots: Object.keys(BOTS) };
}
