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
