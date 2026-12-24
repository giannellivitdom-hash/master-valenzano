(()=>{
const API='https://script.google.com/macros/s/AKfycbz3SVjMh7FujUfkQVukazecmgZveBSDCgOiLcO3YpQigl_eHR7nhFZ8ThtBunw8zYLrkg/exec';
const q=s=>document.querySelector(s);
const nuovo=(tag,testo,f)=>{const e=document.createElement(tag);e.textContent=testo||'';if(f){e.type='button';e.onclick=f}return e};
const css=nuovo('style');document.head.append(css);

// PRENOTAZIONE: solo la stella, accanto al nome
if(q('#who')){
 css.textContent='.riga{display:flex;gap:10px;align-items:center;margin:8px 0 16px}.riga select{flex:1;min-width:0}.riga .stella{min-width:56px;width:56px;min-height:56px;font-size:1.5rem;padding:0;background:var(--card);color:var(--ac)}main h2{margin:22px 0 10px}#meet .mt{margin-bottom:10px}#list>button,main p>button{margin:4px 8px 10px 0}main p{margin:8px 0}';
 const b=[...document.querySelectorAll('button')].find(x=>x.textContent==='★ Gare preferite');
 if(b){const r=nuovo('div');r.className='riga';q('#who').before(r);r.append(q('#who'),b);b.textContent='★';b.className='stella';b.title='Le mie gare preferite';b.setAttribute('aria-label',b.title)}
 return}

// PAGINA PRINCIPALE E PROFILO
css.textContent='#app .box{margin:16px 0}#q{display:block;width:100%;margin:16px 0 12px}.grid{gap:10px}.azioni{display:flex;gap:10px;flex-wrap:wrap;margin:4px 0}.azioni a{flex:1;min-width:140px;margin:0;text-align:center;padding:12px;border:2px solid var(--ac);border-radius:10px;color:var(--ac);text-decoration:none;font-weight:700}.head{margin:10px 0 14px}.mie{display:block;width:100%;margin:0 0 14px}#app .pl{display:block;margin:0 0 14px}';
const TUTTE=['stile libero:50,100,200,400,800,1500','dorso:50,100,200','rana:50,100,200','farfalla:50,100,200','misti:100,200,400'].flatMap(s=>{const[n,d]=s.split(':');return d.split(',').map(x=>x+' '+n)});
const leggiCodice=()=>{try{return localStorage.getItem('codice')||''}catch(e){return''}};
const call=async o=>{const j=await(await fetch(API,{method:'POST',body:JSON.stringify(o)})).json();if(j.errore)throw Error(j.errore);return j};
function apri(nome){
 const o=nuovo('div'),c=nuovo('div'),err=nuovo('p');
 o.style.cssText='position:fixed;inset:0;overflow:auto;background:var(--bg);z-index:40;padding:16px';
 o.append(nuovo('h2','Le mie gare preferite'),nuovo('p',nome),c,err,nuovo('button','Chiudi',()=>o.remove()));
 document.body.append(o);
 const chiedi=()=>{const i=nuovo('input');i.type='password';i.placeholder='Codice di squadra';i.setAttribute('aria-label',i.placeholder);i.style.cssText='width:100%;font:inherit;padding:10px';
  c.replaceChildren(i,nuovo('button','Entra',()=>carica(i.value.trim())))};
 async function carica(code){err.textContent='Attendi…';
  try{const j=await call({azione:'leggi',code});try{localStorage.setItem('codice',code)}catch(e){}
   err.textContent='';const set=new Set((j.preferite||{})[nome]||[]),g=nuovo('div');g.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:10px';
   TUTTE.forEach(x=>{const b=nuovo('button','',()=>{set.has(x)?set.delete(x):set.add(x);segna()});b.className='alt';b.style.margin=0;
    const segna=()=>{const on=set.has(x);b.textContent=(on?'★ ':'')+x;b.setAttribute('aria-pressed',on);b.style.borderWidth=on?'4px':'1px'};segna();g.append(b)});
   c.replaceChildren(g,nuovo('button','Salva preferite',async()=>{err.textContent='Salvo…';try{await call({azione:'preferite',code,atleta:nome,gare:[...set]});err.textContent='✓ Preferite salvate'}catch(e){err.textContent='NON salvato: '+e.message}}))
  }catch(e){err.textContent=e.message;chiedi()}}
 leggiCodice()?carica(leggiCodice()):chiedi()}
const vecchiaHome=home,vecchioProfilo=detail;
home=function(){vecchiaHome();const app=q('#app');
 app.querySelectorAll('p.sub').forEach(p=>{if(p.textContent.startsWith('Risultati e andamento'))p.remove()});
 const az=nuovo('div');az.className='azioni';
 const a=nuovo('a','📝 Prenota le gare');a.href='prenota.html';az.append(a);
 const pr=app.querySelector('a[href="#primati"]');if(pr){pr.textContent='🏆 Primati italiani';pr.className='';az.append(pr)}
 const box=app.querySelector('.box'),foot=app.querySelector('.foot');
 app.querySelector('h1').after(az,q('#q'),q('#grid'));app.append(box,foot)};
detail=function(i){vecchioProfilo(i);const b=nuovo('button','★ Le mie gare preferite',()=>apri(A[i].n));b.className='mie';q('#app .head').after(b)};
route();
})();
