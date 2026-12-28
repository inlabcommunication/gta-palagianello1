# New Life Palagianello — resoconto dell'aggiornamento

> Questo rapporto descrive la versione consegnata (`e61a526`). I lavori venuti dopo, ancora in corso, sono in [PASSAGGIO.md](PASSAGGIO.md).

## 0. Schermo nero e stabilità (dicembre 2026)

### Cause trovate provocandole apposta
Ogni guasto è stato riprodotto con `strumenti/prove/nero.mjs` sulla versione di prima e su quella nuova.

| Che cosa succedeva | Prima | Adesso |
|---|---|---|
| Una scena o un dialogo inquadrato parte mentre si passa da una porta: la telecamera resta fuori ma disegna solo le stanze | **nero totale, non passa più** | si vede sempre il posto in cui sta la telecamera |
| Telecamera rimasta sullo strato delle stanze | nero totale, non passa più | si corregge al fotogramma dopo |
| Un guasto mentre si esce da un negozio | quasi nero, restava così | si torna in strada |
| Posizione o telecamera con numeri rotti | quasi nero, restava così | rimesse all'ultimo punto buono |
| Un errore in un pezzo di base (veicoli, fisica…) | immagine ferma | il resto del gioco va avanti |
| La scheda grafica si spegne (contesto WebGL perso) | si ricaricava **tutta** la pagina | si riaccende sul posto; soldi, posto, auto e negozio restano |
| Copertina scura quando si comincia o si riprende | nera, senza scritte | foto, scritta e barra |
| Apertura del sito | fondo nero finché non arrivava il programma | foto del paese da subito |

**Che cosa non è dimostrato**: quale di queste sia capitata sul dispositivo di chi ha segnalato il problema. Ora il gioco tiene un registro (Impostazioni → Diagnosi → Scarica il registro) che lo dice.

### Caricamento
- Prima si carica la zona del giocatore (260 m); gli altri luoghi due alla volta, dal più vicino, a gioco cominciato. I suoni dopo.
- La barra conta i byte arrivati davvero e i passi di costruzione.
- Telefono simulato a 10 Mbit: da 39,7 a 31,9 secondi, una misura per versione. Il disegno lo faceva il processore: su un telefono vero i secondi sono diversi.
- Il lavoro più pesante era la griglia dei suoli, rifatta 2.450 volte per 840 riquadri. Ora si tiene da parte; il risultato è identico su 7,9 milioni di punti.
- `TEMPI()` nella console dice quanto ha impiegato ogni parte.
- Qualità grafica e modelli non sono cambiati.

### Rete di sicurezza
`app/gioco/salvagente.js` (posizione, telecamera, luce, veli, schermo nero), `app/motore/rinasci.js` (riaccensione), `app/motore/diario.js` (registro), `app/interfaccia/diagnosi.js` (pannello: F8, `?diagnosi`, Impostazioni). Se un effetto grafico si guasta si spegne solo quello, per un po'. Se la grafica non si riaccende, o ricade entro 90 secondi, si ricarica la pagina e si riprende da dove si era.

### Prove
Tutte **simulate**, in un browser senza scheda grafica. **Nessuna su telefoni o PC veri.**

- **Partita di 32 minuti** (versione telefono, qualità bassa): guida, auto, tutti i negozi, notte, pioggia, arresti, sconfitte, sonno e una caduta della grafica. La pagina non si è mai ricaricata e non ci sono stati errori. La grafica è stata riaccesa in 4,7 secondi. Le foto scure trovate erano dissolvenze di porte, arresto, sconfitta e sonno: la scena 3D sotto era illuminata.
- Immagini in memoria stabili (circa 335). Gli oggetti grafici salgono da 210 a 1.423, sempre più piano. Ripetendo le stesse azioni (auto, negozi visitati di nuovo, spostamenti, sonno) non crescono in modo apprezzabile. Da tenere d'occhio nelle sessioni molto lunghe.
- Caduta della grafica: a piedi (bassa, media, alta), in auto, dentro un negozio, due volte di fila e senza ritorno.
- `gente` segnala a volte pochi passanti a una certa ora: succede anche con la versione di prima, è una soglia casuale della prova.

### Terra, case e persone nere sotto un cielo normale
Caso fotografato dal titolare su PC e riprodotto uguale mettendo numeri impossibili (NaN) nella luce d'ambiente: tutto ciò che prende luce diventa nero e non torna. Il calcolo del cielo elevava a potenza valori che per arrotondamento potevano essere negativi: il risultato dipende dalla scheda grafica. Non è stato possibile vedere nascere il numero impossibile sulla scheda del titolare.
- Il calcolo non può più dare numeri impossibili; ogni luce nuova si controlla e, se è rotta, si tiene l'ultima buona o una luce semplice.
- L'occhio del salvagente riconosce «terra nera, cielo normale» e rimedia da solo.
- Immagini dei materiali lette un quadrato alla volta e ricontrollate; immagini ed edifici persi per la rete si richiedono (prima una volta sola).
- Prova: `strumenti/prove/terra.mjs`.

### Giro libero da ospite
Da ospite non partono missioni, telefonate o incontri. Parlando con chi sta nei negozi si può chiedere un lavoretto (`app/gioco/lavoretti.js`): si lavora e basta (4, 6 o 9 €), oppure si mettono 5, 10 o 20 € per il materiale, che tornano con un guadagno se il lavoro riesce e si perdono se va male. La storia resta in «Nuova partita». Prova: `strumenti/prove/ospite.mjs`.

## 1. Che cosa c'è
**Il paese vero.** Palagianello in scala 1:1 dalla carta della Regione Puglia: 3.322 case, 109 vie coi loro nomi, oltre 20 km di strade, 2.186 alberi più gli uliveti, gravina, viadotto, ferrovia, campagna fino alla Masseria Sacramento. Giorno e notte, lampioni, finestre accese, pioggia ogni tanto, il treno regionale che passa sul viadotto.

**Muoversi come in GTA.** Camminare, correre, scattare, saltare, scavalcare i muretti; pugni, calci, parate, K.O. e arresto al rallentatore; salire, guidare, **rubare** qualunque mezzo; traffico, passanti che reagiscono; Carabinieri con stelle, inseguimenti, posti di blocco, arresto. Tastiera e mouse, dita sul telefono, controller.

**Mezzi (16).** Maggiolina rossa senza tetto davanti al Mixò, Milwaukee Custom (la moto) lì vicino, Stoccarda Turbo e Toro Furioso **rare** (una alla volta, dopo 6–20 minuti, poi ogni 15–25), cinquecento, utilitarie, berlina, suv, furgone, Ape, Vespa, bicicletta, gazzella dei Carabinieri. Benzina, danni, officina, colori, acquisto, garage.

**Attività dei clienti (15 giochi).** Mixò (caffè, barman), VisionOttica Capone (occhiali), Arte Oro (cesello), DIRAM (ricambi), **Sublime Tentazione (torte e pasticcini)**, **Paresteta (l'ordine del salone, con cambio del colore dei capelli)**, Masseria Sacramento (cucina, cena), Pala Padel, consegne, gara, foto, oggetti smarriti, rigori. Ogni locale ha la sua facciata al civico giusto e l'interno in cui si entra.

**Storia.** 10 capitoli con Nico come guida; apertura dall'alto sul paese; creazione del personaggio; ospite; bisogni, abilità, amicizie; telefono con le app; mappa col percorso; radio; si salva dormendo alla Masseria.

## 2. Difetti corretti
**Quelli segnalati da te**
- Auto che attraversavano alberi e muri: ora tutto è solido (case, alberi, pali, panchine, auto, persone). Provato a 80–120 km/h contro ogni tipo di ostacolo.
- Paese che sembrava vuoto e luoghi che non combaciavano: rifatto sulla carta vera, coi locali al loro civico.
- Non si risaliva sull'auto dopo averla lasciata: ora si sale sempre, dal lato libero.
- Schermo nero all'improvviso: il gioco occupava troppa memoria della scheda grafica e il telefono la chiudeva. Ora sul telefono ne usa circa la metà (da 670 a 365 MB al massimo, stima). Se il telefono la chiude lo stesso, il gioco si riapre da solo dove eri, con la grafica più leggera. In più è stato tolto un lampo nero che capitava quando il gioco cambiava risoluzione da solo, e nessuna schermata nera può restare su più di 15 secondi.
- Retromarcia: il pulsante del freno da fermi diventa RETRO e fa marcia indietro; si può anche tirare indietro la levetta. Provato su berlina, Ape, SUV e col muso contro un muro.
- Telefono del gioco: ora riempie quasi tutto lo schermo del cellulare, e sul PC è molto più grande.
- Telefono del gioco che non si sapeva come chiudere: ora c'è una X bianca in alto a destra in ogni schermata, e si chiude anche toccando fuori. La stessa X c'è negli elenchi dell'officina, dove dalla scelta del colore col dito non si poteva tornare indietro senza comprare.

**Trovati nella revisione**
- Persone: camminavano sollevate da terra di 8–28 cm; sui telefoni si muovevano a scatti; comparivano davanti agli occhi; petto sbagliato su tre uomini; Nico di profilo sembrava avere una gran pancia (era la felpa).
- Mezzi e persone sembravano un poco sollevati: l'ombra delle auto era bucata e mancava lo scuro sotto le ruote. Ora ogni mezzo e ogni persona ha la sua ombra di contatto, anche di notte e in qualità bassa.
- Le auto tranquille fumavano a ogni partenza: ora il fumo si vede solo in derapata, col freno a mano o coi motori potenti.
- Moto: chi guidava stava piegato sul manubrio. Ora sulla Vespa si sta dritti, sulla Milwaukee Custom con braccia tese e piedi avanti; il cavalletto si alza quando si parte.
- Telefono: i vigneti verso la Masseria caricavano fino a 24.000 piante. Ora si disegnano a pezzi di filare: circa cinque volte meno lavoro, stesso aspetto. Meno memoria occupata dalle immagini.
- Botte: K.O. senza colpo, pugni che non arrivavano, telecamera dentro i muri.
- Carabinieri: gazzelle incastrate o che non arrivavano.
- Storia: sette punti in cui ci si bloccava (consegna al Comune, gara, arrivo alla Masseria, padel, tasto per salire sull'auto giusta, ripresa dopo una sconfitta, auto della missione ammucchiate).
- Navigatore: finiva 240 metri prima della Masseria. Ora conosce la strada bianca vera e arriva al parcheggio.
- Locali: la prima entrata a Sublime è passata da 17,6 a 3,9 secondi sul computer di prova (sul telefono non è misurata); puntata restituita se si annulla; colore dei capelli che non si vedeva su Nico.
- Campagna dall'alto: era una macchia sfocata, ora ha campi, filari e strade.

## 3. File principali
`app/` (tutto il gioco nuovo), `risorse/` (modelli, suoni, mappa), `strumenti/` (generazione e prove), `crediti/`, `README.md`, `PROGETTO.md`. Il vecchio prototipo resta in `src/`, non toccato.

## 4. Provvisorio
- Insegne, interni, prodotti e frasi dei negozi: inventati nello stile, senza loghi ufficiali. Serve il via libera di ogni cliente.
- Volti generici, anche Nico. Castello, chiese, Comune, stazione: pianta vera, altezze e facciate ricostruite.
- Locomotiva: modello simile, non quello esatto. Bicicletta: non pedala. Uniformi generiche.
- Eventi del paese e prezzi: di fantasia.
- I personaggi non muovono la bocca quando parlano; correndo, i piedi scivolano un poco.
- Treno, tromba e pioggia: suoni costruiti al computer. Passanti e auto non reagiscono alla pioggia.
- Paresteta e Sublime Tentazione: facciata, interno e gioco sono inventati, il nome e l'indirizzo sono veri.
- InLab non è sulla mappa: manca l'indirizzo.

## 5. Modelli 3D che mancano
Volti somiglianti di Nico e dei titolari (con liberatoria), loghi e insegne ufficiali, Comune e castello fatti da fotografie, locomotiva esatta.

## 6. Cose esterne usate
Three.js, Rapier (fisica), N8AO (ombre), meshoptimizer: codice libero, già dentro il gioco. A gioco acceso non si collega a niente. Dati e modelli presi da altri: elenco completo in "Crediti" e in `crediti/`.

## 7. Prove fatte
Fatte il 24 dicembre 2026, da programmi che giocano davvero il gioco e controllano il risultato.

| Prova | Esito |
|---|---|
| Schianti a 80–120 km/h contro alberi, muri, pali, panchine, auto | niente attraversato |
| Storia dall'inizio alla fine, in 4 modi (ospite, personaggio nuovo, con gli amici, salvataggio vecchio) | 10 capitoli su 10 |
| 9 giochi nei locali: vinti, persi e annullati | tutti a posto, soldi giusti |
| 6 attività all'aperto (padel, consegne, gara, foto, oggetti, rigori) e garage: portati a termine | tutti a posto |
| 8 interni: entrare, girare, uscire | tutti a posto |
| 42 ingressi raggiungibili a piedi dalla strada, parcheggio della Masseria in auto | 42 su 42 |
| Traffico: passante o auto fermi in mezzo alla strada | 0 investiti, le auto si fermano |
| Carabinieri: arrivo, inseguimento, arresto | a posto |
| Gente in piazza, corsa, rissa, furto d'auto | a posto; 0 passanti bloccati in 4 giri |
| Partita dal telefono, solo col dito: caffè, consegna, guida di 2,6 km fino alla Masseria, 5 attività all'aperto | completata, nessun errore |
| Partita da PC con tastiera e mouse | completata, nessun errore |
| Menu, mappa, telefono, salvataggi su 3 schermi (telefono dritto e girato, PC) | a posto |
| Limiti delle schede grafiche dei telefoni, qualità bassa, media e alta | dentro i limiti |
| Schermo nero provocato apposta 4 volte: a piedi, in auto, dentro un negozio, gioco chiuso dal telefono | riparte da dove eri |
| Retromarcia col dito, telefono dritto e girato | a posto |
| X del telefono e tocco fuori, con telefono dritto, girato e PC; X negli elenchi dell'officina (25 dicembre) | si torna sempre a giocare, niente pagato |

Dopo le prove della storia, dei giochi e degli urti ho cambiato solo il passo dei passanti, e l'ho riprovato.

Non provato: telefoni veri, schede grafiche vere, persone vere ai comandi. Le prove girano su un computer senza scheda video.

## 8. Problemi aperti
- Capitolo 9 (fuga) e capitolo 10 (viaggio col furgone): completati solo dalla prova veloce, che salta la guida. Mai guidati per intero.
- Picchiare la gente nelle strade strette porta quasi subito all'arresto: può sembrare troppo severo.
- Di notte, tra l'una e le tre, in giro ci sono da 1 a 8 persone. Di giorno, in qualche punto, per alcuni secondi se ne vedono poche.
- I percorsi a piedi ogni tanto cominciano con uno o due metri avanti e indietro.
- Una striscia di sentiero attraversa il campo da calcio vicino a una porta.
- In qualità bassa i prati lontani, visti dall'alto, sembrano marroni.
- Qualità alta provata poco.
- Suoni: controllati dai programmi (volume, durata), mai ascoltati da una persona.
- Memoria video stimata sul telefono: al massimo circa 365 MB. I telefoni vecchi possono faticare. La cura per lo schermo nero va confermata su un telefono vero.

## 9. Che cosa serve per andare avanti
- **Nome:** dal 28 dicembre 2026 il gioco si chiama New Life (si cambia in un file solo, `app/nome.js`).
- **Account online, classifiche, statistiche:** non esistono e il gioco non finge di averli. Servono server, dominio, informativa privacy.
