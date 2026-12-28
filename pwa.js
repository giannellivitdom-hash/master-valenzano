// Rende il sito installabile sul telefono (icona "Master Valenzano").
(()=>{
const add=(tag,a)=>{const e=document.createElement(tag);Object.entries(a).forEach(([k,v])=>e.setAttribute(k,v));document.head.append(e)};
add('link',{rel:'manifest',href:'manifest.json'});
add('link',{rel:'apple-touch-icon',href:"data:image/png;base64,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"});
add('meta',{name:'theme-color',content:'#0405c1'});
add('meta',{name:'mobile-web-app-capable',content:'yes'});
add('meta',{name:'apple-mobile-web-app-capable',content:'yes'});
add('meta',{name:'apple-mobile-web-app-title',content:'Master Valenzano'});

// Riquadro "Installa": in basso, non blocca la pagina, "No, grazie" lo chiude per sempre.
const KEY='pwa-no';
const letto=()=>{try{return localStorage.getItem(KEY)}catch(e){return null}};
const ricorda=()=>{try{localStorage.setItem(KEY,'1')}catch(e){}};
if(matchMedia('(display-mode: standalone)').matches||navigator.standalone||letto())return;
let box=null,evento=null;
const chiudi=()=>{if(box){box.remove();box=null}};
function mostra(testo,installa){
 chiudi();
 box=document.createElement('aside');box.setAttribute('aria-label','Installa l’app');
 box.style.cssText='position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));max-width:460px;margin:0 auto;z-index:5;background:var(--card);color:var(--tx);border:1px solid var(--ln);border-left:5px solid var(--ac);border-radius:12px;padding:12px 14px;box-shadow:0 6px 24px rgba(5,10,80,.22)';
 const p=document.createElement('p');p.textContent=testo;p.style.cssText='margin:0 0 8px;line-height:1.4';
 const riga=document.createElement('div');riga.style.cssText='display:flex;gap:10px;justify-content:flex-end';
 const tasto=(t,pieno,f)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=f;
  b.style.cssText='font:inherit;font-weight:700;margin:0;min-height:44px;padding:8px 16px;border-radius:10px;border:2px solid var(--ac);cursor:pointer;background:'+(pieno?'var(--ac)':'transparent')+';color:'+(pieno?'var(--card)':'var(--ac)');riga.append(b)};
 tasto(installa?'No, grazie':'Ho capito',false,()=>{ricorda();chiudi()});
 if(installa)tasto('Installa',true,installa);
 box.append(p,riga);document.body.append(box)}
// Android / Chrome
addEventListener('beforeinstallprompt',e=>{e.preventDefault();evento=e;
 mostra('Metti Master Valenzano tra le app del telefono.',async()=>{chiudi();if(!evento)return;evento.prompt();const r=await evento.userChoice;if(r.outcome!=='accepted')ricorda();evento=null})});
addEventListener('appinstalled',()=>{ricorda();chiudi()});
// iPhone / iPad: l'installazione si fa solo a mano
if(/iPhone|iPad|iPod/.test(navigator.userAgent))setTimeout(()=>mostra('Per avere Master Valenzano tra le app: tocca Condividi, poi “Aggiungi a Home”. Se non trovi la voce, apri il sito in Safari.'),2500);
})();
