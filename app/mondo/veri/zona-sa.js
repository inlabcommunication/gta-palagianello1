// Via Salvemini, fra Via Fratelli Bandiera e il corso: lo spartitraffico a pezzi con gli oleandri e l'albero grande in mezzo all'incrocio (dalle viste dall'alto del 2016, 2019 e 2023). Le due corsie separate sono in rete.json (esporta.py salvemini). Vedi indice.js e PROGETTO.md
/** mezzeria della via alla x data */
export const mezzo = x => { const P = [[-120, 185.5], [-114, 184.2], [-108, 182.9], [-102, 181.6], [-96, 180.4], [-90, 179.1], [-84, 177.7], [-78, 176.2], [-60, 171.95], [-54, 170.6], [-48, 169.4], [-42, 168.1], [-36, 166.75], [-30, 165.45], [-24, 164.15], [-18, 162.9], [-6, 160.2], [0, 159], [6, 157.6]]; let i = 1; while (i < P.length - 1 && P[i][0] < x) i++; const [a, b] = [P[i - 1], P[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); };
/** aiuola lunga coi capi tondi, larga 2m */
const isola = (x0, x1, m = .72) => { const o = [], D = (x, l) => { const dx = .978, dz = -.21; return [+(x - dz * l).toFixed(2), +(mezzo(x) + dx * l).toFixed(2)]; }; const testa = (x, s) => { for (let a = -75; a <= 75; a += 30) { const c = Math.cos(a * Math.PI / 180) * m * s, l = Math.sin(a * Math.PI / 180) * m * s, [X, Z] = D(x, l); o.push([+(X + c * .978).toFixed(2), +(Z - c * .21).toFixed(2)]); } }; for (let x = x0; x < x1; x += 4) o.push(D(x, -m)); testa(x1 - m, 1); for (let x = x1 - m; x > x0 + m; x -= 4) o.push(D(x, m)); testa(x0 + m, -1); return o.filter((q, i) => i > 0 || true); };
const tondo = (x, z, r) => Array.from({ length: 12 }, (_, i) => [+(x + Math.cos(i * Math.PI / 6) * r).toFixed(2), +(z + Math.sin(i * Math.PI / 6) * r).toFixed(2)]);
const ISOLE = [[-116, -111], [-104.8, -100.2], [-92.6, -73.6], [-61, -45.4], [-39.2, -19.4], [-8.2, 4.6]], TERRA = '#e3d2b4';
const v = (t, x, g) => [t, x, +mezzo(x).toFixed(2), g];
export default {
  suoli: [...ISOLE.map(([a, b]) => ({ base: 'marciapiede', tipo: 'erba_secca', p: isola(a, b), tinta: TERRA })), { base: 'marciapiede', tipo: 'erba_secca', p: tondo(18.5, 152.4, 1), tinta: TERRA }],
  alberi: [v('oleandro', -113.6, 1), v('cespuglio', -103.6, .7), v('cespuglio', -101.8, .6),
    v('leccio', -89.2, .85), v('leccio', -84.6, .95), v('leccio', -80.2, 1.1), v('leccio', -76, 1),
    v('oleandro', -59.4, .85), v('oleandro', -57.4, .75), v('oleandro', -54.2, .95), v('oleandro', -52.2, 1), v('oleandro', -49, .85), v('oleandro', -46.8, 1.05),
    ...[[-37.8, 1], [-35.8, .85], [-33.2, 1.1], [-30.6, .9], [-28.6, 1.05], [-26.2, .95], [-24, 1.1], [-22, 1], [-20.4, .9]].map(([x, g]) => v('oleandro', x, g)),
    v('cespuglio', -6.6, .6), v('oleandro', -4.9, .55), v('oleandro', -2, .6), v('cespuglio', .4, .7), v('oleandro', 2.9, .5),
    ['leccio', 18.5, 152.4, 2.1]],
  // i lampioni stanno tutti sul marciapiede a sud, col braccio verso la strada
  oggetti: [-112, -84.5, -56, -27, 1.5].map(x => ['lampione_alto', +(x + 1.13).toFixed(2), +(mezzo(x) + 5.35).toFixed(2), 192]),
  via: { posti: [[[-122, 175], [-12, 152], [-9, 172], [-119, 196]]] },
};
