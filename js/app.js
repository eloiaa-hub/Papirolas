/* Papirolas · Dibujo, visor de figuras, Aprender y Taller libre */
'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const COL={front:'#e4572e',back:'#fbf7ee'};
const f4=v=>(+v).toFixed(4), pstr=q=>q.map(p=>f4(p[0])+','+f4(p[1])).join(' ');
function hex2rgb(h){h=h.replace('#','');return [parseInt(h.substr(0,2),16),parseInt(h.substr(2,2),16),parseInt(h.substr(4,2),16)];}
function mix(h1,h2,k){const a=hex2rgb(h1),b=hex2rgb(h2);return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*k).toString(16).padStart(2,'0')).join('');}
function fillOf(sgn,opt){const front=sgn>0;const color=opt.invert?!front:front;return color?COL.front:COL.back;}
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;

/* -------- vistas (viewBox) -------- */
function boxOfPts(pts){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of pts){x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1]);}return {x0,y0,x1,y1};}
function statePts(st){const o=[];for(const f of st.faces)for(const p of curPoly(f))o.push(p);return o;}
function arrowPts(a){if(!a)return [];const [p0,p1]=a,L=dist(p0,p1),d=nrm(sub(p1,p0)),n=[-d[1],d[0]];return [p0,p1,add(mid(p0,p1),mulS(n,L*.16))];}
function fitView(pts,pad){const b=boxOfPts(pts);let w=b.x1-b.x0,h=b.y1-b.y0;const m=Math.max(w,h,.2)*(pad||.12);
 w+=2*m;h+=2*m;const minS=.35;if(w<minS){m2(minS-w,'x');}if(h<minS){m2(minS-h,'y');}
 function m2(d,k){if(k==='x'){b.x0-=d/2;w+=d;}else{b.y0-=d/2;h+=d;}}
 return [b.x0-m,b.y0-m,w,h];}
const lerpV=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);

/* -------- elementos dibujables -------- */
function crSegs(f,creases,map){const out=[];for(const c of creases){const cl=segClip(c[0],c[1],f.o);if(cl){let a=ap(f.M,cl[0]),b=ap(f.M,cl[1]);if(map){a=map(a);b=map(b);}out.push([a,b]);}}return out;}
function itemsStatic(st){return st.faces.slice().sort((a,b)=>a.z-b.z).map(f=>({pts:curPoly(f),sgn:Math.sign(detM(f.M)),cr:crSegs(f,st.creases)}));}
function itemsAnim(an,t){
 if(an.type==='girar'){const c=Math.cos(Math.PI*t),s=Math.sin(Math.PI*t);
  const map=p=>[an.cx+(p[0]-an.cx)*c,p[1]-(p[0]-an.cx)*s*.12];
  const it=an.faces.map(f=>({z:f.z,pts:curPoly(f).map(map),sgn:Math.sign(detM(f.M))*(c>=0?1:-1),shade:.3*(1-Math.abs(c)),cr:crSegs(f,an.creases,map)}));
  it.sort((a,b)=>c>=0?a.z-b.z:b.z-a.z);return it;}
 if(an.type==='rotar'){const R=rotAbout(an.ang*t,an.c);
  return an.faces.slice().sort((a,b)=>a.z-b.z).map(f=>({pts:curPoly(f).map(p=>ap(R,p)),sgn:Math.sign(detM(f.M)),cr:crSegs(f,an.creases,p=>ap(R,p))}));}
 const keep=an.keep.slice().sort((a,b)=>a.z-b.z).map(f=>({pts:curPoly(f),sgn:Math.sign(detM(f.M)),cr:crSegs(f,an.creases)}));
 if(an.type==='cortar'){const n=[-an.u[1]*an.sign,an.u[0]*an.sign];const off=mulS(n,-.25*t);
  const mv=an.mov.map(f=>({pts:curPoly(f).map(p=>add(p,off)),sgn:Math.sign(detM(f.M)),op:1-t,cr:[]}));return keep.concat(mv);}
 const th=an.type==='marcar'?Math.PI*.93*(t<.5?2*t:2-2*t):Math.PI*t;
 const c=Math.cos(th),sn=Math.sin(th),P=an.P,u=an.u,n=[-u[1],u[0]],upS=an.kind==='monte'?-1:1;
 const proj=p=>{const v=sub(p,P),s=dot(v,u),d=dot(v,n),h=Math.abs(d)*sn*upS;return [P[0]+u[0]*s+n[0]*d*c+h*.2,P[1]+u[1]*s+n[1]*d*c-h*.28];};
 const mv=an.mov.map(f=>({z:f.z,pts:curPoly(f).map(proj),sgn:Math.sign(detM(f.M))*(c>=0?1:-1),shade:.28*(1-Math.abs(c)),cr:crSegs(f,an.creases,proj)}));
 mv.sort((a,b)=>c>=0?a.z-b.z:b.z-a.z);
 return an.kind==='monte'?mv.concat(keep):keep.concat(mv);}

/* -------- anotaciones (líneas de pliegue, flechas, símbolos) -------- */
const ESTILO={valle:{c:'#1d6fb8',d:[5,3.5]},marcar:{c:'#1d6fb8',d:[5,3.5]},monte:{c:'#c0392b',d:[7,2.5,1.4,2.5]},interior:{c:'#c0392b',d:[7,2.5,1.4,2.5]},exterior:{c:'#1d6fb8',d:[5,3.5]},cortar:{c:'#444',d:[]}};
function head(p,dir,sw,fill){const hs=sw*8,b=sub(p,mulS(dir,hs)),w=[-dir[1],dir[0]];
 return `<polygon points="${pstr([p,add(b,mulS(w,hs*.45)),sub(b,mulS(w,hs*.45))])}" fill="${fill}" stroke="#222" stroke-width="${f4(sw*.9)}" stroke-linejoin="round"/>`;}
function arrowSVG(p0,p1,sw,kind){const L=dist(p0,p1);if(L<1e-6)return '';const d=nrm(sub(p1,p0)),n=[-d[1],d[0]];
 const sh=Math.min(L*.08,sw*6);const q0=add(p0,mulS(d,sh)),q1=sub(p1,mulS(d,sh));const c=add(mid(q0,q1),mulS(n,L*.32));
 let s=`<path d="M${f4(q0[0])},${f4(q0[1])} Q${f4(c[0])},${f4(c[1])} ${f4(q1[0])},${f4(q1[1])}" fill="none" stroke="#222" stroke-width="${f4(sw*1.5)}" stroke-linecap="round"/>`;
 const hollow=(kind==='monte'||kind==='interior');
 s+=head(q1,nrm(sub(q1,c)),sw,hollow?'#fff':'#222');
 if(kind==='marcar')s+=head(q0,nrm(sub(q0,c)),sw,'#fff');
 return s;}
function annotSVG(r,st,view,sw){
 if(!r)return '';
 const fs=view[3]*.055;
 if(r.f==='girar'){const x=view[0]+view[2]*.5,y=view[1]+fs*1.25;
  return `<text x="${f4(x)}" y="${f4(y)}" font-size="${f4(fs)}" text-anchor="middle" fill="#2f6f73" font-weight="700" font-family="system-ui,Arial">⟲ Da la vuelta al modelo</text>`;}
 if(r.f==='rotar'){const x=view[0]+view[2]*.5,y=view[1]+fs*1.25;
  return `<text x="${f4(x)}" y="${f4(y)}" font-size="${f4(fs)}" text-anchor="middle" fill="#2f6f73" font-weight="700" font-family="system-ui,Arial">${r.ang<0?'⟲':'⟳'} Gira el modelo ${Math.abs(r.ang)}°</text>`;}
 const b=stateBox(st),m=Math.max(b.x1-b.x0,b.y1-b.y0)*.07;b.x0-=m;b.y0-=m;b.x1+=m;b.y1+=m;
 const seg=clipLineBox(r.P,r.u,b);let s='';const E=ESTILO[r.f]||ESTILO.valle;
 if(seg){s+=`<line x1="${f4(seg[0][0])}" y1="${f4(seg[0][1])}" x2="${f4(seg[1][0])}" y2="${f4(seg[1][1])}" stroke="${E.c}" stroke-width="${f4(sw*2)}" stroke-dasharray="${E.d.map(v=>f4(v*sw)).join(' ')}" stroke-linecap="round"/>`;
  if(r.f==='cortar'){const p=lerp(seg[0],seg[1],.12);s+=`<text x="${f4(p[0])}" y="${f4(p[1]-sw*3)}" font-size="${f4(fs*1.3)}" text-anchor="middle">✂</text>`;}}
 if(r.arrow)s+=arrowSVG(r.arrow[0],r.arrow[1],sw,r.f);
 return s;}
function decoSVG(list,sw){let s='';for(const d of list||[]){
 if(d.t==='c')s+=`<circle cx="${f4(d.p[0])}" cy="${f4(d.p[1])}" r="${f4(d.r)}" fill="${d.f||'#222'}"/>`;
 else if(d.t==='l')s+=`<line x1="${f4(d.a[0])}" y1="${f4(d.a[1])}" x2="${f4(d.b[0])}" y2="${f4(d.b[1])}" stroke="#222" stroke-width="${f4(d.w||sw)}" stroke-linecap="round"/>`;}return s;}
function svgOf(view,items,opt){const sw=Math.max(view[2],view[3])/330;
 let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view.map(f4).join(' ')}" preserveAspectRatio="xMidYMid meet">`;
 for(const it of items){let fill=fillOf(it.sgn,opt);if(it.shade)fill=mix(fill,'#000000',it.shade);
  s+=`<polygon points="${pstr(it.pts)}" fill="${fill}" stroke="#3b342e" stroke-width="${f4(sw)}" stroke-linejoin="round"${it.op!=null?` opacity="${f4(it.op)}"`:''}/>`;
  if(opt.marcas!==false&&it.cr&&it.cr.length){const cc=mix(fill,'#000000',.32);for(const g of it.cr)s+=`<line x1="${f4(g[0][0])}" y1="${f4(g[0][1])}" x2="${f4(g[1][0])}" y2="${f4(g[1][1])}" stroke="${cc}" stroke-width="${f4(sw*.8)}" stroke-dasharray="${f4(sw*3)} ${f4(sw*2)}"${it.op!=null?` opacity="${f4(it.op)}"`:''}/>`;}}
 if(opt.extra)s+=opt.extra(sw);
 return s+'</svg>';}

/* -------- animación de una operación -------- */
function animateOp(el,op,vFrom,vTo,opt,speed){return new Promise(res=>{
 if(!op.anim){res();return;}
 const dur=(op.anim.type==='marcar'?1700:op.anim.type==='rotar'?900:1250)/(speed||1);const t0=performance.now();
 function fr(now){const t=Math.min(1,(now-t0)/dur),e=ease(t);
  el.innerHTML=svgOf(lerpV(vFrom,vTo,e),itemsAnim(op.anim,e),opt);
  if(t<1)requestAnimationFrame(fr);else res();}
 requestAnimationFrame(fr);});}

/* ======================= VISOR DE FIGURAS ======================= */
const V={m:null,k:0,busy:false,auto:false,speed:1,cache:{}};
function getModel(def){if(!V.cache[def.id])V.cache[def.id]=buildModel(def);return V.cache[def.id];}
function annArrows(step){const pts=[];if(step)for(const o of step.ops)pts.push(...arrowPts(o.r.arrow));return pts;}
function viewFor(m,k){
 if(!$('#vZoom').checked){if(!m._gv){let pts=[];m.states.forEach((s,i)=>{pts=pts.concat(statePts(s),annArrows(m.steps[i]));});m._gv=fitView(pts,.08);}return m._gv;}
 return fitView(statePts(m.states[k]).concat(annArrows(m.steps[k])));}
function optFor(m){return {invert:m.def.cara==='blanco',marcas:$('#vMarcas').checked};}
function drawStep(){const m=V.m,k=V.k,n=m.steps.length,el=$('#vSvg'),view=viewFor(m,k),opt=optFor(m);
 const st=m.states[k];
 if(k<n){const step=m.steps[k];
  opt.extra=sw=>{let s='';for(const o of step.ops)s+=annotSVG(o.r,o.before,view,sw);return s;};
  el.innerHTML=svgOf(view,itemsStatic(st),opt);
  $('#vNum').textContent=`Paso ${k+1} de ${n}`;
  $('#vTxt').innerHTML=esc(step.txt)+(step.tip?`<small>💡 ${esc(step.tip)}</small>`:'')+(k===0&&m.def.desc?`<small>${esc(m.def.desc)}</small>`:'');
  $('#vPlay').textContent='▶ Doblar';}
 else{const deco=m.def.deco?m.def.deco({p:(x,y)=>posOf(st,[x,y]),st}):null;
  opt.extra=sw=>decoSVG(deco,sw);el.innerHTML=svgOf(view,itemsStatic(st),opt);
  $('#vNum').textContent='¡Terminado!';$('#vTxt').innerHTML=esc(m.def.fin||'¡Figura terminada!');$('#vPlay').textContent='↺ Otra vez';}
 $('#vAnt').disabled=k===0;
 $$('#vDots i').forEach((d,i)=>{d.className=i<k?'hecho':i===k?'on':'';});}
function esc(s){return String(s||'').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));}
async function playStep(){const m=V.m;if(V.busy)return;
 if(V.k>=m.steps.length){V.k=0;drawStep();return;}
 V.busy=true;const k=V.k,step=m.steps[k],opt=optFor(m),el=$('#vSvg');
 for(let i=0;i<step.ops.length;i++){const op=step.ops[i];
  const vF=i===0?viewFor(m,k):($('#vZoom').checked?fitView(statePts(op.before)):viewFor(m,k));
  const vT=i===step.ops.length-1?viewFor(m,k+1):($('#vZoom').checked?fitView(statePts(op.after)):viewFor(m,k));
  await animateOp(el,op,vF,vT,opt,V.speed);
  if(i<step.ops.length-1)await new Promise(r=>setTimeout(r,180/V.speed));}
 V.k=k+1;V.busy=false;drawStep();
 if(V.auto){if(V.k<m.steps.length)setTimeout(()=>{if(V.auto)playStep();},650/V.speed);else{V.auto=false;$('#vAuto').textContent='⏵⏵ Todo seguido';}}}
function loadModel(m){V.m=m;V.k=0;V.auto=false;$('#vAuto').textContent='⏵⏵ Todo seguido';
 $('#vTitulo').textContent=m.def.nombre;$('#vNivel').textContent=m.def.nivel?'★'.repeat(m.def.nivel)+'☆'.repeat(3-m.def.nivel):'';
 $('#vDots').innerHTML=m.steps.map((s,i)=>`<i title="Paso ${i+1}"></i>`).join('')+'<i title="Resultado"></i>';
 $$('#vDots i').forEach((d,i)=>d.onclick=()=>{if(V.busy)return;V.auto=false;V.k=i;drawStep();});
 $$('.mcard').forEach(c=>c.classList.toggle('on',c.dataset.id===m.def.id));drawStep();}
function thumbSVG(def){const m=getModel(def),st=m.states[m.states.length-1];const view=fitView(statePts(st),.08);
 const deco=def.deco?def.deco({p:(x,y)=>posOf(st,[x,y]),st}):null;
 return svgOf(view,itemsStatic(st),{invert:def.cara==='blanco',marcas:false,extra:sw=>decoSVG(deco,sw)});}
function buildList(){let h='',g='';
 for(const d of MODELOS){if(d.grupo!==g){g=d.grupo;h+=`<h4>${esc(g)}</h4>`;}
  h+=`<div class="mcard" data-id="${d.id}"><div class="th"></div><div><b>${esc(d.nombre)}</b><span><span class="estrellas">${'★'.repeat(d.nivel)}</span> · ${d.pasos.length} pasos</span></div></div>`;}
 $('#lista').innerHTML=h;
 $$('.mcard').forEach(c=>{const d=MODELOS.find(x=>x.id===c.dataset.id);c.querySelector('.th').innerHTML=thumbSVG(d);c.onclick=()=>{if(V.busy)return;loadModel(getModel(d));};});}
function leyenda(){const mk=(k,txt)=>{const E=ESTILO[k];return `<span><svg width="34" height="10"><line x1="1" y1="5" x2="33" y2="5" stroke="${E.c}" stroke-width="2" stroke-dasharray="${E.d.map(v=>v*1.3).join(' ')}"/></svg> ${txt}</span>`;};
 $('#leyenda').innerHTML=mk('valle','Valle')+mk('monte','Monte')+mk('cortar','Corte');}

/* -------- impresión del diagrama -------- */
function printModel(m){const opt={invert:m.def.cara==='blanco',marcas:true};let h=`<h1>${esc(m.def.nombre)}</h1><div class="sub">${esc(m.def.desc||'')} · Papirolas</div><div class="pg">`;
 m.steps.forEach((step,k)=>{const view=fitView(statePts(m.states[k]).concat(annArrows(step)));const o=Object.assign({},opt,{extra:sw=>step.ops.map(x=>annotSVG(x.r,x.before,view,sw)).join('')});
  h+=`<div class="cel"><div class="n">${k+1}</div>${svgOf(view,itemsStatic(m.states[k]),o)}<div class="t">${esc(step.txt)}</div></div>`;});
 const st=m.states[m.states.length-1],deco=m.def.deco?m.def.deco({p:(x,y)=>posOf(st,[x,y]),st}):null;
 h+=`<div class="cel"><div class="n">✔</div>${svgOf(fitView(statePts(st)),itemsStatic(st),Object.assign({},opt,{extra:sw=>decoSVG(deco,sw)}))}<div class="t">${esc(m.def.fin||'')}</div></div></div>`;
 $('#print').innerHTML=h;setTimeout(()=>window.print(),60);}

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
 $('#simbolos').innerHTML=sim.map(s=>`<div class="tarj"><div class="simb"><svg viewBox="0 0 120 90">${s[2]()}</svg></div><h4 style="margin-top:8px">${s[0]}</h4><p>${s[1]}</p></div>`).join('');
 $('#demos').innerHTML=DEMOS.map(d=>`<div class="tarj"><div class="mini" data-id="${d.id}"></div><h4 style="margin-top:8px">${esc(d.nombre)}</h4><p>${esc(d.texto)}</p></div>`).join('');
 $$('.mini').forEach(el=>{const d=DEMOS.find(x=>x.id===el.dataset.id);const m=buildModel(d);let busy=false;
  const opt={invert:d.cara==='blanco',marcas:true};
  let gv=[];m.states.forEach((s,i)=>gv=gv.concat(statePts(s),annArrows(m.steps[i])));const view=fitView(gv,.1);
  const first=()=>{const st=m.states[m.steps.length-1];const last=m.steps[m.steps.length-1];
   el.innerHTML=svgOf(view,itemsStatic(st),Object.assign({},opt,{extra:sw=>last.ops.map(o=>annotSVG(o.r,o.before,view,sw)).join('')}))+'<span class="tag">▶ Ver</span>';};
  first();
  el.onclick=async()=>{if(busy)return;busy=true;
   for(const step of m.steps)for(const op of step.ops){el.innerHTML=svgOf(view,itemsStatic(op.before),Object.assign({},opt,{extra:sw=>annotSVG(op.r,op.before,view,sw)}));
    await new Promise(r=>setTimeout(r,450));await animateOp(el,op,view,view,opt,.9);await new Promise(r=>setTimeout(r,250));}
   el.innerHTML=svgOf(view,itemsStatic(m.states[m.states.length-1]),opt)+'<span class="tag">↺ Otra vez</span>';busy=false;
   el.onclickReset=setTimeout(()=>{if(!busy)first();},3500);};});}

/* ======================= TALLER LIBRE ======================= */
const T={st:null,base:null,hist:[],redo:[],steps:[],phase:0,A:null,B:null,hover:null,shift:false,mode:'pp',tipo:'valle',capas:'todas',inv:false,busy:false,view:null,snaps:[],papel:'cuad',titulo:'Mi figura'};
const PAPELES={cuad:{w:1,h:1,i:'recto'},rombo:{w:1,h:1,i:'rombo'},a4v:{w:1,h:R2,i:'recto'},a4h:{w:R2,h:1,i:'recto'},tira:{w:1,h:.25,i:'recto'}};
function tNuevo(baseSt,titulo){const p=PAPELES[$('#tPapel').value];T.papel=$('#tPapel').value;
 T.base=baseSt?cloneSt(baseSt):paperNew(p.w,p.h,p.i);T.st=cloneSt(T.base);T.hist=[];T.redo=[];T.steps=[];T.titulo=titulo||'Mi figura';
 T.inv=$('#tCara').value==='blanco';tCancel();tFit();tList();tDraw();}
function tFit(){T.view=fitView(statePts(T.st),.3);tSnaps();}
function tSnaps(){const pts=[];const addP=p=>{for(const q of pts)if(dist(q,p)<1e-5)return;pts.push(p);};
 for(const f of T.st.faces){const c=curPoly(f);for(let i=0;i<c.length;i++){addP(c[i]);addP(mid(c[i],c[(i+1)%c.length]));}}
 for(const f of T.st.faces)for(const g of crSegs(f,T.st.creases)){addP(g[0]);addP(g[1]);}
 T.snaps=pts;}
function tCancel(){T.phase=0;T.A=null;T.B=null;tMsg();}
function tMsg(){const M={pp:['Pincha el <b>punto que quieres mover</b>.','Ahora pincha <b>dónde tiene que llegar</b> ese punto.'],
 '2p':['Pincha el <b>primer punto</b> de la línea de pliegue.','Pincha el <b>segundo punto</b> de la línea.','Pasa el ratón por un lado y <b>pincha la parte que se mueve</b>.']};
 const tipoTxt={valle:'valle',monte:'monte',marcar:'marcar y desdoblar',interior:'invertido interior',exterior:'invertido exterior',cortar:'cortar'}[T.tipo];
 $('#tMsg').innerHTML=`${M[T.mode][T.phase]||''} <span style="opacity:.7">· Pliegue: <b>${tipoTxt}</b> · Capas: <b>${T.capas==='sup'?'solo la de encima':'todas'}</b> · <kbd>Esc</kbd> cancela</span>`;}
function tWorld(ev){const el=$('#tSvg'),r=el.getBoundingClientRect(),v=T.view;const s=Math.min(r.width/v[2],r.height/v[3]);
 const ox=r.left+(r.width-v[2]*s)/2,oy=r.top+(r.height-v[3]*s)/2;return {p:[v[0]+(ev.clientX-ox)/s,v[1]+(ev.clientY-oy)/s],s};}
function tSnap(p,s){if(T.shift)return p;let best=null,bd=14/s;for(const q of T.snaps){const d=dist(p,q);if(d<bd){bd=d;best=q;}}return best||p;}
function tLine(){if(T.mode==='pp'&&T.A&&T.B){const A=mid(T.A,T.B),d=sub(T.B,T.A);return {P:A,u:nrm([-d[1],d[0]])};}
 if(T.mode==='2p'&&T.A&&T.B)return {P:T.A,u:nrm(sub(T.B,T.A))};return null;}
function tResolved(sideP){const L=tLine();if(!L)return null;const sign=side(L.P,L.u,sideP)>=0?1:-1;
 const r={f:T.tipo,P:L.P,u:L.u,sign,capas:T.capas};
 if(T.tipo!=='cortar'){if(T.mode==='pp')r.arrow=[T.A,T.B];else{const sp=splitPreview(r);let c=null;if(sp.length){let ax=0,ay=0,aa=0;for(const q of sp){const a=Math.abs(area(q)),g=centroid(q);ax+=g[0]*a;ay+=g[1]*a;aa+=a;}c=[ax/aa,ay/aa];}else c=sideP;r.arrow=[c,reflP(L.P,L.u,c)];}}
 return r;}
function splitPreview(r){let sel=null;if(r.capas==='sup'){const S=topSelect(T.st,r.P,r.u,r.sign);sel=f=>S.has(f);}return splitFaces(T.st,r.P,r.u,r.sign,sel).mov.map(curPoly);}
function tDraw(){const el=$('#tSvg'),v=T.view;if(!v)return;
 const opt={invert:T.inv,marcas:true,extra:sw=>{let s='';
  for(const q of T.snaps)s+=`<circle cx="${f4(q[0])}" cy="${f4(q[1])}" r="${f4(sw*2.2)}" fill="#2f8fd8" opacity=".55"/>`;
  let r=null;
  if(T.phase===1&&T.mode==='2p'&&T.hover){s+=`<line x1="${f4(T.A[0])}" y1="${f4(T.A[1])}" x2="${f4(T.hover[0])}" y2="${f4(T.hover[1])}" stroke="#888" stroke-width="${f4(sw)}" stroke-dasharray="${f4(sw*3)}"/>`;}
  if(T.phase===1&&T.mode==='pp'&&T.hover&&dist(T.A,T.hover)>1e-6){const sv=T.B;T.B=T.hover;r=tResolved(T.A);T.B=sv;}
  if(T.phase===2&&T.hover)r=tResolved(T.hover);
  if(r){for(const q of splitPreview(r))s+=`<polygon points="${pstr(q)}" fill="#2f8fd8" opacity=".28"/>`;s+=annotSVG(r,T.st,v,sw);}
  else if(T.phase===2){const L=tLine();s+=annotSVG({f:T.tipo,P:L.P,u:L.u},T.st,v,sw);}
  if(T.A)s+=`<circle cx="${f4(T.A[0])}" cy="${f4(T.A[1])}" r="${f4(sw*4.5)}" fill="#c8553d"/>`;
  if(T.B&&T.mode==='2p')s+=`<circle cx="${f4(T.B[0])}" cy="${f4(T.B[1])}" r="${f4(sw*4.5)}" fill="#c8553d"/>`;
  if(T.hover&&T.phase<2)s+=`<circle cx="${f4(T.hover[0])}" cy="${f4(T.hover[1])}" r="${f4(sw*4)}" fill="none" stroke="#c8553d" stroke-width="${f4(sw*1.4)}"/>`;
  return s;}};
 el.innerHTML=svgOf(v,itemsStatic(T.st),opt);}
async function tApply(r){if(!r||T.busy)return;const res=applyOp(T.st,r);
 if(!res.anim&&r.f!=='girar'&&r.f!=='rotar'){$('#tMsg').innerHTML='⚠️ Ese pliegue no mueve ningún trozo de papel. Prueba con otra línea u otro lado.';tCancel();setTimeout(tMsg,2200);tDraw();return;}
 T.busy=true;const before=T.st;const vF=T.view,vT=fitView(statePts(res.st),.3);
 await animateOp($('#tSvg'),{anim:res.anim},vF,vT,{invert:T.inv,marcas:true},1);
 T.hist.push(before);T.redo=[];T.st=res.st;
 const ser={f:r.f,P:r.P,u:r.u,sign:r.sign,capas:r.capas,arrow:r.arrow,ang:r.ang};
 T.steps.push({r:ser,txt:tTxt(ser)});T.busy=false;tCancel();tFit();tList();tDraw();}
function tTxt(r){const c=r.capas==='sup'?' (solo la capa de encima)':'';
 return {valle:'Pliegue valle'+c,monte:'Pliegue monte'+c,marcar:'Marca y desdobla'+c,interior:'Pliegue invertido interior',exterior:'Pliegue invertido exterior',cortar:'Corta por la línea',girar:'Da la vuelta al modelo',rotar:'Gira el modelo '+Math.abs(r.ang)+'°'}[r.f]||r.f;}
function tList(){$('#tPasos').innerHTML=T.steps.map((s,i)=>`<li><input data-i="${i}" value="${esc(s.txt).replace(/"/g,'&quot;')}"></li>`).join('')||'<li style="list-style:none;margin-left:-22px;color:#7a7168">Aún no hay pasos. ¡Haz tu primer pliegue!</li>';
 $$('#tPasos input').forEach(inp=>inp.oninput=()=>{T.steps[+inp.dataset.i].txt=inp.value;});
 $('#tUndo').disabled=!T.hist.length;$('#tRedo').disabled=!T.redo.length;}
function tUndo(){if(T.busy||!T.hist.length)return;T.redo.push(T.steps.pop());T.st=T.hist.pop();tCancel();tFit();tList();tDraw();}
function tRedo(){if(T.busy||!T.redo.length)return;const s=T.redo.pop();const res=applyOp(T.st,s.r);T.hist.push(T.st);T.st=res.st;T.steps.push(s);tCancel();tFit();tList();tDraw();}
function tModel(){let st=cloneSt(T.base);const states=[st],steps=[];
 for(const s of T.steps){const res=applyOp(st,s.r);steps.push({txt:s.txt,ops:[{r:s.r,before:st,after:res.st,anim:res.anim}]});st=res.st;states.push(st);}
 return {def:{id:'taller',nombre:T.titulo,cara:T.inv?'blanco':'color',fin:'Figura terminada.',desc:'Diagrama creado en el Taller libre.'},states,steps};}
function initTaller(){
 const el=$('#tSvg');
 el.addEventListener('mousemove',ev=>{if(T.busy)return;T.shift=ev.shiftKey;const w=tWorld(ev);T.hover=T.phase<2?tSnap(w.p,w.s):w.p;tDraw();});
 el.addEventListener('mouseleave',()=>{T.hover=null;tDraw();});
 el.addEventListener('contextmenu',ev=>{ev.preventDefault();tCancel();tDraw();});
 el.addEventListener('click',ev=>{if(T.busy)return;T.shift=ev.shiftKey;const w=tWorld(ev);const p=T.phase<2?tSnap(w.p,w.s):w.p;
  if(T.phase===0){T.A=p;T.phase=1;tMsg();tDraw();return;}
  if(T.phase===1){if(dist(p,T.A)<1e-6)return;T.B=p;
   if(T.mode==='pp'){tApply(tResolved(T.A));return;}
   T.phase=2;tMsg();tDraw();return;}
  if(T.phase===2){tApply(tResolved(p));}});
 const seg=(id,key)=>$$(id+' button').forEach(b=>b.onclick=()=>{$$(id+' button').forEach(x=>x.classList.remove('on'));b.classList.add('on');T[key]=b.dataset.v;if(key==='mode')tCancel();tMsg();tDraw();});
 seg('#tModo','mode');seg('#tTipo','tipo');seg('#tCapas','capas');
 $('#tNuevo').onclick=()=>{if(T.steps.length&&!confirm('¿Empezar con un papel nuevo? Se perderá la secuencia actual.'))return;tNuevo();};
 $('#tCara').onchange=()=>{T.inv=$('#tCara').value==='blanco';tDraw();};
 $('#tGirar').onclick=()=>tApply({f:'girar'});
 $('#tRotI').onclick=()=>tApply({f:'rotar',ang:-45});
 $('#tRotD').onclick=()=>tApply({f:'rotar',ang:45});
 $('#tUndo').onclick=tUndo;$('#tRedo').onclick=tRedo;
 $('#tVisor').onclick=()=>{if(!T.steps.length){alert('Todavía no hay pasos en la secuencia.');return;}const m=tModel();setTab('figuras');$$('.mcard').forEach(c=>c.classList.remove('on'));V.m=null;loadModel(m);};
 $('#tPrint').onclick=()=>{if(!T.steps.length){alert('Todavía no hay pasos en la secuencia.');return;}printModel(tModel());};
 $('#tGuardar').onclick=()=>{const t=prompt('Nombre de la figura:',T.titulo);if(t===null)return;T.titulo=t||'Mi figura';
  const data={programa:'papiroflexia',version:1,titulo:T.titulo,cara:T.inv?'blanco':'color',base:T.base,steps:T.steps};
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
  a.download=(T.titulo.replace(/[^\wáéíóúñü \-]/gi,'').trim()||'figura')+'.papiro.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);};
 $('#tAbrir').onclick=()=>$('#tFile').click();
 $('#tFile').onchange=()=>{const f=$('#tFile').files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{try{const d=JSON.parse(rd.result);
  if(d.programa!=='papiroflexia')throw 0;$('#tCara').value=d.cara||'color';tNuevo(d.base,d.titulo);
  for(const s of d.steps){const res=applyOp(T.st,s.r);T.hist.push(T.st);T.st=res.st;T.steps.push(s);}tFit();tList();tDraw();}
  catch(e){alert('No se ha podido abrir el archivo: no es una secuencia de este programa.');}$('#tFile').value='';};rd.readAsText(f);};
 tNuevo();}

/* ======================= GENERAL ======================= */
function setTab(t){$$('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.tab===t));$$('.tab').forEach(s=>s.classList.toggle('on',s.id==='tab-'+t));
 if(t==='taller'){tFit();tDraw();}if(t==='figuras'&&V.m)drawStep();}
function redrawAll(){$$('.mcard').forEach(c=>{const d=MODELOS.find(x=>x.id===c.dataset.id);if(d)c.querySelector('.th').innerHTML=thumbSVG(d);});
 if(V.m&&!V.busy)drawStep();tDraw();buildAprender();}
function init(){
 try{const c=JSON.parse(localStorage.getItem('papiro_col')||'null');if(c){COL.front=c.front;COL.back=c.back;$('#colFront').value=c.front;$('#colBack').value=c.back;}}catch(e){}
 $('#colFront').oninput=()=>{COL.front=$('#colFront').value;redrawAll();try{localStorage.setItem('papiro_col',JSON.stringify(COL));}catch(e){}};
 $('#colBack').oninput=()=>{COL.back=$('#colBack').value;redrawAll();try{localStorage.setItem('papiro_col',JSON.stringify(COL));}catch(e){}};
 $$('#nav button').forEach(b=>b.onclick=()=>setTab(b.dataset.tab));
 buildList();leyenda();buildAprender();initTaller();
 loadModel(getModel(MODELOS[2]));
 $('#vPlay').onclick=()=>{V.auto=false;$('#vAuto').textContent='⏵⏵ Todo seguido';playStep();};
 $('#vAnt').onclick=()=>{if(V.busy||V.k===0)return;V.auto=false;V.k--;drawStep();};
 $('#vIni').onclick=()=>{if(V.busy)return;V.auto=false;V.k=0;drawStep();};
 $('#vAuto').onclick=()=>{if(V.auto){V.auto=false;$('#vAuto').textContent='⏵⏵ Todo seguido';return;}
  V.auto=true;$('#vAuto').textContent='⏸ Parar';if(V.k>=V.m.steps.length){V.k=0;drawStep();}setTimeout(playStep,300);};
 $('#vVel').oninput=()=>V.speed=+$('#vVel').value;
 $('#vZoom').onchange=()=>drawStep();$('#vMarcas').onchange=()=>drawStep();
 $('#vPrint').onclick=()=>printModel(V.m);
 $('#vTaller').onclick=()=>{if(V.busy)return;const m=V.m;$('#tCara').value=m.def.cara==='blanco'?'blanco':'color';
  const k=Math.min(V.k,m.states.length-1);tNuevo(m.states[k],m.def.nombre);setTab('taller');
  $('#tMsg').innerHTML=`Continúas <b>${esc(m.def.nombre)}</b> desde el paso ${k+1}. `+$('#tMsg').innerHTML;};
 document.addEventListener('keydown',ev=>{
  if(ev.target.tagName==='INPUT'||ev.target.tagName==='TEXTAREA')return;
  const tab=$('.tab.on').id;
  if(tab==='tab-figuras'){if(ev.key==='ArrowRight'||ev.key===' '){ev.preventDefault();$('#vPlay').click();}
   else if(ev.key==='ArrowLeft'){ev.preventDefault();$('#vAnt').click();}else if(ev.key==='Home'){$('#vIni').click();}}
  if(tab==='tab-taller'){if(ev.key==='Escape'){tCancel();tDraw();}
   if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='z'){ev.preventDefault();tUndo();}
   if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='y'){ev.preventDefault();tRedo();}}});
 window.addEventListener('resize',()=>{if(T.view)tDraw();});}
init();
