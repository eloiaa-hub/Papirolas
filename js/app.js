/* Papirolas · Arranque, pestañas, colores y teclado */
'use strict';
function setTab(t){$$('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.tab===t));$$('.tab').forEach(s=>s.classList.toggle('on',s.id==='tab-'+t));
 if(t==='taller'){tFit();tDraw();}if(t==='figuras'&&V.m)drawStep();}
function redrawAll(){$$('.mcard:not(.ext)').forEach(c=>{const d=MODELOS.find(x=>x.id===c.dataset.id);if(d)c.querySelector('.th').innerHTML=thumbSVG(d);});
 if(V.m&&!V.busy)drawStep();tDraw();buildAprender();if($('#modal3d').style.display==='flex')construir3D();}
function init(){
 traducirDatos();traducirPagina();
 try{const c=JSON.parse(localStorage.getItem('papiro_col')||'null');if(c){COL.front=c.front;COL.back=c.back;$('#colFront').value=c.front;$('#colBack').value=c.back;}}catch(e){}
 const guardaCol=()=>{redrawAll();try{localStorage.setItem('papiro_col',JSON.stringify(COL));}catch(e){}};
 $('#colFront').oninput=()=>{COL.front=$('#colFront').value;guardaCol();};
 $('#colBack').oninput=()=>{COL.back=$('#colBack').value;guardaCol();};
 $$('#nav button').forEach(b=>b.onclick=()=>setTab(b.dataset.tab));
 try{const t=localStorage.getItem('papiro_tema');if(t)document.documentElement.dataset.theme=t;}catch(e){}
 $('#bTema').onclick=()=>{const d=document.documentElement;d.dataset.theme=d.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('papiro_tema',d.dataset.theme);}catch(e){}
  if($('#modal3d').style.display==='flex')colores3D();};
 initIdioma();initVisor();buildAprender();initTaller();initImprimir();initVista3D();
 loadModel(getModel(MODELOS.find(d=>d.id==='vaso')));
 abrirDesdeEnlace();window.addEventListener('hashchange',abrirDesdeEnlace);
 document.addEventListener('keydown',ev=>{
  if(ev.target.tagName==='INPUT'||ev.target.tagName==='TEXTAREA'||ev.target.tagName==='SELECT')return;
  if($('#modal3d').style.display==='flex'){if(ev.key==='Escape')$('#modal3d').style.display='none';if(ev.key==='f'||ev.key==='F')encuadrar3D();return;}
  const tab=$('.tab.on').id;
  if(tab==='tab-figuras')teclasVisor(ev);
  if(tab==='tab-taller')teclasTaller(ev);});
 window.addEventListener('resize',()=>{if(T.view)tDraw();});}
/* enlaces directos (los QR de las fichas): Papirolas.html#fig=grulla  o  #fig=grulla&paso=3 */
function abrirDesdeEnlace(){const h=new URLSearchParams(location.hash.slice(1));const id=h.get('fig');if(!id)return;
 const d=MODELOS.find(x=>x.id===id);if(!d)return;setTab('figuras');loadModel(getModel(d));
 const k=parseInt(h.get('paso'),10);if(k>0){V.k=Math.min(k-1,V.m.steps.length);drawStep();}
 const c=$(`.mcard[data-id="${id}"]`);if(c)c.scrollIntoView({block:'center'});}
/* instalable (PWA): solo funciona servido por web (https), no al abrir el archivo con doble clic */
let avisoInstalar=null;
window.addEventListener('beforeinstallprompt',ev=>{ev.preventDefault();avisoInstalar=ev;$('#bInstalar').hidden=false;});
window.addEventListener('appinstalled',()=>{$('#bInstalar').hidden=true;toast(tr('📲 Papirolas instalado. Ya funciona sin conexión.'));});
function initPWA(){$('#bInstalar').onclick=async()=>{if(!avisoInstalar)return;avisoInstalar.prompt();await avisoInstalar.userChoice;avisoInstalar=null;$('#bInstalar').hidden=true;};
 if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{});}
init();initPWA();
