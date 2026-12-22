addEventListener('error',e=>{const b=document.getElementById('bJug');if(b.disabled&&e.message){window.FALLO=1;b.style.height='auto';b.style.padding='12px 24px';b.textContent='Este navegador no puede mostrar el 3D. Prueba con Chrome o Safari'}});
const $=i=>document.getElementById(i),fmt=t=>{t=Math.round(t*10);return`${t/600|0}:${String((t%600)/10|0).padStart(2,'0')}.${t%10}`};
const tactil=matchMedia('(pointer:coarse)').matches,calma=matchMedia('(prefers-reduced-motion:reduce)').matches;
$('como').innerHTML=(tactil?[['Girar','Arrastra el pulgar izquierdo por la pantalla'],['Salto','Piedras, troncos y raíces. Gira en el aire para hacer un whip y endereza antes de caer'],['Salvada','Si la bici se va, tira rápido hacia la flecha'],['Turbo','Mantén pulsado. Gasta fuerzas'],['Freno','En las curvas cerradas']]:[['← →','Girar'],['Espacio','Saltar piedras, troncos y raíces. Gira en el aire para hacer un whip y endereza antes de caer'],['Salvada','Si la bici se va, tira rápido hacia la flecha'],['Mayús o ↑','Turbo. Gasta fuerzas'],['↓','Frenar en las curvas cerradas'],['P','Pausa']]).map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('');
$('pro').insertAdjacentHTML('beforeend',SEC.slice(1).map(s=>`<b style="left:${s.a/L*100}%"></b>`).join(''));

/* Sonido: el sendero del vídeo más efectos */
let ac,buf,vol,sen,senG,filt,jad,jadG,mudo=false;
async function audio(){if(ac)return ac.resume();try{ac=new(window.AudioContext||webkitAudioContext)();vol=ac.createGain();vol.gain.value=mudo?0:.8;vol.connect(ac.destination);
 const nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;buf=nb;
 jad=ac.createBufferSource();jad.buffer=nb;jad.loop=true;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=900;f.Q.value=1.2;jadG=ac.createGain();jadG.gain.value=0;jad.connect(f).connect(jadG).connect(vol);jad.start();
 senG=ac.createGain();senG.gain.value=0;filt=ac.createBiquadFilter();filt.type='lowpass';filt.frequency.value=5000;filt.connect(senG).connect(vol);
 const b=await ac.decodeAudioData(await(await fetch('sendero.mp3')).arrayBuffer());sen=ac.createBufferSource();sen.buffer=b;sen.loop=true;sen.loopStart=.05;sen.loopEnd=b.duration-.05;sen.connect(filt);sen.start()}catch(e){}}
const golpe=(f,g,t,q=1)=>{if(!ac||!buf)return;const s=ac.createBufferSource(),b=ac.createBiquadFilter(),a=ac.createGain(),n=ac.currentTime;s.buffer=buf;s.loop=true;b.type='lowpass';b.Q.value=q;b.frequency.setValueAtTime(f,n);b.frequency.exponentialRampToValueAtTime(f*.2,n+t);a.gain.setValueAtTime(g,n);a.gain.exponentialRampToValueAtTime(.001,n+t);s.connect(b).connect(a).connect(vol);s.start();s.stop(n+t)};
const nota=(f,t=.12,g=.12,d=0)=>{if(!ac)return;const o=ac.createOscillator(),a=ac.createGain(),n=ac.currentTime+d;o.type='triangle';o.frequency.value=f;a.gain.setValueAtTime(g,n);a.gain.exponentialRampToValueAtTime(.001,n+t);o.connect(a).connect(vol);o.start(n);o.stop(n+t)};
const vib=p=>{try{navigator.vibrate?.(p)}catch{}};

/* Estado */
const G=11,AS=.62;let modo='menu',J,ent={g:0,tur:0,fre:0,sal:0},tec={},rk=null;
const nuevo=()=>({s:9,x:0,psi:0,v:0,y:Y(9,0)-en(PY,9),vy:0,sue:1,t:0,pen:0,pts:0,E:100,mE:100,paj:0,paja:0,rue:100,caida:0,inv:0,pin:0,cta:3.2,gir:0,air:0,comb:0,cai:0,pinc:0,sal:0,par:[],sec:0,sac:0,rueda:0,iv:0,tiempoFin:0,cad:0,ped:0,pf:.4,fuera:0,cae:0,cy:0});
J=nuevo();
function msg(t,s,c='bien'){const d=document.createElement('div');d.className=c;d.textContent=t;if(s){const e=document.createElement('small');e.textContent=s;d.append(e)}const m=$('msg');while(m.children.length>1)m.firstChild.remove();m.append(d);setTimeout(()=>d.remove(),1500)}
const suma=n=>{J.pts=Math.max(0,J.pts+n)};
function caer(q,o){if(J.inv>0||J.caida>0)return;if(J.sv)finSv();J.caida=1.7;J.cae=J.x>(o?.x??0)?1:-1;J.pen+=5;suma(-200);J.cai++;J.comb=0;J.E=Math.min(J.mE,J.E+12);J.sac=1.5;golpe(700,1,.5);golpe(2600,.35,.9);vib([120,60,80]);msg(q,'+5 s · −200','mal')}
// Salvada: la bici se va hacia un lado y hay que tirar del manillar al contrario
function vuelca(q,n){if(J.sv||J.inv>0||J.caida>0)return;const l=Math.random()<.5?-1:1;J.sv={d:-l,t:.95,ok:0,q};$('salva').hidden=false;$('salva').className=l>0?'iz':'de';$('salvaT').textContent=q;nota(300,.25,.14)}
const finSv=()=>{J.sv=null;$('salva').hidden=true};
function salvada(dt){const v=J.sv;if(!v)return;v.t-=dt;v.ok+=(ent.g*v.d>.45?dt:0);if(v.ok>.13){finSv();suma(100);J.sac=Math.max(J.sac,.5);nota(740,.1);nota(1110,.2,.13,.08);msg('Salvada','+100')}else if(v.t<=0){finSv();caer('Al suelo',{x:J.x+v.d})}}
function pincha(){if(J.sv)finSv();J.pin=1;J.inf=0;J.rue=0;suma(-150);J.pinc++;golpe(5000,.4,1.2,3);vib(200);$('bomba').hidden=false;$('boB').style.width=0;ent.tur=0}
function infla(){if(modo!='juego'||J.pin!=1)return;J.inf+=10;$('boB').style.width=J.inf+'%';golpe(1200+J.inf*18,.3,.16,4);if(J.inf>=100){J.pin=0;J.rue=100;$('bomba').hidden=true;J.inv=1;msg('Rueda lista','A por ello')}}
function salta(){if(modo!='juego'||J.cta>0||J.caida>0||J.pin)return;J.quiere=.14}

function paso(dt){
 if(J.cta>0){const a=Math.ceil(J.cta-.2);J.cta-=dt;const b=Math.ceil(J.cta-.2);if(a!=b){$('cuenta').textContent=b>0?b:'Dale';nota(b>0?440:880,.2,.2)}if(J.cta<=0)$('cuenta').hidden=true;if(J.cta>.2)return}
 J.t+=dt;J.inv-=dt;J.iv+=dt;
 // rivales
 for(const r of RID){r.s=Math.min(L+180,r.s+r.v*dt);r.x+=(linea(r.s)*.8+r.off-r.x)*Math.min(1,dt*2.5);const d=r.s-J.s;
  if(d>1.6&&d<11&&Math.abs(r.x-J.x)<.8&&J.v>7&&!J.caida&&J.sue){J.reb=.35}
  if(!r.ok&&d<-1.500){r.ok=1;suma(150);msg('Adelantado','+150');nota(660);nota(990,.15,.12,.09)}
  if(Math.abs(d)<1.3&&Math.abs(r.x-J.x)<.62&&J.inv<=0&&!J.caida){if(d>0)J.v=Math.min(J.v,r.v*.8);J.x+=(J.x>r.x?1:-1)*.35;r.off=cl(r.off-(J.x-r.x)*.4,-.9,.9);if(!(r.g>J.t)){r.g=J.t+2;suma(-30);msg('Toque','−30','mal');golpe(900,.5,.2);J.sac=.6}}}
 if(J.caida>0){J.caida-=dt;J.v*=Math.exp(-dt*6);if(J.caida<=0){J.x=linea(J.s+4);J.s+=2.2;J.psi=0;J.v=4.5;J.vy=0;J.inv=2.2;J.y=Y(J.s,J.x)-en(PY,J.s);J.sue=1}return parcial()}
 if(J.pin){J.v=Math.max(0,J.v-9*dt)}
 const g=J.pin?0:ent.g;J.gir+=(g-J.gir)*Math.min(1,dt*(J.paja>0?6:11));
 const S=SEC[J.sec],ax=Math.abs(J.x),fuera=ax>1.85;
 // turbo y cansancio
 J.reb=Math.max(0,(J.reb||0)-dt);const tur=ent.tur&&J.E>0&&J.paja<=0&&!J.pin;
 if(tur){J.E-=19*dt;J.gas=(J.gas||0)+19*dt;if(J.E<=0){J.E=0;J.paja=5;J.mE=Math.max(45,J.mE-14);msg('Pájara','Sin piernas 5 s','mal');vib(80)}}
 else if(J.paja>0){J.paja-=dt;J.E=Math.min(J.mE,J.E+3*dt)}
 else J.E=Math.min(J.mE,J.E+(3.8*J.mE/100+(J.reb?9:0)+(ent.fre?1.5:0))*dt);
 J.tur=tur;
 // arrancada: de pie sobre los pedales, la bici va de lado a lado hasta que coge velocidad
 {const q=J.sue&&!J.pin&&!ent.fre&&!J.sv?Math.max(sm(10.6,5,J.v),J.tur?sm(16.5,12,J.v)*.45:0):0;J.ped+=(q-J.ped)*Math.min(1,dt*(q>J.ped?6:2.4));const a=J.pf;J.pf+=dt*(5.2+J.v*.32);if(J.ped>.15&&Math.floor(a/Math.PI)!=Math.floor(J.pf/Math.PI)){golpe(1500,.16*J.ped,.13,2);golpe(240,.4*J.ped,.12);J.x+=0}}
 let vt=10.9+(mezcla(cl(J.s,0,L-1),'pen')-.12)*24;if(tur)vt+=6;if(J.reb)vt+=1.8;vt*=1-cl((Math.abs(en(K,J.s+J.v*.5))-.03)*5,0,.24);if(J.paja>0)vt*=.68;if(J.E<25&&!tur&&J.paja<=0)vt*=.93;if(fuera)vt*=.6;if(J.pin)vt=0;
 if(J.sue){if(ent.fre)J.v=Math.max(3.5,J.v-13*dt);else J.v+=(vt-J.v)*(1-Math.exp(-dt*(vt>J.v?(tur?1.1:J.v<10?.46*(1+.75*J.ped*Math.sin(J.pf*2-.6)):.6):fuera?1.6:.45)))}
 salvada(dt);if(J.caida>0)return parcial();
 // giro: más rápido, menos agarre
 const k=en(K,J.s),gr=(J.sue?1:.25)*Math.min(1.45,14/Math.max(J.v,5)),ds=J.v*Math.cos(J.psi)/Math.max(.4,1-k*J.x);
 J.psi+=(J.gir*gr*(J.sv?.35:1)-k*ds*(1-AS)-(Math.abs(g)<.08?J.psi*1.5:0)-(ax>6?Math.sign(J.x)*(ax-6)*.6:0))*dt;J.psi=cl(J.psi,-.9,.9);
 J.s+=ds*dt;J.x=cl(J.x+J.v*Math.sin(J.psi)*dt,-9,9);
 // vertical
 const h=Y(J.s,J.x)-en(PY,J.s);J.quiere=(J.quiere||0)-dt;
 if(J.sue&&J.quiere>0){J.vy=Math.max(J.vy,0)+4.4;J.sue=0;J.quiere=0;J.air=0;J.y+=.02;golpe(500,.25,.15)}
 if(!J.sue){J.whip=(J.whip||0)+(ent.g-(J.whip||0))*Math.min(1,dt*4.5);J.wm=Math.max(J.wm||0,Math.abs(J.whip))}else if(J.whip)J.whip*=Math.exp(-dt*12);
 J.vy-=G*dt;const yb=J.y+J.vy*dt;
 if(yb>h+(J.sue?.05:0)){J.y=yb;J.sue=0;J.air+=dt}
 else{if(!J.sue){golpe(320,Math.min(1,.3+J.air*.7),.28);J.sac=Math.max(J.sac,Math.min(1,J.air*.8));J.hund=Math.min(.16,J.air*.14);vib(20);if(J.air>.82){const p=Math.round(J.air*10)*10;suma(p);J.sal++;msg('Vuelo',`+${p}`)}if(J.air>.45&&J.wm>.6){if(Math.abs(J.whip)>.55)vuelca('Aterrizaje cruzado');else{const p=Math.round(J.wm*12)*10;suma(p);msg('Whip',`+${p}`)}}J.wm=0}J.vy=cl((h-J.y)/dt,-7,5);J.y=h;J.sue=1;J.air=0}
 const alto=J.y-h;
 // choques
 for(let c=(J.s/10|0)-1;c<=(J.s/10|0)+1;c++)for(const a of CUB[c]||[]){const d=a.s-J.s;if(a.u==J.id)continue;const e=Math.abs(a.x-J.x),r=a.r*1.15;
  if(Math.abs(d)<r+.45&&e<r+.3){if(J.v>4.500)caer(a.v?'Contra el haya':'Contra un árbol',a);else{J.x+=(J.x>a.x?1:-1)*.3;J.v*=.8}if(J.caida)return parcial()}
  else if(d<-.4&&d>-1.2&&e<r+.72&&J.v>9.5){a.u=J.id;suma(40);J.sac=Math.max(J.sac,.25);golpe(3500,.2,.18);msg('Rozando','+40')}}
 for(const o of OBS){const d=o.s-J.s;if(d>3||d<-3||o.u==J.id)continue;const e=Math.abs(o.x-J.x);
  if(o.t=='p'||o.t=='P'){if(Math.abs(d)<o.r+.3&&e<o.r+.14){o.u=J.id;if(alto>o.r*.62){suma(30);msg('Salto limpio','+30')}else if(J.inv>0){}else if(o.t=='P'&&J.v>6)return caer('Pedrusco',o),J.rue=Math.max(20,J.rue-30),parcial();else{J.v*=.62;J.pen+=1;suma(-50);J.comb=0;J.sac=1.1;J.rue-=34;golpe(420,.9,.3);vib(60);J.vy=1.6;J.sue=0;J.y+=.03;msg('Piedra','+1 s · −50','mal');if(J.rue<=0)return pincha(),parcial();if(J.v>5.5)vuelca('Se va la rueda')}}}
  else if(o.t=='r'){if(d<1.5&&d>-1.5&&alto<.15&&ax<2){o.u=J.id;J.v*=.82;J.sac=1.2;J.rue-=9;golpe(260,.7,.4);vib([20,20,20,20,20]);msg('Raíces','Mejor por el aire','mal');if(J.rue<=0)return pincha(),parcial();if(J.v>12)vuelca('Raíz mojada')}else if(d<-1.6&&alto>.05){o.u=J.id;suma(30);msg('Salto limpio','+30')}}
  else if(o.t=='s'&&Math.abs(d)<.45&&ax<3){o.u=J.id;if(alto>.22){suma(60);msg('Tronco saltado','+60')}else if(J.inv>0){}else if(J.v>6)return caer('Tronco',null),parcial();else J.v*=.5}}
 for(const c of COS){if(c.u==J.id)continue;const d=c.s-J.s;if(d<1&&d>-1&&Math.abs(c.x-J.x)<.75){c.u=J.id;c.m.visible=false;if(c.t=='k'){J.comb++;suma(50);nota(520*Math.pow(1.06,Math.min(J.comb,14)),.14)}else{J.E=Math.min(J.mE,J.E+40);J.paja=0;msg('Bidón','Fuerzas +40');nota(440,.1);nota(660,.2,.12,.08)}}}
 parcial()}
function parcial(){const i=secDe(cl(J.s,0,L-1));if(i>J.sec){J.par[J.sec]=J.t+J.pen;const R=rk?.p?.[J.sec];let s='Parcial '+fmt(J.t+J.pen),c='bien';if(R){const d=J.t+J.pen-R;s=(d<0?'−':'+')+Math.abs(d).toFixed(1)+' s sobre tu mejor bajada';if(d>0)c='mal'}J.sec=i;$('sec').textContent=SEC[i].n;msg(SEC[i].n,s,c);nota(784,.2)}
 if(J.s>=L&&modo=='juego')meta()}

const TIEMPOS=[170,190,218]; // oro, plata, bronce
function meta(){modo='fin';J.par[NS-1]=J.t+J.pen;const t=J.tiempoFin=Math.round((J.t+J.pen)*10)/10;ent={g:0,tur:0,fre:0};[523,659,784,1047].forEach((f,i)=>nota(f,.35,.16,i*.11));
 const m=t<=TIEMPOS[0]?'Oro':t<=TIEMPOS[1]?'Plata':t<=TIEMPOS[2]?'Bronce':'';const sig=t<=TIEMPOS[0]?'':t<=TIEMPOS[1]?`el oro está en ${fmt(TIEMPOS[0])}`:t<=TIEMPOS[2]?`la plata está en ${fmt(TIEMPOS[1])}`:`el bronce está en ${fmt(TIEMPOS[2])}`;
 $('fT').textContent=fmt(t);$('fM').textContent=!m?sig[0].toUpperCase()+sig.slice(1):m=='Oro'?'Bajada de oro':m+': '+sig;
 const pl=(n,a,b)=>`<span><b>${n}</b> ${n==1?a:b}</span>`;$('par').innerHTML=pl(J.pts,'punto','puntos')+pl(J.cai,'caída','caídas')+pl(J.pinc,'pinchazo','pinchazos')+`<span><b>+${J.pen} s</b> de penalización</span>`;
 RK.parciales(t,J.par);$('nom').value=RK.nombre();$('fN').hidden=false;$('fE').textContent='';J.nom=null;pintaRk();setTimeout(()=>{$('hud').hidden=true;$('fin').hidden=false;$('fin').scrollTop=0},1300)}
function pintaRk(){const l=RK.lista(),yo=J.nom;for(const id of['rk1','rk2']){const o=$(id);o.textContent='';l.slice(0,20).forEach((e,i)=>{const li=document.createElement('li'),mk=(t,c,x)=>{const n=document.createElement(t);n.className=c;n.textContent=x;return n};const n=mk('span','n',e.n),b=mk('b','',fmt(e.t));n.append(mk('small','',`${e.p} puntos, ${e.c} ${e.c==1?'caída':'caídas'}`));li.append(mk('span','',i+1),n,b);if(yo&&e.n.toLowerCase()==yo.toLowerCase())li.className='yo';o.append(li)});
  if(!l.length){const p=document.createElement('li');p.style.display='block';p.style.textAlign='center';p.textContent='Nadie ha bajado todavía. El primer tiempo es tuyo.';o.append(p)}}
 $('nR').textContent=$('nR2').textContent=RK.modo()=='comun'?window.KB_API?'Ranking abierto: entran todos los tiempos.':'Ranking compartido con quien tiene acceso a esta página.':'Tiempos guardados en este dispositivo.'}
RK.al(pintaRk);

/* Dibujo */
let W=0,H=0,pr=0,ult=0,len=0,Kvel=-1,camY=0,rol=0,fov=75;
const Pm=V(),Pd=V(),NI=new T3.Color();
function medida(){const w=innerWidth,h=innerHeight,p=Math.min(devicePixelRatio||1,calidad);if(w==W&&h==H&&p==pr)return;W=w;H=h;pr=p;ren.setPixelRatio(p);ren.setSize(w,h,false);cam.aspect=w/h;Post.tam(Math.round(w*p),Math.round(h*p))}
let nivel=0,cuadro=0,calidad=2;
function dibuja(dt){medida();const s=cl(J.s,0,L+60),tt=performance.now()/1000;verTrozos(s);
 const fv=(cam.aspect<1?86:78)+(calma?0:cl(J.v-9,0,12)*1.1)+(J.tur?5:0);fov+=(fv-fov)*Math.min(1,dt*4);cam.fov=fov;cam.updateProjectionMatrix();
 pos(s,J.x,Pm);const th=en(TH,s),ds=en(TH,s+7)-th;J.sac*=Math.exp(-dt*5);J.hund=(J.hund||0)*Math.exp(-dt*7);
 const tem=calma?0:(J.sue?J.v/14*.011:0)+J.sac*.045,y=en(PY,s)+J.y+1.32-J.hund+tem*Math.sin(tt*47)+tem*.6*Math.sin(tt*83);
 const pend=(en(PY,s+7)-en(PY,s))/7+(J.sue?(alt(s+1.2,J.x)-alt(s,J.x))*.25:J.vy*.02);J.pend=(J.pend||0)+(pend-(J.pend||0))*Math.min(1,dt*7);
 rol+=((-J.gir*.13*Math.min(1,J.v/8)-en(K,s)*3.2)*(calma?.4:1)-rol)*Math.min(1,dt*7);
const wh0=J.whip||0,pe=J.ped*(calma?.4:1),va=Math.sin(J.pf)*pe,go=Math.sin(J.pf*2-.6)*pe;J.tor=J.tor||0;let cy=0,cr=0,cp=0;if(J.caida>0){const q=1.7-J.caida,e=sm(0,.4,q)*sm(1.7,1.45,q);cy=-.95*e;cr=J.cae*1.15*e;cp=-.35*Math.sin(Math.min(q*6,3.14));$('neg').style.opacity=sm(1.15,1.5,q)}else $('neg').style.opacity=Math.max(0,($('neg').style.opacity||0)-dt*4);
 cam.position.set(Pm.x+Math.cos(th)*va*.07,y+cy+.05*pe-.035*go,Pm.z+Math.sin(th)*va*.07);cam.rotation.set(Math.atan(J.pend)-.17-.03*go*.6+cp+tem*.35*Math.sin(tt*61),-(th+J.psi*.8+ds*.42),rol+cr-J.tor*.3-wh0*.1+va*.045,'YXZ');
 // la bici ocupa siempre el ancho, como en el vídeo
 const an=2*Math.tan(fov*Math.PI/360)*cam.aspect,d=.62,es=cl(an*d/.8*.96,.62,1.5);bici.scale.setScalar(es);bici.position.set(-va*.05,-Math.tan(fov*Math.PI/360)*d*(cam.aspect<1?.42:.40)+tem*.25*Math.sin(tt*39)-J.hund*.25+(J.sue?0:.02),-d);
 const wh=J.whip||0,sv=J.sv?-J.sv.d*(1-J.sv.t/.95+.25)*.75+Math.sin(tt*26)*.07:0;J.tor=(J.tor||0)+(sv-(J.tor||0))*Math.min(1,dt*9);bici.rotation.set(.42-(J.sue?0:.05),-wh*.5,-J.gir*.26-rol*.7-wh*.62-J.tor*.8-va*.27);man.rotation.set(0,-J.gir*.3-en(K,s)*2.2+va*.1,0);J.rueda-=J.v*dt/.36;rueda.rotation.z=J.rueda;
 const vk=Math.round(J.v*3.6);if(vk!=Kvel){Kvel=vk;pintaPan(vk)}
 const c=mezcla(cl(s,0,L-1),'niebla');NI.setRGB(...c);esc.fog.color.copy(NI).convertSRGBToLinear();cielo.copy(esc.fog.color);esc.fog.near=mezcla(cl(s,0,L-1),'cerca');esc.fog.far=mezcla(cl(s,0,L-1),'lejos');uni.luz.value=mezcla(cl(s,0,L-1),'luz')*Math.pow(vid('luz',s),.6);fondoM.color.setScalar(cl(uni.luz.value*1.05,.35,1.5));fondo.position.set(cam.position.x,cam.position.y+32,cam.position.z);
 for(const o of COS){const q=o.s-s;o.m.visible=o.u!=J.id&&q>-2&&q<70;if(o.m.visible){o.m.rotation.y=o.g+Math.sin(tt*2+o.s)*.5;o.m.position.y=o.y+Math.sin(tt*3+o.s)*.06}}
 for(const r of RID){const q=r.s-s;r.m.visible=q>-3&&q<85&&r.s<L+90;if(r.m.visible){pos(r.s,r.x,Pd);const t=en(TH,r.s);r.m.position.set(Pd.x,Y(r.s,r.x)+Math.abs(Math.sin(r.s*1.7))*.03,Pd.z);r.m.rotation.set(Math.atan((en(PY,r.s+2)-en(PY,r.s))/2),-t,-en(K,r.s)*5+Math.sin(r.s*.4)*.05+Math.sin(r.s*.75)*.2*sm(7,2,J.t),'YXZ');for(const w of r.m.userData.R)w.rotation.z=r.s/.36;r.m.userData.cuerpo.position.y=Math.sin(r.s*.9)*.018}}
 {const p=hojas.geometry.attributes.position,a=p.array;for(let i=0;i<a.length;i+=3){a[i+1]-=dt*.7;a[i]+=Math.sin(tt+i)*dt*.4;for(let e=0;e<3;e++){const o=[cam.position.x,cam.position.y,cam.position.z][e];if(a[i+e]<o-12)a[i+e]+=24;if(a[i+e]>o+12)a[i+e]-=24}}p.needsUpdate=true}
 
 uni.t.value=tt;Post.u.vel.value=calma?0:cl((J.v-9)/11,0,1)*.045+(J.tur?.045:0);Post.u.paja.value+=((J.paja>0?1:J.E<18?.35:0)-Post.u.paja.value)*Math.min(1,dt*4);Post.u.gol.value=calma?0:Math.min(.5,J.sac*.22);Post.u.tm.value=tt%10;{const t=en(TH,s),e=48/2048,X=cam.position.x+Math.sin(t)*15,Z=cam.position.z-Math.cos(t)*15,Yy=en(PY,Math.min(s+12,N-3));const a=Math.round(X/e/8)*e*8,b=Math.round(Z/e/8)*e*8;sol.target.position.set(a,Yy,b);sol.position.set(a,Yy,b).addScaledVector(SD,45);
  YO.visible=!J.caida&&modo!='menu';pos(s-.15,J.x,Pd);YO.position.set(Pd.x,en(PY,s)+J.y,Pd.z);YO.rotation.set(Math.atan(J.pend),-(t+J.psi*.8),rol-va*.2,'YXZ')}if(nivel>1&&++cuadro%2)ren.shadowMap.needsUpdate=true;tierra(dt,s);mueveP(dt);Post.dib();
 if(ac&&senG){const n=ac.currentTime,v=modo=='juego'&&J.sue&&!J.caida?cl(J.v/14,0,1.4):.0;senG.gain.setTargetAtTime(v*.55,n,.06);filt.frequency.setTargetAtTime(1200+v*5200,n,.1);if(sen)sen.playbackRate.setTargetAtTime(.72+v*.42,n,.15);const can=modo=='juego'?(J.paja>0?.34:J.tur?.12:J.E<30?.14:0):0;jadG.gain.setTargetAtTime(can*Math.max(0,Math.sin(tt*(J.paja>0?6.5:9))),n,.05)}}
let hT='';function hud(){const t=fmt(Math.max(0,J.t+J.pen));if(t!=hT){hT=t;$('t').textContent=t}$('pts').textContent=J.pts;$('eB').style.width=J.E+'%';$('eB').style.background=J.paja>0?'var(--rojo)':J.E<25?'var(--ama)':'var(--azul)';const e=J.paja>0?'Pájara':J.reb?'A rueda':J.mE<99&&J.E>J.mE-1?'Cansado':'Fuerzas';if($('eN').textContent!=e)$('eN').textContent=e;$('rB').style.width=Math.max(0,J.rue)+'%';$('rB').style.background=J.rue<40?'var(--rojo)':'#fff';$('pro').firstElementChild.style.width=cl(J.s/L*100,0,100)+'%'}

const Q=V();
function tierra(dt,s){if(modo!='juego')return;const t=en(TH,s),fx=Math.sin(t),fz=-Math.cos(t),rx=Math.cos(t),rz=Math.sin(t),a=()=>Math.random()-.5;
 const echa=(o,x,n,v,polvo)=>{pos(o,x,Q);const y=Y(o,x)+.05;for(let i=0;i<n;i++){const l=a()*2.4,u=polvo?.3+Math.random()*.6:1.2+Math.random()*2.6,k=v*(polvo?.5:.75+Math.random()*.4);lanza(Q.x+a()*.3,y,Q.z+a()*.3,fx*k+rx*l,u,fz*k+rz*l,polvo?.3+Math.random()*.35:.007+Math.random()*.015,polvo?.7+Math.random()*.5:.6+Math.random()*.4,polvo)}};
 if(J.sue&&J.v>5&&!J.caida){const f=(ent.fre?1:0)+Math.abs(J.gir)*.7+(J.tur?.5:0);if(Math.random()<f*dt*34){echa(s+.9,J.x+a()*.2,2,J.v,0);if(ent.fre||Math.random()<.3)echa(s+1.1,J.x,1,J.v,1)}}
 if(J.hund>.05&&!J.pol){echa(s+1,J.x,14,J.v,0);echa(s+1.2,J.x,6,J.v,1)}J.pol=J.hund>.03;
 if(J.sac>.9&&!J.pi){echa(s+1,J.x,16,J.v*.8,0);echa(s+1,J.x,4,J.v,1)}J.pi=J.sac>.5;
 for(const r of RID){const q=r.s-s;if(q>0&&q<26&&Math.random()<dt*(6+Math.abs(en(K,r.s))*160))echa(r.s-.7,r.x,1,r.v*.35,Math.random()<.55)}}

/* Bucle */
let lento=0,cuadros=0;
function avanza(dt){if(J.sv)dt*=.5;if(modo=='juego'){let r=Math.min(dt,.1);while(r>1e-5&&modo=='juego'){const h=Math.min(r,1/90);paso(h);r-=h}hud()}
 else if(modo=='fin'){J.v*=Math.exp(-dt*1.1);J.s=Math.min(L+45,J.s+J.v*dt);J.x*=Math.exp(-dt*2);J.y=Y(J.s,J.x)-en(PY,J.s);J.sue=1;J.caida=0}}
function bucle(n){if(!parado)requestAnimationFrame(bucle);const dt=Math.min((n-ult)/1000||.016,.1);ult=n;if(modo=='menu'||modo=='pausa')return;
 if(modo=='juego'&&++cuadros>30){lento+=dt;if(cuadros==90){if(lento/60>.026&&calidad>.8){calidad=Math.max(.85,calidad*.78);if(++nivel==2)ren.shadowMap.autoUpdate=false}lento=0;cuadros=30}}avanza(dt);dibuja(dt)}
let parado=false;
let vez=0;
function empieza(){audio();J=nuevo();J.id=++vez;rk=RK.record();for(const r of RID){r.s=r.s0;r.x=linea(r.s);r.off=((r.s0*7)%5-2)*.12;r.ok=0;r.g=0}ent={g:0,tur:0,fre:0};for(const i of['ini','fin','pau','bomba','salva'])$(i).hidden=true;$('hud').hidden=false;$('cuenta').hidden=false;$('cuenta').textContent='3';$('msg').textContent='';$('sec').textContent=SEC[0].n;hud();modo='juego';document.querySelector('video').pause();document.activeElement?.blur()}
function inicio(){modo='menu';for(const i of['hud','fin','pau'])$(i).hidden=true;$('ini').hidden=false;pintaRk();document.querySelector('video').play().catch(()=>{});callar()}
const callar=()=>{if(ac&&senG){senG.gain.setTargetAtTime(0,ac.currentTime,.03);jadG.gain.setTargetAtTime(0,ac.currentTime,.03)}};
function pausa(){if(modo=='juego'){modo='pausa';$('pau').hidden=false;callar()}else if(modo=='pausa'){modo='juego';$('pau').hidden=true;ac?.resume()}}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&modo=='juego')pausa()});
$('bJug').onclick=$('bOtr').onclick=$('bRei').onclick=empieza;$('bIni').onclick=$('bSalr').onclick=inicio;$('bPau').onclick=$('bSeg').onclick=pausa;
$('bSon').onclick=()=>{mudo=!mudo;$('ond').style.display=mudo?'none':'';if(vol)vol.gain.value=mudo?0:.8};
$('fN').onsubmit=async e=>{e.preventDefault();const n=$('nom').value.trim().slice(0,16);if(!n){$('fE').textContent='Pon un nombre para salir en el ranking.';return}$('nom').blur();$('fN').hidden=true;J.nom=n;$('fE').textContent='Guardando…';const r=await RK.guardar({n,t:J.tiempoFin,p:J.pts,c:J.cai});const i=RK.lista().findIndex(x=>x.n.toLowerCase()==n.toLowerCase());$('fE').textContent=(i>=0?`Puesto ${i+1}. `:'')+(r=='comun'?'Guardado en el ranking compartido.':r=='error'?'No se ha podido subir; queda guardado en este dispositivo.':'Guardado en este dispositivo.');pintaRk()};
// Táctil
{const c=$('c'),hu=$('hud');let id=null,x0=0;hu.style.pointerEvents='auto';hu.style.touchAction='none';
 hu.addEventListener('pointerdown',e=>{if(e.target.closest('button,#bomba')||id!==null)return;id=e.pointerId;x0=e.clientX;try{hu.setPointerCapture(id)}catch{}});
 hu.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;const R=Math.min(70,innerWidth*.16),d=e.clientX-x0;if(d>R)x0=e.clientX-R;if(d<-R)x0=e.clientX+R;const q=cl(d/R,-1,1);ent.g=Math.sign(q)*Math.pow(Math.abs(q),1.25)});
 for(const t of['pointerup','pointercancel'])hu.addEventListener(t,e=>{if(e.pointerId===id){id=null;ent.g=0}});
 const man=(b,k)=>{const E=$(b);E.addEventListener('pointerdown',e=>{e.preventDefault();ent[k]=1;E.classList.add('on')});for(const t of['pointerup','pointercancel','pointerleave'])E.addEventListener(t,()=>{ent[k]=0;E.classList.remove('on')})};man('bTur','tur');man('bFre','fre');
 $('bSal').addEventListener('pointerdown',e=>{e.preventDefault();salta();$('bSal').classList.add('on');setTimeout(()=>$('bSal').classList.remove('on'),120)});$('bBom').addEventListener('pointerdown',e=>{e.preventDefault();infla()});
 addEventListener('contextmenu',e=>{if(modo=='juego')e.preventDefault()})}
// Teclado
addEventListener('keydown',e=>{if(e.target.tagName=='INPUT')return;const k=e.key;if(modo=='juego'&&[' ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k))e.preventDefault();if((k=='p'||k=='P'||k=='Escape')&&!e.repeat)return pausa();if(modo!='juego')return;if(k==' '&&!e.repeat){J.pin?infla():salta()}tec[k.length==1?k.toLowerCase():k]=1;tecl()});
addEventListener('keyup',e=>{delete tec[e.key.length==1?e.key.toLowerCase():e.key];tecl()});addEventListener('blur',()=>{tec={};tecl()});
function tecl(){ent.g=(tec.ArrowRight||tec.d?1:0)-(tec.ArrowLeft||tec.a?1:0);ent.tur=tec.Shift||tec.ArrowUp||tec.w?1:0;ent.fre=tec.ArrowDown||tec.s?1:0}
pintaRk();
{let n=0;for(const c of CARGA)c.then(()=>{n++;if($('bJug').disabled&&!window.FALLO)$('bJug').textContent=`Cargando ${Math.round(n/CARGA.length*100)} %`})}
listo.then(()=>{J=nuevo();try{dibuja(.016);}catch(e){console.error(e)}$('bJug').disabled=false;$('bJug').textContent='Bajar'});
requestAnimationFrame(bucle);
