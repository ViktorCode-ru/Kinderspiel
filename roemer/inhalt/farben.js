// Teamfarben: Hauptton, dunkler Ton. Neue Farbe = eine Zeile.
const T = (de, en, fr, it, ru) => ({ de, en, fr, it, ru });
export const FARBEN = [
  { id: 'blau', name: T('Blau', 'Blue', 'Bleu', 'Blu', 'Синий'), c: '#1f7bf2', d: '#134f9e' },
  { id: 'tuerkis', name: T('Türkis', 'Teal', 'Turquoise', 'Turchese', 'Бирюзовый'), c: '#14b8a6', d: '#0b7469' },
  { id: 'gruen', name: T('Grün', 'Green', 'Vert', 'Verde', 'Зелёный'), c: '#37b24d', d: '#1f7a33' },
  { id: 'gelb', name: T('Gelb', 'Yellow', 'Jaune', 'Giallo', 'Жёлтый'), c: '#ffc61a', d: '#c48a00' },
  { id: 'orange', name: T('Orange', 'Orange', 'Orange', 'Arancione', 'Оранжевый'), c: '#ff7a1a', d: '#bd4f07' },
  { id: 'rosa', name: T('Rosa', 'Pink', 'Rose', 'Rosa', 'Розовый'), c: '#f2559a', d: '#ad2c69' },
  { id: 'lila', name: T('Lila', 'Purple', 'Violet', 'Viola', 'Фиолетовый'), c: '#8b55e6', d: '#5a31a6' },
  { id: 'schwarz', name: T('Schwarz', 'Black', 'Noir', 'Nero', 'Чёрный'), c: '#4a4d66', d: '#2a2c40' },
];
export const farbe = id => FARBEN.find(f => f.id === id) || FARBEN[0];
