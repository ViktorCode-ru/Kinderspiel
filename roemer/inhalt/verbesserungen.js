// Dauerhafte Verbesserungen für Münzen. Die Wirkung steht in kern/spiel.js (neuesSpiel).
const T = (de, en, fr, it, ru) => ({ de, en, fr, it, ru });
export const VERB = [
  { id: 'start', symbol: '👥', name: T('Mehr Kämpfer am Start', 'More fighters at start', 'Plus de combattants au départ', 'Più combattenti all’inizio', 'Больше бойцов в начале') },
  { id: 'schaden', symbol: '💪', name: T('Stärkere Kleckse', 'Stronger splats', 'Taches plus fortes', 'Macchie più forti', 'Сильнее кляксы') },
  { id: 'tempo', symbol: '⚡', name: T('Schneller schießen', 'Shoot faster', 'Tirer plus vite', 'Spara più veloce', 'Быстрее стрелять') },
  { id: 'muenzen', symbol: '🪙', name: T('Mehr Münzen', 'More coins', 'Plus de pièces', 'Più monete', 'Больше монет') },
];
export const PREISE = [40, 80, 140, 220, 320];
