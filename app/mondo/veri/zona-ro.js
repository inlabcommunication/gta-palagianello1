// Zona RO, la rotonda della statale prima di Sacramento: al centro ulivi e oleandri, niente cespugli sparsi sulle isolette dove ci si confonde. Cartelli in zona-m.js, cordolo in ../rotonda.js.
const C = [189.5, 1851], giro = (n, r, nome, g, da = 0) => Array.from({ length: n }, (_, i) => { const a = da + i / n * Math.PI * 2; return [nome, +(C[0] + Math.sin(a) * r).toFixed(1), +(C[1] + Math.cos(a) * r).toFixed(1), g + (i % 3) * .06]; });
export default {
  alberi: [['ulivo', C[0], C[1], 1.35], ...giro(5, 10, 'ulivo', 1, .4), ...giro(22, 21, 'oleandro', .85)],
  suoli: [{ base: 'asfalto', p: [[107.9, 1824.8], [48.2, 1806.9], [34.3, 1801.6], [28.2, 1799.8], [-6.6, 1790.6], [-150.4, 1747.7], [-153.1, 1756.6], [-9.2, 1799.5], [25.8, 1808.7], [31.2, 1810.4], [45.4, 1815.8], [105.3, 1833.7]] },
    { base: 'asfalto', p: [[-146.5, 1748.9], [-193.7, 1735.2], [-196.5, 1744.8], [-149.3, 1758.5]] }], // la Statale fra la rotonda e il ponte: due corsie come il resto; e i 41 metri del ponticello, che la carta segna come ponte e lasciava senza asfalto
  via: { alberi: [Array.from({ length: 24 }, (_, i) => [C[0] + Math.sin(i / 24 * 6.283) * 62, C[1] + Math.cos(i / 24 * 6.283) * 62])] },
};
