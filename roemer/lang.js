// Texte der Oberfläche in 5 Sprachen: [de, en, fr, it, ru]. Namen von Waffen, Karten usw. stehen in ihren Steckbriefen.
export const SPRACHEN = ['de', 'en', 'fr', 'it', 'ru'];
export const TEXTE = {
  titel: ['Römer-Alarm', 'Roman Alarm', 'Alerte aux Romains', 'Allarme Romani', 'Римская тревога'],
  wer: ['Wer spielt?', 'Who is playing?', 'Qui joue ?', 'Chi gioca?', 'Кто играет?'],
  neu: ['Neu', 'New', 'Nouveau', 'Nuovo', 'Новый'],
  name: ['Wie heißt du?', 'What is your name?', 'Comment t’appelles-tu ?', 'Come ti chiami?', 'Как тебя зовут?'],
  loeschen: ['Löschen', 'Delete', 'Supprimer', 'Elimina', 'Удалить'],
  sicher: ['{n} und den Spielstand löschen?', 'Delete {n} and the progress?', 'Supprimer {n} et sa progression ?', 'Eliminare {n} e i progressi?', 'Удалить {n} и прогресс?'],
  ja: ['Ja', 'Yes', 'Oui', 'Sì', 'Да'], nein: ['Nein', 'No', 'Non', 'No', 'Нет'],
  spielen: ['Spielen', 'Play', 'Jouer', 'Gioca', 'Играть'],
  figur: ['Figur', 'Character', 'Personnage', 'Personaggio', 'Герой'],
  staerker: ['Stärker werden', 'Get stronger', 'Devenir plus fort', 'Diventa più forte', 'Стать сильнее'],
  leicht: ['Leicht', 'Easy', 'Facile', 'Facile', 'Легко'], normal: ['Normal', 'Normal', 'Normal', 'Normale', 'Нормально'],
  leichtInfo: ['mit Zielhilfe', 'with aiming help', 'avec aide à la visée', 'con aiuto alla mira', 'с помощью прицела'], normalInfo: ['für Profis', 'for pros', 'pour les pros', 'per esperti', 'для мастеров'],
  level: ['Level {n}', 'Level {n}', 'Niveau {n}', 'Livello {n}', 'Уровень {n}'], endlos: ['Endlos', 'Endless', 'Sans fin', 'Infinito', 'Без конца'],
  endlosAb: ['ab Level 3', 'from level 3', 'dès le niveau 3', 'dal livello 3', 'с уровня 3'], rekord: ['Rekord: Runde {n}', 'Record: round {n}', 'Record : manche {n}', 'Record: round {n}', 'Рекорд: раунд {n}'], runde: ['Runde {n}', 'Round {n}', 'Manche {n}', 'Round {n}', 'Раунд {n}'],
  tipp: ['Wische nach links und rechts', 'Swipe left and right', 'Glisse à gauche et à droite', 'Scorri a sinistra e a destra', 'Води пальцем влево и вправо'],
  stufe: ['Wähle eine Karte!', 'Pick a card!', 'Choisis une carte !', 'Scegli una carta!', 'Выбери карту!'],
  gewonnen: ['Geschafft!', 'You did it!', 'Bravo !', 'Ce l’hai fatta!', 'Получилось!'], verloren: ['Fast geschafft!', 'So close!', 'Presque !', 'Quasi!', 'Почти получилось!'],
  nochmal: ['Nochmal', 'Again', 'Encore', 'Ancora', 'Ещё раз'], weiter: ['Weiter', 'Next', 'Suivant', 'Avanti', 'Дальше'], menue: ['Menü', 'Menu', 'Menu', 'Menu', 'Меню'],
  pause: ['Pause', 'Pause', 'Pause', 'Pausa', 'Пауза'], boss: ['Boss: {n}', 'Boss: {n}', 'Boss : {n}', 'Boss: {n}', 'Босс: {n}'],
  besiegt: ['{n} Römer besiegt', '{n} Romans beaten', '{n} Romains battus', '{n} Romani sconfitti', 'Побеждено римлян: {n}'],
  neueWaffe: ['{n}!', '{n}!', '{n} !', '{n}!', '{n}!'], ton: ['Ton', 'Sound', 'Son', 'Suono', 'Звук'], zurueck: ['Zurück', 'Back', 'Retour', 'Indietro', 'Назад'], preis: ['Kostet {n} Münzen', 'Costs {n} coins', 'Coûte {n} pièces', 'Costa {n} monete', 'Стоит {n} монет'], voll: ['Fertig', 'Max', 'Max', 'Max', 'Макс'],
  kein3D: ['3D läuft auf diesem Gerät leider nicht.', 'Sorry, 3D does not work on this device.', 'La 3D ne marche pas sur cet appareil.', 'Il 3D non funziona su questo dispositivo.', '3D не работает на этом устройстве.'],
};
const wunsch = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('lang') : null, system = typeof navigator !== 'undefined' ? (navigator.language || 'de').slice(0, 2) : 'de';
export const SPRACHE = SPRACHEN.includes(wunsch) ? wunsch : SPRACHEN.includes(system) ? system : 'en';
const nr = SPRACHEN.indexOf(SPRACHE);
export const T = (k, n) => { const t = TEXTE[k]?.[nr] ?? k; return n === undefined ? t : t.replace('{n}', n); };
export const N = o => o.name[SPRACHE] || o.name.de;
