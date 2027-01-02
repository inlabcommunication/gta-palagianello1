// La prima volta il gioco spiega i comandi uno alla volta: un cerchio sul tasto, che cosa fa, e si va avanti quando lo si prova (o con «Avanti»). Prima a piedi, poi al primo mezzo. Si rivede da «Comandi».
import { interfaccia, el, icona, scriviH } from './base.js';
const CHIAVE = 'palagianello-lezioni';
export async function creaLezione(G) {
  const I = interfaccia(G), C = G.comandi, P = G.giocatore, L = { ora: null }; let fatte = {}, i = 0, dura = 0, letto = 0, t = 0, box = null, giro = null, prima = null, chiusa = 0; try { fatte = JSON.parse(localStorage.getItem(CHIAVE)) || {}; } catch { }
  if (fatte.piedi && fatte.altro === undefined) fatte.altro = 1; /* chi l'ha gia' vista tutta, prima che fosse in due parti */ let tutta = false;
  const segna = (n, salta) => { fatte[n] = 1; if (n === 'piedi') fatte.altro = salta ? 1 : fatte.altro || 0; try { localStorage.setItem(CHIAVE, JSON.stringify(fatte)); } catch { } }, ten = a => () => C.tenuto(a), K = (...k) => k.map(x => `<i class="tasto">${x}</i>`).join(''), B = t => `<b class="pulsa">${t}</b>`;
  /* si e' guardato intorno? conta quanto si e' girata la visuale col dito o col mouse (una ventina di gradi), non per quanto tempo: vale uguale su un telefono lento */ let visto = 0, girato = 0, caldo = 0, yaw = 0, pit = 0; const scosta = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))), guarda = () => { const V = G.camera; if (C.ultimoLook !== visto) { visto = C.ultimoLook; caldo = 2; /* la visuale si gira nel fotogramma dopo */ } if (caldo > 0) { caldo--; girato += scosta(V.yaw, yaw) + Math.abs(V.pitch - pit); } yaw = V.yaw; pit = V.pitch; return girato > .35; };
  /* ogni passo: su = che cosa si cerchia, n = titolo, d = spiegazione, ok = quando e' riuscito, s = per quanti secondi */
  const PASSI = {
    piedi: dita => dita ? [
      { su: '.toc .lev', n: 'Questa serve per muoverti', d: 'Metti il pollice sulla leva e spingila dove vuoi andare. Più la spingi, più vai svelto.', ok: () => C.forza > .3, s: .9 },
      { n: 'Guardati intorno', d: 'Trascina il dito sullo schermo, lontano dalla leva.', ok: guarda },
      { su: '.toc .corri', n: 'Questo serve per correre', d: 'Toccalo mentre cammini. Toccalo di nuovo e torni al passo.', ok: ten('corri'), s: .6 }] : [
      { n: 'Per muoverti', d: `Usa ${K('W', 'A', 'S', 'D')} o le frecce.`, ok: () => C.forza > .3, s: .9 },
      { n: 'Per guardarti intorno', d: 'Muovi il mouse.', ok: guarda },
      { n: 'Per correre', d: `Tieni premuto ${K('Maiusc')} mentre cammini.`, ok: ten('corri'), s: .6 }],
    /* il resto arriva finita la prima missione: all'inizio bastano tre cose */ altro: dita => dita ? [
      { su: '.zoo', n: 'Questi servono per lo zoom', d: '− allontana e vedi di più, + avvicina. Puoi anche usare due dita sullo schermo.', ok: () => Math.abs(G.camera.lib - prima.lib) > .5 },
      { su: '.toc .salta', n: 'Questo serve per saltare', d: 'Anche per scavalcare un muretto.', ok: ten('salta') },
      { su: '.toc .pugno', n: 'Questo è il pugno', d: 'Per difenderti. Ma se fai danni prendi le stelle e arrivano i carabinieri!', ok: ten('pugno') },
      { su: '.hud .rad', n: 'Questa è la cartina', d: 'Toccala per aprire la mappa grande, vedere i posti e scegliere dove andare.', ok: () => I.bloccato('mappa') },
      { su: '.toc .telefono', n: 'Questo è il telefono', d: 'Dentro ci sono messaggi, missioni, taxi, le tue auto e la fotocamera.', ok: () => G.telefono?.aperto },
      { su: '.toc .menu', n: 'Questa è la pausa', d: 'Ferma il gioco. In «Comandi» puoi rivedere questa spiegazione quando vuoi.' },
      { n: 'E per guidare?', d: `Vai vicino a un’auto o a una moto: compare il tasto ${icona('auto', true)}. Toccalo e sali.` }] : [
      { n: 'Per lo zoom', d: 'Gira la rotella del mouse: indietro vedi di più, avanti ti avvicini.', ok: () => Math.abs(G.camera.lib - prima.lib) > .5 },
      { n: 'Per saltare', d: `Premi ${K('Spazio')}. Serve anche per scavalcare un muretto.`, ok: ten('salta') },
      { n: 'Per difenderti', d: `${K('Clic')} è il pugno, ${K('Clic destro')} la parata. Ma se fai danni arrivano i carabinieri!`, ok: ten('pugno') },
      { n: 'Per parlare, entrare, usare', d: `Premi ${K('E')} quando compare la scritta in basso a destra.` },
      { su: '.hud .rad', n: 'La mappa', d: `Premi ${K('M')} per vedere i posti e scegliere dove andare.`, ok: () => I.bloccato('mappa') },
      { n: 'Il telefono', d: `Premi ${K('T')}: messaggi, missioni, taxi, le tue auto e la fotocamera.`, ok: () => G.telefono?.aperto },
      { n: 'E per guidare?', d: `Vai vicino a un’auto o a una moto e premi ${K('F')}. Con ${K('Esc')} fermi il gioco: in «Comandi» rivedi questa spiegazione.` }],
    auto: dita => dita ? [
      { su: '.toc .gas', n: 'Questo è il gas', d: 'Tienilo premuto e parti.', ok: () => (P.auto?.telaio?.v ?? 0) > 3.5, s: .8 },
      { su: '.toc .lev', n: 'Questa serve per girare', d: 'Muovi la leva a destra o a sinistra mentre vai.', ok: () => Math.abs(C.mov.x) > .35, s: .4 },
      { su: '.toc .freno', n: 'Questo serve per frenare', d: 'Tienilo premuto finché non ti fermi.', ok: () => C.virtuali.freno, s: .4 },
      { su: '.toc .mano', n: 'Questo serve per derapare', d: 'Prendi velocità, metti la leva di lato e tienilo un attimo: il mezzo scivola in curva. Lascialo per riprenderlo.', ok: ten('salta'), s: .25 },
      { su: '.toc .freno', n: 'Lo stesso tasto fa la retromarcia', d: 'Da fermo c’è scritto RETRO: tienilo premuto e vai indietro.', ok: () => (P.auto?.telaio?.v ?? 0) < -.6, s: .3 },
      { su: '.toc .clac', n: 'Questo è il clacson', d: 'Per farti largo. Accanto c’è la radio.', ok: ten('clacson') },
      { su: '.toc .scendi', n: 'Questo serve per scendere', d: 'Toccalo quando sei arrivato: il mezzo si ferma e scendi.' }] : [
      { n: 'Per guidare', d: `${K('W')} acceleri, ${K('A', 'D')} giri.`, ok: () => (P.auto?.telaio?.v ?? 0) > 3.5, s: .8 },
      { n: 'Per frenare e fare retromarcia', d: `Tieni premuto ${K('S')}: prima frena, poi va indietro.`, ok: ten('giu'), s: .5 },
      { n: 'Per derapare', d: `Prendi velocità, gira e tieni un attimo ${K('Spazio')}.`, ok: ten('salta'), s: .25 },
      { n: 'Clacson, radio e fari', d: `${K('H')} clacson, ${K('R')} radio, ${K('L')} fari.` },
      { n: 'Per scendere', d: `Premi ${K('F')}.` }]
  };
  const via = () => { box?.remove(); giro?.remove(); box = giro = null; L.ora = null; }, passi = () => PASSI[L.ora](C.tocco), avanti = () => { i++; dura = 0; chiusa = .25; if (i >= passi().length) { segna(L.ora); via(); } else mostra(); };
  function mostra() {
    const l = passi(), p = l[i]; prima = { lib: G.camera.lib }; letto = 0; visto = C.ultimoLook; girato = caldo = 0; yaw = G.camera.yaw; pit = G.camera.pitch; if (!box) { box = el('<div class="lez" hidden><div class="pan"><small></small><b></b><p></p><div class="fa"><button class="av"></button><button class="sa">Salta tutto</button></div></div></div>', I.radice); giro = el('<i class="lez-giro" hidden></i>', I.radice); const [a, s] = box.querySelectorAll('button'); for (const [b, f] of [[a, avanti], [s, () => { segna(L.ora, true); via(); }]]) { b.addEventListener('pointerdown', e => e.stopPropagation()); b.onclick = e => { e.stopPropagation(); f(); }; } }
    scriviH(box.querySelector('small'), `${L.ora === 'auto' ? 'Come si guida' : 'I comandi'} · ${i + 1} di ${l.length}`); scriviH(box.querySelector('b'), p.n); scriviH(box.querySelector('p'), p.d); box.querySelector('.av').textContent = i === l.length - 1 ? 'Ho capito' : 'Avanti'; box.classList.remove('fatto'); const q = box.firstChild; q.style.animation = 'none'; void q.offsetWidth; q.style.animation = '';
  }
  /** la fa partire da capo: 'piedi' o 'auto' */ L.rivedi = n => { delete fatte.piedi; delete fatte.auto; fatte.altro = 0; tutta = true; if (n === 'auto') fatte.piedi = fatte.altro = 1; else if (n) fatte.auto = 1; i = 0; L.resta = null; via(); }; L.visibile = () => !!box && !box.hidden; L.attiva = () => !!L.ora; L.spegni = () => { fatte = { piedi: 1, auto: 1, altro: 1 }; via(); };
  const libero = () => !I.bloccato() && !I.scelte && !document.querySelector('#gui>.dial,#gui>.men,.caric,.arr,.gio:not([hidden])') && !P.bloccato && !P.ko && !G.pausa && !G.interni?.dentro && !G.visita?.attiva && !(G.forze?.livello > 0) && !G.camera.scena;
  let gioca = false, calma = 0; const su = [G.bus.su('inizia', d => { gioca = !/prova|riprendi/.test(d?.modo || '') && !globalThis.PROVA_SENZA_LEZIONE; })];
  L.aggiorna = dt => {
    if (!gioca) return; chiusa -= dt; if (L.ora) { /* riuscito? si lascia vedere la spunta un attimo e si passa oltre */ const p = passi()[i]; if (p?.ok && chiusa < 0 && !box.classList.contains('fatto')) { dura = p.ok() ? dura + dt : Math.max(0, dura - dt * .5); if (dura >= (p.s || .02)) { box.classList.add('fatto'); chiusa = .9; G.suono?.suona?.('ok', { vol: .35 }); } } else if (box?.classList.contains('fatto') && chiusa < 0) avanti(); }
    if ((t -= dt) > 0) return; const passati = .12 - t; t = .12; calma = libero() ? calma + .12 : 0; /* non spunta nell'attimo prima di un dialogo */ const vuole = P.auto ? 'auto' : fatte.piedi ? 'altro' : 'piedi', ora = vuole !== 'altro' || tutta || G.stato.ospite || (G.stato.missione || 0) >= 1 && !G.missioni?.attiva; if (L.ora && L.ora !== vuole) { /* salito a meta' spiegazione: quella a piedi riprende dopo */ if (L.ora === 'auto') segna('auto'); else L.resta = [L.ora, i]; via(); } if (!L.ora && ora && !fatte[vuole] && calma > 1) { L.ora = vuole; i = L.resta?.[0] === vuole ? L.resta[1] : 0; if (i >= passi().length) i = 0; dura = 0; chiusa = .5; mostra(); } if (!L.ora) return;
    /* il riquadro non copre mai il tasto giallo di chi sta davanti a una porta o a qualcuno; e se uno gioca senza badarci, dopo un po' va avanti da solo (il primo no: senza la leva non si gioca; in auto nemmeno) */ const primo = L.ora === 'piedi' && !i, si = libero() && (primo || !C.tocco || !G.inviti?.ora); box.hidden = !si; if (si && !primo && L.ora !== 'auto' && (letto += passati) > 14) { avanti(); return; } const p = passi()[i], e = p.su && document.querySelector('#gui ' + p.su), q = si && e && !e.hidden ? e.getBoundingClientRect() : null, c = q?.width ? q : null; giro.hidden = !c; if (c) { const m = 7; Object.assign(giro.style, { left: c.left - m + 'px', top: c.top - m + 'px', width: c.width + m * 2 + 'px', height: c.height + m * 2 + 'px', borderRadius: getComputedStyle(e).borderRadius === '50%' ? '50%' : '1.2em' }); } box.classList.toggle('su', !!c && c.top + c.height / 2 < innerHeight * .45);
  };
  L.via = () => { via(); su.forEach(f => f?.()); }; return L;
}
