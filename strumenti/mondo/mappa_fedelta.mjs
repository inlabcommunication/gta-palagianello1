// Mappa di fedelta' via per via (World Designer). Uso, dalla radice del gioco con le foto in foto_utente/: node strumenti/mondo/mappa_fedelta.mjs [cartella di uscita]
const OUT = process.argv[2] || 'strumenti/mondo';
import fs from 'fs'; import { createRequire } from 'module';
const R = process.cwd(), req = createRequire(R + '/x.js'), sharp = req('sharp');
const P = req(R + '/strumenti/mondo/pianta.json'), N = req(R + '/risorse/mondo/rete.json');
const V = await import(R + '/app/mondo/veri/indice.js');
// giudizi a occhio sulle coppie: elencati solo quelli "da correggere" (posizione, forme, muri, alberi; auto e colore asfalto a parte)
const NUM_NO = new Set([5,6,8,9,12,13,14,15,18,19,21,22,29,32,45,50,51,52,56,58,59,60,62,66,67,71,73,74,80,87,107,108]);
const GIRO_NO = new Set([6667,6668,6669,6670,6672,6676,6677,6678,6679,6682,6688,6694,6695,6696,6698,6706,6709,6711,6720,6721,6727,6732,6733,6735,6740,6741,6742]);
const STR_NO = new Set([1,4,7,9]);
const foto = [];
for (const r of fs.readFileSync('foto_utente/punti_foto.csv','utf8').trim().split('\n').slice(1)) {
  const c = r.match(/("[^"]*"|[^,]*)(,|$)/g).map(s => s.replace(/,$/,'').replace(/^"|"$/g,''));
  const n = +c[0]; if ([16,30,31,96,97].includes(n)) continue; const [lat, lon, d] = [+c[4], +c[5], +c[6]]; if (!lat) continue;
  const x = (lon - 16.9765) * 111320 * Math.cos(40.6090*Math.PI/180), z = -(lat - 40.6090) * 110950;
  foto.push({ id: 'n'+n, x, z, dx: Math.sin(d*Math.PI/180), dz: -Math.cos(d*Math.PI/180), ok: !NUM_NO.has(n) });
}
const dir = (id, x, z, ax, az, ok) => { const l = Math.hypot(ax-x, az-z); foto.push({ id, x, z, dx:(ax-x)/l, dz:(az-z)/l, ok }); };
for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync('strumenti/prove/giro.json')))) dir('g'+k, v[0],v[1],v[2],v[3], !GIRO_NO.has(+k));
const DA = eval('(' + fs.readFileSync('strumenti/prove/strada-foto.mjs','utf8').match(/const DA = (\{.*?\});/)[1] + ')');
for (let n = 1; n <= 16; n++) dir('s'+n, ...DA[n], !STR_NO.has(n));
// case su griglia
const case_ = [...P.case.filter(c => !V.TOLTE.has(c.id)).map(c => ({ p: c.p, v: V.VERI.has(c.id), via: c.via })), ...V.NUOVE.map(c => ({ p: c.p, v: true, via: typeof c.via === 'string' ? c.via : '' }))];
const G = new Map(), key = (x,z) => Math.floor(x/50)+','+Math.floor(z/50);
for (const c of case_) { c.cx = c.p.reduce((s,q)=>s+q[0],0)/c.p.length; c.cz = c.p.reduce((s,q)=>s+q[1],0)/c.p.length; (G.get(key(c.cx,c.cz)) || G.set(key(c.cx,c.cz), []).get(key(c.cx,c.cz))).push(c); }
const vicine = (x,z,r) => { const o=[]; for (let i=Math.floor((x-r)/50); i<=Math.floor((x+r)/50); i++) for (let j=Math.floor((z-r)/50); j<=Math.floor((z+r)/50); j++) o.push(...(G.get(i+','+j)||[])); return o; };
const inc = (a,b,c,d) => { const o=(p,q,r)=>Math.sign((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])); return o(a,b,c)*o(a,b,d)<0 && o(c,d,a)*o(c,d,b)<0; };
const libero = (a,b) => { for (const c of vicine((a[0]+b[0])/2,(a[1]+b[1])/2, Math.hypot(b[0]-a[0],b[1]-a[1])/2+25)) for (let i=0;i<c.p.length;i++) if (inc(a,b,c.p[i],c.p[(i+1)%c.p.length])) return false; return true; };
const vede = (f, x, z) => { const vx=x-f.x, vz=z-f.z, d=Math.hypot(vx,vz); if (d>45) return false; if (d<8) return true; if ((vx*f.dx+vz*f.dz)/d < Math.cos(40*Math.PI/180)) return false; return libero([f.x,f.z],[x,z]); };
// pezzi di strada di circa 15 m
const pezzi = [];
for (const a of N.archi) { const q = [...(V.STRADE.nodi[a[0]] || N.nodi[a[0]]), ...a[2], ...(V.STRADE.nodi[a[1]] || N.nodi[a[1]])], nome = a[8] || ''; for (let i=0;i+3<q.length;i+=2) { const [x0,z0,x1,z1]=q.slice(i,i+4), l=Math.hypot(x1-x0,z1-z0), n=Math.max(1,Math.round(l/15)); for (let k=0;k<n;k++) pezzi.push({ nome, a:[x0+(x1-x0)*k/n, z0+(z1-z0)*k/n], b:[x0+(x1-x0)*(k+1)/n, z0+(z1-z0)*(k+1)/n], l:l/n }); } }
for (const s of pezzi) { const x=(s.a[0]+s.b[0])/2, z=(s.a[1]+s.b[1])/2;
  const ff = foto.filter(f => vede(f,x,z)); const cc = vicine(x,z,22).filter(c => Math.hypot(c.cx-x,c.cz-z)<22);
  if (!s.nome) { const m={}; for (const c of cc) if (c.via && !/Autostrada|Strada/.test(c.via)) m[c.via]=(m[c.via]||0)+1; const b=Object.entries(m).sort((a,b)=>b[1]-a[1])[0]; if (b) s.nome=b[0]; }
  s.foto = ff.map(f=>f.id); s.case = cc.length; s.schede = cc.filter(c=>c.v).length;
  s.cat = ff.length ? (ff.filter(f=>f.ok).length/ff.length >= .7 ? 'fedele' : 'correggere') : cc.length < 2 ? 'fuori' : s.schede/s.case >= .5 ? 'nonverif' : 'inventata'; }
const vie = {}; for (const s of pezzi) { if (!s.nome || s.cat==='fuori') continue; const v = vie[s.nome] ||= { fedele:0, correggere:0, nonverif:0, inventata:0, foto:new Set() }; v[s.cat]+=s.l; s.foto.forEach(f=>v.foto.add(f)); }
const tot = {}; for (const s of pezzi) tot[s.cat]=(tot[s.cat]||0)+s.l;
fs.writeFileSync(OUT + '/vie.json', JSON.stringify(Object.fromEntries(Object.entries(vie).map(([k,v])=>[k,{...v, foto:v.foto.size}])), null, 1));
console.log('foto', foto.length, 'da correggere', foto.filter(f=>!f.ok).length); console.log(Object.fromEntries(Object.entries(tot).map(([k,v])=>[k,Math.round(v)])));
for (const [k,v] of Object.entries(vie).sort((a,b)=>a[0].localeCompare(b[0]))) console.log(k.padEnd(38), ['fedele','correggere','nonverif','inventata'].map(c=>String(Math.round(v[c])).padStart(5)).join(''), v.foto.size);
// disegno: paese (x -470..470, z -760..420)
const COL = { fedele:'#1a9641', correggere:'#f08c00', nonverif:'#6a7fd0', inventata:'#d7191c', fuori:'#c9c9c9' };
const x0=-480, x1=720, z0=-760, z1=420, S=1.6, W=(x1-x0)*S, H=(z1-z0)*S, X=x=>((x-x0)*S).toFixed(1), Z=z=>((z-z0)*S).toFixed(1), TOP=210;
let g = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H+TOP}" font-family="DejaVu Sans"><rect width="100%" height="100%" fill="#fff"/><g transform="translate(0,${TOP})"><clipPath id="c"><rect width="${W}" height="${H}"/></clipPath><g clip-path="url(#c)">`;
for (const c of case_) g += `<polygon points="${c.p.map(q=>X(q[0])+','+Z(q[1])).join(' ')}" fill="${c.v?'#d8d3ca':'#f0d2d2'}"/>`;
for (const o of ['fuori','nonverif','inventata','fedele','correggere']) for (const s of pezzi.filter(s=>s.cat===o)) g += `<line x1="${X(s.a[0])}" y1="${Z(s.a[1])}" x2="${X(s.b[0])}" y2="${Z(s.b[1])}" stroke="${COL[o]}" stroke-width="${o==='fuori'?3:8}" stroke-linecap="round"/>`;
const nomi = Object.entries(vie).map(([k,v])=>{ const ss=pezzi.filter(s=>s.nome===k && s.cat!=='fuori'); const tl=ss.reduce((a,s)=>a+s.l,0); let acc=0, m=ss[0]; for (const s of ss) { acc+=s.l; if (acc>=tl/2) { m=s; break; } } return { k, tl, m }; }).filter(n=>n.tl>70).sort((a,b)=>b.tl-a.tl);
const messi=[]; for (const n of nomi) { const x=(n.m.a[0]+n.m.b[0])/2, z=(n.m.a[1]+n.m.b[1])/2; if (x<x0||x>x1||z<z0||z>z1) continue; let an=Math.atan2(n.m.b[1]-n.m.a[1], n.m.b[0]-n.m.a[0])*180/Math.PI; if (an>90) an-=180; if (an<-90) an+=180; const t=n.k.replace(/^Via /,'').replace(/&/g,'&amp;'); if (messi.some(q=>Math.hypot(q[0]-x,q[1]-z)<22)) continue; messi.push([x,z]); g += `<text transform="translate(${X(x)},${Z(z)}) rotate(${an.toFixed(0)})" text-anchor="middle" dy="4" font-size="13" stroke="#fff" stroke-width="3.5" paint-order="stroke" fill="#111">${t}</text>`; }
g += '</g></g>';
const km = m => (m/1000).toFixed(1).replace('.',',')+' km';
g += `<text x="24" y="44" font-size="32" font-weight="bold">Paese vero e gioco: la mappa di fedeltà</text><text x="24" y="70" font-size="16" fill="#444">Analisi del World Designer, 2 gennaio 2027. ${foto.length} coppie foto/gioco guardate a occhio. Auto parcheggiate e colore dell'asfalto sono valutati a parte.</text>`;
[['fedele','Fedele: ho la foto e il gioco le somiglia'],['correggere','Da correggere: ho la foto e ci sono differenze'],['nonverif','Non verificabile: rifatta da foto che non ho più'],['inventata','Inventata: facciate senza foto']].forEach(([c,t],i)=>{ g+=`<rect x="24" y="${90+i*29}" width="36" height="12" rx="6" fill="${COL[c]}"/><text x="72" y="${102+i*29}" font-size="18">${t} — ${km(tot[c]||0)}</text>`; });
g += '</svg>';
await sharp(Buffer.from(g), { limitInputPixels: false }).png().toFile(OUT + '/mappa-fedelta-world-designer.png');
