// Tasti A−, A+ e sole/luna: in fondo al menu (o in fondo alla pagina di prenotazione). La scelta resta sul telefono.
(()=>{
const R=document.documentElement,PASSI=[.9,1,1.15,1.3];
const leggi=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const scrivi=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let z=PASSI.indexOf(+leggi('zoom'));if(z<0)z=1;
let tema=leggi('tema');if(tema)R.dataset.theme=tema;
const scuro=()=>tema?tema==='dark':matchMedia('(prefers-color-scheme: dark)').matches;
const css=document.createElement('style');
css.textContent='.tm{display:flex;gap:6px;justify-content:flex-end;margin:0 auto;padding:8px 12px 0}.tm button{width:40px;height:40px;min-width:0;min-height:0;margin:0;padding:0;border-radius:8px;border:1px solid var(--ln);background:var(--card);color:var(--tx);font:700 15px system-ui,sans-serif;cursor:pointer}.tm button:disabled{opacity:.4}body>#app,body>main{zoom:var(--z,1)}@media print{.tm{display:none}}';
document.head.append(css);
function aggiorna(){
 R.style.setProperty('--z',PASSI[z]);
 document.querySelectorAll('.tm').forEach(d=>{const[meno,piu,luce]=d.children;
  meno.disabled=z===0;piu.disabled=z===PASSI.length-1;
  luce.textContent=scuro()?'☀️':'🌙';luce.setAttribute('aria-label',scuro()?'Tema chiaro':'Tema scuro')})}
function barra(){
 const d=document.createElement('div');d.className='tm';
 const tasto=(t,nome,f)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.setAttribute('aria-label',nome);b.onclick=()=>{f();aggiorna()};d.append(b)};
 tasto('A−','Caratteri più piccoli',()=>{z=Math.max(0,z-1);scrivi('zoom',PASSI[z])});
 tasto('A+','Caratteri più grandi',()=>{z=Math.min(PASSI.length-1,z+1);scrivi('zoom',PASSI[z])});
 tasto('','Tema',()=>{tema=scuro()?'light':'dark';R.dataset.theme=tema;scrivi('tema',tema)});
 return d}
addEventListener('DOMContentLoaded',()=>{
 // con il menu: in fondo al menu; senza menu (prenotazioni): in fondo alla pagina
 const menu=document.querySelector('.drawer'),dove=menu||document.querySelector('main');
 if(dove){const d=barra();d.style.justifyContent=menu?'flex-start':'center';d.style.padding='16px 16px 8px';dove.append(d)}
 aggiorna()});
})();
