// Da' al pino domestico la forma a ombrello delle foto (62, 73): chioma piu' larga, piu' piatta e piu' alta da terra. Ritocca il modello gia' fatto in
// risorse/verde/alberi.json (gli atlanti per rigenerarlo non sono nel progetto): stessi triangoli, stesse immagini. Uso, una volta sola: node strumenti/mondo/pino_ombrello.mjs
import fs from 'node:fs';
import { io } from '../impacca.mjs';
const FILE = new URL('../../risorse/verde/alberi.json', import.meta.url).pathname, j = JSON.parse(fs.readFileSync(FILE));
if (j.meta.pino_domestico.ombrello) { console.log('gia\' fatto'); process.exit(0); }
const x = await io(), d = await x.readBinary(Buffer.from(j.dati, 'base64')), LARGO = 1.32;
const passo = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
for (const radice of d.getRoot().listScenes()[0].listChildren()) {
  const m = radice.getName().match(/^pino_domestico_(\d)_(lod0|lod1|lontano)$/); if (!m) continue;
  const H = j.meta.pino_domestico.alto[m[1] - 1], lontano = m[2] === 'lontano';
  for (const n of radice.listChildren()) {
    const t = n.getTranslation(), s = n.getScale()[0], parti = n.getMesh().listPrimitives(), nuovi = [];
    for (const p of parti) {
      const a = p.getAttribute('POSITION'), l = [];
      for (let i = 0; i < a.getCount(); i++) {
        let [X, Y, Z] = a.getElement(i, []).map((v, k) => t[k] + s * v);
        const w = lontano ? 1 + (LARGO - 1) * .8 : 1 + (LARGO - 1) * passo(.3 * H, .55 * H, Y);
        // sotto i 4 decimi il tronco resta com'e'; il sotto della chioma sale, la cima scende un poco
        if (!lontano && Y > .4 * H) Y = Y < .55 * H ? .4 * H + (Y - .4 * H) * 1.9 : .685 * H + (Y - .55 * H) * (.96 - .685) / .45;
        l.push([X * w, Y, Z * w]);
      }
      nuovi.push(l);
    }
    const tutti = nuovi.flat(), lim = [0, 1, 2].map(k => [Math.min(...tutti.map(v => v[k])), Math.max(...tutti.map(v => v[k]))]);
    const t2 = lim.map(([a, b]) => (a + b) / 2), s2 = Math.max(...lim.map(([a, b]) => (b - a) / 2));
    parti.forEach((p, i) => { const a = p.getAttribute('POSITION'); nuovi[i].forEach((v, q) => a.setElement(q, v.map((c, k) => (c - t2[k]) / s2))); });
    n.setTranslation(t2).setScale([s2, s2, s2]);
  }
}
const meta = j.meta; meta.pino_domestico.raggioChioma = meta.pino_domestico.raggioChioma.map(r => +(r * LARGO).toFixed(2)); meta.pino_domestico.ombrello = 1;
const b = Buffer.from(await x.writeBinary(d));
fs.writeFileSync(FILE, JSON.stringify({ ...j, kb: Math.round(b.length / 1024), meta, dati: b.toString('base64') }));
console.log('kb', j.kb, '->', Math.round(b.length / 1024));
