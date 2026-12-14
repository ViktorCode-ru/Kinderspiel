// Modus „Tag-Team“: je 2 Figuren pro Team, es kämpft immer nur eine; 🔁 wechselt ein, die Bank erholt sich,
// nach einem K.o. springt der Partner ein. Ein Team verliert, wenn beide besiegt sind.
const POOL = ['baer', 'gargol', 'drache', 'bock', 'wolf', 'luchs', 'erdmann', 'fuchs', 'ratte'];
function gegner(U) {   // zwei zufällige Gegner, nicht die eigenen Figuren
  const frei = POOL.filter(k => k !== U.S.ch && k !== U.S.partner), a = frei.splice(Math.floor(Math.random() * frei.length), 1)[0];
  return [a, frei[Math.floor(Math.random() * frei.length)]];
}
function start(U) {
  const [a, b] = U.S.tagGegner;
  U.startFight({ opp: a, level: 10, tag: { partner: U.S.partner, gegnerPartner: b } });
}
export default {
  id: 'tagteam', knopf: { icon: '🤝', text: 'm.tag' }, schwierigkeit: true,
  waehlen(U) { U.showFighters(ch => { U.S.partner = ch; U.S.tagGegner = gegner(U); start(U); }, 'tag.partner', U.S.ch); },
  menue(U) { U.showPlay(); },
  nochmal(U) { start(U); },
  weiter(U) { U.S.tagGegner = gegner(U); start(U); },
  nachKampf(U, won) {
    if (!won) { U.zeigeVerloren(); return; }
    U.sfx.win(); U.say('@s.won', 1.5);
    U.zeigeGewonnen(U.sterne(), U.T('tag.win'), false);
  },
};
