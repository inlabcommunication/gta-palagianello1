// Dalla seconda volta che si sbaglia lo stesso pezzo di una missione, appena si riprova esce un consiglio preciso su quello che e' andato storto. Il motivo e' quello scritto nella domanda «Riprova da qui».
// Un motivo nuovo = una riga in CONSIGLI: [come comincia il motivo, consigli dal primo in poi]. Prova: node strumenti/prove/consigli.mjs
const CONSIGLI = [
  [/^(Ti hanno battuto|Sei arrivat)/, ['Frena prima della curva e accelera quando ne esci: a metà curva si perde tempo.', 'Non urtare muri e guardrail: ogni botta costa secondi. Meglio una curva lenta che una botta.', 'Se ti vengono addosso, allarga e lasciali passare: li riprendi sul dritto.']],
  [/^Sei fuori percorso/, ['Passa nei cerchi uno alla volta: quello verde è il prossimo.', 'La strada della gara è segnata sulla mappa piccola: guardala prima degli incroci.']],
  [/^Ti ha notato/, ['Stagli più lontano, e non toccargli mai la macchina.', 'Tieni qualche metro in più quando frena o gira: è lì che si finisce troppo vicini.']],
  [/^(L’hai perso di vista|Ti è scappato)/, ['Stagli più vicino prima degli incroci: è lì che si perde.', 'Guarda il suo segno sulla mappa piccola: ti dice da che parte ha girato.']],
  [/^(Ti hanno arrestat|Ti hanno fermato)/, ['Allontanati dalle pattuglie e cambia spesso strada, finché le stelle si spengono.', 'Non fermarti e non urtare nessuno: ogni danno richiama altre pattuglie.']],
  [/^Tempo scaduto/, ['Segui la strada segnata sulla mappa piccola, senza cercare scorciatoie.', 'Parti subito e non fermarti a parlare: il tempo corre da quando comincia il pezzo.']],
  [/^Troppo tardi: il fuoco/, ['Comincia dalle fiamme più vicine alle case, poi passa alle altre.', 'In alto il getto va lontano, in basso arriva vicino: tienilo fermo sulla fiamma finché si spegne.']],
  [/^L’auto è andata/, ['Gli urti forti rompono l’auto: rallenta prima delle curve. Adesso è di nuovo sana.', 'Lascia più spazio alle macchine davanti: in frenata arrivi lungo.']],
  [/^Tre botte/, ['Vai piano e frena molto prima delle curve: qui non c’è fretta.']],
  [/^Sei finit/, ['Non stare fermo allo scoperto: muoviti e mettiti dietro qualcosa.', 'Affrontane uno alla volta, e allontanati quando ti resta poca vita.']]
];
/** il consiglio per questo motivo alla n-esima sconfitta (dalla seconda), o null: dopo l'ultimo ricomincia dal primo */
export const consiglio = (motivo, n) => { const c = n >= 2 && CONSIGLI.find(([r]) => r.test(motivo || ''))?.[1]; return c ? c[(n - 2) % c.length] : null; };
export async function creaConsigli(G) {
  let pronto = null, t = 0; G.bus.su('missione', o => { if (o?.fase === 'fallita') { pronto = consiglio(o.perche, G.missioni?.cadute || 0); t = 0; } });
  return { /** si aspetta di essere di nuovo in gioco: durante la domanda o al buio non lo leggerebbe nessuno */ aggiorna(dt) { if (!pronto) return; const M = G.missioni, P = G.giocatore; if (!M?.attiva) { if (!M?.fallita) pronto = null; return; } t = M.fallita || P.bloccato || P.ko || G.dialoghi?.aperto ? 0 : t + dt; if (t > 2.5) { G.bus.di('aiuto', { testo: pronto, tempo: 9 }); pronto = null; } } };
}
