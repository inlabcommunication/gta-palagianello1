// Il giro delle pizze di Mloon: finita la sua missione sta sempre fuori dal Quadrifoglio. Quando vuoi porti tu le pizze al posto suo, e lui se ne va un po' al mare. Si rifa' quante volte si vuole: ogni volta clienti e pizze diversi, sempre qualcuna in piu'.
import { barra } from './aiuti.js'; import { posto } from './luoghi.js';
const CHI = 'Mloon', caso = L => L[Math.random() * L.length | 0], mischia = L => { const a = [...L]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** [chi, dove, aspetto, se la pizza e' giusta, se e' sbagliata]. Gente inventata */
const CLIENTI = [
  ['La maestra Pina', 'casa_b', 'donna09', 'Precisa e calda. Ti segno un nove sul registro.', 'Questa non è la mia. Rimandat{o|a} a settembre.'],
  ['I bambini del parco', 'parco', 'bimbo01', 'Evviva! Chi arriva ultimo mangia la crosta!', 'Bleah! Va bene, la diamo ai piccioni. Scherzo, la mangiamo.'],
  ['Il capostazione', 'stazione', 'uomo10', 'In perfetto orario. L’unico, qui, dal 1987.', 'Pizza sbagliata sul binario sbagliato. Vabbè.'],
  ['Il geometra Lillino', 'casa_a', 'uomo07', 'Tonda al millimetro. Complimenti.', 'Non corrisponde al progetto. La accetto con riserva.'],
  ['L’infermiera di turno', 'salute', 'donna07', 'Mi hai salvato la notte. E di solito è il contrario!', 'Non è la mia, ma ho talmente fame che la opero lo stesso.'],
  ['Il custode del castello', 'castello', 'uomo08', 'Quassù non viene mai nessuno. Con la pizza, poi!', 'Aspettavo l’altra. I fantasmi si offenderanno.'],
  ['Il magazziniere', 'supermercato', 'uomo11', 'Calda calda! La pausa migliore della settimana.', 'Questa è di un altro. Fa niente, la metto a posto io. Nella pancia.'],
  ['Il portiere di riserva', 'campo', 'uomo12', 'Questa la paro al volo! Grazie!', 'Autogol. La mangio in panchina.'],
  ['L’impiegata del Comune', 'comune', 'donna08', 'Arrivata prima di qualunque pratica. Un miracolo.', 'Deve fare domanda in carta bollata per il cambio. No, dai, dammela.'],
  ['Il sacrestano', 'chiesa', 'uomo09', 'Benedetta sia. Pure tu, va’.', 'È una prova del Signore. La supero mangiando.']
];
const GUSTI = ['Margherita', 'Margherita senza basilico', 'Diavola', 'Diavola doppio piccante', 'Würstel e patatine', 'Capricciosa', 'Capricciosa senza olive', 'Quattro formaggi', 'Cipolla e tonno', 'Marinara', 'Prosciutto e funghi', 'Funghi senza prosciutto', 'Rape e salsiccia', 'Bufala e pomodorini'];
const SALUTI = ['Oh, proprio te! Ho già l’asciugamano sulla spalla.', 'Eccoti! Guarda che cielo. Ti pare giornata da consegnare pizze?', 'Dimmi che sei qui per le pizze. Ti prego. L’acqua oggi è una tavola.', 'Il cuoco dice che vado troppo al mare. Io dico che va troppo poco lui.'], TORNA = ['Com’era l’acqua? Fredda. Bellissima, ma fredda.', 'Ho pure preso il sole. Si vede? No? Sulla testa si vede, dai.', 'Mi sono addormentato sull’asciugamano. Il miglior turno della mia vita.', 'Ho trovato un granchio. Gli ho dato il tuo nome.'];
const lontano = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
/** chi ha ordinato stavolta: n clienti diversi, messi in fila per non fare avanti e indietro */
function ordini(S, n) { const da = posto(S.G, 'pizzeria'), L = mischia(CLIENTI).slice(0, n), G = mischia(GUSTI), O = []; let q = da, m = 0; while (L.length) { L.sort((a, b) => lontano(posto(S.G, a[1]), q) - lontano(posto(S.G, b[1]), q)); const c = L.shift(), p = posto(S.G, c[1]); m += lontano(p, q); q = p; O.push({ chi: c[0], dove: c[1], modello: c[2], si: c[3], no: c[4], pizza: G[O.length] }); } return { O, metri: m }; }
const basso = t => t[0].toLowerCase() + t.slice(1);
export const GIRO_PIZZE = {
  titolo: 'Le pizze di Mloon', sotto: 'Lui va al mare, tu porti le pizze', premio: 12, dopo: 4, sempre: true, da: CHI, dove: 'pizzeria', lato: 1.6, domanda: 'Mloon: «Vuoi lavorare per me?»  (paga e mance)',
  invito: (G, volte) => (volte ? [[CHI, caso(SALUTI), 'saluta'], [CHI, 'Le porti tu le pizze al posto mio?']] : [[CHI, 'Oh, eccoti! La gamba è tornata nuova. Però ti dico la verità: ci ho preso gusto a farmi aiutare.', 'saluta'], [CHI, 'Facciamo così: quando vuoi, consegni le pizze al posto mio, così io sono libero di andarmene un po’ al mare. Paga e mance sono tue. Io sto sempre qua.']]),
  tappe: [
    async S => {
      const volte = S.mem.volte_pizze || 0, n = Math.min(5, 3 + (volte / 2 | 0)), { O, metri } = ordini(S, n); S.giro = { O, metri, bene: 0, calde: 0 }; const ELENCO = ['Allora', 'Poi', 'Poi c’è', 'Segnati anche', 'E per ultimo'], detti = O.map((o, i) => [CHI, `${i === O.length - 1 && i ? 'E per finire,' : ELENCO[i] + ':'} ${basso(o.chi)}, ${o.pizza.toLowerCase()}.`]);
      const m = await S.persona(CHI, 'pizzeria', { lato: 1.6 }); await S.parla([[CHI, volte ? caso(['Grazie! Così me ne posso andare al mare.', 'Sei un amico. L’asciugamano è già in macchina!', 'Grazie, grazie! Il mare oggi mi sta chiamando per nome.']) : 'Grazie! Così me ne posso andare al mare.', 'applaude'], [CHI, `Oggi sono ${n}. Ascoltami bene, che il foglietto l’ho usato per l’ombrellone.`, 'indica'], ...detti, [CHI, 'Vai piano nelle curve, se no il formaggio va tutto da una parte. E fai in fretta, che si raffreddano! Io scappo: ciao!', 'saluta']]); const q = posto(S.G, 'pizzeria'); if (!S.prova) m.vai({ x: q.x + 26, z: q.z - 4 }, { passo: 2.6 });
    },
    async S => {
      if (!S.giro) S.giro = { ...ordini(S, 3), bene: 0, calde: 0 }; const { O, metri } = S.giro, R = S.giro; R.bene = R.calde = 0; const v = await S.auto('pizze', 'vespa', 'pizzeria', { tinta: '#c9302c' }); await S.sali(v, { testo: `Sali sulla Vespa di ${CHI}` });
      /* le pizze si raffreddano: fredde si consegnano lo stesso, ma la mancia e' un'altra cosa */ const tutto = metri * 1.55 / 6.5 + O.length * 32, b = barra(S.G, 'Pizze calde', '#ff9d3c'); let calde = tutto; const smetti = S.tieni(() => b.via(), dt => { calde = Math.max(0, calde - dt); b.metti(calde / tutto, calde > 0 ? 'Pizze calde' : 'Pizze fredde', calde < tutto * .25 ? '#4ba6ff' : '#ff9d3c'); }), sane = S.fragile(v, 'Pizze', 'Le pizze si sono spiaccicate');
      for (let k = 0; k < O.length; k++) {
        const o = O[k], altre = mischia([...new Set([...O.map(q => q.pizza), ...GUSTI])].filter(g => g !== o.pizza).slice(0, 4)).slice(0, 2), voci = mischia([o.pizza, ...altre]);
        await S.vai(o.dove, { auto: v, testo: `Porta la pizza: ${basso(o.chi)} (${k}/${O.length})`, torna: 'Torna sulla Vespa', r: 9 }); await S.scendi({ testo: 'Scendi dalla Vespa' }); const p = await S.persona(o.chi, o.dove, { lato: 1.7, modello: o.modello }); await S.incontra(p, { testo: `Dai la pizza: ${basso(o.chi)}`, invito: 'Dai la pizza' });
        const i = await S.scegli('Quale pizza ha ordinato?', voci), ok = S.prova || voci[i] === o.pizza, calda = calde > 0; if (ok) R.bene++; if (calda) R.calde++; S.G.suono?.suona?.(ok ? 'ok' : 'errore'); await S.parla([[o.chi, ok ? o.si : o.no, ok ? 'applaude' : undefined], ...(calda ? [] : [[o.chi, 'Però è fredda. Hai fatto il giro dal mare?']])]); S.paga((ok ? 4 : 1) + (ok && calda ? 2 : 0), 'mancia');
      }
      sane(); smetti(); await S.vai('pizzeria', { auto: v, testo: `Riporta la Vespa a ${CHI}`, torna: 'Torna sulla Vespa' }); await S.scendi({ testo: 'Scendi dalla Vespa' });
    },
    async S => {
      const R = S.giro || { O: [1, 1, 1], bene: 3, calde: 3 }, n = R.O.length, tutte = R.bene === n && R.calde === n, m = await S.persona(CHI, 'pizzeria', { lato: 1.6 }); await S.incontra(m, { testo: `Parla con ${CHI}` });
      await S.parla([[CHI, caso(TORNA), 'ride'], [CHI, tutte ? `${n} su ${n}, e tutte calde! Se lo sa il cuoco mi licenzia e assume te. Tieni il resto, te lo meriti.` : R.bene === n ? 'Tutte giuste! Un po’ freddine, ma giuste.' : R.bene ? `${R.bene} su ${n}. Le altre hanno chiamato, ma ridevano.` : 'Nessuna giusta. Neanche io ci ero mai riuscito!'], [CHI, 'Quando vuoi, io sto qua. E il mare pure.']]); if (tutte) S.paga(6, `da ${CHI}`); S.relazione(CHI, 4, { numero: true }); S.giro = null;
    }
  ]
};
