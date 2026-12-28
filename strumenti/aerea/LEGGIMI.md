# Confronto dall'alto fra il paese vero e il gioco
Serve a non dimenticare niente: spartitraffico, aiuole, parcheggi, alberi, cortili, tetti. Si fa **tutto il paese, un quadrato di 100 m alla volta**, non solo dove ci sono foto a piedi.
Vale anche per un paese nuovo, se la Regione pubblica foto aeree buone (qui: 2016, 2019 e 2023). Le foto aeree restano fuori dal repository: servono da guardare, non si copiano.

1. `dallalto.mjs cartella "x,z" …` fotografa il gioco da sopra (100x100 m).
2. `duo.py` / `zoom.py` / `tavole.py` mettono accanto le foto aeree di piu' anni e il gioco, stesso punto e stessa scala.
3. Si guarda ogni tavola e si scrive l'elenco di quello che manca, poi si corregge nelle zone (`app/mondo/veri/zona-al.js`).
4. `alberi_mancanti.py` e `sparsi.py` trovano le chiome vere che nel gioco non ci sono -> `app/mondo/veri/alberi-visti.js`.
5. `tetti_misura.py` misura il colore dei tetti -> `strumenti/mondo/tetti.py` -> `app/mondo/tetti.js`.
6. `buchi.mjs` + `buchi.py`: il gioco da sopra col vuoto rosa, per trovare dove manca il terreno.
7. `contorni.py out.jpg lato "x0,z0" …`: contorni di tutte le case sopra la foto aerea. **Da fare per primo in un paese nuovo**: la carta puo' essere vecchia di anni e qui mancavano 12 palazzine (`veri/zona-pa.js`). Un rettangolo chiaro senza ombra non e' una casa: e' un piazzale di cemento.
7. `node strumenti/prove/pedoni.mjs` (percorsi che toccano i muri) e, se serve, `node strumenti/libera_pedoni.mjs`.

I percorsi in testa agli script (`/tmp/gta`, `/opt/lavoro/geo`) sono cartelle di lavoro: si cambiano secondo il computer.

**Dall'alto non si vedono** facciate, insegne, colori dei muri, segnali e altezze: per quelli servono le foto a piedi.
