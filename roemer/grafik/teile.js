// Bauteile der Figuren, die mehrere Steckbriefe benutzen. Wird als H an zeichne(H, …) übergeben.
import * as bk from './baukasten.js';
const { rb, box, kug, zyl, ring, Bau } = bk, PI = Math.PI;
export const F = { haut: '#f5c598', rot: '#e0303f', rot2: '#a81f33', gold: '#ffbf2e', gold2: '#d8921a', silber: '#d3dbe6', silber2: '#8c9bb0', holz: '#b5713c', holz2: '#7a4522', tinte: '#2b2440' };
function gesicht(b, boese = true) {
  for (const s of [-1, 1]) { b.add(kug(.065, 8, 6), F.tinte, [.16 * s, 1.58, .4]); if (boese) b.add(rb(.2, .045, .05, .02), F.tinte, [.17 * s, 1.685, .415], [0, 0, .35 * s]); }
  b.add(ring(.09, .02, PI, 8), F.tinte, boese ? [0, 1.38, .41] : [0, 1.46, .395], [0, 0, boese ? 0 : PI]);
}
function beine(b, haut = F.haut, schuh = F.holz2) { for (const [g, x] of [['beinL', -.2], ['beinR', .2]]) { b.add(rb(.28, .5, .3, .1), haut, [x, .34, 0], [0, 0, 0], [1, 1, 1], g); b.add(rb(.33, .2, .46, .09), schuh, [x, .1, .05], [0, 0, 0], [1, 1, 1], g); } }
function schild(b, x, y, z, w, h) { b.add(rb(w, h, .1, .05), F.gold, [x, y, z]); b.add(rb(w - .12, h - .12, .1, .05), F.rot, [x, y, z + .03]); b.add(box(.06, h - .24, .03), F.gold, [x, y, z + .085]); b.add(box(w - .24, .06, .03), F.gold, [x, y, z + .085]); b.add(kug(.12, 10, 6), F.gold, [x, y, z + .09], [0, 0, 0], [1, 1, .7]); }
const kopf = (b, farbe = F.haut, gr = 1) => b.add(kug(.43, 16, 12), farbe, [0, 1.62, 0], [0, 0, 0], [gr, gr, gr]);

// Römer mit wählbarer Ausrüstung
function roemer(o = {}) {
  const b = o.in || new Bau(), m = o.ruestung || (o.helm === 'quer' ? F.gold : F.silber), m2 = o.streifen || F.silber2, hm = o.helm === 'quer' || o.helm === 'glatt' ? F.gold : F.silber, hm2 = hm === F.gold ? F.gold2 : F.silber2, rock = o.rock || F.rot;
  if (o.hoch) b.vor.makeTranslation(0, o.hoch, o.z || 0);
  if (!o.ohneBeine) beine(b);
  b.add(zyl(.36, .52, .32, 10), rock, [0, .68, 0]);
  for (let i = 0; i < 8; i++) { const a = i * PI / 4; b.add(box(.1, .3, .03), i % 2 ? (o.rock ? F.holz2 : F.rot2) : F.gold, [Math.sin(a) * .47, .66, Math.cos(a) * .47], [-.45 * Math.cos(a), a, 0]); }
  b.add(rb(.82, .6, .54, .2), m, [0, 1.06, 0]); for (const y of [.93, 1.08]) b.add(rb(.85, .055, .57, .025), m2, [0, y, 0]);
  for (const s of [-1, 1]) { b.add(kug(.2, 10, 8), m, [.45 * s, 1.24, 0]); b.add(rb(.21, .5, .22, .1), F.haut, [.53 * s, 1, .02], [0, 0, 0], [1, 1, 1], s < 0 ? 'armL' : 'armR'); }
  kopf(b); gesicht(b, !o.froh);
  if (o.helm === 'kapuze') { b.add(kug(.5, 14, 9, PI * .55), '#4e7f4b', [0, 1.72, -.06]); b.add(zyl(0, .3, .5, 8), '#4e7f4b', [0, 2.1, -.28], [-.9, 0, 0]); }
  else {
    b.add(kug(.485, 16, 7, PI * .5), hm, [0, 1.75, -.03]); b.add(ring(.47, .05, PI * 2, 18), hm2, [0, 1.77, -.02], [PI / 2, 0, 0]);
    for (const s of [-1, 1]) b.add(rb(.1, .4, .26, .045), hm, [.42 * s, 1.52, .08]); b.add(rb(.7, .2, .1, .045), hm, [0, 1.42, -.4], [.3, 0, 0]);
    if (o.helm === 'quer') for (let i = -4; i <= 4; i++) { const a = i * .3; b.add(rb(.17, .42, .2, .07), i % 2 ? F.rot2 : F.rot, [Math.sin(a) * .62, 1.75 + Math.cos(a) * .6, -.02], [0, 0, -a]); }
    if (o.helm === 'kamm') { b.add(kug(.2, 10, 8), F.rot, [0, 2.25, -.03], [0, 0, 0], [.5, 1.1, 1.9]); b.add(zyl(.05, .08, .14, 8), F.gold, [0, 2.18, .02]); }
  }
  if (o.umhang) { b.add(rb(1.15, 1.35, .1, .05), F.rot2, [0, .85, -.36], [.16, 0, 0]); b.add(kug(.1, 8, 6), F.rot, [0, 1.12, .28]); }
  if (o.schild === 'gross') schild(b, 0, .72, .5, 1.02, 1.12); if (o.schild === 'klein') schild(b, -.5, .85, .4, .56, .8);
  if (o.speer) { b.add(zyl(.035, .035, 2.1, 6), F.holz, [.56, 1.15, .2], [0, 0, 0], [1, 1, 1], 'armR'); b.add(zyl(0, .09, .28, 8), F.silber, [.56, 2.32, .2], [0, 0, 0], [1, 1, 1], 'armR'); }
  if (o.schwert) { b.add(rb(.12, 1, .05, .02), F.silber, [.56, 1.25, .42], [0, 0, 0], [1, 1, 1], 'armR'); b.add(rb(.36, .08, .12, .03), F.gold2, [.56, .76, .42], [0, 0, 0], [1, 1, 1], 'armR'); }
  b.vor.identity(); return b;
}
// Körper, Arme, Beine und Rucksack der eigenen Figuren
function held(b, o) {
  const hand = o.hand || F.haut; beine(b, o.bein || '#3b4a6b', o.schuh || F.tinte);
  b.add(rb(.82, .66, .54, .2), o.rumpf, [0, .96, 0]); if (o.weste !== o.rumpf) b.add(rb(.6, .42, .6, .1), o.weste, [0, 1.02, 0]); b.add(rb(.84, .11, .57, .04), o.guertel || F.tinte, [0, .72, 0]); b.add(rb(.16, .13, .1, .03), F.gold, [0, .72, .27]);
  if (!o.ohneSack) { b.add(rb(.56, .56, .26, .1), o.sack, [0, 1.06, -.38]); b.add(rb(.4, .2, .12, .05), o.tasche, [0, .96, -.52]); b.add(zyl(.09, .09, .62, 10), F.gold, [0, 1.4, -.38], [0, 0, PI / 2]); }
  b.add(rb(.22, .22, .56, .1), o.arme, [.42, 1.1, .24], [.25, -.3, 0]); b.add(rb(.22, .22, .6, .1), o.arme, [-.38, 1.08, .28], [.25, .65, 0]); b.add(kug(.12, 8, 6), hand, [.33, 1.03, .52]); b.add(kug(.12, 8, 6), hand, [-.1, 1.02, .6]);
}
function wolken(b, farbe, orte) { for (const [x, y, z] of orte) for (const [a, c, r] of [[-3.4, 0, 2.6], [0, 1, 3.6], [3.6, 0, 2.8]]) b.add(kug(r, 12, 9), farbe, [x + a, y + c, z]); }
export const H = { rb, box, kug, zyl, ring, Bau, F, gesicht, beine, schild, kopf, roemer, held, wolken };

export function waffeAn(b, waffe, [x, y, z] = [.2, 1.06, .62], gr = 1.25) { waffe.zeichne((g, c, p, r) => b.add(g, c, [x + p[0] * gr, y + p[1] * gr, z + p[2] * gr], r, [gr, gr, gr]), H); return b; }
export function heldBauen(figur, farbe, waffe) { const b = new Bau(); figur.zeichne(H, b, farbe.c, farbe.d); return waffeAn(b, waffe); }
export function fassBauen() { const b = new Bau(), p = [.5, .58, .63, .64, .63, .58, .5]; for (let i = 0; i < 6; i++) { const e = i === 1 || i === 4; b.add(zyl(p[i + 1], p[i], .22, 16), e ? '#6b7699' : F.holz, [0, .11 + .22 * i, 0], [0, 0, 0], e ? [1.05, 1, 1.05] : [1, 1, 1]); } b.add(zyl(.44, .44, .04, 16), '#e0a562', [0, 1.33, 0]); return b; }
export function kisteBauen() { const b = new Bau(); b.add(rb(1.2, .7, .9, .1), '#c98d4e', [0, .36, 0]); b.add(rb(1.26, .34, .96, .14), F.holz, [0, .84, 0]); for (const x of [-.45, .45]) b.add(rb(.14, 1.06, 1, .05), F.gold, [x, .53, 0]); b.add(rb(.26, .3, .1, .05), F.gold, [0, .68, .49]); for (const [x, z] of [[-.2, .1], [.15, -.1], [0, .2]]) b.add(zyl(.16, .16, .05, 12), F.gold, [x, 1.05, z], [.4, 0, .3]); return b; }
export function torBauen(c, d) { const b = new Bau(); for (const x of [-1.25, 1.25]) { b.add(zyl(.14, .14, 2.2, 12), d, [x, 1.1, 0]); b.add(kug(.22, 12, 8), F.gold, [x, 2.3, 0]); } b.add(rb(2.5, .2, .2, .08), d, [0, 2.1, 0]); return b; }
