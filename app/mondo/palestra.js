// La palestra di Via Settembrini: specchi, manubri, bilanciere, sacco e tapis roulant. Attrezzi e scritte sono disegnati da noi, senza marche.
import * as THREE from 'three'; import * as A from './arredi.js'; import { logoInvictus } from './logo-invictus.js';
const PI = Math.PI, D = PI / 2, LIME = '#2fb3dc' /* i colori del marchio: azzurro, giallo e nero */, GIALLO = '#fdc50b', SANS = '"Insegna M",Inter,system-ui,sans-serif';
const scritta = (S, t, x, y, z, r, w, h, c = LIME, f = '#17181a') => S.piano(S.M(null, { c: '#ffffff', r: .8, t: S.scritta(1024, Math.round(1024 * h / w), (g, W, H) => { g.fillStyle = f; g.fillRect(0, 0, W, H); g.fillStyle = c; g.font = `800 ${H * .62}px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, W / 2, H * .53, W * .94); }) }), x, y, z, w, h, { r });
/** il marchio della palestra su un pannello nero */ const marchio = (S, x, y, z, w, r, o = {}) => S.piano(S.M(null, { c: '#ffffff', r: .7, t: S.scritta(1024, 1024, (g, W) => { g.fillStyle = '#17181a'; g.fillRect(0, 0, W, W); logoInvictus(g, W / 2, W / 2, W * .9); }) }), x, y, z, w, w, { r, ...o });
const mate = S => ({ nero: S.M(null, { c: '#1b1c1f', r: .55 }), gomma: S.M(null, { c: '#232426', r: .85 }), tela: S.M(null, { c: '#26272b', r: .5 }), ferro: S.M(null, { c: '#c9ccd0', r: .28, m: 1 }), lime: S.M(null, { c: LIME, r: .5 }), telaio: S.M(null, { c: '#3a3d42', r: .4, m: .6 }) });
const disco = (S, m, x, y, z, R, s = .05) => { S.add(new THREE.CylinderGeometry(R, R, s, 28), m.gomma, x, y, z, { rz: D }); S.add(new THREE.CylinderGeometry(R * .32, R * .32, s + .012, 18), m.ferro, x, y, z, { rz: D }); };
/** il bilanciere e' un oggetto a parte: durante l'esercizio va nelle mani di chi si allena (giochi/palestra.js) */
function bilanciere(S, m, x, y, z) {
  const G = new THREE.Group(); G.name = 'bilanciere'; G.position.set(x, y, z); const agg = (g, mat, X, r = D) => { const o = new THREE.Mesh(g, mat); o.position.x = X; o.rotation.z = r; o.castShadow = true; G.add(o); };
  agg(new THREE.CylinderGeometry(.0145, .0145, 1.9, 12), m.ferro, 0); for (const s of [-1, 1]) { agg(new THREE.CylinderGeometry(.026, .026, .34, 14), m.ferro, s * .8); agg(new THREE.CylinderGeometry(.2, .2, .05, 30), m.gomma, s * .7); agg(new THREE.CylinderGeometry(.075, .075, .06, 20), m.lime, s * .7); agg(new THREE.CylinderGeometry(.15, .15, .04, 28), m.gomma, s * .765); }
  S.g.add(G);
}
/** sacco appeso: dondola quando lo si colpisce. L'origine e' il gancio sul soffitto */
function sacco(S, m, x, z, h) {
  const G = new THREE.Group(); G.name = 'sacco'; G.position.set(x, h, z); const agg = (g, mat, X, Y, Z) => { const o = new THREE.Mesh(g, mat); o.position.set(X, Y, Z); o.castShadow = true; G.add(o); return o; }, R = .19, alto = h - 1.98;
  for (let i = 0; i < 4; i++) { const a = i * D + D / 2, o = agg(new THREE.CylinderGeometry(.007, .007, alto - .3, 6), m.ferro, Math.cos(a) * R * .45, -.3 - (alto - .3) / 2, Math.sin(a) * R * .45); o.rotation.set(-Math.sin(a) * .3, 0, Math.cos(a) * .3); } agg(new THREE.CylinderGeometry(.012, .012, .32, 8), m.ferro, 0, -.16, 0);
  agg(new THREE.CylinderGeometry(R, R, 1.25, 28), m.tela, 0, -alto - .625, 0); for (const y of [.04, .62, 1.2]) agg(new THREE.CylinderGeometry(R + .004, R + .004, .07, 28), m.lime, 0, -alto - y, 0); S.g.add(G); S.solido(x, z, .2, .2, 2);
}
function tapis(S, m, x, z, r) { S.qui(x, z, r, S => {
  S.box(m.nero, 0, 0, 0, .82, .13, 1.75, { sm: .03 }); S.box(m.gomma, 0, .125, -.08, .5, .012, 1.5, { sm: 0 }); for (const a of [-1, 1]) { S.box(m.telaio, a * .34, .13, -.05, .11, .03, 1.6); S.tubo(m.telaio, [[a * .37, .1, .72], [a * .37, .7, .8], [a * .36, 1.18, .86]], .03); S.tubo(m.nero, [[a * .36, 1.0, .82], [a * .36, .98, .4]], .024); }
  S.box(m.nero, 0, 1.1, .84, .8, .1, .24, { sm: .03, rx: -.25 }); S.piano(S.M(null, { c: '#ffffff', luce: 1, t: S.scritta(320, 160, (g, W, H) => { g.fillStyle = '#0c1412'; g.fillRect(0, 0, W, H); g.fillStyle = LIME; g.font = `800 58px ${SANS}`; g.textAlign = 'center'; g.fillText('10,0', W * .3, 84); g.fillText('4:20', W * .73, 84); g.fillStyle = '#8fb8c9'; g.font = `600 22px ${SANS}`; g.fillText('km/h', W * .3, 124); g.fillText('minuti', W * .73, 124); }) }), 0, 1.37, .86, .46, .23, { r: PI, rx: -.25 }); S.box(m.nero, 0, 1.24, .885, .52, .28, .03, { sm: .012, rx: .25 });
  S.solido(0, .82, .42, .14, 1.4); for (const a of [-1, 1]) S.solido(a * .4, .3, .03, .55, .9);
}); }
function panca(S, m, x, z, r) { S.qui(x, z, r, S => { S.box(m.tela, 0, .4, 0, .3, .08, 1.2, { sm: .03, seg: 2 }); S.box(m.telaio, 0, .06, 0, .07, .34, .9); for (const b of [-.5, .5]) S.box(m.telaio, 0, 0, b, .5, .06, .07); S.solido(0, 0, .2, .62, .5); }); }
function manubri(S, m, x, z, w) { // rastrelliera a tre piani, dai pesi grandi ai piccoli
  S.qui(x, z, 0, S => { for (const a of [-1, 1]) { S.box(m.telaio, a * w / 2, 0, 0, .06, 1.12, .5, { sm: .015 }); } [[.18, .098], [.55, .078], [.92, .06]].forEach(([y, R], j) => { S.box(m.telaio, 0, y - .05, .02, w, .035, .34, { rx: .16 }); const n = Math.floor((w - .2) / (R * 2.5)); for (let i = 0; i < n; i++) { const X = -w / 2 + .1 + (i + .5) * (w - .2) / n; S.add(new THREE.CylinderGeometry(.015, .015, .2, 8), m.ferro, X, y + R * .8, .02, { rx: D }); for (const b of [-1, 1]) S.add(new THREE.CylinderGeometry(R, R, .07, 6), j === 1 && i % 3 === 0 ? m.lime : m.gomma, X, y + R * .8, .02 + b * .115, { rx: D }); } }); S.solido(0, 0, w / 2, .26, 1.15); });
}
function lat(S, m, x, z, r) { S.qui(x, z, r, S => { // la lat machine: colonna dei pesi, sedile, barra in alto
  for (const a of [-1, 1]) S.box(m.telaio, a * .26, 0, -.5, .06, 2.15, .08); S.box(m.telaio, 0, 2.1, -.12, .58, .07, .9); S.box(m.telaio, 0, 0, .05, .1, .06, 1.3); for (let i = 0; i < 11; i++) S.box(i % 2 ? m.gomma : m.nero, 0, .1 + i * .072, -.5, .42, .062, .14, { sm: .006 }); S.box(m.tela, 0, .5, .3, .36, .08, .4, { sm: .03 }); S.box(m.telaio, 0, .05, .3, .07, .45, .07); S.tubo(m.ferro, [[0, 2.08, .25], [0, 1.86, .25]], .006); S.tubo(m.ferro, [[-.56, 1.74, .25], [-.36, 1.85, .25], [.36, 1.85, .25], [.56, 1.74, .25]], .015); S.solido(0, -.1, .32, .72, 2.1); }); }
const DIVISA = { maglia: '#2b2b2e', pantaloni: '#3a3a3c' };
export const PALESTRA = {
  l: 10, p: 9, h: 3.3, porta: 1.3, luce: [-1.6, .4], esp: 1.15, amb: .75, aperture: [{ lato: 'f', x: 1.3, w: 1.4, y: 0, h: 2.4, passa: 1 }, { lato: 'f', x: -2.2, w: 4, y: .5, h: 1.95 }],
  /** Andrea e Francesco, tutti e due in sala (al bancone non c'e' nessuno): nomi veri col loro consenso. Andrea ha il suo viso (d'accordo anche lui), quello di Francesco e' inventato */
  gente: [['T', 'andrea', -1.0, 1.55, .6, 'braccia_conserte'], ['s', 'uomo02', .95, -.75, .15, 'fermo', 0, { nome: 'Francesco', tinte: { ...DIVISA, capelli: '#3a271c' } }], ['c1', 'ruolo-padellista_donna', -4.0, 2.6, -D, 'corri_donna', .14], ['c2', 'ruolo-padellista', .75, -3.0, .5, 'stira_braccia']],
  /** chi segue in sala: un consiglio diverso ogni volta, poi si sceglie l'esercizio */
  aiuto: { punto: 'istruttore', nome: 'Francesco', frasi: ['Al bilanciere lascia quando sei nella fascia verde. A metà il peso si pianta, poi scappa via: non farti fregare.', 'Al sacco guarda la luce, non le mani. Se è rossa, guardia alta e non colpire.', 'Sul tapis roulant non rincorrere il ritmo: quando sta per cambiare, cambia anche tu.', 'Poco ma spesso: con la Forma fisica alta corri di più senza stancarti.'] },
  punti: { istruttore: [1.1, .2, PI], titolare: [-1.0, 1.55, .6], banco: [-.42, 2.4, PI + .6], bilanciere: [-1.7, -1.55, 0, [-.35, 1.75, 1.05], [-1.6, 1.35, -1.5], 50], sacco: [3.0, -1.72, PI, [1.35, 1.75, -.35], [3.0, 1.35, -2.05], 50], corsa: [-3.95, 1.05, -D, [-2.35, 1.7, -.65], [-3.95, 1.05, 1.0], 52, { alto: .14, esci: [-2.6, 1.05] }] },
  chiede: 'come ti alleni oggi?', /** gli esercizi: [punto, id dell'attivita', scritta] */
  giochi: [['bilanciere', 'bilanciere', 'Allenati col bilanciere'], ['sacco', 'sacco', 'Allenati al sacco'], ['corsa', 'corsa', 'Corri sul tapis roulant']],
  fa(S) {
    const m = mate(S), am = A.MATERIALI(S); S.guscio({ pav: ['cemento', { c: '#4a4d52', r: .9 }], muri: ['intonaco', { c: '#e9e9e4' }], soff: [null, { c: '#33363b', r: .95 }], zoccolo: [null, { c: '#17181a', r: .6 }] }).infissi('#17181a');
    for (const [x, z, r, w] of [[-4.985, 0, D, 9], [4.985, 0, -D, 9], [0, -4.485, 0, 10]]) { S.box(m.nero, x, .1, z, w, .85, .012, { r, sm: 0 }); S.box(m.lime, x, .95, z, w, .06, .016, { r, sm: 0 }); }
    S.box(m.gomma, -1.7, .001, -1.7, 2.9, .02, 2.6, { sm: .008 }); S.box(m.lime, -1.7, .0015, -.38, 2.9, .021, .04, { sm: 0 }); S.box(m.gomma, 3.0, .001, -2.1, 2.2, .02, 2.2, { sm: .008 });
    for (const x of [-3.4, -1.7, 0]) A.specchio(S, x, 1.95, -4.47, 0, 1.6, 1.75, { cornice: m.nero }); scritta(S, 'NIENTE SCUSE', 3.0, 2.35, -4.47, 0, 2.6, .5, GIALLO); marchio(S, 4.97, 2.63, 1.5, 1.16, -D); marchio(S, 4.97, 2.05, -1.9, 1.9, -D); scritta(S, 'UN PASSO ALLA VOLTA', -4.97, 2.5, 1.9, D, 2.9, .42, GIALLO);
    manubri(S, m, -2.9, -4.12, 2.8); panca(S, m, -.4, -3.75, D); panca(S, m, -3.9, -2.4, .25); lat(S, m, 1.25, -3.85, 0);
    // lo stacco del bilanciere, dietro a chi si allena
    for (const a of [-1, 1]) { S.box(m.telaio, -1.7 + a * .55, 0, -2.45, .07, 1.42, .07); S.box(m.telaio, -1.7 + a * .55, 0, -2.35, .08, .06, .75); S.box(m.lime, -1.7 + a * .55, 1.3, -2.39, .06, .035, .1); S.solido(-1.7 + a * .55, -2.4, .06, .3, 1.4); } S.box(m.telaio, -1.7, .06, -2.62, 1.1, .06, .06); bilanciere(S, m, -1.7, 1.36, -2.37);
    for (let i = 0; i < 4; i++) disco(S, m, -4.75, .24, -1.35 + i * .13, .22 - i * .02, .05); S.box(m.telaio, -4.78, 0, -1.15, .1, .05, .7);
    S.box(m.telaio, 3.0, 3.18, -2.3, .5, .1, .5); sacco(S, m, 3.0, -2.3, 3.2); tapis(S, m, -3.95, 1.05, -D); tapis(S, m, -3.95, 2.6, -D);
    A.bancone(S, 3.95, 1.5, -D, 2.2, { fronte: m.nero, piano: am.marmoN, pannelli: false, led: LIME, d: .55 }); A.cassa(S, 3.95, 1.08, .85, D); A.scaffale(S, 4.88, 1.5, -D, 1.9, .85, .18, 2, { y: 1.15, mat: m.nero, led: '#ffffff', f: (S, y, i) => { for (let k = 0; k < 9; k++) S.cil(S.M(null, { c: ['#e9ecef', LIME, '#2f74b8', '#c23a35'][(k + i) % 4], r: .35 }), -.8 + k * .2, y, 0, .034, .2, { seg: 12 }); } });
    A.divano(S, 4.45, 3.75, PI, 1.0, { c: '#2b2d31' }); A.pianta(S, -4.55, 4.05, 1.4); for (const [x, z] of [[-3.6, .9], [-.6, .9], [2.4, .9], [-3.0, -2.3], [.2, -2.3], [3.0, -1.5]]) A.plafone(S, x, z, 1.5, .16, { i: 9, c: '#f4f8ff', d: 8 });
  } };
