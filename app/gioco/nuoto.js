// Si nuota: chi entra in una vasca galleggia, avanza a stile libero e risale dal bordo. I movimenti sono calcolati qui sulle ossa (nessuna registrazione): il corpo si stende sull'acqua, braccia e gambe girano.
import * as THREE from 'three';
const cl = THREE.MathUtils.clamp, giro = a => Math.atan2(Math.sin(a), Math.cos(a)), SU = new THREE.Vector3(0, 1, 0), DX = new THREE.Vector3(1, 0, 0), a = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Quaternion(), w = new THREE.Quaternion(), d = new THREE.Vector3();
const m0 = (p, c, k) => p * (1 - k) + c * k;
export function creaNuoto(G, P) {
  /* una vasca puo' essere girata (la piscina di casa): v.x, v.z il centro, v.c, v.s il coseno e il seno; le misure x0..z1 sono allora le sue. dentro(): dal mondo alla vasca, fuori(): ritorno */
  const dentro = (v, x, z) => (v.c === undefined ? [x, z] : [(x - v.x) * v.c - (z - v.z) * v.s, (x - v.x) * v.s + (z - v.z) * v.c]), fuori = (v, a, b) => (v.c === undefined ? [a, b] : [a * v.c + b * v.s, -a * v.s + b * v.c]);
  const vasca = (x, z, m = 0) => G.citta.vasche?.find(v => { const [a, b] = dentro(v, x, z); return a > v.x0 + m && a < v.x1 - m && b > v.z0 + m && b < v.z1 - m; }), anelli = []; let giroA = 0;
  /** un cerchio che si allarga sull'acqua */
  function onda(x, z, y, r = .9, forza = .5) {
    if (!anelli.length) { const g = new THREE.RingGeometry(.86, 1, 36).rotateX(-Math.PI / 2); for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#dff6f6', transparent: true, opacity: 0, depthWrite: false })); m.visible = false; m.renderOrder = 3; G.scena.add(m); anelli.push(m); } }
    const m = anelli[giroA++ % anelli.length]; m.position.set(x, y + .03, z); m.userData = { t: 0, r, forza }; m.visible = true;
  }
  function entra(v) { P.nuota = { v, k: 0, fase: 0, spinta: 0, giu: P.aTerra ? .1 : cl(-P.vy * .12, .15, .7), colpi: 0 }; const forte = !P.aTerra && P.vy < -2; P.aTerra = true; P.vy = 0; P.cadeDa = null; P.saltato = false; P.guardia = P.persona.guardia = false; P.colpendo = false; P.persona.smetti(.15); P.persona.smetti(.1, true); P.vel.multiplyScalar(.5); for (let i = 0; i < (forte ? 3 : 1); i++) onda(P.pos.x, P.pos.z, v.y, 1 + i * .7, forte ? .9 : .5); G.bus.di('acqua', { tipo: 'tuffo', forte, p: P.pos }); }
  /** su per il bordo: stessa salita dei muretti */
  function esci(nx, nz, oltre) {
    const v = P.nuota.v, fine = [.85, .55].map(k => oltre + k).find(k => G.citta.urti.respingi({ x: P.pos.x + nx * k, z: P.pos.z + nz * k }, P.raggio, v.bordo, v.bordo + 1.65, .36) <= .05); /* se piu' in la' c'e' una sdraio ci si ferma prima */ if (!fine) return false; P.nuota = null; P.r = Math.atan2(nx, nz); P.pos.y = v.y - 1.15;
    P.scalo = { t: 0, x: P.pos.x, z: P.pos.z, y: P.pos.y, s: nx, c: nz, h: v.bordo, da: Math.max(.02, oltre - .1), fine, t1: .75, t2: 1.4, passa: true, v: .5, alto: 1.35 }; P.stato = 'scavalca'; P.vel.set(0, 0, 0); P.aTerra = false; P.persona.fai('salto_su', { da: .16, fade: .12, tieni: true, ritmo: .8 }); P.persona.fai('spinge', { su: true, da: .1, tieni: true, fade: .12 }); G.bus.di('acqua', { tipo: 'esce', p: P.pos }); return true;
  }
  /** un fotogramma in acqua; false = non e' in acqua, si cammina */
  function passo(dt) {
    if (P.nuota && (!vasca(P.pos.x, P.pos.z) || Math.abs(P.pos.y - P.nuota.v.y) > 2.5)) P.nuota = null; // portato altrove
    if (!P.nuota) { const v = P.stato === 'piedi' && vasca(P.pos.x, P.pos.z, .1); if (!v || P.pos.y > v.bordo + .12 || P.pos.y < v.y - 1.5 || !P.aTerra && P.vy > 0) return false; entra(v); }
    const N = P.nuota, v = N.v, C = G.comandi; let vx = 0, vz = 0, vuole = 0; if (!P.bloccato && C.forza > .06) { const r = G.camera.yaw + Math.atan2(-C.mov.x, C.mov.y), forte = C.tenuto('corri') && P.fiato > .02 && !P.stanco || C.tocco && C.forza > .92; vuole = C.tenuto('piano') ? .7 : forte ? 1.9 : 1.25; vx = Math.sin(r) * vuole; vz = Math.cos(r) * vuole; P.dirVuole = r; }
    P.fiato = cl(P.fiato + (vuole > 1.5 ? -dt / 30 : dt / 12), 0, 1); if (P.fiato < .03) P.stanco = true; if (P.fiato > .25) P.stanco = false; const f = 1 - Math.exp(-dt * 2.6); P.vel.x += (vx - P.vel.x) * f; P.vel.z += (vz - P.vel.z) * f; let s = Math.hypot(P.vel.x, P.vel.z); if (vuole) P.r = giro(P.r + cl(giro(P.dirVuole - P.r) * 5, -3.4, 3.4) * dt);
    const M = .34, [x, z] = dentro(v, P.pos.x + P.vel.x * dt, P.pos.z + P.vel.z * dt), X = cl(x, v.x0 + M, v.x1 - M), Z = cl(z, v.z0 + M, v.z1 - M); if (X !== x || Z !== z) { const [ox, oz] = v.c === undefined ? [0, 0] : [v.x, v.z], [a, b] = dentro(v, P.vel.x + ox, P.vel.z + oz), [p, q] = fuori(v, X !== x ? 0 : a, Z !== z ? 0 : b); P.vel.x = p; P.vel.z = q; } { const [a, b] = fuori(v, X, Z); P.pos.x = a + (v.c === undefined ? 0 : v.x); P.pos.z = b + (v.c === undefined ? 0 : v.z); } N.giu = Math.max(0, N.giu - dt * .9); P.pos.y = v.y - .9; P.aTerra = true; P.vy = 0; P.suolo = 'acqua';
    // contro il bordo: chi insiste, o preme salta, esce
    const L = [[X - v.x0, -1, 0], [v.x1 - X, 1, 0], [Z - v.z0, 0, -1], [v.z1 - Z, 0, 1]].map(([d, a, b]) => [d, ...fuori(v, a, b)]).map(l => [...l, (vx * l[1] + vz * l[2]) / (vuole || 1)]).filter(l => l[0] < .9), contro = L.filter(l => l[0] < M + .03 && l[3] > .45).sort((p, r) => r[3] - p[3])[0], salta = !P.bloccato && C.colpo('salta'); N.spinta = contro ? N.spinta + dt : 0; const via = salta ? L.sort((p, r) => r[3] - p[3] || p[0] - r[0])[0] : N.spinta > .3 ? contro : null; if (via && esci(via[1], via[2], via[0])) return true; if (N.spinta > .3) N.spinta = 0;
    s = Math.hypot(P.vel.x, P.vel.z); P.v = s; P.persona.muovi(0); N.k += (cl((s - .25) / .6, 0, 1) - N.k) * Math.min(1, dt * 3.5); N.fase += dt * (N.k > .3 ? 2.6 + s * 1.5 : 2.4); const c = Math.floor(N.fase / Math.PI); if (c !== N.colpi) { N.colpi = c; const l = c % 2 ? 1 : -1, k = N.k > .4 ? .75 : 0; onda(P.pos.x + Math.sin(P.r) * k + Math.cos(P.r) * .22 * l, P.pos.z + Math.cos(P.r) * k - Math.sin(P.r) * .22 * l, v.y, N.k > .4 ? .6 : .8, .4); if (N.k > .4) G.bus.di('acqua', { tipo: 'bracciata', p: P.pos }); } return true;
  }
  /** gira un osso in modo che il figlio stia nella direzione voluta (assi del corpo: x lato, y testa, z petto) */
  function punta(nome, figlio, x, y, z) { const o = P.persona.ossa.get(nome), f = P.persona.ossa.get(figlio); if (!o || !f) return; o.updateWorldMatrix(true, true); a.setFromMatrixPosition(o.matrixWorld); b.setFromMatrixPosition(f.matrixWorld).sub(a).normalize(); d.set(x, y, z).normalize().applyQuaternion(P.persona.g.quaternion); q.setFromUnitVectors(b, d); o.getWorldQuaternion(w).premultiply(q); o.parent.getWorldQuaternion(q).invert(); o.quaternion.copy(q.multiply(w)); o.updateMatrixWorld(true); }
  function posa(dt) {
    for (const m of anelli) if (m.visible) { const u = m.userData; u.t += dt / 1.3; m.scale.setScalar(.15 + u.r * Math.sqrt(u.t)); m.material.opacity = u.forza * 1.5 * (1 - u.t); if (u.t >= 1) m.visible = false; }
    const N = P.nuota; if (!N) return; const g = P.persona.g, k = N.k * N.k * (3 - 2 * N.k), F = N.fase, incl = 1.38 * k + .12, h = .95 * (P.persona.gamba ?? 1), pelo = N.v.y - .34 + .3 * k + Math.sin(F * .9) * .025 * (1 - k) - N.giu;
    q.setFromAxisAngle(SU, P.r); w.setFromAxisAngle(DX, incl); g.quaternion.copy(q).multiply(w); w.setFromAxisAngle(SU, Math.sin(F) * .32 * k); g.quaternion.multiply(w); g.position.set(P.pos.x - Math.sin(P.r) * Math.sin(incl) * h, pelo - Math.cos(incl) * h, P.pos.z - Math.cos(P.r) * Math.sin(incl) * h); g.updateMatrixWorld(true);
    if (k > .02) punta('neck_01', 'head', Math.sin(F) * .25 * k, 1, m0(.1, -.85, k));
    for (const [l, s] of [['l', 1], ['r', -1]]) { // bracciata: avanti, giu' nell'acqua, indietro, e torna sopra col gomito piegato
      const f = F + (s > 0 ? 0 : Math.PI), fu = Math.sin(f) < 0 ? -Math.sin(f) : 0, r = Math.sin(F * 1.1 + s) * .28, m = (p, c) => p * (1 - k) + c * k; punta('upperarm_' + l, 'lowerarm_' + l, s * m(.75, .2 + .28 * fu), m(-.45, Math.cos(f)), m(.35 + r * .5, Math.sin(f))); punta('lowerarm_' + l, 'hand_' + l, s * m(.35 - r, .1), m(-.1, Math.cos(f - .9 * fu)), m(.75, Math.sin(f - .9 * fu) + .15));
      const c = Math.sin(F * 3 + (s > 0 ? 0 : Math.PI)), t = Math.sin(F * 1.3 + (s > 0 ? 0 : Math.PI)); punta('thigh_' + l, 'calf_' + l, s * m(.22, .07), -1, m(.45 + .3 * t, .16 * c)); punta('calf_' + l, 'foot_' + l, s * .04, -1, m(-.5 + .4 * t, -.12 + .16 * Math.sin(F * 3 - .7 + (s > 0 ? 0 : Math.PI))));
    }
  }
  return { passo, posa, vasca };
}
