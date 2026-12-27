// Cielo, sole, luna, luce d'ambiente, nebbia e ora del giorno. Unita: ore 0-24; il sole di Palagianello d'estate.
import * as THREE from 'three'; import { Diario } from './diario.js';
const mix = THREE.MathUtils.lerp, sm = THREE.MathUtils.smoothstep;
const VERT = `varying vec3 vD; void main(){ vD=(modelMatrix*vec4(position,0.0)).xyz; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.0); gl_Position=p.xyww; }`;
const FRAG = `precision highp float; varying vec3 vD;
uniform vec3 uSole,uZenit,uOriz,uCaldo,uLuna; uniform float uNotte,uDisco,uNuvole,uTempo,uForza,uCop;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+17.;a*=.5;}return s;}
void main(){ vec3 d=normalize(vD); float y=clamp(d.y,0.,1.), c=clamp(dot(d,uSole),-1.,1.); // mai una potenza di un numero negativo: certe schede danno un numero impossibile
 float o=pow(1.-y,3.4); vec3 col=mix(uZenit,uOriz,o);
 float verso=clamp(.5+.5*dot(normalize(vec3(d.x,0.0001,d.z)),normalize(vec3(uSole.x,0.0001,uSole.z))),0.,1.);
 col=mix(col,uCaldo,pow(1.-y,7.)*pow(verso,2.2)*.95*(1.-uNotte));
 col+=uCaldo*(pow(max(c,0.),24.)*.35+pow(max(c,0.),180.)*.9)*(1.-uNotte);
 if(d.y>0.012){ // cumuli d'estate come nelle foto del paese: batuffoli col bordo netto, bianchi verso il sole e grigi sotto, a gruppi; col cielo coperto si chiudono in un velo unico
  vec2 q=d.xz/(d.y+.13)*1.05+vec2(uTempo*.004,uTempo*.002); vec2 s2=normalize(uSole.xz+vec2(1e-4))*.11; float branco=n(q*.55+3.7);
  float a=fbm(q*1.35+vec2(9.2,1.7)), b=fbm(q*4.6+a*1.6), den=a*.72+b*.36+branco*.34; float so=.945-uNuvole*.62-uCop*.5, f=smoothstep(so,so+.085+.25*uCop,den);
  float ver=fbm(q*1.35+vec2(9.2,1.7)+s2)*.72+b*.36+branco*.34; float lume=clamp(.62+(den-ver)*3.2-(den-so)*.55+(b-.48)*1.1,0.,1.); float bordo=pow(max(c,0.),6.);
  vec3 nu=mix(mix(uOriz*vec3(.70,.73,.80),vec3(1.22,1.21,1.19),lume),uCaldo*1.3,.10+.5*bordo)*(1.-uNotte*.93); nu*=1.-uCop*(.2+.34*fbm(q*1.7+9.));
  float velo=smoothstep(.42,.95,fbm(q*vec2(.55,1.5)+21.))*.13; col=mix(col,vec3(1.)*(1.-uNotte*.93),velo*smoothstep(.05,.3,d.y)*smoothstep(.75,.4,d.y)*(1.-uCop)); col=mix(col,nu,f*smoothstep(.012,.10,d.y)*.96); }
 if(uNotte>.02&&uCop<.6){ vec3 s=floor(d*230.); float st=step(.9972,h(s.xy+s.z*7.))*smoothstep(.02,.25,d.y); col+=vec3(.8,.88,1.)*st*uNotte*(.35+.65*h(s.zy)); float l=dot(d,uLuna); col+=vec3(.95,.97,1.)*(smoothstep(.99955,.9997,l)*1.6+pow(max(l,0.),900.)*.25)*uNotte; }
 col+=vec3(1.,.86,.66)*smoothstep(.99985,.99994,c)*uDisco*18.*(1.-uCop);
 if(!(col.r>=0.&&col.g>=0.&&col.b>=0.&&col.r<1e3&&col.g<1e3&&col.b<1e3)) col=uOriz;
 gl_FragColor=vec4(col*uForza,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(h(gl_FragCoord.xy+fract(uTempo))-.5)/255.;
}`;
const C = h => new THREE.Color(h);
// chiavi lungo il giorno, per altezza del sole in gradi: colori lineari gia pronti. Di giorno sono tarate sulle foto vere del paese: calce al sole circa 245, la stessa in ombra 165-180, asfalto in ombra 45
const CHIAVI = [
  { a: -18, z: C('#04070f'), o: C('#0a1120'), c: C('#0c1526'), sole: C('#8fb0ff'), i: .0, amb: .24, esp: 1.5, neb: C('#0a1120') },
  { a: -7, z: C('#0e1a38'), o: C('#3a4468'), c: C('#8a5a5a'), sole: C('#ff9a5a'), i: .0, amb: .4, esp: 1.5, neb: C('#343d5c') },
  { a: -1, z: C('#23407c'), o: C('#a58a92'), c: C('#ff8a48'), sole: C('#ff8a45'), i: .35, amb: .72, esp: 1.42, neb: C('#9a8a92') },
  { a: 5, z: C('#2f5da6'), o: C('#e6bd93'), c: C('#ff9c4a'), sole: C('#ff9a4c'), i: 3.2, amb: .85, esp: 1.27, neb: C('#d9b797') },
  { a: 15, z: C('#376eb8'), o: C('#e2d0b8'), c: C('#ffc286'), sole: C('#ffc083'), i: 4.8, amb: .95, esp: 1.12, neb: C('#d8ccba') },
  { a: 30, z: C('#3370c0'), o: C('#cbdae6'), c: C('#ffe6c0'), sole: C('#ffeed8'), i: 5.2, amb: 1.1, esp: 1.06, neb: C('#c8d4dd') },
  { a: 60, z: C('#2968be'), o: C('#c0d8ec'), c: C('#fff4e2'), sole: C('#fff8ee'), i: 5.4, amb: 1.2, esp: 1.03, neb: C('#c4d6e4') }];
export function posizioneSole(ora, out = new THREE.Vector3()) {
  // giornata d'estate a 40.6 N: alba ~5.3, tramonto ~20.4; altezza massima ~72 gradi
  const t = (ora - 12.85) / 24 * Math.PI * 2, lat = 40.6 * Math.PI / 180, dec = 21 * Math.PI / 180;
  const alt = Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(t));
  const az = Math.atan2(-Math.cos(dec) * Math.sin(t), Math.sin(dec) * Math.cos(lat) - Math.cos(dec) * Math.sin(lat) * Math.cos(t)); // da nord, verso est
  return out.set(Math.sin(az) * Math.cos(alt), Math.sin(alt), -Math.cos(az) * Math.cos(alt)); // x est, z sud
}
export function creaCielo(scena, renderer, opz = {}) {
  const u = { uSole: { value: new THREE.Vector3() }, uLuna: { value: new THREE.Vector3(-.4, .75, .5).normalize() }, uZenit: { value: C('#000') }, uOriz: { value: C('#000') }, uCaldo: { value: C('#000') }, uNotte: { value: 0 }, uDisco: { value: 1 }, uNuvole: { value: .42 }, uTempo: { value: 0 }, uForza: { value: 1 }, uCop: { value: 0 } };
  const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: u, side: THREE.BackSide, depthWrite: false, fog: false });
  const volta = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), mat); volta.frustumCulled = false; volta.renderOrder = -10; scena.add(volta);
  const sole = new THREE.DirectionalLight('#fff', 4); sole.castShadow = true; const q = opz.ombre ?? 2048; sole.shadow.mapSize.set(q, q); sole.shadow.bias = -.0004; sole.shadow.normalBias = .035;
  const R = opz.raggioOmbre ?? 60; Object.assign(sole.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 420 }); scena.add(sole, sole.target);
  const riemp = new THREE.HemisphereLight('#bcd4ff', '#b89a72', .25); scena.add(riemp);
  scena.fog = new THREE.FogExp2('#c3cfd8', opz.nebbia ?? .00028);
  // luce d'ambiente presa dal cielo stesso
  let pm = new THREE.PMREMGenerator(renderer); const sfera = new THREE.Scene(), v2 = new THREE.Mesh(volta.geometry, mat.clone()); const zAmb = { value: C('#000') }, oAmb = { value: C('#000') }, grigio = (d, s, k, f) => { const l = .2126 * s.r + .7152 * s.g + .0722 * s.b; d.setRGB(s.r + (l - s.r) * k, s.g + (l - s.g) * k, s.b + (l - s.b) * k).multiplyScalar(f); }; v2.material.uniforms = { ...u, uZenit: zAmb, uOriz: oAmb, uDisco: { value: 0 }, uForza: { value: 1 } }; v2.material.toneMapped = false; sfera.add(v2);
  const terra = new THREE.Mesh(new THREE.CircleGeometry(40, 32), new THREE.MeshBasicMaterial({ color: '#8d7f6a' })); terra.rotation.x = -Math.PI / 2; terra.position.y = -2.5; sfera.add(terra);
  let amb = null, ultima = 99, cop0 = 0; const DENSA = scena.fog.density, velo = (c, k, f) => { const l = (.2126 * c.r + .7152 * c.g + .0722 * c.b) * f; c.setRGB(c.r + (l * .96 - c.r) * k, c.g + (l - c.g) * k, c.b + (l * 1.05 - c.b) * k); }; const dir = new THREE.Vector3(), k = {};
  /* La luce d'ambiente illumina terra, case, auto e persone, ma non il cielo: se dentro ci finisce un numero impossibile resta tutto nero sotto un cielo normale. Ogni luce nuova si controlla (il fondo, dove c'e' la media di tutto il cielo); finche' non e' promossa si tiene da parte l'ultima buona */
  let buona = null; function cambiaLuce(n) {
    if (amb && amb !== buona) amb.dispose(); amb = n; scena.environment = n.texture; const w = n.width, d = new Uint16Array(w * 64 * 4);
    renderer.readRenderTargetPixelsAsync(n, 0, n.height - 64, w, 64, d).then(() => {
      if (amb !== n) return; let rotti = 0, luce = 0; for (let i = 0; i < d.length; i++) { if ((i & 3) === 3) continue; if ((d[i] & 0x7c00) === 0x7c00) rotti++; else if (d[i] & 0x7fff) luce++; }
      if (!rotti && luce) { if (buona && buona !== n) buona.dispose(); buona = n; return; }
      cielo.guasti++; Diario.scrivi('luce', rotti ? `luce d'ambiente con ${rotti} numeri impossibili: scartata` : 'luce d\'ambiente vuota: scartata'); amb = buona; scena.environment = buona?.texture || null; n.dispose(); riserva();
    }).catch(() => { });
  }
  /** la luce semplice che fa da riserva, forte come quella buona (misurato: terra 95 su 95); si accende appena la buona viene scartata, non al cambio d'ora */ let base = .25; const riserva = () => { riemp.intensity = cielo.guasti && !scena.environment ? Math.max(base * (5 - 2.4 * cielo.notte), 1.6) : base; };
  const cielo = { /** quante luci d'ambiente rotte sono state scartate */ guasti: 0,
    sole, riemp, volta, notte: 0, altezza: 0, /** 0..1: cielo coperto, lo muove il meteo */ coperto: 0, direzione: dir, ora: 12, esposizione: 1,
    /** ora 0-24; sfondo (0-1): quanto e' nuvoloso */
    imposta(ora, nuvole = .42) {
      posizioneSole(ora, dir); const a = THREE.MathUtils.radToDeg(Math.asin(dir.y)); let i = 0; while (i < CHIAVI.length - 2 && a > CHIAVI[i + 1].a) i++;
      const A = CHIAVI[i], B = CHIAVI[i + 1], f = THREE.MathUtils.clamp((a - A.a) / (B.a - A.a), 0, 1);
      u.uZenit.value.lerpColors(A.z, B.z, f); u.uOriz.value.lerpColors(A.o, B.o, f); u.uCaldo.value.lerpColors(A.c, B.c, f); u.uNuvole.value = nuvole; u.uSole.value.copy(dir); const cop = cielo.coperto; u.uCop.value = cop; if (cop > 0) { velo(u.uZenit.value, cop * .9, 1.5); velo(u.uOriz.value, cop * .85, .72); velo(u.uCaldo.value, cop * .95, .35); }
      const notte = 1 - sm(a, -9, 1); u.uNotte.value = notte; cielo.notte = notte; cielo.altezza = a; cielo.ora = ora;
      const lunare = a < -1; sole.color.lerpColors(A.sole, B.sole, f); sole.intensity = lunare ? .35 * notte : mix(A.i, B.i, f); if (lunare) sole.color.set('#9db8ff');
      k.d = lunare ? u.uLuna.value : dir; k.alto = Math.max(k.d.y, .09);
      const giorno = sm(a, 3, 26); riemp.intensity = mix(A.amb, B.amb, f) * .28 * (1 + 1.5 * giorno); riemp.color.copy(u.uZenit.value).lerp(C('#fff4e4'), .45); riemp.groundColor.set('#b3ada3').multiplyScalar(mix(A.amb, B.amb, f));
      scena.fog.color.lerpColors(A.neb, B.neb, f); cielo.esposizione = mix(A.esp, B.esp, f); if (cop > 0) { velo(scena.fog.color, cop * .85, .74); sole.intensity *= 1 - .9 * cop; riemp.intensity *= 1 + .8 * cop; } scena.fog.density = DENSA * (1 + 2.2 * cop); renderer.toneMappingExposure = cielo.esposizione; /* di notte cambia il cielo, ma il paese deve restare visibile: luce minima di luna e d'ambiente, nebbia non nera */ if (notte > 0) { riemp.intensity = Math.max(riemp.intensity, .62 * notte); if (lunare) { sole.intensity = Math.max(sole.intensity, 1.1 * notte); sole.color.set('#b8c8ff'); } scena.fog.color.lerp(C('#3a4566'), .7 * notte); }
      /* se questa scheda non riesce a fare la luce d'ambiente si illumina con quella semplice: meno bella, mai nera */ base = riemp.intensity; riserva();
      if (Math.abs(ora - ultima) > .12 || Math.abs(cop - cop0) > .09) { ultima = ora; cop0 = cop; grigio(zAmb.value, u.uZenit.value, .78, 1.5); grigio(oAmb.value, u.uOriz.value, .55, 1.1); zAmb.value.r *= .98; zAmb.value.b *= 1.05; terra.material.color.set('#a19c94').multiplyScalar(Math.max(.02, mix(A.amb, B.amb, f) * 1.05)); cambiaLuce(pm.fromScene(sfera, .03, .1, 100)); scena.environmentIntensity = 1 + .25 * giorno + 1.2 * cielo.notte; }
      cielo.segui(cielo.centro); return cielo;
    },
    /** la luce d'ambiente sta solo nella scheda video: dopo una caduta si rifa' */ rinasci() { try { pm.dispose(); amb?.dispose(); buona?.dispose(); } catch { } pm = new THREE.PMREMGenerator(renderer); amb = buona = null; scena.environment = null; ultima = 99; cielo.imposta(cielo.ora, u.uNuvole.value); sole.shadow.needsUpdate = true; },
    centro: new THREE.Vector3(),
    /** sposta la zona delle ombre: chiamala a ogni fotogramma con la posizione del giocatore */
    segui(p, dt = 0) {
      cielo.centro.copy(p); u.uTempo.value += dt; const T = (R * 2) / q, d = k.d || dir; // agganciata alla griglia della mappa d'ombra, cosi non tremola
      sole.target.position.set(Math.round(p.x / T) * T, p.y, Math.round(p.z / T) * T); sole.position.set(d.x, k.alto || .2, d.z).normalize().multiplyScalar(200).add(sole.target.position); sole.target.updateMatrixWorld();
    }
  };
  return cielo;
}
