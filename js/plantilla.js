/* Papirolas · Taller con plantilla: el alumno reproduce una figura paso a paso en el Taller libre.
   Tras cada pliegue se compara el papel con el paso de la figura (posición de una rejilla de puntos del papel). */
'use strict';
const PLAN_OK=new Set(['valle','monte','marcar','girar','rotar','interior','exterior']);
function planElegibles(){return MODELOS.filter(d=>!d.base&&d.id!=='kusu12'&&d.pasos.every(p=>p.ops.every(o=>PLAN_OK.has(o.f)&&!o.sel&&!o.selCur&&!o.lim&&!o.capas&&!o.tag)));}
function muestras(st){const w=st.w||1,h=st.h||1,out=[];for(let i=0;i<11;i++)for(let j=0;j<11;j++)out.push([(i+.37)/11*w,(j+.61)/11*h]);return out;}
function posiciones(st,ps){return ps.map(p=>{for(const f of st.faces)if(inConvex(f.o,p,1e-9))return ap(f.M,p);return null;});}
function mismoPapel(a,b){const ps=muestras(a),A=posiciones(a,ps),B=posiciones(b,ps),tol=.025*Math.max(a.w||1,a.h||1);
 for(let i=0;i<ps.length;i++){if(!A[i]||!B[i]){if(A[i]!==B[i])return false;continue;}if(dist(A[i],B[i])>tol)return false;}return true;}
/* operación que toca ahora */
function planOp(){const P=T.plan;if(!P)return null;const st=P.m.steps[P.k];return st?st.ops[P.i]:null;}
/* puntos guía: donde la línea de pliegue del paso corta el borde del papel */
function planPuntos(){const op=planOp();if(!op||!op.r||!op.r.P||op.r.f==='girar'||op.r.f==='rotar')return [];const P=op.r.P,u=op.r.u,n=[-u[1],u[0]];let tmin=1e9,tmax=-1e9;
 for(const f of T.st.faces){const q=curPoly(f);for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length],da=dot(sub(a,P),n),db=dot(sub(b,P),n);
  if((da>1e-9&&db>1e-9)||(da<-1e-9&&db<-1e-9)||Math.abs(da-db)<1e-12)continue;const x=lerp(a,b,da/(da-db)),t=dot(sub(x,P),u);if(t<tmin)tmin=t;if(t>tmax)tmax=t;}}
 if(tmin>tmax)return [];return [add(P,mulS(u,tmin)),add(P,mulS(u,tmax))];}
function planMsg(extra){const P=T.plan,e=$('#tPlanMsg');if(!P){e.hidden=true;return;}e.hidden=false;const n=P.m.steps.length;
 if(P.k>=n){e.innerHTML=`🏁 <b>${tr('¡Figura terminada!')}</b> ${esc(P.m.def.fin||'')} <button id="tPlanSalir2">${tr('✕ Salir de la plantilla')}</button>`;$('#tPlanSalir2').onclick=planSalir;return;}
 const st=P.m.steps[P.k],op=planOp();
 const tipo=op&&op.r?tr({valle:'valle',monte:'monte',marcar:'marcar y desdoblar',interior:'invertido interior',exterior:'invertido exterior',girar:'Dar la vuelta',rotar:'Girar el modelo'}[op.r.f]||op.r.f):'';
 e.innerHTML=`📋 <b>${esc(P.m.def.nombre)} · ${tr('Paso {0} de {1}',P.k+1,n)}</b>${st.ops.length>1?` (${P.i+1}/${st.ops.length})`:''}: ${esc(st.txt)} <span class="pTipo">${tr('Pliegue:')} ${esc(tipo)}</span>${extra?'<br>'+extra:''}`;}
function planAuto(){const op=planOp();if(op&&op.r&&(op.r.f==='girar'||op.r.f==='rotar')){setTimeout(()=>{if(planOp()===op)tApply(op.r);},700);return true;}return false;}
function planEmpezar(id){const d=MODELOS.find(x=>x.id===id);if(!d)return;const m=getModel(d);
 if(T.steps.length&&!confirm(tr('¿Empezar con un papel nuevo? Se perderá la secuencia actual.')))return;
 $('#tCara').value=d.cara==='blanco'?'blanco':'color';tNuevo(m.states[0],d.nombre);
 T.plan={m,k:0,i:0,fallos:0,pista:false};
 /* la línea por 2 puntos es la forma más directa de copiar el pliegue */
 $$('#tModo button').forEach(b=>b.classList.toggle('on',b.dataset.v==='2p'));T.mode='2p';
 $('#tPista').disabled=false;$('#tPlanSalir').disabled=false;tSnaps();tCancel();tDraw();planMsg(tr('Copia el pliegue con tu papel virtual. Los puntos naranjas marcan dónde empieza y acaba la línea.'));planAuto();}
function planSync(){const P=T.plan;if(!P)return;for(let k=P.m.steps.length-1;k>=0;k--)for(let i=P.m.steps[k].ops.length-1;i>=0;i--)if(mismoPapel(T.st,P.m.steps[k].ops[i].before)){P.k=k;P.i=i;planMsg();return;}
 if(mismoPapel(T.st,P.m.states[P.m.states.length-1])){P.k=P.m.steps.length;P.i=0;planMsg();}}
function planSalir(){T.plan=null;$('#tPista').disabled=true;$('#tPlanSalir').disabled=true;planMsg();tSnaps();tDraw();}
/* después de cada pliegue del alumno */
function planTrasPliegue(){const P=T.plan;if(!P)return;const op=planOp();if(!op)return;
 if(mismoPapel(T.st,op.after)){P.fallos=0;P.pista=false;P.i++;if(P.i>=P.m.steps[P.k].ops.length){P.k++;P.i=0;}
  toast(P.k>=P.m.steps.length?tr('🏁 ¡Has hecho la figura entera!'):tr('✓ ¡Bien! Pliegue correcto.'));
  if(P.k>=P.m.steps.length&&typeof marcarHecha==='function')marcarHecha(P.m.def.id,true);
  tSnaps();planMsg();tDraw();planAuto();}
 else{P.fallos++;if(P.fallos>=2)P.pista=true;tDraw();
  planMsg(`<span class="pMal">${tr('⚠️ Ese pliegue no coincide con el paso. Pulsa ↶ Deshacer y vuelve a probar.')}${P.pista?' '+tr('Mira la pista en el dibujo.'):''}</span>`);}}
function planDibujo(sw){const P=T.plan;if(!P)return '';let s='';
 for(const q of planPuntos())s+=`<circle cx="${f4(q[0])}" cy="${f4(q[1])}" r="${f4(sw*3)}" fill="#f08a24" stroke="#fff" stroke-width="${f4(sw*.8)}"/>`;
 const op=planOp();if(P.pista&&op&&op.r&&mismoPapel(T.st,op.before))s+=`<g opacity=".9">${annotSVG(op.r,op.before,T.view,sw)}</g>`;
 return s;}
function initPlantilla(){const sel=$('#tPlan');
 sel.innerHTML=`<option value="">${tr('— Elige una figura —')}</option>`+planElegibles().map(d=>`<option value="${d.id}">${esc(d.nombre)}</option>`).join('');
 $('#tPlanIni').onclick=()=>{if(sel.value)planEmpezar(sel.value);else sel.focus();};
 $('#tPista').onclick=()=>{if(!T.plan)return;T.plan.pista=true;tDraw();};
 $('#tPlanSalir').onclick=planSalir;}
