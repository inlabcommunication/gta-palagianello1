// Il biliardo senza disegni: bilie che scivolano, rotolano, si urtano, rimbalzano sulle sponde e cadono in buca; le regole all'americana (sette piene, sette mezze e la nera per ultima); chi gioca contro di noi.
// Campo: x lungo (-X..X), z corto (-Z..Z), metri. Bilia: {n, x,z, vx,vz (velocita'), ux,uz (rotolamento), giu}. n: 0 bianca, 1-7 piene, 8 nera, 9-15 mezze.
export const X = 1.12, Z = .56, R = .0286, PASSO = 1 / 300, FORTE = 5.4, PIENE = [1, 2, 3, 4, 5, 6, 7], MEZZE = [9, 10, 11, 12, 13, 14, 15];
const G9 = 9.81, STRISCIA = .2 * G9, ROTOLA = .17, URTO = .95, SPONDA = .76, FERMA = .012, CC = .078, MC = .064;
/** le sei buche: centro e raggio di cattura */ export const BUCHE = [[-1, -1], [0, -1], [1, -1], [-1, 1], [0, 1], [1, 1]].map(([a, b]) => ({ x: a * (X + .02), z: b * (Z + (a ? .02 : .034)), r: a ? .062 : .056, mira: { x: a * (X - .012), z: b * (Z - (a ? .012 : -.012)) } }));
/** gli spigoli delle sponde ai lati delle buche */ const SPIGOLI = []; for (const a of [-1, 1]) for (const b of [-1, 1]) SPIGOLI.push([a * (X - CC), b * Z], [a * X, b * (Z - CC)], [a * MC, b * Z]);
export const bilia = (n, x, z) => ({ n, x, z, vx: 0, vz: 0, ux: 0, uz: 0, giu: false });
/** il triangolo: nera al centro, una piena e una mezza agli angoli, le altre mescolate; la bianca dall'altra parte */
export function rombo(caso = Math.random) {
  const d = R * 2 + .0004, h = d * .866, l = []; for (let i = 0; i < 5; i++) for (let j = 0; j <= i; j++) l.push([.5 + i * h, (j - i / 2) * d]);
  const al = [...PIENE, ...MEZZE].map(n => [caso(), n]).sort((a, b) => a[0] - b[0]).map(a => a[1]); al.splice(4, 0, 8); if (al[10] < 8 === al[14] < 8) { const k = al.findIndex((n, i) => i < 10 && n !== 8 && n < 8 !== al[14] < 8); [al[k], al[14]] = [al[14], al[k]]; }
  return [bilia(0, -.62, 0), ...l.map(([x, z], i) => bilia(al[i], x, z))];
}
export const copia = B => B.map(b => ({ ...b })), ferme = B => B.every(b => b.giu || !(b.vx || b.vz || b.ux || b.uz));
/** un passo di tempo; e = {prima, buca:[], sponde, botte:[]} si riempie con quello che succede */
export function passo(B, dt, e) {
  for (const b of B) { if (b.giu || !(b.vx || b.vz || b.ux || b.uz)) continue; const sx = b.vx - b.ux, sz = b.vz - b.uz, s = Math.hypot(sx, sz), a = STRISCIA * dt; if (s > a * 3.5) { b.vx -= sx / s * a; b.vz -= sz / s * a; b.ux += sx / s * a * 2.5; b.uz += sz / s * a * 2.5; } else { const mx = (b.vx * 5 + b.ux * 2) / 7, mz = (b.vz * 5 + b.uz * 2) / 7, v = Math.hypot(mx, mz), k = Math.max(0, 1 - ROTOLA * dt / (v || 1)); if (v < FERMA) b.vx = b.vz = b.ux = b.uz = 0; else { b.vx = b.ux = mx * k; b.vz = b.uz = mz * k; } } b.x += b.vx * dt; b.z += b.vz * dt; }
  for (let i = 0; i < B.length; i++) { const p = B[i]; if (p.giu) continue; for (let j = i + 1; j < B.length; j++) { const q = B[j]; if (q.giu || !(p.vx || p.vz || q.vx || q.vz)) continue; const dx = q.x - p.x, dz = q.z - p.z, d2 = dx * dx + dz * dz; if (d2 >= 4 * R * R || d2 < 1e-12) continue; const d = Math.sqrt(d2), nx = dx / d, nz = dz / d, o = (2 * R - d) / 2; p.x -= nx * o; p.z -= nz * o; q.x += nx * o; q.z += nz * o; const v = (p.vx - q.vx) * nx + (p.vz - q.vz) * nz; if (v <= 0) continue; const k = v * (1 + URTO) / 2; p.vx -= k * nx; p.vz -= k * nz; q.vx += k * nx; q.vz += k * nz; if (e) { if (p.n === 0 && e.prima === null) e.prima = q.n; e.botte?.push([k, p.x, p.z]); } } }
  for (const b of B) { if (b.giu || !(b.vx || b.vz)) continue; /* oltre il filo della sponda il panno scende: chi si ferma sull'orlo cade */ if (Math.abs(b.x) > X - R * .4 || Math.abs(b.z) > Z - R * .4) { let m = 9, k = null; for (const h of BUCHE) { const d = Math.hypot(b.x - h.x, b.z - h.z); if (d < m) { m = d; k = h; } } b.vx += (k.x - b.x) / m * 1.6 * dt; b.vz += (k.z - b.z) / m * 1.6 * dt; if (Math.hypot(b.vx, b.vz) < .09) { b.vx = (k.x - b.x) / m * .09; b.vz = (k.z - b.z) / m * .09; } b.ux = b.vx; b.uz = b.vz; }
    let dentro = false; for (const h of BUCHE) { const d = Math.hypot(b.x - h.x, b.z - h.z); if (d < h.r) { dentro = true; b.giu = true; b.h = h; b.caduta = 0; b.vx0 = b.vx; b.vz0 = b.vz; b.vx = b.vz = b.ux = b.uz = 0; e?.buca.push(b.n); break; } } if (dentro) continue;
    if (Math.abs(b.z) > Z - R && Math.abs(b.x) > MC && Math.abs(b.x) < X - CC) { const s = Math.sign(b.z); b.z = s * (Z - R); if (b.vz * s > 0) { if (e) { e.sponde++; e.colpi?.push([Math.abs(b.vz), b.x, b.z]); } b.vz *= -SPONDA; b.vx *= .96; b.uz = b.vz * .4; } }
    if (Math.abs(b.x) > X - R && Math.abs(b.z) < Z - CC) { const s = Math.sign(b.x); b.x = s * (X - R); if (b.vx * s > 0) { if (e) { e.sponde++; e.colpi?.push([Math.abs(b.vx), b.x, b.z]); } b.vx *= -SPONDA; b.vz *= .96; b.ux = b.vx * .4; } }
    for (const [x, z] of SPIGOLI) { const dx = b.x - x, dz = b.z - z, d = Math.hypot(dx, dz); if (d >= R || d < 1e-9) continue; const nx = dx / d, nz = dz / d, v = b.vx * nx + b.vz * nz; b.x = x + nx * R; b.z = z + nz * R; if (v < 0) { b.vx -= 1.7 * v * nx; b.vz -= 1.7 * v * nz; } }
    /* rete di sicurezza: non si esce mai dal tavolo */ if (Math.abs(b.x) > X + .09 || Math.abs(b.z) > Z + .09) { let m = 9, k = null; for (const h of BUCHE) { const d = Math.hypot(b.x - h.x, b.z - h.z); if (d < m) { m = d; k = h; } } b.giu = true; b.h = k; b.caduta = 0; b.vx = b.vz = b.ux = b.uz = 0; e?.buca.push(b.n); } }
}
export const evento = () => ({ prima: null, buca: [], sponde: 0, botte: [], colpi: [] });
/** colpo della stecca: a = direzione, f 0..1 */
export const colpisci = (B, a, f) => { const v = .35 + f ** 1.35 * (FORTE - .35); B[0].vx = Math.cos(a) * v; B[0].vz = Math.sin(a) * v; B[0].ux = B[0].uz = 0; };
/** tutto il tiro in un colpo solo, su una copia */
export function prova(B, a, f, max = 12) { const C = copia(B), e = { prima: null, buca: [], sponde: 0 }; colpisci(C, a, f); for (let t = 0; t < max && !ferme(C); t += PASSO) passo(C, PASSO, e); e.B = C; return e; }
/** la bianca rientra sul suo punto, o appena accanto se e' occupato */
export function rimetti(B, n = 0, x0 = -.62) { const b = B.find(b => b.n === n), libero = (x, z) => B.every(q => q === b || q.giu || Math.hypot(q.x - x, q.z - z) > 2 * R + .002); for (let i = 0; i < 200; i++) { const x = x0 + (i % 9 - 4) * .03 * Math.min(1, i), z = Math.ceil(i / 2) * .021 * (i % 2 ? 1 : -1); if (Math.abs(z) < Z - .05 && libero(x, z)) { Object.assign(b, { x, z, vx: 0, vz: 0, ux: 0, uz: 0, giu: false, h: null }); return b; } } Object.assign(b, { x: x0, z: 0, vx: 0, vz: 0, ux: 0, uz: 0, giu: false }); return b; }
/** quante ne restano a un gruppo ('p' piene, 's' mezze) */
export const restano = (B, g) => B.filter(b => !b.giu && (g === 'p' ? b.n > 0 && b.n < 8 : b.n > 8)).length, suo = (n, g) => (g === 'p' ? n > 0 && n < 8 : g === 's' ? n > 8 : n > 0 && n !== 8);
/** quali bilie si possono toccare per prime */
export const buone = (B, g) => { const l = B.filter(b => !b.giu && suo(b.n, g)); return l.length ? l : B.filter(b => !b.giu && b.n === 8); };
/** il giudice: dopo il tiro. P = {gruppi:[g0,g1], spacca} e il giocatore t; torna {fallo, continua, vince, perche} e aggiorna i gruppi */
export function giudica(prima, dopo, e, P, t) {
  const g = P.gruppi[t], libere = buone(prima, g).map(b => b.n), nera = e.buca.includes(8), bianca = e.buca.includes(0); let fallo = bianca ? 'La bianca è finita in buca' : e.prima === null ? 'Non hai toccato nessuna bilia' : !P.spacca && !libere.includes(e.prima) ? (e.prima === 8 ? 'Hai toccato prima la nera' : 'Hai toccato prima una bilia dell’altro') : null; if (P.spacca && e.prima !== null && !bianca) fallo = null;
  if (nera) { if (P.spacca) return { fallo, rimettiNera: true, continua: !fallo }; const ok = !fallo && libere.length === 1 && libere[0] === 8; return { fallo, vince: ok ? t : 1 - t, perche: ok ? 'nera in buca' : fallo ? 'nera in buca con un fallo' : 'nera in buca troppo presto' }; }
  const dentro = e.buca.filter(n => n); let nuovo = null; if (!fallo && !P.spacca && !g && dentro.length) { nuovo = dentro[0] < 8 ? 'p' : 's'; P.gruppi[t] = nuovo; P.gruppi[1 - t] = nuovo === 'p' ? 's' : 'p'; } const G = P.gruppi[t];
  return { fallo, nuovo, continua: !fallo && dentro.some(n => suo(n, P.spacca ? null : G)) };
}
const dist = (px, pz, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz || 1, k = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / l)); return Math.hypot(px - ax - dx * k, pz - az - dz * k); };
/** dove va la bianca mirando in a: punto d'arrivo, bilia toccata e sua direzione */
export function linea(B, a) {
  const c = B[0], dx = Math.cos(a), dz = Math.sin(a); let m = 9, q = null; for (const b of B) { if (b.giu || b.n === 0) continue; const ox = b.x - c.x, oz = b.z - c.z, k = ox * dx + oz * dz, h = ox * ox + oz * oz - k * k; if (k <= 0 || h >= 4 * R * R) continue; const t = k - Math.sqrt(4 * R * R - h); if (t < m) { m = t; q = b; } }
  for (const [d, o, l] of [[dx, c.x, X - R], [dz, c.z, Z - R]]) if (Math.abs(d) > 1e-6) { const t = ((d > 0 ? l : -l) - o) / d; if (t < m) { m = t; q = null; } } m = Math.max(0, m); const x = c.x + dx * m, z = c.z + dz * m; if (!q) return { x, z, b: null }; const n = Math.atan2(q.z - z, q.x - x), v = Math.cos(n - a); return { x, z, b: q, dir: n, pieno: v };
}
/** le scelte possibili, dalla piu' facile: bilia, buca, direzione, forza */
export function candidati(B, g) {
  const c = B[0], L = []; for (const b of buone(B, g)) for (const h of BUCHE) { const hx = h.mira.x - b.x, hz = h.mira.z - b.z, d2 = Math.hypot(hx, hz) || .001, gx = b.x - hx / d2 * 2 * R, gz = b.z - hz / d2 * 2 * R, cx = gx - c.x, cz = gz - c.z, d1 = Math.hypot(cx, cz) || .001, k = (cx * hx + cz * hz) / d1 / d2; if (k < .18 || Math.abs(gx) > X - R * .9 || Math.abs(gz) > Z - R * .9) continue; if (h.x === 0 || Math.abs(h.x) < .1) { if (Math.abs(hz) / d2 < .5) continue; } if (B.some(q => !q.giu && q !== b && q.n && (dist(q.x, q.z, c.x, c.z, gx, gz) < 2 * R * .99 || dist(q.x, q.z, b.x, b.z, h.mira.x, h.mira.z) < 2 * R * .97))) continue;
    const vb = 1.4 * Math.sqrt(.55 + 2 * ROTOLA * d2), v = Math.min(FORTE, Math.sqrt((vb / k / .97) ** 2 + 2 * ROTOLA * d1) * 1.12), f = Math.max(.04, Math.min(1, ((v - .35) / (FORTE - .35)) ** (1 / 1.35))); L.push({ a: Math.atan2(cz, cx), f, n: b.n, costo: (d2 + .35) * (1 + d1 * .7) / k ** 1.6 }); } return L.sort((p, q) => p.costo - q.costo);
}
/** voto di un tiro provato */
const voto = (B, e, g) => { const l = buone(B, g).map(b => b.n), nera = l.length === 1 && l[0] === 8; let v = 0; if (e.buca.includes(0)) v -= 6; if (e.prima === null) v -= 4; else if (!l.includes(e.prima)) v -= 4; for (const n of e.buca) if (n === 8) v += nera && v >= 0 ? 20 : -20; else if (n) v += suo(n, g) ? 4 : -1; return v; };
/** pensa a pezzetti: ogni next() costa pochi millesimi. Alla fine {a, f, sicuro} */
export function* pensa(B, g, spacca) {
  if (spacca) return { a: (Math.random() - .5) * .012, f: .97, sicuro: true }; const L = candidati(B, g).slice(0, 7); let m = null; for (const c of L) for (const [k, da] of [[1, 0], [1.25, 0], [.85, 0], [1, .004], [1, -.004]]) { const f = Math.min(1, c.f * k), a = c.a + da, e = prova(B, a, f), v = voto(B, e, g) - c.costo * .22; if (!m || v > m.v) m = { a, f, v, sicuro: v > 2 }; yield; if (v > 3 && k === 1) break; } if (m?.v > 2) return m;
  /* niente di facile: si cerca un tocco buono, anche di sponda */ for (let i = 0; i < 70; i++) { const l = buone(B, g), b = l[i % l.length], a = i < l.length * 4 ? Math.atan2(b.z - B[0].z, b.x - B[0].x) + (Math.floor(i / l.length) - 1.5) * .02 : Math.random() * 6.283, f = .25 + (i % 5) * .13, e = prova(B, a, f), v = voto(B, e, g); if (!m || v > m.v) m = { a, f, v, sicuro: v > 2 }; if (i % 2) yield; if (v > 3) break; } return m;
}
/** palla in mano dopo un fallo: sposta la bianca in x,z scostandola dalle altre e senza uscire dal panno */
export function sposta(B, x, z) { const b = B[0], lx = X - R - .003, lz = Z - R - .003, dentro = () => { x = Math.max(-lx, Math.min(lx, x)); z = Math.max(-lz, Math.min(lz, z)); }; dentro(); for (let i = 0; i < 12; i++) { let ok = true; for (const q of B) { if (q === b || q.giu) continue; const dx = x - q.x, dz = z - q.z, d = Math.hypot(dx, dz); if (d >= 2 * R + .001) continue; ok = false; const k = 2 * R + .002; x = q.x + (d > 1e-6 ? dx / d : 1) * k; z = q.z + (d > 1e-6 ? dz / d : 0) * k; dentro(); } if (ok) break; } Object.assign(b, { x, z, vx: 0, vz: 0, ux: 0, uz: 0, giu: false, h: null }); return b; }
/** dove la mette chi gioca contro: fra tanti punti quello col tiro piu' facile */
export function scegli(B, g, n = 60) { let m = null; for (let i = 0; i < n; i++) { const { x, z } = sposta(B, (Math.random() * 2 - 1) * X, (Math.random() * 2 - 1) * Z), c = candidati(B, g)[0]?.costo ?? 99; if (!m || c < m.c) m = { x, z, c }; } sposta(B, m.x, m.z); return m; }
/** l'errore di mano: s = sbandamento in radianti */
export const campana = () => { let s = 0; for (let i = 0; i < 6; i++) s += Math.random(); return (s - 3) / .7071; };
