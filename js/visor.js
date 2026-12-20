/* Papirolas · Visor de figuras paso a paso (modo clase, voz y gestos táctiles) */
'use strict';
const V={m:null,k:0,busy:false,auto:false,speed:1,cache:{},voz:false,clase:false};
function getModel(def){if(!V.cache[def.id])V.cache[def.id]=buildModel(def);return V.cache[def.id];}
function viewFor(m,k){
 if(!$('#vZoom').checked){if(!m._gv){let pts=[];m.states.forEach((s,i)=>{pts=pts.concat(statePts(s),annArrows(m.steps[i]));});m._gv=fitView(pts,.08);}return m._gv;}
 return fitView(statePts(m.states[k]).concat(annArrows(m.steps[k])));}
function optFor(m){return {invert:m.def.cara==='blanco',marcas:$('#vMarcas').checked};}

/* ---- voz (síntesis del navegador; funciona sin internet si el sistema tiene voces en español) ---- */
let vozES=null;
function cargarVoz(){if(!('speechSynthesis' in window))return;const vs=speechSynthesis.getVoices();
 const L={es:['es-ES','es'],va:['ca-ES','ca'],en:['en-GB','en']}[LANG];vozES=vs.find(v=>v.lang.replace('_','-').toLowerCase().startsWith(L[0].toLowerCase()))||vs.find(v=>v.lang.toLowerCase().startsWith(L[1]))||null;}
if('speechSynthesis' in window){cargarVoz();speechSynthesis.onvoiceschanged=cargarVoz;}
function hablar(txt){if(!V.voz||!('speechSynthesis' in window))return;speechSynthesis.cancel();
 const u=new SpeechSynthesisUtterance(txt.replace(/[⟲⟳★☆✔💡]/g,''));u.lang={es:'es-ES',va:'ca-ES',en:'en-GB'}[LANG];if(vozES)u.voice=vozES;u.rate=.95;speechSynthesis.speak(u);}

function drawStep(){const m=V.m,k=V.k,n=m.steps.length,el=$('#vSvg'),view=viewFor(m,k),opt=optFor(m);
 const st=m.states[k];let decir='';
 if(k<n){const step=m.steps[k];
  opt.extra=sw=>{let s='';for(const o of step.ops)s+=annotSVG(o.r,o.before,view,sw);return s;};
  el.innerHTML=svgOf(view,itemsStatic(st),opt);
  $('#vNum').textContent=tr('Paso {0} de {1}',k+1,n);
  $('#vTxt').innerHTML=esc(step.txt)+(step.tip?`<small>💡 ${esc(step.tip)}</small>`:'')+(k===0&&m.def.desc?`<small>${esc(m.def.desc)}</small>`:'');
  $('#vPlay').textContent=tr('▶ Doblar');decir=tr('Paso {0}.',k+1)+' '+step.txt+(step.tip?'. '+tr('Consejo:')+' '+step.tip:'');}
 else{const deco=decoOf(m.def,st);
  opt.extra=sw=>decoSVG(deco,sw);el.innerHTML=svgOf(view,itemsStatic(st),opt);
  $('#vNum').textContent=tr('¡Terminado!');$('#vTxt').innerHTML=esc(m.def.fin||tr('¡Figura terminada!'));$('#vPlay').textContent=tr('↺ Otra vez');decir=tr('Terminado.')+' '+(m.def.fin||'');}
 $('#vAnt').disabled=k===0;
 if($('#vHecha')){const real=MODELOS.some(d=>d.id===m.def.id);$('#vHecha').hidden=!(real&&k>=n);if(real&&k>=n)pintarProgreso();}
 $$('#vDots i').forEach((d,i)=>{d.className=i<k?'hecho':i===k?'on':'';});
 hablar(decir);}
async function playStep(){const m=V.m;if(V.busy)return;
 if(V.k>=m.steps.length){V.k=0;drawStep();return;}
 V.busy=true;const k=V.k,step=m.steps[k],opt=optFor(m),el=$('#vSvg');
 for(let i=0;i<step.ops.length;i++){const op=step.ops[i];
  const vF=i===0?viewFor(m,k):($('#vZoom').checked?fitView(statePts(op.before)):viewFor(m,k));
  const vT=i===step.ops.length-1?viewFor(m,k+1):($('#vZoom').checked?fitView(statePts(op.after)):viewFor(m,k));
  await animateOp(el,op,vF,vT,opt,V.speed);
  if(i<step.ops.length-1)await new Promise(r=>setTimeout(r,180/V.speed));}
 V.k=k+1;V.busy=false;drawStep();
 if(V.auto){if(V.k<m.steps.length)setTimeout(()=>{if(V.auto)playStep();},(V.voz?2600:650)/V.speed);else pararAuto();}}
function pararAuto(){V.auto=false;$('#vAuto').textContent=tr('⏵⏵ Todo seguido');}
function anterior(){if(V.busy||V.k===0)return;pararAuto();V.k--;drawStep();}
function loadModel(m){V.m=m;V.k=0;pararAuto();
 $('#vTitulo').textContent=m.def.nombre;$('#vAutor').textContent=tr('Diseño:')+' '+(m.def.autor||tr(m.def.id==='taller'?'tuyo':'tradicional'));$('#vNivel').textContent=m.def.nivel?'★'.repeat(m.def.nivel)+'☆'.repeat(3-m.def.nivel):'';
 $('#vDots').innerHTML=m.steps.map((s,i)=>`<i title="${tr('Paso {0}',i+1)}"></i>`).join('')+`<i title="${tr('Resultado')}"></i>`;
 $$('#vDots i').forEach((d,i)=>d.onclick=()=>{if(V.busy)return;pararAuto();V.k=i;drawStep();});
 $$('.mcard').forEach(c=>c.classList.toggle('on',c.dataset.id===m.def.id));drawStep();}
function thumbSVG(def){const m=getModel(def),st=m.states[m.states.length-1];const view=fitView(statePts(st),.08);
 const deco=decoOf(def,st);return svgOf(view,itemsStatic(st),{invert:def.cara==='blanco',marcas:false,extra:sw=>decoSVG(deco,sw)});}
const GRUPOS=['Preparar el papel','Bases','Figuras fáciles','Clásicas','Figuras avanzadas','Modulares y 3D'];
function buildList(){let h='',g='';
 const lista=MODELOS.slice().sort((a,b)=>GRUPOS.indexOf(a.grupo)-GRUPOS.indexOf(b.grupo));
 for(const d of lista){if(d.grupo!==g){g=d.grupo;h+=`<h4 data-g="${esc(g)}">${esc(tr(g))}</h4>`;}
  const mt=metaDe(d);
  h+=`<div class="mcard" data-id="${d.id}" data-g="${esc(g)}"><div class="th"></div><div class="mtx"><b>${esc(d.nombre)}</b><span><span class="estrellas">${'★'.repeat(d.nivel)}</span> · ${tr('{0} pasos',d.pasos.length)} · ${mt.min} min${mt.pap>1?' · '+tr('{0} papeles',mt.pap):''}</span></div></div>`;}
 h+=`<h4 data-g="nk">${tr('Diseños de Jo Nakashima')} <span style="text-transform:none;letter-spacing:0">${tr('(en su web)')}</span></h4><p class="extNota" data-g="nk">${tr('Diagramas de Jo Nakashima, que se abren en <b>jonakashima.com.br</b>. Son diseños suyos: cítalo al doblarlos.')}</p>`;
 NAKASHIMA.forEach((n,i)=>{h+=`<a class="mcard ext" data-nk="${i}" data-g="nk" href="${n.url}" target="_blank" rel="noopener" title="${tr('Abrir el diagrama en la web de Jo Nakashima')}"><div class="th ext">↗</div><div class="mtx"><b>${esc(n.es)}</b><span>${LANG==='en'?'':esc(n.en)}${n.nivel?(LANG==='en'?'':' · ')+esc(tr(n.nivel)):''}<br>${tr('Diseño:')} Jo Nakashima</span></div></a>`;});
 h+=`<p class="vacio" hidden>${tr('Ninguna figura cumple los filtros.')}</p>`;
 $('#lista').innerHTML=h;
 $$('.mcard:not(.ext)').forEach(c=>{const d=MODELOS.find(x=>x.id===c.dataset.id);c.querySelector('.th').innerHTML=thumbSVG(d);c.onclick=ev=>{if(ev.target.closest('.hecho'))return;if(V.busy)return;loadModel(getModel(d));};});
 filtrarLista();}
/* ---- buscador y filtros ---- */
function filtrosActivos(){return {q:plano($('#fBusca').value.trim()),niv:$('#fNivel').value,base:$('#fBase').value,t:$('#fTiempo').value,pap:$('#fPap').value,pend:$('#fPend')?$('#fPend').checked:false};}
function pasaFiltro(d,F){const mt=metaDe(d);
 if(F.niv&&d.nivel!==+F.niv)return false;
 if(F.base&&mt.b!==F.base)return false;
 if(F.t){const t=+F.t;if(t===99?mt.min<=15:mt.min>t)return false;}
 if(F.pap&&(F.pap==='1'?mt.pap!==1:mt.pap<2))return false;
 if(F.pend&&typeof estaHecha==='function'&&estaHecha(d.id))return false;
 if(F.q){const txt=plano([d.nombre,d.desc,d.grupo,tr(d.grupo),BASES_T[mt.b],tr(BASES_T[mt.b]),mt.kw,d.autor].join(' '));if(!F.q.split(/\s+/).every(w=>txt.includes(w)))return false;}
 return true;}
function filtrarLista(){if(!$('#fBusca'))return;const F=filtrosActivos();let n=0,tot=0;const vis={};
 $$('#lista .mcard:not(.ext)').forEach(c=>{const d=MODELOS.find(x=>x.id===c.dataset.id);tot++;const ok=pasaFiltro(d,F);c.hidden=!ok;if(ok){n++;vis[c.dataset.g]=1;}});
 const soloTexto=!F.base&&!F.t&&!F.pap&&!F.pend;
 $$('#lista .mcard.ext').forEach(c=>{const k=NAKASHIMA[+c.dataset.nk];tot++;let ok=soloTexto;
  if(ok&&F.niv)ok=nivelNk(k.nivel)===+F.niv;
  if(ok&&F.q){const txt=plano(k.es+' '+k.en+' '+k.nivel+' jo nakashima');ok=F.q.split(/\s+/).every(w=>txt.includes(w));}
  c.hidden=!ok;if(ok){n++;vis.nk=1;}});
 $$('#lista h4,#lista .extNota').forEach(e=>e.hidden=!vis[e.dataset.g]);
 const activo=!!(F.q||F.niv||F.base||F.t||F.pap||F.pend);
 $('#filtros').classList.toggle('activo',activo);
 $('#fCuenta').textContent=activo?tr('{0} de {1} figuras',n,tot):tr('{0} figuras',tot);
 $('#lista .vacio').hidden=n>0;}
function initFiltros(){
 const usadas=new Set(MODELOS.map(d=>metaDe(d).b));
 $('#fBase').innerHTML=`<option value="">${tr('Todas las bases')}</option>`+Object.keys(BASES_T).filter(k=>usadas.has(k)).map(k=>`<option value="${k}">${esc(tr(BASES_T[k]))}</option>`).join('');
 ['#fBusca','#fNivel','#fBase','#fTiempo','#fPap'].forEach(s=>$(s).addEventListener(s==='#fBusca'?'input':'change',filtrarLista));
 $('#fBusca').addEventListener('keydown',ev=>{if(ev.key==='Escape'){$('#fBusca').value='';filtrarLista();$('#fBusca').blur();}
  if(ev.key==='Enter'){const c=$('#lista .mcard:not(.ext):not([hidden])');if(c)c.click();}});
 $('#fLimpiar').onclick=()=>{$('#fBusca').value='';['#fNivel','#fBase','#fTiempo','#fPap'].forEach(s=>$(s).value='');if($('#fPend'))$('#fPend').checked=false;filtrarLista();};}
function leyenda(){const mk=(k,txt)=>{const E=ESTILO[k];return `<span><svg width="34" height="10"><line x1="1" y1="5" x2="33" y2="5" stroke="${E.c}" stroke-width="2" stroke-dasharray="${E.d.map(v=>v*1.3).join(' ')}"/></svg> ${txt}</span>`;};
 $('#leyenda').innerHTML=mk('valle',tr('Valle'))+mk('monte',tr('Monte'))+mk('cortar',tr('Corte'));}

/* ---- modo clase (pizarra digital / proyector) ---- */
function modoClase(on){V.clase=on;document.body.classList.toggle('clase',on);
 if(on){const d=document.documentElement;if(d.requestFullscreen&&!document.fullscreenElement)d.requestFullscreen().catch(()=>{});}
 else if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen().catch(()=>{});
 setTimeout(()=>{if(V.m&&!V.busy)drawStep();},120);}

function initVisor(){
 initFiltros();buildList();initProgreso();leyenda();initTamano();initFoto();
 $('#vPlay').onclick=()=>{pararAuto();playStep();};
 $('#vAnt').onclick=anterior;
 $('#vIni').onclick=()=>{if(V.busy)return;pararAuto();V.k=0;drawStep();};
 $('#vAuto').onclick=()=>{if(V.auto){pararAuto();return;}
  V.auto=true;$('#vAuto').textContent=tr('⏸ Parar');if(V.k>=V.m.steps.length){V.k=0;drawStep();}setTimeout(playStep,300);};
 $('#vVel').oninput=()=>V.speed=+$('#vVel').value;
 $('#vZoom').onchange=()=>drawStep();$('#vMarcas').onchange=()=>drawStep();
 $('#vPrint').onclick=ev=>{ev.stopPropagation();$('#menuTam').style.display='none';abrirMenuImprimir(V.m,ev.currentTarget);};
 $('#v3d').onclick=()=>abrir3D(V.m);
 $('#vClase').onclick=()=>modoClase(true);$('#vSalirClase').onclick=()=>modoClase(false);
 document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&V.clase)modoClase(false);});
 $('#vVoz').onclick=()=>{V.voz=!V.voz;$('#vVoz').classList.toggle('on',V.voz);$('#vVoz').textContent=V.voz?tr('🔊 Voz activada'):tr('🔈 Leer en voz alta');
  if(!('speechSynthesis' in window)){alert(tr('Este navegador no permite leer en voz alta.'));V.voz=false;return;}
  if(V.voz)drawStep();else speechSynthesis.cancel();};
 $('#vTaller').onclick=()=>{if(V.busy)return;const m=V.m;$('#tCara').value=m.def.cara==='blanco'?'blanco':'color';
  const k=Math.min(V.k,m.states.length-1);tNuevo(m.states[k],m.def.nombre);setTab('taller');
  $('#tMsg').innerHTML=tr('Continúas <b>{0}</b> desde el paso {1}.',esc(m.def.nombre),k+1)+' '+$('#tMsg').innerHTML;};
 /* gestos: deslizar para cambiar de paso; en modo clase, tocar avanza */
 const el=$('#vSvg');let x0=null,y0=null;
 el.addEventListener('pointerdown',ev=>{x0=ev.clientX;y0=ev.clientY;});
 el.addEventListener('pointerup',ev=>{if(x0==null)return;const dx=ev.clientX-x0,dy=ev.clientY-y0;x0=null;
  if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)){if(dx<0){pararAuto();playStep();}else anterior();}
  else if(V.clase&&Math.abs(dx)<10&&Math.abs(dy)<10){pararAuto();playStep();}});}
function teclasVisor(ev){
 if(['ArrowRight',' ','PageDown','Enter'].includes(ev.key)){ev.preventDefault();pararAuto();playStep();}
 else if(['ArrowLeft','PageUp','Backspace'].includes(ev.key)){ev.preventDefault();anterior();}
 else if(ev.key==='Home'){$('#vIni').click();}
 else if(ev.key==='/'){ev.preventDefault();$('#fBusca').focus();}
 else if(ev.key==='Escape'&&V.clase)modoClase(false);}
