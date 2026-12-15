// Tore auf der linken Bahn. wachsen: Treffer erhöhen den Wert. Neuer Bonus = ein Eintrag.
export const BONI = {
  plus: { id: 'plus', wachsen: true, text: w => (w >= 0 ? '+' : '−') + Math.abs(w), gut: w => w >= 0, wirke(G, w, K) { if (w >= 0) K.mehrKaempfer(w); else K.verliere(-w); } },
  mal: { id: 'mal', text: w => '×' + w, gut: () => true, wirke(G, w, K) { K.mehrKaempfer(G.n * (w - 1)); } },
  geteilt: { id: 'geteilt', text: w => '÷' + w, gut: () => false, wirke(G, w, K) { if (G.n > 1) K.verliere(G.n - Math.ceil(G.n / w)); } },
};
