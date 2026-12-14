// Modus „Zu zweit“ über zwei Geräte (Netz). Ablauf und Ende steuert netz/netz.js.
export default {
  id: 'mehrspieler', knopf: 'btnVsNet', schwierigkeit: false, netz: true,
  waehlen(U) { U.show('scrNet'); },
  menue(U) { U.netClose(); U.showPlay(); },
  nochmal(U) { U.showPlay(); },
  weiter(U) { U.showPlay(); },
  nachKampf(U, won) { U.netEnd(won); },
};
