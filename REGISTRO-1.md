# Registro 1: Corso Gramsci, foto per foto

Per ogni foto: che differenze c'erano, cosa e' stato corretto (controllato nel confronto), cosa resta e perche'. I confronti si rifanno con `node strumenti/prove/confronto.mjs NN cartella '{"solo":true}'`.
Regole seguite: nessun pixel delle foto, niente persone, targhe o loghi: solo i nomi scritti.

## Foto 42, 43, 44 (n. 24, vista a sud, palazzo antico, palazzo bianco)
Differenze trovate: palazzo antico senza conci in rilievo, senza arco cieco alto e finestre murate ad arco; palazzo bianco di un piano sbagliato, senza setti di cemento, scaloni e corrimano rossi.
Corretto: corsi e giunti dei conci in rilievo con le parti di intonaco caduto, arco cieco alto con porta marrone e lunetta, finestre ad arco cieche, cornicione con le mensole scolpite, porta arancio e porta azzurra; palazzo bianco con piano rialzato, fascia grigia, setti di cemento, vasche grigie, parapetti bianchi bassi con ringhiera rossa, gradoni a vista sotto il balcone, corrimano rossi, zoccolo grigio-verde, fioriera.
Resta: la chiave dell'arco (nel gioco c'e' un vaso scolpito che nella foto non c'e'), i corrimano a cinque tubi dritti invece di due inclinati, gli angoli curvi dei setti, i raggi dei conci attorno all'arco, il marciapiede grigio (vero: beige).

## Foto 45 (n. 17, lato est)
Differenze: vetrina con libri, porta bassa, piano terra troppo basso, balconi lisci, niente scalini scuri, casa accanto di altro colore e senza pietra.
Corretto: piano terra alto 5,5 m, muro rosa salmone con zoccolo grigio, due vetrine col telaio nero, serranda scura arrotolata e tende bianche, porta grigio-azzurra col finestrino sopra, scala scura con corrimano, grata, vaso, armadietto, balcone di cemento a due fasce; casa accanto in lastre grigie con portone di legno, persiane marroni, buca rossa, piastra di rame, tubo scuro, balcone crema col bordo rosso.
Resta: il cartello "BIOECO SHOP" sta sul vetro (nella foto e' dentro la vetrina), doghe verticali del balcone di destra solo accennate dal colore, righe bianche di parcheggio che nella foto non ci sono.

## Foto 46 (n. 17, lato ovest, Farmacia Greco)
Differenze: casa di un colore solo, vetrine inventate, tavolini, fioriere, insegne sbagliate.
Corretto: meta' bianca e meta' ocra, lunetta coi mattoncini sopra la porta della pizzeria, porta a vetri dorata, cartello bianco, finestrini, canna d'acciaio, balconi neri coi ricci e mensole rosa e crema, persiana nera e persiana rossa, saracinesca verde con insegna e targa bianca della farmacia, porta scura ad arco sull'angolo, cantonali, bacheca verde; accanto casa bianca sotto e ocra sopra, insegna di taglio "CARNI EQUINE", balcone lungo grigio, scalini e corrimano, bidoni.
Resta: la croce della farmacia e' piu' piccola e chiara (nella foto e' grande e verde scuro, spenta); la pianta davanti alla porta l'ha messa il gioco in automatico.

## Foto 27, 47, 48 (n. 43, incrocio con Via Cairoli)
Differenze: pescheria con conci gialli e piani bassi, casa gialla d'angolo tutta gialla e senza gradini sul parapetto, bottega gialla con tettoia inventata, palazzo di pietra grigio-azzurro, segnali sbagliati.
Corretto: pescheria in lastre grigie, fascia e insegna rosse, due saracinesche blu, cantonali a denti, balconi beige col bordo rosso e ringhiera chiara a rombi, tettoia di legno; casa bassa beige con larga fascia gialla che sale a gradini e cantonale giallo, porta marrone, persiana, grate; dietro, casa bianca con la veranda azzurra e fasce rosse, e fianco beige con spigoli rosso scuro; bottega gialla con saracinesca grande, insegna, cartello verde "CASEIFICIO", basamento grigio, tubo marrone, armadietti bianchi; palazzo d'angolo con pietra sotto e mattone sopra, ringhiera nera a ricci, saracinesca, finestre ocra; divieto d'accesso, divieto di sosta e bidone blu al posto giusto, tolti lo stop e il lampione curvo che non c'erano.
Resta: marciapiede d'angolo a masselli rossi (scritto nelle voci suoli, si vede quando si rifa' il suolo), strisce pedonali su Via Cairoli, telo verde sul balcone, comignolo e antenne, macchie d'intonaco.

## Foto 49, 50 (n. 61, lato est e lato ovest)
Differenze: portale troppo grosso, balcone basso e corto, casa gialla di due piani invece di tre; macelleria senza insegna sagomata, vetrina coi libri, colature nere, fasce rosse mancanti sulla traversa.
Corretto: portale a colonnine con base di mattone e architrave, porta bianca, finestra sopra, due condizionatori, insegna INSIEME appesa, balcone lungo coi ricci e mensole, persiane verdi, riquadro colorato al posto del manifesto (solo colori), casa gialla di tre piani coi balconi rosa e i pannelli traforati; macelleria con saracinesca scura, insegna crema e rossa, pannello foto (solo toni di grigio), grate a listelli, portale con lunetta, finestra coi colori blu e arancio, porta crema, tenda verde, pannello "GUSTA", muro crema a sinistra e grigio a destra, persiane bianche con cimasa, ringhiera bianca, cantonali e cornicione, palazzina bianca a fasce rosse con persiane rosse.
Resta: la saracinesca sta a cavallo di due case del rilievo e si vede in due pezzi; lastre posate a rombi (manca il materiale); insegna sagomata a riccioli fatta dritta.

## Richieste al capo
1. **Marciapiedi del corso**: nelle foto 45, 46, 48, 49, 50, 56 sono a lastre beige chiaro (circa #d8c9b0) e gli angoli delle traverse in masselli rosso-rosa (circa #b98a86). Nel gioco sono grigi.
2. **Righe bianche di parcheggio** automatiche sul corso: nelle foto 42, 43, 45, 49, 51 non ci sono.
3. **Scalini automatici** (case.js): sempre crema. Serve una voce nella scheda, per esempio `gradini: '#5f625f'`.
4. **Corrimano inclinato** di tubo a due correnti (rosso, foto 42 e 44; scuro, 45 e 46): il pezzo `ring_tubi` e' dritto e ha cinque tubi.
5. **ring_palo**: in case.js `monta()` la scala `sy` vale solo se c'e' `sx`; cosi' i paletti dei balconi col parapetto basso restano alti un metro e spuntano. Aggirato con `tondo: .06`.
6. **Arco cieco liscio** senza la chiave scolpita di `arco_pietra` (foto 42 e 43): luce 2,9 m, altezza 6,3 m, cornice larga 35 cm a due gradini.
7. **Lastre posate a rombi** come materiale di muro (foto 50): lastre rosate circa 40x25 cm, girate di 45 gradi, giunti scuri.
8. **Croce verde grande** da farmacia (foto 46): braccia 1,1 m, spenta, verde scuro #1f6b45.
9. **Segnali**: il retro e' grigio scuro e grosso; nelle foto e' grigio chiaro e sottile.
10. **Pietre `conci`, `piastre` e `lastre`**: il disegno tira molto al giallo; per averle grigie bisogna dare una tinta azzurrina (#b3b2b8).
