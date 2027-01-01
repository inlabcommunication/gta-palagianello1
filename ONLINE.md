# Modalità condivisa "In paese" (in attesa)

La prima parte (account con Google, copia della partita, classifica di tutti gli iscritti) è fatta: sta in `app/online/`, descritta in `PROGETTO.md`. Quello che segue, cioè vedersi e parlarsi in paese, è deciso ma fermo: niente di questo esiste ancora nel gioco.

OBIETTIVO
Aggiungi a New Life la modalità condivisa "In paese": i giocatori veri si vedono, si trovano, si parlano e si sfidano nella stessa Palagianello. Usa Firebase (Authentication con Google + Realtime Database, europe-west1). Non rifare i sistemi che già funzionano: storia, missioni, telefono, minimappa, salvataggi, character creator. La storia deve funzionare anche senza internet o con Firebase spento.

1. DUE STATI, UN SOLO PAESE
- STORIA: missioni, lavori, minigiochi, interni privati. Sono invisibile agli altri e non li vedo.
- IN PAESE: giro libero. Vedo gli altri e loro vedono me.
- Passaggio automatico: quando parte una missione svanisco in mezzo secondo, quando finisce ricompaio dove sono.
- Gli altri leggono solo lo stato: "In paese", "In missione", "Sta giocando a biliardo", "Offline". Mai quale missione.
- Opzione: visibile a tutti / solo amici / invisibile.

2. CHI VEDO IN GIRO
- Online: personaggio con il suo aspetto, nome sopra la testa e pallino verde. Cammina, guida, fa gesti.
- Amici offline: fermi nell'ultimo luogo pubblico, nome grigio e scritta "offline". Massimo 10. Non si muovono e non rispondono, si può lasciare un messaggio.
- I passanti del gioco restano senza nome. Mai giocatori, numeri o messaggi inventati.
- Massimo 20 giocatori visibili, i più vicini. Se c'è più gente, "piazze" parallele con gli amici nella stessa.

3. CHI È ONLINE
- App "Online" nel telefono: tutti i giocatori collegati in quel momento, anche lontani, con nome, faccia, livello e stato. In alto il numero vero. Prima gli amici, poi gli altri, poi gli amici offline in grigio.
- Se non c'è nessuno: "Adesso non c'è nessuno online".
- Toccando un nome: Messaggio, Sfida, Condividi posizione, Aggiungi amico, Blocca, Segnala.
- Chi è invisibile non compare. L'amicizia va sempre accettata.

4. MESSAGGI DAL TELEFONO (a distanza)
- Si scrive a chiunque sia online, anche se non lo vedo. Conversazioni salvate, con notifica dentro il gioco.
- Frasi veloci: "Dove stai?", "Vieni in piazza", "Facciamo una sfida?".
- Il primo messaggio di uno sconosciuto arriva come "richiesta": accetto, ignoro o blocco. Finché non accetto può mandarne uno solo.
- A chi è in missione arriva senza interrompere. A un amico offline resta in attesa.

5. PARLA (di persona)
- A meno di 4 metri compare "Parla". L'altro accetta e i personaggi si girano uno verso l'altro.
- Chat diversa da quella del telefono: fumetti sopra la testa visibili solo ai due, più gesti (saluto, stretta di mano, risata). Finisce quando uno si allontana e non resta salvata.
- Da qui si può anche sfidare o aggiungere come amico.

6. REGOLE PER LE DUE CHAT
- Solo testo, massimo 200 caratteri, uno al secondo. Niente link né foto. Filtro parolacce e numeri di telefono.
- "Blocca" e "Segnala" sempre visibili. Chi è bloccato non mi vede, non mi scrive e non sa dove sono. Niente chat vocale per ora.

7. CONDIVIDI POSIZIONE E STRADA PER INCONTRARSI
- Pulsante "Condividi posizione" nella chat del telefono, nella scheda del giocatore e sulla mappa grande. Scelgo con chi e per quanto: 10 minuti, 1 ora, finché non la spengo.
- All'altro arriva "Nico è in piazza, vicino alla locomotiva" con una piccola mappa e il pulsante "Raggiungi".
- "Raggiungi" disegna la strada su minimappa e mappa grande con i metri che mancano: a piedi la più corta, in auto con i sensi unici. Si aggiorna ogni 3 secondi se l'amico si sposta.
- "Incontriamoci a metà": il gioco propone un luogo conosciuto fra i due e la strada esce a tutti e due.
- A meno di 15 metri: "Hai trovato Nico!" e una freccia sopra la sua testa. A meno di 4 metri: "Parla".
- In alto resta il simbolo "Posizione condivisa": toccandolo si spegne.
- Se entra in missione resta l'ultimo punto con "In missione". Se va offline la strada si chiude con un avviso.
- È la posizione del personaggio nel gioco, MAI quella vera del telefono. Non chiedere mai il permesso GPS.

8. SFIDE FRA GIOCATORI VERI
- Padel, biliardo, biliardino, freccette, briscola, gara in auto. Usa i giochi esistenti, con una persona vera al posto del computer.
- Si lancia dal telefono, da "Parla" o sedendosi al tavolo ("Aspetta uno sfidante"). L'altro ha 30 secondi per accettare, poi "Raggiungi il Mixò" oppure "Vai subito".
- Durante la sfida i due spariscono dal paese condiviso, alla fine ricompaiono.
- Prima i giochi a turni: biliardo, freccette, briscola. Poi quelli in tempo reale: biliardino, padel, gara. Per questi misura il ritardo con Firebase; se non è giocabile usa WebRTC fra i due giocatori, con Firebase solo per farli incontrare. Dimmi i costi prima di aggiungere altri servizi.
- Se uno perde la connessione si aspettano 20 secondi, poi la partita finisce senza penalità per chi resta.
- Alla fine: risultato confermato da tutti e due i giochi, rivincita, classifica fra amici. Si vincono punti e popolarità, niente scommesse o scambi di soldi e oggetti. Niente botte o furti fra giocatori veri.

9. SALVATAGGI
- La partita (soldi, livello, missioni, auto, casa, oggetti) si salva solo: 1) completando una missione; 2) dormendo alla Masseria Sacramento, gratis; 3) dormendo al B&B Il Cocchiere, pagando Gaudenzio 15 € del gioco.
- Se chiudo senza salvare torno all'ultimo salvataggio. Uscendo dal menu avvisa che ci sono progressi non salvati.
- Con l'account si salva sul telefono e online. Senza internet si salva sul telefono e parte appena torna la rete.
- Se le due partite sono diverse chiedi quale tenere, mostrando data, livello e soldi. Mai cancellare da soli. Al primo accesso la partita già fatta si carica nell'account.
- Amici, messaggi, blocchi e risultati delle sfide si salvano subito.
- L'ospite gioca la storia, non salva e non entra nella modalità condivisa.

10. TECNICA
- Realtime Database: profili/{uid}, salvataggi/{uid}, presenza/{uid} (con onDisconnect), piazze/{id}/{uid}, amici/{uid}/{altro}, richieste/{uid}/{altro}, blocchi/{uid}/{altro}, chat/{idCoppia}/{messaggio}, posizioni/{uid}/{altro}, sfide/{id}, segnalazioni/{id}.
- Posizione inviata massimo 5 volte al secondo se ci si muove, mai da fermi; meno spesso se nessuno è vicino. Dati corti e arrotondati, movimento interpolato, ascolto solo della propria piazza.
- Limiti del piano gratuito: 100 collegati insieme e 10 GB di traffico al mese. Misura il consumo per ora di gioco e dimmelo. Se è pieno avvisa e lascia giocare da soli. Non passare al piano a pagamento senza il mio ok.
- Le notifiche arrivano solo a gioco aperto: a gioco chiuso serve il piano a consumo, non farlo adesso.
- Fluido su iPhone: chi è lontano usa il modello leggero.

11. SICUREZZA E PRIVACY
- Regole del database chiuse: ognuno scrive solo i propri dati, una chat la leggono solo i due partecipanti, la posizione solo chi è stato scelto, i blocchi valgono nelle regole e non solo a schermo. Controlla lunghezza e formato di ogni dato.
- Nel codice va solo firebaseConfig. Mai password, chiavi private o service account.
- Mostra solo il nome scelto nel gioco, mai email o nome dell'account Google.
- Pulsante "Elimina account e dati". Pagina privacy ed età minima prima di aprire a tutti.

12. COME LAVORARE
- Codice nuovo in app/online/, collegato in pochi punti. I salvataggi passano da app/gioco/salvataggio.js. Prima di toccare i file controlla se un'altra chat li sta modificando.
- Fasi: 1) account e salvataggi, 2) vedersi ed elenco online, 3) messaggi e posizione, 4) parla, 5) sfide a turni, 6) sfide in tempo reale. Mostrami ogni fase prima della successiva.
- Prove con due giocatori veri in due finestre: si vedono, si scrivono, si raggiungono, si parlano, si sfidano; uno entra in missione e sparisce, torna e ricompare, chiude e va offline, blocca l'altro.
- Non dichiarare funzionante ciò che non è stato provato. Non pubblicare senza il mio ok.
