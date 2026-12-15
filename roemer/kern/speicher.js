// Spielstand im Browser: je Profil Sterne, Münzen, Figuren, Verbesserungen
export const KEY = 'roemer-v1';
export let save = { ton: true, profile: [], aktiv: 0 };
export function sauber(v) { return [...String(v || '').replace(/[\u0000-\u001f\u007f<>&"']/g, '').trim()].slice(0, 12).join('').trim(); }
export const neuesProfil = (name, farbe = 'blau') => ({ name: sauber(name) || '?', modus: 'leicht', farbe, figur: 'soldat', figuren: ['soldat', 'baer'], muenzen: 0, verb: {}, sterne: {}, rekord: 0 });
export function laden() {
  let alt = {}, namen = ['Arthur', 'Robert'];
  try { alt = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
  try { const k = JSON.parse(localStorage.getItem('kampf-v3') || '{}'); if (Array.isArray(k.chars) && k.chars.length) namen = k.chars.slice(0, 4).map(c => c.name); } catch (e) {}   // Namen aus dem Kampfspiel übernehmen
  save = { ...save, ...alt };
  if (!Array.isArray(save.profile) || !save.profile.length) save.profile = namen.map((n, i) => neuesProfil(n, ['blau', 'gruen', 'orange', 'lila'][i]));
  save.profile = save.profile.map(p => ({ ...neuesProfil(p.name), ...p }));
  if (!save.profile[save.aktiv]) save.aktiv = 0;
}
export function sichern() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} }
export const profil = () => save.profile[save.aktiv];
export const sterneVon = (p, nr, modus) => p.sterne[modus + nr] || 0;
export const geschafft = (p, nr) => !!(p.sterne['leicht' + nr] || p.sterne['normal' + nr]);
