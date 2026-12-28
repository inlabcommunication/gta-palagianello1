// Dove manca il terreno? node strumenti/aerea/buchi.mjs cartella "x,z,lato" … : da sopra, dove il terreno manca si vede rosa
const { pagina } = await import('../prove/pagina.mjs');
const [, , dir, ...V] = process.argv, p = await pagina('app/prova-gioco.js', { w: 1000, h: 1000, attesa: 110000 }), P = p.P;
await P.evaluate(() => window.avvia({ q: 'media', moduli: ['traffico', 'gente', 'meteo', 'garage'], stato: { ora: 12.5, giorno: 1 } }));
console.log(await P.evaluate(() => { let n = 0; const s = G.scena || G.cielo.volta.parent; const v = G.cielo?.volta; s.traverse(o => { if (o === v) { n++; o.material.fragmentShader = 'void main(){ gl_FragColor = vec4(1.,0.,1.,1.); }'; o.material.needsUpdate = true; } }); s.fog && (s.fog.near = 9000, s.fog.far = 9999); return n; }));
for (const v of V) { const [x, z, l, a = 0] = v.split(',').map(Number);
  await P.evaluate(async q => { const g = G.giocatore; await G.citta.prepara?.(q.x, q.z); g.metti(q.x, q.z, 0); G.fuoco.copy(g.pos); for (let i = 0; i < 14; i++) { G.passo(1 / 15); if (i % 4 === 0) await new Promise(r => setTimeout(r, 30)); } g.persona.g.visible = false; const y = G.T.quota(q.x, q.z); return window.foto({ cam: [q.x, y + 300, q.z + .4], a: [q.x, y, q.z], fov: 2 * Math.atan(q.l / 600) * 57.2958, passa: false }); }, { x, z, l });
  await P.screenshot({ path: `${dir}/r_${x}_${z}.png` }); }
for (const e of p.errori.slice(0, 5)) console.log(e.slice(0, 300)); await p.chiudi(); process.exit(0);
