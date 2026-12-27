# Registro 2: piazza De Gasperi, Corso Repubblica, piazza Vittorio Emanuele, Via Roma, gravina

Ogni foto e' stata confrontata pezzo per pezzo col gioco (`confronto.mjs`). Per ognuna: **diverso** = cosa non tornava, **fatto** = corretto e visto nel confronto, **resta** = cosa non e' stato fatto e perche'.

## Foto 8, 9, 10 e 6705, 6706 (piazza Vittorio Emanuele, imbocco del corso)
- **Diverso**: VisionOttica montata sulla casa sbagliata (433, dov'e' la sala slot); confini fra le case diversi da quelli della carta; palazzo ocra senza cappelli di pietra, balconi e pluviale; La Veneziana senza insegna crema, tenda, condizionatori, terrazza; Aleph senza pannelli neri e senza pergole; tre cassonetti invece di cinque; strisce pedonali che non ci sono; angolo del corso senza cartelli, tubi e telai; garage nero coperto dall'insegna grande della sala giochi; casa coi balconi ocra troppo bassa.
- **Fatto**: case 432, 433, 438 rifatte coi numeri 9210-9213 (altezze e larghezze prese dalle foto raddrizzate); 9200 rifatta; VisionOttica spostata nel palazzo ocra fra il portone rosso e la sala slot (insegna intatta, porta raggiungibile con `ingressi.mjs`); sala slot con insegna scura, cappottina rossa, saracinesca, palline; Aleph con pannelli neri, porta scura, scala con ringhiera, campitura gialla; due pergole bianche, tavoli neri e sedie ocra, vasi, banano, bidone nero; cinque cassonetti; lampioni a tre lanterne; lecci; angolo 909 con lesena, balcone a raggi, garage grigio, tubi verdi, due telai, senso vietato, frecce; 888 con balcone ocra, zoccolo di lastre rosate, pluviale bianco e ruggine. SALA GIOCHI resta (e' del gioco) ma sta nel portone nero, con insegna bassa.
- **Resta**: gradini larghi e terrazza rialzata davanti a VisionOttica (serve il terreno: richiesta 1); selciato a cubetti e corsia di lastre (scritti in `suoli`, si vedranno col suolo nuovo); auto parcheggiate; la tenda bianca della Veneziana e' piana; scritte dei telai generiche (niente marchi).
- Taratura della 9 rifatta: era girata di 8 gradi.

## Foto 5 (Porta dell'Orologio dal corso)
- **Diverso**: la casa a sinistra (Via Sansonetti 19), quella a destra e la torre fanno parte del modello `porta_orologio` in `risorse/`, che non posso toccare: due finestre rosa aperte e due porte arancioni invece di una porta marrone, una porta a vetri smerigliati, condizionatore, posta verde; torre piu' stretta e bassa del vero.
- **Fatto**: specchio stradale e cestino, via il lampione e i ciuffi in mezzo; lastre chiare in `suoli`.
- **Resta**: il modello (richiesta 2, con le misure).

## Foto 6, 7 (Corso Repubblica, Arte Oro)
- **Diverso**: lampione in primo piano che non c'e'; negozio di biciclette largo 4,4 m; muro di destra con portone, mensole e balcone inventati; mancavano rivestimento di lastre al 17, tende a cupola, portone ad arco coi vetri, presa d'aria, posta nera, grata, intonaco scrostato; balconi troppo bassi; ciuffi in strada.
- **Fatto**: tutto quanto sopra (case 396, 393, 907, 881, 892). Speed Bike spostato e ristretto sulla sua porta vera.
- **Resta**: la porta vera di Speed Bike e' una grata bianca con la scritta rossa sul muro: l'aspetto sta in attivita-facciate.js, fuori dalle voci che posso cambiare (richiesta 3). Lastricato: col suolo nuovo. Fili penzolanti: nel gioco sono tesi.

## Foto 29 (Via Mazzini)
- **Diverso**: persiana rossa enorme, garage verde, vasi e ciuffi in strada; mancavano balcone di cemento, persiane arancio, balconcini di vetro, sportelli, pluviali.
- **Fatto**: case 882, 872, 906, 851, 849, 845 rifatte sulle misure.
- **Resta**: auto parcheggiate e riga gialla (sono segnali a terra), traccia della vecchia scala sul muro.

## Foto 1, 2, 3, 4 (Piazza De Gasperi)
- **Diverso**: niente muretti in vista (erano addosso alle case); aranci tondi in fila perfetta; case di ovest tutte uguali, porte tutte mogano; nessuna antenna; casa a due piani col balcone mancante (779); serramenti di est troppo rossi e ringhiere nere; sotto la torre mancavano la fascia di calce chiara, la cornice, gli armadietti grigi; lampioni fuori posto; palazzo d'angolo 817 troppo basso.
- **Fatto**: sette muretti bassi di pietra nei posti misurati, col passaggio fra uno e l'altro; aranci bassi e larghi di misure diverse; case 737, 751, 767, 779, 760, 818, 812, 809, 817, 717, 719, 755, 734, 733, 761 ritoccate; antenne, parabola, comignolo alto e muretti sui tetti; lampioni spostati.
- **Resta**: verde degli aranci e del prato piu' acceso del vero (richiesta 5; per il prato c'e' `erba_secca` in `suoli`); lampioni bianchi col paralume giallo: veri = grigio acciaio, alti 6 m (richiesta 4); torre, lati della scalinata della chiesa (modelli: richieste 2 e 6); le case a est del vero stanno circa 1,5 m piu' in basso: nel gioco il terreno li' sale di piu' (richiesta 7).

## Foto 14, 87 (castello e retro della chiesa)
- **Diverso**: la casa bianca era un corpo solo; vera = corpo col balcone, torrino alto della scala, ala bassa coi coppi, scaletta coi fianchi rossi e ringhiera, persiane arancio col tettuccio; mancava il palo del parcheggio; lampione e panchine automatici davanti alla chiesa; persiane verdi in fondo; niente praticello.
- **Fatto**: 714 divisa in 9003, 9004, 9005; scaletta, vasi, palo; tolti gli oggetti automatici; lampione a due braccia; due lecci e un arancio a sinistra; persiane color legno.
- **Resta**: strisce gialle dei parcheggi (nel gioco solo bianche: richiesta 8), auto, asfalto crepato.

## Foto 15 (Via Cavalieri di Vittorio Veneto)
- **Diverso**: pietre grandi grigie, cima dritta, marciapiede sotto il muro.
- **Fatto**: muro bruno con sassi sporgenti in cima, striscia di roccia al piede, lampione a tre lanterne; marciapiede tolto in `suoli` (si vedra' col suolo nuovo).
- **Resta**: la superficie vera e' terra e tufo impastati, senza pietre leggibili: serve un materiale nuovo (richiesta 9).

## Foto 11 (palazzo del Mixo')
- **Corretto**: tapparelle color legno chiaro, condizionatori, finestre doppie (927, 924); casa 922 rifatta (due porte ad arco con scuri di legno, saracinesca, zoccolo rosato, parabola).
- **Resta**: marciapiede rosato (voce `suoli` scritta, serve suolo.py).

## Foto 12 (piazza della locomotiva) e 6704 (gufo)
- **Taratura** rifatta. **Corretto**: gradone di pietra chiara che scende verso est coi varchi, fioriere di cemento bianco, lecci al posto delle palle, tolte bacheca, edicola e cestino, lampioni curvi, casa delle informazioni 943 (fascia di conci, gradini, cimasa, balconi dritti, tabellone del Comune con la fascia chiara, tolto il cespuglio davanti al gufo), 951 piu' bassa, 886 grigia.
- **Resta**: 943 nella foto e' circa 3 m piu' larga verso ovest (la carta non lo permette); l'arco della porta ha la cornice bianca del modello (nella foto e' bruna e ribassata).

## Foto 13 e 62 (parco e locomotiva)
- **Taratura** della 13 rifatta. **Corretto**: case 455, 454, 449 (crema, scuri marroni, porta ad arco, balconi lunghi), 956 casetta bassa, 960 e 962 a due piani, palmetta, ulivo al suo posto, tolto il muretto davanti all'ulivo, pilastro, muretto con ringhiera scura, masso, cestino.
- **Resta**: respingente e scaldabinari della locomotiva (modello), cubo di pietra col cestino, cartelli blu della pista ciclabile, terra rossiccia e pista (voci `suoli`), prato secco. La conifera della 13 nella 62, piu' recente, non c'e': non messa.

## Foto 63 (dehors del Mixo')
- **Corretto**: due gazebo bruni, vasi neri, lampioni a tre lanterne, sedie bianche.
- **Resta**: telo beige arrotolato, graticci neri con fioriera, tavoli coperti dai teli neri (oggetti che non esistono).

## Foto 64, 65, 66 (Via Roma, incrocio)
- **Corretto**: palazzo salmone a tre piani 1400, 1401 e 1403 con travertino, balconi lunghi e pluviale rosso; TECNO POINT sul muro giusto; 910 e 921 bianche con marcapiano e cornici; aranci in aiuole basse; tombini; tolte edicola e bacheche.
- **Resta**: cartellone pubblicitario alto, strisce consumate, chiazze d'intonaco, asfalto di Via Roma (voce `suoli`).

## Foto 67, 68, 69 (Via Roma 20)
- **Corretto**: agenzia 1420 (cassoni grigi con insegna gialla, saracinesca, vetrine con gli annunci, risalti bordo'), IMMOBILIARE ACTIVA al suo posto; 1821 da palazzo verde di sei piani a casa bianca di due; 1814 bassa; vasi, cartello, paletti, cordolo, bambu'; niente strisce all'imbocco di Via Pisanelli; tolta la siepe.
- **Resta**: nella 68 i salici e le palme sono piu' lontani e scuri che nella foto.

## Foto 83, 84, 85 (Via Tateo)
- **Corretto**: caserma 1410 (arcone tondo, porta a vetri scura, insegna in cassone, targhe), 1412 terrazza con graticci verdi, 1417 vetrocemento; 1402 (porta marrone, insegna, gradini grigi, pensilina, porta con scuri bianchi, zoccolo di conci); 1405; rampicante con fioriera; 1369 con cantonali, 1379 rosa dietro, 1413; cartelli stradali; tolti cassonetto, lampione nero e i due tombini affondati nel marciapiede in pendenza.
- **Resta**: scala a chiocciola nera, strisce gialle dei parcheggi, freccia d'obbligo su base mobile.

## Foto 86 (Punto 3 e scalinata)
- **Corretto**: 726 con arcone ocra, balcone e panni; 728 a quattro piani; DISCOUNT piu' a sinistra; dracena in vaso; bidone giallo.
- **Resta**: porta del Punto 3 a vetri con tenda bianca (nel gioco e' scura), pini d'Aleppo alti in cima, scalinata piu' larga (modello), faro su palo.

## Foto 17 e 18 (gravina e viadotto da Via Lungogravina)
- **Taratura** nuova sui piloni del viadotto: macchina a (-333.1, -53.3), 4,4 m piu' a ovest di prima; piloni entro 6 pixel. Ora il viadotto cade dove sta nella foto.
- **Diverso**: ringhiera bassa e lontana, marciapiede con cordolo, niente verde oltre la ringhiera, palazzo di destra con un piano di troppo, muretto grigio, niente siepe.
- **Corretto**: ringhiera bianca a due correnti in piano su cordolo di cemento, dracena alta, due giovani, cespugli, albero folto a sinistra, olivastro, muretto di pietra incerta col cappello, siepe, palazzo 484 a tre piani con balconi lunghi e solette bianche.
- **Resta**: nel gioco il terreno al ciglio scende di 1-2 m, percio' il cordolo sembra un muro alto (vedi Richieste); marciapiede (voce `suoli`); l'albero di sinistra e' un leccio, piu' scuro e tondo di quello vero; il cespuglio gialloverde a sinistra della dracena si vede poco; il campo di terra bruna sotto.

## Foto 19 (sopra il ponte di Santo Stefano)
- **Taratura** con la quota: la macchina sta sul piano del viadotto (`h` 35.45 sopra il fondo della gravina), a (-356.6, -198.9), girata di 6 gradi.
- **Confronto**: muro di mattoni, pilastrini di pietra, copertina e staccionata a due correnti ci sono gia' nel modello e coincidono in altezza.
- **Resta** (modello): legno della staccionata troppo scuro (vero: grigio slavato, con scarpe di metallo grigio), mattoni e pietra anneriti con muschio, ghiaia piu' grigia, erba al piede; il palazzo a balconi gialli a sinistra non si vede dietro.

## Foto 20 (Via Lungogravina)
- **Taratura** nuova: (-357.05, -12.2), direzione 267.3.
- **Diverso**: palazzina rosa di quattro piani troppo vicina, villetta con cassone rosso e muro alto davanti, ringhiera gialla con armadio.
- **Corretto**: palazzina rosa (casa 9300, al posto della 166) a tre piani piu' terrazza con ringhiera, piu' indietro, balconi lunghi che girano l'angolo, colonna delle scale 9301, condizionatori, inferriate, muretto rosa; villetta 9961 di pietra chiara con gronda bianca, setti bianchi fra le tegole, due finestre ad arco e porta al loro posto, muretto bianco con ringhiera, pilastri, cancelletto; antenna alta (9302); palo della luce; pino.
- **Resta**: tegole rosa invece che rosse (il colore del tetto non si puo' scegliere), balconi bordo' al margine sinistro (casa 177, zona XS), marciapiede (voce `suoli`), traliccio dell'antenna semplificato.

## Foto 95 (santuario di notte)
- **Taratura** nuova: (-237, -721), direzione 354. La posizione della foto cadeva dentro la chiesa.
- **Corretto**: muretto di pietra chiara lungo lo steccato, alberi scuri oltre lo steccato.
- **Resta** (modello): conci tutti di colore diverso (veri: tinta unita, chiara), porte troppo arancio (vere: legno bruno), fregi in piu' accanto alla porta, luci gialle invece che bianche; pavimento a lastre grandi chiare senza giunti scuri.

## Foto 16, 96, 97 (interni)
- Senza direzione: guardate a occhio. **Non fatte**: il castello e la chiesa rupestre di Pendice Est nel gioco non hanno un interno (vedi Richieste).

## Foto 6703 (cuore sulla vecchia stazione)
- **Corretto**: cuore accostato alla porta come nella foto. Lampione, insegna blu, finestre e porta gia' giusti.
- **Resta** (modello): cuore piu' piccolo del vero (serve circa 2,4 m), bacheche sul muro di mattoni, fascia bassa piu' rosata, porta a grata verde scuro.

## Richieste al capo
1. **Terreno**: terrazza davanti a VisionOttica (x da -225 a -222, z da -232 a -237.5) alta circa 0,9 m, 4 gradini larghi di pietra chiara verso est, 0,6 m alla sala slot, 0,2 m all'Aleph.
2. **Modello `porta_orologio`**, casa a sinistra (781/6, larga 6,03): porta marrone '#8a4433' x 2.05 l 1.15 h 2.8 con sopraluce; porta a vetri '#b05a44' x 5.2 l 1 h 2.45 base .3 con gradino; condizionatore x 2.4 y 3.5; posta verde x 4.2 y 1.3; finestrino x .4 y 2; targa x 5.55 y 2.95; bianco vivo da x 4.55, prima crema '#f3ecdf'; cornice y 5.2-5.7. Casa a destra (781/9, larga 6,12): crema '#ecdfc6', porta '#8f4528' x 3.2 l .85 h 2.2 base .58 su 3 scalini, tettoia curva x 2.5 y 3-3.2, finestrino rosso x 1.05 y 2.35, finestra x 1.65 y 5.6-6.5, contatore x 4.15 y 1.6, zoccolo di lastre fino a .75. Torre piu' grigia, larga e alta, arco piu' grande (foto 3, 5).
3. **SPEED BIKE** (`attivita-facciate.js`): niente vetrine bordeaux; porta a grata bianca l 1 e scritta rossa su fondo bianco l 1.9 h .8 a y 2.9.
4. **Lampioni**: `lampione_due_lanterne` grigio acciaio alto 6 m; `lampione_tre_lanterne` nero invece che verde (foto 63, 66, 6703).
5. **Verde**: aranci, lecci e prato piu' accesi del vero (foto 1, 2, 4); prato secco giallastro nel parco (foto 13).
6. **Chiesa madre**: scalinata con fianchi bassi di pietra.
7. **Terreno**: a est di Piazza De Gasperi (case 812, 809, 818, 717) circa 1,5 m piu' basso.
8. **Strisce gialle** per i parcheggi (foto 83).
9. **Materiale** per muri di terra e tufo impastato, senza sassi in rilievo (foto 15).
10. **Rifare il suolo** (`suolo.py`, `esporta.py`): voci nuove per Via Roma, pista del parco, marciapiedi, terra sotto l'ulivo, Via Cavalieri di Vittorio Veneto, Via Lungogravina.
11. **Locomotiva**: respingente e scaldabinari in coda.
12. **Oggetti nuovi**: cartelli blu della pista ciclabile, graticcio nero con fioriera 1.1 x 1.7, telo beige arrotolato, tavolo coperto da telo nero, cubo di pietra .9 con cestino, cartellone alto 8-10 m, scala a chiocciola nera, freccia d'obbligo su base mobile, porta ad arco ribassato senza cornice, antenna a traliccio alta 11 m.
13. **Terreno, ciglio di Via Lungogravina** (foto 17, 18): piano a quota 20,1 fino alla linea (-328.7,-60) (-331.4,-59) (-334.6,-56.2) (-337.4,-52.8) (-338,-48.4); poi in `zona-rm.js` portare tutte le altezze di `BELVEDERE` a .25.
14. **TECNO POINT**: negozio di telefonia, insegna rossa e viola senza logo, grate aperte ai lati.
15. **Tetti a coppi**: poter scegliere il colore (villetta della 20: rosso mattone '#a5483c').
16. **Viadotto** (foto 19): legno grigio slavato, scarpe di metallo, mattoni e pietra piu' anneriti, erba al piede. **Santuario** (foto 95): conci di tinta unita, porte di legno bruno, luci bianche, lastre chiare. **Stazione** (foto 6703): cuore alto 2,4 m, bacheche, porta a grata verde.
17. **Scalinata** di Via Garibaldi piu' larga (foto 86).
18. **Tombini**: il modello non segue la pendenza e affonda per meta' (foto 85).
19. **Interni** (foto 16, 96, 97): loggiato del castello con archi e finestre dagli infissi scuri; chiesa rupestre con abside ad arco, nicchie, porte murate a conci e bancone di roccia (circa x -247, z -568).
