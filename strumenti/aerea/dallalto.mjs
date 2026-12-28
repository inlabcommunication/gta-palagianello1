// node dallalto.mjs cartella "x0,z0" …  fotografa il GIOCO da sopra, 100x100 m, 760x760
const { pagina } = await import('/home/user/chatbotai/strumenti/prove/pagina.mjs');
const [, , dir, ...V] = process.argv, p = await pagina('app/prova-gioco.js', { w: 760, h: 760, attesa: 110000 }), P = p.P;
await P.evaluate(() => window.avvia({ q: 'media', moduli: ['traffico', 'gente', 'meteo', 'garage'], stato: { ora: 12.5, giorno: 1 } }));
for (const v of V) { const [x0, z0] = v.split(',').map(Number), x = x0 + 50, z = z0 + 50;
  await P.evaluate(async q => { const g = G.giocatore; await G.citta.prepara?.(q.x, q.z); g.metti(q.x, q.z, 0); G.fuoco.copy(g.pos); for (let i = 0; i < 14; i++) { G.passo(1 / 15); if (i % 4 === 0) await new Promise(r => setTimeout(r, 30)); } g.persona.g.visible = false; const y = G.T.quota(q.x, q.z); return window.foto({ cam: [q.x, y + 300, q.z + .4], a: [q.x, y, q.z], fov: 18.92, passa: false }); }, { x, z });
  await P.screenshot({ path: `${dir}/${z0}_${x0}.jpg`, type: 'jpeg', quality: 85 }); console.log(v); }
for (const e of p.errori.slice(0, 5)) console.log(e.slice(0, 300)); await p.chiudi(); process.exit(0);
