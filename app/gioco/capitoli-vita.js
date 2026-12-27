// Le missioni dalla 11 alla 30: la vita vera. Residenza, lavoro, amore, imprevisti; e solo dalla 25 in poi la popolarita', la casa, il mutuo e l'attivita' propria.
// Stesse regole di capitoli.js: ogni tappa deve poter ricominciare da sola. Le persone inventate hanno un ruolo, non un cognome: i negozi veri non hanno titolari inventati.
import { posto, puntoLibero } from './luoghi.js'; import { autoNico, speciale, lei, oa, davanti, gesto, giro, cerchio } from './compagnia.js'; import { MESTIERI, CASA } from './conti.js'; import { testo } from './aiuti.js';
/** aspetto delle comparse */
/** nel cortile della Masseria, col muso verso il cancello: il parcheggio e' a 250 metri */ const CORTILE = { x: 631, z: 2239, r: Math.PI };
const CAST = { 'L’impiegata': 'donna03', 'Il vigile': 'uomo08', 'La fioraia': 'donna08', 'La signora Carmela': 'donna01', 'Il ladro': 'uomo11', Maresciallo: 'ruolo-carabiniere', 'Zia Nunzia': 'ruolo-nonna', 'Zio Cataldo': 'uomo09', 'Il finto tecnico': 'uomo10', 'Il suo compare': 'uomo05', 'La mamma': 'donna09', 'Il papà': 'uomo12', 'La dottoressa': 'donna10', 'L’agente immobiliare': 'donna07', 'La direttrice': 'donna11', 'Il notaio': 'uomo07', 'Il proprietario': 'uomo04', 'Il commesso': 'uomo03', 'La commessa': 'donna05', 'Il signore in panne': 'uomo12', 'Prima cliente': 'donna12', 'Una forestiera': 'donna04', Piccolo: 'bimbo01', Bimba: 'bimba01' };
const chi = (S, n, l, lato = 1.6, o = {}) => S.persona(n, l, { lato, ...(CAST[n] ? { modello: CAST[n] } : {}), ...o }), soldi = S => S.G.stato.soldi || 0, /** contando anche il conto in banca: per le cose grosse */ tutti = S => S.G.quanto(true);
/** chi telefona: la persona speciale */ const DA_LEI = S => speciale(S), nota = (S, titolo, t, icona = 'stella') => S.G.bus.di('notifica', { titolo: testo(S.G, titolo), testo: testo(S.G, t), icona, tempo: 6 });
const VAN = { tinta: '#f1e6da' }, AUTO_LAVORO = { tinta: '#e9e6df' };
export const VITA = [
  // ------------------------------------------------------------------ 11
  {
    titolo: 'Residenza a Palagianello', premio: 25, sotto: 'Timbri, file e marche da bollo', chiama: ['amico', S => ['Oh, sono settimane che stai qui e per il Comune non esisti! Bisogna fare la residenza.', 'Ti aspetto davanti al Comune. Porta pazienza: ci sarà da correre.']],
    tappe: [
      async S => {
        const a = await S.persona('amico', 'comune', { lato: -1.8 }), i = await chi(S, 'L’impiegata', 'comune'); await S.incontra(a, { testo: `Raggiungi ${a.nome} davanti al Comune` });
        await S.parla([['amico', 'Con la residenza hai il medico, voti, firmi un contratto. Senza, sei di passaggio.'], ['L’impiegata', 'Il modulo c’è, la fotografia c’è… e la marca da bollo?'], ['io', 'Quale marca da bollo?'], ['L’impiegata', 'Eh. Al tabacchi la vendono. Però fra poco chiudo lo sportello.', 'indica']]); void i;
      },
      async S => {
        await S.vai('tabacchi', { testo: 'Corri a comprare la marca da bollo', tempo: 240 }); await gesto(S, 'indica', 1.2); S.paga(-2, 'marca da bollo'); await S.strada([['io', 'Due euro per un francobollo che non spedisce niente.']], 3); const i = await chi(S, 'L’impiegata', 'comune'); await S.incontra(i, { testo: 'Torna in Comune prima che chiuda', invito: 'Consegna la marca da bollo', tempo: 240 });
        await S.parla([['L’impiegata', 'Appena in tempo. Firma qui, qui e qui.'], ['L’impiegata', 'Adesso passa il vigile a controllare che abiti davvero alla Masseria. Se non ti trova, si ricomincia da capo.'], ['io', 'E quando passa?'], ['L’impiegata', 'È uscito dieci minuti fa.']]);
      },
      async S => {
        const v = await chi(S, 'Il vigile', 'casa', 1.7); await S.incontra(v, { testo: 'Torna a casa, alla Masseria, prima che il vigile se ne vada', invito: 'Parla col vigile', tempo: 600 });
        await S.parla([['Il vigile', 'Ah, eccol{o|a}! Stavo per scrivere «assente». Letto ce n’è uno, spazzolino pure. Chi cucina?'], ['io', 'Enrico. E si sente dal profumo.'], ['Il vigile', 'Allora è tutto in regola. Benvenut{o|a} in paese, stavolta per davvero.', 'stretta_mano']]); S.mem.residenza = true; nota(S, 'Residente a Palagianello', 'Da oggi non sei più di passaggio.', 'casa');
      }]
  },
  // ------------------------------------------------------------------ 12
  {
    titolo: 'Il primo contratto', premio: 45, sotto: 'Locandine, insegne e una busta paga', chiama: ['amico', S => ['Adesso che hai la residenza si può fare una cosa seria: un contratto!', 'Prima però c’è da portare a casa un lavoro. Ci vediamo da InLab.']],
    tappe: [
      async S => {
        const a = await S.persona('amico', 'inlab', { lato: 1.6 }); await S.incontra(a, { testo: `Raggiungi ${a.nome} da InLab Communication` }); await S.parla([['amico', 'Sabato c’è una serata in centro e il cliente vuole vedere il paese pieno di locandine.'], ['amico', 'Quattro vetrine: chiedi il permesso, appendi, sorridi. Il sorriso vale più dello scotch.']]);
        await giro(S, [['mixo', 'Antonio', [['io', 'Antonio, me la fai appendere?'], ['Antonio', 'Mettila vicino alla cassa: lì passano tutti, soprattutto quelli che non pagano.']]], ['ottica', 'Mariangela', [['io', 'Posso rubarti un angolo di vetrina?'], ['Mariangela', 'Certo! Però dritta: qui da noi le cose storte si notano.']]], ['arteoro', 'Stefano', [['io', 'Una locandina, Stefano?'], ['Stefano', 'In basso a destra. In mezzo ci stanno gli anelli.']]], ['sublime', 'Angelo', [['io', 'Angelo, un posticino per la locandina?'], ['Angelo', 'Sulla porta. E prendi un bignè, che sei a digiuno.']]]], { testo: 'Appendi le locandine', invito: 'Chiedi di appendere la locandina' });
      },
      async S => {
        const v = await S.auto('inlab', 'cittadina', 'sublime', AUTO_LAVORO); await S.sali(v, { testo: 'Prendi l’auto di InLab, vicino a Sublime' }); await S.consegne(v, ['stazione', 'diram', 'padel'], { tempo: 480, testo: 'Porta gli striscioni della serata', torna: 'Torna sull’auto di InLab' });
        await S.vai('inlab', { auto: v, testo: 'Riporta l’auto da InLab', torna: 'Torna sull’auto di InLab' }); await S.scendi();
      },
      async S => {
        const a = await S.persona('amico', 'inlab', { lato: 1.6 }); await S.incontra(a, { testo: `Parla con ${a.nome}: c’è una firma da mettere` }); const giu = await S.inMano('foglio');
        await S.parla([['amico', 'Il cliente ha chiamato: contento. E questo è per te.'], ['io', 'Un contratto? Col mio nome scritto giusto?'], ['amico', 'Tre mesi, poi si vede. Non diventi ricc{o|a}, ma ogni lavoro da oggi vale doppio: lo puoi dimostrare.', 'stretta_mano']]); giu(); S.mem.contratto = true; S.relazione('Nico', 8); nota(S, 'Il tuo primo contratto', 'Il premio di questa missione è la tua prima busta paga.', 'soldi');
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
        await S.parla([['Il signore in panne', 'È partita! Un’ora che passavano tutti e non si fermava nessuno. Tieni, per il disturbo.']]); S.paga(15, 'soccorso stradale');
      },
      async S => {
        const v = await S.auto('soccorso', 'furgone', 'campagna', { tinta: '#eeeeec' }); await S.sali(v, { testo: 'Torna sul furgone' }); await S.vai('diram', { auto: v, testo: 'Riporta il furgone da DIRAM', torna: 'Torna sul furgone' }); await S.scendi(); const g = await S.persona('Gianmarco', 'diram', { lato: 1.6 }); await S.incontra(g);
        const b = S.G.veicoli.tutti.find(w => w.prima && !w.morta); if (b) { b.danni = 0; if (b.telaio) b.telaio.danni = 0; } await S.parla([['Gianmarco', 'La tua auto è di nuovo a posto. E la batteria?'], ['io', 'Partita al primo colpo.'], ['Gianmarco', 'Un consiglio, gratis: ogni volta che guadagni, metti via qualcosa. Le spese non bussano, sfondano la porta.']]); S.relazione('Gianmarco', 12);
      }]
  },
  // ------------------------------------------------------------------ 15
  {
    titolo: 'Doppio turno', premio: 45, sotto: 'Dall’alba al bancone', chiama: ['Angelo', S => ['Ciao, sono Angelo, di Sublime. Domani ho trenta torte e una persona in meno.', 'Si comincia alle sei del mattino. Ce la fai?']],
    tappe: [
      async S => {
        await S.vai('sublime', { testo: 'Vai da Sublime Tentazione' }); await S.ora(6, 'Il laboratorio apre alle 6', { fino: 12 }); const a = await S.persona('Angelo', 'sublime', { lato: 1.5 }); await S.incontra(a); await S.parla([['Angelo', 'Puntualissim{o|a}. Il segreto di questo mestiere è uno: quando gli altri dormono, tu impasti.'], ['io', 'E quando gli altri mangiano?'], ['Angelo', 'Tu lavi le teglie.']]);
        await S.attivita('dolci', { testo: 'Prepara i dolci con Angelo', colpi: 3, nome: 'Dolci', abilita: 'cucina' }); S.relazione('Angelo', 8, { numero: true });
      },
      async S => {
        const v = await S.auto('vespaS', 'vespa', 'sublime', { tinta: '#e8b7c4' }); await S.strada([['Angelo', 'Le consegne si fanno con la vespa. Le scatole tienile dritte!']], 3); await S.sali(v, { testo: 'Sali sulla vespa di Sublime' }); const t = S.fragile(v, 'Dolci'), r = await S.consegne(v, ['comune', 'mixo', 'stazione', 'carabinieri'], { tempo: 420, testo: 'Consegna i dolci', torna: 'Torna sulla vespa' }), sano = t.resta(); t(); if (sano > .8 && r > 60) { S.paga(8, 'mance del mattino'); S.strada([['io', 'Quattro scatole, zero panna sul sellino.']], 3).catch(() => { }); }
        await S.vai('sublime', { auto: v, testo: 'Riporta la vespa ad Angelo', torna: 'Torna sulla vespa' }); await S.scendi(); const a = await S.persona('Angelo', 'sublime', { lato: 1.5 }); await S.incontra(a); await S.parla([['Angelo', 'Grande! Adesso vai a dormire.'], ['io', 'Magari. Stasera sono da Antonio, al Mixò: gli manca il barista.'], ['Angelo', 'Doppio turno? Allora portati questi, ti servono gli zuccheri.']]);
      },
      async S => {
        await S.vai('mixo', { testo: 'Vai al Mixò per il secondo turno' }); await S.ora(20, 'Il turno comincia alle 20', { fino: 4 }); const an = await S.persona('Antonio', 'mixo', { lato: 1.6 }); await S.incontra(an); await S.parla([['Antonio', 'Hai le occhiaie fino alle scarpe. Sicur{o|a}?'], ['io', 'Prima lavoro, poi svengo.']]); await S.attivita('barman', { testo: 'Tieni il bancone del Mixò', colpi: 3, nome: 'Cocktail', abilita: 'cocktail' });
      },
      async S => {
        const n = speciale(S), an = await S.persona('Antonio', 'mixo', { lato: 1.6 }), p = await S.persona(n, 'mixo', { lato: -2 }); await S.incontra(p, { testo: `Fuori dal Mixò c’è ${n}` }); await S.parla([[n, 'Diciotto ore in piedi. Ti ho portato un panino, e non accetto discussioni.'], ['io', 'Non ho neanche la forza di discutere.'], [an.nome, 'Per oggi hai fatto per tre. Questi te li sei sudati.'], [n, 'Lo so perché lo fai. Però ricordati di vivere, ogni tanto.']]); S.relazione(n, 8); S.relazione('Antonio', 8); S.G.vita?.effetti?.({ energia: -20, fame: 40 }); S.aiuto('Sei stanc{o|a}: quando puoi, vai a dormire.', 6);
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
    titolo: 'Una mano al paese', premio: 35, sotto: 'L’altalena del parco', chiama: ['Teresa', S => ['Ciao, sono Teresa. Al parco giochi si è rotta l’altalena e i bambini non ci vanno più.', 'Nessuno fa niente. Tu che ti dai da fare, passi a vedere?']],
    tappe: [
      async S => {
        const t = await S.persona('Teresa', 'parco', { lato: 1.8 }), b = await chi(S, 'Piccolo', 'parco', 3); await S.incontra(t, { testo: 'Raggiungi Teresa al parco giochi' }); await S.parla([['Teresa', 'La catena è arrugginita e il legno è marcio. Mio nipote è caduto ieri.'], ['Piccolo', 'Però non ho pianto. Quasi.'], ['io', 'In Comune quanto ci mettono?'], ['Teresa', 'Con le carte? Un anno. Con le mani, un pomeriggio.'], ['io', 'Allora con le mani. Mi servono solo un po’ di soldi per i pezzi.']]); void b;
        await giro(S, [['sublime', 'Angelo', [['io', 'Raccolgo per l’altalena del parco.'], ['Angelo', 'Ci ho giocato pure io, lì. Tieni.']]], ['ottica', 'Mariangela', [['io', 'Due euro per l’altalena?'], ['Mariangela', 'Facciamo dieci, e la voglio colorata.']]], ['mixo', 'Antonio', [['io', 'Colletta per il parco.'], ['Antonio', 'Il barattolo delle mance di stasera è vostro.']]]], { testo: 'Fai la colletta per il parco', invito: 'Chiedi un aiuto per il parco' });
      },
      async S => {
        const c = await chi(S, 'Il commesso', 'ferramenta'); await S.incontra(c, { testo: 'Compra i pezzi in ferramenta' }); await S.parla([['Il commesso', 'Catena zincata, tavola nuova, vernice e quaranta viti. Per il parco? Allora vernice e viti le regaliamo noi.']]); const v = await S.auto('ferra', 'ape', 'ferramenta', { tinta: '#7fa8a0' }); await S.sali(v, { testo: 'Sali sull’ape col carico' }); await S.vai('parco', { auto: v, testo: 'Porta i pezzi al parco', torna: 'Torna sull’ape' }); await S.scendi();
      },
      async S => {
        const t = await S.persona('Teresa', 'parco', { lato: 1.8 }); await S.incontra(t, { testo: 'Sistema l’altalena con Teresa', invito: 'Mettiti al lavoro' }); const giu = await S.inMano('chiave_inglese'); await S.attivita('_catena', { testo: 'Monta la catena nuova', colpi: 3, nome: 'Catena' }); giu(); const m = await S.inMano('martelletto'); await S.attivita('_tavola', { testo: 'Fissa la tavola', colpi: 3, nome: 'Tavola' }); m();
        const p = posto(S.G, 'parco'), L = [[-9, -1], [5, -7], [12, -2], [-3, 2.5]].map(([x, z]) => puntoLibero(S.G, p.x + x, p.z + z) || p); await S.raccogli(L, { cosa: 'bottiglia', testo: 'Già che ci sei, pulisci il parco', invito: 'Raccogli' });
      },
      async S => {
        const t = await S.persona('Teresa', 'parco', { lato: 1.8 }), L = [await chi(S, 'Piccolo', 'parco', 3), await chi(S, 'Bimba', 'parco', 4)]; for (const b of L) b.fai('esulta', { ciclo: true, fade: .3 }); await S.incontra(t, { testo: 'Chiama Teresa: è pronta', invito: 'Fai vedere l’altalena' }); await S.parla([['Piccolo', 'Vola! Vola altissimo!'], ['Teresa', 'Guardali. Un pomeriggio, e il parco è di nuovo loro.'], ['io', 'La prossima volta la vernice la scelgono i bambini.']]); S.mem.parco = true; S.relazione('Teresa', 15, { numero: true }); S.G.vita?.effetti?.({ divertimento: 20, socialita: 25 });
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
        const v = await S.auto('truffa', 'berlina', 'paresteta', { tinta: '#1d1f24' }), mio = await S.auto('prestitoZ', 'compatta', 'paresteta', { salta: 2, tinta: '#8d9aa5' }), g = await chi(S, 'Il finto tecnico', null, 0, { x: v.pos.x + 2, z: v.pos.z }); g.sali(v, 'guida', true); await S.sali(mio, { testo: 'Da Paresteta c’è la berlina scura: prendi l’auto lì vicino' }); await S.pedina(v, g, ['stazione', 'comune', 'carabinieri', 'arteoro'], { testo: 'Segui il finto tecnico senza farti notare' }); await S.scendi();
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
        const s = S.fragile(v, 'Bottiglie d’olio', 'L’olio è finito tutto sui sedili'); await S.vai('casa_suoceri', { auto: v, testo: 'Riporta a casa il papà e l’olio', torna: 'Torna sull’auto' }); s(); await S.scendi(); const p = await S.persona(n, 'casa_suoceri', { lato: -1.8 }); await S.parla([['Il papà', S.mem.guida > .7 ? 'Guida bene. Parla poco. Mangia assai. Per me può andare.' : 'Guida come se rubasse la macchina. Però ha mangiato tutto. Vediamo.'], [p.nome, 'Da lui è una dichiarazione d’amore. Ce l’hai fatta!']]); S.relazione(n, 10); S.G.vita?.effetti?.({ fame: 60, socialita: 20 });
      }]
  },
  // ------------------------------------------------------------------ 21
  {
    titolo: 'Una notte difficile', premio: 40, sotto: 'Correre per qualcun altro', chiama: ['Chef Enrico', S => ['Sono Enrico. Corri alla Masseria: zio Cataldo si è sentito male al ristorante!', 'L’ambulanza è fuori paese. Bisogna portarlo noi alla Casa della Salute.']],
    tappe: [
      async S => {
        const v = await S.auto('notte', 'media', 'masseria', { ...CORTILE, tinta: '#33506b' }), e = await S.persona('Chef Enrico', 'masseria', { lato: 1.7 }); await chi(S, 'Zio Cataldo', 'masseria', -1.7); await S.incontra(e, { testo: 'Corri da Enrico, alla Masseria' }); await S.parla([['Chef Enrico', 'Gli fa male il petto, ed è bianco come un lenzuolo. Prendi la mia macchina: va più forte della tua.'], ['Zio Cataldo', 'Non è niente… ho mangiato troppi panzerotti.'], ['io', 'Lo decide il medico. Su, si appoggi a me.']]);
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
    titolo: 'La festa di fidanzamento', premio: 45, sotto: 'Due famiglie, una tavola', chiama: ['Chef Enrico', S => ['Fidanzati! E io lo devo sapere da Antonio?', 'Stasera si festeggia qui da me. Tu pensa alla spesa: la lista è lunga.']],
    tappe: [
      async S => { const v = await S.auto('spesa', 'furgone', 'supermercato', VAN), c = await chi(S, 'La commessa', 'supermercato'); await S.incontra(c, { testo: 'Fai la spesa per la festa' }); await S.parla([['La commessa', 'Farina, pomodori, caciocavallo, venti chili di pane. Aprite un ristorante?'], ['io', 'Peggio: si conoscono le famiglie.']]); await S.sali(v, { testo: 'Sali sul furgone della spesa' }); await S.consegne(v, ['sublime', 'mixo', 'fioraio'], { tempo: 480, testo: 'Ritira torta, vino e fiori', torna: 'Torna sul furgone' }); const t = S.fragile(v, 'Spesa'); await S.vai('masseria', { auto: v, testo: 'Porta tutto a Enrico, intero', torna: 'Torna sul furgone' }); t(); await S.scendi(); },
      async S => { const e = await S.persona('Chef Enrico', 'masseria', { lato: 1.7 }); await S.incontra(e, { testo: 'Aiuta Enrico in cucina' }); await S.parla([['Chef Enrico', 'Grembiule. Mani pulite. E stasera comando io, anche se la festa è tua.']]); await S.attivita('cucina', { testo: 'Cucina con Enrico', colpi: 3, nome: 'Piatti', abilita: 'cucina' }); S.relazione('Chef Enrico', 6); },
      async S => {
        await S.vai('masseria', { testo: 'Vai alla festa', r: 20 }); await S.ora(20, 'Gli invitati arrivano alle 20', { fino: 4 }); const n = speciale(S), L = await cerchio(S, 'masseria', [n, 'amico', 'Antonio', 'Mariangela', 'Stefano', 'Gianmarco'], ['balla_1', 'applaude', 'balla_2'], 7, 3.4), M = posto(S.G, 'masseria'), qua = (av, lato) => { const r = M.porta?.r ?? M.r, x = M.x + Math.sin(r) * av + Math.cos(r) * lato, z = M.z + Math.cos(r) * av - Math.sin(r) * lato; return { ...(puntoLibero(S.G, x, z) || { x, z }), r: r + Math.PI }; } /* in mezzo al cortile, non nell'angolo dietro la lavagna */, pa = await chi(S, 'Il papà', null, 0, qua(4.6, .8)), ma = await chi(S, 'La mamma', null, 0, qua(4.8, -.8)); void L; void ma; const m = S.G.suono?.ciclo?.('festa', { p: { x: M.x, y: S.P.pos.y, z: M.z }, vol: .6 }); if (m?.ferma) S.tieni(() => m.ferma());
        await S.incontra(pa, { testo: 'Il papà vuole fare un brindisi', invito: 'Brinda' }); const giu = await S.inMano('bicchiere_spritz'); await S.parla([['Il papà', 'Io non parlo mai. Quindi ascoltate. A quest{o|a} ragazz{o|a} ho fatto tre domande, e mi ha risposto con i fatti.'], ['La mamma', 'Piange! Fotografatelo, che non succede più!'], [n, 'Bella serata. La stanza alla Masseria però è piccola, per due…'], ['io', 'Lo so. Un passo alla volta.']]); giu(); await gesto(S, 'balla_1', 5); S.G.vita?.effetti?.({ divertimento: 80, socialita: 80, fame: 60 });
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
    titolo: 'Il mutuo', premio: 30, sotto: 'Tre firme e tanta fiducia', chiama: [DA_LEI, S => ['Ho preso l’appuntamento in banca. Porta il contratto, la busta paga e la faccia seria.', 'La faccia seria è quella senza ridere. Provaci.']],
    tappe: [
      async S => {
        const n = speciale(S), p = await S.persona(n, 'banca', { lato: -1.8 }), d = await chi(S, 'La direttrice', 'banca'); await S.incontra(d, { testo: 'Vai in banca per il mutuo' }); await S.parla([['La direttrice', `La casa costa ${CASA.prezzo} euro. Voi mettete l’anticipo, il resto lo mettiamo noi, e ce lo ridate un po’ al giorno.`], ['io', 'Quanto al giorno?'], ['La direttrice', `${CASA.rata} euro. Il contratto c’è, ma è giovane. Mi servono tre persone del paese che garantiscano per lei.`], [p.nome, 'Tre? Ne troviamo trenta.'], ['La direttrice', 'Ne bastano tre. Però serie.']]);
      },
      async S => {
        const giu = await S.inMano('foglio'); await giro(S, [['mixo', 'Antonio', [['io', 'Antonio, mi serve una firma. È per la casa.'], ['Antonio', 'Per te firmo pure il muro. Ti ricordi quei tre fuori dal locale? Io sì.']]], ['arteoro', 'Stefano', [['io', 'Stefano, garantisci per me?'], ['Stefano', 'Chi fa un anello con quella pazienza, una rata la paga.']]], ['diram', 'Gianmarco', [['io', 'Una firma, Gianmarco?'], ['Gianmarco', 'Hai pagato la pompa dell’acqua senza piangere. Dammi la penna.']]]], { testo: 'Raccogli le firme di chi garantisce per te', invito: 'Chiedi una firma' }); giu();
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
        const n = speciale(S), p = await S.persona(n, 'casa_paese', { lato: -1.6 }), giu = await S.inMano('chiavi'); await S.incontra(p, { testo: 'Vai ad aprire la porta di casa tua', invito: 'Apri la porta' }); giu(); S.mem.casa_mia = true; S.G.casaVecchia = false; S.G.bus.di('casa', {}); await S.parla([['io', 'La chiave gira al contrario.'], [n, 'E la porta… è verde! Quando l’hai dipinta?'], ['io', 'Stanotte. Non dormivo.', 'ride'], [n, 'Casa. Nostra. Dillo tu, che a me viene da piangere.'], ['io', 'Casa nostra.', 'abbraccia']]);
        S.relazione(n, 15); nota(S, 'Casa tua, in Via Matteotti', `Da oggi dormi e salvi qui. Il mutuo costa ${CASA.rata} € al giorno: in banca puoi versare di più.`, 'casa');
      }]
  },
  // ------------------------------------------------------------------ 28
  {
    titolo: 'Addio, Sacramento', premio: 40, sotto: 'Scatoloni, un divano e un arrivederci', chiama: ['Chef Enrico', S => ['Allora è vero, te ne vai. Ho già pulito il furgone.', 'Vieni a prendere le tue cose. E niente facce lunghe, che poi piango nel sugo.']],
    tappe: [
      async S => {
        const e = await S.persona('Chef Enrico', 'masseria', { lato: 1.7 }), L = [[-5, 3], [-3, 5], [3.4, 5], [5.4, 3.6]].map(([u, w]) => davanti(S.G, 'masseria', u, w)); await S.incontra(e, { testo: 'Vai a prendere le tue cose alla Masseria' }); await S.parla([['Chef Enrico', 'Quando sei arrivat{o|a} avevi uno zaino. Adesso sono quattro scatoloni. Vuol dire che hai vissuto.']]); await S.raccogli(L, { cosa: 'scatola', testo: 'Raccogli gli scatoloni', invito: 'Prendi lo scatolone' });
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
        const i = await chi(S, 'L’impiegata', 'comune'); await S.incontra(i, { testo: 'Vai in Comune per il permesso', invito: 'Chiedi il permesso' }); await S.parla([['L’impiegata', 'Ancora lei! La marca da bollo ce l’ha?'], ['io', 'Tre. Ho imparato.'], ['L’impiegata', 'Allora ecco il permesso. E quando apre me lo dice, che passo.']]); const t = S.mem.bottega_tipo, forni = { sapori: ['supermercato', 'sublime'], studio: ['ottica', 'inlab'], officina: ['ferramenta', 'diram'] }[t] || ['ferramenta', 'supermercato'], v = await S.auto('merce', 'furgone', 'comune', VAN);
        await S.sali(v, { testo: 'Sali sul furgone' }); await S.consegne(v, forni, { tempo: 420, testo: 'Ritira quello che serve per aprire', torna: 'Torna sul furgone' }); await S.vai('bottega', { auto: v, testo: 'Porta tutto al tuo locale', torna: 'Torna sul furgone' }); await S.scendi();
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

