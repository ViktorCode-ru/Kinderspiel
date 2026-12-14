// Kampf-Aufnahme ohne Browser: der Spielkern läuft direkt in Node.
//   node tests/kampf/aufnahme_node.mjs     → Vergleich mit den Referenzkämpfen (eine Zeile pro Kampf)
import { gunzipSync } from 'zlib';
import fs from 'fs';
import { G, S, io, seedRnd, simStep, startCamp, startMatch } from '../../kampf/kern/kampf.js';
import { save } from '../../kampf/kern/speicher.js';
import { human, readHuman } from '../../kampf/kern/eingabe.js';
import { SZENARIEN, spiele } from './aufnahme.mjs';
io.readHuman = readHuman;
const K = { seedRnd, S, save, human, startMatch, startCamp, step: () => { if (G) simStep(); }, get G() { return G; } };
let ok = true;
for (const sz of SZENARIEN) {
  const t0 = Date.now(), rows = spiele(K, sz);
  const ref = JSON.parse(gunzipSync(fs.readFileSync(new URL(`./referenz/${sz.name}.json.gz`, import.meta.url))));
  let d = null;
  for (let i = 0; i < Math.max(ref.length, rows.length); i++) if (ref[i] !== rows[i]) {
    const a = (ref[i] || '').split('|'), b = (rows[i] || '').split('|');
    d = `Bild ${i + 1}: ` + a.map((x, k) => x !== b[k] ? `Feld ${k}: ${x} → ${b[k]}` : '').filter(Boolean).join('; ').slice(0, 300); break;
  }
  console.log((d ? '❌ ' : '✅ ') + sz.name + ': ' + (d || `${rows.length} Bilder identisch (${Date.now() - t0} ms)`)); ok &&= !d;
}
process.exit(ok ? 0 : 1);
