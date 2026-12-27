// L'elenco dei moduli del gioco, nell'ordine in cui si accendono. Se uno non parte, il gioco va avanti lo stesso e lo dice.
// Ognuno si carica solo quando serve: un errore in un file non ferma gli altri.
import { Diario } from './motore/diario.js';
export const MODULI = [
  ['suono', async () => (await import('./motore/suono.js')).creaSuono], ['effettiM', async () => (await import('./motore/effetti.js')).creaEffetti],
  ['gente', async () => (await import('./attori/gente.js')).creaGente], ['traffico', async () => (await import('./attori/traffico.js')).creaTraffico], ['forze', async () => (await import('./attori/forze.js')).creaForze],
  ['meteo', async () => (await import('./mondo/meteo.js')).creaMeteo], ['treno', async () => (await import('./mondo/treno.js')).creaTreno],
  ['interni', async () => (await import('./mondo/interni.js')).creaInterni],
  ['hud', async () => (await import('./interfaccia/hud.js')).creaHud], ['radar', async () => (await import('./interfaccia/radar.js')).creaRadar], ['dialoghi', async () => (await import('./interfaccia/dialoghi.js')).creaDialoghi], ['telefono', async () => (await import('./interfaccia/telefono.js')).creaTelefono], ['tocco', async () => (await import('./interfaccia/tocco.js')).creaTocco], ['menu', async () => (await import('./interfaccia/menu.js')).creaMenu],
  ['vita', async () => (await import('./gioco/vita.js')).creaVita], ['garage', async () => (await import('./gioco/garage.js')).creaGarage], ['soccorso', async () => (await import('./gioco/soccorso.js')).creaSoccorso], ['fama', async () => (await import('./gioco/fama.js')).creaFama], ['conti', async () => (await import('./gioco/conti.js')).creaConti], ['banca', async () => (await import('./gioco/banca.js')).creaBanca], ['attivita', async () => (await import('./gioco/attivita.js')).creaAttivita], ['padel', async () => (await import('./gioco/padel-persone.js')).creaPadel], ['missioni', async () => (await import('./gioco/missioni.js')).creaMissioni]
];
/** accende i moduli; solo = elenco di nomi (per le prove) oppure tutti */
export async function accendi(G, solo, di = () => { }) { let n = 0; for (const [nome, prendi] of MODULI) { di(nome, ++n / MODULI.length); if (solo && !solo.includes(nome)) continue; try { const m = await Diario.tempo(nome, async () => (await prendi())(G)); G[nome] = m; if (m?.aggiorna) { m.nome = nome; G.aggiungi(m); } } catch (e) { console.error('modulo ' + nome, e); (G.guasti ||= []).push(nome + ': ' + e.message); } } G.bus.di('pronto', G); return G; }
