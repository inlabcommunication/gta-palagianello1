// Zona M: la strada dalla statale al paese e quella per la Masseria Sacramento, dalle 16 foto dell'utente (foto_utente/strada) e dalla foto dall'alto: distributore, pineta, campi rossi col filo, complanare fra il doppio guardrail e i vigneti a tendone, viale bianco fra gli ulivi.
const lati = (P, d) => P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [p[0] - (b[1] - a[1]) / l * d, p[1] + (b[0] - a[0]) / l * d]; }); // d > 0 = a destra di chi va dal primo punto all'ultimo
const striscia = (P, a, b) => [...lati(P, a), ...lati(P, b).reverse()], caso = (i, j) => { const s = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453; return s - Math.floor(s); };
const lungo = (P, passo, f) => { const o = []; let r = passo / 2; for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], [bx, bz] = P[i], L = Math.hypot(bx - ax, bz - az); for (; r < L; r += passo) o.push(f(ax + (bx - ax) * r / L, az + (bz - az) * r / L, o.length, (bx - ax) / L, (bz - az) / L)); r -= L; } return o; };
const PAESE = [[209.5, 1768], [191.2, 1672], [187.3, 1653], [131.3, 1392], [106.3, 1281], [97.3, 1236]], COMPL = [[222, 1931.5], [234, 1929], [312, 1907], [336, 1906.5], [351, 1910], [585, 1979]], CURVA = [[560, 1971.6], [585, 1979], [595, 1993], [602, 2008]], VIALE = [[603.6, 2016], [618.7, 2130.4], [623.9, 2175.8], [629.2, 2211]], STAT = [[351, 1898.5], [513, 1947], [560, 1961.2]];
const LP = 8.8; // larghezza della strada del paese fuori dal paese
const taglia = (P, z0, z1) => { const o = []; for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]]; for (const z of [Math.min(a[1], z0), Math.max(b[1], z1)]) if (z <= a[1] + .01 && z >= b[1] - .01) { const k = (a[1] - z) / (a[1] - b[1]), q = [a[0] + (b[0] - a[0]) * k, z]; if (!o.length || Math.hypot(o.at(-1)[0] - q[0], o.at(-1)[1] - q[1]) > .5) o.push(q); } } return o; }; // il pezzo della strada del paese fra due z (va verso nord: z cala)
const W = (x, z) => [122 + x * .9777 + z * .2101, 1516 - x * .2101 + z * .9777]; // distributore: x verso la strada, z verso sud
const SIEPE_O = [[150, 1951.5], [163, 1954.5], [184, 1954.5], [204, 1948.5], [221, 1941.5], [236, 1937.6], [286, 1923.6]], SIEPE_E = [[297, 1920.4], [312, 1916.4], [335, 1915.7], [349, 1918.8], [561, 1981.2], [566, 1998]];
const TELI = [[[163, 1956], [184, 1956], [184, 2062], [166, 2062]], [[184, 1956], [221, 1943], [221, 2062], [184, 2062]], [[221, 1943], [286, 1925], [296, 2062], [221, 2062]], [[299, 1921], [335, 1917], [340, 2062], [311, 2062]], [[335, 1917], [349, 1920], [354, 2062], [340, 2062]], [[349, 1920], [560, 1982.6], [565, 2062], [354, 2062]]];
const pini = []; for (let z = 1226, j = 0; z < 1380; z += 6.4, j++) for (let k = 0; k < 6; k++) { const asse = 97.3 + (z - 1236) * .2235, d = 8.5 + k * 6 + caso(k, j) * 2.6, x = asse - d; if (x < 61 || z > 1342 && x > 97 - (z - 1342) * .75 || caso(j, k + 9) < .1) continue; pini.push(['pino_aleppo', x, z + caso(j + 3, k) * 3, .85 + .4 * caso(k + 5, j)]); }
const ORLI = taglia(PAESE, 1762, 1290), campoVia = [[112, 1205], [520, 1205], [520, 1955], [215, 1800], [190, 1660], [128, 1385]];
export default {
  via_case: [2461, 2462, 2463, 2464, 2465, 2241],
  strade: { larghe: { 554: LP, 555: LP, 418: 7.2 } }, // dal ponte della ferrovia alla rotonda e dalla rotonda al viale della Masseria: due auto si incrociano comode
  suoli: [
    { base: 'asfalto', p: striscia([[207.5, 1778], ...PAESE, [95.6, 1229]], -LP / 2, LP / 2) }, { base: 'asfalto', p: striscia([[218.5, 1931.8], ...COMPL.slice(1), [594.5, 1992.5], [602.5, 2010]], -3.6, 3.6) },
    { base: 'asfalto', p: [[88.6, 1484], [140, 1474.4], [146.5, 1470], [150.4, 1487.6], [145.6, 1490], [153, 1529.6], [158, 1526], [161, 1540], [152.5, 1543], [101, 1556]] }, // piazzale del distributore, due uscite
    { base: 'prato', tipo: 'cemento', tinta: '#ffe2b6', p: striscia(ORLI, 4.3, 8.6) }, // ciglio bianco di terra battuta
    { base: 'prato', tipo: 'erba_secca', p: striscia(taglia(PAESE, 1762, 1546), -4.3, -7.2) }, { base: 'prato', tipo: 'erba_secca', p: striscia(taglia(PAESE, 1466, 1290), -4.3, -7.2) },
    { tipo: 'erba_secca', su: ['marciapiede'], p: Array.from({ length: 28 }, (_, i) => [188 + 125 * Math.cos(i * Math.PI / 14), 1851 + 118 * Math.sin(i * Math.PI / 14)]) },
    { base: 'prato', tipo: 'terra', tinta: '#f0dfcb', p: striscia(STAT, 5.1, 7.5) }, { base: 'prato', tipo: 'erba_secca', p: striscia(COMPL, 3.9, 8.4) },
    { base: 'prato', tipo: 'terra', tinta: '#ead6c2', p: striscia(VIALE, -13, 34) }, { base: 'vialetto', tipo: 'cemento', tinta: '#ffe4ba', p: striscia([[603, 2011], ...VIALE.slice(1)], -2.9, 2.9) },
    { base: 'vialetto', tipo: 'sterrato', p: striscia([[612.8, 2103.3], [569.5, 2105.8]], -2, 2) }, // il passaggio dal viale alla stradina dei cipressi, dove stanno i terreni da comprare (lotto-mio.js)
  ],
  recinti: [
    ...[[[147, 1547.2], [100.3, 1558.4]], [[100.3, 1558.4], [87.8, 1483.4]], [[87.8, 1483.4], [137.2, 1474.1]]].flatMap(p => [{ tipo: 'intonaco', h: .55, p, tinta: '#f3efe4' }, { tipo: 'griglia', sopra: .4, p }]), { tipo: 'intonaco', h: .4, tinta: '#ece6d8', p: [[147.2, 1493], [153.4, 1527]] },
    { tipo: 'filo', p: lati(taglia(PAESE, 1756, 1660), 8.8) }, { tipo: 'filo', p: lati(taglia(PAESE, 1648, 1300), 8.8) },
    { tipo: 'guardrail', p: lati(STAT, 5.3).reverse() }, { tipo: 'guardrail', p: lati(STAT, 7.2) }, { tipo: 'guardrail', p: lati(COMPL.slice(1, 4), -4.6) }, { tipo: 'guardrail', p: lati(CURVA, -4.9).slice(1) }, { tipo: 'guardrail', p: lati([[540, 1965.7], [560, 1971.6], [583, 1978.4]], 4.7).reverse() },
    { tipo: 'siepe', h: 2.5, p: SIEPE_O }, { tipo: 'siepe', h: 2.5, p: SIEPE_E }, ...[[VIALE[0], [614.6, 2099.4]], [[615.9, 2109.2], ...VIALE.slice(1)]].map(p => ({ tipo: 'steccato', p: lati(p, 4.7) })) /* col varco per la stradina dei cipressi */,
  ],
  tendoni: TELI,
  campi: [{ i: 245, c: 'ulivo', p1: 6, p2: 5.2 }],
  via: { campi: [campoVia, [[40, 1215], [112, 1215], [118, 1345], [100, 1395], [20, 1395]]],
    alberi: [campoVia, [[202, 1799], [214, 1799], [214, 1810], [202, 1810]], [[58, 1212], [104, 1212], [122, 1345], [104, 1392], [50, 1392]], [[84, 1478], [152, 1468], [165, 1545], [98, 1562]], ...TELI, striscia([...COMPL, [595, 1993]], -7, 13), striscia(VIALE, -13, 12)],
    muri: [[[118, 1288], [500, 1288], [500, 1890], [240, 1840], [212, 1792], [191, 1665]], striscia(PAESE, -9, 13), [[84, 1478], [152, 1468], [165, 1545], [98, 1562]], striscia([...COMPL, [595, 1993]], -7, 13), striscia(VIALE, -13, 12)],
    oggetti: [striscia(PAESE.slice(0, 5), 1, 12), [[84, 1478], [152, 1468], [165, 1545], [98, 1562]], striscia([...COMPL, [595, 1993], [602, 2008]], -7, 13)],
    guardrail: [striscia(PAESE, -12, 12), striscia([...COMPL, [595, 1993], [602, 2010]], -5.6, 13), striscia([[290, 1880.2], ...STAT, [600, 1973.5]], 3, 9), [[603, 1990], [660, 1990], [660, 2060], [590, 2060]]] },
  alberi: [...pini, ['cipresso', 125.4, 1552.2, .8], ['cipresso', 112.6, 1555.3, .62], ['palma_bassa', 134.4, 1473.6, .8], ['palma_bassa', 130.8, 1474.2, .65],
    ...lungo(lati(VIALE, 8.6), 5.2, (x, z, i) => ['ulivo', x + caso(i, 1), z, 1.12 + .3 * caso(i, 2)]), ...lungo(lati(VIALE, -7.6), 4.6, (x, z, i) => ['ulivo', x + caso(i, 3), z, 1.1 + .3 * caso(i, 4)]).filter(a => a[1] < 626 || a[2] < 2175 || a[2] > 2191), /* non dentro la casetta 9700 */ ['ulivo', 594.5, 2015, 1.35],
    ...lungo(striscia(ORLI, -7, -7).slice(0, ORLI.length), 5, (x, z, i) => ['erba_alta', x + 1.6 * caso(i, 5), z, .7 + .5 * caso(i, 6)]).filter(a => a[2] < 1466 || a[2] > 1546), ...lungo(lati(ORLI, 8.3), 9, (x, z, i) => ['erba_ciuffo', x, z, 1 + caso(i, 7)]), ...lungo(lati(COMPL, 6), 6, (x, z, i) => ['erba_alta', x, z + caso(i, 8) * 1.5, .5 + .4 * caso(i, 9)])],
  oggetti: [['lampione_alto', 216.8, 1910, 280], ['lampione_alto', 194, 1951, 0], ['lampione_alto', 251, 1929.3, 14], ['lampione_alto', 279, 1921.4, 14], ['lampione_alto', 309, 1913, 14], ['lampione_alto', 219, 1801, 270], ['lampione_alto', 215.4, 1768, 270], ['lampione_alto', 160, 1905, 45],
    ['segnale_curva', 602.8, 1980, 255], ['segnale_curva', 607.4, 1985, 260], ['segnale_curva', 610, 1995, 265], // segnaletica della rotonda: chi arriva dalla strada del paese, dalla statale (Taranto e Matera), dalla complanare
    ['frecce_doppie', 221, 1938.2, 332], ['frecce_servizio', 225.6, 1936, 332], ['segnale_50', 262, 1926, 255],
    ['preavviso_taranto', 194.4, 1736, 350], ['preavviso_paese', 345.6, 1888.5, 106], ['preavviso_paese', 44.8, 1818.4, 254],
    ['segnale_rotonda', 199.4, 1787, 354], ['segnale_rotonda', 253.4, 1860.8, 117], ['segnale_rotonda', 120.4, 1844.2, 239], ['segnale_rotonda', 215.2, 1907, 178], ['segnale_rotonda', 152, 1808, 352],
    ['freccia_palagianello', 208.2, 1804, 148], ['frecce_taranto', 240, 1885, 245], ['frecce_matera', 135, 1838.4, 45], ['freccia_masseria', 198.2, 1911, 300],
    ['frecce_rotonda', 196, 1815, 0], ['frecce_rotonda', 224.6, 1857, 115], ['frecce_rotonda', 155.4, 1849, 245], ['frecce_rotonda', 201, 1886.6, 175], ['cartello_paese', 124.6, 1336, 192],
    ['segnale_divieto_accesso', 156.6, 1546.4, 168], ['segnale_stop', 142.6, 1470.6, 78], ['segnale_stop', 112.4, 1347.5, 90], ['segnale_precedenza', 109.6, 1338, 168]],
  posti: [...[-13, -10, -7, -4, -1, 2, 5, 8, 11].map(z => [...W(20.5, z), z % 2 ? 78 : 258]), ...[-9, -5.8, -2.6, .6, 3.8, 7, 10.2].map(x => [...W(x, 25.8), 168]), ...[12, 15, 18, 21].map(z => [...W(-22, z), 258])],
};
