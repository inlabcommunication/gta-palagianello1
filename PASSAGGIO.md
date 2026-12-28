# Passaggio di consegne — New Life Palagianello

Per chi riprende il lavoro in un'altra chat. Leggi questo file per primo, poi `PROGETTO.md` (come è fatto il gioco, regole, formato delle schede) e `RAPPORTO.md` (cosa c'è, cosa è provato, cosa è provvisorio). Situazione al 24 dicembre 2026.

## 1. Dove sta tutto
- Codice: repository GitHub **`inlabcommunication/gta-palagianello1`** (fino al 24 dicembre 2026 si chiamava `chatbotai`: il vecchio nome rimanda da solo al nuovo), ramo **`claude/brave-newton-2a3c8p`**, cartella `game/`. Su `main` il gioco nuovo non c'è: parti sempre dal ramo. I comandi di questa guida si lanciano dalla cartella del gioco, quella con `package.json` e questo file.
- Il resto del repository (`api/`, `src/`, `vercel.json`, `firestore.rules`) è un'altra app dell'utente, in linea su Vercel: non toccarla.
- **Il repository è pubblico**: mai metterci foto dell'utente, dati personali, password, chiavi, nomi di titolari senza il loro consenso.
- La cartella `game/` funziona anche da sola: se l'utente vuole un repository solo per il gioco basta copiarla (dal sito di GitHub si caricano al massimo 100 file per volta e 25 MB per file; i file del gioco sono circa 740).
- Ultima versione consegnata all'utente: commit `e61a526` (schermo nero, retromarcia, telefono più grande). Tutto quello che c'è dopo è il "paese vero": **non ancora consegnato e non ancora riprovato per intero**.
- Il gioco si prova in una pagina privata (artifact) dell'account che l'ha creata. Da un altro account quella pagina non si può aggiornare: se ne crea una nuova (punto 8).

## 2. Con chi lavori
L'utente è italiano, ha un'agenzia di comunicazione a cui il gioco fa pubblicità insieme ai negozi clienti; "Nico" è il protagonista. Scrivi in italiano, frasi semplici e corte, niente gergo. Ama vedere immagini: mandagli coppie "tua foto / gioco". Di' sempre con precisione cosa è provato e cosa no. Prova quasi certamente su un iPhone grande.

Vuole: realismo, persone vere, movimenti alla GTA, guida libera, auto da rubare, botte, il paese vero riconoscibile a colpo d'occhio. Non vuole: forme cubiche, pupazzi, cartoni, aspetto finto, paese vuoto, cose che si attraversano.

## 3. Cosa ha chiesto, in ordine
1. **Il paese deve somigliare alle sue 103 foto**, restando realistico (vie, case, esterno dei negozi, a partire da VisionOttica Capone). È il lavoro grosso in corso: punto 5.
2. **Le macchine**: ha scritto di guardare che macchine ci sono nel gioco, probabilmente non lo convincono. Fotografa tutti i 16 mezzi dentro il gioco vero (`risorse/auto/indice.json`), giudicali, migliora i più deboli, mostraglieli. Non ancora iniziato. Restano come vuole lui: Maggiolina rossa cabrio in piazza, `sportiva` e `toro` rarissime, moto custom vicino al Mixò. Forme riconoscibili, nomi di fantasia, niente marchi.
3. **Interni dei negozi**: manderà foto dell'interno; quando arrivano, rifare `app/mondo/stanze-locali.js` (oggi le stanze sono più larghe delle facciate nuove).
4. **Schermo nero** mentre si cammina, **retromarcia**, **telefono in gioco troppo piccolo**: corretti e consegnati in `e61a526`, aspettano la sua conferma su un telefono vero. Se lo schermo nero torna: texture compresse per la GPU e qualità di partenza più bassa sui telefoni (la causa era la memoria video dell'iPhone).

Chiesto prima e ancora valido: storia con salvataggi vecchi che si aprono ancora; menù con crea personaggio, continua, "Gioca come ospite" (l'ospite è Nico, niente progressi permanenti), impostazioni, crediti; si salva solo dormendo alla Masseria Sacramento; 10 capitoli; attività ripetibili con puntata di 1 € finto; bisogni, abilità, relazioni; acquisto, garage, benzina, danni, riparazioni; tre livelli di qualità. Mai password in chiaro, mai finti accessi presentati come veri.

## 4. Ripartire
```
bash strumenti/lavoro/prepara.sh /percorso/dello/zip-foto.zip
```
Installa le librerie, crea il Python (`/tmp/gta/ov/bin/python`: numpy, scipy, shapely, pillow), apre i dati della carta e mette le foto in `foto_utente/` (ignorata da git). Le foto le ha l'utente: se non le ha allegate, chiedigliele, senza non si può fare il punto 5. Poi:

| Cosa | Comando (dalla cartella del gioco) |
|---|---|
| Costruire il gioco | `node build.mjs` → `dist/sito/` |
| Controllare le schede delle case | `node strumenti/prove/schede.mjs tutte` |
| Foto vera a sinistra, gioco a destra | `node strumenti/prove/confronto.mjs 42,43 /tmp/gta/prova '{"ora":11,"q":"media"}'` |
| Pianta con numeri di casa e muro | `$PY -I strumenti/mondo/mappina.py out.png x0 z0 x1 z1 16 muri` |
| Misurare una facciata sulla foto | `$PY -I strumenti/mondo/foto_vere.py sopra\|tara\|muro …` |
| Giocare da solo e fotografare | `node strumenti/scena.mjs out '{"x":-206,"z":-232,"r":2.6,"ora":18}' 'gioca:2:su' 'foto'` |
| Rifare i suoli dopo aver cambiato `suoli` | `$PY -I strumenti/mondo/suolo.py` poi `$PY -I strumenti/mondo/esporta.py suolo` (circa un minuto l'uno) |
| Lo stesso, da solo, mentre si lavora | `$PY -I strumenti/aiuti/autosuolo.py` in sottofondo |
| Prova lunga in sottofondo | `(TEMPO=300 setsid strumenti/aiuti/prova.sh nome comando… >/dev/null 2>&1 &)` → `/tmp/gta/nome.txt` |
| Unire immagini | `strumenti/aiuti/griglia.py`, `strumenti/aiuti/pila.py` |

Al massimo 3 browser di prova insieme (c'è una coda automatica).

### Cosa stavo facendo quando il lavoro è passato di mano
Stavo rifacendo **le vie del paese casa per casa** guardando le foto dell'utente. Avevo misurato 67 foto su 103 (tarature) e stavo cominciando a scrivere le schede delle case, partendo dalla piazza del Mixò: quasi nessuna casa è ancora scritta. Tutto il resto del "paese vero" (chiese, castello, municipio, stadio, facciate dei negozi clienti, materiali, alberi, oggetti) è già fatto. Il prossimo passo è quindi il punto 1 di "Da fare" qui sotto.

## 5. Il paese vero: a che punto è
**Fatto**
- Modelli rifatti dalle foto: San Pietro, Porta dell'Orologio, castello, scalinata, Municipio, Poste, scuola materna, vecchia stazione di Via Roma, chiese del Rosario, della Madonna delle Grazie ed evangelica, stadio, stazione FS, tensostruttura, viadotto vecchio. Confrontati con 18 foto: si riconoscono.
- Facciate di VisionOttica Capone, Arte Oro e Mixò (`mixo` + `mixo2`) rifatte dalle foto e raggiungibili a piedi.
- 7 materiali nuovi (lastre, masselli, mattoncini, cubetti, conci, mattoni, piastre), 30 oggetti di strada, 12 specie di alberi, 34 moduli di facciata.
- Case non descritte: colori giusti per zona del paese. Asfalto vecchio e rattoppato. Viadotto della ferrovia su Corso Gramsci alla sua altezza vera. Gradini e scalinate si salgono. Nomi nuovi sulla mappa.
- Taratura di 67 foto in `strumenti/prove/tarature/`. Mancano 36 foto: 15, 16, 20, 21, 22, 28, 30, 31, 32, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 70, 71, 72, 73, 74, 78, 80, 81, 82, 92, 93, 94, 95, 96, 97, 106, 109. Tarata vuol dire solo misurata: anche le case di quelle 67 foto sono da scrivere.

**Da fare**
1. **Le vie, casa per casa.** I file `app/mondo/veri/zona-*.js` sono quasi vuoti: `zona-c` ed `zona-e` hanno solo una prova (quella di `zona-e` è fatta male, va rifatta), `zona-f` poche righe, gli altri niente. Quello che si vede in ogni foto, zona per zona, con regole e metodo, è scritto in **`strumenti/lavoro/zone.js`**. È anche un flusso di squadre pronto da lanciare (con `args: {gioco: 'percorso della cartella'}`), ma nove squadre insieme consumano moltissimo: meglio una o due zone alla volta. Ordine consigliato: C (piazza del Mixò, il gioco comincia lì), B (Corso Repubblica), A (Piazza De Gasperi), E ed E2 (Corso Gramsci), poi F, I, G/L, D/H.
2. Rifare i suoli quando le liste `suoli` sono scritte.
3. Guardare a occhio TUTTE le coppie foto/gioco e insistere sulle più deboli. Mai guardate in grande finora: 15–20, 30–32, 94–97, 99, 108.
4. Le sistemazioni del punto 6.
5. Riprovare tutto (punto 7), consegnare (punto 8), aggiornare `RAPPORTO.md`.

## 6. Sistemazioni già trovate, da fare
Coordinate x est, z sud, in metri. "Casa/muro" come nella pianta.
- **Capone, casa 433**: piano terra alto circa 4,9; bianca; balcone sopra l'arco (sotto a circa 4,7); 433 e 432 sono un solo edificio con il tubo in mezzo.
- **Arte Oro, casa 881 muro 3**: porta ad arco del n. 48 al centro x≈1,1; piano terra vuoto fra x 2,2 e 5,6; finestrella con grata sopra la tenda (x≈5, y 3,3–4). Muro 907/4: primo metro e mezzo libero per la scritta in ferro; niente tubo fra 881 e 907.
- **Mixò, case 927 e 924**: un solo palazzo bianco di 5 piani, piano terra almeno 4,2, balcone lungo a circa 4,6, niente tufo; 924 muro 0 senza altro al piano terra.
- Casa 733: 2 piani, persiane bruno-rosse. Casa 714: bianca con fasce rosa, balcone, torretta, davanti asfalto con posti auto. Vicolo verso la porta: chianche chiare. Gli alberi a est di San Pietro la coprono nella foto 87. La stradina senza nome che passa sotto la rampa del castello va tolta dal traffico.
- Municipio: oleandro a (74,9, −273,5) alto 3,3; grande cedro a sinistra della cabina elettrica (foto 76). Poste: togliere il lampione davanti. Materna: asfalto e strisce gialle davanti.
- Togliere: scivolo (−100, −446), cestini (117, −6), lampione (123, −7), ulivi e lecci generici davanti al muro nord dello stadio (x 365–410, z −30…−20), ulivo vicino a (266, 204) che copre la chiesa evangelica.
- Madonna delle Grazie: la piazzetta davanti (x −20…3, z −505…−501) è asfalto color sabbia; piante nelle aiuole (campo `aiuole` del modello).
- Chiesa evangelica: i gradini toccano la carreggiata, controllare il traffico. Case 722 e 728: niente porte sul lato est. I passanti non devono camminare sui gradini di scalinata, tribuna e banchine.
- Foto 111 (stazione FS): mancano alberi e auto parcheggiate.
- La foto 41 (negozio con insegna e tenda bianca vicino a (−20, −4)) forse è DIRAM: chiedere all'utente.

Se si rifanno i modelli dei luoghi: `luoghi_trame_piazza.py` DOPO `luoghi_trame.py`; castello con `QU=54`; alla fine sempre `node strumenti/indice-luoghi.mjs`. Rilanciare `verde_materiali.py` cancella i 7 materiali nuovi: poi `materiali_paese.py`, `strisce.mjs`, `crediti.mjs`.

## 7. Prove
**Già riuscite dopo le ultime modifiche**: schede senza errori; salita dei gradini di San Pietro; luce di sera, notte e pioggia in piazza; confronto di 18 foto dei luoghi; costruzione dei moduli principali.
**Da rifare tutte prima di consegnare** (negozi e luoghi si sono spostati), da `strumenti/prove/`: `avvio`, `urti`, `ingressi`, `interni`, `giochi tutti`, `fuori`, `storia tutto`, `traffico`, `gente`, `schermo` (telefono e PC), `partita-telefono`, `partita-pc` (dopo `node build.mjs`), `compatibile bassa,media,alta` e `compatibile media telefono`, `memoria`, `tempi`. Memoria video sul telefono: restare sotto circa 380 MB (era 366).
Le prove passate con la versione consegnata sono elencate in `RAPPORTO.md`.

## 8. Consegna
- Pagina giocabile: il contenuto di `dist/sito/` (circa 187 file, 73 MB) come artifact privato. Limiti: 256 file e 64 MB per volta, 32 MB per file: la prima volta si carica in due giri (prima `index.html` e una parte, poi il resto), dopo solo i file cambiati. Tipi rifiutati: `.glb .gltf .bin .ktx2 .hdr .dat .data .glsl` (per questo i modelli sono JSON). Niente richieste verso altri siti; audio e schermo intero solo dopo un tocco.
- La pagina si apre solo a chi l'ha creata finché l'utente non la condivide.
- A ogni consegna l'utente vuole: cosa c'è di nuovo, errori corretti, file cambiati, cosa è provvisorio, modelli mancanti, dipendenze esterne, prove fatte, problemi aperti.
- Salvare spesso su GitHub. Niente richieste di unione (pull request) se non le chiede.

## 9. Regole che non si toccano
- Le foto di Street View si guardano e si misurano, non si copiano mai nelle texture. Mai persone vere, targhe, marchi. Negozi non clienti: insegne generiche.
- Mai loghi, caratteri, musica o materiali di Rockstar. Dal 28 dicembre 2026 il gioco si chiama **New Life** (sta solo in `app/nome.js`): il nome di prima non va più usato in nessun testo.
- Non cambiare le chiavi dei salvataggi nel browser. Non modificare il gioco vecchio (`src/*.js`, `src/pagina.html`).
- Niente armi da fuoco, sangue o morti.
- Case della pianta: mai toglierne.

## 10. Da dichiarare come provvisorio
Viso di Nico generico; lati nascosti di castello, chiese, Municipio, Poste, stazioni e stadio inventati; locomotiva simile e non identica; bicicletta ferma; divisa dei carabinieri generica; piedi che scivolano un poco nella corsa; bocca ferma quando parlano; insegne dei negozi senza loghi ufficiali; interni, merci e prezzi inventati; facciate di Sublime Tentazione, Paresteta e DIRAM senza foto vere; frasi dei titolari generiche; suoni di treno, clacson e pioggia sintetici; mai provato a mano su telefoni veri. Capitoli 9 (fuga) e 10 (furgone) completati solo dalla prova veloce; di notte poca gente; qualità alta provata poco.

## 11. Domande aperte per l'utente
Dove mettere la sede dell'agenzia; quale palazzo è DIRAM; foto vere delle facciate di Sublime Tentazione e Paresteta; nomi e consenso dei titolari da far parlare; loghi ufficiali; orari veri. Senza di lui non si possono fare: account in rete (serve un server e l'informativa sulla privacy), sito proprio, statistiche, modelli somiglianti dei titolari.

## 12. Cosa non è nel repository
- Le foto e le immagini dell'utente (le ha lui).
- L'officina 3D: Blender 4.5.18 (`https://download.blender.org/release/Blender4.5/blender-4.5.18-linux-x64.tar.xz`), l'estensione MPFB 2.0.18 per i corpi, i modelli liberi scaricati e i file di lavoro (oltre 10 GB). Serve solo per rifare modelli: i risultati finiti sono in `risorse/`, i copioni in `strumenti/blender/` e `strumenti/officina/`, gli appunti in `strumenti/officina/STATO.md`. I percorsi `/opt/lavoro/…` nei copioni sono quelli di quell'officina.
