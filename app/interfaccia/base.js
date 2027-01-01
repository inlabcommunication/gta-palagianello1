// Le basi dell'interfaccia: contenitore, stile, caratteri, icone, tasti, impostazioni. Tutti i moduli a schermo partono da qui.
import { suono, foto } from '../motore/caricatore.js'; import * as Salva from '../gioco/salvataggio.js'; import { STILE } from './stile.js'; import { DATI } from './icone-dati.js';
export const sicuro = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const euro = n => { n = +n || 0; const i = Math.abs(n - Math.round(n)) < .005; return n.toLocaleString('it-IT', { minimumFractionDigits: i ? 0 : 2, maximumFractionDigits: i ? 0 : 2, useGrouping: 'always' }) + ' €'; };
export const orario = o => { o = ((o % 24) + 24) % 24; const m = Math.floor(o * 60 + .001); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
export const metri = d => d < 1000 ? Math.round(d / 10) * 10 + ' m' : (d / 1000).toLocaleString('it-IT', { maximumFractionDigits: 1, minimumFractionDigits: 1 }) + ' km';
/** crea un elemento da un pezzo di HTML */
export function el(html, padre) { const t = document.createElement('template'); t.innerHTML = html.trim(); const e = t.content.firstElementChild; padre?.append(e); return e; }
/** scrive solo se e' cambiato: niente lavoro inutile a ogni fotogramma */
export const scrivi = (e, t) => { if (e._t !== t) { e._t = t; e.textContent = t; } };
export const scriviH = (e, t) => { if (e._t !== t) { e._t = t; e.innerHTML = t; } };
export const classe = (e, c, si) => { const k = '_c' + c; si = !!si; if (e[k] !== si) { e[k] = si; e.classList.toggle(c, si); } };
export const icona = (n, pieno = false) => { const d = DATI[n] || DATI.punto; return pieno && d[1] ? `<svg class="ic pieno" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${d[1]}"/></svg>` : `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d[0]}"/></svg>`; };
const vie = new Map(), via = d => { let p = vie.get(d); if (!p) vie.set(d, p = new Path2D(d)); return p; };
/** disegna un'icona su una tela 2D, centrata in x,y */
export function disegnaIcona(k, n, x, y, lato, colore, pieno = true) { const d = DATI[n] || DATI.punto; k.save(); k.translate(x - lato / 2, y - lato / 2); k.scale(lato / 24, lato / 24); if (pieno && d[1]) { k.fillStyle = colore; k.fill(via(d[1]), 'evenodd'); } else { k.strokeStyle = colore; k.lineWidth = 2.1; k.lineCap = k.lineJoin = 'round'; k.stroke(via(d[0])); } k.restore(); }
/** segnaposto tondo delle cartine */
export function bollo(k, x, y, r, ic, colore = '#fff', fondo = '#14171b') { k.beginPath(); k.arc(x, y, r + 1.6, 0, 7); k.fillStyle = 'rgba(0,0,0,.55)'; k.fill(); k.beginPath(); k.arc(x, y, r, 0, 7); k.fillStyle = colore; k.fill(); disegnaIcona(k, ic, x, y, r * 1.42, fondo); }
/** immagine da risorse/ come <img> (anche dalla pagina in un file solo) */
/** come foto, ma l'indirizzo dell'immagine resta buono: serve come sfondo nelle pagine */ const figure = new Map(); export const figura = f => { if (!figure.has(f)) figure.set(f, foto(f, 7, true).catch(e => { figure.delete(f); throw e; })); return figure.get(f); };
const CARATTERI = [['Barlow C', 500, 'barlow-500'], ['Barlow C', 600, 'barlow-600'], ['Barlow C', 700, 'barlow-700'], ['Barlow C', 700, 'barlow-700-italic', 'italic'], ['Titoli', 400, 'titoli']]; let vestita = null;
/** stile e caratteri, una volta sola */
export function vesti() { if (vestita) return vestita; const s = document.createElement('style'); s.id = 'stile-gioco'; s.textContent = STILE; document.head.append(s); return vestita = Promise.allSettled(CARATTERI.map(async ([f, w, n, st]) => { const c = new FontFace(f, await suono(`caratteri/${n}.woff2`), { weight: String(w), style: st || 'normal' }); await c.load(); document.fonts.add(c); })); }
export const OPZIONI = { qualita: '', musica: .6, effetti: .9, voci: 1, muto: false, sensibilita: 1, inverti: false, testi: 'normali', /** metri in piu' o in meno della telecamera (zoom.js) */ lontano: 0 };
/** le due facce del pulsante dell'audio: quale si vede lo decide la classe 'muto' su #gui */ export const DUE_AUDIO = `<i class="a1">${icona('volume')}</i><i class="a0">${icona('volume_no')}</i>`;
/** il punto di incontro dei moduli a schermo: G.interfaccia */
export function interfaccia(G) {
  if (G.interfaccia) return G.interfaccia; const radice = document.getElementById('gui') || el('<div id="gui"></div>'), C = G.comandi, blocchi = new Map(), ascolti = []; let vecchie = {}; try { vecchie = Salva.opzioni?.() || {}; } catch { }
  (G.ui || document.body).append(radice); const I = G.interfaccia = { radice, hud: el('<div class="hud"></div>', radice), pronti: vesti(), opz: { ...OPZIONI, ...vecchie } };
  /** una finestra ferma i comandi (e se vuole il gioco); piu finestre insieme non si pestano i piedi */
  I.blocca = (nome, si, o = {}) => { if (si) blocchi.set(nome, o); else if (!blocchi.delete(nome)) return; const v = [...blocchi.values()]; C.attivo = !v.some(b => b.comandi !== false); G.pausa = v.some(b => b.pausa); if (si) { if (document.pointerLockElement) I.eraPreso = true; C.sgancia?.(); } else if (!v.length && I.eraPreso) { I.eraPreso = false; if (!C.tocco) C.aggancia?.(); } classe(radice, 'in-pausa', G.pausa); if (radice.parentNode) classe(radice.parentNode, 'altro-sopra', blocchi.has('menu') || blocchi.has('mappa') || blocchi.has('telefono')); for (const n of ['menu', 'mappa', 'dialogo', 'telefono']) classe(radice, 'in-' + n, blocchi.has(n)); };
  I.bloccato = n => n ? blocchi.has(n) : blocchi.size > 0; /** scelte e piani di gioco aperti: la pausa non ci si mischia e il mouse resta libero */ I.scelte = 0; C.libero = () => I.scelte > 0;
  /** ascolta i tasti-azione prima del gioco (funziona anche in pausa); f torna true se l'ha usato lei. ordine alto = prima */
  I.ascolta = (f, ordine = 0) => { const a = { f, ordine }; ascolti.push(a); ascolti.sort((p, q) => q.ordine - p.ordine); return () => { const i = ascolti.indexOf(a); if (i >= 0) ascolti.splice(i, 1); }; };
  const prima = C.suAzione; C.suAzione = a => { for (const { f } of [...ascolti]) { let u = false; try { u = f(a); } catch (e) { console.error('tasto ' + a, e); } if (u) { const at = C.attivo; C.attivo = true; C.colpo(a); C.attivo = at; return; } } prima?.(a); };
  // Invio su un pulsante lo gestiamo noi (azione), se no scatterebbe due volte
  radice.addEventListener('keydown', e => { if ((e.code === 'Enter' || e.code === 'Space') && /^(BUTTON|SUMMARY)$/.test(e.target.tagName)) e.preventDefault(); if (e.target.tagName === 'INPUT' && e.target.type === 'text' && e.code === 'Enter') e.target.blur(); }); radice.addEventListener('contextmenu', e => e.preventDefault());
  /** muove la scelta fra i pulsanti di un riquadro con frecce o controller */
  I.naviga = (dove, a) => { const l = [...dove.querySelectorAll('button:not(:disabled),input,summary')].filter(b => b.offsetParent !== null); if (!l.length) return false; let i = l.indexOf(document.activeElement); if (a === 'giu' || a === 'su') { i = i < 0 ? 0 : (i + (a === 'giu' ? 1 : -1) + l.length) % l.length; l[i].focus(); l[i].scrollIntoView({ block: 'nearest' }); return true; } if ((a === 'azione' || a === 'salta') && i >= 0) { l[i].click(); return true; } if ((a === 'sx' || a === 'dx') && l[i]?.type === 'range') { l[i][a === 'dx' ? 'stepUp' : 'stepDown'](); l[i].dispatchEvent(new Event('input', { bubbles: true })); return true; } return false; };
  /** applica (e salva) le impostazioni */
  I.applica = (n = {}, salva = true) => { const o = Object.assign(I.opz, n); C.sens = +o.sensibilita || 1; C.invertiY = !!o.inverti; classe(radice, 'testi-grandi', o.testi === 'grandi'); G.suono?.volumi?.({ musica: o.musica, effetti: o.effetti, voci: o.voci, muto: o.muto }); classe(radice, 'muto', !!o.muto); radice.querySelectorAll('[data-k=muto] button').forEach(b => b.classList.toggle('si', !!b.dataset.v === !!o.muto)); G.bus.di('opzioni', o); if (salva) { try { if (Salva.scriviOpzioni) Salva.scriviOpzioni(o); else localStorage.setItem('palagianello-opzioni', JSON.stringify(o)); } catch { } } };
  /** spegne e riaccende tutto l'audio (tasto N, pulsante con l'altoparlante); i volumi scelti restano quelli */
  I.audio = si => { I.applica({ muto: !si }); G.hud?.notifica?.({ titolo: si ? 'Audio acceso' : 'Audio spento', testo: C.tocco ? 'Si cambia col pulsante in alto a destra' : si ? 'Premi N per spegnerlo' : 'Premi N per riaccenderlo', icona: si ? 'volume' : 'volume_no', tempo: 2 }); };
  I.tastoAudio = dove => { const b = el(`<button class="aud" aria-label="Accendi o spegni l’audio" title="Audio (N)">${DUE_AUDIO}</button>`, dove); b.onclick = () => I.audio(!!I.opz.muto); return b; };
  I.ascolta(a => a === 'muto' && (I.audio(!!I.opz.muto), true), 100);
  I.applica({}, false); return I;
}
/** quanti volti ha la striscia dei personaggi (strumenti/ritratti.mjs) */ export const VOLTI = 16;
/** mette nel riquadro il volto numero n dei personaggi del paese */
export const volto = (e, n) => { figura('interfaccia/amici.webp').then(i => { e.style.backgroundImage = `url(${i.src})`; e.style.backgroundSize = VOLTI * 100 + '% 100%'; e.style.backgroundPosition = `${n / (VOLTI - 1) * 100}% 0`; }).catch(() => { e.hidden = true; }); return e; };
