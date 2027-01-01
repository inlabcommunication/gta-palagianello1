// La merce della bottega del giocatore, in pezzi semplici: la mette lui sugli scaffali («Mettersi in proprio») e resta dove l'ha messa, anche dentro (mondo/bottega.js). p = peso 1-3.
// pezzi: ['b', colore, x, y, z, largo, alto, fondo] o ['c', colore, x, y, z, raggio, alto]
const fila = (n, passo, f) => Array.from({ length: n }, (_, i) => f((i - (n - 1) / 2) * passo, i)).flat();
export const MERCE = {
  sapori: [
    { n: 'Olio', p: 3, k: [['b', '#8a6a3c', 0, 0, 0, .5, .2, .24], ...fila(5, .09, x => [['c', '#4d5a1e', x, .03, 0, .034, .27], ['c', '#c9a13a', x, .3, 0, .018, .04]])] },
    { n: 'Vino', p: 3, k: [['b', '#6f4a2c', 0, 0, 0, .5, .17, .24], ...fila(5, .09, x => [['c', '#3b1020', x, .03, 0, .035, .22], ['c', '#3b1020', x, .25, 0, .013, .08]])] },
    { n: 'Salsa', p: 2, k: fila(5, .1, x => [['c', '#b8281a', x, 0, 0, .042, .15], ['c', '#e8e4d8', x, .15, 0, .043, .018]]) },
    { n: 'Pasta', p: 2, k: fila(4, .125, (x, i) => [['b', i % 2 ? '#e6bd5c' : '#2c5a8c', x, 0, 0, .11, .22, .09], ['b', '#f4ead0', x, .07, .046, .08, .08, .004]]) },
    { n: 'Taralli', p: 1, k: fila(4, .12, x => [['b', '#d9a866', x, 0, 0, .1, .15, .1], ['b', '#a8442c', x, .15, 0, .1, .035, .04]]) },
    { n: 'Origano', p: 1, k: fila(5, .095, x => [['c', '#6f8048', x, 0, 0, .03, .12], ['c', '#8a5a34', x, .12, 0, .031, .015]]) }],
  studio: [
    { n: 'Stampante', p: 3, k: [['b', '#2a2d31', 0, 0, 0, .46, .2, .26], ['b', '#e9ebee', 0, .2, -.02, .4, .03, .2], ['b', '#f8f8f6', 0, .05, .14, .26, .01, .06]] },
    { n: 'Carta', p: 3, k: fila(3, .16, x => [['b', '#f3f1ea', x, 0, 0, .15, .1, .22], ['b', '#dfe7ee', x, .1, 0, .15, .1, .22]]) },
    { n: 'Album', p: 2, k: fila(7, .065, (x, i) => [['b', ['#7a2f2a', '#2b4f6e', '#3d5a3a', '#8a6a3c'][i % 4], x, 0, 0, .055, .25, .2]]) },
    { n: 'Cornici', p: 2, k: fila(3, .17, (x, i) => [['b', '#3a2c20', x, 0, 0, .15, .2, .02], ['b', ['#8fc0e0', '#f0b070', '#9ab87a'][i], x, .025, .012, .11, .15, .004]]) },
    { n: 'Rullini', p: 1, k: fila(6, .075, (x, i) => [['c', i % 2 ? '#f0c02a' : '#2f8f4a', x, 0, 0, .024, .07], ['c', '#1a1c1e', x, .07, 0, .018, .015]]) },
    { n: 'Lampadine', p: 1, k: fila(4, .11, x => [['b', '#e6ecf2', x, 0, 0, .09, .11, .09], ['b', '#f2b23a', x, .03, .046, .06, .05, .004]]) }],
  officina: [
    { n: 'Batterie', p: 3, k: fila(2, .24, x => [['b', '#1d4f9e', x, 0, 0, .21, .15, .16], ['b', '#16181b', x, .15, 0, .21, .02, .16], ['c', '#c9ccd0', x - .07, .17, .04, .011, .02], ['c', '#c9ccd0', x + .07, .17, .04, .011, .02]]) },
    { n: 'Olio motore', p: 3, k: fila(3, .16, (x, i) => [['b', i % 2 ? '#c0281c' : '#22262b', x, 0, 0, .14, .22, .1], ['c', '#e8b21a', x + .03, .22, 0, .022, .03]]) },
    { n: 'Filtri', p: 2, k: fila(4, .12, (x, i) => [['c', i % 2 ? '#e8e4d8' : '#d9822b', x, 0, 0, .05, .13]]) },
    { n: 'Dischi', p: 2, k: fila(4, .115, x => [['b', '#9aa1a8', x, 0, 0, .1, .03, .2], ['b', '#b4bac0', x, .035, 0, .1, .03, .2]]) },
    { n: 'Guanti', p: 1, k: fila(3, .15, x => [['b', '#c9a06a', x, 0, 0, .12, .05, .18], ['b', '#b98a50', x, .05, 0, .12, .04, .18]]) },
    { n: 'Lampadine', p: 1, k: fila(4, .11, x => [['b', '#e6ecf2', x, 0, 0, .09, .11, .09], ['b', '#d8261a', x, .03, .046, .06, .05, .004]]) }] };
/** ripiani (dal basso) e posti dello scaffale: 4 ripiani, 2 posti */ export const RIPIANI = 4;
