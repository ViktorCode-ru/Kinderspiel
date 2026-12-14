// Modus „20 Level“: Gegner nacheinander, Sterne je Level, Schwierigkeit wählbar
export default {
  id: 'level', knopf: 'btnVsCpu', schwierigkeit: true,
  waehlen(U) { U.showStages(); },
  menue(U) { U.showStages(); },
  nochmal(U) { U.startMatch(U.S.stage); },
  weiter(U) { U.startMatch(Math.min(U.STAGES, U.S.stage + 1)); },
  nachKampf(U, won) {
    const { G, S } = U;
    if (!won) { U.zeigeVerloren(); return; }
    U.sfx.win(); U.say('@s.won', 1.5);
    const stars = U.sterne();
    const pr = U.prog(S.profile, S.ch, S.mode);
    pr.stars[S.stage] = Math.max(pr.stars[S.stage] || 0, stars);
    if (S.stage < U.STAGES) pr.unlocked = Math.max(pr.unlocked, S.stage + 1);
    U.persist();
    U.zeigeGewonnen(stars, '', S.stage >= U.STAGES);
  },
};
