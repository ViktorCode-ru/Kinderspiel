// zeichne(H, b, c, d): b = Bauteile-Sammler, c = Teamfarbe, d = dunkler Ton. H.held() baut Körper, Arme und Rucksack.
export default {
  id: 'soldat', symbol: '🪖', preis: 0, name: { de: 'Soldat', en: 'Soldier', fr: 'Soldat', it: 'Soldato', ru: 'Солдат' },
  zeichne(H, b, c, d) {
    H.held(b, { rumpf: c, weste: d, arme: c, sack: d, tasche: c }); H.kopf(b); H.gesicht(b, false);
    b.add(H.kug(.5, 16, 8, Math.PI * .52), c, [0, 1.73, -.03]); b.add(H.ring(.49, .055, Math.PI * 2, 18), d, [0, 1.73, -.02], [Math.PI / 2, 0, 0]); b.add(H.rb(.5, .06, .22, .03), d, [0, 1.76, .48], [.15, 0, 0]);
  },
};
