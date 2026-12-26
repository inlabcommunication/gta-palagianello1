// Mani in piu' per Corso Gramsci: il bugnato liscio del palazzo antico, i setti e i balconi grigi del palazzo bianco, i corrimano di tubo rosso, le vetrine da negozio.
const r2 = v => +v.toFixed(2);
/** solchi del finto bugnato: righe = altezze dei corsi, passo = distanza dei giunti; vuoti = [x0, x1, y0, y1] dove il bugnato si ferma (finestre, archi) */
export const bugnato = (a, b, righe, { passo = .78, vuoti = [], tinta = '#aa9d84', s = .036 } = {}) => {
  const F = [], o = { tinta, sp: .012 }, dentro = (y, y2 = y) => vuoti.filter(v => y2 > v[2] && y < v[3]).sort((p, q) => p[0] - q[0]);
  for (const y of righe) { let x = a; for (const v of dentro(y)) { if (v[0] > x + .05) F.push([r2(x), r2(v[0]), r2(y - s / 2), r2(y + s / 2), o]); x = Math.max(x, v[1]); } if (x < b - .05) F.push([r2(x), r2(b), r2(y - s / 2), r2(y + s / 2), o]); }
  for (let i = 0; i < righe.length - 1; i++) for (let x = a + passo * (i % 2 ? .5 : 1), k = 0; x < b - .1; x += passo * (k++ % 3 === 1 ? .8 : 1.1)) if (!vuoti.some(v => x > v[0] - .06 && x < v[1] + .06 && righe[i + 1] > v[2] + .05 && righe[i] < v[3] - .05)) F.push([r2(x - .03), r2(x + .03), r2(righe[i]), r2(righe[i + 1]), o]);
  return F;
};
/** setto grigio stondato che chiude un balcone: due scatole una nell'altra */
export const setto = (x, y0, y1, d = 1.4, tinta = '#9b9891') => [[r2(x - .21), r2(x + .21), r2(y0), r2(y1 - .05), { tinta, sp: r2(d - .14) }], [r2(x - .12), r2(x + .12), r2(y0), r2(y1), { tinta, sp: d }]];
/** corrimano di tubo rosso accanto agli scalini: x, distanza dal muro della prima campata, quante campate */
export const corrimano = (x, y, n = 1, tinta = '#a83a35') => Array.from({ length: n }, (_, i) => ['ring_tubi', x, y, { z: .55 + i, r: Math.PI / 2, tinta }]);
/** scalini d'altro colore sopra quelli chiari messi in automatico: x e larghezza della porta, quota del marciapiede e della soglia */
export const scalini = (x, l, g, soglia, tinta = '#b4b0a5') => { const h = soglia - g, k = Math.min(6, Math.ceil(h / .19)); return Array.from({ length: k }, (_, i) => [r2(x - l / 2 - .2), r2(x + l / 2 + .2), 'terra', +(g + h * (i + 1) / k + .012).toFixed(3), { tinta, sp: r2(.3 * (k - i) + .015) }]); };
/** insegna a mezza luna sopra una porta, fatta a strisce: fondo chiaro e bordo colorato */
export const lunetta = (x, y, r, bordo, fondo, n = 12) => [[r, bordo, .03], [r * .84, fondo, .04]].flatMap(([R, tinta, sp]) => Array.from({ length: n }, (_, i) => { const v = (i + .5) / n * R, l = Math.sqrt(R * R - v * v); return [r2(x - l), r2(x + l), r2(y + i * R / n), +(y + (i + 1) * R / n).toFixed(3), { tinta, sp }]; }));
/** insegna di taglio, che si legge da tutti e due i lati della strada: due cartelli schiena contro schiena */
export const taglio = (x, y, l, h, testo, f, k, d = .15) => [1, -1].map(s => ['insegna_piatta', x + .03 * s, y, { l, h, testo, f, k, z: d + l / 2, r: s * Math.PI / 2 }]);
/** cantonale a denti: pietre lunghe e corte lungo lo spigolo x; verso 1 = verso destra, -1 = verso sinistra */
export const denti = (x, verso, y0, y1, tinta, { a = .28, b = .48, passo = .3, s = .05 } = {}) => Array.from({ length: Math.round((y1 - y0) / passo) }, (_, i) => { const l = i % 2 ? b : a, y = r2(y0 + i * passo); return [verso > 0 ? x : r2(x - l), verso > 0 ? r2(x + l) : x, y, r2(y + passo - .02), { tinta, sp: s }]; });
/** armadietto dei contatori o delle linee appoggiato al muro: [da, a, cima] */
export const armadio = (a, b, su, tinta = '#c4c7c6', g = .38) => [[a, b, 'terra', su, { tinta, sp: g }], [r2(a - .03), r2(b + .03), su, r2(su + .05), { tinta: '#dadcda', sp: r2(g + .04) }], [r2((a + b) / 2 - .025), r2((a + b) / 2 + .025), r2(su - .75), r2(su - .06), { tinta: '#8d9190', sp: r2(g + .015) }]];
/** portale di pietra con due colonnine e l'architrave che gira ad arco sopra la porta */
export const portale = (x, l, base, su, tinta = '#d9c4a2') => { const a = l / 2 + .16, F = (x0, x1, y0, y1, sp, t = tinta) => [r2(x0), r2(x1), r2(y0), r2(y1), { tinta: t, sp }]; return [...[-1, 1].flatMap(s => { const c = x + s * a; return [F(c - .17, c + .17, base - .6, base + .02, .3, '#b98a6c'), F(c - .12, c + .12, base + .02, base + .14, .27), F(c - .075, c + .075, base + .14, su - .3, .22), F(c - .12, c + .12, su - .3, su - .2, .26), F(c - .2, c + .2, su - .2, su - .06, .3)]; }), F(x - a - .22, x - l * .36, su - .06, su + .06, .3), F(x + l * .36, x + a + .22, su - .06, su + .06, .3), ...[-3, -2, -1, 0, 1, 2, 3].map(i => { const u = i / 3.5, h = Math.sqrt(1 - u * u * .92) * .3; return F(x + (i - .5) * l * .12, x + (i + .5) * l * .12, su - .06 + h - .08, su + h + .05, .3); })]; };
/** teca di metallo e vetro appoggiata al muro: cornice chiara, vetro verde scuro, manifesto dentro e panchetta sotto */
export const teca = (a, b, y0, y1, { telaio = '#aab4ac', vetro = '#476454', foglio = '#e3c4c0', g = .5, da = a, fin = b } = {}) => { const F = (p, q, u, v, tinta, sp) => [r2(p), r2(q), r2(u), r2(v), { tinta, sp }]; return [F(a, b, y0, y1, telaio, g), F(a - .04, b + .04, y1, y1 + .2, telaio, g + .05), F(a - .04, b + .04, y0 - .06, y0, telaio, g + .05), F(a, b, y0 - .75, y0 - .06, '#c9b08a', g - .08), F(da + .1, fin - .1, y0 + .12, y1 - .12, vetro, g + .012), ...(foglio ? [F((a + b) / 2 - (b - a) * .22, (a + b) / 2 + (b - a) * .22, y0 + .35, y1 - .4, foglio, g + .02)] : [])]; };
/** pensilina di coppi sopra una porta o una finestra */
export const coppi = (a, b, y, g = .5, tinta = '#b5694a') => [[a, b, y, r2(y + .07), { tinta: '#d9c9ae', sp: g }], ...Array.from({ length: Math.round((b - a) / .16) }, (_, i) => [r2(a + i * .16), r2(a + i * .16 + .1), r2(y + .07), r2(y + .15), { tinta, sp: r2(g + .05) }]), [a, b, r2(y + .07), r2(y + .11), { tinta: '#9c5438', sp: r2(g + .02) }]];
