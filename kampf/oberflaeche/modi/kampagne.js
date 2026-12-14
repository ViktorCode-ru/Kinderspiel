// Modus „Lehrer-Kampagne“: 21 Kämpfe gegen Streber, Lehrer und Friedrich; Lehrer werden spielbar
export default {
  id: 'kampagne', knopf: 'btnCamp', schwierigkeit: true,
  waehlen(U) { U.showCamp(); },
  menue(U) { U.showCamp(); },
  nochmal(U) { U.startCamp(U.S.node); },
  weiter(U) { U.startCamp(Math.min(U.CAMPAIGN.length - 1, U.S.node + 1)); },
  nachKampf(U, won) {
    const { S, T } = U;
    if (!won) { U.zeigeVerloren(); return; }
    U.sfx.win();
    const stars = U.sterne();
    const cp = U.campProg(S.profile, S.mode), n = U.CAMPAIGN[S.node];
    cp.stars[S.node] = Math.max(cp.stars[S.node] || 0, stars); cp.done = Math.max(cp.done, S.node + 1);
    let info = '';
    if (n.teacher || n.final) { const u = U.unlocked(S.profile); if (!u[n.opp]) { u[n.opp] = true; info = T('win.unlock', { n: '@ch.' + n.opp }); } }
    if (n.final) { info = T('win.final') + ' ' + info; U.say('@s.rocked', 1.4); }
    else U.say('@s.won', 1.5);
    U.persist();
    U.zeigeGewonnen(stars, info, !!n.final);
  },
};
