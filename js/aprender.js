/* Papirolas · Pestaña Aprender: símbolos y pliegues básicos animados */
'use strict';
/* ======================= APRENDER ======================= */
function buildAprender(){
 const sim=[
  ['Pliegue valle','Dobla hacia ti.',sw=>`<line x1="10" y1="45" x2="110" y2="45" stroke="#1d6fb8" stroke-width="2.5" stroke-dasharray="7 5"/>`+arrowSVG([60,78],[60,14],1.3,'valle')],
  ['Pliegue monte','Dobla hacia atrás.',sw=>`<line x1="10" y1="45" x2="110" y2="45" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="9 3 2 3"/>`+arrowSVG([60,78],[60,14],1.3,'monte')],
  ['Marcar y desdoblar','Dobla, marca y abre.',sw=>`<line x1="10" y1="45" x2="110" y2="45" stroke="#1d6fb8" stroke-width="2.5" stroke-dasharray="7 5"/>`+arrowSVG([60,80],[60,14],1.3,'marcar')],
  ['Marca ya hecha','Línea fina: pliegue marcado antes.',sw=>`<rect x="20" y="10" width="80" height="70" fill="#fbf7ee" stroke="#3b342e"/><line x1="20" y1="45" x2="100" y2="45" stroke="#999" stroke-width="1.3" stroke-dasharray="4 3"/>`],
  ['Dar la vuelta','Gira el papel como una tortilla.',sw=>`<text x="60" y="58" font-size="40" text-anchor="middle" fill="#2f6f73">⟲</text>`],
  ['Girar el modelo','Gira en el plano de la mesa.',sw=>`<text x="60" y="58" font-size="40" text-anchor="middle" fill="#2f6f73">⟳</text><text x="92" y="30" font-size="13" fill="#2f6f73">90°</text>`],
  ['Cortar','Solo en algunas figuras.',sw=>`<line x1="10" y1="45" x2="110" y2="45" stroke="#444" stroke-width="2.5"/><text x="22" y="38" font-size="22">✂</text>`]];
 $('#simbolos').innerHTML=sim.map(s=>`<div class="tarj"><div class="simb"><svg viewBox="0 0 120 90">${s[2]()}</svg></div><h4 style="margin-top:8px">${tr(s[0])}</h4><p>${tr(s[1])}</p></div>`).join('');
 $('#demos').innerHTML=DEMOS.map(d=>`<div class="tarj"><div class="mini" data-id="${d.id}"></div><h4 style="margin-top:8px">${esc(d.nombre)}</h4><p>${esc(d.texto)}</p></div>`).join('');
 let sec=$('#secMates');if(!sec){sec=document.createElement('div');sec.id='secMates';$('#docAprender').appendChild(sec);}
 sec.innerHTML=`<h2>📐 ${tr('Matemáticas con papiroflexia: actividades')}</h2><p>${tr('Pulsa cada dibujo para ver el pliegue. Hazlo con papel, responde a la pregunta y comprueba la solución.')}</p><div class="rejilla mates">`+
  MATES.map(d=>`<div class="tarj"><div class="mini" data-id="${d.id}"></div><h4 style="margin-top:8px">${esc(tr(d.nombre))}</h4><p>${esc(tr(d.texto))}</p><p class="preg">❓ ${esc(tr(d.pregunta))}</p><details><summary>${tr('Ver la solución')}</summary><p>${esc(tr(d.solucion))}</p></details></div>`).join('')+'</div>';
 $$('.mini').forEach(el=>{const d=DEMOS.concat(MATES).find(x=>x.id===el.dataset.id);const m=buildModel(d);let busy=false;
  const opt={invert:d.cara==='blanco',marcas:true};
  let gv=[];m.states.forEach((s,i)=>gv=gv.concat(statePts(s),annArrows(m.steps[i])));const view=fitView(gv,.1);
  const first=()=>{const st=m.states[m.steps.length-1];const last=m.steps[m.steps.length-1];
   el.innerHTML=svgOf(view,itemsStatic(st),Object.assign({},opt,{extra:sw=>last.ops.map(o=>annotSVG(o.r,o.before,view,sw)).join('')}))+`<span class="tag">${tr('▶ Ver')}</span>`;};
  first();
  el.onclick=async()=>{if(busy)return;busy=true;
   for(const step of m.steps)for(const op of step.ops){el.innerHTML=svgOf(view,itemsStatic(op.before),Object.assign({},opt,{extra:sw=>annotSVG(op.r,op.before,view,sw)}));
    await new Promise(r=>setTimeout(r,450));await animateOp(el,op,view,view,opt,.9);await new Promise(r=>setTimeout(r,250));}
   el.innerHTML=svgOf(view,itemsStatic(m.states[m.states.length-1]),Object.assign({},opt,{extra:sw=>d.punto?`<circle cx="${d.punto[0]}" cy="${d.punto[1]}" r="${sw*3.5}" fill="#e0262b" stroke="#fff" stroke-width="${sw}"/>`:''}))+`<span class="tag">${tr('↺ Otra vez')}</span>`;busy=false;
   setTimeout(()=>{if(!busy)first();},d.punto?8000:3500);};});}

