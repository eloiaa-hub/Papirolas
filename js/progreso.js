/* Papirolas · «Mis figuras conseguidas»: el alumno marca las figuras que ya sabe hacer (se guarda en este navegador) */
'use strict';
const HECHAS=new Set();
try{(JSON.parse(localStorage.getItem('papiro_hechas')||'[]')||[]).forEach(id=>HECHAS.add(id));}catch(e){}
function estaHecha(id){return HECHAS.has(id);}
function guardarHechas(){try{localStorage.setItem('papiro_hechas',JSON.stringify([...HECHAS]));}catch(e){}}
function marcarHecha(id,on){if(on===undefined)on=!HECHAS.has(id);if(on)HECHAS.add(id);else HECHAS.delete(id);guardarHechas();pintarProgreso();
 if(on){const d=MODELOS.find(x=>x.id===id);if(d)celebrar(d);}}
function celebrar(d){const niv=d.nivel,del=MODELOS.filter(x=>x.nivel===niv),ok=del.filter(x=>HECHAS.has(x.id)).length;
 const nom=tr(['','fáciles','de nivel medio','avanzadas'][niv]);
 toast(ok===del.length?tr('🏅 ¡Enhorabuena! Ya sabes hacer todas las figuras {0}.',nom):tr('✓ «{0}» conseguida. Llevas {1} de {2} figuras {3}.',d.nombre,ok,del.length,nom));}
function toast(t){let e=$('#toast');if(!e){e=document.createElement('div');e.id='toast';document.body.appendChild(e);}
 e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),3200);}
function pintarProgreso(){
 $$('#lista .mcard:not(.ext)').forEach(c=>{const on=HECHAS.has(c.dataset.id);c.classList.toggle('conseguida',on);const b=c.querySelector('.hecho');if(b){b.classList.toggle('on',on);b.title=on?tr('Conseguida (pulsa para quitar la marca)'):tr('Marcar como conseguida');}});
 const tot=MODELOS.length,ok=MODELOS.filter(d=>HECHAS.has(d.id)).length;
 let h=`<span class="pgTot" title="${tr('Figuras que ya sabes hacer')}">🏆 ${ok}/${tot}</span>`;
 for(const n of [1,2,3]){const del=MODELOS.filter(d=>d.nivel===n),k=del.filter(d=>HECHAS.has(d.id)).length;
  h+=`<span class="pgNiv${k===del.length?' completo':''}" title="${tr(['','Fáciles','Nivel medio','Avanzadas'][n])}: ${k} / ${del.length}"><i>${'★'.repeat(n)}</i><span class="pgBar"><span style="width:${Math.round(100*k/del.length)}%"></span></span></span>`;}
 $('#pgBarra').innerHTML=h;
 if(V.m&&V.m.def&&$('#vHecha')){const id=V.m.def.id,on=HECHAS.has(id);$('#vHecha').hidden=!(MODELOS.some(d=>d.id===id)&&V.k>=V.m.steps.length);
  $('#vHecha').classList.toggle('on',on);$('#vHecha').textContent=on?tr('✓ Conseguida'):tr('☆ ¡La he conseguido!');}
 if(typeof filtrarLista==='function'&&$('#fPend')&&$('#fPend').checked)filtrarLista();}
function initProgreso(){
 $$('#lista .mcard:not(.ext)').forEach(c=>{const b=document.createElement('button');b.className='hecho';b.textContent='✓';
  b.onclick=ev=>{ev.stopPropagation();marcarHecha(c.dataset.id);};c.appendChild(b);});
 $('#fPend').onchange=filtrarLista;
 $('#vHecha').onclick=()=>{if(V.m)marcarHecha(V.m.def.id);};
 $('#pgBarra').onclick=()=>{const ok=HECHAS.size;if(!ok){toast(tr('Marca con ✓ las figuras que ya sabes hacer.'));return;}
  if(confirm(tr('Llevas {0} figuras conseguidas en este navegador.',ok)+'\n\n'+tr('¿Quieres borrar todas las marcas y empezar de cero?'))){HECHAS.clear();guardarHechas();pintarProgreso();filtrarLista();}};
 pintarProgreso();}
