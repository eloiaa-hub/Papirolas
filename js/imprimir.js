/* Papirolas · Impresión: diagrama, fichas del alumno, hoja con líneas y patrón de pliegues (SVG / DXF) */
'use strict';
let MP={m:null};
function abrirMenuImprimir(m,btn){MP.m=m;const pop=$('#menuPrint');const r=btn.getBoundingClientRect();
 const rect=m.def.papel?m.def.papel:{w:m.states[0].w,h:m.states[0].h};const cuadrado=Math.abs(rect.w-rect.h)<1e-6;
 $('#mpTam').innerHTML=cuadrado?'<option value="100">10 cm</option><option value="150" selected>15 cm</option><option value="180">18 cm</option>'
  :`<option value="180" selected>${tr('Ancho 18 cm (a escala)')}</option><option value="210">${tr('Folio real (210 mm, para SVG/DXF)')}</option>`;
 pop.style.display='block';const pw=pop.offsetWidth;pop.style.left=Math.max(8,Math.min(window.innerWidth-pw-8,r.right-pw))+'px';pop.style.top=(r.bottom+6)+'px';}
function cerrarMenuImprimir(){$('#menuPrint').style.display='none';}
function lanzarImpresion(html,cls){const p=$('#print');p.className=(cls||'')+($('#mpQR')&&!$('#mpQR').checked?' sinQR':'');p.innerHTML=html;setTimeout(()=>window.print(),80);}
/* ---- QR que abre la figura animada (en la web de Papirolas) ---- */
const URL_WEB='https://eloiaa-hub.github.io/Papirolas/Papirolas.html';
function urlFigura(id){return URL_WEB+'#fig='+encodeURIComponent(id);}
function qrSVG(texto,mm){if(typeof qrcode!=='function')return '';const q=qrcode(0,'M');q.addData(texto);q.make();const n=q.getModuleCount(),b=2,N=n+2*b;
 let d='';for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))d+=`M${c+b} ${r+b}h1v1h-1z`;
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${mm}mm" height="${mm}mm" viewBox="0 0 ${N} ${N}" shape-rendering="crispEdges"><rect width="${N}" height="${N}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;}
function bloqueQR(m){if(!MODELOS.some(d=>d.id===m.def.id))return '';
 return `<div class="qr">${qrSVG(urlFigura(m.def.id),24)}<span>${tr('Escanéalo para verla animada')}</span></div>`;}
const CAB_ALUMNO=()=>`<div class="alumno"><span>${tr('Nombre:')} ______________________________</span><span>${tr('Curso:')} ________</span><span>${tr('Fecha:')} ____________</span></div>`;

/* modo: 'diag' (diagrama completo), 'txt' (ficha: escribe la explicación), 'dib' (ficha: dibuja los pasos pares) */
function printModel(m,modo){modo=modo||'diag';const opt={invert:m.def.cara==='blanco',marcas:true};
 const tit={diag:'',txt:' · '+tr('Ficha: escribe qué hay que hacer'),dib:' · '+tr('Ficha: dibuja cómo queda')}[modo];
 let h=`${bloqueQR(m)}<h1>${esc(m.def.nombre)}${tit}</h1>${modo!=='diag'?CAB_ALUMNO():''}<div class="sub">${esc(m.def.desc||'')} · ${tr('Diseño:')} ${esc(m.def.autor||tr('tradicional'))} · Papirolas</div><div class="pg">`;
 m.steps.forEach((step,k)=>{const view=fitView(statePts(m.states[k]).concat(annArrows(step)));
  const o=Object.assign({},opt,{extra:sw=>step.ops.map(x=>annotSVG(x.r,x.before,view,sw)).join('')});
  let fig=svgOf(view,itemsStatic(m.states[k]),o),txt=`<div class="t">${esc(step.txt)}</div>`;
  if(modo==='txt')txt='<div class="lineas"><i></i><i></i><i></i></div>';
  if(modo==='dib'&&k%2===1)fig=`<div class="hueco">${tr('Dibuja aquí cómo queda el papel antes de este pliegue')}</div>`;
  h+=`<div class="cel"><div class="n">${k+1}</div>${fig}${txt}</div>`;});
 const st=m.states[m.states.length-1],deco=decoOf(m.def,st);
 h+=`<div class="cel"><div class="n">✔</div>${svgOf(fitView(statePts(st)),itemsStatic(st),Object.assign({},opt,{extra:sw=>decoSVG(deco,sw)}))}<div class="t">${modo==='txt'?'':esc(m.def.fin||'')}</div></div></div>`;
 lanzarImpresion(h);}

/* ---- patrón de pliegues: todas las líneas sobre el papel desplegado ---- */
/* El patrón se ve desde la cara que queda hacia arriba al empezar (si es la blanca: reflejado y con valle/monte cambiados) */
function patron(m){const st=m.states[m.states.length-1];const w=m.states[0].w,h=m.states[0].h;let cp=cpOf(st);
 if(m.def.cara==='blanco')cp=cp.map(c=>({a:[w-c.a[0],c.a[1]],b:[w-c.b[0],c.b[1]],t:c.t==='V'?'M':c.t==='M'?'V':c.t}));return {w,h,cp};}
function cpSVG(m,mm,conTexto){const P=patron(m);const k=mm/P.w,W=P.w*k,H=P.h*k;
 let s=`<svg xmlns="http://www.w3.org/2000/svg" width="${f4(W)}mm" height="${f4(H)}mm" viewBox="0 0 ${f4(W)} ${f4(H)}">`;
 s+=`<rect x="0" y="0" width="${f4(W)}" height="${f4(H)}" fill="#fff" stroke="#000" stroke-width="0.25"/>`;
 const st={V:'stroke="#1d6fb8" stroke-dasharray="3 2"',M:'stroke="#c0392b" stroke-dasharray="4 1.2 0.8 1.2"',C:'stroke="#000"'};
 for(const c of P.cp)s+=`<line x1="${f4(c.a[0]*k)}" y1="${f4(c.a[1]*k)}" x2="${f4(c.b[0]*k)}" y2="${f4(c.b[1]*k)}" ${st[c.t]||st.V} stroke-width="0.3" stroke-linecap="round"/>`;
 if(conTexto)s+=`<text x="${f4(W/2)}" y="${f4(H-2)}" font-size="2.6" text-anchor="middle" fill="#999" font-family="Arial">${esc(m.def.nombre)} · ${tr('empieza con esta cara hacia arriba')}</text>`;
 return s+'</svg>';}
function printHoja(m,mm){const P=patron(m);
 const h=`${bloqueQR(m)}<h1>${esc(m.def.nombre)} · ${tr('Papel con las líneas marcadas')}</h1>
 <div class="sub">${tr('Recorta el cuadrado por el borde negro.')} <span style="color:#1d6fb8">- - - ${tr('valle')}</span> · <span style="color:#c0392b">-·-· ${tr('monte')}</span> ${tr('(vistos desde esta cara) · línea continua: cortar. Empieza a doblar con esta cara (la impresa) hacia arriba')}${P.w!==P.h?' · '+tr('<b>Dibujo a escala</b>: usa un folio como guía'):''}.</div>
 <div class="hoja">${cpSVG(m,mm,true)}</div>`;
 lanzarImpresion(h,'modoHoja');}
function descargar(nombre,texto,tipo){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([texto],{type:tipo}));a.download=nombre;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);}
const nomArchivo=m=>(m.def.nombre||'figura').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^\w \-]/g,'').trim().replace(/\s+/g,'_')||'figura';
function exportSVG(m,mm){descargar(nomArchivo(m)+'_patron.svg','<?xml version="1.0" encoding="UTF-8"?>\n'+cpSVG(m,mm,false),'image/svg+xml');}
function exportDXF(m,mm){const P=patron(m),k=mm/P.w,H=P.h*k;const L=[];
 const capa={V:['VALLE',5],M:['MONTE',1],C:['CORTE',7]};
 const line=(a,b,c,col)=>L.push('0','LINE','8',c,'62',String(col),'10',(a[0]*k).toFixed(4),'20',(H-a[1]*k).toFixed(4),'30','0','11',(b[0]*k).toFixed(4),'21',(H-b[1]*k).toFixed(4),'31','0');
 const W=P.w*k,c4=[[0,0],[P.w,0],[P.w,P.h],[0,P.h]];
 for(let i=0;i<4;i++)line(c4[i],c4[(i+1)%4],'BORDE',7);
 for(const c of P.cp){const q=capa[c.t]||capa.V;line(c.a,c.b,q[0],q[1]);}
 const tabla=['0','SECTION','2','TABLES','0','TABLE','2','LAYER','70','4'];
 for(const [n,col] of [['BORDE',7],['VALLE',5],['MONTE',1],['CORTE',7]])tabla.push('0','LAYER','2',n,'70','0','62',String(col),'6','CONTINUOUS');
 tabla.push('0','ENDTAB','0','ENDSEC');
 const txt=['0','SECTION','2','HEADER','9','$INSUNITS','70','4','9','$EXTMIN','10','0','20','0','9','$EXTMAX','10',W.toFixed(3),'20',H.toFixed(3),'0','ENDSEC']
  .concat(tabla,['0','SECTION','2','ENTITIES'],L,['0','ENDSEC','0','EOF']).join('\r\n');
 descargar(nomArchivo(m)+'_patron.dxf',txt,'application/dxf');}
function initImprimir(){initVideo();
 $$('#menuPrint [data-a]').forEach(b=>b.onclick=()=>{const m=MP.m,a=b.dataset.a,mm=+$('#mpTam').value;cerrarMenuImprimir();if(!m)return;
  if(a==='diag')printModel(m,'diag');else if(a==='txt')printModel(m,'txt');else if(a==='dib')printModel(m,'dib');
  else if(a==='webm')exportarVideo(m);else if(a==='hoja')printHoja(m,mm);else if(a==='svg')exportSVG(m,mm);else if(a==='dxf')exportDXF(m,mm);});
 $('#menuPrint').addEventListener('click',ev=>ev.stopPropagation());
 document.addEventListener('click',cerrarMenuImprimir);}
