// Staffette consigliate (proposta). Sesso copiato da index.html: aggiungere qui i nuovi atleti.
(()=>{const SX={"barone-vito":"M","basile-vito":"M","belgiorno-francesco":"M","boezio-francesco":"M","busco-pasquale":"M","carella-francesco":"M","carone-cristina":"F","cavone-maria":"F","cuppari-claudia":"F","de-cristofaro-chiara":"F","de-monte-valentina":"F","di-cagno-francesco":"M","errede-elisa":"F","errede-gianluigi":"M","falco-giuseppe":"M","favia-francesco":"M","ferrara-pasquale":"M","giannelli-vito-domenico":"M","massaro-francesco":"M","motta-angela-pia":"F","pacucci-giovanni":"M","pepe-alessio":"M","pietroforte-sebastiano":"M","pitrolo-alessandra":"F","pontrelli-roberto":"M","ricci-valeria":"F","rizzuti-luca":"M","saponaro-nicola":"M","spontella-maria-rosa":"F","stilla-giovanni":"M","tagariello-giuseppina-antonia":"F"};
const NOMI={DO:'dorso',RA:'rana',FA:'farfalla',SL:'stile libero'};
// quale staffetta si nuota nel turno: riconosciuta dalle gare individuali del turno
const REG={newyear:{limite:false,t:[['400 stile libero','mista',['X']],['100 stile libero','stile libero',['X']]]},
 regionali:{limite:true,t:[['400 misti','mista',['M','F','X']],['200 dorso','stile libero',['M','F','X']]]}};
const TIPO={M:'maschile',F:'femminile',X:'mistaffetta'};
window.proposte=(m,S,T)=>{const r=REG[m.id.replace(/[\d_-].*$/,'')];if(!r)return[];
 const anno=+((String(m.data).match(/20\d\d/)||[2027])[0]);
 const tempo=(n,st)=>{const i=A.findIndex(a=>a.n===n),u=R.filter(x=>x[0]===i&&x[2]===st+'50'&&x[3]>0).sort((a,b)=>M[a[1]].d.localeCompare(M[b[1]].d)).pop();
  if(u)return u[3];const h=((T[m.id]||{})[n]||{})['50 '+NOMI[st]],p=h&&/^(?:(\d+):)?(\d{2}\.\d{1,2})$/.exec(h);return p?Math.round(((+p[1]||0)*60+ +p[2])*100):0};
 const fmt=c=>{const n=Math.floor(c/6000),s=(c%6000/100).toFixed(2);return n?n+':'+s.padStart(5,'0'):s};
 const info=n=>({n,x:SX[A.find(a=>a.n===n).s],e:anno-A.find(a=>a.n===n).y});
 // con un M20 (under 25) l'eta' totale deve essere al massimo 99 (Regolamento Master 2026-27, I.4)
 const cat=q=>{const s=q.reduce((t,o)=>t+o.e,0);if(q.some(o=>o.e<25))return s<=99?'80-99':null;return s<100?null:s<120?'100-119':(k=>k+'-'+(k+39))(120+Math.floor((s-120)/40)*40)};
 const PERM=[];for(let a=0;a<4;a++)for(let b=0;b<4;b++)for(let c=0;c<4;c++){const d=6-a-b-c;if(new Set([a,b,c,d]).size===4)PERM.push([a,b,c,d])}
 const schiera=(q,st)=>{let best;for(const p of PERM){const v=st.reduce((t,s,i)=>t+(q[p[i]].t[s]||6000),0);if(!best||v<best.v)best={v,q:p.map(i=>q[i])}}return best};
 // prima: tutti dentro (precedenza a chi non nuota ancora); poi: quartetto piu' veloce
 const componi=(disp,st,tipo,limite,gia)=>{const lista=disp.filter(o=>tipo==='X'||o.x===tipo);let seme=7;const caso=n=>(seme=(seme*48271)%2147483647)%n;
  const prova=ord=>{const usati=new Set(),cats=[],sq=[];
   for(const primo of ord){if(usati.has(primo))continue;const q=[primo];
    for(const o of ord){if(q.length===4)break;if(o===primo||usati.has(o))continue;
     if(tipo==='X'&&q.filter(p=>p.x===o.x).length===2)continue;
     const e=q.reduce((t,p)=>t+p.e,o.e),giovane=o.e<25||q.some(p=>p.e<25);if(giovane&&e+20*(3-q.length)>99)continue;
     if(q.length===3){const k=cat([...q,o]);if(!k||(limite&&cats.includes(k)))continue}q.push(o)}
    if(q.length===4){const k=cat(q),f=schiera(q,st);q.forEach(o=>usati.add(o));cats.push(k);sq.push({...f,k})}}
   sq.sort((a,b)=>a.v-b.v);const nuovi=[...usati].filter(o=>!gia.has(o.n)).length;
   return{sq,usati,p:usati.size*1e12+nuovi*1e10-(sq[0]?sq[0].v*1e5:0)-sq.reduce((t,f)=>t+f.v,0)}};
  let best=prova(lista),ord=[...lista];
  for(let i=0;i<6000&&lista.length>3;i++){const c=[...ord];
   if(i%500===0)for(let j=c.length-1;j>0;j--){const k=caso(j+1);[c[j],c[k]]=[c[k],c[j]]}
   else{const x=caso(c.length),y=caso(c.length);[c[x],c[y]]=[c[y],c[x]]}
   const r=prova(c);if(i%500===0||r.p>=prova(ord).p)ord=c;if(r.p>best.p)best=r}
  return{...best,fuori:lista.filter(o=>!best.usati.has(o))}};
 const out=['','STAFFETTE CONSIGLIATE (proposta, decide l\'istruttrice)','Criterio: far nuotare tutti, poi la velocità. Ultimo tempo sui 50, senza cambi lanciati.'];
 const gia=new Set(),tutti=new Set();
 m.turni.filter(t=>t.staffette).forEach(t=>{const reg=r.t.find(x=>t.gare.includes(x[0]));if(!reg)return;
  const mista=reg[1]==='mista',st=mista?['DO','RA','FA','SL']:['SL','SL','SL','SL'];
  const disp=Object.keys(S).filter(n=>S[n].includes('Staffette '+t.nome.toLowerCase())&&A.some(a=>a.n===n)).sort().map(n=>({...info(n),t:Object.fromEntries(st.map(s=>[s,tempo(n,s)]))}));
  disp.forEach(o=>tutti.add(o.n));
  reg[2].forEach(tipo=>{const res=componi(disp,st,tipo,r.limite,gia);
   out.push('','4x50 '+reg[1]+' '+TIPO[tipo]+' ('+t.nome.toLowerCase()+')');
   res.sq.forEach((f,i)=>{const manca=f.q.some((o,j)=>!o.t[st[j]]);
    out.push((i+1)+') cat. '+f.k+', '+(manca?'tempo totale non calcolabile':fmt(f.v))+': '+f.q.map((o,j)=>(mista?st[j]+' ':'')+o.n+' '+(o.t[st[j]]?fmt(o.t[st[j]]):'(senza tempo)')).join(', '))});
   if(!res.sq.length)out.push('Nessuna formazione possibile.');
   if(res.fuori.length)out.push('Fuori da questa: '+res.fuori.map(o=>o.n+(o.e<25?' (M20)':'')).join(', '));
   res.usati.forEach(o=>gia.add(o.n))})});
 const mai=[...tutti].filter(n=>!gia.has(n));
 if(tutti.size)out.push('','Disponibili: '+tutti.size+'. Senza nessuna staffetta: '+(mai.join(', ')||'nessuno'));
 return out.length>3?out:[]};
})();
