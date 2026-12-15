// Zufall, der das Spiel beeinflusst: mit fester Saat wiederholbar (für die Prüfungen)
let s = 1;
export function setSaat(x) { s = (Math.abs(Math.floor(x)) % 2147483646) + 1; for (let i = 0; i < 3; i++) rnd(); }
export function rnd() { s = (s * 48271) % 2147483647; return s / 2147483647; }
