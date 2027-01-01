// Apre Chromium con al massimo 3 istanze insieme su tutta la macchina (4 processori soli): usalo in ogni prova.
import { createRequire } from 'node:module'; import { mkdirSync, openSync, writeSync, closeSync, unlinkSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { extname, join, normalize } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const D = "/tmp/posti-browser", POSTI = 3; mkdirSync(D, { recursive: true });
const vivo = p => { try { process.kill(p, 0); return true; } catch { return false; } };
async function posto() { for (;;) { for (let i = 0; i < POSTI; i++) { const f = `${D}/${i}`; try { const h = openSync(f, 'wx'); writeSync(h, String(process.pid)); closeSync(h); return () => { try { unlinkSync(f); } catch { } }; } catch { try { const p = +readFileSync(f, 'utf8'); if (p && !vivo(p)) unlinkSync(f); } catch { } } } await new Promise(r => setTimeout(r, 300 + Math.random() * 300)); } }
const TIPI = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.wasm': 'application/wasm', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
/** Server di file: radice = cartella; extra = {'/percorso': contenuto} */
export async function servi(radice, extra = {}) {
  const s = createServer(async (q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), p = u === '/' ? '/index.html' : u; try { const b = extra[p] !== undefined ? extra[p] : await readFile(join(radice, normalize(p))); r.writeHead(200, { 'content-type': TIPI[extname(p)] || 'text/plain', 'cache-control': 'no-store' }); r.end(b); } catch { r.writeHead(404); r.end('no'); } });
  await new Promise(k => s.listen(0, '127.0.0.1', k)); return { url: `http://127.0.0.1:${s.address().port}/`, chiudi: () => s.close() };
}
/** const b = await apri({w,h,telefono}); b.pagina ...; await b.chiudi() */
export async function apri(o = {}) {
  const lascia = process.env.SUBITO ? () => { } : await posto(); process.on('exit', lascia);
  const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const ctx = await br.newContext({ viewport: { width: o.w || 1280, height: o.h || 720 }, deviceScaleFactor: o.dpr || 1, hasTouch: !!o.telefono, isMobile: !!o.telefono, /* si presenta come un iPhone: il gioco sceglie da solo la versione leggera, come su quello vero */ ...(o.telefono ? { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' } : {}), locale: 'it-IT' });
  /* le prove non vogliono la spiegazione dei comandi davanti, e usano ancora la partita da ospite (che nel gioco non si vede piu') */ if (!o.vero) await ctx.addInitScript(() => { globalThis.PROVA_SENZA_LEZIONE = true; globalThis.PROVA_OSPITE = true; }); const pagina = await ctx.newPage(), errori = []; pagina.on('pageerror', e => errori.push('ERRORE ' + (e.stack || e).toString().slice(0, 600))); pagina.on('console', m => { if (m.type() === 'error') errori.push('console: ' + m.text().slice(0, 400)); });
  return { pagina, ctx, errori, chiudi: async () => { await br.close(); lascia(); } };
}
