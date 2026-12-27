// Le missioni dalla 11 alla 30: la vita vera. Residenza, lavoro, amore, imprevisti; e solo dalla 25 in poi la popolarita', la casa, il mutuo e l'attivita' propria.
// Stesse regole di capitoli.js: ogni tappa deve poter ricominciare da sola. Le persone inventate hanno un ruolo, non un cognome: i negozi veri non hanno titolari inventati.
import { posto, puntoLibero } from './luoghi.js'; import { autoNico, speciale, lei, oa, davanti, gesto, giro, cerchio, sentiero } from './compagnia.js'; import { MESTIERI, CASA } from './conti.js'; import { testo } from './aiuti.js';
/** aspetto delle comparse */
/** nel cortile della Masseria, col muso verso il cancello: il parcheggio e' a 250 metri */ const CORTILE = { x: 631, z: 2239, r: Math.PI };
const CAST = { 'L’impiegata': 'donna07', 'Il vigile': 'uomo08', 'La fioraia': 'donna12', 'La signora Carmela': 'donna01', 'Il ladro': 'uomo09', Maresciallo: 'ruolo-carabiniere', 'Zia Nunzia': 'ruolo-nonna', 'Zio Cataldo': 'uomo04', 'Il finto tecnico': 'uomo11', 'Il suo compare': 'uomo12', 'La mamma': 'donna11', 'Il papà': 'uomo07', 'La dottoressa': 'donna08', 'L’agente immobiliare': 'donna03', 'La direttrice': 'donna01', 'Il notaio': 'uomo05', 'Il proprietario': 'uomo01', 'Zio Ciccillo': 'uomo10', 'Il commesso': 'uomo03', 'La commessa': 'donna10', 'Il signore in panne': 'uomo05', 'Prima cliente': 'donna05', 'Una forestiera': 'donna04', 'Il fornitore': 'uomo07', Piccolo: 'bimbo01', Bimba: 'bimba01' };
const chi = (S, n, l, lato = 1.6, o = {}) => S.persona(n, l, { lato, ...(CAST[n] ? { modello: CAST[n] } : {}), ...o }), soldi = S => S.G.stato.soldi || 0, /** contando anche il conto in banca: per le cose grosse */ tutti = S => S.G.quanto(true);
/** chi telefona: la persona speciale */ const DA_LEI = S => speciale(S), nota = (S, titolo, t, icona = 'stella') => S.G.bus.di('notifica', { titolo: testo(S.G, titolo), testo: testo(S.G, t), icona, tempo: 6 });
const VAN = { tinta: '#f1e6da' }, AUTO_LAVORO = { tinta: '#e9e6df' };
export const VITA = [
  // ------------------------------------------------------------------ 11
  {
    titolo: 'Residenza a Palagianello', premio: 25, sotto: 'Un letto in paese e una marca da bollo', chiama: ['amico', S => ['Oh, sono settimane che stai qui e per il Comune non esisti! Bisogna fare la residenza.', 'Ti aspetto davanti al Comune. Porta pazienza: ci sarà da correre.']],
    tappe: [
      async S => {
        const a = await S.persona('amico', 'comune', { lato: -1.8 }), i = await chi(S, 'L’impiegata', 'comune'); await S.incontra(a, { testo: `Raggiungi ${a.nome} davanti al Comune` });
        await S.parla([['amico', 'Con la residenza hai il medico, voti, firmi un contratto. Senza, sei di passaggio.'], ['L’impiegata', 'Il modulo c’è, la fotografia c’è… e dove abita?'], ['io', 'Alla Masseria Sacramento.'], ['L’impiegata', 'Quella è campagna. Il vigile, laggiù, ci passa a Pasqua. Forse. Le serve un tetto in paese.'], ['amico', 'Antonio affitta la stanza sopra al Mixò! Diglielo che ti mando io.', 'indica']]); void i;
      },
      async S => {
        const an = await S.persona('Antonio', 'mixo', { lato: 1.6 }); await S.incontra(an, { testo: 'Chiedi ad Antonio della stanza sopra al Mixò' }); await S.parla([['Antonio', 'La stanza? È piccola. Però dalla finestra vedi tutta la piazza, e quando fai tardi il letto ce l’hai sopra la testa.'], ['io', 'E quanto viene?'], ['Antonio', 'Otto euro al giorno. Il rumore della domenica è compreso.']]);
        const i = await S.scegli('Otto euro al giorno. Che cosa rispondi?', ['«Cinque, e la domenica ti raccolgo i bicchieri»', '«Otto euro? Ma il bagno c’è?»', '«Va bene, otto»']), r = [5, 6, 8][i] ?? 8; await S.parla([['Antonio', ['I bicchieri della domenica? Affare fatto, prima che ci ripensi!', 'C’è, c’è… Facciamo sei, per l’offesa.', 'Così, senza trattare? Da dove vieni, tu?'][i] || 'Affare fatto.', 'stretta_mano'], ['Antonio', 'Questa è la chiave. La camera alla Masseria tienila pure: Enrico ci resta male, se la lasci.']]); S.G.stato.affitto = { rata: r, saltate: 0 };
        await S.vai('stanza', { testo: 'Vai a vedere la tua stanza: la porta è qui accanto', r: 2.6 }); await S.strada([['io', 'Un letto, una finestra, la piazza sotto. C’è tutto.']], 3); nota(S, 'La stanza sopra il Mixò', `Da oggi puoi dormire e salvare anche qui, in centro. Costa ${r} € al giorno. È il primo passo: un giorno ti serviranno i soldi per una casa tua.`, 'casa');
      },
      async S => {
        await S.vai('tabacchi', { testo: 'Al Comune serve anche una marca da bollo: corri al tabacchi', tempo: 240 }); await gesto(S, 'indica', 1.2); S.paga(-Math.min(2, soldi(S)), 'marca da bollo'); await S.strada([['io', 'Due euro per un francobollo che non spedisce niente.']], 3); const i = await chi(S, 'L’impiegata', 'comune'); await S.incontra(i, { testo: 'Torna in Comune prima che chiuda', invito: 'Consegna la marca da bollo', tempo: 240 });
        await S.parla([['L’impiegata', 'Appena in tempo. Firma qui, qui e qui.'], ['L’impiegata', 'Adesso passa il vigile a controllare che abiti davvero sopra al Mixò. Se non ti trova, si ricomincia da capo.'], ['io', 'E quando passa?'], ['L’impiegata', 'È uscito dieci minuti fa.']]);
      },
      async S => {
        const v = await chi(S, 'Il vigile', 'stanza', 1.7); await S.incontra(v, { testo: 'Corri alla tua stanza prima che il vigile se ne vada', invito: 'Parla col vigile', tempo: 240 });
        await S.parla([['Il vigile', 'Ah, eccol{o|a}! Stavo per scrivere «assente». Letto ce n’è uno, spazzolino pure. Chi cucina?'], ['io', 'Sotto c’è il bar. E la domenica c’è Enrico, alla Masseria.'], ['Il vigile', 'Allora mangia meglio di me. Benvenut{o|a} in paese, stavolta per davvero.', 'stretta_mano']]); S.mem.residenza = true; nota(S, 'Residente a Palagianello', 'Da oggi non sei più di passaggio.', 'casa');
      }]
  },
  // ------------------------------------------------------------------ 12
  {
    titolo: 'Il primo contratto', premio: 45, sotto: 'Locandine che spariscono e un microfono che scotta', chiama: ['amico', S => ['Adesso che hai la residenza si può fare una cosa seria: un contratto!', 'Prima però c’è da portare a casa un lavoro. Ci vediamo da InLab.']],
    tappe: [
      async S => {
        const a = await S.persona('amico', 'inlab', { lato: 1.6 }); await S.incontra(a, { testo: `Raggiungi ${a.nome} da InLab Communication` }); await S.parla([['amico', 'Stasera c’è una serata in piazza e il cliente vuole vedere il paese pieno di locandine.'], ['amico', 'Quattro vetrine: chiedi il permesso, appendi, sorridi. Il sorriso vale più dello scotch.']]);
        await giro(S, [['mixo', 'Antonio', [['io', 'Antonio, me la fai appendere?'], ['Antonio', 'Mettila vicino alla cassa: lì passano tutti, soprattutto quelli che non pagano.']]], ['ottica', 'Mariangela', [['io', 'Posso rubarti un angolo di vetrina?'], ['Mariangela', 'Certo! Però dritta: qui da noi le cose storte si notano.']]], ['arteoro', 'Stefano', [['io', 'Una locandina, Stefano?'], ['Stefano', 'In basso a destra. In mezzo ci stanno gli anelli.']]]], { testo: 'Appendi le locandine', invito: 'Chiedi di appendere la locandina' });
      },
      async S => {
        await S.chiama('Mariangela', ['Scusa, la locandina te la sei ripresa tu?', 'Qui non c’è più, e nemmeno da Antonio! È passato un bambino con un mucchio di fogli: correva verso Arte Oro, e ne perdeva uno ogni dieci passi.']); const L = sentiero(S, 'arteoro', 'castello', 5); await S.raccogli(L, { cosa: 'foglio', testo: 'Segui le locandine perse per strada', invito: 'Raccogli la locandina' });
        const b = await chi(S, 'Piccolo', 'castello', 1.8); await S.incontra(b, { testo: 'Al castello c’è un bambino con un mucchio di fogli', invito: 'Parla col bambino' }); await S.parla([['io', 'Ehi! Quelle le ho attaccate io stamattina.'], ['Piccolo', 'Lo so. Erano belle dritte.'], ['io', 'E allora perché le stacchi?'], ['Piccolo', 'C’è scritto mio nonno! «Alla fisarmonica, zio Ciccillo». Non ci era mai stato scritto, da nessuna parte.', 'indica'], ['Piccolo', 'Una è per me, una per nonna, una per la maestra. E una per il gatto.']]);
        const i = await S.scegli('Che cosa gli dici?', ['Tienine una. Le altre le riattacchiamo insieme', 'Te ne faccio stampare dieci, ma queste servono']); await S.parla([['Piccolo', i === 1 ? 'Dieci?! Allora pure per il cane!' : 'Una sola? …Va bene. Mi tengo quella storta.'], ['Piccolo', 'Però il nonno ha paura. Dice che stasera non ci va: sono vent’anni che non suona davanti alla gente.'], ['io', 'Tu portalo in piazza. Al resto ci penso io.']]); S.mem.locandine = i; await S.stacco('mixo', 'Tre vetrine e un aiutante dopo…', { ore: .5 });
      },
      async S => {
        await S.vai('arrivo', { testo: 'La sera vai in piazza: c’è lo spettacolo', r: 14 }); await S.ora(20, 'La serata comincia alle 20', { fino: 3 }); const a = await S.persona('amico', 'arrivo', { lato: 1.5 }), L = await cerchio(S, 'arrivo', ['Antonio', 'Mariangela', 'Stefano', 'Angelo', 'Rosa', 'Teresa'], 'applaude', 6, 3.6), z = await chi(S, 'Zio Ciccillo', 'arrivo', -1.8), b = await chi(S, 'Piccolo', 'arrivo', -3); void b;
        await S.incontra(a, { testo: `Parla con ${a.nome}` }); await S.parla([['amico', 'Problema. Il presentatore è fermo sulla statale, dietro a un trattore.'], ['io', 'E chi presenta?'], ['amico', 'Bella domanda. Il microfono è tuo.']]); let v = 0; const D = [['Hai il microfono in mano. Come cominci?', ['Buonasera, Palagianello!', 'Buonasera, Palagiano!', 'Uno due, uno due… si sente?'], 0, ['Antonio', 'Brav{o|a}! Il nome del paese l’hai azzeccato!'], ['Antonio', 'Eh, bonanotte! Cominciamo bene.']], ['Il microfono fischia. Che fai?', ['Lo batto sul palco finché non smette', '«È il gatto di Antonio, non ci fate caso»', 'Resto zitt{o|a} e sudo'], 1, ['Mariangela', 'Ah ah! Povero gatto!'], ['Mariangela', 'Oddio, le orecchie…']], ['Zio Ciccillo si guarda le scarpe e non si muove. E adesso?', ['«Ecco a voi… nessuno!»', 'Racconto una barzelletta sui trattori', '«Con noi c’è il suo primo tifoso: vieni, piccolo!»'], 2, ['Teresa', 'Che tesoro, il nipotino!'], ['Teresa', 'Dai, chiamalo! Vuole solo essere chiamato!']]]; for (const [d, voci, ok, si, no] of D) { const i = await S.scegli(d, voci); if (i === ok) v++; S.G.suono?.suona?.(i === ok ? 'ok' : 'errore'); await S.parla([i === ok ? [...si, 'applaude'] : no]); }
        await S.parla([['Piccolo', 'Nonno, c’è scritto sul manifesto! Non puoi non suonare!'], ['Zio Ciccillo', 'Vent’anni… Speriamo che le dita se lo ricordino.']]); const m = S.G.suono?.ciclo?.('festa', { p: { x: z.pos.x, y: S.P.pos.y, z: z.pos.z }, vol: .6 }); if (m?.ferma) S.tieni(() => m.ferma()); L.forEach((q, k) => q.fai(k % 2 ? 'balla_1' : 'balla_2', { ciclo: true, fade: .4, da: k * .3 })); await gesto(S, 'balla_1', 6); S.G.vita?.effetti?.({ divertimento: 40, socialita: 40 }); const giu = await S.inMano('foglio');
        await S.parla([['amico', v > 2 ? 'Tre su tre! Il cliente ha chiesto da quale televisione arrivi.' : v > 0 ? 'Il cliente ha riso. Non so se con te o di te, ma ha riso.' : 'È andata malissimo. Però nessuno se n’è andato: è già un successo.'], ['amico', 'E questo è per te.'], ['io', 'Un contratto? Col mio nome scritto giusto?'], ['amico', 'Tre mesi, poi si vede. Non diventi ricc{o|a}, ma da oggi lo puoi dimostrare che lavori.', 'stretta_mano']]); giu(); S.mem.contratto = true; S.relazione('Nico', 8); nota(S, 'Il tuo primo contratto', 'Il premio di questa missione è la tua prima busta paga.', 'soldi');
      }]
  },
  // ------------------------------------------------------------------ 13
  {
    titolo: 'Il primo appuntamento', premio: 30, sotto: 'Un mazzo di fiori e due passi', chiama: ['amico', S => [S.G.stato.amica ? `Senti un po’: quel giro al castello con ${S.G.stato.amica} lo fai o no?` : 'Senti un po’: lavori, corri, aiuti tutti. E la sera? Sempre da sol{o|a}?', 'Vieni in piazza, che organizziamo.']],
    tappe: [
      async S => {
        const a = await S.persona('amico', 'arrivo', { lato: 1.5 }); await S.incontra(a); if (!S.G.stato.amica) { await S.parla([['amico', 'Giulia ha chiesto di te. Pure Luca, se è per questo.']]); const i = await S.scegli('Chi vuoi invitare a uscire?', ['Giulia', 'Luca']); S.G.stato.amica = ['Giulia', 'Luca'][i] || 'Giulia'; } const n = speciale(S);
        await S.parla([['amico', `Allora: stasera, alle sette, davanti al Mixò. ${n} ha già detto di sì.`], ['io', 'Come, ha già detto di sì? Gliel’hai chiesto tu?'], ['amico', `Qualcuno doveva farlo. ${lei(n) ? 'Portale dei fiori. A lei piacciono i girasoli' : 'Portagli dei fiori. A lui piacciono quelli di campo'}: non sbagliare!`]]);
      },
      async S => {
        const n = speciale(S), f = await chi(S, 'La fioraia', 'fioraio'); await S.incontra(f, { testo: 'Compra i fiori' }); await S.parla([['La fioraia', 'Per chi sono? No, non me lo dire: hai la faccia di un primo appuntamento.']]); const V = ['Girasoli (6 €)', 'Rose rosse (10 €)', 'Fiori di campo (4 €)'], P = [6, 10, 4], i = await S.scegli('Quali fiori prendi?', V.map((t, k) => ({ testo: t, spento: k !== 2 && soldi(S) < P[k] }))); S.paga(-Math.min(P[i] ?? 4, soldi(S)), 'fiori'); S.mem.fiori = i === (lei(n) ? 0 : 2);
        await S.parla([['La fioraia', S.mem.fiori ? 'Ottima scelta, si vede che ascolti.' : 'Belli. Speriamo che siano quelli giusti!']]);
      },
      async S => {
        await S.vai('mixo', { testo: 'Vai al Mixò con i fiori' }); await S.ora(19, 'L’appuntamento è alle 19', { fino: 23 }); const n = speciale(S), p = await S.persona(n, 'mixo', { lato: -2.2 }), giu = await S.inMano(lei(n) ? 'girasoli' : 'fiori'); await S.incontra(p, { testo: `Dai i fiori a ${n}`, invito: 'Dai i fiori' }); giu();
        await S.parla([[n, S.mem.fiori ? 'Ma come facevi a sapere che sono i miei preferiti?' : 'Che belli! Nessuno me li regalava da una vita.'], ['io', 'Ho i miei informatori.'], [n, 'Facciamo due passi fino al castello? A quest’ora c’è la luce giusta.']]); S.relazione(n, S.mem.fiori ? 14 : 8, { numero: true });
      },
      async S => {
        const n = speciale(S), p = await S.persona(n, 'mixo', { lato: -2.2, resta: true }); await S.accompagna(p, 'castello', { testo: `Passeggia con ${n} fino al castello`, parole: [[n, 'Da piccol' + oa(n) + ' venivo qui a contare le rondini. Non mi tornava mai il conto.'], ['io', 'Io da quando sono qui ho smesso di contare i giorni.'], [n, 'E perché sei venut{o|a} proprio a Palagianello?'], ['io', 'Cercavo un lavoro. Ho trovato un po’ di più.']] });
        await S.parla([[n, 'Guarda. Il sole scende dietro la gravina e il paese diventa tutto d’oro.'], ['io', 'Ci sto facendo l’abitudine. Alla compagnia, dico.'], [n, 'Allora non perderla.', 'abbraccia']]); S.relazione(n, 18); S.mem.insieme = true; S.G.vita?.effetti?.({ divertimento: 30, socialita: 40 });
      }]
  },
  // ------------------------------------------------------------------ 14
  {
    titolo: 'La spesa che non ti aspetti', premio: 25, sotto: 'L’auto si ferma, i soldi volano', chiama: ['Gianmarco', S => ['Ciao, sono Gianmarco. Ho visto la tua auto blu parcheggiata: sotto c’è un lago d’olio!', 'Non metterla in moto. Passa da DIRAM, che ne parliamo.']],
    tappe: [
      async S => {
        const g = await S.persona('Gianmarco', 'diram', { lato: 1.6 }); await S.incontra(g, { testo: 'Vai da Gianmarco, da DIRAM' }); await S.parla([['Gianmarco', 'L’ho fatta portare qui. Guarnizione e pompa dell’acqua: sessanta euro.', 'indica'], ['io', 'Sessanta?! E io che volevo mettere qualcosa da parte.'], ['Gianmarco', 'Le macchine lo sanno, quando vuoi mettere da parte. Facciamo così: scegli tu.']]);
        const i = await S.scegli('Come paghi la riparazione?', [{ testo: 'Pago tutto (60 €)', spento: tutti(S) < 60 }, { testo: 'Do una mano e pago metà (30 €)', spento: tutti(S) < 30 }, 'Lavoro due turni e non pago niente']); S.mem.ripara = i < 0 ? 2 : i; if (S.mem.ripara < 2) S.paga(S.mem.ripara ? -30 : -60, 'riparazione dell’auto', { grosso: true }); await S.parla([['Gianmarco', ['Pagato e a posto. Però una mano me la dai lo stesso? Oggi sono da solo.', 'Affare fatto. Mettiti i guanti.', 'Testa dura, mi piaci. Mettiti i guanti.'][S.mem.ripara]]]);
      },
      async S => { await S.attivita('ricambi', { testo: 'Trova i pezzi per la tua auto', colpi: 3, nome: 'Ricambi', abilita: 'meccanica' }); if (S.mem.ripara === 2) { await S.persona('Gianmarco', 'diram', { lato: 1.6 }); await S.parla([['Gianmarco', 'Bene. Adesso si smonta: bullone per bullone.']]); await S.attivita('_smonta', { testo: 'Smonta la pompa dell’acqua', colpi: 4, nome: 'Bulloni', abilita: 'meccanica' }); } },
      async S => {
        const v = await S.auto('soccorso', 'furgone', 'diram', { salta: 1, tinta: '#eeeeec' }), g = await S.persona('Gianmarco', 'diram', { lato: 1.6 }); await S.incontra(g, { testo: 'Gianmarco ti chiama: c’è un’urgenza' }); await S.parla([['Gianmarco', 'C’è un signore fermo in campagna con la batteria a terra. Portagli questa col furgone, che io sto sotto alla tua.']]); await S.sali(v, { testo: 'Sali sul furgone di Gianmarco' });
        await S.vai('campagna', { auto: v, testo: 'Raggiungi il signore in panne', tempo: 480, torna: 'Torna sul furgone' }); await S.scendi(); const q = posto(S.G, 'campagna'), p = puntoLibero(S.G, q.x + 4, q.z + 3) || q, s = await chi(S, 'Il signore in panne', null, 0, { x: p.x, z: p.z }); await S.incontra(s, { testo: 'Aiuta il signore in panne' }); await S.attivita('_batteria', { testo: 'Collega la batteria nuova', colpi: 3, nome: 'Batteria', abilita: 'meccanica' });
        await S.parla([['Il signore in panne', 'È partita! Un’ora che passavano tutti e non si fermava nessuno. Tieni, per il disturbo.']]); S.paga(15, 'soccorso stradale'); await S.stacco('diram', 'Dopo la strada di ritorno, col finestrino aperto…', { ore: .5 });
      },
      async S => {
        const g = await S.persona('Gianmarco', 'diram', { lato: 1.6 }); await S.incontra(g, { testo: 'Racconta a Gianmarco com’è andata' });
        const b = S.G.veicoli.tutti.find(w => w.prima && !w.morta); if (b) { b.danni = 0; if (b.telaio) b.telaio.danni = 0; } await S.parla([['Gianmarco', 'La tua auto è di nuovo a posto. E la batteria?'], ['io', 'Partita al primo colpo.'], ['Gianmarco', 'Un consiglio, gratis: ogni volta che guadagni, metti via qualcosa. Le spese non bussano, sfondano la porta.']]); S.relazione('Gianmarco', 12);
      }]
  },
  // ------------------------------------------------------------------ 15
  {
    titolo: 'Doppio turno', premio: 45, sotto: 'Dall’alba al bancone, dal bancone ai tavoli', chiama: ['Angelo', S => ['Ciao, sono Angelo, di Sublime. Domani ho trenta torte e una persona in meno.', 'Si comincia alle sei del mattino. Ce la fai?']],
    tappe: [
      async S => {
        await S.vai('sublime', { testo: 'Vai da Sublime Tentazione' }); await S.ora(6, 'Il laboratorio apre alle 6', { fino: 12 }); const a = await S.persona('Angelo', 'sublime', { lato: 1.5 }); await S.incontra(a); await S.parla([['Angelo', 'Puntualissim{o|a}. Il segreto di questo mestiere è uno: quando gli altri dormono, tu impasti.'], ['io', 'E quando gli altri mangiano?'], ['Angelo', 'Tu lavi le teglie.']]);
        await S.attivita('dolci', { testo: 'Prepara i dolci con Angelo', colpi: 3, nome: 'Dolci', abilita: 'cucina' }); S.relazione('Angelo', 8, { numero: true });
      },
      async S => {
        const a = await S.persona('Angelo', 'sublime', { lato: 1.5 }); await S.incontra(a, { testo: 'Senti Angelo: adesso si apre' }); await S.parla([['Angelo', 'Alle otto arrivano tutti insieme. Io sforno, tu servi.'], ['Angelo', 'Attento: nessuno chiama i dolci col loro nome. Devi capire tu.']]); await chi(S, 'La signora Carmela', 'sublime', -1.6); await chi(S, 'Il vigile', 'sublime', -2.8); await chi(S, 'Una forestiera', 'sublime', -4); await chi(S, 'Piccolo', 'sublime', 3);
        const b = await S.banco([
          ['La signora Carmela', 'Quelle col buco, la crema e l’amarena. Quelle di san Giuseppe', ['Zeppole', 'Bignè', 'Cannoli'], 0, 'Ecco! Le zeppole! Ce l’avevo sulla punta della lingua.', 'Ma no, figlio mio… quelle col buco! Le zeppole!'],
          ['Il vigile', 'Uno lungo, croccante, con la ricotta che esce da tutte e due le parti', ['Un bignè', 'Un cannolo', 'Una sfogliatella'], 1, 'Quello. E niente zucchero a velo: ho la divisa.', 'Questo lo sequestro. Io volevo un cannolo.'],
          ['Una forestiera', 'A Lecce ci fanno colazione: frolla fuori, crema dentro', ['Un tarallo', 'Un babà', 'Un pasticciotto'], 2, 'Pasticciotto! Mi mancava da ieri.', 'No, no… il pasticciotto! Quello caldo!'],
          ['Piccolo', 'Quello che se ridi mentre lo mordi diventi tutto bianco', ['Il krapfen con lo zucchero a velo', 'La crostata di fichi', 'Il biscotto'], 0, 'Ah ah! Sì! …Etcì!', 'Quello non fa ridere.'],
          ['La signora Carmela', 'E una torta: siamo in otto, ma due stanno a dieta e mio marito mangia per tre', ['Per sei persone', 'Per otto persone', 'Per dieci persone'], 1, 'Bravissim{o|a}! E se avanza, avanza a me.', 'Facciamo i conti: otto meno due fa sei, più altri due per mio marito… Per otto!']], { testo: 'Servi i clienti di Angelo' });
        S.paga(b * 3, 'mance del bancone'); await S.parla([['Angelo', b > 4 ? 'Cinque su cinque. Io ci ho messo un anno, a capire la signora Carmela.' : b > 2 ? 'Non male! Chi ha sbagliato torna domani: è marketing.' : 'Beh… hanno mangiato lo stesso. Il dolce perdona.'], ['Angelo', 'Adesso vai a dormire.'], ['io', 'Magari. Stasera sono da Enrico: ha la sala piena e un cameriere col mal di schiena.'], ['Angelo', 'Doppio turno? Allora portati questi, ti servono gli zuccheri.']]);
      },
      async S => {
        await S.vai('masseria', { testo: 'Torna alla Masseria per il secondo turno', r: 12 }); await S.ora(20, 'Il servizio comincia alle 20', { fino: 4 }); const e = await S.persona('Chef Enrico', 'masseria', { lato: .95 }); await S.incontra(e); await S.parla([['Chef Enrico', 'Hai le occhiaie fino alle scarpe. Sicur{o|a}?'], ['io', 'Prima lavoro, poi svengo.'], ['Chef Enrico', 'Regola unica: il piatto giusto al tavolo giusto. Il resto è chiacchiera.']]); await S.attivita('cena', { testo: 'Servi ai tavoli con Enrico', colpi: 3, nome: 'Tavoli', abilita: 'carisma' });
      },
      async S => {
        const n = speciale(S), e = await S.persona('Chef Enrico', 'masseria', { lato: .95 }), p = await S.persona(n, 'masseria', { lato: -1.8 }); await S.incontra(p, { testo: `Fuori c’è ${n} che ti aspetta` }); await S.parla([[n, 'Diciotto ore in piedi. Ti ho portato un panino, e non accetto discussioni.'], ['io', 'Non ho neanche la forza di discutere.'], [e.nome, 'Per oggi hai fatto per tre. Questi te li sei sudati.'], [n, 'Lo so perché lo fai. Però ricordati di vivere, ogni tanto.']]); S.relazione(n, 8); S.relazione('Chef Enrico', 8); S.G.vita?.effetti?.({ energia: -20, fame: 40 }); S.aiuto('Sei stanc{o|a}: la tua stanza è qui a due passi. Vai a dormire, così salvi anche la partita.', 7);
      }]
  },
  // ------------------------------------------------------------------ 16
  {
    titolo: 'La schedina', premio: 20, sotto: 'Il sistema infallibile di Mimmo', chiama: ['Mimmo', S => ['Oh, sono Mimmo! Ho trovato il sistema. Infallibile, te lo giuro.', 'Vieni al centro scommesse, ma non dirlo a nessuno: poi si abbassano le quote.']],
    tappe: [
      async S => {
        const m = await S.persona('Mimmo', 'scommesse', { lato: 1.7 }); await S.incontra(m, { testo: 'Raggiungi Mimmo al Centro Scommesse' }); await S.parla([['Mimmo', 'Allora: lunedì ho perso, martedì ho perso, ieri ho perso. Oggi per forza si vince. È matematica.'], ['io', 'Mimmo, non è proprio così che funziona.'], ['Mimmo', 'Provane una pure tu, piccola piccola. Così vedi.']]);
        await S.attivita('schedina', { testo: 'Gioca una schedina con Mimmo', colpi: 2, nome: 'Schedina', una: true });
      },
      async S => {
        const m = await S.persona('Mimmo', 'scommesse', { lato: 1.7 }); await S.incontra(m, { testo: 'Vedi com’è andata a Mimmo' }); await S.parla([['Mimmo', '…Persa. All’ultimo minuto. Un’altra e recupero tutto.'], ['io', 'Quanto hai perso, in tutto?'], ['Mimmo', 'I soldi della bolletta della luce. Non dirlo a mia moglie.']]);
        const i = await S.scegli('Che cosa fai?', ['Lo porto via di qui', { testo: 'Gli presto 10 €', spento: soldi(S) < 10 }]); if (i === 1 && S.paga(-10, 'prestito a Mimmo')) await S.parla([['Mimmo', 'Grazie, fratell{o|a}! Con questi…'], ['io', 'Con questi niente. Se li giochi, non te li do. Vieni con me.']]); else await S.parla([['Mimmo', 'Ma dai, solo un’altra!'], ['io', 'L’ultima è sempre «solo un’altra». Vieni con me: i soldi si fanno, non si indovinano.']]); S.relazione('Mimmo', 6, { numero: true });
      },
      async S => {
        const m = await S.persona('Mimmo', 'supermercato', { lato: 1.7 }), L = [[-3.4, 3.2], [-1.4, 4.6], [1.8, 4.8], [4.2, 3.4], [5.6, 5]].map(([u, w]) => davanti(S.G, 'supermercato', u, w)); await S.incontra(m, { testo: 'Raggiungi Mimmo al supermercato' }); await S.parla([['Mimmo', 'Qui cercano due braccia per scaricare. Io ne ho una e mezza: la schiena, sai.'], ['io', 'La mezza la metto io.']]); await S.raccogli(L, { cosa: 'scatola', testo: 'Scarica le casse con Mimmo', invito: 'Prendi la cassa' });
        await S.parla([['Mimmo', 'Un’ora di lavoro e ho in tasca più di una settimana di schedine.'], ['io', 'E nessuno te li toglie al novantesimo.']]); S.paga(8, 'scarico delle casse');
      },
      async S => { await S.persona('Mimmo', 'tabacchi', { lato: 1.7 }); const m = S.attori.get('Mimmo'); await S.incontra(m, { testo: 'Accompagna Mimmo a pagare la bolletta', invito: 'Vai con Mimmo', tempo: 480 }); await S.parla([['Mimmo', 'Pagata! La luce resta accesa e mia moglie non sa niente.'], ['io', 'Glielo dici tu, stasera. Fidati.'], ['Mimmo', '…Hai ragione. Però il derby lo guardiamo insieme, senza schedina.']]); S.relazione('Mimmo', 14); S.mem.mimmo = true; S.aiuto('Al Centro Scommesse si gioca solo per divertimento: alla lunga vince sempre il banco.', 7); }]
  },
  // ------------------------------------------------------------------ 17
  {
    titolo: 'Al ladro!', premio: 40, sotto: 'La borsa della signora Carmela', chiama: ['amico', S => ['Mi accompagni in banca? Devo versare un assegno e da solo mi annoio.', 'Ti aspetto lì davanti.']],
    tappe: [
      async S => {
        const a = await S.persona('amico', 'banca', { lato: -1.8 }), c = await chi(S, 'La signora Carmela', 'banca', 2.4); await S.incontra(a, { testo: `Raggiungi ${a.nome} davanti alla banca` }); await S.parla([['amico', 'Cinque minuti e andiamo a prenderci un caffè.'], ['La signora Carmela', 'La borsa! Aiuto! Mi ha preso la borsa, c’era tutta la pensione!', 'mani_in_alto'], ['amico', 'Laggiù, sta scappando! Corri tu, io resto con lei!', 'indica']]); void c;
        const q = davanti(S.G, 'banca', -9, 5), l = await chi(S, 'Il ladro', null, 0, { x: q.x, z: q.z }); await S.rincorri(l, ['chiesa', 'castello', 'mixo', 'locomotiva', 'comune'], { testo: 'Prendi il ladro!' }); await S.parla([['Il ladro', 'Va bene, va bene! Tieni la borsa. Non pensavo che uno corresse così per una sconosciuta.'], ['io', 'Qui non è sconosciuta. È Carmela.']]);
      },
      async S => {
        const c = await chi(S, 'La signora Carmela', 'banca', 2.4); await S.persona('amico', 'banca', { lato: -1.8 }); const giu = await S.inMano('sacchetto'); await S.incontra(c, { testo: 'Riporta la borsa alla signora Carmela', invito: 'Ridai la borsa' }); giu(); await S.parla([['La signora Carmela', 'Gesù, c’è tutto! Anche il santino.'], ['La signora Carmela', 'Tieni, prendi qualcosa.'], ['io', 'Signora, ci mancherebbe. Le bastava la pensione da perdere?'], ['amico', 'Dai, adesso andiamo a fare la denuncia. È qui vicino.']]); S.mem.scippo = true;
      },
      async S => {
        const m = await chi(S, 'Maresciallo', 'carabinieri', 1.6); await S.incontra(m, { testo: 'Vai a raccontare tutto ai Carabinieri', invito: 'Fai la denuncia' }); await S.parla([['Maresciallo', 'Nome, cognome, residenza.'], ['io', 'Residenza a Palagianello. Fresca di timbro.'], ['Maresciallo', 'L’abbiamo preso alla stazione. Ha confessato altri tre furti. La prossima volta però ci chiami, prima di correre.'], ['Maresciallo', 'E comunque: brav{o|a}.', 'stretta_mano']]);
        if (S.G.forze?.livello > 0) S.G.forze.azzera?.();
      }]
  },
  // ------------------------------------------------------------------ 18
  {
    titolo: 'Una mano al paese', premio: 35, sotto: 'Cinque rigori per un’altalena', chiama: ['Teresa', S => ['Ciao, sono Teresa. Al parco giochi si è rotta l’altalena e i bambini non ci vanno più.', 'Nessuno fa niente. Tu che ti dai da fare, passi a vedere?']],
    tappe: [
      async S => {
        const t = await S.persona('Teresa', 'parco', { lato: 1.8 }), b = await chi(S, 'Piccolo', 'parco', 3); await S.incontra(t, { testo: 'Raggiungi Teresa al parco giochi' }); await S.parla([['Teresa', 'La catena è arrugginita e il legno è marcio. Mio nipote è caduto ieri.'], ['Piccolo', 'Però non ho pianto. Quasi.'], ['io', 'In Comune quanto ci mettono?'], ['Teresa', 'Con le carte? Un anno. Con le mani, un pomeriggio.'], ['io', 'Allora con le mani. Mancano solo i soldi per i pezzi.'], ['Teresa', 'Per quelli ho un’idea: mister Rino ha chiamato mezzo paese al campo sportivo. Ogni rigore che segni, i negozi mettono dieci euro.', 'indica']]); void b;
        const m = await S.persona('Mister Rino', 'campo', { lato: 2, modello: 'uomo04' }); for (const [k, q] of ['Angelo', 'Antonio', 'Mariangela'].entries()) await S.persona(q, 'campo', { lato: -2 - k * 1.3 }); await S.incontra(m, { testo: 'Vai al campo sportivo: ti aspettano' }); await S.parla([['Mister Rino', S.mem.mister ? 'Rieccoti! Cinque tiri, cinquanta euro in palio. Niente pressione.' : 'Sei tu che tiri? Cinque rigori, cinquanta euro in palio. Niente pressione.'], ['Antonio', 'Io ho scommesso un caffè che ne segni almeno tre. Non farmi fare brutta figura!']]);
        const r = await S.attivita('rigori', { testo: 'Tira i cinque rigori per l’altalena', colpi: 3, nome: 'Rigori', abilita: 'forma', una: true }), g = r?.gol ?? 3; S.mem.rigori = g; await S.parla([['Mister Rino', g > 4 ? 'Cinque su cinque! Vi compriamo pure lo scivolo!' : g > 2 ? `${['Zero', 'Uno', 'Due', 'Tre', 'Quattro'][g]} gol. Per l’altalena bastano e avanzano!` : 'Col pallone siamo messi male. Ma il cuore c’è: il resto lo mettono i negozi.'], ['Mariangela', 'Ecco i soldi. Una cosa sola: la voglio colorata!']]);
      },
      async S => {
        const c = await chi(S, 'Il commesso', 'ferramenta'); await S.incontra(c, { testo: 'Compra i pezzi in ferramenta' }); await S.parla([['Il commesso', 'Catena zincata, tavola nuova, vernice e quaranta viti. Per il parco? Allora vernice e viti le regaliamo noi.']]); const V = ['Rossa', 'Gialla', 'Azzurra'], i = await S.scegli('Di che colore la facciamo?', V); S.mem.altalena = V[i] || V[0]; const v = await S.auto('ferra', 'ape', 'ferramenta', { tinta: '#7fa8a0' }); await S.sali(v, { testo: 'Sali sull’ape col carico' }); await S.vai('parco', { auto: v, testo: 'Porta i pezzi al parco', torna: 'Torna sull’ape' }); await S.scendi();
      },
      async S => {
        const t = await S.persona('Teresa', 'parco', { lato: 1.8 }); await S.incontra(t, { testo: 'Sistema l’altalena con Teresa', invito: 'Mettiti al lavoro' }); const giu = await S.inMano('chiave_inglese'); await S.attivita('_catena', { testo: 'Monta la catena nuova', colpi: 3, nome: 'Catena' }); giu(); const m = await S.inMano('martelletto'); await S.attivita('_tavola', { testo: 'Fissa la tavola', colpi: 3, nome: 'Tavola' }); m();
        const p = posto(S.G, 'parco'), L = [[-9, -1], [5, -7], [12, -2], [-3, 2.5]].map(([x, z]) => puntoLibero(S.G, p.x + x, p.z + z) || p); await S.raccogli(L, { cosa: 'bottiglia', testo: 'Già che ci sei, pulisci il parco', invito: 'Raccogli' });
      },
      async S => {
        const t = await S.persona('Teresa', 'parco', { lato: 1.8 }), L = [await chi(S, 'Piccolo', 'parco', 3), await chi(S, 'Bimba', 'parco', 4)]; for (const b of L) b.fai('esulta', { ciclo: true, fade: .3 }); await S.incontra(t, { testo: 'Chiama Teresa: è pronta', invito: 'Fai vedere l’altalena' }); await S.parla([['Piccolo', 'Vola! Vola altissimo!'], ['Bimba', `È ${(S.mem.altalena || 'Rossa').toLowerCase()}! Come la volevo io!`], ['Teresa', 'Guardali. Un pomeriggio, e il parco è di nuovo loro.']]); S.mem.parco = true; S.relazione('Teresa', 15, { numero: true }); S.G.vita?.effetti?.({ divertimento: 20, socialita: 25 });
      }]
  },
  // ------------------------------------------------------------------ 19
  {
    titolo: 'Il furbo di passaggio', premio: 45, sotto: 'Chi ha fatto firmare zia Nunzia?', chiama: ['Zia Nunzia', S => ['Pronto? Sono zia Nunzia. È venuto un signore elegante, ha detto che era del gas…', 'Mi ha fatto firmare una carta e si è preso centoventi euro. Puoi venire?']],
    tappe: [
      async S => {
        const z = await chi(S, 'Zia Nunzia', 'casa_nunzia'); await S.incontra(z, { testo: 'Vai a casa di zia Nunzia' }); await S.parla([['Zia Nunzia', 'Aveva il tesserino. E una macchina scura. Ha detto: signora, è l’ultimo giorno.'], ['io', 'Il gas non manda nessuno a prendere contanti in casa. È una truffa.'], ['Zia Nunzia', 'Che vergogna. Alla mia età.'], ['io', 'La vergogna è la sua. Da che parte è andato?'], ['Zia Nunzia', 'Ha detto che finiva il giro verso Paresteta. Un’altra vecchietta, sicuro.', 'indica']]); S.relazione('Zia Nunzia', 6, { numero: true });
      },
      async S => {
        const v = await S.auto('truffa', 'berlina', 'paresteta', { tinta: '#1d1f24' }), mio = await S.auto('prestitoZ', 'compatta', 'paresteta', { salta: 2, tinta: '#8d9aa5' }), g = await chi(S, 'Il finto tecnico', null, 0, { x: v.pos.x + 2, z: v.pos.z }); g.sali(v, 'guida', true); await S.sali(mio, { testo: 'Da Paresteta c’è la berlina scura: prendi l’auto lì vicino' }); await S.pedina(v, g, ['comune', 'stazione', 'arteoro'], { testo: 'Segui il finto tecnico senza farti notare' }); await S.scendi();
        if (g.auto) await new Promise(ok => { g.scendi(ok); if (S.prova) { g.scendiSubito(); ok(); } }); S.mem.covo = { x: Math.round(g.pos.x), z: Math.round(g.pos.z) };
      },
      async S => {
        const q = S.mem.covo || posto(S.G, 'arteoro'), a = puntoLibero(S.G, q.x + 1.2, q.z) || q, b = puntoLibero(S.G, q.x - 1.4, q.z + .8) || q, g = await chi(S, 'Il finto tecnico', null, 0, { ...a, salute: 70, forza: .8 }), c = await chi(S, 'Il suo compare', null, 0, { ...b, salute: 85, forza: .9 }); if (g.auto) g.scendiSubito(); /* saltato l'inseguimento sono rimasti dov'erano: si portano al loro posto */ for (const [u, w] of [[g, a], [c, b]]) if (Math.hypot(u.pos.x - w.x, u.pos.z - w.z) > 4) u.metti(w.x, w.z, 0); const f = Math.atan2(S.P.pos.x - a.x, S.P.pos.z - a.z), punto = puntoLibero(S.G, a.x + Math.sin(f) * 11, a.z + Math.cos(f) * 11) || a;
        await S.fotografa('arteoro', { nome: 'i due che si dividono i soldi', soggetto: g.pos, punto }); await S.parla([['Il suo compare', 'Oh! Quell{o|a} ci ha fatto una foto!'], ['Il finto tecnico', 'Dammi il telefono. Subito.'], ['io', 'Vieni a prenderlo. E intanto ridammi i centoventi euro di zia Nunzia.']]); await S.picchia([g, c], { testo: 'Difenditi dai due truffatori' });
      },
      async S => {
        const m = await chi(S, 'Maresciallo', 'carabinieri', 1.6); await S.incontra(m, { testo: 'Porta le foto ai Carabinieri', invito: 'Consegna le foto' }); await S.parla([['Maresciallo', 'Questi li cercavamo da Taranto a Bari. Con le foto e la targa stavolta non se la cavano.'], ['Maresciallo', 'I soldi della signora li avevano ancora in tasca. Glieli porta lei?']]); const z = await chi(S, 'Zia Nunzia', 'casa_nunzia'); await S.incontra(z, { testo: 'Riporta i soldi a zia Nunzia', invito: 'Ridai i soldi' });
        await S.parla([['Zia Nunzia', 'Centoventi, tutti! Tu sei un angelo con le scarpe sporche.'], ['io', 'La prossima volta non apra a nessuno: mi chiami prima.'], ['Zia Nunzia', 'Ti chiamo, ti chiamo. Intanto prendi le orecchiette: un chilo, non si discute.', 'abbraccia']]); S.mem.truffa = true; S.relazione('Zia Nunzia', 18); S.G.vita?.effetti?.({ fame: 40 });
      }]
  },
  // ------------------------------------------------------------------ 20
  {
    titolo: 'A pranzo dai suoceri', premio: 25, sotto: 'La prova più difficile', chiama: [DA_LEI, S => ['Domenica i miei ti vogliono conoscere. A pranzo. All’una in punto.', 'Mio padre fa tante domande. Porta i pasticcini e… sii te stess{o|a}. Quasi.']],
    tappe: [
      async S => { const a = await S.persona('Angelo', 'sublime', { lato: 1.5 }); await S.incontra(a, { testo: 'Compra i pasticcini da Sublime' }); await S.parla([['Angelo', 'Dai suoceri? Allora niente panna: il papà è uno da mandorla. Si vede dai baffi.']]); const i = await S.scegli('Che cosa porti?', [{ testo: 'Pasticcini alla mandorla (8 €)', spento: soldi(S) < 8 }, { testo: 'Una torta enorme (14 €)', spento: soldi(S) < 14 }, 'Due biscotti offerti da Angelo']); S.mem.suoceri = [2, 1, 0][i] ?? 0; if (i < 2 && i >= 0) S.paga(i ? -14 : -8, 'dolci per i suoceri'); },
      async S => {
        await S.vai('casa_suoceri', { testo: 'Vai a casa dei suoi' }); await S.ora(13, 'Il pranzo è alle 13', { fino: 15 }); const n = speciale(S), p = await S.persona(n, 'casa_suoceri', { lato: -1.8 }), giu = await S.inMano('scatola'); await S.incontra(p, { testo: `Suona a casa di ${n}`, invito: 'Suona' }); giu(); const pa = await chi(S, 'Il papà', 'casa_suoceri', 1.6), ma = await chi(S, 'La mamma', 'casa_suoceri', 3); void pa; void ma; let v = S.mem.suoceri || 0;
        await S.parla([['La mamma', 'Eccol{o|a}! Ma quanto sei magr{o|a}. Entra, che si raffredda la pasta.'], ['Il papà', S.mem.suoceri > 1 ? 'Mandorla. Mmh. Si comincia bene.' : 'Mmh. Siediti, che ti devo fare tre domande.']]);
        const D = [['Le orecchiette, con che cosa si mangiano?', ['Con le cime di rapa', 'Con la panna'], 0, ['Questo lo so. Mangia, mangia.', 'Con la panna? Moglie mia, reggimi.']], ['E tu, di preciso, che lavoro fai?', ['Un po’ di tutto, ma con un contratto', 'Aspetto l’occasione giusta'], 0, ['Un po’ di tutto è il mestiere più serio che c’è.', 'L’occasione si aspetta in piedi, non seduti.']], ['Con mi' + (lei(n) ? 'a figlia' : 'o figlio') + ' fai sul serio?', ['Sì. Come non ho mai fatto niente', 'Vediamo come va'], 0, ['…Passami il vino. Bianco, quello buono.', 'Vediamo, dice. Vediamo.']]];
        for (const [d, voci, ok, r] of D) { const i = await S.scegli(`Il papà: ${d}`, voci); if (i === ok) v++; await S.parla([['Il papà', r[i === ok ? 0 : 1]]]); } S.mem.suoceri = v; S.relazione(n, 4 + v * 3);
      },
      async S => {
        const n = speciale(S), pa = await chi(S, 'Il papà', 'casa_suoceri', 1.6), v = await S.auto('papa', 'media', 'casa_suoceri', { tinta: '#5b6b52' }); await S.incontra(pa, { testo: 'Dopo pranzo il papà ti vuole parlare' }); await S.parla([['Il papà', 'Devo prendere l’olio in campagna. Guidi tu, così vedo come porti la macchina. E come porti la gente.']]); await S.sali(v, { con: ['Il papà'], testo: 'Sali sull’auto del papà' }); const t = S.fragile(v, 'Pazienza del papà', 'Il papà è sceso e torna a piedi'); S.aiuto('Guida morbido: botte, curve veloci e frenate secche gli fanno perdere la pazienza.', 7);
        await S.vai('campagna', { auto: v, testo: 'Porta il papà in campagna, con calma', torna: 'Torna sull’auto', parole: [['Il papà', 'Io mia moglie l’ho conosciuta alla festa del paese. Pioveva. Ballammo lo stesso.'], ['io', 'E poi?'], ['Il papà', 'E poi quarant’anni. Frena, che c’è la curva.']] }); S.mem.guida = t.resta(); t();
        await S.strada([['Il papà', 'Ecco l’olio. Venti litri. Uno è per te, se non lo dici in giro.']], 4); await S.stacco('casa_suoceri', 'Venti litri d’olio e tre racconti di guerra dopo…', { ore: 1 }); await chi(S, 'Il papà', 'casa_suoceri', 1.6, { subito: true }); const p = await S.persona(n, 'casa_suoceri', { lato: -1.8 }); await S.parla([['Il papà', S.mem.guida > .7 ? 'Guida bene. Parla poco. Mangia assai. Per me può andare.' : 'Guida come se rubasse la macchina. Però ha mangiato tutto. Vediamo.'], [p.nome, 'Da lui è una dichiarazione d’amore. Ce l’hai fatta!']]); S.relazione(n, 10); S.G.vita?.effetti?.({ fame: 60, socialita: 20 });
      }]
  },
  // ------------------------------------------------------------------ 21
  {
    titolo: 'Una notte difficile', premio: 40, sotto: 'Correre per qualcun altro', chiama: ['Chef Enrico', S => ['Sono Enrico. Corri alla Masseria: zio Cataldo si è sentito male al ristorante!', 'L’ambulanza è fuori paese. Bisogna portarlo noi alla Casa della Salute.']],
    tappe: [
      async S => {
        const v = await S.auto('notte', 'media', 'masseria', { ...CORTILE, tinta: '#33506b' }), e = await S.persona('Chef Enrico', 'masseria', { lato: .95 }); await chi(S, 'Zio Cataldo', 'masseria', -1.7); await S.incontra(e, { testo: 'Corri da Enrico, alla Masseria' }); await S.parla([['Chef Enrico', 'Gli fa male il petto, ed è bianco come un lenzuolo. Prendi la mia macchina: va più forte della tua.'], ['Zio Cataldo', 'Non è niente… ho mangiato troppi panzerotti.'], ['io', 'Lo decide il medico. Su, si appoggi a me.']]);
        await S.sali(v, { con: ['Zio Cataldo'], testo: 'Sali in macchina con zio Cataldo' }); await S.vai('salute', { auto: v, testo: 'Portalo alla Casa della Salute, presto!', tempo: 360, r: 8, torna: 'Torna in macchina', parole: [['Zio Cataldo', 'Se non ce la faccio, la Vespa la lascio a te.'], ['io', 'La Vespa se la tiene, che poi domenica la vuole guidare.'], ['Zio Cataldo', 'Parla, parla… che quando parli non ho paura.']] }); await S.scendi();
      },
      async S => {
        const d = await chi(S, 'La dottoressa', 'salute'); await S.incontra(d, { testo: 'Parla con la dottoressa' }); await S.parla([['La dottoressa', 'Siete arrivati in tempo. Dieci minuti dopo era un’altra storia.'], ['La dottoressa', 'Mi serve questo farmaco: ce l’ha la farmacia di turno, ho già chiamato. Fa presto?', 'indica']]);
        await S.vai('farmacia', { testo: 'Prendi il farmaco alla farmacia di turno', tempo: 420 }); await gesto(S, 'indica', 1.2); const giu = await S.inMano('sacchetto'); await S.incontra(d, { testo: 'Porta il farmaco alla dottoressa', invito: 'Consegna il farmaco', tempo: 420 }); giu(); await S.parla([['La dottoressa', 'Perfetto. Adesso si aspetta.']]);
      },
      async S => {
        await S.vai('salute', { testo: 'Resta ad aspettare notizie' }); await S.ora(6, 'Fino all’alba non si sa niente', { fino: 12 }); const n = speciale(S), d = await chi(S, 'La dottoressa', 'salute'), e = await S.persona('Chef Enrico', 'salute', { lato: 3.2 }), p = await S.persona(n, 'salute', { lato: -2 }); await S.incontra(d, { testo: 'La dottoressa ha notizie' });
        await S.parla([['La dottoressa', 'È fuori pericolo. Ha già chiesto se c’è il caffè.'], [e.nome, 'Grazie. Io in quella macchina non ce l’avrei fatta, mi tremavano le mani.', 'abbraccia'], [p.nome, 'Sono venut' + oa(n) + ' appena ho saputo. Sei stat{o|a} qui tutta la notte?'], ['io', 'Stanotte ho capito una cosa: le cose importanti non si rimandano.'], [n, 'Tipo quali?'], ['io', '…Te lo dico presto.']]); S.relazione('Chef Enrico', 14); S.relazione('Zio Cataldo', 14, { numero: true }); S.relazione(n, 8); S.mem.notte = true;
      }]
  },
  // ------------------------------------------------------------------ 22
  {
    titolo: 'La domanda', premio: 30, sotto: 'Un anello, un castello, quattro parole', chiama: ['Stefano', S => ['Ciao, sono Stefano. È la terza volta che ti vedo fermarti davanti alla vetrina degli anelli.', 'Entra, che ne parliamo. La faccia è quella giusta.']],
    tappe: [
      async S => {
        const n = speciale(S), st = await S.persona('Stefano', 'arteoro', { lato: 1.5 }); await S.incontra(st, { testo: 'Vai da Stefano, ad Arte Oro' }); await S.parla([['Stefano', `Allora è ${n}. Lo sapevo dal ciondolo.`], ['io', 'Voglio farlo con le mie mani. Come quello dei due sposi.'], ['Stefano', 'Allora oro, pazienza e niente caffè prima. L’oro te lo metto a prezzo di costo.']]); const c = Math.min(40, tutti(S)); if (c > 0) S.paga(-c, 'oro per l’anello', { grosso: true });
        await S.attivita('cesello', { testo: `Fai l’anello per ${n}`, colpi: 4, nome: 'Anello', abilita: 'carisma', dati: { anello: true } }); await S.parla([['Stefano', 'In trent’anni ne ho visti tanti. Questo è fatto con la paura addosso: sono i migliori.']]); S.relazione('Stefano', 10); S.mem.anello = true;
      },
      async S => {
        const a = await S.persona('amico', 'castello', { lato: 1.8 }); await S.persona('Antonio', 'castello', { lato: 3.4 }); await S.incontra(a, { testo: `Prepara tutto al castello con ${a.nome} e Antonio` }); await S.parla([['amico', 'Io ho portato le luci, Antonio la musica. Tu porti il coraggio.'], ['Antonio', 'E se dice di no, il primo giro lo offro io.'], ['io', 'Grazie, Antonio. Molto incoraggiante.']]); const L = [[-3.2, 4], [-1.1, 5.4], [1.4, 5.4], [3.4, 4]].map(([u, w]) => davanti(S.G, 'castello', u, w)); let k = 0; const luci = [], T = S.G; for (const q of L) { await S.vai('castello', { punto: { ...q, nome: 'Castello' }, r: 1.6, testo: `Accendi le candele (${k}/4)` }); await gesto(S, 'raccoglie', 1.1); k++; const c = await S.oggetto('candela'); c.position.set(q.x, T.T.altezza(q.x, q.z), q.z); T.scena.add(c); luci.push(S.tieni(() => c.removeFromParent())); T.suono?.suona?.('ok'); } await S.parla([['amico', 'Perfetto. Noi ci nascondiamo. Tu respira.']]);
      },
      async S => {
        const n = speciale(S); for (const [u, w] of [[-3.2, 4], [-1.1, 5.4], [1.4, 5.4], [3.4, 4]]) { const q = davanti(S.G, 'castello', u, w), c = await S.oggetto('candela'); c.position.set(q.x, S.G.T.altezza(q.x, q.z), q.z); S.G.scena.add(c); S.tieni(() => c.removeFromParent()); } await S.vai('castello', { testo: `Aspetta ${n} al castello` }); await S.ora(20, `${n} arriva alle 20`, { fino: 3 }); const p = await S.persona(n, 'castello', { lato: -1.6 }), giu = await S.inMano('anello'); await S.incontra(p, { testo: `Parla con ${n}`, invito: 'Fai la domanda' });
        await S.parla([[n, 'Le candele? E tutto questo? Che succede?']]); const i = await S.scegli('Come glielo dici?', ['Dal cuore', 'Scherzando', 'Le parole non escono']); await S.parla([['io', ['Sono arrivat{o|a} qui senza conoscere nessuno. Adesso non so immaginare un giorno senza di te. Vuoi sposarmi?', 'Ho la residenza, un contratto e i pasticcini di Angelo. Mi manchi solo tu. Mi sposi?', 'Io… cioè… ecco. È per te. L’ho fatto io.'][i] || 'Vuoi sposarmi?'], [n, i === 2 ? 'Non serve che parli. Sì. Mille volte sì.' : 'Sì! Certo che sì!', 'abbraccia']]); giu();
        const L = [await S.persona('amico', 'castello', { lato: 2.6 }), await S.persona('Antonio', 'castello', { lato: 4 })]; for (const a of L) a.fai('applaude', { ciclo: true, fade: .3 }); await S.parla([['Antonio', 'Ha detto sì! E io che avevo già messo da parte una bottiglia per consolarti.'], ['amico', 'Auguri, ragazzi. Domani lo sa tutta la Masseria: Enrico vorrà cucinare per cento.']]); S.mem.fidanzati = true; S.relazione(n, 30); S.G.vita?.effetti?.({ divertimento: 60, socialita: 60 }); nota(S, `Tu e ${n}: fidanzati`, 'Un passo grande. Il prossimo, con calma.', 'cuore');
      }]
  },
  // ------------------------------------------------------------------ 23
  {
    titolo: 'La festa di fidanzamento', premio: 45, sotto: 'Due famiglie, una tavola e nessun prezzemolo', chiama: ['Chef Enrico', S => ['Fidanzati! E io lo devo sapere da Antonio?', 'Stasera si festeggia qui da me. Alla spesa ci pensi tu: vai al supermercato, che ti detto la lista.']],
    tappe: [
      async S => {
        const v = await S.auto('spesa', 'furgone', 'supermercato', VAN), c = await chi(S, 'La commessa', 'supermercato'); await S.incontra(c, { testo: 'Vai a fare la spesa per la festa' }); await S.chiama('Chef Enrico', ['Ci sei? Ascolta bene, che ho le mani nella farina e non ripeto.', 'Pomodori: pelati, non passata. Caciocavallo: stagionato. Venti chili di pane di Laterza.', 'E il prezzemolo NO: la mamma è allergica. Se lo vede, la festa finisce prima di cominciare!']); let v0 = 0;
        const D = [['Il pomodoro come lo vuole?', ['Passata', 'Pelati', 'Ciliegini'], 1], ['Caciocavallo fresco o stagionato?', ['Stagionato', 'Fresco', 'Quello che costa meno'], 0], ['E il pane?', ['Dieci chili di Matera', 'Venti chili di Altamura', 'Venti chili di Laterza'], 2], ['Ci metto un bel mazzo di prezzemolo? Lo regalo io!', ['Sì, grazie!', 'No, per carità!'], 1]]; for (const [d, voci, ok] of D) { const i = await S.scegli(`La commessa: «${d}»`, voci); if (i === ok) v0++; if (voci.length === 2) S.mem.prezzemolo = i !== ok; S.G.suono?.suona?.('raccogli'); } S.mem.spesa = v0; S.paga(-Math.min(25, soldi(S)), 'spesa per la festa'); await S.parla([['La commessa', 'Con tutta questa roba aprite un ristorante?'], ['io', 'Peggio: si conoscono le famiglie.']]);
        await S.sali(v, { testo: 'Sali sul furgone della spesa' }); const t = S.fragile(v, 'Spesa'); await S.vai('masseria', { auto: v, testo: 'Porta la spesa a Enrico, intera', torna: 'Torna sul furgone' }); t(); await S.scendi();
      },
      async S => {
        const e = await S.persona('Chef Enrico', 'masseria', { lato: .95 }), p = S.mem.prezzemolo, k = S.mem.spesa ?? 4; await S.incontra(e, { testo: 'Consegna la spesa a Enrico' }); await S.parla([p ? ['Chef Enrico', 'E QUESTO? Prezzemolo?! Vuoi restare signorin{o|a} a vita? Dallo alle galline, presto!', 'mani_in_alto'] : ['Chef Enrico', k > 3 ? 'Pelati, stagionato, Laterza. Ma allora mi ascolti, quando parlo!' : 'Non è proprio quello che avevo detto… ma almeno il prezzemolo non c’è.'], ['Chef Enrico', 'Adesso la cosa difficile: i posti a tavola. Sbagli una sedia, e se ne parla per vent’anni.']]); let g = 0;
        const D = [['Il papà parla solo di motori e trattori. Accanto chi gli metto?', ['Mariangela', 'Gianmarco', 'Una sedia vuota'], 1, 'Perfetto: quei due parlano di pistoni fino al dolce.', 'Mmh. Dopo l’antipasto dorme.'], ['La mamma vuole sapere tutto di te. Vicino chi le metto?', ['Stefano, che è un signore', 'Nico, che racconta tutto', 'Antonio, che racconta pure quello che non è successo'], 0, 'Bravissim{o|a}. Stefano sa stare zitto con eleganza.', 'Coraggios{o|a}! Domani lo sa tutta la provincia.'], ['Antonio, dopo due bicchieri, canta. Dove lo metto?', ['Al centro della tavola', 'Accanto al papà', 'Vicino alla cucina, da me'], 2, 'Così al terzo bicchiere lo metto a lavare i piatti.', 'E allora stasera c’è pure il concerto.']]; for (const [d, voci, ok, si, no] of D) { const i = await S.scegli(`Chef Enrico: «${d}»`, voci); if (i === ok) g++; await S.parla([['Chef Enrico', i === ok ? si : no]]); } S.mem.tavola = g;
        await S.parla([['Chef Enrico', 'Grembiule. Mani pulite. Stasera comando io, anche se la festa è tua.']]); await S.attivita('cucina', { testo: 'Cucina con Enrico', colpi: 3, nome: 'Piatti', abilita: 'cucina' }); S.relazione('Chef Enrico', 6);
      },
      async S => {
        await S.vai('masseria', { testo: 'Vai alla festa', r: 20 }); await S.ora(20, 'Gli invitati arrivano alle 20', { fino: 4 }); const n = speciale(S), L = await cerchio(S, 'masseria', [n, 'amico', 'Antonio', 'Mariangela', 'Stefano', 'Gianmarco'], ['balla_1', 'applaude', 'balla_2'], 7, 3.4), M = posto(S.G, 'masseria'), qua = (av, lato) => { const r = M.porta?.r ?? M.r, x = M.x + Math.sin(r) * av + Math.cos(r) * lato, z = M.z + Math.cos(r) * av - Math.sin(r) * lato; return { ...(puntoLibero(S.G, x, z) || { x, z }), r: r + Math.PI }; } /* in mezzo al cortile, non nell'angolo dietro la lavagna */, pa = await chi(S, 'Il papà', null, 0, qua(4.6, .8)), ma = await chi(S, 'La mamma', null, 0, qua(4.8, -.8)); void L; void ma; const m = S.G.suono?.ciclo?.('festa', { p: { x: M.x, y: S.P.pos.y, z: M.z }, vol: .6 }); if (m?.ferma) S.tieni(() => m.ferma());
        await S.incontra(pa, { testo: 'Il papà vuole fare un brindisi', invito: 'Brinda' }); const giu = await S.inMano('bicchiere_spritz'); await S.parla([['Il papà', 'Io non parlo mai. Quindi ascoltate. A quest{o|a} ragazz{o|a} ho fatto tre domande, e mi ha risposto con i fatti.'], ['La mamma', 'Piange! Fotografatelo, che non succede più!'], (S.mem.tavola ?? 3) > 1 ? ['Il papà', 'E poi questo Gianmarco è un genio. Mi aggiusta il trattore.'] : ['La mamma', 'E quell’Antonio… mi ha raccontato certe cose, di te!'], [n, 'Bella serata. La stanza alla Masseria però è piccola, per due…'], ['io', 'Lo so. Un passo alla volta.']]); giu(); await gesto(S, 'balla_1', 5); S.G.vita?.effetti?.({ divertimento: 80, socialita: 80, fame: 60 });
      }]
  },
  // ------------------------------------------------------------------ 24
  {
    titolo: 'Un passo alla volta', premio: 30, sotto: 'Il barattolo dei risparmi', chiama: [DA_LEI, S => ['Ho fatto una cosa: ho comprato un barattolo. Grande.', 'Vieni alla locomotiva, che ti spiego a che serve.']],
    tappe: [
      async S => {
        const n = speciale(S), p = await S.persona(n, 'arrivo', { lato: 1.6 }); await S.incontra(p, { testo: `Raggiungi ${n} in piazza` }); const m = S.mem.meta24 = Math.max(S.mem.meta24 || 0, Math.min(250, Math.max(90, Math.round(tutti(S) / 10) * 10 + 90)));
        await S.parla([[n, 'Qui dentro mettiamo quello che avanza. Io ho già messo la mia parte.'], ['io', 'E a che cosa serve?'], [n, 'A non dover dire «magari un giorno». Quando siamo a posto, ci pensiamo sul serio: un posto nostro.'], [n, `Tu quanto riesci a tenere da parte? Io dico ${m} euro. Senza correre: lavora, e non spenderli tutti in macchine!`]]);
      },
      async S => {
        const m = S.mem.meta24 || 150, n = speciale(S); if (tutti(S) < m) S.aiuto('Guadagna come vuoi: lavoretti nei negozi con la freccia davanti alla porta, favori alla gente, consegne. Quelli che metti in banca contano, e se vai K.O. non li perdi.', 9); let ultimo = -1; await S.finche(() => { const s = Math.floor(tutti(S)); if (s !== ultimo) { ultimo = s; S.obiettivo(s >= m ? 'Hai messo da parte abbastanza!' : `Metti da parte ${m} € (ne hai ${s})`); } return s >= m; }, { risolvi: () => S.G.paga(m, 'risparmi') });
        S.messaggio(n, 'Ho visto il barattolo pieno! Ci vediamo alla locomotiva?'); await S.pausa(1);
      },
      async S => {
        const n = speciale(S), p = await S.persona(n, 'arrivo', { lato: 1.6 }); await S.incontra(p, { testo: `Torna da ${n} con il barattolo pieno`, invito: 'Fai vedere il barattolo' }); await S.parla([['io', 'Guarda qui. Non ci credevo neanch’io.'], [n, 'Sono tutti nostri? Allora domani guardiamo gli annunci. Solo guardare, eh.'], ['io', 'Solo guardare.'], [n, 'Se ne parla con calma. Ma intanto… io una casa con la porta verde me la immagino.']]); S.relazione(n, 10); S.mem.risparmi = true;
      }]
  },
  // ------------------------------------------------------------------ 25: da qui la gente comincia a conoscere chi gioca
  {
    titolo: 'Cercasi casa', premio: 35, sotto: 'Tre porte, una sola giusta', chiama: ['amico', S => ['Oh, stamattina al bar mi hanno chiesto di te. «Chi, quell{o|a} dell’altalena?»', 'Comincia a girare la voce! Comunque: in agenzia hanno tre case. Vi aspettano.']],
    tappe: [
      async S => {
        const n = speciale(S), p = await S.persona(n, 'agenzia', { lato: -1.8 }), a = await chi(S, 'L’agente immobiliare', 'agenzia'); await S.incontra(a, { testo: 'Vai all’agenzia immobiliare' }); await S.parla([['L’agente immobiliare', 'Aspetti… lei è quell{o|a} che ha rincorso il ladro della signora Carmela?'], ['io', 'Ero io, sì. Ma come fa a saperlo?'], ['L’agente immobiliare', 'Qui le voci corrono più delle macchine. È un bene: i proprietari vendono volentieri a chi conoscono.'], [p.nome, 'Allora ci fa vedere le case?'], ['L’agente immobiliare', 'Tre. Vi avviso: la prima costa poco, e si capisce perché.']]);
        nota(S, 'La popolarità', 'La gente comincia a parlare di te. La trovi nel telefono, in «Il mio stato»: sale quando ti dai da fare, scende se ti arrestano.', 'stella');
      },
      async S => {
        const n = speciale(S), vedi = async (l, t, righe) => { await S.persona(n, l, { lato: -1.8 }); const a = await chi(S, 'L’agente immobiliare', l); await S.incontra(a, { testo: t, invito: 'Guarda la casa' }); await S.parla(righe); };
        await vedi('casa_a', 'Vai a vedere la prima casa', [['L’agente immobiliare', 'Bilocale caratteristico.'], ['io', 'Caratteristico vuol dire che piove dentro?'], ['L’agente immobiliare', 'Solo quando piove fuori.'], [n, 'La prossima, grazie.']]);
        await vedi('casa_b', 'Vai a vedere la seconda casa', [['L’agente immobiliare', 'Tre camere, terrazzo, doppi servizi, cucina nuova.'], [n, 'È bellissima!'], ['L’agente immobiliare', 'Duemila e cinquecento. Al netto delle sorprese.'], ['io', 'Era bellissima.']]);
        await vedi('casa_paese', 'Vai a vedere la terza casa, in Via Matteotti', [['L’agente immobiliare', 'Piccola, asciutta, a due passi da tutto. Cinque passi dalla piazza, se uno ha le gambe lunghe.'], [n, 'Guarda… la porta la possiamo dipingere di verde.', 'indica'], ['io', 'Quanto?'], ['L’agente immobiliare', `${CASA.prezzo} euro. Però il proprietario vuole guardarvi in faccia, prima.`]]);
      },
      async S => {
        const n = speciale(S), g = await chi(S, 'Il proprietario', 'castello', 1.7); await S.incontra(g, { testo: 'Convinci il proprietario: è seduto al castello' }); await S.parla([['Il proprietario', 'In quella casa ci sono nati i miei figli. Non la do al primo che passa.'], ['io', 'Non passo. Resto.'], ['Il proprietario', S.mem.parco ? 'Aspetta: ma tu sei quell{o|a} che ha sistemato l’altalena? Mia nipote non parla d’altro.' : 'Ho chiesto in giro. Dicono che sei una persona seria.']]);
        const i = await S.scegli('Che cosa gli dici?', ['Che la terrete come l’ha tenuta lui', 'Che gli offrite un prezzo più basso', 'Che potrà venire a trovarvi quando vuole']); await S.parla([['Il proprietario', ['È quello che volevo sentire. Avete la mia parola.', 'Il prezzo è quello. Però il coraggio mi piace: avete la mia parola.', 'Allora la domenica vengo per il caffè. Avete la mia parola.'][i] || 'Avete la mia parola.', 'stretta_mano'], ['Il proprietario', 'I soldi però li voglio dalla banca, non dal barattolo.']]); S.mem.casa_scelta = true; S.relazione(n, 8);
      }]
  },
  // ------------------------------------------------------------------ 26
  {
    titolo: 'Il mutuo', premio: 30, sotto: 'Tre firme, e una si gioca a biliardo', chiama: [DA_LEI, S => ['Ho preso l’appuntamento in banca. Porta il contratto, la busta paga e la faccia seria.', 'La faccia seria è quella senza ridere. Provaci.']],
    tappe: [
      async S => {
        const n = speciale(S), p = await S.persona(n, 'banca', { lato: -1.8 }), d = await chi(S, 'La direttrice', 'banca'); await S.incontra(d, { testo: 'Vai in banca per il mutuo' }); await S.parla([['La direttrice', `La casa costa ${CASA.prezzo} euro. Voi mettete l’anticipo, il resto lo mettiamo noi, e ce lo ridate un po’ al giorno.`], ['io', 'Quanto al giorno?'], ['La direttrice', `${CASA.rata} euro. Il contratto c’è, ma è giovane. Mi servono tre persone del paese che garantiscano per lei.`], [p.nome, 'Tre? Ne troviamo trenta.'], ['La direttrice', 'Ne bastano tre. Però serie.']]);
      },
      async S => {
        const an = await S.persona('Antonio', 'mixo', { lato: 1.6 }); await S.incontra(an, { testo: 'Prima firma: chiedi ad Antonio, al Mixò', invito: 'Chiedi una firma' }); await S.parla([['io', 'Antonio, mi serve una firma. È per la casa.'], ['Antonio', 'Per la casa? Allora te la giochi. Una partita a biliardo.'], ['io', 'E se perdo?'], ['Antonio', 'Firmo lo stesso. Però lo racconto a tutti.', 'ride']]); const r = await S.attivita('biliardo', { testo: 'Gioca la firma a biliardo con Antonio', colpi: 3, nome: 'Biliardo', una: true });
        await S.parla([['Antonio', r?.riuscita !== false ? 'Mi hai fatto nero. Dammi la penna, prima che cambio idea.' : 'Ho vinto io! Dammi la penna, che firmo con ancora più gusto.']]); const st = await S.persona('Stefano', 'arteoro', { lato: 1.6 }); await S.incontra(st, { testo: 'Seconda firma: chiedi a Stefano, ad Arte Oro', invito: 'Chiedi una firma' }); await S.parla([['io', 'Stefano, garantisci per me?'], ['Stefano', 'Chi fa un anello con quella pazienza, una rata la paga.', 'stretta_mano']]);
      },
      async S => {
        const g = await S.persona('Gianmarco', 'diram', { lato: 1.6 }); await S.incontra(g, { testo: 'Terza firma: chiedi a Gianmarco, da DIRAM', invito: 'Chiedi una firma' }); await S.parla([['io', 'Una firma, Gianmarco?'], ['Gianmarco', 'Prima rispondi. Ti ho dato un consiglio gratis, il giorno della pompa dell’acqua. Te lo ricordi?']]); const i = await S.scegli('Che cosa ti aveva detto Gianmarco?', ['«Compra una macchina nuova»', '«Ogni volta che guadagni, metti via qualcosa»', '«L’olio si guarda quando capita»']); await S.parla([['Gianmarco', i === 1 ? 'Esatto. Chi si ricorda questo, il mutuo lo paga. Dammi la penna.' : 'No! «Metti via qualcosa ogni volta che guadagni». Scrivitelo sul frigo. …Dai, dammi la penna.'], ['Gianmarco', 'Però il garage lo voglio vedere io, prima di voi due.']]);
      },
      async S => {
        const n = speciale(S), p = await S.persona(n, 'banca', { lato: -1.8 }), d = await chi(S, 'La direttrice', 'banca'), giu = await S.inMano('foglio'); await S.incontra(d, { testo: 'Porta le tre firme in banca', invito: 'Consegna le firme' }); giu(); const gia = S.mem.anticipo !== undefined, mio = gia ? 0 : Math.min(CASA.anticipo, Math.floor(tutti(S))); if (!gia) { if (mio > 0) S.paga(-mio, 'anticipo per la casa', { grosso: true }); S.mem.anticipo = CASA.anticipo; }
        await S.parla([['La direttrice', 'Antonio, Stefano, Gianmarco. Con queste firme in paese si compra pure il castello.'], [p.nome, mio < CASA.anticipo && !gia ? 'Per l’anticipo ho messo anche i miei. È casa nostra, no?' : 'L’anticipo c’è tutto. Barattolo compreso.'], ['La direttrice', 'Mutuo approvato. La rata parte dal giorno delle chiavi. Quando avete qualcosa in più, passate e ne versate un pezzo: finisce prima.'], ['io', 'Non ho mai avuto tanta paura di una firma.'], [n, 'Io invece mai tanta fretta.', 'abbraccia']]); S.mem.mutuo_ok = true;
      }]
  },
  // ------------------------------------------------------------------ 27
  {
    titolo: 'Le chiavi di casa', premio: 35, sotto: 'Il notaio non aspetta', chiama: ['amico', S => ['Allarme! Il notaio ha anticipato: firma fra poco, all’agenzia.', 'E il proprietario è rimasto a piedi alla stazione! Se non arriva lui, niente casa.']],
    tappe: [
      async S => {
        const v = await autoNico(S, 'stazione'), g = await chi(S, 'Il proprietario', 'stazione', 1.7); await S.incontra(g, { testo: 'Corri alla stazione dal proprietario' }); await S.parla([['Il proprietario', 'Il treno è in ritardo da mezz’ora e la corriera non passa. E il notaio alle dodici va a mangiare.'], ['io', 'Salga. Si tenga il cappello.']]); await S.sali(v, { con: ['Il proprietario'], testo: 'Sali sul Maggiolino col proprietario' });
        await S.vai('agenzia', { auto: v, testo: 'Portalo dal notaio, all’agenzia', tempo: 300, torna: 'Torna sul Maggiolino', parole: [['Il proprietario', 'La chiave gira al contrario, ricordatelo. E la finestra della cucina va presa per il verso buono.'], ['io', 'Come le persone.'], ['Il proprietario', 'Ecco. Hai capito tutto.']] }); await S.scendi();
      },
      async S => {
        const n = speciale(S), p = await S.persona(n, 'agenzia', { lato: -1.8 }), t = await chi(S, 'Il notaio', 'agenzia'); await chi(S, 'Il proprietario', 'agenzia', 3.2); await S.incontra(t, { testo: 'Firma dal notaio', invito: 'Firma' }); await S.parla([['Il notaio', 'Il-presente-atto-stipulato-tra-le-parti-come-sopra-costituite… avete capito?'], ['io', 'No.'], ['Il notaio', 'Nessuno capisce. Firmate qui.']]); const giu = await S.inMano('foglio'); await gesto(S, 'indica', 1.6); giu();
        S.G.stato.mutuo ||= { resto: CASA.prezzo - CASA.anticipo, rata: CASA.rata, saltate: 0 }; await S.parla([['Il notaio', 'Auguri. Da questo momento la casa è vostra. E un po’ della banca.'], ['Il proprietario', 'Le chiavi. Trattatela bene.'], [p.nome, 'Corriamo!']]);
      },
      async S => {
        const n = speciale(S), p = await S.persona(n, 'casa_paese', { lato: -1.6 }), giu = await S.inMano('chiavi'); await S.incontra(p, { testo: 'Vai ad aprire la porta di casa tua', invito: 'Apri la porta' }); giu(); S.mem.casa_mia = true; if (S.G.stato.affitto) { S.G.stato.affitto = null; S.messaggio('Antonio', 'Allora la stanza la lasci… Le chiavi mettile dietro al bancone. E ogni tanto affacciati, eh!'); } S.G.casaVecchia = false; S.G.bus.di('casa', {}); await S.parla([['io', 'La chiave gira al contrario.'], [n, 'E la porta… è verde! Quando l’hai dipinta?'], ['io', 'Stanotte. Non dormivo.', 'ride'], [n, 'Casa. Nostra. Dillo tu, che a me viene da piangere.'], ['io', 'Casa nostra.', 'abbraccia']]);
        S.relazione(n, 15); nota(S, 'Casa tua, in Via Matteotti', `Da oggi dormi e salvi qui. Il mutuo costa ${CASA.rata} € al giorno: in banca puoi versare di più.`, 'casa');
      }]
  },
  // ------------------------------------------------------------------ 28
  {
    titolo: 'Addio, Sacramento', premio: 40, sotto: 'Scatoloni, un divano e un arrivederci', chiama: ['Chef Enrico', S => ['Allora è vero, te ne vai. Ho già pulito il furgone.', 'Vieni a prendere le tue cose. E niente facce lunghe, che poi piango nel sugo.']],
    tappe: [
      async S => {
        const e = await S.persona('Chef Enrico', 'masseria', { lato: .95 }), L = [[-5, 3], [-3, 5], [3.4, 5], [5.4, 3.6]].map(([u, w]) => davanti(S.G, 'masseria', u, w)); await S.incontra(e, { testo: 'Vai a prendere le tue cose alla Masseria' }); await S.parla([['Chef Enrico', 'Quando sei arrivat{o|a} avevi uno zaino. Adesso sono quattro scatoloni. Vuol dire che hai vissuto.']]); await S.raccogli(L, { cosa: 'scatola', testo: 'Raccogli gli scatoloni', invito: 'Prendi lo scatolone' });
        await S.parla([['Chef Enrico', 'La stanza la affitto. Però una chiave la tieni tu: qui una sedia e un piatto ci sono sempre.'], ['io', 'Enrico… grazie. Di tutto.'], ['Chef Enrico', 'Vai, vai. Che si brucia la cipolla.', 'abbraccia']]); S.relazione('Chef Enrico', 20); S.mem.addio = true;
      },
      async S => {
        const v = await S.auto('trasloco', 'furgone', 'masseria', { ...CORTILE, ...VAN }); await S.sali(v, { testo: 'Sali sul furgone di Enrico' }); const t = S.fragile(v, 'Scatoloni', 'Gli scatoloni sono finiti in mille pezzi'); await S.vai('arredamenti', { auto: v, testo: 'Passa a prendere il divano', torna: 'Torna sul furgone', parole: [['io', 'La stessa strada del primo giorno. Al contrario.'], ['io', 'Ulivi, muretti a secco e nessuno che suona il clacson. Aveva ragione lui.']] }); t(); await S.scendi(); const n = speciale(S), p = await S.persona(n, 'arredamenti', { lato: -1.8 }), c = await chi(S, 'La commessa', 'arredamenti'); await S.incontra(c, { testo: 'Scegliete il divano', invito: 'Guarda i divani' }); await S.parla([['La commessa', 'Questo è comodissimo: ci si addormenta anche senza sonno.'], [p.nome, 'Il colore lo scegli tu. Io ho già scelto la casa.']]);
        const T = [['Verde bosco', '#4f7a5a'], ['Terracotta', '#a8623a'], ['Blu notte', '#33476b'], ['Senape', '#c79a3a']], i = await S.scegli('Di che colore lo vuoi?', T.map(q => q[0])); S.mem.divano = (T[i] || T[0])[1]; await S.parla([['La commessa', 'Ve lo carico sul furgone. Auguri per la casa!']]);
      },
      async S => { const v = await S.auto('trasloco', 'furgone', 'arredamenti', VAN); await S.sali(v, { testo: 'Torna sul furgone' }); const t = S.fragile(v, 'Divano', 'Il divano è finito in mezzo alla strada'); await S.vai('casa_paese', { auto: v, testo: 'Porta tutto a casa tua', torna: 'Torna sul furgone' }); t(); await S.scendi(); await S.attivita('_monta', { testo: 'Monta i mobili', colpi: 4, nome: 'Mobili' }); await S.strada([['io', 'Mi avanza una vite. Speriamo non sia importante.']], 3); },
      async S => {
        await S.vai('casa_paese', { testo: 'Torna a casa: stasera si inaugura', r: 12 }); await S.ora(20, 'Gli amici arrivano alle 20', { fino: 4 }); const n = speciale(S), p = await S.persona(n, 'casa_paese', { lato: -1.6 }), e = await S.persona('Chef Enrico', 'casa_paese', { lato: 1.8 }); await S.persona('amico', 'casa_paese', { lato: 3.4 }); await S.persona('Antonio', 'casa_paese', { lato: -3.4 }); await S.incontra(e, { testo: 'Accogli gli amici', invito: 'Fai entrare gli amici' });
        await S.parla([['Chef Enrico', 'Pane, sale e olio. In casa nuova non si entra a mani vuote.'], ['Antonio', 'Io ho portato da bere. È sale liquido.'], ['amico', 'Ti ricordi quando cercavi un posto dove dormire? Guardati adesso.'], [p.nome, 'Le valigie le ho già dentro. Da stasera si vive in due.'], ['io', 'E chi lava i piatti?'], [n, 'Quello lo decidiamo a morra.']]); S.mem.convivenza = true; S.G.bus.di('casa', {}); S.relazione(n, 20); S.G.vita?.effetti?.({ divertimento: 60, socialita: 80 });
      }]
  },
  // ------------------------------------------------------------------ 29
  {
    titolo: 'Mettersi in proprio', premio: 40, sotto: 'La saracinesca giù all’angolo', chiama: ['amico', S => ['Sai quella saracinesca vicino a casa tua, sempre chiusa? La danno per poco.', 'Con quello che sai fare… io un’idea ce l’ho. Vieni a vedere.']],
    tappe: [
      async S => {
        const a = await S.persona('amico', 'bottega', { lato: 1.7 }); await S.incontra(a, { testo: `Raggiungi ${a.nome} davanti al locale vuoto` }); await S.parla([['amico', 'Hai fatto caffè, dolci, riparazioni e fotografie. Sempre per gli altri.'], ['amico', 'E se una di queste cose la facessi per te?'], ['io', 'Aprire un’attività? Io?'], ['amico', 'Piccola. Senza sogni di gloria. Si comincia con una porta e un’insegna.']]);
        const K = Object.keys(MESTIERI), era = S.G.stato.attivita, i = await S.scegli('Che cosa vuoi aprire?', K.map(k => `${MESTIERI[k].nome}: ${MESTIERI[k].perche}`)), tipo = K[i] || K[0], io = S.G.stato.nome || (S.ospite ? 'Nico' : ''), voci = [io ? `${MESTIERI[tipo].corta} da ${io}` : MESTIERI[tipo].corta, 'Il Vicoletto', 'La Locomotiva'], j = await S.scegli('E come la chiami?', voci); S.mem.bottega_tipo = tipo; S.mem.bottega_nome = voci[j] || voci[0]; if (era) Object.assign(era, { tipo, nome: S.mem.bottega_nome });
        await S.parla([['amico', `«${S.mem.bottega_nome}». Suona bene! L’insegna te la disegno io.`]]);
      },
      async S => {
        const i = await chi(S, 'L’impiegata', 'comune'); await S.incontra(i, { testo: 'Vai in Comune per il permesso', invito: 'Chiedi il permesso' }); await S.parla([['L’impiegata', 'Ancora lei! La marca da bollo ce l’ha?'], ['io', 'Tre. Ho imparato.'], ['L’impiegata', 'Allora ecco il permesso. E quando apre me lo dice, che passo.']]); 
        const t = S.mem.bottega_tipo, roba = { sapori: 'banco frigo, bilancia e scaffali', studio: 'luci, fondale e stampante', officina: 'banco, chiavi e un compressore' }[t] || 'banco e scaffali', f = await chi(S, 'Il fornitore', 'bottega'); await S.incontra(f, { testo: 'Al locale ti aspetta il fornitore', invito: 'Tratta sul prezzo' }); await S.parla([['Il fornitore', `Allora: ${roba}. Quasi nuovi. Centoventi euro, e ci sto rimettendo.`], ['io', 'Quasi nuovi quanto?'], ['Il fornitore', 'Quasi.']]);
        const k = await S.scegli('Centoventi euro. Che cosa rispondi?', ['«Facciamo sessanta»', '«Affare fatto»', 'Giri i tacchi e fai finta di andartene']); let c = 120; if (k === 0) { await S.parla([['Il fornitore', 'Sessanta?! E i miei figli che mangiano?'], ['io', 'Quanti figli ha?'], ['Il fornitore', '…Nessuno. Va bene, novanta.']]); c = 90; const j = await S.scegli('Novanta euro. E adesso?', ['«Settanta, e mi aiuta a scaricare»', '«Novanta, va bene»']); if (j === 0) { c = 70; await S.parla([['Il fornitore', 'Settanta. Però il caffè lo paghi tu.']]); } } else if (k === 2) { await S.parla([['Il fornitore', 'Aspetta! Aspetta… Sessanta. È l’ultimo prezzo.'], ['io', 'Vede che ci siamo capiti?']]); c = 60; } else await S.parla([['Il fornitore', 'Affare fatto! …Mannaggia, dovevo dire centocinquanta.']]);
        if (tutti(S) >= c) S.paga(-c, 'attrezzature per il locale', { grosso: true }); else { const h = Math.floor(tutti(S)); if (h > 0) S.paga(-h, 'attrezzature per il locale', { grosso: true }); await S.parla([['Il fornitore', 'Non ci arrivi? Il resto me lo dai quando incassi. Si vede che sei una persona seria.']]); } S.mem.trattativa = c;
      },
      async S => {
        const n = speciale(S), p = await S.persona(n, 'bottega', { lato: -1.8 }), a = await S.persona('amico', 'bottega', { lato: 1.8 }), ma = await S.persona('Gianmarco', 'bottega', { lato: 3.4 }); await S.incontra(p, { testo: `Sistema il locale con ${n} e gli amici`, invito: 'Rimboccati le maniche' }); await S.parla([[n, 'Io dipingo, tu monti, Gianmarco fa la corrente.'], [ma.nome, 'Io la corrente la faccio alle macchine. Ma va bene.']]); await S.attivita('_scaffali', { testo: 'Monta gli scaffali', colpi: 3, nome: 'Scaffali' }); await S.attivita('_insegna', { testo: 'Appendi l’insegna', colpi: 3, nome: 'Insegna' });
        S.G.stato.attivita ||= { tipo: S.mem.bottega_tipo || 'sapori', nome: S.mem.bottega_nome || MESTIERI.sapori.corta, liv: 1, tot: 0, oggi: 0 }; S.mem.bottega = true; S.G.bus.di('bottega', S.G.stato.attivita); await S.parla([[a.nome, `Eccola lì. «${S.G.stato.attivita.nome}». Domani si apre.`], ['io', 'E se non viene nessuno?'], [n, 'Vengo io. Tutti i giorni. E pago.']]); S.relazione(n, 8); nota(S, S.G.stato.attivita.nome, 'La tua attività rende qualcosa ogni giorno. Entra e lavora al bancone per guadagnare di più e farla crescere.', 'soldi');
      }]
  },
  // ------------------------------------------------------------------ 30
  {
    titolo: 'Si apre!', premio: 60, sotto: 'Il primo giorno di un’altra storia', chiama: [DA_LEI, S => ['Sveglia! Oggi è il giorno. La saracinesca non si alza da sola.', 'Io sono già davanti alla porta. C’è pure una signora che aspetta!']],
    tappe: [
      async S => {
        const n = speciale(S), p = await S.persona(n, 'bottega', { lato: -1.8 }), c = await chi(S, 'Prima cliente', 'bottega', 2); await S.incontra(p, { testo: 'Vai ad aprire la tua attività', invito: 'Alza la saracinesca' }); await S.parla([[c.nome, 'È aperto? Mi manda la signora Carmela. Ha detto: da {nome} si va a occhi chiusi.'], ['io', 'Prego, si accomodi. È la nostra prima cliente: non lo dica a nessuno.']]); const t = S.G.stato.attivita?.tipo || 'sapori'; await S.attivita(MESTIERI[t].gioco, { testo: MESTIERI[t].lavoro, colpi: 3, nome: 'Primo lavoro', abilita: MESTIERI[t].abilita, qui: true });
        await S.parla([[c.nome, 'Perfetto. Quanto le devo?'], ['io', 'Dieci euro. Anzi, questi primi dieci li metto in cornice.']]); S.paga(10, S.G.stato.attivita?.nome || 'primo incasso');
      },
      async S => {
        const f = await chi(S, 'Una forestiera', 'bottega', 2); await S.incontra(f, { testo: 'C’è una cliente che viene da fuori' }); await S.parla([[f.nome, 'Buongiorno! Io sono di Mottola. Una mia cugina di qui mi ha parlato di voi.'], ['io', 'Da Mottola? Fin qui?'], [f.nome, 'Però ho il treno fra poco: me lo portate voi alla stazione?']]); const v = await S.auto('consegna1', 'vespa', 'bottega', { tinta: '#4f7a5a' }); await S.sali(v, { testo: 'Sali sulla vespa: è la tua prima consegna' }); await S.vai('stazione', { auto: v, testo: 'Consegna il pacco prima del treno', tempo: 260, torna: 'Torna sulla vespa' }); await S.scendi(); const g = await chi(S, 'Una forestiera', 'stazione', 1.8); await S.incontra(g, { testo: 'Consegna il pacco', invito: 'Consegna il pacco' });
        await S.parla([[g.nome, 'Preciso! Da noi gente così svelta non ce n’è. Se passate da Mottola, chiedete di me.']]); S.paga(12, 'prima consegna');
      },
      async S => {
        await S.vai('arrivo', { testo: 'La sera vai in piazza: ti aspettano', r: 14 }); await S.ora(20, 'Gli amici arrivano alle 20', { fino: 4 }); const n = speciale(S), L = await cerchio(S, 'arrivo', [n, 'Chef Enrico', 'Antonio', 'Mariangela', 'Stefano', 'Gianmarco'], 'applaude', 5, 3), a = await S.persona('amico', 'arrivo', { lato: 1.5 }); void L; await S.incontra(a, { testo: `Parla con ${a.nome}` });
        await S.parla([['amico', 'Ti ricordi? Il primo giorno eri qui, proprio qui, con lo zaino e la faccia di chi ha sbagliato fermata.'], ['Chef Enrico', 'Adesso ha una casa, un’attività e qualcuno che controlla se mangia.'], [n, 'E un mutuo. Non dimentichiamo il mutuo.'], ['Antonio', 'Il paese ti conosce. Non tutto, eh! C’è ancora chi mi chiede: ma chi è?'], ['io', 'Ho appena cominciato.']]);
        await S.chiama('Una voce sconosciuta', ['Pronto? Lei non mi conosce. Chiamo da Mottola.', 'Mi hanno detto che a Palagianello c’è una persona che le cose le fa, e non le promette.', 'Avrei una proposta. Ma non per telefono… Ci sentiamo presto.']); await S.parla([[n, 'Chi era?'], ['io', 'Non lo so. Ma mi sa che la strada continua.'], ['amico', 'Oltre il ponte? Allora fai il pieno al Maggiolino!', 'ride']]); await gesto(S, 'esulta', 3); S.mem.prima_parte = true; S.G.vita?.effetti?.({ divertimento: 100, socialita: 100 }); S.G.bus.di('finale', {});
      }]
  }];

