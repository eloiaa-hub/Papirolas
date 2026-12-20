/* Papirolas · Calculadora de tamaño: con qué papel sale qué figura, y qué papel hace falta para un tamaño */
'use strict';
/* medidas a mano para figuras que terminan en 3D (en unidades del lado del papel): [ancho, fondo, alto, texto] */
const MEDIDA_3D={masu:[.354,.354,.177,'caja'],vaso:[.586,.3,.414,'vaso abierto']};
function medidaFigura(m){const id=m.def.id;
 if(MEDIDA_3D[id]){const q=MEDIDA_3D[id];return {w:q[0],h:q[2],f:q[1],txt:tr(q[3])};}
 if(m._med)return m._med;
 const pts=statePts(m.states[m.states.length-1]);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
 for(const p of pts){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);}
 const w0=m.def.papel?m.def.papel.w:m.states[0].w;
 return m._med={w:(x1-x0)/w0,h:(y1-y0)/w0,txt:''};}
function esRect(m){const p=m.def.papel||{w:m.states[0].w,h:m.states[0].h};return Math.abs(p.w-p.h)>1e-6?p.h/p.w:0;}
const PAPELES_CUAD=[[7.5,'Papel de origami pequeño (7,5 cm)'],[15,'Papel de origami (15 × 15 cm)'],[20,'Papel de origami grande (20 cm)'],[21,'Cuadrado sacado de un A4 (21 cm)'],[29.7,'Cuadrado sacado de un A3 (29,7 cm)']];
const PAPELES_RECT=[[14.8,'Folio A5 (14,8 × 21 cm)'],[21,'Folio A4 (21 × 29,7 cm)'],[29.7,'Folio A3 (29,7 × 42 cm)'],[42,'Hoja de periódico grande (≈ 42 cm de ancho)']];
const cm=v=>numLoc(Math.round(v*10)/10)+' cm';
function abrirTamano(m,btn){const pop=$('#menuTam'),r=btn.getBoundingClientRect(),ratio=esRect(m);
 const lista=ratio?PAPELES_RECT:PAPELES_CUAD;
 $('#tzPapel').innerHTML=lista.map(([v,t])=>`<option value="${v}"${(v===15||(ratio&&v===21))?' selected':''}>${tr(t)}</option>`).join('')+`<option value="otro">${tr('Otra medida…')}</option>`;
 $('#tzLadoTxt').textContent=ratio?tr('Ancho del folio'):tr('Lado del cuadrado');
 $('#tzLado').value=ratio?21:15;$('#tzLadoBox').hidden=true;
 pop.dataset.id=m.def.id;TZ.m=m;calcTamano();
 pop.style.display='block';const pw=pop.offsetWidth;pop.style.left=Math.max(8,Math.min(window.innerWidth-pw-8,r.right-pw))+'px';pop.style.top=(r.bottom+6)+'px';}
const TZ={m:null};
function calcTamano(){const m=TZ.m;if(!m)return;const md=medidaFigura(m),ratio=esRect(m);
 const v=$('#tzPapel').value;$('#tzLadoBox').hidden=v!=='otro';const L=v==='otro'?Math.max(1,+$('#tzLado').value||15):+v;
 const papel=ratio?`${cm(L)} × ${cm(L*ratio)}`:`${cm(L)} × ${cm(L)}`;
 let res=md.f!==undefined?tr('<b class="tzBig">{0}</b> de base y <b>{1}</b> de alto ({2})',cm(md.w*L)+' × '+cm(md.f*L),cm(md.h*L),md.txt)
  :`<b class="tzBig">${cm(md.w*L)} × ${cm(md.h*L)}</b> `+tr('(ancho × alto, con la figura plana)');
 $('#tzRes').innerHTML=tr('Con un papel de {0}, «{1}» mide unos:',papel,esc(m.def.nombre))+'<br>'+res;
 const Q=Math.max(1,+$('#tzQuiero').value||10),mayor=Math.max(md.w,md.h,md.f||0);
 const need=Q/mayor;$('#tzNec').innerHTML=tr('Necesitas un papel de <b>{0}</b>',ratio?cm(need)+' × '+cm(need*ratio):cm(need)+' × '+cm(need))+
  (need>60?' <small>'+tr('(¡muy grande: une varias hojas o usa papel de embalar!)')+'</small>':need<5?' <small>'+tr('(muy pequeño: difícil de doblar)')+'</small>':'');
 $('#tzEsc').textContent=ratio?tr('La figura mide {0} % del ancho del folio.',Math.round(mayor*100)):tr('La figura mide {0} % del lado del papel.',Math.round(mayor*100));}
function initTamano(){$('#menuTam').addEventListener('click',ev=>ev.stopPropagation());
 document.addEventListener('click',()=>{$('#menuTam').style.display='none';});
 ['#tzPapel','#tzLado','#tzQuiero'].forEach(s=>$(s).addEventListener('input',calcTamano));
 $('#vTam').onclick=ev=>{ev.stopPropagation();cerrarMenuImprimir();abrirTamano(V.m,ev.currentTarget);};}
