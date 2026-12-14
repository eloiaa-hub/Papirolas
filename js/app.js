/* Papirolas · Arranque, pestañas, colores y teclado */
'use strict';
function setTab(t){$$('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.tab===t));$$('.tab').forEach(s=>s.classList.toggle('on',s.id==='tab-'+t));
 if(t==='taller'){tFit();tDraw();}if(t==='figuras'&&V.m)drawStep();}
function redrawAll(){$$('.mcard').forEach(c=>{const d=MODELOS.find(x=>x.id===c.dataset.id);if(d)c.querySelector('.th').innerHTML=thumbSVG(d);});
 if(V.m&&!V.busy)drawStep();tDraw();buildAprender();if($('#modal3d').style.display==='flex')dibujar3D();}
function init(){
 try{const c=JSON.parse(localStorage.getItem('papiro_col')||'null');if(c){COL.front=c.front;COL.back=c.back;$('#colFront').value=c.front;$('#colBack').value=c.back;}}catch(e){}
 const guardaCol=()=>{redrawAll();try{localStorage.setItem('papiro_col',JSON.stringify(COL));}catch(e){}};
 $('#colFront').oninput=()=>{COL.front=$('#colFront').value;guardaCol();};
 $('#colBack').oninput=()=>{COL.back=$('#colBack').value;guardaCol();};
 $$('#nav button').forEach(b=>b.onclick=()=>setTab(b.dataset.tab));
 initVisor();buildAprender();initTaller();initImprimir();initVista3D();
 loadModel(getModel(MODELOS.find(d=>d.id==='vaso')));
 document.addEventListener('keydown',ev=>{
  if(ev.target.tagName==='INPUT'||ev.target.tagName==='TEXTAREA'||ev.target.tagName==='SELECT')return;
  if($('#modal3d').style.display==='flex'){if(ev.key==='Escape')$('#modal3d').style.display='none';return;}
  const tab=$('.tab.on').id;
  if(tab==='tab-figuras')teclasVisor(ev);
  if(tab==='tab-taller')teclasTaller(ev);});
 window.addEventListener('resize',()=>{if(T.view)tDraw();});}
init();
