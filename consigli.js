(()=>{
const SOGLIE=d=>d<=50?50:d<=100?90:d<=200?120:Infinity; // minuti di recupero dopo 50, 100, 200; dai 400 in su nient'altro nello stesso turno
const MIN={newyear2027:{'400 stile libero':11,'100 farfalla':10,'50 dorso':12,'100 rana':30,'50 stile libero':21,'50 farfalla':6,'100 dorso':20,'50 rana':18,'100 stile libero':35,'100 misti':25}};
const STD={50:15,100:20,200:25,400:20,800:40,1500:60};
const TUTTE=['stile libero:50,100,200,400,800,1500','dorso:50,100,200','rana:50,100,200','farfalla:50,100,200','misti:100,200,400'].flatMap(s=>{const[n,d]=s.split(':');return d.split(',').map(x=>x+' '+n)});
let P=null,chi=false,prima=null,nota='';
const F=()=>new Set(P&&P[me]||[]);
const btn=(t,f)=>{const b=el('button',t);b.type='button';b.onclick=f;return b};
const pref=btn('★ Gare preferite',apri),auto=btn('Scegli per me',scegli),info=el('p','');
auto.style.cssText='font-size:14px;padding:6px 12px';
function punti(x){
 const [d,...n]=x.split(' '),s={'stile libero':'SL',dorso:'DO',rana:'RA',farfalla:'FA',misti:'MI'}[n.join(' ')];
 const i=A.findIndex(a=>a.n===me);
 const r=R.filter(r=>r[0]===i&&(r[2]===s+d||(s==='MI'&&r[2]==='MX'+d))&&M[r[1]].v==m.vasca&&r[3]>0).sort((a,b)=>M[a[1]].d.localeCompare(M[b[1]].d));
 let p=.5;const u=r[r.length-1];
 if(r.length>1&&Date.now()-new Date(M[u[1]].d)<365*864e5){const g=u[3]/Math.min(...r.map(y=>y[3]))-1;p=g<=.01?1:g<=.03?.7:.3}
 return p+r.length/1000;
}
function recupero(sel){return m.turni.every(t=>{let ora=0,ult=null;return t.gare.every(x=>{const d=parseInt(x),dur=(MIN[m.id]||{})[x]||STD[d]||20,meta=ora+dur/2;ora+=dur;
 if(!sel.includes(x))return true;const ok=!ult||meta-ult.meta>=SOGLIE(ult.d);ult={meta,d};return ok})})}
function migliore(c){let top=[],val=-1;
 const va=(i,sel)=>{if(i===c.length){const v=sel.length*100+sel.reduce((s,x)=>s+punti(x),0);if(v>val){val=v;top=sel}return}
  va(i+1,sel);const n=[...sel,c[i]];
  if(n.length<=m.max&&(!m.maxTurno||m.turni.every(t=>n.filter(x=>t.gare.includes(x)).length<=m.maxTurno))&&recupero(n))va(i+1,n)};
 va(0,[]);return top}
function scegli(){const g=bozza();
 if(prima){g.splice(0,g.length,...prima);prima=null;nota='';return draw()}
 if(!F().size)return apri();
 const c=m.turni.flatMap(t=>t.gare).filter(x=>F().has(x));
 if(!c.length){nota='Nessuna delle tue preferite è in questo meeting.';return draw()}
 const s=migliore(c);prima=[...g];g.splice(0,g.length,...s,...g.filter(isS));
 nota='Scelte '+s.length+' gare tra le tue preferite. Controlla e premi Salva.';draw()}
function apri(){const set=F(),o=el('div','');
 o.style.cssText='position:fixed;inset:0;overflow:auto;background:var(--bg);color:var(--tx);padding:16px;z-index:99';
 const G=el('div','');G.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0';
 TUTTE.forEach(x=>{const b=btn('',()=>{set.has(x)?set.delete(x):set.add(x);segna()}),segna=()=>{const on=set.has(x);b.textContent=(on?'★ ':'')+x;b.setAttribute('aria-pressed',on);b.style.cssText='min-height:48px;margin:0;border:'+(on?'3px':'1px')+' solid currentColor'};segna();G.append(b)});
 const err=el('p','');
 const tasti=el('div','');tasti.style.cssText='display:flex;flex-direction:column;gap:12px;margin-top:8px';
 o.append(el('h2','Gare preferite di '+me),el('p','Tocca le gare che ti piacciono.'),G,err,tasti);
 tasti.append(btn('Salva preferite',async()=>{const gare=[...set];err.textContent='Salvo…';try{await call({azione:'preferite',atleta:me,gare});P[me]=gare;o.remove();prima=null;nota='Preferite salvate.';draw()}catch(e){err.textContent='NON salvato: '+e.message}}),
  btn('Chiudi senza salvare',()=>o.remove()));
 document.body.append(o)}
$('who').after(pref);$('list').before(auto,info);
let chiave='';const base=draw;
draw=function(){base();
 const k=me+'|'+(m&&m.id);if(k!==chiave){chiave=k;prima=null;nota=''}
 P=window.PREF||null;
 pref.hidden=auto.hidden=info.hidden=!me||!P;if(pref.hidden)return;
 auto.disabled=m.chiusa;auto.textContent=prima?'Annulla scelta automatica':'Scegli per me';info.textContent=nota;
 const f=F();$('list').querySelectorAll('.r b').forEach(b=>{if(f.has(b.textContent))b.textContent='★ '+b.textContent})};
})();
