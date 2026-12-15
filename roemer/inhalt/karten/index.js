// Karten beim Level-Up. Neue Karte = ein Eintrag: wirke() ändert nur Werte in G.b oder die Truppe.
// gewicht = wie oft sie vorkommt (normal 1), max = wie oft man sie in einem Lauf nehmen kann.
const T = (de, en, fr, it, ru) => ({ de, en, fr, it, ru });
const LISTE = [
  { id: 'feuerrate', symbol: '⚡', name: T('Schneller schießen', 'Shoot faster', 'Tirer plus vite', 'Spara più veloce', 'Быстрее стрелять'), wirke: G => { G.b.tempo += 0.22; } },
  { id: 'schaden', symbol: '💪', name: T('Stärkere Kleckse', 'Stronger splats', 'Taches plus fortes', 'Macchie più forti', 'Сильнее кляксы'), wirke: G => { G.b.schaden += 0.28; } },
  { id: 'freunde', symbol: '👥', name: T('3 neue Freunde', '3 new friends', '3 nouveaux amis', '3 nuovi amici', '3 новых друга'), gewicht: 1.3, wirke: (G, K) => K.mehrKaempfer(3) },
  { id: 'schild', symbol: '🛡️', name: T('Schutzschild', 'Shield', 'Bouclier', 'Scudo', 'Щит'), wirke: G => { G.b.schild += 4; } },
  { id: 'durch', symbol: '🎯', name: T('Durch einen mehr', 'Pierce one more', 'Traverse un de plus', 'Ne attraversa uno in più', 'Пробивает ещё одного'), max: 3, gewicht: 0.8, wirke: G => { G.b.durch++; } },
  { id: 'kugeln', symbol: '✨', name: T('Eine Kugel mehr', 'One more ball', 'Une bille de plus', 'Una pallina in più', 'Ещё один шарик'), max: 2, gewicht: 0.7, wirke: G => { G.b.kugeln++; } },
  { id: 'frost', symbol: '❄️', name: T('Kalte Kleckse', 'Cold splats', 'Taches glacées', 'Macchie fredde', 'Холодные кляксы'), max: 1, gewicht: 0.7, wirke: G => { G.b.eis = 0.9; } },
  { id: 'glueck', symbol: '🍀', name: T('Tore wachsen schneller', 'Gates grow faster', 'Les portes grandissent vite', 'Porte crescono prima', 'Ворота растут быстрее'), max: 2, gewicht: 0.6, wirke: G => { G.b.glueck += 0.8; } },
  { id: 'muenzen', symbol: '🪙', name: T('Mehr Münzen', 'More coins', 'Plus de pièces', 'Più monete', 'Больше монет'), max: 2, gewicht: 0.6, wirke: G => { G.b.muenzen += 0.5; } },
];
export const KARTEN = Object.fromEntries(LISTE.map(k => [k.id, k]));
