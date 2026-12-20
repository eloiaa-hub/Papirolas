/* Papirolas · «Compara tu papel»: foto (o cámara en directo) junto al dibujo de cómo debe quedar el paso.
   La imagen no sale del ordenador: no se guarda ni se envía a ningún sitio. */
'use strict';
const FT={stream:null};
function fotoDibujo(){const m=V.m;if(!m)return '';const n=m.steps.length,k=Math.min(V.k+1,n),st=m.states[k];
 const view=fitView(statePts(st),.08),opt={invert:m.def.cara==='blanco',marcas:true};
 if(k>=n){const deco=decoOf(m.def,st);opt.extra=sw=>decoSVG(deco,sw);}
 return svgOf(view,itemsStatic(st),opt);}
function fotoTitulo(){const m=V.m,n=m.steps.length;return V.k>=n?tr('Así debe quedar la figura terminada'):tr('Así debe quedar el papel después del paso {0}',V.k+1);}
function abrirFoto(){if(!V.m)return;$('#ftTit').textContent=fotoTitulo();$('#ftDib').innerHTML=fotoDibujo();$('#ftSobre').innerHTML=fotoDibujo();
 $('#modalFoto').style.display='flex';fotoSuperponer();}
function cerrarFoto(){$('#modalFoto').style.display='none';pararCamara();}
function pararCamara(){if(FT.stream){FT.stream.getTracks().forEach(t=>t.stop());FT.stream=null;}$('#ftVideo').hidden=true;$('#ftFoto').disabled=true;}
async function camara(){if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||!window.isSecureContext){
  toast(tr('La cámara en directo solo funciona desde la web (https). Usa «Elegir foto».'));$('#ftFile').click();return;}
 try{pararCamara();FT.stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'},audio:false});
  const v=$('#ftVideo');v.srcObject=FT.stream;v.hidden=false;$('#ftImg').hidden=true;$('#ftVacio').hidden=true;$('#ftFoto').disabled=false;await v.play();}
 catch(e){toast(tr('No se ha podido abrir la cámara. Usa «Elegir foto».'));}}
function hacerFoto(){const v=$('#ftVideo');if(!FT.stream||!v.videoWidth)return;const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;
 c.getContext('2d').drawImage(v,0,0);$('#ftImg').src=c.toDataURL('image/jpeg',.9);$('#ftImg').hidden=false;pararCamara();}
function fotoSuperponer(){const on=$('#ftSup').checked;$('#ftSobre').hidden=!on;$('#ftSobre').style.opacity=$('#ftOp').value;$('#ftOpBox').style.visibility=on?'visible':'hidden';}
function initFoto(){
 $('#vFoto').onclick=abrirFoto;$('#ftCerrar').onclick=cerrarFoto;
 $('#modalFoto').addEventListener('click',ev=>{if(ev.target.id==='modalFoto')cerrarFoto();});
 $('#ftCam').onclick=camara;$('#ftFoto').onclick=hacerFoto;$('#ftElegir').onclick=()=>$('#ftFile').click();
 $('#ftFile').onchange=()=>{const f=$('#ftFile').files[0];if(!f)return;pararCamara();const u=URL.createObjectURL(f);const im=$('#ftImg');im.onload=()=>URL.revokeObjectURL(u);im.src=u;im.hidden=false;$('#ftVacio').hidden=true;$('#ftFile').value='';};
 $('#ftSup').onchange=fotoSuperponer;$('#ftOp').oninput=fotoSuperponer;
 $('#ftAnt').onclick=()=>{if(V.k>0){V.k--;drawStep();abrirFoto();}};$('#ftSig').onclick=()=>{if(V.k<V.m.steps.length){V.k++;drawStep();abrirFoto();}};}
