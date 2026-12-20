/* Papirolas · Taller libre: papel virtual para doblar con ratón o dedo, crear y editar diagramas */
'use strict';
const T={st:null,base:null,hist:[],redo:[],steps:[],deco:[],phase:0,A:null,B:null,hover:null,shift:false,mode:'pp',tipo:'valle',capas:'todas',
 inv:false,busy:false,view:null,snaps:[],snapsX:[],extra:false,decoTool:null,decoA:null,titulo:'',touch:false};
const PAPELES={cuad:{w:1,h:1,i:'recto'},rombo:{w:1,h:1,i:'rombo'},a4v:{w:1,h:R2,i:'recto'},a4h:{w:R2,h:1,i:'recto'},tira:{w:1,h:.25,i:'recto'}};
function tNuevo(baseSt,titulo){const p=PAPELES[$('#tPapel').value];
 T.base=baseSt?cloneSt(baseSt):paperNew(p.w,p.h,p.i);T.st=cloneSt(T.base);T.hist=[];T.redo=[];T.steps=[];T.deco=[];T.titulo=titulo||tr('Mi figura');
 T.inv=$('#tCara').value==='blanco';if(T.plan){T.plan=null;if(typeof planSalir==='function')planSalir();}tCancel();tFit();tList();tDraw();}
function tFit(){T.view=fitView(statePts(T.st),.3);tSnaps();}
/* ---- puntos de referencia ---- */
function segInt(a,b,c,d){const r=sub(b,a),s=sub(d,c),den=r[0]*s[1]-r[1]*s[0];if(Math.abs(den)<1e-12)return null;
 const t=((c[0]-a[0])*s[1]-(c[1]-a[1])*s[0])/den,u=((c[0]-a[0])*r[1]-(c[1]-a[1])*r[0])/den;
 if(t<-1e-9||t>1+1e-9||u<-1e-9||u>1+1e-9)return null;return add(a,mulS(r,t));}
function tSnaps(){const pts=[],ext=[];const has=(L,p)=>L.some(q=>dist(q,p)<1e-5);
 const addP=p=>{if(!has(pts,p))pts.push(p);},addX=p=>{if(!has(pts,p)&&!has(ext,p))ext.push(p);};
 const edges=[],crs=[];
 for(const f of T.st.faces){const c=curPoly(f);for(let i=0;i<c.length;i++){const a=c[i],b=c[(i+1)%c.length];addP(a);addP(mid(a,b));edges.push([a,b]);}}
 for(const f of T.st.faces)for(const g of crSegs(f,T.st.creases)){addP(g[0]);addP(g[1]);crs.push(g);}
 if(T.extra){for(const [a,b] of edges)for(const t of [1/3,2/3,1/4,3/4])addX(lerp(a,b,t));
  for(const g of crs)addX(mid(g[0],g[1]));
  for(let i=0;i<crs.length;i++){for(let j=i+1;j<crs.length;j++){const p=segInt(crs[i][0],crs[i][1],crs[j][0],crs[j][1]);if(p)addX(p);}
   for(const e of edges){const p=segInt(crs[i][0],crs[i][1],e[0],e[1]);if(p)addX(p);}}}
 T.snaps=pts;T.snapsX=ext;if(T.plan&&typeof planPuntos==='function')T.snapsX=T.snapsX.concat(planPuntos());}
function tCancel(){T.phase=0;T.A=null;T.B=null;T.decoA=null;tMsg();}
function tMsg(){
 if(T.decoTool){const D={ojo:tr('Pincha donde quieras poner un <b>ojo</b>.'),nariz:tr('Pincha donde quieras poner la <b>nariz</b>.'),linea:T.decoA?tr('Pincha el <b>final</b> de la línea.'):tr('Pincha el <b>principio</b> de la línea (bigote, boca...).'),borrar:tr('Pincha un adorno para <b>borrarlo</b>.')};
  $('#tMsg').innerHTML=`🎨 ${D[T.decoTool]} <span style="opacity:.7">· ${tr('Los adornos se mueven con el papel · vuelve a pulsar el botón para dejar de decorar')}</span>`;return;}
 const M={pp:[tr('Pincha el <b>punto que quieres mover</b>.'),tr('Ahora pincha <b>dónde tiene que llegar</b> ese punto.')],
  '2p':[tr('Pincha el <b>primer punto</b> de la línea de pliegue.'),tr('Pincha el <b>segundo punto</b> de la línea.'),tr('Pasa por un lado y <b>pincha la parte que se mueve</b>.')]};
 const tipoTxt=tr({valle:'valle',monte:'monte',marcar:'marcar y desdoblar',interior:'invertido interior',exterior:'invertido exterior',cortar:'cortar'}[T.tipo]);
 $('#tMsg').innerHTML=`${M[T.mode][T.phase]||''} <span style="opacity:.7">· ${tr('Pliegue:')} <b>${tipoTxt}</b> · ${tr('Capas:')} <b>${T.capas==='sup'?tr('solo la de encima'):tr('todas')}</b> · <kbd>Esc</kbd> ${tr('cancela')}</span>`;}
function tWorld(ev){const el=$('#tSvg'),r=el.getBoundingClientRect(),v=T.view;const s=Math.min(r.width/v[2],r.height/v[3]);
 const ox=r.left+(r.width-v[2]*s)/2,oy=r.top+(r.height-v[3]*s)/2;return {p:[v[0]+(ev.clientX-ox)/s,v[1]+(ev.clientY-oy)/s],s};}
function tSnap(p,s){if(T.shift)return p;let best=null,bd=(T.touch?26:14)/s;for(const q of T.snaps.concat(T.snapsX)){const d=dist(p,q);if(d<bd){bd=d;best=q;}}return best||p;}
function tLine(){if(T.mode==='pp'&&T.A&&T.B){const A=mid(T.A,T.B),d=sub(T.B,T.A);return {P:A,u:nrm([-d[1],d[0]])};}
 if(T.mode==='2p'&&T.A&&T.B)return {P:T.A,u:nrm(sub(T.B,T.A))};return null;}
function tResolved(sideP){const L=tLine();if(!L)return null;const sign=side(L.P,L.u,sideP)>=0?1:-1;
 const r={f:T.tipo,P:L.P,u:L.u,sign,capas:T.capas};
 if(T.tipo!=='cortar'){if(T.mode==='pp')r.arrow=[T.A,T.B];else{const sp=splitPreview(r);let c=sideP;if(sp.length){let ax=0,ay=0,aa=0;for(const q of sp){const a=Math.abs(area(q)),g=centroid(q);ax+=g[0]*a;ay+=g[1]*a;aa+=a;}c=[ax/aa,ay/aa];}r.arrow=[c,reflP(L.P,L.u,c)];}}
 return r;}
function splitPreview(r){let sel=null;if(r.capas==='sup'){const S=topSelect(T.st,r.P,r.u,r.sign);sel=f=>S.has(f);}return splitFaces(T.st,r.P,r.u,r.sign,sel).mov.map(curPoly);}
function tDecoList(st){const s={p:(x,y)=>posOf(st,[x,y])};return T.deco.map(d=>d.t==='l'?{t:'l',a:s.p(...d.oa),b:s.p(...d.ob),w:d.w}:{t:'c',p:s.p(...d.o),r:d.r,f:d.f});}
function tDraw(){const el=$('#tSvg'),v=T.view;if(!v)return;
 const opt={invert:T.inv,marcas:true,extra:sw=>{let s=decoSVG(tDecoList(T.st),sw)+(typeof planDibujo==='function'?planDibujo(sw):'');
  if(!T.decoTool){for(const q of T.snaps)s+=`<circle cx="${f4(q[0])}" cy="${f4(q[1])}" r="${f4(sw*2.2)}" fill="#2f8fd8" opacity=".55"/>`;
   for(const q of T.snapsX)s+=`<circle cx="${f4(q[0])}" cy="${f4(q[1])}" r="${f4(sw*1.6)}" fill="#7d4fd0" opacity=".55"/>`;}
  let r=null;
  if(T.decoTool==='linea'&&T.decoA&&T.hover)s+=`<line x1="${f4(T.decoA[0])}" y1="${f4(T.decoA[1])}" x2="${f4(T.hover[0])}" y2="${f4(T.hover[1])}" stroke="#222" stroke-width="${f4(sw*1.5)}" opacity=".6"/>`;
  if(!T.decoTool){
   if(T.phase===1&&T.mode==='2p'&&T.hover)s+=`<line x1="${f4(T.A[0])}" y1="${f4(T.A[1])}" x2="${f4(T.hover[0])}" y2="${f4(T.hover[1])}" stroke="#888" stroke-width="${f4(sw)}" stroke-dasharray="${f4(sw*3)}"/>`;
   if(T.phase===1&&T.mode==='pp'&&T.hover&&dist(T.A,T.hover)>1e-6){const sv=T.B;T.B=T.hover;r=tResolved(T.A);T.B=sv;}
   if(T.phase===2&&T.hover)r=tResolved(T.hover);
   if(r){for(const q of splitPreview(r))s+=`<polygon points="${pstr(q)}" fill="#2f8fd8" opacity=".28"/>`;s+=annotSVG(r,T.st,v,sw);}
   else if(T.phase===2){const L=tLine();s+=annotSVG({f:T.tipo,P:L.P,u:L.u},T.st,v,sw);}
   if(T.A)s+=`<circle cx="${f4(T.A[0])}" cy="${f4(T.A[1])}" r="${f4(sw*4.5)}" fill="#c8553d"/>`;
   if(T.B&&T.mode==='2p')s+=`<circle cx="${f4(T.B[0])}" cy="${f4(T.B[1])}" r="${f4(sw*4.5)}" fill="#c8553d"/>`;}
  if(T.hover&&(T.phase<2||T.decoTool))s+=`<circle cx="${f4(T.hover[0])}" cy="${f4(T.hover[1])}" r="${f4(sw*4)}" fill="none" stroke="#c8553d" stroke-width="${f4(sw*1.4)}"/>`;
  return s;}};
 el.innerHTML=svgOf(v,itemsStatic(T.st),opt);}
const SER=r=>({f:r.f,P:r.P,u:r.u,sign:r.sign,capas:r.capas,arrow:r.arrow,ang:r.ang});
async function tApply(r){if(!r||T.busy)return;const res=applyOp(T.st,r);
 if(!res.anim&&r.f!=='girar'&&r.f!=='rotar'){$('#tMsg').innerHTML=tr('⚠️ Ese pliegue no mueve ningún trozo de papel. Prueba con otra línea u otro lado.');tCancel();setTimeout(tMsg,2200);tDraw();return;}
 T.busy=true;const before=T.st;const vF=T.view,vT=fitView(statePts(res.st),.3);
 await animateOp($('#tSvg'),{anim:res.anim},vF,vT,{invert:T.inv,marcas:true},1);
 T.hist.push(before);T.redo=[];T.st=res.st;const ser=SER(r);
 T.steps.push({r:ser,txt:tTxt(ser)});T.busy=false;tCancel();tFit();tList();tDraw();if(T.plan)planTrasPliegue();}
function tTxt(r){const c=r.capas==='sup'?' '+tr('(solo la capa de encima)'):'';
 return {valle:tr('Pliegue valle')+c,monte:tr('Pliegue monte')+c,marcar:tr('Marca y desdobla')+c,interior:tr('Pliegue invertido interior'),exterior:tr('Pliegue invertido exterior'),cortar:tr('Corta por la línea'),girar:tr('Da la vuelta al modelo'),rotar:tr('Gira el modelo {0}°',Math.abs(r.ang))}[r.f]||r.f;}
function tList(){$('#tPasos').innerHTML=T.steps.map((s,i)=>`<li><div class="pfila"><input data-i="${i}" value="${esc(s.txt)}"><button data-up="${i}" title="${tr('Subir')}">▲</button><button data-dn="${i}" title="${tr('Bajar')}">▼</button><button data-del="${i}" title="${tr('Borrar este paso')}">✕</button></div></li>`).join('')||`<li style="list-style:none;margin-left:-22px;color:#7a7168">${tr('Aún no hay pasos. ¡Haz tu primer pliegue!')}</li>`;
 $$('#tPasos input').forEach(inp=>inp.oninput=()=>{T.steps[+inp.dataset.i].txt=inp.value;});
 $$('#tPasos [data-up]').forEach(b=>b.onclick=()=>tMover(+b.dataset.up,-1));
 $$('#tPasos [data-dn]').forEach(b=>b.onclick=()=>tMover(+b.dataset.dn,1));
 $$('#tPasos [data-del]').forEach(b=>b.onclick=()=>tBorrar(+b.dataset.del));
 $('#tUndo').disabled=!T.hist.length;$('#tRedo').disabled=!T.redo.length;}
/* Reconstruye todo desde el papel inicial (para borrar o cambiar el orden de pasos) */
function tReplay(steps){let st=cloneSt(T.base);const hist=[];let vacios=0;
 for(const s of steps){const res=applyOp(st,s.r);if(!res.anim&&s.r.f!=='girar'&&s.r.f!=='rotar')vacios++;hist.push(st);st=res.st;}
 T.steps=steps;T.hist=hist;T.st=st;T.redo=[];tCancel();tFit();tList();tDraw();
 if(vacios){$('#tMsg').innerHTML=(vacios===1?tr('⚠️ Un paso ya no mueve ningún trozo de papel con el nuevo orden. Revisa la secuencia o deshazlo.'):tr('⚠️ {0} pasos ya no mueven ningún trozo de papel con el nuevo orden. Revisa la secuencia o deshazlo.',vacios));}}
function tMover(i,d){const j=i+d;if(T.busy||j<0||j>=T.steps.length)return;const s=T.steps.slice();[s[i],s[j]]=[s[j],s[i]];tReplay(s);}
function tBorrar(i){if(T.busy)return;const s=T.steps.slice();s.splice(i,1);tReplay(s);}
function tUndo(){if(T.busy||!T.hist.length)return;T.redo.push(T.steps.pop());T.st=T.hist.pop();tCancel();if(T.plan)planSync();tFit();tList();tDraw();}
function tRedo(){if(T.busy||!T.redo.length)return;const s=T.redo.pop();const res=applyOp(T.st,s.r);T.hist.push(T.st);T.st=res.st;T.steps.push(s);tCancel();if(T.plan)planSync();tFit();tList();tDraw();}
function tModel(){let st=cloneSt(T.base);const states=[st],steps=[];
 for(const s of T.steps){const res=applyOp(st,s.r);steps.push({txt:s.txt,ops:[{r:s.r,before:st,after:res.st,anim:res.anim}]});st=res.st;states.push(st);}
 const deco=T.deco.slice();
 return {def:{id:'taller',nombre:T.titulo,cara:T.inv?'blanco':'color',papel:{w:T.base.w,h:T.base.h},fin:tr('Figura terminada.'),desc:tr('Diagrama creado en el Taller libre.'),
  deco:s=>deco.map(d=>d.t==='l'?{t:'l',a:s.p(...d.oa),b:s.p(...d.ob),w:d.w}:{t:'c',p:s.p(...d.o),r:d.r,f:d.f})},states,steps};}
/* ---- adornos ---- */
function tDecoClick(p){const sz=Math.max(T.st.w,T.st.h);
 if(T.decoTool==='borrar'){const L=tDecoList(T.st);let bi=-1,bd=.06*sz;L.forEach((d,i)=>{const c=d.t==='l'?mid(d.a,d.b):d.p;const dd=dist(c,p);if(dd<bd){bd=dd;bi=i;}});if(bi>=0)T.deco.splice(bi,1);tDraw();return;}
 const hit=faceAt(T.st,p);if(!hit){$('#tMsg').innerHTML='Pincha encima del papel.';setTimeout(tMsg,1500);return;}
 if(T.decoTool==='ojo')T.deco.push({t:'c',o:hit.o,r:.022*sz,f:'#222'});
 else if(T.decoTool==='nariz')T.deco.push({t:'c',o:hit.o,r:.035*sz,f:'#3a2a2a'});
 else if(T.decoTool==='linea'){if(!T.decoA){T.decoA=p;T.decoAo=hit.o;tMsg();tDraw();return;}T.deco.push({t:'l',oa:T.decoAo,ob:hit.o,w:.007*sz});T.decoA=null;tMsg();}
 tDraw();}
function tClick(ev){if(T.busy)return;T.shift=ev.shiftKey;const w=tWorld(ev);
 if(T.decoTool){tDecoClick(tSnap(w.p,w.s));return;}
 const p=T.phase<2?tSnap(w.p,w.s):w.p;
 if(T.phase===0){T.A=p;T.phase=1;tMsg();tDraw();return;}
 if(T.phase===1){if(dist(p,T.A)<1e-6)return;T.B=p;
  if(T.mode==='pp'){tApply(tResolved(T.A));return;}
  T.phase=2;tMsg();tDraw();return;}
 if(T.phase===2)tApply(tResolved(p));}
function initTaller(){
 const el=$('#tSvg');
 el.addEventListener('pointermove',ev=>{if(T.busy)return;T.touch=ev.pointerType!=='mouse';T.shift=ev.shiftKey;const w=tWorld(ev);T.hover=(T.phase<2||T.decoTool)?tSnap(w.p,w.s):w.p;tDraw();});
 el.addEventListener('pointerdown',ev=>{T.touch=ev.pointerType!=='mouse';if(T.touch){const w=tWorld(ev);T.hover=(T.phase<2||T.decoTool)?tSnap(w.p,w.s):w.p;tDraw();}});
 el.addEventListener('pointerup',ev=>{if(ev.button!==0)return;tClick(ev);if(T.touch){T.hover=null;}});
 el.addEventListener('mouseleave',()=>{T.hover=null;tDraw();});
 el.addEventListener('contextmenu',ev=>{ev.preventDefault();tCancel();tDraw();});
 const seg=(id,key)=>$$(id+' button').forEach(b=>b.onclick=()=>{$$(id+' button').forEach(x=>x.classList.remove('on'));b.classList.add('on');T[key]=b.dataset.v;T.decoTool=null;$$('#tDeco button').forEach(x=>x.classList.remove('on'));if(key==='mode')tCancel();tMsg();tDraw();});
 seg('#tModo','mode');seg('#tTipo','tipo');seg('#tCapas','capas');
 $$('#tDeco button').forEach(b=>b.onclick=()=>{const on=T.decoTool!==b.dataset.v;$$('#tDeco button').forEach(x=>x.classList.remove('on'));
  T.decoTool=on?b.dataset.v:null;if(on)b.classList.add('on');tCancel();tDraw();});
 $('#tExtra').onchange=()=>{T.extra=$('#tExtra').checked;tSnaps();tDraw();};
 $('#tNuevo').onclick=()=>{if(T.steps.length&&!confirm(tr('¿Empezar con un papel nuevo? Se perderá la secuencia actual.')))return;tNuevo();};
 $('#tCara').onchange=()=>{T.inv=$('#tCara').value==='blanco';tDraw();};
 $('#tGirar').onclick=()=>tApply({f:'girar'});
 $('#tRotI').onclick=()=>tApply({f:'rotar',ang:-45});
 $('#tRotD').onclick=()=>tApply({f:'rotar',ang:45});
 $('#tUndo').onclick=tUndo;$('#tRedo').onclick=tRedo;
 const sinPasos=()=>{if(!T.steps.length){alert(tr('Todavía no hay pasos en la secuencia.'));return true;}return false;};
 $('#tVisor').onclick=()=>{if(sinPasos())return;const m=tModel();setTab('figuras');$$('.mcard').forEach(c=>c.classList.remove('on'));loadModel(m);};
 $('#tPrint').onclick=ev=>{ev.stopPropagation();if(sinPasos())return;abrirMenuImprimir(tModel(),ev.currentTarget);};
 $('#t3d').onclick=()=>abrir3D(tModel());
 $('#tGuardar').onclick=()=>{const t=prompt(tr('Nombre de la figura:'),T.titulo);if(t===null)return;T.titulo=t||tr('Mi figura');
  const data={programa:'papiroflexia',version:2,titulo:T.titulo,cara:T.inv?'blanco':'color',base:T.base,steps:T.steps,deco:T.deco};
  descargar((T.titulo.replace(/[^\wáéíóúñü \-]/gi,'').trim()||'figura')+'.papiro.json',JSON.stringify(data),'application/json');};
 $('#tAbrir').onclick=()=>$('#tFile').click();
 $('#tFile').onchange=()=>{const f=$('#tFile').files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{try{const d=JSON.parse(rd.result);
  if(d.programa!=='papiroflexia')throw 0;$('#tCara').value=d.cara||'color';if(!d.base.cp)d.base.cp=[];tNuevo(d.base,d.titulo);T.deco=d.deco||[];tReplay(d.steps);}
  catch(e){alert(tr('No se ha podido abrir el archivo: no es una secuencia de este programa.'));}$('#tFile').value='';};rd.readAsText(f);};
 initPlantilla();tNuevo();}
function teclasTaller(ev){if(ev.key==='Escape'){tCancel();tDraw();}
 if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='z'){ev.preventDefault();tUndo();}
 if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='y'){ev.preventDefault();tRedo();}}
