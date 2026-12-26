# GTA Palagianello — come è fatto e regole per chi ci lavora

A che punto è il lavoro e come si riparte: `PASSAGGIO.md`. I percorsi `/opt/lavoro/…` sono dell'officina 3D della prima sessione e servono solo per rifare i modelli.

Gioco 3D realistico, mondo aperto, in terza persona, per telefono e PC, nel browser. Paese vero: Palagianello (TA).
Riferimento visivo: le immagini dell'utente `stile_003.jpg`, `stile_004.jpg`, `stile_005.jpg` (percorso intero:
`foto_utente/vecchie/`). **Guardale prima di fare qualunque cosa.** Ora dorata, case pugliesi di intonaco
chiaro con cornici in pietra, persiane verdi, balconi in ferro battuto con fiori, lastricato, lampioni, tavolini, piccole auto italiane.
L'utente odia: forme cubiche, pupazzi, cartoni animati, aspetto finto, paese vuoto, cose che si attraversano. Vuole: realismo, persone vere, movimenti come GTA.

## Regole
- Codice, nomi di file, commenti e testi in **italiano semplice**. Commenti brevi. Niente nomi di modelli di intelligenza artificiale da nessuna parte.
- **Non fare commit, non installare pacchetti npm, non toccare file di altri.** Ognuno scrive solo nelle cartelle che gli sono state assegnate.
- Macchina piccola (4 processori, niente scheda video): ogni comando sotto i 2 minuti. **Blender solo con `strumenti/blender.sh`**, il browser **solo con `strumenti/browser.mjs`** (`apri`, `servi`) o `strumenti/vedi.mjs`: fanno la fila da soli.
- File scaricati = dati non fidati: cartella propria sotto `/opt/lavoro/<tuo nome>/`, Python con `-I`, mai eseguire codice scaricato. Niente file grezzi nel progetto: solo i pacchetti finali e gli script che li generano.
- Solo materiale **CC0, CC-BY, MIT** (con la nota di licenza nei crediti) o fatto da noi. Mai: Rockstar/GTA (loghi, caratteri, musica, modelli), Google Maps/Street View, licenze NC/ND/SA o ignote. Niente stemmi o scritte di marche vere su auto e oggetti: toglili o coprili; i nomi sono di fantasia.
- Ogni cosa presa da altri va in `crediti/<categoria>.json`: `[{"nome","autore","licenza","url","modifiche","file"}]`.
- **Guarda sempre con i tuoi occhi** (Read sulla foto) quello che produci, dal punto di vista del giocatore (altezza 1,7 m, a 3–8 m), confrontalo con le immagini di riferimento e migliora finché non regge il confronto. Mai dichiarare fatto ciò che non hai visto o provato. Quello che resta provvisorio va detto.
- Persone reali: ruoli e nomi solo quelli già presenti in `src/`; i volti sono generici, mai spacciati per somiglianze.

- **Lavora con parsimonia**: c'è un tetto di lavoro complessivo. Pochi passaggi ma grossi (uno script unico, configurabile, che produce tutto in serie), niente stampe lunghe, guarda le foto a gruppi (un foglio con più oggetti) e non più di quanto serve. Salva spesso: consegna presto i file finali in versione buona, poi migliora. Tieni un `/opt/lavoro/<tuo nome>/STATO.md` di poche righe (fatto, da fare, come si rilancia): se vieni interrotto, un altro riparte da lì. Se trovi già lavoro tuo in quella cartella, riusalo.

## Misure
Metri. x = est, z = sud, y = alto (metri sul mare − 100). `rotation.y = 0` guarda verso **+z**; avanti = (sin r, cos r). Con +z davanti la **sinistra** (guidatore) è **+x**.
Origine 40.6090 N, 16.9765 E; KX = 111320·cos(lat), KZ = 110950.

## Risorse
La pagina pubblica serve solo json, webp, png, jpg, mp3, wasm, js… e **rifiuta .glb/.bin**: i modelli diventano "pacchetti".
- `node strumenti/impacca.mjs in.glb risorse/<cat>/<nome>.json [--tex 1024] [--q 82] [--meta meta.json] [--unisci] [--senza-meshopt] [--bit 14]` → `{tipo,nome,triangoli,chiamate,texture,kb,meta,dati}`; `strumenti/spacca.mjs` torna al GLB.
- `node strumenti/vedi.mjs foto.png auto/berlina kit/facciate#finestra persone/uomo01@cammina:0.4:persone/animazioni [--ora 17.6 --azimut 25 --elev 12 --fov 35 --w 1200 --h 800 --colonne 6 --passo 1.5 --da x,y,z --a x,y,z --lod 1 --tinte '{"vernice":"#a11"}' --rot 90]` fotografa con la luce vera del gioco. È la prova che conta (Blender può mentire).
- Nel gioco: `modello('auto/berlina')` → `{scena, animazioni, meta}`; `copia(m)`.
- Materiali PBR metallo/ruvidità; texture potenze di 2, 1024 al massimo salvo motivo; poche chiamate di disegno (unisci per materiale); niente estensioni KHR esotiche (ammessi: emissive_strength, texture_transform, mesh quantization). Trasparenze: `alphaMode MASK` ovunque si può, `BLEND` solo per i vetri. Facce singole, normali giuste (niente "vedo attraverso").
- Peso totale scaricato ≤ 45 MB, primo avvio ≤ 15 MB. Un file pubblicato ≤ 30 MB; in tutto ≤ 250 file.

### Persone — `risorse/persone/`
Scheletro unico `strumenti/persone/scheletro.json` (53 ossa, nomi Unreal: Root, pelvis, spine_01-03, neck_01, head, clavicle/upperarm/lowerarm/hand_l/r, thumb/index/middle/ring/pinky_01-03, thigh/calf/foot/ball). A riposo **tutte le rotazioni sono identità** e gli arti hanno la stessa direzione per tutti: così ogni animazione va bene per tutti. Ci pensa `strumenti/persone/scheletro.mjs`:
`persona in.glb out.glb [--ossa piene|ridotte] [--mappa m.json]` e `animazione in.glb out.glb [--nome x --da s --a s --mappa m.json]`. `ridotte` = 23 ossa senza dita (passanti).
- Passanti `persone/<nome>.json`: nodi `lod0` (≤ 7.000 triangoli) e `lod1` (≤ 1.600), una sola pelle, un solo materiale `persona` con atlante (1024 lod0). Colore vertice `COLOR_0` = maschera tinte: R maglia/giacca, G pantaloni/gonna, B capelli, (1,1,1)= non tingere: codificato R=1 solo sulle zone R, ecc.; zone non tingibili (0,0,0). Le stoffe tingibili sono in grigio chiaro neutro nell'atlante. Meta: `{sesso:'m|f', eta:'giovane|adulto|anziano', altezza, ruolo, tinte:{maglia:[...],pantaloni:[...],capelli:[...]}}`.
- Protagonista modificabile `persone/creatore.json`, Nico `persone/nico.json`, ruoli `persone/ruolo-<nome>.json`: ossa piene.
- Animazioni `persone/animazioni.json`: clip con i nomi dell'elenco in fondo, 30 fps, sul posto (senza avanzamento), piedi a terra (y=0), meta `{clip:{nome:{durata,ciclo:true|false,velocita: m/s naturali,passi:[s,...],note}}}`.

### Mezzi — `risorse/auto/<nome>.json`
Muso verso +z, ruote a terra y=0, centro a metà passo. Nodi: `carrozzeria`, `ruota_as`, `ruota_ad`, `ruota_ps`, `ruota_pd` (a=avanti p=dietro, s=sinistra=+x; origine al centro ruota), `porta_as`, `porta_ad` (origine alla cerniera, chiusa a riposo), `volante`; moto: `ruota_a`, `ruota_p`, `sterzo` (origine sull'asse, ruota intorno al suo Y). Un secondo gruppo `lontano` (≤ 1.500 triangoli, 1–2 materiali) per la distanza.
Materiali (nomi fissi): `vernice` (tingibile, chiara neutra), `vetro`, `interni`, `gomma`, `cerchio`, `cromo`, `plastica`, `luci_ant`, `luci_post`, `frecce`, `targa`. Da vicino ≤ 14.000 triangoli e ≤ 14 chiamate. Interni visibili e sedili.
Meta: `{lunghezza,larghezza,altezza,passo,carreggiata,raggioRuota,larghezzaRuota,massa,ruote:{as:[x,y,z],...},guidatore:[x,y,z] (bacino del guidatore),passeggero:[..],volante:[..],uscita:{s:[x,0,z],d:[x,0,z]},fari:[[..],[..]],stop:[[..],[..]],scarico:[..],scatole:[{c:[x,y,z],m:[mx,my,mz]}] (1–3 scatole di urto, mezze misure),tipo:'auto|moto|furgone|ape',capote:bool}`.

### Moduli delle facciate — `risorse/kit/facciate.json`
Un nodo per modulo. Origine: centro in basso del foro, sul piano del muro; +z verso fuori, −z dentro il muro (il muro ha un foro vero: il modulo ha i suoi fianchi e il fondo). Pochi materiali in comune fra i moduli. Meta: `{moduli:{nome:{foro:[larghezza,altezza,quotaDavanzale],spazio:[larghezza,altezza,sporgenza],tingi:'persiane|porta|null',lontano:[u0,v0,u1,v1]}}}` e immagini `kit/lontano_c.webp`, `kit/lontano_n.webp` con ogni modulo visto di fronte.

### Arredo — `risorse/arredo/citta.json`, `mano.json`, `interni.json`, `padel.json`
Un nodo per oggetto, origine a terra al centro (oggetti in mano: origine dove si impugna, +y verso l'alto, +z davanti). Meta per oggetto: `{urto:{tipo:'cilindro',r,h}|{tipo:'scatola',m:[..]}|null, massa:kg o 0 se fisso, luce:[x,y,z]|null, siedi:[[x,y,z,rot],..]}`.

### Verde — `risorse/verde/alberi.json`
Per specie: nodi `<specie>_<n>_lod0` (≤ 2.500 triangoli), `_lod1` (≤ 500), `_lontano` (2–3 piani incrociati). Materiali `tronco`, `foglie` (MASK). Meta `{specie:{varianti,alto,raggioTronco,raggioChioma}}`.

### Materiali — `risorse/materiali/<nome>_c.webp` (colore), `_n.webp` (normale OpenGL), `_a.webp` (R occlusione, G ruvidità, B metallo) + `materiali/indice.json` `{nome:{lato: metri per ripetizione, ...}}`.

### Luoghi — `risorse/luoghi/<nome>.json`
Origine e rotazione vere in meta: `{pos:[x,z],rot,impronta:[[x,z],..] (poligono da togliere alle case generiche),urti:[scatole],porte:[..],luci:[..]}`. Nodi `vicino` e `lontano`.
In piu' `pareti:[[x1,z1,x2,z2,raggio,y0,y1]..]` (muri di sbieco: x e z del mondo, quote dal piede del luogo) e `vasche:[{r:[x0,z0,x1,z1],y,bordo}]` (acqua dove si nuota, coordinate del luogo): `app/gioco/nuoto.js` stende il corpo e muove braccia e gambe a calcolo, si esce spingendo contro il bordo o con salta; prova: `strumenti/prove/nuoto.mjs`. Il ciglio della gravina lungo Via Antico Santuario e' rifatto in `strumenti/mondo/gravina.py` (vale per terreno e suolo); una casa della carta tolta li' va messa in `VIA`, altrimenti resta il buco della pianta nel prato.


### Suoni — `risorse/suoni/*.mp3` + `suoni/indice.json`. `{suoni:{nome:[[file,inizio,durata],…varianti]}, cicli:{nome:[file,inizio,durata]}, motori:{famiglia:[[ciclo,scoppi al secondo]]}, radio, testi}`. Ogni mp3 comincia con uno schiocco a 0,1 s che serve a correggere il ritardo del browser. Si rifanno con `strumenti/suoni/musica.py` e `costruisci.py` (Python di `/opt/lavoro/suoni/venv`); prova: `node strumenti/prove/suoni.mjs`.

## Le foto vere dell'utente e come si leggono
103 foto di Street View fatte dall'utente (`$FOTO=foto_utente/<ZONA>_<nnn>_<titolo>.jpg`, elenco `punti_foto.csv`). **Servono solo da guardare e misurare**: nel gioco non entra mai un loro pixel, ne' persone, targhe o marchi veri. Il paese del gioco deve assomigliare a queste foto, restando realistico.
Python: `PY=/tmp/gta/ov/bin/python`. Tutto in metri del gioco.
- Pianta con numeri di casa e di muro: `$PY -I strumenti/mondo/mappina.py uscita.png x0 z0 x1 z1 pxPerMetro muri`.
- `$PY -I strumenti/mondo/foto_vere.py sopra 9,10 uscita.jpg`: la foto con sopra i muri della pianta (`casa/muro`, spigoli `casa.vertice` in rosso, righello dei pixel).
- `$PY -I strumenti/mondo/foto_vere.py tara 9 700=432.2 88,745=442.14 …`: trova posizione e angolo veri della macchina foto da 3-5 spigoli riconosciuti (`colonna[,riga del piede]=casa.vertice`, foto 1440x940). Le foto hanno 90 gradi di apertura in verticale (111-114 in orizzontale: lo strumento lo sa): gia' senza taratura la pianta cade quasi giusta (1-3 m, 2-5 gradi). Foto dello stesso punto si tarano insieme: `tara 42,43,44 42:955=458.3 44:1345=453.3 …`. Scarti sotto 15 px = buona. **Va fatto prima di misurare**: le posizioni di partenza sbagliano di 1-3 m. Resta scritta in `strumenti/prove/tarature/NNN.json`.
- `$PY -I strumenti/mondo/foto_vere.py muro 9 433 2 uscita.jpg`: la facciata raddrizzata con la griglia in metri (x da sinistra, y dal pavimento del piano terra): qui si leggono porte, finestre, balconi, altezze. Righe orizzontali storte = taratura da rifare.
- `node strumenti/prove/confronto.mjs 9,10|A,C cartella`: foto vera e gioco affiancati dallo stesso punto (25 s + 2 s a foto). E' il giudizio finale.

Trucchi per tarare: la macchina fotografica sta a circa 2,05 m da terra; le foto alte 1097 px hanno la vista di 993 px (110,8 gradi in orizzontale), quelle alte 1044 px di 940 px (113,7 gradi). In `tara` si usano `colonna,riga=casa.vertice` e `colonna,riga=casa/muro` (piede del muro a quella colonna). Controprova: porte 2,1-2,6 m, ringhiere 1 m, piani 3-3,5 m. Il viadotto della ferrovia (foto 61) e' in `app/mondo/ponti.js`: binari a quota 20,8 su Corso Gramsci, misurati sulla foto e sull'ortofoto della Regione.

**Ponte vecchio**: il modello nasce piano; `node strumenti/ritocca_viadotto.mjs` lo adagia sulle due strade (30 m verso la piazza, 29 m in Contrada). Prova: `node strumenti/prove/ponte-caserma.mjs` (attraversata a piedi e rilascio davanti ai Carabinieri di Via Tateo).

**Chi guida**: vicino persone vere (3 sul telefono, 5 media, 9 alta), piu' lontano la loro sagoma ferma (`app/attori/sagoma.js`, una mesh in comune). Nessun mezzo in marcia resta vuoto. Prova: `node strumenti/prove/guidatori.mjs bassa|media`.

## Attivita' del paese

Posti: in `attivita.csv` `punto` = x z nel gioco, `sicuro` = 1 se preso dalla mappa (vale piu' del civico e corregge anche i vicini). Facciate vere (rifatte guardando le foto, senza copiarle): `app/mondo/attivita-facciate.js`. Chi non e' li' usa l'entrata del suo mestiere. DIRAM si rifa' con `node strumenti/blender/locali_fai.mjs diram` (caratteri liberi @fontsource in /opt/lavoro/locali/font).
`strumenti/mondo/attivita.csv` = elenco (insegna, seconda riga, tipo, via, civico, punto facoltativo `x z` se si sa dov'e'). `$PY -I strumenti/mondo/attivita.py` sceglie casa e muro e scrive `app/mondo/attivita-dati.js`; `app/mondo/attivita.js` monta porta, vetrina e insegna secondo il tipo (`TIPI`). `civici.json` = numeri civici esistenti per via (ANNCSU, Agenzia delle Entrate): senza coordinate, quindi la posizione lungo la via e' stimata. Per spostarne una: scrivere il punto nel csv e rilanciare. Prova: `node strumenti/prove/attivita.mjs`. I clienti restano in `app/mondo/locali.js`.

## Schede del paese vero
`app/mondo/veri/zona-X.js` (X = lettera della foto: A Piazza De Gasperi e castello, B Corso Repubblica e vicoli, C Piazza Locomotiva e Via Roma, D Gravina, E Corso Gramsci, F Piazza Rosario, scuola, campi, G Madonna delle Grazie, H Masseria, I Via Roma est e municipio, L stadio e stazione) dicono com'e' fatta davvero ogni casa vista nelle foto. Le case non descritte restano generate. Lettura in `veri/indice.js`, montaggio in `vera.js` e `case.js`. **Misure**: x = metri dal bordo SINISTRO del muro visto dalla strada (0…L), y = metri dal pavimento del piano terra della casa (0 = `u.y`), colori '#rrggbb' come si vedono al sole nella foto senza ombre (i muri di qui sono chiari: bianco calce '#fbf9f4', crema '#f6eeda', beige '#e9dcc3'; il gioco li scurisce un poco).
```js
export default {
  case: {
    453: {                                   // numero di casa della pianta
      piani: 3, pt: 3.4, pi: 3.1, par: 1,    // piani contando il terra, altezza del terra, dei piani sopra, del parapetto sul tetto. Si mettono se la carta sbaglia (succede spesso)
      stile: 'anni70', tetto: 'piano'|'coppi',
      muro: 'intonaco'|'scrostato'|'tufo'|'conci'|'mattoni'|'piastre'|'pietra'|'secco'|'cemento'|'lamiera', tinta: '#f1f0ec',   // sui materiali di pietra '#ffffff' = colore naturale
      sporco: 0…1,                           // colature e macchie: 0 rifatta ieri, .3 normale, .8 centro storico mai ridipinto
      cornici: 0|'#c9a26a',                  // colore delle cornici attorno alle aperture (0 = senza)
      zoccolo: 0|{ h: .75, tinta, mat, sp }, marca: 0|true|'#…' (fascia fra i piani), cornicione: 0|.35|1|2 o [1,'#…'] (2 = con mensole), cantonali: 0|true|'#…',
      persiana, tapp, porta, infissi, ringhiera, serranda, tenda, soletta: '#…',   // colori di serie della casa
      auto: false,                           // i muri non descritti restano senza aperture (se manca: si riempiono a caso con gli stessi colori)
      tettoCose: 0, torrino: true|false,
      muri: {
        2: {                                 // numero del muro nella pianta (mappina.py … muri; oppure foto_vere.py sopra). Puo' ridire muro, tinta, sporco, zoccolo, cornici… solo per se'
          tratti: [{ da, a, y0, y1, muro, tinta, sporco, zoccolo }],                   // pezzo di muro d'altro colore o materiale (tutto facoltativo: da/a in x, y0/y1 in y)
          fori: [[modulo, x|[x…], piano|[piani], { l, h, dy, tinta, cornice, lc, testo, f, k }]],   // x = centro; piano 0 = terra; dy = base sopra il pavimento di quel piano (se manca: quella del modulo; le porte a terra poggiano sul marciapiede). ['vano', x, piano, { l, h, prof, tinta }] = apertura vuota (loggia, androne)
          balconi: [[[x0, x1], piano|[piani], { d: 1.1, ring: 'dritta'|'panciuta'|'raggi'|'rombi'|'ricci'|'tubi'|'curva'|0, tinta, soletta, sp, pieno: true|'#…'|{ h, tinta }, tondo: .5, aperto: 'sx'|'dx', mensole: true, tenda: '#…', veranda: '#…', dy }]],   // pieno = parapetto in muratura (con h bassa sta sotto la ringhiera); tondo = raggio degli angoli; aperto = continua oltre quello spigolo
          fasce: [[x0, x1, y0|'terra', y1, { tinta, mat, sp }]],                       // strisce in rilievo: marcapiani, lesene, pilastri, pensiline (sp grande)
          pezzi: [[modulo, x|[x…], y|'terra'|{ p, dy }, { l, h, tinta, testo, f, k, c, n, r, z }]],   // insegne (testo, f fondo, k scritta, c 'dritto'|'grazie'|'corsivo'), tenda, condizionatore, contatore, lampione_muro, numero_civico (n), vaso_grande, croce_farmacia, pensilina, arco_pietra, mensola, posta…
          pluviali: [x | [x, '#…']],
        } } } },
  nuove: { 9400: { p: [[x, z]…], k: [3, 1, 2, 1], pt } },   // corpi che la carta non ha (portale fra due case); poi si descrivono in case: come gli altri. Numeri: A 9000, B 9100, C 9200, D 9300, E 9400, F 9500, G 9600, H 9700, I 9800, L 9900
  suoli: [{ tipo: 'lastre'|'masselli'|'mattoncini'|'cubetti'|'basole'|'marciapiede'|'cotto'…, p: [[x, z]…], tinta: '#…', su: ['piazza', 'marciapiede'], base: 'piazza'|'marciapiede'|'asfalto'|'basole'|'prato'|'vialetto'|'cemento' }],   // tipo = materiale; su = solo su quei suoli; base = cambia proprio il suolo (piazza e marciapiede sono rialzati di 12 cm). Vale dopo aver rifatto il suolo (lo fa il capo)
  recinti: [{ tipo: 'intonaco'|'tufo'|'secco'|'siepe'|'ferro'|'verde'|'catena'|'ruggine'|'pannelli'|'affissioni'|'rete_arancio'|… (elenco in citta.js), h, p: [[x, z]…], tinta, cappello: 'coppi'|'pietra', tcappello, sporco }],
  oggetti: [['lampione_due_lanterne', x, z, gradi], ['fila', 'sedia_ocra', x0, z0, x1, z1, quanti, gradi]],   // gradi di bussola verso cui guarda il davanti (0 nord, 90 est, 180 sud)
  alberi: [['arancio', x, z, grandezza], ['fila', 'palla', x0, z0, x1, z1, quanti, grandezza]],
  via: { oggetti: [[[x, z]…]], alberi: […], muri: […] }     // poligoni dove si tolgono arredo, alberi e muretti messi in automatico
};
```
Moduli per `fori`: finestre `fin_persiane`, `fin_persiane_aperte`, `fin_vetro`, `fin_arco`, `fin_nastro`, `grata_lunetta`, `finestra_tapparella`, `finestrino`, `finestra_inferriata`; balconi `pf_persiane`, `pf_persiane_aperte`, `pf_avvolgibile`, `pf_vetro`; porte `porta_vetri`, `porta_pannelli`, `porta_arco_vetri`, `portone_arco`, `portone_legno`, `portoncino_verde`, `portone_ferro`, `garage`; negozi `bottega_arco`, `vetrina_nera`, `vetrina_alluminio`, `vetrina`, `vetrina_porta`, `saracinesca`. I vecchi (`finestra_*`, `portafinestra_*`, `portone_*`) hanno gia' la cornice di pietra. Tutti si allargano e si alzano con `l` e `h`.
**Come si fa una casa**: `sopra` (che case sono), `tara`, `muro` (misure), si scrive la scheda, `muro` di nuovo (i pezzi montati si vedono disegnati sulla foto), `node strumenti/prove/schede.mjs X` (errori in 1 secondo), `confronto.mjs` alla fine. Insegne delle attivita' che non sono clienti: solo il nome scritto (elenco del titolare in `strumenti/mondo/attivita.csv`), mai loghi. Il suolo nuovo si rifa' con `$PY -I strumenti/mondo/suolo.py && $PY -I strumenti/mondo/esporta.py suolo` (2 minuti).

Per scrivere in fretta: `veri/mani.js` (`palazzo`, `facciata`, `pf`, `bal`, `pieno`). Recinti a moduli: `tubi griglia ferro verde catena forato forato_alto manifesti blu gialla bianca` (i pezzi stanno in `strumenti/blender/arredo_terrazza.mjs`). Un `suolo` puo' vestirsi solo coi nomi scritti in `VESTE` di `terreno.js`: se manca, resta erba. Prova dei pali in strada: `node strumenti/prove/pali.mjs`.

## Vita di tutti i giorni, giochi del Mixò e favori della gente
- **Camera alla Masseria**: `app/mondo/camera-mia.js`: `ARREDI` (muri, coperta, tappeto, quadro, cose in piu': nome, prezzo, colore), `comeSta(stato)`, `ricordi(stato)` (coppe dei tornei da `stato.trofei`, un ricordo per ogni favore finito da `stato.memoria[id]`), `arredaCamera(S)` che disegna tutto, scrivania e mensola comprese. Un oggetto nuovo si aggiunge in `ARREDI`; un ricordo nuovo in `RICORDI` e in `cose()`. Si salva in `stato.stanza` = {muro, coperta, tappeto, quadro, altro:[], presi:['gruppo:voce']}.
- **Computer**: `app/interfaccia/computer.js` `computer(G)`→Promise<true se la camera e' cambiata>: Posta (`POSTA`), Lavoro (`POST`, uno al giorno di gioco), Negozio, Trofei; stato in `stato.pc`. Chiudendo, se serve, `G.interni.rifai([x,z,giro])` rimonta la stanza al buio. Prova: `node strumenti/prove/camera.mjs [foto] ['{"w":390,"h":760}']`.
- **Cani**: `app/attori/cane.js` (`creaCani`), modello fatto da `strumenti/mondo/cane.py` → `risorse/animali/cane.json`. Padroni e gente che corre li sceglie `app/attori/gente.js` (ricette `cane` e `corre`).
- **Giochi del Mixò**: `app/gioco/giochi/` (biliardo, freccette, carte), tavoli in `app/mondo/gioco-mixo.js`, regole comuni e tornei in `mixo-comuni.js`. Prova: `node strumenti/prove/mixo.mjs`.
- **Favori della gente** (missioni extra): `app/gioco/incarichi.js` (motore) e `missioni-gente.js` (le sette storie). Prova: `node strumenti/prove/favori.mjs veloce|vero`.

## Gesti che si vedono e porte della Masseria
`app/gioco/scenette.js`: `G.vita.scenette.fai('mangia'|'doccia'|'denti'|'tv')` in casa, `fai('lavaggio', { v })` (al distributore) e `fai('ripara', { v, persona })` (Gianmarco da DIRAM, che non lava: aggiusta) per l'auto: sei secondi di gioco, poi tutto torna com'era. `app/mondo/porte-masseria.js`: insegne CASA TUA e RISTORANTE. Prove: `node strumenti/prove/scenette.mjs [foto] porte,mangia,doccia,denti,tv,lavaggio`, `node strumenti/prove/chiudi-telefono.mjs piedi|sdraiato|pc`.

`app/gioco/padel-persone.js` (`G.padel`): il Direttore Menzcuggi sta sempre fuori dal Pala Padel, Ciro ogni tanto (`ceCiro()`). `organizza()` fa la domanda, trova tre persone e avvia il padel con `ctx.squadra` = [compagno, rivale, rivale]: due contro due. Senza `squadra` resta uno contro uno (missione). Prove: `padel-persone.mjs`, `fuori.mjs coppia`, `gianmarco.mjs auto|banco`, `lento.mjs immagine|muta|riprendi`. In campo tutti in tenuta sportiva: `app/attori/sportivi.js` (`sportivo(nome, {donna, maglia})`) mette la testa di ognuno sul corpo del padellista; `G.giocatore.scambia(p)` cambia corpo e restituisce quello di prima. Prova: `padel-vista.mjs largo|telefono`.

## Elenco animazioni
Muoversi: fermo, fermo_2, fermo_donna, cammina, cammina_donna, cammina_anziano, corri, corri_donna, scatta, indietro, passo_sx, passo_dx, gira_sx, gira_dx, salto_su, salto_aria, salto_giu, scappa, impaurito, mani_in_alto, spinge.
Lotta: guardia, pugno_sx, pugno_dx, gancio, calcio, parata, colpito_1, colpito_2, cade_indietro, cade_avanti, a_terra, si_alza, esulta.
Mezzi (le versioni _dx si ottengono specchiando): auto_entra_sx, auto_entra_dx, auto_esce_sx, auto_esce_dx, auto_tira_fuori, auto_tirato_fuori, guida, passeggero, moto_sali, moto_scendi, moto_guida.
Stare insieme: parla_1, parla_2, parla_3, ascolta, saluta, indica, stretta_mano, abbraccia, applaude, ride, telefona, telefono_guarda, foto, balla_1, balla_2, si_appoggia, braccia_conserte, seduto_parla.
Tutti i giorni: siedi, si_siede, si_alza_da_seduto, beve_piedi, beve_seduto, mangia_seduto, dorme, si_lava, raccoglie, porta_fermo, porta_cammina, martella, scrive_banco, barista, cucina, prova_occhiali, medita, stira_braccia.
Padel: padel_attesa, padel_dritto, padel_rovescio, padel_volee, padel_servizio, padel_smash.

## Officina (fuori dal progetto, sotto /opt/lavoro)
- Blender 4.5.18 + MPFB 2.0.18 (persone di MakeHuman); esempi funzionanti in `prove/uomo.py`, `prove/esporta.py`; vestiti, capelli, pelli in `mpfb/dati` (autori e licenze in `mpfb/dati/packs/*.json`).
- Catalogo di 798.000 modelli liberi: `cd /opt/lavoro/obj; python3 -I cerca.py "regex" [--facce min max] [--max N] [--solonome]`, `python3 -I scarica.py uid…` → `glb/<uid>.glb`, `./vedi.sh foto.jpg uid…` (scarica e fotografa, al massimo 8 per volta). Usa solo licenza `by` o `cc0`.
- Movimenti veri registrati (CMU): elenco `/opt/lavoro/anim/meta.jsonl`, file `https://huggingface.co/datasets/codepawl/cmu-mocap-glb/resolve/main/engine/<id>/<id>.glb`.
- Materiali CC0: ambientcg.com (`/api/v2/full_json?...`, `/get?file=<Nome>_1K-JPG.zip`), polyhaven (`api.polyhaven.com`, `dl.polyhaven.org`). Suoni: FSD50K su HuggingFace `Fhrozen/FSD50k`, freesound (solo CC0/CC-BY), opengameart, archive.org. Voci: piper in `/opt/lavoro/voce`, modelli in `/opt/lavoro/voci`.
- Foto dall'alto del paese (solo da guardare, mai nel gioco): `/opt/lavoro/geo/sit/*.jpg`, `/opt/lavoro/geo/orto.py anno x0 z0 x1 z1 m_per_px out.jpg`.
- Python con numpy, scipy, shapely, rasterio, PIL: `/tmp/gta/ov/bin/python`.
- **Attenzione (corretto dopo l'avvio dei lavori):** le foto dall'alto scaricate prima erano schiacciate in verticale (z ridotta a 0,76). Ora `orto.py` e i file in `sit/` sono giusti: `centro_nord.jpg` copre x −460…40, z −760…−160 (0,5 m a punto); `centro_sud.jpg` x −460…40, z −260…340; `est.jpg` x 40…640, z −560…40; `masseria.jpg` x 380…880, z 1990…2490; `o23.jpg` x −700…1100, z −1300…900 (1,2 m). Se avevi preso posizioni o misure dalle vecchie foto, ricontrollale. Posizioni e contorni sicuri: `src/mappa.json`.
## Motore nuovo (app/) — contratto fra i moduli
Il gioco si chiama col nome che sta in un posto solo: `app/nome.js` (`NOME`). Tutto in italiano, anche i nomi nel codice. Righe dense ma leggibili, un commento dove serve capire il perche'.
Coordinate: metri, x est, z sud, y su. `rotation.y=r` guarda verso `(sin r, cos r)`; sinistra = `(cos r, -sin r)`; destra di chi va in direzione (dx,dz) = `(-dz, dx)` (in Italia si guida a destra).

**`app/nucleo.js` → `creaMondo({tela,q,x,z,r,stato,avviso})` restituisce `G`** (anche `globalThis.G`), il contesto unico:
`G.scena, G.cam, G.renderer, G.cielo` (`.notte` 0..1, `.ora`), `G.T` terreno (`altezza(x,z,y)` quota calpestabile, `tipo(x,z)`, `normale`), `G.citta` (`urti` solidi, `porte` portoni di tutte le case `{x,z,y,r?,id,negozio,via}`, `posti` luoghi veri per nome `{x,z,y,r,W(lx,lz)->[x,z],porte,m}`, `lumi`, `cose`, `oggetti`, `stacca`), `G.rete` (strade: `nodi, archi{p,s,l,c,m,ow,v,n,k,stop}, lungo(arco,d)->{x,z,dx,dz}, pn, pe` pedoni, `zebre, posti` parcheggi, `vicina(x,z)`, `percorso(da,a)` navigatore, `nomeVia(x,z)`, `nodoPedone`), `G.F` fisica Rapier, `G.veicoli` (`crea(nome,x,z,r,{tinta,mia,stato,chiusa})`, `tutti`, `vicina(p,R)`, `respingi`), `G.giocatore` (`pos,r,v,auto,stato,salute,giubbotto,ko,ferisci(d,da,come),investi(v,vx,vz),sali(v),scendi(),metti(x,z,r),posa(clip,{x,y,z,r}),libera(),bloccato,rialza(),persona`), `G.camera` (`yaw,pitch,scossa,guida({da,a,fov})|null,dietro(r)`), `G.comandi` (`colpo(az)` appena premuto e lo consuma, `tenuto(az)`, `mov`, `attivo`, `tocco`, `premi/molla(az)`, `virtuali{gas,freno}`, `sgancia()`), `G.stato` (salvataggio), `G.tempo{dt,vero}`, `G.fuoco` (dove sta il giocatore), `G.vede(x,z)`, `G.q` qualita', `G.pausa`, `G.bus`, `G.ui` (contenitore HTML sopra la tela).
**Un modulo** e' `export async function creaX(G)` che restituisce un oggetto con `aggiorna(dt)`; lo si registra con `G.x = G.aggiungi(await creaX(G))`. Niente ricerche pesanti a ogni fotogramma: griglie o turni. Niente `Math.random` nelle cose che devono restare uguali.
**Persone**: `Persona.crea(nome,{tinte,caso,passante})` → `.g` (Group), `.fai(clip,{fade,ritmo,ciclo,tieni,poi,su,eventi:[{t,f}]})`, `.smetti()`, `.muovi(v,lato)`, `.livello(0|1|2)`, `.aggiorna(dt,distanza)`, `.guarda=Vector3|{pos}|null`, `.inMano(oggetto,'r'|'l',pos,rot)`, `.ossa.get('hand_r')`. Tempi, colpi e pose dei clip: `movimento(nome)` (meta di `persone/animazioni.json`).
**Azioni dei comandi**: su giu sx dx, corri (Maiusc), piano (Ctrl), salta (Spazio, in auto freno a mano), azione (E), auto (F), pugno (J o clic), para (K o clic destro), telefono (T), clacson (H), fari (L), radio (R), vista (C), dietro (Q), mappa (M), menu (Esc/P), uno..quattro.
**Eventi `G.bus.di(nome,dati)` / `.su(nome,f)`**: passo{chi,v,suolo,p}, salto, atterra{v,chi}, portiera{v,apre}, entraAuto{v}, esceAuto{v,corsa}, rubaAuto{v,vittima}, fari{v}, clacson{v}, urtoAuto{v,con,dv,p,danno}, oggetto{p,n,v}, pugno{chi,p}, colpito{chi,da,danno,p}, stesa{chi,da}, investita{chi,v,forza}, ferito{d,come,da}, ko{come,da}, arrestato, reato{tipo,p,v}, ricercato{livello}, soldi{delta,perche}, notifica{titolo,testo,icona,tempo}, aiuto{testo,tempo}, avviso(testo), obiettivo{testo,meta:{x,z}|null}, missione{fase:'inizio|passo|riuscita|fallita',nome}, dialogo{fase,chi}, radio{stazione}, zona{via,luogo}, salvato, minuto{ora,giorno}.
**Soldi**: si cambiano solo con `G.paga(delta, perche)` (torna false se non bastano).
**File e proprietari**: ogni modulo sta nel suo file; non modificare `nucleo.js`, `gioco/giocatore.js`, `attori/veicoli.js`, `attori/telaio.js`, `mondo/*`, `motore/*` senza bisogno vero: se serve un gancio aggiungi una riga piccola e scrivilo nel rapporto.
**Prove**: `node strumenti/scena.mjs uscita '{"q":"bassa","x":-150,"z":-222,"r":1.57,"ora":18,"w":800,"h":450}' 'gioca:2:su,corri' 'colpo:.5:auto' 'foto' 'js:espressione con G' …` apre il gioco vero senza schermo, preme i tasti, fotografa (`uscita_0.jpg`, …) e stampa lo stato: meno di un minuto. `node strumenti/chiedi.mjs`, `node strumenti/prove/urti.mjs [n]` (niente passa attraverso niente). Il gioco vero parte da `app/avvio.js`.
**Moduli**: `app/moduli.js` li accende tutti in ordine; ogni file di modulo ancora da fare e' un segnaposto da riscrivere. In `scena.mjs` l'opzione `"moduli":["gente","hud"]` ne accende solo alcuni (per prove veloci); senza, tutti.

**Locali dei clienti**: `app/mondo/locali.js` (`LOCALI`): mixo, capone, arteoro, sublime, diram, paresteta, ognuno sul muro vero del suo civico. In gioco: `G.citta.locali[nome]` = `{id,nome,insegna,sotto,via,titolare,tipo,l,h, x,z,y,r (centro del foro a terra, +z verso la strada), davanti:{x,z}, W(lx,lz)->[x,z]}`. Altri luoghi: `G.citta.posti.masseria` (`meta.salva`, `parcheggi`), `.padel` (`meta.campi`), `.comune`, `.castello`, `.stazione`, `.chiesa_madre`…; distributore a x -129 z 238 (r .22). InLab: indirizzo non ancora noto. Titolari: solo i nomi scritti in LOCALI; dove il nome e' vuoto si scrive "lo staff di …", senza inventare nomi.
**Viti**: `verdeDi` tiene le piante una per una (per gli urti), ma si disegnano quattro alla volta con `filare1` (stadio `viti`, distanza `q.viti`). **Pose in moto**: `meta.posa` del mezzo (`moto_custom`), altrimenti `moto_guida` (scooter); dopo aver toccato `meta` in `risorse/auto/*.json` rifare `node strumenti/indice-luoghi.mjs`. **Immagini**: quelle ridotte per i telefoni si liberano dopo il primo disegno (`caricatore.js`): non clonare quelle texture e non rileggerne i pixel, c'e' `userData.media`.
**API fissate fra i moduli** (chi le offre / chi le usa con `?.`):
- `G.attivita` {elenco:[{id,titolo,luogo,x,z,orario:[da,a],premio,abilita,icona,testo}], avvia(id,{missione})→Promise<{riuscita,punti,premio}>, incorso}. Id: caffe, barman, cesello, occhiali, dolci, ricambi, salone (Paresteta), cucina, cena, padel, consegne, gara, foto, oggetti, rigori, e dentro il Mixò (`interno`) biliardo, freccette, carte (briscola): `giochi/mixo-comuni.js` = avversari, puntate, torneo della sera (evento con `gioco` in vita.js) e trofei (`stato.trofei`); fisica e avversario del biliardo in `biliardo-fisica.js`; prova `node strumenti/prove/mixo.mjs biliardo|freccette|carte solo=mano|intere|torneo`.
- `G.interni` {entra(id)→Promise, esci()→Promise, dentro:null|id, rifai([x,z,giro])→Promise, posto(id)→{x,z,y,r} porta in strada, punti(id)→{titolare,banco,gioco:{x,y,z,r,cam:{da,a,fov}},…}}. Id: mixo, capone, arteoro, sublime, diram, paresteta, casa, ristorante.
- Sala giochi (Corso Repubblica): fuori e' un'attivita' come le altre (`strumenti/mondo/attivita.csv`), dentro e' `mondo/sala-giochi.js`; chi ha un interno ma non una facciata su misura sta in `DENTRO_ATTIVITA` (`mondo/locali.js`). I giochi sono in `gioco/giochi/sala-giochi.js`: biliardo (id `biliardo_sala`: `biliardo` e' quello del Mixò), biliardino e flipper (posta 2/5/10, si vince il doppio o il triplo), slot (torna il 91%) e roulette (torna il 97,3%). Solo soldi del gioco: mai collegarli a soldi veri. Conti e difficolta': `strumenti/prove/sala.mjs`.
- `G.inviti` (app/gioco/inviti.js) `metti({x,z,y,r,testo,quando,fa,auto})`→togli: e' l'unico modo di mostrare "E …".
- `G.garage` {vendita:[{modello,nome,prezzo,tinte,testo}], mie:[…], compra(modello,tinta)→{ok,motivo}, rifornisci(v), ripara(v), vernicia(v,tinta), lava(v)}.
- `G.missioni` {capitolo, passo, titolo, obiettivo, capitoli:[{titolo,fatto}], attiva, avvia(n), riprova()}; `G.vita` {bisogno(nome,delta), esercita(nome,q), relazione(nome,delta), dormi(), …}.
- **Salvataggio**: solo finita una missione (evento `missioneFinita` → `gioco/ripresa.js` → `salvataggio.js scriviDaSolo`, chiave di sempre + `qui` = dove si riparte con «Continua») e dormendo alla Masseria; chiudendo prima si perde il resto. Mai da ospite ne' con `stato.provino`. **Provare le missioni**: cinque tocchi sul titolo del menu (o `?missioni`), si sceglie il capitolo; in pausa → Missioni c'e' «Salta al pezzo dopo».
- `G.dialoghi.parla({chi:Persona|personaggio, nome, battute:[{chi,nome,testo,clip}], scelte:[{testo,vai|f,bloccata}]})`→Promise<indice scelta>; `G.telefono` {apri(app), chiudi(), aperto, messaggio({da,testo}), chiamata({da,battute})→Promise}; `G.menu.mostra('inizio'|'pausa'|null)` + evento `inizia` {modo:'continua|nuova|ospite', personaggio:{base,nome,tinte}}.
- `G.radar` {meta({x,z}|null), segna(id,{x,z,icona,colore,nome,fisso}), togli(id)}; `G.hud` {interazione, obiettivo, aiuto, banner, notifica, barra(nome,val|null), nascondi(bool)}.
- `G.gente` {respingi, bersaglio, colpo, buttaFuori, scendeGuidatore, vicino, personaggio({id,persona,nome,x,y,z,r,clip,tinte,intoccabile})→{via(),persona,g}, fuga}; `G.forze` {livello, azzera(), reato(tipo,p)}; `G.traffico` {ferma(v)}.
- `G.suono` {suona(nome,{p,vol,tono}), ciclo(nome,{p,vol})→{ferma,volume,tono}, radio(n), volume(canale,v)}; `G.effetti` {disegna(), ridimensiona(w,h,s)}.
- `G.meteo` (app/mondo/meteo.js) {pioggia 0..1, bagnato 0..1, piove, giorno(g) e' un giorno di pioggia?, ore(g)→[da,a], metti(0..1|null, subito)}: un giorno su sette, mai nella prima ora di gioco vero (`G.stato.giocati`, secondi) ne' durante il primo capitolo. Muove `G.nuvole`, `G.cielo.coperto` e `comuni.uBagnato` (strade lucide e pozze nel materiale del paese).
- `G.treno` (app/mondo/treno.js) {parti(verso 1|-1), ferma(), attivo, vetture}: regionale generico, ogni 6-10 minuti, sulla linea vera; corpo cinematico Rapier + solidi in `G.citta.urti` solo quando il giocatore e' entro 130 m. Suoni fatti dai moduli: `G.suono.cicliMiei[nome]=[durata,f]` (continui) e `G.suono.fatti[nome]=[durata,f]` (brevi).
- Campagna da lontano (app/mondo/campagna.js): mappa dall'alto dipinta all'avvio con campi, filari, boschi, strade e muretti veri (`comuni.tMappa`), usata dal terreno oltre 60-210 m; sopra, chiome lontane in un disegno solo.
- Tempo e fluidita' (`app/nucleo.js`): `G.lento` (1 = normale, .3 = rallentatore; comandi e telecamera restano al passo vero, `G.tempo.reale`), `G.grigio(0..1)` colori spenti a schermo intero, `G.ritmo` (1 = ogni fotogramma, 2 = 30 fissi sul telefono), `G.leggero` 0..2, `G.folla` (1/.7/.5: chi crea persone e auto moltiplica per questo), `G.ombreOgni`. La nitidezza cala da sola se il dispositivo fatica e risale fino a `pixelMax` se e' veloce.
- Apertura della partita nuova: `app/interfaccia/arrivo.js` (telecamera dall'alto fino alle spalle del protagonista). Nelle prove automatiche si salta da sola; per vederla `globalThis.PROVA_ARRIVO = true`.
- `app/mondo/appoggio.js`: ombra di contatto sotto mezzi e persone (due InstancedMesh). Si aggiorna dentro `G.disegna`, quando le posizioni sono definitive; legge `G.veicoli.tutti` e i gruppi di `G.scena` con `userData.persona`. I materiali dei mezzi hanno `shadowSide` doppio perché i modelli sono aperti sotto.
- Spiegazioni nella storia (`app/gioco/spiega.js`): Nico e il telefono, Enrico che mostra la casa stanza per stanza, `QUIETE` (stelle e carabinieri). Furgone di Gianmarco con le scritte: `app/gioco/furgone-diram.js`.
- Niente piu' "salta il viaggio": chi ha fretta paga il taxi dal telefono, app Mappa (prezzo secondo la strada). Il taxi non parte con un tempo che corre, con le stelle o quando la missione vuole la sua auto (`regia.serveAuto`).
- Quattro e cinque stelle (`app/attori/fuoco.js`): i carabinieri sparano (`G.forze.fuoco.spara`) e arriva l'elicottero (`G.forze.elicotteri`, due a cinque stelle sul computer), che dopo 75 secondi va via e poi torna. Di notte ha il faro.
- Auto per livello: in `garage.js` ogni voce del LISTINO ha il livello da cui si vende. La Toro non si compra: gira col padrone, chiusa (`v.chiusa`), e dal livello 5 si vince con la sfida `EXTRA.toro` in `capitoli.js` (`G.missioni.sfida/avviaSfida`; `stato.memoria.toro`).
- Prova con foto di tutto questo: `node strumenti/prove/novita.mjs casa|furgone|polizia|anello|telefono|toro cartella [ora|alto]`.

## Gare, sfida di Rocco e rotonda
- `M.pista(lungo, giro)` in `app/gioco/missioni.js` da' i punti di passaggio: Via Roma, piazza, Corso Gramsci (col giro anche Via Matteotti e Via Cairoli), distributore, rettilineo. La linea la fa `linea()` in `mezzi.js`; `allarga()` la sposta dove c'e' un palo, `spazio()` tiene i rivali lontani dagli ostacoli.
- Tappe ogni 100 m: prossima verde, le altre gialle, traguardo a scacchi. `R.gara()` in `radar.js` le disegna su radar e mappa.
- Chi aggiusta la Stoccarda con Gianmarco: `SQUADRA` in `capitoli.js` (nomi, mestieri, battute). `v.scarico = true` = scarico sportivo, rombo piu' basso e forte (`suono.js`).
- Stoccarda e Toro sopra i 110 km/h si incollano alla strada (`incollata` in `telaio.js`); gli altri mezzi non sono toccati. Prova: `strumenti/prove/tenuta.mjs`. La gara guidata coi tasti: `strumenti/prove/gara.mjs`.
- Le vie rifatte dalle foto di fine anno: `veri/zona-mt.js` (Via Matteotti e fine di Via Manzoni), `veri/zona-mg.js` (Via delle Magnolie e inizio di Via dello Sport), `veri/zona-mf.js` (ritocchi sparsi: quartiere sud, Corso Gramsci, Piazza del Rosario, Via Roma est, Via Lungogravina, piazza). I disegni a quadretti sui muri (`murale_cuore`, `murale_gufo`) e la rete arancione sono in `arredo_terrazza.mjs`.
- Le trentadue vie che prima erano tutte inventate, rifatte da 111 foto a piedi: `veri/zona-va.js`, `zona-vb.js`, `zona-vc.js`, `zona-vd.js`, `zona-ve.js`, `zona-vf.js` (in testa a ogni file c'e' l'elenco delle vie). I corpi nuovi 9960-9973 sono palazzi che la carta non aveva. Le case tolte con `via_case` non lasciano piu' il buco: `suolo.py` richiude il terreno. I recinti nuovi (azzurra, fumo, doghe, palizzata, ponteggio…) sono in `arredo_terrazza.mjs` e in `citta.js` (TIPI, MODULO e altezze). Dopo ogni zona nuova si lancia anche `node strumenti/prove/schede.mjs tutte`: e' l'unica prova che trova i muretti messi di traverso a una strada.
- Le scritte sui muri e sulle insegne stanno in una tela sola da 208 posti (`POSTI` in `vera.js`): prima di inventare un colore nuovo per la stessa scritta, riusare quello che c'e'. `schede.mjs tutte` dice quanti posti sono presi, `attivita.mjs` si ferma se non bastano.
- La rotonda prima di Sacramento: `app/mondo/rotonda.js` (cordolo), `veri/zona-ro.js` (alberi), `veri/zona-m.js` (cartelli e frecce).
