// Recorrido (siempre el mismo, para que el ranking sea justo) y escena 3D.
const L=2400,PASO=1;
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,v)=>{v=cl((v-a)/(b-a),0,1);return v*v*(3-2*v)};
// Tramos del vídeo. t: segundo del vídeo en que empieza; arb: densidad de bosque; hel: helechos; obs: lo que aparece
const seg=t=>20+(t-44)*(L-20)/487;
const SEC=[
{n:'Hayedo',t:44,pen:.17,arb:1,hel:.03,gap:26,niebla:[.72,.77,.70],luz:1,cerca:7,lejos:64,obs:'pprtsk'},
{n:'Claro de helechos',t:118,pen:.14,arb:.12,hel:1.4,gap:24,niebla:[.84,.87,.82],luz:1.16,cerca:26,lejos:120,obs:'pk'},
{n:'Umbría',t:127,pen:.18,arb:1.35,hel:.25,gap:21,niebla:[.34,.38,.33],luz:.62,cerca:4,lejos:52,obs:'trap'},
{n:'Segundo claro',t:141,pen:.15,arb:.16,hel:1.6,gap:23,niebla:[.82,.85,.76],luz:1.14,cerca:24,lejos:115,obs:'pskr'},
{n:'Piedras y musgo',t:152,pen:.19,arb:.95,hel:.12,gap:21,niebla:[.66,.72,.62],luz:.93,cerca:6,lejos:58,obs:'pPptrPsk',mus:.3},
{n:'Cruce de pista',t:256,pen:.12,arb:.15,hel:.6,gap:30,niebla:[.82,.88,.80],luz:1.18,cerca:26,lejos:120,obs:'k'},
{n:'Hayedo rojo',t:264,pen:.2,arb:1.1,hel:.02,gap:20,niebla:[.72,.76,.70],luz:1,cerca:7,lejos:64,obs:'trpkrtsp'},
{n:'Ladera de musgo',t:378,pen:.2,arb:.95,hel:.1,gap:19,niebla:[.67,.73,.61],luz:.96,cerca:6,lejos:60,obs:'pPrtkap',mus:.34},
{n:'Última bajada',t:414,pen:.23,arb:1.15,hel:.05,gap:17.5,niebla:[.71,.76,.67],luz:1.04,cerca:7,lejos:62,obs:'tprtkPtas',mus:.05}];
SEC.forEach(s=>s.a=s.t==44?0:Math.round(seg(s.t)));SEC.forEach((s,i)=>s.b=SEC[i+1]?.a??L);const NS=SEC.length;
const vid=(k,s)=>{const A=Array.isArray(k)?k:VID[k],x=cl((s-20)/(L-20)*(A.length-1),0,A.length-1.001),i=x|0;return A[i]+(A[i+1]-A[i])*(x-i)};
const secDe=s=>{let i=0;while(i<NS-1&&s>=SEC[i+1].a)i++;return i};
const mezcla=(s,k)=>{const i=secDe(s),t=sm(SEC[i].b-12,SEC[i].b,s),A=SEC[i],B=SEC[i+1]||A;return typeof A[k]=='object'?A[k].map((v,j)=>lerp(v,B[k][j],t)):lerp(A[k],B[k],t)};

// Trazado
const N=L+220,K=new Float32Array(N),TH=new Float32Array(N),PX=new Float32Array(N),PZ=new Float32Array(N),PY=new Float32Array(N);
{for(let i=0;i<N;i++){const q=i>L?Math.exp(-(i-L)/40):sm(0,45,i),a=vid('h',Math.min(i,L)),b=vid('h',Math.min(i+1,L));K[i]=cl((i>L?0:(b-a)*q),-.095,.095)}
 // suaviza y recoloca el rumbo para que siga al del vídeo
 for(let z=0;z<2;z++)for(let i=1;i<N-1;i++)K[i]=(K[i-1]+K[i]*2+K[i+1])/4;let h=0;for(let i=0;i<N;i++){if(i<L)K[i]+=(vid('h',i)*sm(0,45,i)-h)*.03;K[i]=cl(K[i],-.085,.085);h+=K[i]}
 for(let i=1;i<N;i++){TH[i]=TH[i-1]+K[i-1];PX[i]=PX[i-1]+Math.sin(TH[i]);PZ[i]=PZ[i-1]-Math.cos(TH[i]);
  PY[i]=PY[i-1]-(i>L?.05:mezcla(i,'pen')*(1+.28*Math.sin(i*.045)))}}
const en=(A,s)=>{s=cl(s,0,N-2);const i=s|0;return lerp(A[i],A[i+1],s-i)};
// Ruido
const hs=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967295};
const ruido=(x,y)=>{const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,p=u*u*(3-2*u),q=v*v*(3-2*v);return lerp(lerp(hs(a,b),hs(a+1,b),p),lerp(hs(a,b+1),hs(a+1,b+1),p),q)*2-1};

// Referencias colocadas mirando el vídeo: [segundo, tipo, x desde el sendero (+ derecha), tamaño]
// A haya, B haya con pie musgoso, W haya clara, G grupo de hayas, P piedra, M rocas con musgo, L tronco que cruza, D tronco al lado, R raíces
const REF=[[46,'B',-2.6,.3],[66,'L',0,.2],[66.6,'D',-1.9,.16],[67,'D',2,.17],[72,'A',2.3,.2],[74,'W',1.9,.2],[80,'A',2.3,.24],[82,'B',1.75,.36],[84,'A',1.9,.12],[88,'B',-1.8,.26],[92,'B',-1.9,.3],[94,'B',2.1,.36],[98,'W',-1.55,.24],[100,'A',2.8,.16],[104,'W',1.7,.17],[110,'A',2.7,.2],[116,'A',-1.75,.17],[116.5,'A',2.6,.15],[124,'W',-3,.2],[128,'A',2,.22],[134,'B',2,.3],[138,'B',-2.4,.26],[140,'A',-1.5,.3],[144,'D',1.7,.15],[148,'L',0,.2],[150,'A',-1.9,.24],[156,'B',2.6,.3],[162,'R',0,1],[170,'A',-1.9,.24],[171,'A',2.2,.26],[174,'A',2.5,.2],[178,'W',2,.28],[182,'W',-1.6,.3],[186,'A',2,.2],[190,'B',1.7,.22],[192,'G',3,.3],[194,'M',-2.2,.5],[196,'M',1.75,.6],[198,'M',-1.6,.6],[198.6,'P',.9,.3],[200,'M',2,.55],[202,'P',1,.34],[206,'G',1.8,.26],[208,'B',1.55,.24],[208.600,'A',2.7,.24],[212,'A',2.8,.18],[218,'M',-2,.4],[220,'M',1.5,.6],[222,'W',2.2,.22],[224,'P',.75,.42],[226,'G',2.4,.24],[228,'A',1.8,.24],[232,'R',0,1],[234,'B',2,.26],[236,'G',1.75,.24],[238,'W',1.9,.27],[240,'R',0,1],[242,'A',1.9,.26],[244,'W',1.45,.32],[246,'A',2.8,.2],[254,'A',2.6,.22],[262,'M',-1.8,.55],[266,'B',1.9,.36],[274,'B',1.6,.42],[280,'A',1.9,.16],[284,'R',0,1],[290,'A',1.8,.26],[292,'B',2.2,.26],[294,'R',0,1],[300,'M',2,.45],[302,'R',0,1],[304,'M',-1.5,.4],[304.6,'M',1.7,.45],[308,'P',1,.32],[310,'B',1.5,.38],[316,'W',-2,.22],[322,'R',0,1],[324,'B',1.7,.24],[332,'B',-1.6,.24],[338,'P',-.7,.3],[340,'R',0,1],[348,'A',-2.4,.2],[352,'B',1.4,.38],[354,'G',2.3,.26],[358,'R',0,1],[362,'B',1.8,.36],[364,'W',-2.8,.24],[368,'R',0,1],[372,'A',2.4,.22],[374,'B',1.9,.24],[380,'W',2.6,.2],[384,'B',-1.8,.36],[386,'W',1.7,.24],[388,'W',2.4,.25],[392,'W',2.8,.2],[394,'M',2.3,.6],[396,'W',-1.55,.36],[400,'W',-1.5,.3],[404,'W',-1.75,.28],[406,'R',0,1],[408,'M',2,.4],[412,'A',2.3,.24],[416,'B',1.8,.34],[418,'W',1.45,.3],[420,'R',0,1],[424,'W',-1.7,.22],[426,'B',-1.8,.24],[428,'B',1.7,.28],[430,'A',2,.2],[434,'A',2.5,.22],[440,'R',0,1],[442,'B',1.5,.36],[448,'M',1.6,.55],[450,'R',0,1],[456,'A',2.8,.2],[458,'M',1.9,.5],[470,'B',2.2,.34],[472,'A',2.6,.22],[476,'W',1.5,.36],[480,'A',2.2,.27],[484,'R',0,1],[486,'M',-1.8,.4],[494,'B',1.6,.28],[496,'A',-1.55,.22],[500,'M',2,.5],[502,'P',1,.36],[506,'B',2.6,.28],[508,'M',1.8,.5],[510,'B',-2.4,.28],[512,'B',-1.5,.22],[514,'R',0,1],[518,'L',0,.18],[522,'D',1.6,.12],[528,'A',-1.8,.26]];
const OBS=[],COS=[],KICK=[],LIN=[[0,0]],PISTA=[Math.round(seg(258.6)),Math.round(seg(261))],ADO=[];
{const r=rng(2026),oc=[];
 for(const[t,k,x,z]of REF){const s=seg(t)+5,l=Math.sign(x);if(s<16||s>L-14)continue;
  if('ABWG'.includes(k)){ADO.push({t:k,s,x,r:z});if(k=='G')ADO.push({t:'A',s:s+.8,x:x+l*.75,r:z*.8},{t:'A',s:s+1.900,x:x+l*.3,r:z*.7});if(Math.abs(x)<1.8){oc.push(s);LIN.push([s,-l*.45])}}
  else if(k=='M'){const n=5+(r()*4|0);for(let i=0;i<n;i++)ADO.push({t:'M',s:s+r()*5-2.5,x:x+l*(r()*2.4+(i?.2:0)),r:z*(i?.3+r()*.7:1)});oc.push(s);if(Math.abs(x)<1.7)LIN.push([s,-l*.4])}
  else if(k=='P'){OBS.push({t:z>.38?'P':'p',s,x,r:z},{t:'p',s:s+1.4,x:x+l*.45,r:z*.6});LIN.push([s,-l*.8]);oc.push(s)}
  else if(k=='L'){OBS.push({t:'s',s,x:0,r:.2});LIN.push([s,0]);oc.push(s)}
  else if(k=='D')ADO.push({t:'D',s,x,r:z});
  else if(k=='R'){if(OBS.some(o=>o.t=='r'&&s-o.s<22&&o.s<s)){KICK.push(s);LIN.push([s,0],[s+7,0]);oc.push(s,s+6,s+12)}else{OBS.push({t:'r',s,x:0,r:1.7,l:3});LIN.push([s,0]);oc.push(s)}}}
 // piedras sueltas y cortados donde el vídeo registra baches
 for(let s=48;s<L-40;s+=6){const b=vid('bac',s);if(oc.some(o=>Math.abs(o-s)<11)||s>PISTA[0]-14&&s<PISTA[1]+6||r()>.3+b*.75)continue;
  if(b>.5&&r()<.3){KICK.push(s);LIN.push([s,0],[s+7,0]);oc.push(s,s+6,s+12)}
  else{const l=r()<.5?-1:1,x=l*(.4+r()*.5),n=1+(r()*2.4|0);for(let i=0;i<n;i++)OBS.push({t:'p',s:s+i*1.3,x:x+l*i*.42,r:.17+r()*.13});LIN.push([s,-l*.7]);oc.push(s)}}
 LIN.sort((a,b)=>a[0]-b[0]);for(let i=LIN.length-1;i>0;i--)if(LIN[i][0]-LIN[i-1][0]<3)LIN.splice(i,1);
 for(let i=2,j=0;i<LIN.length-1;i++){const[s,x]=LIN[i];if(++j%6==3)COS.push({t:'b',s:s+6,x});else if(j%2)for(let e=0;e<3;e++)COS.push({t:'k',s:s-3+e*3,i:e})}
 LIN.push([L+200,0])}
const linea=s=>{let i=0;while(LIN[i+1][0]<s)i++;const[a,x]=LIN[i],[b,y]=LIN[i+1];return lerp(x,y,sm(a+Math.max(2,(b-a)*.25),b-Math.max(2,(b-a)*.2),s))};
COS.forEach(c=>{if(c.t=='k')c.x=linea(c.s)});

// Altura del terreno respecto a la rasante
const lomo=s=>{let h=0;for(const k of KICK){const t=(s-k)/6;if(t>0&&t<=1)h=Math.max(h,.68*t*t*(1.6-.6*t))}return h};
const LAD=s=>.34*Math.sin(s*.0135+1.1)+.14*Math.sin(s*.041);
function alt(s,x){const a=Math.abs(x),f=Math.max(0,a-1.7),k=en(K,s);
 let h=LAD(s)*Math.sign(x)*f*.9-.06*sm(1.700,.4,a);
 h+=ruido(s*.13,x*.22)*Math.min(1,f*.35)*.75;
 if(-Math.sign(k)*x>.9)h+=(a-.9)*Math.min(.55,Math.abs(k)*13)*sm(3.6,1.7,a);
 return h+lomo(s)*sm(3.1,1.1,a)}
const Y=(s,x)=>en(PY,s)+alt(s,x);
const pos=(s,x,o)=>{const t=en(TH,s);return o.set(en(PX,s)+x*Math.cos(t),0,en(PZ,s)+x*Math.sin(t))};

// Bosque: referencias del vídeo + relleno de hayas delgadas y rectas
const ARB=[],CUB=[];
{const r=rng(9);for(const a of ADO)if('ABWG'.includes(a.t))ARB.push({s:a.s,x:a.x,r:a.r,h:15+r()*3,g:r()*6.3,i:(r()-.5)*.12,c:a.t=='W'?1.28:.8+r()*.2,d:.5,v:1,k:a.t=='B'?2:a.r>.27?2:1});
 for(let s=-6;s<L+130;s+=.3){const d=s<L?mezcla(Math.max(s,0),'arb')*cl(vid('esp',s),.75,1.25):.8;
 if(r()>d*.8)continue;const l=r()<.5?-1:1,k=en(K,s),x=l*(3+Math.pow(r(),1.15)*27);
 if(Math.abs(k*x)>.8||s>PISTA[0]-3&&s<PISTA[1]+3||Math.abs(s-L)<4&&Math.abs(x)<5||s<6&&Math.abs(x)<4.5)continue;
 const q=r(),R0=q<.78?.06+r()*.1:q<.95?.16+r()*.1:.27+r()*.1;ARB.push({s,x,r:R0,h:13+r()*5,g:r()*6.3,i:(r()-.5)*(R0<.12?.16:.09),c:.7+r()*.5,d:r(),k:R0>.25?2:r()<.5?0:1})}
 for(const a of ARB)(CUB[a.s/10|0]??=[]).push(a)}

/* ---------- Escena ---------- */
const T3=THREE,V=(x,y,z)=>new T3.Vector3(x,y,z);
const lienzo=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const tex=(c,rep=1)=>{const t=new T3.CanvasTexture(c);t.encoding=T3.sRGBEncoding;if(rep)t.wrapS=t.wrapT=T3.RepeatWrapping;t.anisotropy=4;return t};
const tr=rng(5);
const repetir=(g,w,h,x,y,m,f)=>{for(const i of[-w,0,w])for(const j of[-h,0,h])if(x+i>-m&&x+i<w+m&&y+j>-m&&y+j<h+m){g.save();g.translate(x+i,y+j);f();g.restore()}};
// Relieve: mapa de normales a partir de la luminosidad
const normal=(c,f)=>{const w=c.width,h=c.height,a=c.getContext('2d').getImageData(0,0,w,h).data,L=(x,y)=>{const i=((y+h)%h*w+(x+w)%w)*4;return(a[i]+a[i+1]+a[i+2])/765};
 const t=new T3.CanvasTexture(lienzo(w,h,g=>{const o=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const dx=(L(x-1,y)-L(x+1,y))*f,dy=(L(x,y+1)-L(x,y-1))*f,n=Math.hypot(dx,dy,1),i=(y*w+x)*4;o.data[i]=(dx/n*.5+.5)*255;o.data[i+1]=(dy/n*.5+.5)*255;o.data[i+2]=(1/n*.5+.5)*255;o.data[i+3]=255}g.putImageData(o,0,0)}));t.wrapS=t.wrapT=T3.RepeatWrapping;t.anisotropy=4;return t};
const hoja=(g,k,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,-k);g.quadraticCurveTo(k*.75,-k*.1,0,k);g.quadraticCurveTo(-k*.75,-k*.1,0,-k);g.fill()};
const CARGA=[];const foto=(u,c=1,rep=1)=>{let ok;CARGA.push(new Promise(r=>ok=r));const t=new T3.TextureLoader().load(u,ok,0,ok);if(c)t.encoding=T3.sRGBEncoding;if(rep)t.wrapS=t.wrapT=T3.RepeatWrapping;t.anisotropy=8;return t};
const txHo=foto('t_hojas.jpg'),nHo=foto('t_hojas_n.jpg',0),txTi=foto('t_tierra.jpg'),nTi=foto('t_tierra_n.jpg',0),txHa=foto('t_haya.jpg'),nHa=foto('t_haya_n.jpg',0),txRo=foto('t_roca.jpg'),nRo=foto('t_roca_n.jpg',0),txMu=foto('t_musgo.jpg'),txCo=foto('t_copa.webp',1,0),txEn=foto('entorno.jpg',1,0);
// Mallas modeladas (modelos.js)
const GEO={};for(const n in MOD)GEO[n]=new T3.BufferGeometry();
CARGA.push(Promise.resolve(Uint8Array.from(atob(MODB),c=>c.charCodeAt(0)).buffer).then(b=>{for(const n in MOD){const m=MOD[n],G=GEO[n],q=new Uint16Array(b,m.o,m.v*3),P=new Float32Array(m.v*3),U=new Float32Array(m.v*2);for(let i=0;i<P.length;i++)P[i]=q[i]/65535*m.s+m.m[i%3];for(let i=0;i<m.v;i++){U[i*2]=P[i*3]/.44+.5;U[i*2+1]=(P[i*3+1]-.98)/.48}G.setAttribute('position',new T3.BufferAttribute(P,3));G.setAttribute('uv',new T3.BufferAttribute(U,2));G.setIndex(new T3.BufferAttribute(new Uint16Array(b,m.o+m.v*6,m.f*3),1));G.setAttribute('normal',new T3.BufferAttribute(new Int8Array(b,m.o+m.v*6+m.f*6,m.v*3),3,true));G.computeBoundingSphere()}}));
// Fronde de helecho
const txHel=tex(lienzo(256,1024,(g,w,h)=>{const c=['#3f5f20','#4f7428','#5f8730','#6f9638'];g.lineCap='round';for(let i=0;i<34;i++){const t=i/34,y=h-20-t*(h-40),m=(Math.sin(Math.min(1,t*3.2+.25)*1.57))*(1-t*.96)*122;for(const q of[-1,1])for(let j=0;j<15;j++){const u=(j+.5)/15,x=w/2+q*u*m,Y=y-u*m*.33,k=(1-u*.85)*15+2.5;for(const z of[-1,1]){g.save();g.translate(x,Y);g.rotate(q*1.25+z*1.2);g.translate(0,-k*.55);hoja(g,k*.62,c[(tr()*3+u)|0]);g.restore()}}g.strokeStyle='#5a7030';g.lineWidth=1.6;for(const q of[-1,1]){g.beginPath();g.moveTo(w/2,y);g.lineTo(w/2+q*m,y-m*.33);g.stroke()}}g.strokeStyle='#6d6a35';g.lineWidth=5;g.beginPath();g.moveTo(w/2,h);g.lineTo(w/2,30);g.stroke()}),0);
// Manchas de sol del hayedo
const txSol=new T3.CanvasTexture(lienzo(256,256,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);
 for(let i=0;i<85;i++){const x=tr()*w,y=tr()*h,k=4+tr()*tr()*27,a=.5+tr()*.5;repetir(g,w,h,x,y,60,()=>{g.rotate(i);const q=g.createRadialGradient(0,0,0,0,0,k);q.addColorStop(0,`rgba(255,255,255,${a})`);q.addColorStop(.62,`rgba(255,255,255,${a*.85})`);q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.scale(1.5,.8);g.beginPath();g.arc(0,0,k,0,7);g.fill()})}}));
txSol.wrapS=txSol.wrapT=T3.RepeatWrapping;
const uni={sol:{value:txSol},luz:{value:1},t:{value:0},ti:{value:txTi},tin:{value:nTi},mu:{value:txMu}};
// tipo: 0 normal, 1 suelo, 2 hojas, 3 bici, 4 tronco con musgo, 5 tela/cuero con grano
const LU=T3.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, geometry, directLight );','getDirectionalLightInfo( directionalLight, geometry, directLight );\ndirectLight.color*=coo;');
function solea(m,k=1,tipo=0,gr=0){m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uSol:uni.sol,uLuz:uni.luz,uK:{value:k},uTi:uni.ti,uTn:uni.tin,uMu:uni.mu,uT:uni.t,uG:{value:gr}});const v2=tipo==1||tipo==4;
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW,vL;uniform float uT;'+(v2?'attribute vec2 sen;varying vec2 vS;':'')).replace('#include <begin_vertex>','#include <begin_vertex>\nvL=position;'+(v2?'vS=sen;':'')+(tipo==2?'\n#ifdef USE_INSTANCING\nvec3 iq=instanceMatrix[3].xyz;transformed.x+=sin(uT*1.7+iq.x+position.y*3.)*.018*(position.y+.5);transformed.y+=sin(uT*2.3+iq.z+position.x*4.)*.012;\n#endif':'')).replace('#include <project_vertex>','#include <project_vertex>\nvec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvW=(modelMatrix*wq).xyz;');
 let f=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW,vL;uniform sampler2D uSol,uTi,uTn,uMu;uniform float uLuz,uK,uG;float qS=0.,qM=0.;'+(v2?'varying vec2 vS;':'')).replace('#include <lights_fragment_begin>',`float coo=texture2D(uSol,vW.xz*.083+vW.y*vec2(.05,.03)).r*texture2D(uSol,vW.zx*.021+.3).r*1.3+texture2D(uSol,vW.xz*.047+.4).r*.42;coo*=.6+.8*texture2D(uSol,vW.xz*.37).r;coo=smoothstep(.10,.46,coo)*uK*uLuz;\n`+LU);
 if(tipo==1)f=f.replace('#include <map_fragment>',`vec2 u2=mat2(.8,-.6,.6,.8)*vUv;vec3 ho=mix(texture2D(map,vUv).rgb,texture2D(map,u2*.73).rgb,smoothstep(.35,.65,texture2D(uSol,vW.xz*.03).r+.3)),ti=mix(texture2D(uTi,vUv*1.3).rgb,texture2D(uTi,u2*.9).rgb,.4),mu=texture2D(uMu,vUv*2.2).rgb*vec3(.86,.80,.66);
  float al=dot(ho,vec3(.33));qS=smoothstep(.36,.62,vS.x+(.30-al)*.9*step(.03,vS.x));qM=smoothstep(.34,.66,vS.y+(.33-al)*.7*step(.03,vS.y))*(1.-qS*.75);
  float mac=.72+.6*texture2D(uTi,vUv*.09).g/.4*.5;diffuseColor.rgb*=mix(mix(ho,mix(ti,ho,.30)*vec3(.98,.95,.93),qS),mu,qM)*mac;`)
  .replace('#include <normal_fragment_maps>','vec3 mapN=mix(texture2D(normalMap,vUv).xyz,texture2D(uTn,vUv*1.3).xyz,qS)*2.-1.;mapN.xy*=normalScale;normal=perturbNormal2Arb(-vViewPosition,normal,mapN,faceDirection);');
 if(tipo==4)f=f.replace('#include <map_fragment>',`#include <map_fragment>
  qM=smoothstep(.3,.6,vS.x+(texture2D(uSol,vUv*vec2(1.,.6)).r-.3)*.5*step(.02,vS.x));diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(uMu,vUv*2.5).rgb*vec3(.72,.76,.52),qM*.92);`);
 if(gr)f=f.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nvec3 gp=vL*uG;normal=normalize(normal+(vec3(texture2D(uTi,gp.yz).r,texture2D(uTi,gp.xz).r,texture2D(uTi,gp.xy).r)-.27)*.55);');
 if(tipo==2)f=f.replace('#include <output_fragment>','outgoingLight+=diffuseColor.rgb*vec3(1.18,1.18,.66)*(coo*1.05+.24*uLuz);\n#include <output_fragment>');
 if(tipo==3)f=f.replace('#include <output_fragment>','#include <output_fragment>\ngl_FragColor.a=0.;');
 s.fragmentShader=f};m.customProgramCacheKey=()=>'k'+tipo+(gr?'g':'');return m}
const rel=(o,n,e,k,t)=>solea(new T3.MeshPhongMaterial({normalMap:n,normalScale:new T3.Vector2(e,e),shininess:14,specular:0x14140f,...o}),k,t);
const pbr=(o,k=1,t=0,gr=0)=>{const m=solea(new T3.MeshStandardMaterial({roughness:.6,metalness:0,...o}),k,t,gr);PBR.push(m);return m},PBR=[];
const bri=(o,b,k,t)=>pbr({...o,roughness:1-b/140,metalness:b>45?.6:0},k,t);
const mat=(o,k)=>solea(new T3.MeshLambertMaterial(o),k);
const esc=new T3.Scene();esc.fog=new T3.Fog(0xa8bf94,14,88);
const cam=new T3.PerspectiveCamera(75,1,.05,260);esc.add(cam);
esc.add(new T3.HemisphereLight(0xd3dcd8,0x4d463e,.8));const sol=new T3.DirectionalLight(0xfff4e4,4.6),SD=new T3.Vector3(.62,1,-.38).normalize();sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);Object.assign(sol.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:1,far:90});sol.shadow.bias=-.0006;sol.shadow.normalBias=.03;sol.shadow.radius=2.2;esc.add(sol,sol.target);
const ren=new T3.WebGLRenderer({canvas:document.getElementById('c'),antialias:false,powerPreference:'high-performance'});
ren.outputEncoding=T3.sRGBEncoding;ren.shadowMap.enabled=true;ren.shadowMap.type=T3.PCFSoftShadowMap;

// Fondo: el hayedo real del vídeo, en espejo alrededor
const fondoM=new T3.MeshBasicMaterial({fog:false,side:T3.BackSide,depthWrite:false,transparent:true});
const fondo=new T3.Mesh(new T3.CylinderGeometry(110,110,105,40,1,true),fondoM);fondo.renderOrder=-2;fondo.frustumCulled=false;esc.add(fondo);
const cielo=new T3.Color();esc.background=cielo;
const listo=new Promise(ok=>{const im=new Image();im.onload=()=>{const c=lienzo(4096,1024,(g,w,h)=>{g.drawImage(im,0,0,w,h);g.globalCompositeOperation='destination-out';const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(0,0,0,.15)');q.addColorStop(.6,'rgba(0,0,0,.12)');q.addColorStop(.8,'rgba(0,0,0,.35)');q.addColorStop(.93,'#000');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(0,0,w,h)});
  fondoM.map=tex(c);fondoM.map.repeat.x=2;fondoM.needsUpdate=true;ok()};im.onerror=ok;im.src='hayedo.jpg'}).then(()=>Promise.all(CARGA)).then(()=>{const p=new T3.PMREMGenerator(ren);txEn.mapping=T3.EquirectangularReflectionMapping;const e=p.fromEquirectangular(txEn).texture;for(const m of PBR){m.envMap=e;m.envMapIntensity=.55;m.needsUpdate=true}});

const matS=rel({map:txHo,vertexColors:true},nHo,1.25,1,1),matT=rel({map:txHa,vertexColors:true},nHa,1.3,.85,4),matC=solea(new T3.MeshLambertMaterial({map:txCo,alphaTest:.42,side:T3.DoubleSide}),1,2),matH=solea(new T3.MeshLambertMaterial({map:txHel,alphaTest:.4,side:T3.DoubleSide}),1,2),matG=solea(new T3.MeshLambertMaterial({vertexColors:true,side:T3.DoubleSide}),1,2),matP=rel({map:txRo,color:0xaab2c0},nRo,1.8,1),matPi=rel({map:txTi,color:0xc9c4bd},nTi,1.2,1),matN=mat({color:0x17181a}),matHs=mat({color:0xffffff,side:T3.DoubleSide}),matR=rel({map:txHa,color:0x9a8068},nHa,1.4,1),matT2=rel({map:txHa,color:0xb3a895},nHa,1.6,1);
const tronco=(sem,big,cur)=>{const q=rng(sem),ys=[-.7,0,.12,.28,.5,.85,1.4,2.3,3.8,6,9,12.5,17],n=big?16:8,P=[],U=[],S=[],I=[],f1=q()*6,f2=q()*6;ys.forEach((y,i)=>{const cx=cur*Math.sin(y*.42+f1)*Math.min(1,y*.3+.0),cz=cur*Math.sin(y*.33+f2)*Math.min(1,y*.3);for(let j=0;j<=n;j++){const a=j/n*6.28318,lo=Math.pow(.5+.5*Math.cos(a*(big?5:3)+f1),1.6)*.7+Math.pow(.5+.5*Math.cos(a*3-f2),2)*.4,b=Math.exp(-Math.max(y,-.2)*(big?2.7:3.4))*(big?.55+1.9*lo:.28+.5*lo),r=(1+b)*(1-.42*Math.max(0,y)/17)*(1+.05*Math.sin(a*2+y*.9+f2)+.035*Math.sin(a*3-y*1.7));P.push(cx+r*Math.cos(a),y,cz+r*Math.sin(a));U.push(j/n*(big?2:1),y*(big?.36:.3));S.push(cl((big?1.05:.5)*Math.exp(-Math.max(0,y)*(big?.75:1.6))*(.75+.35*Math.sin(a+f1)),0,1),0)}});
 for(let i=0;i<ys.length-1;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j,b=a+n+1;I.push(a,b,a+1,a+1,b,b+1)}const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('uv',new T3.Float32BufferAttribute(U,2));g.setAttribute('sen',new T3.Float32BufferAttribute(S,2));g.setAttribute('color',new T3.Float32BufferAttribute(new Float32Array(P.length).fill(1),3));g.setIndex(I);g.computeVertexNormals();const N=g.attributes.normal;for(let i=0;i<ys.length;i++){const a=i*(n+1),b=a+n,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z);N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l)}return g};
const gTs=[tronco(3,0,1.6),tronco(7,0,.9),tronco(11,1,.45)];
// ramo curvado, normales hacia arriba para que la luz no lo delate como plano
const gQ=new T3.PlaneGeometry(1,1),gRa=(()=>{const g=new T3.PlaneGeometry(1,1,3,3),P=g.attributes.position,N=g.attributes.normal;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i);P.setZ(i,-(x*x+y*y)*.45);const l=Math.hypot(x,1,y);N.setXYZ(i,x/l,.9/l,y/l)}return g})();
const gHel=(()=>{const P=[],U=[],N=[],I=[],q=rng(4);for(let f=0;f<9;f++){const a=f/9*6.283+q()*.5,l=.75+q()*.4,ab=.55+q()*.5,c=Math.cos(a),s=Math.sin(a),b=P.length/3;for(let i=0;i<6;i++){const t=i/5,r=l*t*ab*(1+.1*t),y=l*(1.05*t-.72*t*t*(.7+ab*.5)),w=.15*l;for(const e of[-1,1]){P.push(c*r-s*e*w,y-.02*Math.abs(e),s*r+c*e*w);U.push(e*.5+.5,t);N.push(c*.35*t,1,s*.35*t)}if(i<5){const k=b+i*2;I.push(k,k+1,k+2,k+1,k+3,k+2)}}}const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('uv',new T3.Float32BufferAttribute(U,2));g.setAttribute('normal',new T3.Float32BufferAttribute(N,3));g.setIndex(I);return g})();
const gHi=(()=>{const P=[],C=[],N=[],q=rng(6);for(let i=0;i<22;i++){const a=q()*6.283,d=q()*.13,h=.12+q()*.2,le=.05+q()*.12,x=d*Math.cos(a),z=d*Math.sin(a),b=q()*6.283,w=.0045+q()*.003,dx=w*Math.cos(b),dz=w*Math.sin(b),mx=x+Math.cos(a)*le*.35,mz=z+Math.sin(a)*le*.35,tx=x+Math.cos(a)*le,tz=z+Math.sin(a)*le;P.push(x-dx,-.02,z-dz,x+dx,-.02,z+dz,mx+dx*.8,h*.6,mz+dz*.8, x-dx,-.02,z-dz,mx+dx*.8,h*.6,mz+dz*.8,mx-dx*.8,h*.6,mz-dz*.8, mx-dx*.8,h*.6,mz-dz*.8,mx+dx*.8,h*.6,mz+dz*.8,tx,h,tz);const v=.7+q()*.6,e=[.05*v,.085*v,.022*v],o=[.17*v,.25*v,.06*v],m=[.1*v,.16*v,.04*v];C.push(...e,...e,...m,...e,...m,...m,...m,...m,...o);for(let k=0;k<9;k++)N.push(0,1,0)}const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('color',new T3.Float32BufferAttribute(C,3));g.setAttribute('normal',new T3.Float32BufferAttribute(N,3));return g})();
// hoja seca suelta, doblada por el nervio
const gHs=(()=>{const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute([0,0,-.5, -.27,.10,-.08, 0,.02,0, .27,.13,-.05, -.2,.12,.22, .2,.08,.25, 0,.07,.5],3));g.setIndex([0,1,2,0,2,3,1,4,2,2,5,3,4,6,2,2,6,5]);g.computeVertexNormals();return g})();
const roca=(d,sem)=>{const g=new T3.IcosahedronGeometry(1,d),P=g.attributes.position,U=g.attributes.uv,v=V();for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);const e=sem*9,k=1+.24*ruido(v.x*1.3+e,v.y*1.3+v.z*1.6)+.1*ruido(v.x*3.5+v.z*3,v.y*3.5+e)+.035*ruido(v.x*9+v.y*8,v.z*9+e);v.multiplyScalar(k);v.y=Math.min(v.y,.62+.12*ruido(v.x*2,v.z*2+e));P.setXYZ(i,v.x,v.y,v.z);U.setXY(i,v.x*.42+v.y*.2+e*.13,v.z*.42+v.y*.33)}g.computeVertexNormals();
 // normales suaves: junta vértices repetidos
 const M={},N=g.attributes.normal;for(let i=0;i<P.count;i++){const k=[P.getX(i),P.getY(i),P.getZ(i)].map(e=>Math.round(e*2e3)).join();(M[k]??=[]).push(i)}for(const k in M){let x=0,y=0,z=0;for(const i of M[k]){x+=N.getX(i);y+=N.getY(i);z+=N.getZ(i)}const l=Math.hypot(x,y,z)||1;for(const i of M[k])N.setXYZ(i,x/l,y/l,z/l)}return g};
const gP=roca(5,1),gP2=roca(3,2),gPi=roca(0,3);

const gSo=new T3.PlaneGeometry(1,1);gSo.rotateX(-1.5708);
const suave=(f)=>new T3.CanvasTexture(lienzo(128,128,g=>{const q=g.createRadialGradient(64,64,4,64,64,64);f(q);g.fillStyle=q;g.fillRect(0,0,128,128)}));
const matSo=new T3.MeshBasicMaterial({map:suave(q=>{q.addColorStop(0,'rgba(8,7,5,.88)');q.addColorStop(.35,'rgba(8,7,5,.5)');q.addColorStop(1,'rgba(8,7,5,0)')}),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
const matRa=new T3.MeshBasicMaterial({map:new T3.CanvasTexture(lienzo(64,256,(g,w,h)=>{for(let x=0;x<w;x++){const a=Math.pow(Math.sin(x/w*3.14),2)*(.6+.4*Math.sin(x*.7));const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(0,0,0,1)');q.addColorStop(.25,`rgba(${255*a|0},${255*a|0},${255*a|0},1)`);q.addColorStop(1,'rgba(0,0,0,1)');g.fillStyle=q;g.fillRect(x,0,1,h)}})),transparent:true,blending:T3.AdditiveBlending,depthWrite:false,side:T3.DoubleSide,fog:false});
// Suelo por trozos
const LAT=[-28,-20,-14,-10,-7.5,-5.5,-4.2,-3.2,-2.5,-2,-1.6,-1.2,-.8,-.4,0,.4,.8,1.2,1.6,2,2.5,3.2,4.2,5.5,7.5,10,14,20,28];
const TR=60,trozos=[],O=V(),M4=new T3.Matrix4(),QQ=new T3.Quaternion(),EU=new T3.Euler();
const cS=[1.28,1.14,1.02],cT=[1.24,1.12,1.0];
function trozo(n){const g=new T3.Group(),s0=n*TR-20,P=[],C=[],U=[],NO=[],I=[],SE=[],w=LAT.length;
 for(let i=0;i<=TR;i++){const s=s0+i,k=en(K,Math.max(s,0)),S=SEC[secDe(cl(s,0,L-1))],vc=[0,1,2].map(e=>Math.pow(vid(VID.su[e],s),2)),vv=vid('ver',s);
  for(let j=0;j<w;j++){let x=LAT[j];if(k*x>.85)x=.85/k;const sc=Math.max(s,0);pos(sc,x,O);if(s<0){const t=TH[0];O.x+=s*Math.sin(t);O.z-=s*Math.cos(t)}
   const y=Y(sc,x)-(s<0?s*.15:0);P.push(O.x,y,O.z);U.push(O.x/2.1,O.z/2.1);
   const dx=(alt(sc,x+.2)-alt(sc,x-.2))/.4,ds=(alt(sc+.5,x)-alt(Math.max(0,sc-.5),x)),t=en(TH,sc),nx=-dx*Math.cos(t)-ds*Math.sin(t),nz=-dx*Math.sin(t)+ds*Math.cos(t),ln=Math.hypot(nx,1,nz);NO.push(nx/ln,1/ln,nz/ln);
   const tr=sm(1.45,.35,Math.abs(x+.18*ruido(s*.12,3))+.5*ruido(s*.35,x*.5))*(S.obs.includes('p')&&S.arb<.3?1:.88),v=1+.16*ruido(s*.21,x*.31+9),mu=sm(.1,.7,ruido(s*.11+40,x*.17)+(S.mus||-.12)+vv*.8)*(1-tr*(1-Math.min(.35,vv*.8)));
   let c=[0,1,2].map(e=>vc[e]*v*1.12);const pi=s>=PISTA[0]&&s<=PISTA[1];if(pi)c=[1.5,1.62,1.75];else if(tr>.3&&S.arb<.3)c=c.map((e,z)=>e*(1+[.45,.45,.5][z]*tr));SE.push(pi||lomo(sc)>.05?Math.max(tr,sm(1.9,1,Math.abs(x))):tr,pi?0:cl(mu,0,1));C.push(...c)}}
 for(let i=0;i<TR;i++)for(let j=0;j<w-1;j++){const a=i*w+j,c=a+w;I.push(a,a+1,c,a+1,c+1,c)}
 const G=new T3.BufferGeometry();G.setAttribute('position',new T3.Float32BufferAttribute(P,3));G.setAttribute('normal',new T3.Float32BufferAttribute(NO,3));G.setAttribute('color',new T3.Float32BufferAttribute(C,3));G.setAttribute('uv',new T3.Float32BufferAttribute(U,2));G.setAttribute('sen',new T3.Float32BufferAttribute(SE,2));G.setIndex(I);
 {const m=new T3.Mesh(G,matS);m.receiveShadow=true;g.add(m)}
 const r=rng(n+300),A=ARB.filter(a=>a.s>=s0&&a.s<s0+TR),mk=(geo,m,l,som)=>{if(!l.length)return;const im=new T3.InstancedMesh(geo,m,l.length);l.forEach((e,i)=>{im.setMatrixAt(i,e.m);if(e.c)im.setColorAt(i,e.c)});im.frustumCulled=false;im.castShadow=!!som;im.receiveShadow=m!=matSo&&m!=matRa;g.add(im)};
 const ma=(s,x,dy,rx,ry,rz,a,b,c)=>{const q=Math.max(0,s);pos(q,x,O);if(s<0)O.z-=s;O.y=Y(q,x)+dy-(s<0?s*.15:0);return new T3.Matrix4().compose(O,new T3.Quaternion().setFromEuler(new T3.Euler(rx,ry,rz,'YXZ')),V(a,b,c))};
 const tt=[[],[],[]],cc=[],hh=[],gg=[],hs2=[],pi=[],pp=[],p2=[],cerca=x=>Math.abs(x)<1.5;
 for(const a of A){const som=1-.3*sm(SEC[2].a,SEC[2].a+12,a.s)*sm(SEC[2].b,SEC[2].b-12,a.s),c=new T3.Color(a.c*som,a.c*som,a.c*.96*som),q=a.k??1;tt[q].push({m:ma(a.s,a.x,0,a.i,a.g,a.i*.6,a.r,a.h/17,a.r),c});
  if(!a.v&&a.d>.86)tt[0].push({m:ma(a.s,a.x+.12,.1,.17,a.g+2,.1,a.r*.75,a.h/18,a.r*.75),c});
  const n=a.r>.15?9:4+(r()*2|0);for(let i=0;i<n;i++){const e=2.4+r()*2.3,v=.6+r()*.6;cc.push({m:ma(a.s+(r()-.5)*4.5,a.x+(r()-.5)*4.5,a.h*(.44+r()*.52),-.8+(r()-.5)*1.9,r()*6.3,(r()-.5)*1.1,e,e,e),c:new T3.Color(v*som,v*som,v*som*.9)})}
  if(Math.abs(a.x)>3.4&&r()<.10){const e=1.300+r()*1.2;for(let i=0;i<3;i++)cc.push({m:ma(a.s+r()-.5,a.x+r()-.5,1.5+r()*2,-1.1+r()*.8,r()*6,.3,e,e*.8,e),c:new T3.Color(.9,.95,.8)})}}
 for(let s=s0;s<s0+TR;s+=.4){const q=cl(s,0,L-1),d=mezcla(q,'hel'),mv=vid('ver',q),S=SEC[secDe(q)],ab=S.arb<.3;if(s>PISTA[0]-1&&s<PISTA[1]+1)continue;
  for(let i=0;i<2;i++)if(r()<d*.5){const x=(r()<.5?-1:1)*(1.75+r()*r()*13);if(en(K,Math.max(0,s))*x>.8)continue;const e=.55+r()*.75,v=.6+r()*.5,am=ab&&r()<.22;hh.push({m:ma(s,x,-.03,0,r()*6.3,0,e,e,e),c:am?new T3.Color(v*1.9,v*1.35,v*.5):new T3.Color(v,v,v)})}
  const ng=ab?7:mv*9+(S.mus>.2?1.5:0);for(let i=0;i<ng;i++)if(r()<.75){const x=(r()<.5?-1:1)*(1.05+r()*r()*7),e=.6+r()*(ab?1.5:.7);if(en(K,Math.max(0,s))*x>.8)continue;gg.push({m:ma(s+r()*.4,x,0,(r()-.5)*.3,r()*6.3,(r()-.5)*.3,e,e,e),c:ab?new T3.Color(1.3+r()*.7,1.15+r()*.3,.8):new T3.Color(1,1,1)})}
  if(!ab)for(let i=0;i<17;i++){const b=r(),x=(r()<.5?-1:1)*(b<.25?r()*1.1:.7+r()*r()*6);if(en(K,Math.max(0,s))*x>.8)continue;const e=.045+r()*.05,v=.55+r()*.8,k=r();hs2.push({m:ma(s+r()*.4,x,.008+r()*.012,(r()-.5)*.9,r()*6.3,(r()-.5)*.9,e,e,e*1.15),c:k<.6?new T3.Color(.34*v,.21*v,.13*v):k<.9?new T3.Color(.5*v,.35*v,.23*v):new T3.Color(.46*v,.30*v,.09*v)})}
  for(let i=0;i<3;i++){const x=(r()-.5)*(r()<.6?2.4:9),e=.012+r()*r()*.05;pi.push({m:ma(s+r()*.4,x,0,r()*3,r()*6,0,e*1.3,e*.8,e)})}
  if(r()<.5&&!ab){const x=(r()-.5)*9,l=.25+r()*.8,k=.006+r()*.012;hs2.t??=[];hs2.t.push({m:ma(s,x,.014,0,r()*6.3,1.57+(r()-.5)*.12,k,l,k)})}}
 for(let i=0;i<6;i++){const e=.1+r()*r()*.4;p2.push({m:ma(s0+r()*TR,(r()<.5?-1:1)*(2.200+e+r()*9),-e*.2,0,r()*6,0,e*1.2,e*.8,e)})}
 for(const o of ADO)if(o.s>=s0&&o.s<s0+TR){if(o.t=='M')(o.r>.3?pp:p2).push({m:ma(o.s,o.x,o.r*.12,(r()-.5)*.4,r()*6,(r()-.5)*.4,o.r*1.15,o.r*.85,o.r)});
  if(o.t=='D'){const m=new T3.Mesh(gLo,matT2);m.castShadow=m.receiveShadow=true;m.applyMatrix4(ma(o.s,o.x,o.r*.6,.05,-en(TH,o.s)+.25*Math.sign(o.x),0,o.r,o.r,2.6));g.add(m)}}
 for(const o of OBS)if((o.t=='p'||o.t=='P')&&o.s>=s0&&o.s<s0+TR)(o.r>.3?pp:p2).push({m:ma(o.s,o.x,o.r*.12,0,o.s,0,o.r*1.15,o.r*1.05,o.r*1.08),c:new T3.Color(1.1,1.1,1.15)});
 const so=[],P2=new T3.Quaternion();const som=(s,x,r,l)=>{const q=Math.max(0,s);pos(q,x,O);O.y=Y(q,x)+.035;const e=(alt(q,x+.5)-alt(q,x-.5)),t=en(TH,q),pe=(en(PY,q+1)-en(PY,q));const m=new T3.Matrix4().compose(O,new T3.Quaternion().setFromEuler(new T3.Euler(Math.atan(pe),-t,Math.atan(e),'YXZ')),V(r,1,l||r));so.push({m})};
 for(const a of A)if(Math.abs(a.x)<14&&a.s>=0)som(a.s,a.x,a.r*9);for(const o of OBS)if(o.s>=s0&&o.s<s0+TR)o.t=='s'?som(o.s,0,6.4,1.5):o.t!='r'&&o.t!='t'&&som(o.s,o.x,o.r*3.4);mk(gSo,matSo,so);
 const ray=[];for(let i=0;i<7;i++){const s=s0+r()*TR,q=secDe(cl(s,0,L-1));if(q==1||q==3||q==5)continue;const x=(r()<.5?-1:1)*(1.5+r()*9),e=1+r()*2.2,v=(q==2?.6:.42)*(.5+r()*.6);ray.push({m:ma(s,x,5.5,0,-en(TH,Math.max(0,s))+(r()-.5)*.5,-.42,e,15,1),c:new T3.Color(v,v*.93,v*.68)})}
 mk(gQ,matRa,ray);tt.forEach((l,i)=>mk(gTs[i],matT,l,1));mk(gRa,matC,cc);mk(gHel,matH,hh);mk(gHi,matG,gg);mk(gHs,matHs,hs2);mk(gPi,matPi,pi);mk(gRm,matR,hs2.t||[]);mk(gP,matP,pp,1);mk(gP2,matP,p2,1);
 for(const o of OBS)if(o.s>=s0&&o.s<s0+TR){
  if(o.t=='s'){const m=new T3.Mesh(gLo,matT2);m.castShadow=m.receiveShadow=true;m.applyMatrix4(ma(o.s,0,.12,0,-en(TH,o.s)+1.57+.12,0,.21,.21,5.4));g.add(m)}
  if(o.t=='r')for(let i=0;i<6;i++){const m=new T3.Mesh(gRz,matR);m.castShadow=m.receiveShadow=true;m.scale.set(1,1,1);m.applyMatrix4(ma(o.s+i*.5-1.2,(r()-.5)*.8,-.012,0,-en(TH,o.s)+(r()-.5)*.8,0,1,.7+r()*.8,.7+r()*.8));g.add(m)}}
 esc.add(g);return g}
const tubo=(p,rad,n=20,k=8)=>new T3.TubeGeometry(new T3.CatmullRomCurve3(p),n,rad,k);
const gRz=tubo([V(-1.7,-.05,.1),V(-1.1,.03,-.1),V(-.4,.045,.08),V(.3,.05,-.06),V(1,.03,.12),V(1.7,-.05,-.05)],.035,24,8);
const gRm=(()=>{const g=new T3.CylinderGeometry(.6,1,1,5,4),P=g.attributes.position;for(let i=0;i<P.count;i++){const y=P.getY(i);P.setX(i,P.getX(i)+Math.sin(y*5)*2.2);P.setZ(i,P.getZ(i)+Math.sin(y*3+1)*1.6)}g.computeVertexNormals();return g})();
const gLo=(()=>{const g=new T3.CylinderGeometry(.92,1.06,1,18,8),P=g.attributes.position,U=g.attributes.uv;for(let i=0;i<P.count;i++){const a=Math.atan2(P.getZ(i),P.getX(i)),y=P.getY(i),k=1+.07*Math.sin(a*3+y*7)+.05*Math.sin(a*5-y*13);P.setX(i,P.getX(i)*k);P.setZ(i,P.getZ(i)*k);U.setXY(i,U.getX(i)*1.4,U.getY(i)*2.2)}g.rotateX(1.5708);g.computeVertexNormals();return g})();
function verTrozos(s){const a=Math.floor((s+8)/TR),b=Math.floor((s+20+125)/TR);for(const k in trozos)if(k<a||k>b){const g=trozos[k];esc.remove(g);g.traverse(m=>{if(m.isInstancedMesh)m.dispose();else if(m.geometry)m.geometry.dispose()});delete trozos[k]}
 let hecho=0;for(let i=Math.max(0,a);i<=b;i++)if(!trozos[i]&&(!hecho||i<=a+1)){trozos[i]=trozo(i);hecho=1}}

/* Marca Kintoa: símbolo, paneles de curva, arcos */
const forma=(pts)=>{const s=new T3.Shape();pts.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));return s};
const SIMB=[[[0,.42],[.57,.84],[1,.48],[1,.2],[.57,.55],[0,.13]],[[.37,.25],[.64,.46],[.84,.29],[.84,.16],[.64,.32],[.37,.12]]];
const gK=new T3.ExtrudeGeometry(SIMB.map(forma),{depth:.1,bevelEnabled:false});gK.translate(-.5,-.42,-.05);gK.scale(.42,.42,.42);
const pinta=(g,x,y,k)=>{for(const p of SIMB){g.beginPath();p.forEach(([a,b],i)=>g[i?'lineTo':'moveTo'](x+a*k,y-b*k));g.fill()}};
const imL=new Image();
const cartel=(tx,w=1024,h=160)=>{const t=tex(lienzo(w,h,()=>{}),0),d=()=>{const g=t.image.getContext('2d');g.fillStyle='#0b0b0b';g.fillRect(0,0,w,h);g.fillStyle='#fff';if(imL.width)g.drawImage(imL,40,h/2-imL.height*.19,imL.width*.38,imL.height*.38);g.font='300 92px Roboto,Arial';g.textAlign='right';g.textBaseline='middle';g.fillText(tx,w-44,h/2+6);t.needsUpdate=true};d();imL.addEventListener('load',d);document.fonts?.ready.then(d);return t};
function arco(s,tx){const g=new T3.Group(),b=new T3.MeshLambertMaterial({color:0x0d0d0e}),f=new T3.MeshBasicMaterial({map:cartel(tx)});
 for(const x of[-2.900,2.9]){const m=new T3.Mesh(new T3.CylinderGeometry(.34,.4,3.9,14),b);m.position.set(x,1.6,0);g.add(m)}
 const t=new T3.Mesh(new T3.BoxGeometry(6.5,1.02,.6),[b,b,b,b,f,b]);t.position.y=3.7;g.add(t);pos(s,0,O);g.position.set(O.x,en(PY,s),O.z);g.rotation.y=-en(TH,s);esc.add(g)}
imL.src='logo.png';arco(5,'SALIDA');arco(L,'META');
{const c=lienzo(256,128,(g,w,h)=>{g.fillStyle='#0b0b0b';g.fillRect(0,0,w,h);g.fillStyle='#fff';for(let i=0;i<3;i++){g.save();g.translate(36+i*74,64);g.beginPath();g.moveTo(-10,-40);g.lineTo(26,0);g.lineTo(-10,40);g.lineTo(-10,14);g.lineTo(4,0);g.lineTo(-10,-14);g.fill();g.restore()}});
 const mk=e=>{const t=tex(c);t.repeat.x=e;return new T3.MeshBasicMaterial({map:t,side:T3.DoubleSide})},D=mk(1),I=mk(-1);let u=-40;
 for(let s=30;s<L-20;s++){const k=K[s];if(Math.abs(k)>.026&&Math.abs(k)>=Math.abs(K[s+1])&&Math.abs(k)>=Math.abs(K[s-1])&&s-u>30){u=s;const x=-Math.sign(k)*3.3,m=new T3.Mesh(new T3.PlaneGeometry(1.25,.62),k>0?D:I);pos(s+3,x,O);m.position.set(O.x,Y(s+3,x)+.95,O.z);m.rotation.y=-en(TH,s-7);esc.add(m)}}
 // banderas de parcial
 const b=tex(lienzo(128,384,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#000';pinta(g,14,140,100);g.save();g.translate(64,250);g.rotate(-1.57);g.font='500 58px Roboto,Arial';g.textAlign='center';g.fillText('kintoa',-20,20);g.restore()}),0),mb=new T3.MeshBasicMaterial({map:b,side:T3.DoubleSide});
 for(const S of SEC.slice(1))for(const x of[-2.35,2.35]){const m=new T3.Mesh(new T3.PlaneGeometry(.62,1.9),mb),p=new T3.Mesh(new T3.CylinderGeometry(.02,.02,2.4,5),matN);pos(S.a,x,O);const y=Y(S.a,x);m.position.set(O.x,y+1.35,O.z);p.position.set(O.x,y+1.1,O.z);m.rotation.y=-TH[S.a];esc.add(m,p)}}
// Recogibles
const mK=new T3.MeshBasicMaterial({color:0xffffff}),mBi=new T3.MeshLambertMaterial({color:0x27a7ee,emissive:0x0d5d92}),mTp=new T3.MeshLambertMaterial({color:0xffffff,emissive:0x777777});
const gBi=new T3.CylinderGeometry(.13,.13,.4,12),gTp=new T3.CylinderGeometry(.06,.1,.13,10);
for(const c of COS){if(c.t=='k')c.m=new T3.Mesh(gK,mK);else{c.m=new T3.Group();const t=new T3.Mesh(gTp,mTp);t.position.y=.26;c.m.add(new T3.Mesh(gBi,mBi),t);c.m.scale.set(.62,.62,.62)}
 pos(c.s,c.x,O);c.m.position.set(O.x,Y(c.s,c.x)+.75,O.z);c.y=c.m.position.y;c.g=-en(TH,c.s);c.m.rotation.y=c.g;esc.add(c.m)}
// Otros riders
const cap=(a,b,r,m)=>{const d=V().subVectors(b,a),g=new T3.Mesh(new T3.CapsuleGeometry(r,d.length(),3,8),m);g.position.copy(a).addScaledVector(d,.5);g.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return g};
const espalda=(col,num)=>tex(lienzo(512,512,(g,w,h)=>{g.fillStyle='#'+col.toString(16).padStart(6,'0');g.fillRect(0,0,w,h);const c=col>0xb00000||col==0x8f9492;g.fillStyle='#0e0f11';g.fillRect(0,h*.72,w,h);g.beginPath();g.moveTo(0,h*.12);g.lineTo(w*.2,0);g.lineTo(0,0);g.fill();g.beginPath();g.moveTo(w,h*.12);g.lineTo(w*.8,0);g.lineTo(w,0);g.fill();g.fillStyle=c?'#101113':'#fff';pinta(g,w/2-58,h*.44,116);g.font='500 46px Roboto,Arial';g.textAlign='center';g.fillText('kintoa',w/2,h*.56);g.fillStyle='#fff';g.font='500 74px Roboto,Arial';g.fillText(num,w/2,h*.88);
 for(let i=0;i<900;i++){g.globalAlpha=.3;g.fillStyle='#3d2e22';g.beginPath();g.arc(w*(.5+(tr()-.5)*.7),h-tr()*tr()*h,.6+tr()*tr()*6,0,7);g.fill()}}),0);
function rider(col,num,sombra){const g=new T3.Group(),e=espalda(col,num),n=pbr({color:0x141517,roughness:.45},.8),cu=pbr({color:0x23292f,roughness:.28,metalness:.55},.8),ne=rel({map:txTi,color:0x2a2a2c},nTi,1.2,.8),me=pbr({color:0x9aa0a4,roughness:.25,metalness:.9},.8),R=[];
 const cuerpo=new T3.Group();g.add(cuerpo);const P=(k,m)=>cuerpo.add(new T3.Mesh(GEO[k],m));
 P('jersey',pbr({map:e,roughness:.85,side:T3.DoubleSide},.95,5,7));P('pantalon',pbr({color:0x1d1f22,roughness:.9,side:T3.DoubleSide},.95,5,7));P('piel',pbr({color:0xa9704e,roughness:.55},.95,5,3));P('negro',pbr({color:0x131416,roughness:.7},.9,5,6));P('casco',pbr({color:col,roughness:.3,side:T3.DoubleSide},.95));
 for(const z of[.62,-.6]){const w=new T3.Group();w.add(new T3.Mesh(gRu,ne),new T3.Mesh(gTa,ne),new T3.Mesh(new T3.TorusGeometry(.285,.015,8,40),n),new T3.Mesh(new T3.TorusGeometry(.085,.005,5,24),me));for(let i=0;i<20;i++){const A=i/20*6.283;w.add(cap(V(.026*Math.cos(A+.6),.026*Math.sin(A+.6),(i%2-.5)*.05),V(.285*Math.cos(A),.285*Math.sin(A),0),.0014,me))}const q=new T3.Group();q.add(w);q.rotation.y=1.5708;q.position.set(0,.36,z);g.add(q);R.push(w)}
 for(const l of[-1,1])g.add(cap(V(l*.058,.36,.62),V(l*.045,.42,.18),.011,cu),cap(V(l*.058,.37,.62),V(l*.03,.74,.2),.0095,cu),cap(V(l*.062,.36,-.6),V(l*.055,.72,-.5),.018,n),cap(V(l*.075,.4,.12+l*.15),V(l*.075,.4,.12),.012,n),cap(V(l*.08,.4,.12+l*.15),V(l*.17,.4,.12+l*.15),.012,n));
 g.add(cap(V(0,.4,.14),V(0,.8,-.4),.033,cu),cap(V(0,.42,.14),V(0,.74,.24),.019,cu),cap(V(0,.72,.2),V(0,.86,-.38),.022,cu),cap(V(0,.74,.24),V(0,.79,.27),.013,n),cap(V(0,.795,.16),V(0,.80,.34),.03,n),cap(V(0,.8,-.42),V(0,.98,-.47),.022,n),cap(V(-.39,1.03,-.47),V(.39,1.03,-.47),.0125,n));
 {const c=new T3.Mesh(new T3.CylinderGeometry(.078,.045,.04,22),me);c.rotation.z=1.5708;c.position.set(.04,.36,.62);g.add(c);const d=new T3.Mesh(new T3.CylinderGeometry(.07,.07,.008,26),n);d.rotation.z=1.5708;d.position.set(.055,.4,.12);g.add(d)}
 g.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=!sombra;if(sombra)m.material=invis}});
 if(!sombra){const s=new T3.Mesh(gSo,matSo);s.scale.set(1,1,2.1);s.position.y=.05;g.add(s)}
 fusiona(g);fusiona(cuerpo);R.forEach(fusiona);Object.assign(g.userData,{R,cuerpo});esc.add(g);return g}
// junta mallas del mismo material para dibujar menos veces
function fusiona(g){const M=new Map();for(const m of[...g.children])if(m.isMesh&&!Object.values(GEO).includes(m.geometry)&&m.material!=matSo&&m.geometry.index)(M.get(m.material)||M.set(m.material,[]).get(m.material)).push(m);for(const[k,l]of M){if(l.length<2)continue;const P=[],N=[],U=[],I=[],v=V();for(const m of l){m.updateMatrix();const G=m.geometry,p=G.attributes.position,n=G.attributes.normal,u=G.attributes.uv,b=P.length/3,nm=new T3.Matrix3().getNormalMatrix(m.matrix);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrix);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);U.push(u?u.getX(i):0,u?u.getY(i):0)}for(const i of G.index.array)I.push(b+i);g.remove(m)}const G=new T3.BufferGeometry();G.setAttribute('position',new T3.Float32BufferAttribute(P,3));G.setAttribute('normal',new T3.Float32BufferAttribute(N,3));G.setAttribute('uv',new T3.Float32BufferAttribute(U,2));G.setIndex(I);const o=new T3.Mesh(G,k);o.castShadow=l[0].castShadow;o.receiveShadow=l[0].receiveShadow;g.add(o)}}
const invis=new T3.MeshBasicMaterial({colorWrite:false,depthWrite:false});
// cubierta con tacos
const gRu=new T3.TorusGeometry(.325,.034,12,56),gTa=(()=>{const P=[],N=[],I=[],b=new T3.BoxGeometry(1,1,1),bp=b.attributes.position,bn=b.attributes.normal,bi=b.index.array,v=V(),q=new T3.Quaternion(),m=new T3.Matrix4();for(let i=0;i<66;i++)for(const[z,t,l]of i%2?[[-.019,.42,.017],[.019,.42,.017]]:[[-.031,.95,.014],[0,0,.02],[.031,.95,.014]]){const A=(i+(z?0:.5))/66*6.2832;const o=P.length/3,r=.325+.036*Math.cos(t);m.compose(V(r*Math.cos(A),r*Math.sin(A),z),q.setFromEuler(new T3.Euler(0,0,A)),V(.011,.0135,l));for(let k=0;k<bp.count;k++){v.fromBufferAttribute(bp,k).applyMatrix4(m);P.push(v.x,v.y,v.z);v.fromBufferAttribute(bn,k).applyQuaternion(q);N.push(v.x,v.y,v.z)}for(const k of bi)I.push(o+k)}const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('normal',new T3.Float32BufferAttribute(N,3));g.setAttribute('uv',new T3.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);return g})();
const YO=rider(0x222222,1,1);
const RID=[[0x8f9492,45,10.4],[0x1f86c4,135,10.3],[0xc9a91a,232,10.4],[0xa83a2a,318,10.3]].map(([c,s0,v],i)=>({m:rider(c,[27,112,64,8][i]),s0,v,s:s0,x:0}));

/* La bici del vídeo: manillar negro con marca amarilla, guantes y tapones azules */
const bici=new T3.Group(),man=new T3.Group();cam.add(bici);bici.add(man);
const pantalla=lienzo(192,256,()=>{}),txPan=tex(pantalla,0);let rueda;
{const M=(k,m)=>new T3.Mesh(GEO[k],m),neg=pbr({color:0x0d0e10,roughness:.42,metalness:.25},.8,3),mat3=pbr({color:0x15171a,roughness:.33,metalness:.75},.8,3),aco=pbr({color:0xb9bfc4,roughness:.22,metalness:1},.8,3),azu=pbr({color:0x0a6fc4,roughness:.24,metalness:.85},.9,3),gom=pbr({color:0x121315,roughness:.92},.7,3,26),gua=pbr({color:0x08090a,roughness:.8},.9,3,16),pi=pbr({color:0xb27a58,roughness:.52},.95,3,5),ama=pbr({color:0xd8b90f,roughness:.5},.8,3),cua=pbr({color:0x0b1c22,roughness:.26,metalness:.45},.9,3),cab=pbr({color:0x0a0a0b,roughness:.5},.7,3);
 const cu=new T3.CatmullRomCurve3([V(-.4,.036,.052),V(-.3,.034,.036),V(-.2,.030,.018),V(-.13,.010,.003),V(-.07,0,0),V(0,0,0),V(.07,0,0),V(.13,.010,.003),V(.2,.030,.018),V(.3,.034,.036),V(.4,.036,.052)]);
 const gb=new T3.TubeGeometry(cu,90,1,20),bp=gb.attributes.position,bn=gb.attributes.normal;for(let i=0;i<bp.count;i++){const x=Math.abs(bp.getX(i)-bn.getX(i)),r=lerp(.0159,.0112,sm(.04,.16,x));bp.setXYZ(i,bp.getX(i)-bn.getX(i)*(1-r),bp.getY(i)-bn.getY(i)*(1-r),bp.getZ(i)-bn.getZ(i)*(1-r))}man.add(new T3.Mesh(gb,neg));
 const en1=(x,r,l,m,k=22)=>{const t=(x+.4)/.8;const p=cu.getPoint(0),q=V();let u=.5+x/.8*.5;for(let i=0;i<6;i++){cu.getPoint(cl(u,0,1),q);u+=(x-q.x)*1.1}const ta=cu.getTangent(cl(u,0,1)),c=new T3.Mesh(new T3.CylinderGeometry(r,r,l,k),m);c.position.copy(q);c.quaternion.setFromUnitVectors(V(0,1,0),ta);man.add(c);return c};
 en1(.187,.01165,.034,ama);
 const per=(p,d,r,m=aco)=>{const c=new T3.Mesh(new T3.CylinderGeometry(r,r,.004,14),m);c.position.copy(p);c.quaternion.setFromUnitVectors(V(0,1,0),d.clone().normalize());man.add(c);const h=new T3.Mesh(new T3.CylinderGeometry(r*.52,r*.52,.0046,6),cab);h.position.copy(p);h.quaternion.copy(c.quaternion);man.add(h)};
 // potencia con su tapa y tornillos
 man.add(M('potencia',mat3));for(const l of[-1,1])for(const y of[-1,1])per(V(l*.0185,y*.0125,-.0185),V(0,y*.5,-1),.0036);for(const y of[0,1])per(V(.0172,-.006-y*.010,.046+y*.004),V(1,0,.2),.0034);
 {const t=new T3.Mesh(new T3.CylinderGeometry(.0172,.0185,.007,28),mat3);t.position.set(0,.0225,.0485);t.rotation.x=.22;man.add(t);per(V(0,.0265,.0493),V(0,1,.22),.0052)}
 // corona, barras y tapones azules
 man.add(M('corona',mat3));const A=V(0,-.94,-.34);for(const l of[-1,1]){const t=V(l*.066,-.052,.060),q=new T3.Quaternion().setFromUnitVectors(V(0,1,0),A.clone().negate().normalize()),pon=(g,m,d)=>{const c=new T3.Mesh(g,m);c.position.copy(t).addScaledVector(A,d);c.quaternion.copy(q);man.add(c);return c};
  pon(new T3.CylinderGeometry(.0178,.0178,.20,24),neg,.13);pon(new T3.CylinderGeometry(.0215,.0225,.30,24),mat3,.36);pon(new T3.CylinderGeometry(.0228,.0228,.012,24),cab,.225);
  pon(new T3.CylinderGeometry(.0176,.0196,.011,30),azu,-.0225);pon(new T3.CylinderGeometry(.0208,.0208,.006,30),azu,-.0155);pon(new T3.CylinderGeometry(.0105,.0125,.009,6),azu,-.0305);pon(new T3.CylinderGeometry(.0062,.0062,.004,16),aco,-.0355);for(let i=0;i<20;i++){const a=i/20*6.283,c=pon(new T3.BoxGeometry(.0018,.0062,.0018),azu,-.0155);c.translateX(.0208*Math.cos(a));c.translateZ(.0208*Math.sin(a))}}
 for(const l of[-1,1]){// puño, anillas, maneta, bomba y latiguillo
  {const g=en1(l*.327,.0158,.122,gom,26);for(let i=0;i<11;i++)en1(l*(.279+i*.0095),.0166,.0038,gom,26)}en1(l*.262,.0182,.010,mat3,26);en1(l*.393,.0180,.009,mat3,26);
  en1(l*.232,.0165,.013,mat3,22);per(V(l*.232,.046,.012),V(0,.8,-.6),.0034);
  man.add(cap(V(l*.232,.028,.004),V(l*.215,.020,-.022),.0072,mat3),cap(V(l*.232,.020,-.026),V(l*.158,.022,-.029),.0098,mat3),cap(V(l*.205,.0285,-.028),V(l*.172,.029,-.0295),.0074,mat3));per(V(l*.196,.0365,-.029),V(0,1,0),.0024);per(V(l*.180,.0365,-.0295),V(0,1,0),.0024);
  const le=new T3.Mesh(tubo([V(l*.225,.018,-.032),V(l*.255,.016,-.050),V(l*.295,.014,-.055),V(l*.335,.011,-.053),V(l*.352,.009,-.058)],.0052,26,10),mat3);le.scale.y=1;man.add(le);
  man.add(new T3.Mesh(tubo(l>0?[V(.158,.022,-.029),V(.11,.030,-.044),V(.05,.034,-.050),V(-.015,.012,-.044),V(-.03,-.05,-.01),V(-.034,-.13,.0)]:[V(-.158,.022,-.029),V(-.11,.034,-.046),V(-.05,.040,-.055),V(.012,.018,-.050),V(.03,-.05,-.014),V(.035,-.13,.0)],.0026,40,8),cab));
  const h=new T3.Group();h.position.set(l*.327,.0345,.040);h.rotation.set(-.08,l*-.16,l*.02);const a=M('mano',gua),b=M('brazo',pi);a.scale.x=b.scale.x=l;h.add(a,b);man.add(h)}
 // mando del motor a la izquierda y tija a la derecha
 {const c=new T3.Mesh(new T3.BoxGeometry(.03,.012,.022),cab);c.position.set(-.205,.044,.018);c.rotation.x=.3;man.add(c)}man.add(new T3.Mesh(tubo([V(-.198,.034,.014),V(-.14,.03,.0),V(-.06,.006,-.03),V(-.02,-.05,.0)],.0018,24,6),cab));
 // rueda delantera
 rueda=new T3.Group();const go=pbr({map:txTi,color:0x2c2b2a,roughness:1},.8,3);rueda.add(new T3.Mesh(gRu,go),new T3.Mesh(gTa,go));const rr=new T3.Group();rr.add(rueda);rr.rotation.y=1.5708;rr.position.set(0,-.60,-.16);man.add(rr);
 // cuadro con pantalla y pegatina
 bici.add(M('cuadro',cua));const q=new T3.Mesh(new T3.PlaneGeometry(.029,.044),(()=>{const m=new T3.MeshBasicMaterial({map:txPan,fog:false});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <output_fragment>','#include <output_fragment>\ngl_FragColor.a=0.;')};return m})());q.position.set(0,-.0736,.165);q.rotation.x=-1.5708;bici.add(q);fusiona(man)}
function pintaPan(v){const g=pantalla.getContext('2d');g.fillStyle='#030404';g.fillRect(0,0,192,256);g.fillStyle='#e8f0f2';g.textAlign='center';g.font='500 104px Roboto,Arial';g.fillText(v,96,130);g.font='30px Roboto,Arial';g.fillText('km/h',96,178);g.fillStyle='#27a7ee';g.fillRect(28,208,96,10);g.fillStyle='#333';g.fillRect(124,208,40,10);txPan.needsUpdate=true}
// Hojas cayendo
const hojas=(()=>{const n=110,g=new T3.BufferGeometry(),p=new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=tr()*24-12;g.setAttribute('position',new T3.BufferAttribute(p,3));const m=new T3.Points(g,new T3.PointsMaterial({color:0xc9c06a,size:.07,transparent:true,opacity:.85}));m.frustumCulled=false;esc.add(m);return m})();

// Tierra, polvo y hojas que levantan las ruedas
const PN=260,PA=Array.from({length:PN},()=>({v:0})),pG=new T3.BufferGeometry(),pP=new Float32Array(PN*3),pC=new Float32Array(PN*4),pS=new Float32Array(PN);let pI=0;
pG.setAttribute('position',new T3.BufferAttribute(pP,3));pG.setAttribute('col',new T3.BufferAttribute(pC,4));pG.setAttribute('tam',new T3.BufferAttribute(pS,1));
const pM=new T3.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{m:{value:suave(q=>{q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.5,'rgba(255,255,255,.55)');q.addColorStop(1,'rgba(255,255,255,0)')})},h:{value:800}},vertexShader:'attribute vec4 col;attribute float tam;varying vec4 c;uniform float h;void main(){c=col;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(tam*h/max(.3,-p.z),h*.5);}',fragmentShader:'varying vec4 c;uniform sampler2D m;void main(){float a=texture2D(m,gl_PointCoord).a;if(c.a>.9)a=smoothstep(.35,.5,a);gl_FragColor=vec4(c.rgb,a*c.a);}'});
const pO=new T3.Points(pG,pM);pO.frustumCulled=false;pO.renderOrder=5;esc.add(pO);
const lanza=(x,y,z,vx,vy,vz,t,d,polvo)=>{const p=PA[pI=(pI+1)%PN],q=uni.luz.value,k=polvo?.42*q:(.05+Math.random()*.09)*q;Object.assign(p,{x,y,z,vx,vy,vz,v:d,d,t,polvo,c:polvo?[k,k*.84,k*.68]:[k*1.15,k*.85,k*.6]})};
function mueveP(dt){for(let i=0;i<PN;i++){const p=PA[i];if(p.v>0){p.v-=dt;p.vy-=(p.polvo?-.25:9.8)*dt;if(p.polvo){p.vx*=1-dt*2;p.vz*=1-dt*2;p.vy*=1-dt*2}p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const e=1-p.v/p.d;pP.set([p.x,p.y,p.z],i*3);pC.set([...p.c,p.polvo?.34*(1-e)*Math.min(1,e*8):1],i*4);pS[i]=p.polvo?p.t*(1+e*3):p.t}else pS[i]=0}
 for(const k of['position','col','tam'])pG.attributes[k].needsUpdate=true}

// Postproceso: resplandor, desenfoque de velocidad, revelado de película
const Post=(()=>{const hf=ren.capabilities.isWebGL2&&(ren.extensions.has('EXT_color_buffer_float')||ren.extensions.has('EXT_color_buffer_half_float')),ty=hf?T3.HalfFloatType:T3.UnsignedByteType,o={type:ty,minFilter:T3.LinearFilter,magFilter:T3.LinearFilter};
 const A=new T3.WebGLRenderTarget(4,4,{...o,samples:ren.capabilities.isWebGL2?4:0}),B=new T3.WebGLRenderTarget(4,4,{...o,depthBuffer:false}),C=B.clone(),E=new T3.Scene(),K=new T3.OrthographicCamera(-1,1,1,-1,0,1),q=new T3.Mesh(new T3.PlaneGeometry(2,2));q.frustumCulled=false;E.add(q);
 const vs='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',mk=(f,un)=>new T3.ShaderMaterial({vertexShader:vs,fragmentShader:'varying vec2 u;uniform sampler2D t;'+f,uniforms:{t:{value:null},...un},depthTest:false,depthWrite:false});
 const br=mk('uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i-(i/2)*2)-.5,float(i/2)-.5)*2.;c+=min(texture2D(t,u+o*p).rgb,6.);}c*=.25;float l=dot(c,vec3(.3,.6,.1));gl_FragColor=vec4(c*smoothstep(.55,1.5,l),1.);}',{p:{value:new T3.Vector2()}}),
 bl=mk('uniform vec2 p;void main(){vec3 c=texture2D(t,u).rgb*.2;for(int i=1;i<5;i++){float f=float(i),w=.2*exp(-f*f*.09);c+=(texture2D(t,u+p*f*1.6).rgb+texture2D(t,u-p*f*1.6).rgb)*w;}gl_FragColor=vec4(c*.72,1.);}',{p:{value:new T3.Vector2()}}),
 fi=mk(`uniform sampler2D b;uniform float vel,paja,gol,tm,asp;float r(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 uniform float lente;void main(){vec2 u0=u,q0=(u-.5)*vec2(asp,1.),mx=vec2(asp,1.)*.5;vec2 u=.5+(u0-.5)*(1.+lente*dot(q0,q0))/(1.+lente*dot(mx,mx));vec2 c=vec2(.5,.56),d=u-c;float e=dot(d*vec2(asp,1.),d*vec2(asp,1.)),m=smoothstep(.02,.42,e)*vel*smoothstep(.05,.42,u.y)+gol*.35;vec3 k=vec3(0.);float j=r(u*917.+tm)*.5;
 vec4 z=texture2D(t,u);{float n=.001;for(int i=0;i<7;i++){float f=(float(i)+j)/7.;vec4 q=texture2D(t,u-d*f*m);float w=step(.5,q.a);k+=q.rgb*w;n+=w;}vec2 px=vec2(dFdx(u.x),dFdy(u.y));vec3 so=(texture2D(t,u+vec2(px.x,0.)).rgb+texture2D(t,u-vec2(px.x,0.)).rgb+texture2D(t,u+vec2(0.,px.y)).rgb+texture2D(t,u-vec2(0.,px.y)).rgb)*.25;z.rgb=max(z.rgb+(z.rgb-min(so,3.))*.3,0.);k=mix(z.rgb,k/n,smoothstep(.2,1.,z.a)*step(.01,n-.001));}
 k+=texture2D(b,u).rgb*.55;k*=.92;k=aces(k);
 float l=dot(k,vec3(.3,.59,.11));k=mix(vec3(l),k,.88-.5*paja);k=mix(k*vec3(.93,1.,1.03),k*vec3(1.05,1.,.93),smoothstep(.15,.7,l));k=mix(k,k*k*(3.-2.*k),.38);
 float v=length((u0-.5)*vec2(min(asp,1.)+.15,1.));k*=1.-smoothstep(.42,.98-.3*paja,v)*(.72+.2*paja);k=pow(max(k,0.),vec3(1./2.2));k+=(r(u*vec2(811.,547.)+tm)-.5)*.035;gl_FragColor=vec4(k,1.);}`,{b:{value:null},vel:{value:0},paja:{value:0},gol:{value:0},tm:{value:0},asp:{value:1},lente:{value:.42}});
 const pasa=(m,d,t)=>{q.material=m;m.uniforms.t.value=t;ren.setRenderTarget(d);ren.render(E,K)};
 return{u:fi.uniforms,tam(w,h){A.setSize(w,h);const a=Math.max(2,w>>2),b=Math.max(2,h>>2);B.setSize(a,b);C.setSize(a,b);br.uniforms.p.value.set(1/w,1/h);this.a=a;this.b=b;fi.uniforms.asp.value=w/h;pM.uniforms.h.value=h*.75},
 dib(){ren.setRenderTarget(A);ren.render(esc,cam);pasa(br,B,A.texture);for(const z of[1,2.6]){bl.uniforms.p.value.set(z/this.a,0);pasa(bl,C,B.texture);bl.uniforms.p.value.set(0,z/this.b);pasa(bl,B,C.texture)}fi.uniforms.b.value=B.texture;pasa(fi,null,A.texture)}}})();
