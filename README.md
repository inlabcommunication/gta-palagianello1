# New Life

> **Riprendi il lavoro da qui: [PASSAGGIO.md](PASSAGGIO.md)** (a che punto siamo, cosa manca, come ripartire).

*Un paese vero. Una vita tutta tua.* Gioco 3D realistico a mondo aperto, in terza persona, per telefono e PC, dentro il browser.
Si gioca nel paese vero di Palagianello (TA): strade, case, colline, gravina e campagna fino alla Masseria Sacramento, in scala 1:1.
Gioco indipendente di InLab Communication, non affiliato a Rockstar Games o Take-Two Interactive.

> **Nome.** Il gioco si chiama **New Life** (il paese è Palagianello). Il nome di prima non si usa più da nessuna parte.
> Si cambia in un posto solo: `app/nome.js`.

## Provarlo
| Cosa | Comando | Risultato |
|---|---|---|
| Preparare | `npm install` | una volta sola |
| Costruire il sito | `node build.mjs` | cartella `dist/sito/` da mettere su qualunque spazio web |
| Costruire anche il file unico | `node build.mjs unico` | `dist/new-life.html`: si apre con un doppio clic |

Serve un browser recente (Chrome, Edge, Firefox, Safari 16 o più nuovo) con la grafica 3D attiva. La qualità si adatta da sola al dispositivo.

## Comandi
| | PC | Telefono |
|---|---|---|
| Camminare / correre | WASD o frecce / Maiusc | levetta / pulsante corsa |
| Guardarsi intorno | mouse | trascina il dito |
| Saltare e scavalcare | Spazio | freccia su |
| Parlare, entrare, usare | E | tocca la scritta |
| Salire o rubare un mezzo, scendere | F | pulsante auto |
| Pugno / parata | J o clic / K o clic destro | pulsanti |
| Freno a mano, clacson, fari, radio | Spazio, H, L, R | pulsanti |
| Telefono, mappa, pausa | T, M, Esc | pulsanti in alto |

## Modalità
- **Nuova partita:** crei il personaggio e vivi la storia; Nico è la tua guida. All'inizio conosci solo lui: ogni missione sblocca un personaggio e il suo locale. Finita la storia la vita continua libera.
- **Gioca come ospite:** sei Nico e giri libero per il paese, senza missioni né telefonate. Puoi guidare, entrare nei negozi e, se vuoi, chiedere un lavoretto a chi ci lavora: fai il lavoro e ti pagano. Niente resta salvato.
- Si salva finendo una missione o dormendo. Il salvataggio resta sul dispositivo; chi entra con Google ne tiene una copia sul suo account.

## Dove sono le cose
| Cartella | Contenuto |
|---|---|
| `app/` | il gioco: `motore/` (grafica, fisica, suono), `mondo/` (paese, interni), `attori/` (persone, mezzi, carabinieri), `gioco/` (storia, attività, vita, garage), `interfaccia/` |
| `risorse/` | modelli, materiali, suoni, mappa, già compressi per il web |
| `strumenti/` | script che generano le risorse e prove automatiche (`strumenti/prove/`) |
| `crediti/` | autore e licenza di ogni cosa presa da altri: il gioco li mostra in "Crediti" |
| `src/` | il primo prototipo, tenuto come riferimento; `npm run build` non lo tocca |

`PROGETTO.md` spiega regole, misure, formati e contratto fra i moduli a chi ci lavora.

### Cambiare le cose più comuni
- **Nome del gioco:** `app/nome.js`.
- **Un locale** (nome, indirizzo, insegna, colori, titolare): `app/mondo/locali.js`; poi `node strumenti/indice-luoghi.mjs`.
- **Dialoghi e missioni:** `app/gioco/capitoli.js`.
- **Chi si sblocca e quando:** la tabella in `app/gioco/sblocchi.js`.
- **Prezzi e stipendi:** `app/gioco/vita.js`, `app/gioco/garage.js`.
- **Un modello 3D** (persona, auto, oggetto): `node strumenti/impacca.mjs modello.glb risorse/<cartella>/<nome>.json`, con i nomi dei pezzi scritti in `PROGETTO.md`.

## Da completare prima di pubblicarlo
- Nome senza marchi altrui; loghi ufficiali e via libera scritto di ogni attività (insegne, arredi e frasi sono provvisori).
- Account online, copia della partita e classifica ci sono (`app/online/`, vedi `PROGETTO.md`) ma restano spenti finché in `app/online/config.js` non c'è il `firebaseConfig`. Prima di aprirli a tutti serve un'informativa privacy (chi tratta i dati, per quanto, come farli cancellare).
- Volti: generici. Per le somiglianze servono modelli fatti da un artista e la liberatoria di ogni persona.
- Prove su telefoni veri di fasce diverse.

## Licenze dei dati
Strade, case e terreno: Regione Puglia – SIT · Strade e luoghi: © OpenStreetMap contributors (ODbL) · Rilievo: TINITALY, INGV (CC BY 4.0). Tutto il resto in `crediti/`.
