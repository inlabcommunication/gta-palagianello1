// Il materiale unico del paese: terra, strade, muri e tetti con texture a strati, sporco, macchie e finestre accese di notte.
import * as THREE from 'three'; import { applica } from '../motore/lucistrada.js';
import { arrivato, foto, progresso, serve } from '../motore/caricatore.js';
import { STRATI, LONTANO, S, eMuro, eTerra } from './strati.js';
import { LATO } from './terreno.js'; import { Diario } from '../motore/diario.js';
export const comuni = { uNotte: { value: 0 }, uTempo: { value: 0 }, uBagnato: { value: 0 }, uTerraOmbra: { value: .98 }, tMappa: { value: null }, uRiq: { value: new THREE.Vector4(0, 0, 1, 1) } }; // valori condivisi da tutti i materiali del paese
async function img(file) { progresso.chiesti++; serve([file]); try { const i = await foto(file, 4); arrivato(file, 1e12); return i; } finally { progresso.fatti++; progresso.ascolta.forEach(g => g(progresso)); } }
function leggi(i, w, h, sx, sy, sw, sh) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, sx ?? 0, sy ?? 0, sw ?? i.naturalWidth, sh ?? i.naturalHeight, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data; c.width = c.height = 0; return d; }
/** Taglia una striscia in quadrati, uno alla volta su una tela piccola: con la tela unica (fino a 15872 punti) un telefono con poca memoria restituiva tutto vuoto, cioe' strade e muri neri. Le immagini sono piene: se un quadrato torna trasparente la lettura e' fallita e si rifa' */
async function strisce(i, n, q, dati, da) {
  const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d', { willReadFrequently: true });
  for (let k = 0; k < q; k++) for (let volta = 0; ; volta++) { x.clearRect(0, 0, n, n); x.drawImage(i, 0, k * n, n, n, 0, 0, n, n); const d = x.getImageData(0, 0, n, n).data; if (d[3] && d[d.length - 1] && d[(n * n / 2 + n / 2 | 0) * 4 + 3]) { dati.set(d, (da + k) * n * n * 4); break; } if (volta >= 4) throw new Error('immagine dei materiali illeggibile'); Diario.scrivi('materiale', 'lettura vuota, riprovo'); await new Promise(r => setTimeout(r, 200 * (volta + 1))); await i.decode?.().catch(() => { }); }
  c.width = c.height = 0;
}
const pile = [];
async function datiPila(tipo, n) {
  const P = STRATI.length + 1, dati = new Uint8Array(n * n * 4 * P), file = n === 1024 ? Array.from({ length: Math.ceil(STRATI.length / 8) }, (_, k) => [`materiali/strati_${tipo}_1024_${k}.webp`, k * 8, Math.min(8, STRATI.length - k * 8)]) : [[`materiali/strati_${tipo}_${n}.webp`, 0, STRATI.length]];
  const lon = img(`kit/lontano_${tipo}.webp`); lon.catch(() => { }); await Promise.all(file.map(async ([f, da, q]) => { const i = await img(f); await strisce(i, n, q, dati, da); }));
  const u = LONTANO * n * n * 4; try { dati.set(leggi(await lon, n, n), u); } catch { for (let i = 0; i < n * n * 4; i += 4) { dati[u + i] = tipo === 'c' ? 70 : 128; dati[u + i + 1] = tipo === 'c' ? 78 : 128; dati[u + i + 2] = tipo === 'c' ? 84 : 120; dati[u + i + 3] = 255; } }
  return dati;
}
/** dopo una caduta della grafica: i dati, buttati appena arrivati alla scheda video, si rileggono */
/** piccole: se la scheda video non ha memoria per quelle grandi */ export async function rifaiPile(piccole) { for (const p of pile) { if (piccole && p.n > 256) { p.n = 256; p.t.dispose(); p.t.image = { data: null, width: 256, height: 256, depth: STRATI.length + 1 }; } p.t.image.data = await datiPila(p.tipo, p.n); p.t.onUpdate = () => { p.t.image.data = null; p.t.onUpdate = null; }; p.t.needsUpdate = true; } }
async function pila(tipo, n, colore, aniso) {
  const P = STRATI.length + 1, dati = await datiPila(tipo, n), t = new THREE.DataArrayTexture(dati, n, n, P); pile.push({ t, tipo, n }); t.colorSpace = colore ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = aniso; t.onUpdate = () => { t.image.data = null; t.onUpdate = null; }; t.needsUpdate = true; return t;
}
/** q: {texture:256|512|1024, aniso, dettaglio:bool} */
export async function creaMateriale(q) {
  const pat = img('kit/patina.webp'); pat.catch(() => { }); const [tC, tN] = await Promise.all([pila('c', q.texture, true, q.aniso), pila('n', q.telefono ? Math.max(256, q.texture / 2) : q.texture, false, Math.max(1, q.aniso / 2))]);
  const tP = new THREE.Texture(await pat); tP.wrapS = tP.wrapT = THREE.RepeatWrapping; tP.generateMipmaps = true; tP.minFilter = THREE.LinearMipmapLinearFilter; tP.flipY = false; tP.needsUpdate = true;
  const lati = [...STRATI.map(([, l]) => LATO / Math.round(LATO / l)), 1];
  const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 }); m.name = 'paese'; if (q.dettaglio) m.defines = { ...m.defines, DETTAGLIO: 1 };
  m.onBeforeCompile = s => { applica(s);
    Object.assign(s.uniforms, comuni, { tC: { value: tC }, tN: { value: tN }, tP: { value: tP }, uLato: { value: lati } });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute float strato; attribute vec4 tinta; attribute vec4 pesi; varying float vStr; varying vec4 vTin,vPes; varying vec2 vM; varying vec3 vMondo;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vStr=strato; vTin=tinta; vPes=pesi; vM=uv; vMondo=(modelMatrix*vec4(position,1.)).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
precision highp sampler2DArray; uniform sampler2DArray tC,tN; uniform sampler2D tP; uniform float uLato[${lati.length}]; uniform sampler2D tMappa; uniform vec4 uRiq; uniform float uNotte,uBagnato,uTerraOmbra; float gW=0.,gPz=0.; varying float vStr; varying vec4 vTin,vPes; varying vec2 vM; varying vec3 vMondo;
vec3 gN; float gR; float nuvola(vec2 p){ return texture(tC,vec3(p,${S.cemento}.)).g; }
void strato_(float s,vec2 uv,vec2 dx,vec2 dy,inout vec3 c,inout vec3 n,float w){ int i=int(s+.5); float l=1./uLato[i]; vec2 q=uv*l; c+=w*textureGrad(tC,vec3(q,s),dx*l,dy*l).rgb;
#ifdef DETTAGLIO
 n+=w*textureGrad(tN,vec3(q,s),dx*l,dy*l).rgb;
#else
 if(w>.45) n+=w*textureGrad(tN,vec3(q,s),dx*l,dy*l).rgb; else n+=w*vec3(.5,.5,.9);
#endif
}
vec3 piega(vec3 N,vec3 p,vec2 uv,vec3 m){ vec3 q0=dFdx(p),q1=dFdy(p); vec2 a=dFdx(uv),b=dFdy(uv); vec3 u=cross(q1,N),v=cross(N,q0); vec3 T=u*a.x+v*b.x,B=u*a.y+v*b.y; float d=max(dot(T,T),dot(B,B)); float s=d==0.?0.:inversesqrt(d); return normalize(T*s*m.x+B*s*m.y+N*m.z); }`)
      .replace('#include <map_fragment>', `
{ vec3 c=vec3(0.),n=vec3(0.); vec2 dx=dFdx(vM),dy=dFdy(vM); float acceso=0.;
 if(vStr<-.5){ // campagna: piu materiali mescolati
  vec4 w=vPes; float m1=nuvola(vMondo.xz*.021),m2=nuvola(vMondo.zx*.11+.3); w*=.55+1.5*smoothstep(.35,.75,vec4(m1,m2,1.-m1,1.-m2)); w=pow(w,vec4(1.4)); float b=max(0.,.62-dot(w,vec4(1.))); float t=b+dot(w,vec4(1.)); w/=t; b/=t; vec2 q=vMondo.xz; dx=dFdx(q); dy=dFdy(q); 
  if(b>.03) strato_(${S.erba_secca}.,q,dx,dy,c,n,b); if(w.x>.03) strato_(${S.terra_rossa}.,q,dx,dy,c,n,w.x); if(w.y>.03) strato_(${S.roccia}.,q*.6,dx*.6,dy*.6,c,n,w.y); if(w.z>.03) strato_(${S.erba}.,q,dx,dy,c,n,w.z); if(w.w>.03) strato_(${S.terra}.,q,dx,dy,c,n,w.w);
  float k=1./max(.2,(b>.03?b:0.)+(w.x>.03?w.x:0.)+(w.y>.03?w.y:0.)+(w.z>.03?w.z:0.)+(w.w>.03?w.w:0.)); c*=k; n*=k; c*=.72+.62*nuvola(q*.0063)*(.55+.9*m1);
  { float lon=smoothstep(60.,210.,length(vViewPosition)); if(lon>.01){ vec3 mp=textureGrad(tMappa,(vMondo.xz-uRiq.xy)*uRiq.zw,dx*uRiq.zw,dy*uRiq.zw).rgb; c=mix(c,mp*(.62+.44*nuvola(q*.13)+.36*nuvola(q.yx*.037)),lon*.94); n.xy=mix(n.xy,vec2(.5),lon*.8); } }
  { /* macchia bassa dipinta: dai venti metri in la' fra un cespuglio e l'altro il versante e' verde oliva a chiazze, con la roccia chiara che spunta (foto 17, 18) */ float dl=length(vViewPosition),ve=clamp(vPes.z*1.35+vPes.y*.45,0.,1.)*smoothstep(14.,45.,dl); if(ve>.02){ vec3 p1=texture(tP,q*.031).rgb,p2=texture(tP,q.yx*.0117+.3).rgb,p3=texture(tP,vec2((q.x-q.y)*.021,vMondo.y*.085+p2.g*.35)).rgb; float g1=p1.r*.5+p2.r*.35+(1.-p3.r)*.15,ch=smoothstep(.40,.50,g1);
    c=mix(c,vec3(.215,.215,.085)*(.25+1.6*p1.g),ch*.85*ve); /* gradoni di roccia: strisce chiare che seguono la quota, con la riga d'ombra sotto */ float gr=smoothstep(.50,.60,p3.r)*(1.-ch*.75); c=mix(c,vec3(.70,.64,.52)*(.75+.5*p1.b),ve*.8*gr); c*=1.-.38*ve*smoothstep(.42,.48,p3.r)*(1.-smoothstep(.50,.56,p3.r)); } }
  gN=n;
 } else {
  strato_(vStr,vM,dx,dy,c,n,1.); 
  if(vStr>${LONTANO - .5}){ acceso=vPes.y; }
  else if(${eMuro('vStr')}){ // muri: sporco in basso, colature, scoloriture; pesi.x quota del suolo, pesi.y grado di sporco, pesi.z (facoltativo) 1 dove nasce la colatura (cima del muro, sotto un davanzale) e 0 dove finisce
   float a=nuvola(vec2(vMondo.x+vMondo.z,vMondo.y*.35)*.16),b=nuvola(vec2(vM.x*.9,vM.y*.06)); vec2 u2=vec2(vM.x+floor(vTin.r*97.+vTin.g*53.)*1.37,vMondo.y)*.5; float h=max(0.,-vM.y+vPes.x*8.-4.); vec3 pa=texture(tP,u2*.29+.37).rgb,pb=texture(tP,u2*vec2(.55,.21)+.11).rgb; float sp=clamp(1.+(pa.r-.5)*.34+(pb.g-.5)*.12+(pb.b-.5)*.18,.76,1.1); c*=vTin.rgb*1.275*vec3(sp,pow(sp,1.1),pow(sp,1.28)); /* i bianchi veri sono caldi (foto 6694, 105): le tinte gia' colorate restano come sono */ c*=mix(vec3(1.),vec3(1.025,.995,.93),1.-smoothstep(.06,.3,max(vTin.r,max(vTin.g,vTin.b))-min(vTin.r,min(vTin.g,vTin.b)))); c*=1.-vec3(.30,.34,.40)*(1.-smoothstep(.0,.35+pa.r*.9,h));
   float g=vPes.y; if(g>.004){ // muro vecchio: chiazze sbiadite, macchie grigie larghe, colature nere dall'alto, umido a terra
    vec2 w=vec2(u2.x*2.,vMondo.y); vec3 p1=texture(tP,w*vec2(.23,.047)+.17).rgb,p2=texture(tP,w*vec2(.62,.15)+vec2(.4,.7)).rgb; float ar=dot(c,vec3(.3,.55,.15));
    c=mix(c,vec3(1.04,1.02,.97)*max(ar,ar*.6+.2),g*.6*smoothstep(.36,.24,pa.r+(pb.b-.45)*.12));
    float gri=smoothstep(.40,.72,pa.r*.62+p1.r*.42),cola=clamp((.46-p1.g)*2.2+(.46-p2.g)*1.6,0.,1.)*(.25+.75*gri),cima=smoothstep(.45,1.05,max(vPes.z,min(h*.075,.62))+(p1.r-.5)*.5+(.5-p1.g)*.3+(.5-p2.g)*.2);
    c*=1.-g*clamp(gri*.36+(.47-pb.r)*.3+cola*.46+cima*.42,0.,.8)*vec3(1.,.98,.95); c*=1.-g*vec3(.26,.30,.36)*(1.-smoothstep(.15+p1.r*.8,.6+p2.r*1.7,h)); } }
  else { float a=nuvola(vMondo.xz*.031),b=nuvola(vMondo.zx*.0097+.4);
   if(vStr<${S.asfalto + .5}){ // strade vecchie: a tratti rattoppate e crepate, piu chiare dove passano le ruote
    float k=nuvola(vMondo.xz*.019+.13)*.6+nuvola(vMondo.zx*.0083)*.4,t=smoothstep(.352,.364,k)*.45; vec2 qa=vM/uLato[int(vStr+.5)]; /* liscio: la grana resta, le crepe si vedono solo nei tratti vecchi */ vec3 lis=textureLod(tC,vec3(qa,vStr),log2(float(textureSize(tC,0).x))-3.).rgb; float ve=smoothstep(.335,.36,k); c=mix(lis*(.86+.28*c/max(lis,vec3(.02))*.5),c,.25+.5*ve); n=mix(vec3(.5,.5,n.z),n,.45+.4*ve); if(t>.02){ vec3 c2=vec3(0.),n2=vec3(0.); strato_(${S.asfalto_rattoppato}.,vM,dx,dy,c2,n2,1.); c=mix(c,c2*1.3,t); n=mix(n,n2,t); } c*=1.+(k-.336)*5.;
    /* toppe e scavi rifatti: rettangoli piu' scuri (nuovi) o piu' chiari (vecchi) allineati alle vie del paese, col bordo di bitume; una casella su tre */
    vec2 g=mat2(.977,.213,-.213,.977)*vMondo.xz,ce=g/vec2(8.,13.),id=floor(ce); vec4 r=fract(sin(vec4(dot(id,vec2(127.1,311.7)),dot(id,vec2(269.5,183.3)),dot(id,vec2(419.2,371.9)),dot(id,vec2(93.7,157.1))))*43758.5453);
    if(r.x<.36){ vec2 me=r.x<.12?vec2(3.2,.3+r.y*.35):vec2(.35+r.y*1.1,1.+r.z*4.2); vec2 f=(fract(ce)-.5)*vec2(8.,13.)-(r.zw-.5)*(vec2(7.6,12.6)-2.*me); vec2 q=abs(f)-me; float e=max(q.x,q.y)+(nuvola(g*.21)-.33)*.25,w=.02+fwidth(e),dn=smoothstep(w,-w,e); c*=mix(1.,r.w<.7?.70+.14*r.y:1.13,dn); c*=1.-.22*smoothstep(.05+w,0.,abs(e)); } }
   else if((vStr<${S.basole + .5}&&vStr>${S.basole - .5})||(vStr<${(S.lastre ?? S.basole) + .5}&&vStr>${(S.lastre ?? S.basole) - .5})){ // lastricato: ogni lastra ha il suo grigio, qualcuna rosata o scura, con tratti piu' consumati (foto 1, 3, 8)
    vec3 l1=texture(tP,vMondo.xz*.137).rgb,l2=texture(tP,vMondo.zx*.047+.4).rgb; int il=int(vStr+.5); vec2 ql=vM/uLato[il]; float li=log2(float(textureSize(tC,0).x)); vec3 me=vec3(.3,.55,.15); float am=dot(textureLod(tC,vec3(ql,vStr),li-4.).rgb,me)/max(dot(textureLod(tC,vec3(ql,vStr),li).rgb,me),.02);
    c=mix(c,vec3(dot(c,me))*vec3(1.03,1.,.95),.4); c*=pow(clamp(am,.5,1.4),il==${S.basole}?.2:.75)*(.86+.20*l1.r)*(.91+.18*l2.r); c*=mix(vec3(1.),vec3(1.05,.96,.92),smoothstep(.48,.6,l2.g)); c*=.84; }
   c*=vTin.rgb*1.275*(1.+vTin.a) /* pavimenti piu' chiari della loro foto */ *(.62+.42*a+.34*b); if(vStr<${S.asfalto_rattoppato + .5}) c*=1.16; }
  gN=n;
 }
 if(uBagnato>.01){ float su=smoothstep(.5,.85,dot(normalize(vNormal),(viewMatrix*vec4(0.,1.,0.,0.)).xyz)); float nn=texture(tP,vMondo.xz*.043).r*.6+nuvola(vMondo.zx*.017)*.5; gW=uBagnato*(vStr<-.5?su*.45:${eTerra('vStr')}?su:su*.6); gPz=${eTerra('vStr')}?gW*smoothstep(.46,.53,nn):0.; c*=1.-gW*.4-gPz*.2; }
 gR=clamp(gN.z,.05,1.); diffuseColor.rgb*=c; if(acceso>0.) totalAcceso=c*vec3(1.,.66,.34)*acceso*uNotte*3.2; }`)
      .replace('void main() {', 'vec3 totalAcceso=vec3(0.);\nvoid main() {')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=roughness*mix(gR,.34*gR+.1,gW); roughnessFactor=mix(roughnessFactor,.06,gPz);')
      .replace('#include <normal_fragment_maps>', `{ vec2 u_=vStr<-.5?vMondo.xz:vM; vec3 m_=vec3(gN.x*2.-1.,-(gN.y*2.-1.),0.); m_.xy*=1.-gW*.35-gPz*.6; m_.z=sqrt(max(.05,1.-dot(m_.xy,m_.xy))); normal=piega(normal,-vViewPosition,u_,m_); }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=totalAcceso;')
      /* dal confronto con le foto vere: in ombra il selciato e' molto piu' scuro dei muri, perche' fra le case vede poco cielo; i muri invece ricevono la luce che rimbalza da terra */
      .replace('#include <aomap_fragment>', `{ float oc=vStr<-.5?.86:(${eTerra('vStr')}?(vStr<${S.asfalto_rattoppato + .5}?uTerraOmbra:uTerraOmbra+.1):1.); reflectedLight.indirectDiffuse*=oc; reflectedLight.indirectSpecular*=oc; }`);
  };
  m.customProgramCacheKey = () => 'paese_p' + (q.dettaglio ? 1 : 0); return m;
}
