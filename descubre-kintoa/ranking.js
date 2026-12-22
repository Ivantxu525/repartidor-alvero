// Ranking: compartido cuando se puede; si no, en este dispositivo.
const RK=(()=>{const CL='kintoa-bajada-v2';const API=window.KB_API;let db=null,yo=null,rem=[],avisa=()=>{},col='local';
 const lee=()=>{try{return JSON.parse(localStorage.getItem(CL))||{m:[],n:''}}catch{return mem}};let mem={m:[],n:''};
 const guarda=d=>{mem=d;try{localStorage.setItem(CL,JSON.stringify(d))}catch{}};
 // v: versión del trazado; los tiempos de un trazado anterior no se comparan
 const VT=2,bien=e=>e&&e.v==VT&&typeof e.n=='string'&&Number.isFinite(e.t)&&e.t>20&&e.t<3600;
 const mejor=l=>{const m={};for(const e of l)if(bien(e)){const k=e.n.trim().toLowerCase();if(!m[k]||e.t<m[k].t)m[k]={n:e.n.slice(0,16),t:e.t,p:+e.p||0,c:+e.c||0,v:VT}}return Object.values(m).sort((a,b)=>a.t-b.t)};
 const trae=async()=>{try{const r=await fetch(API,{cache:'no-store'});if(!r.ok)throw 0;rem=(await r.json()).map(e=>({...e,v:VT}));col='comun';avisa()}catch{}};if(API)trae();
 return{lista:()=>mejor([...rem,...lee().m]),nombre:()=>lee().n,modo:()=>col,al:f=>avisa=f,
  record:()=>lee().r||null,parciales(t,p){const d=lee();if(!d.r||t<d.r.t){d.r={t,p};guarda(d)}},
  async guardar(e){e.v=VT;const d=lee();d.n=e.n;d.m=mejor([...d.m,e]).slice(0,30);guarda(d);avisa();
   if(API){try{const r=await fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(e)});if(!r.ok)throw 0;await trae();return'comun'}catch{return'error'}}
   if(!db||!yo)return'local';
   try{const r=db.doc('bajadas/'+yo),s=await r.get();const l=s.exists&&Array.isArray(s.data().l)?s.data().l.map(x=>({...x})):[];await r.set({l:mejor([...l,e]).slice(0,20)});return'comun'}catch{return'error'}}}})();
