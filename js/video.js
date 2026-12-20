/* Papirolas · Exportar la animación de una figura como vídeo WebM (se graba en tiempo real con MediaRecorder) */
'use strict';
const VID={on:false,cancel:false};
function svgImg(svg,w,h){return new Promise((res,rej)=>{const s=svg.replace('<svg ',`<svg width="${w}" height="${h}" `);
 const im=new Image();im.onload=()=>res(im);im.onerror=rej;im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);});}
function partirTexto(ctx,txt,ancho){const pal=txt.split(/\s+/),lin=[];let l='';
 for(const p of pal){const t=l?l+' '+p:p;if(ctx.measureText(t).width>ancho&&l){lin.push(l);l=p;}else l=t;}if(l)lin.push(l);return lin;}
async function exportarVideo(m){
 if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream){alert(tr('Este navegador no puede grabar vídeo. Prueba con Chrome, Edge o Firefox.'));return;}
 const tipos=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'],tipo=tipos.find(t=>MediaRecorder.isTypeSupported(t));
 if(!tipo){alert(tr('Este navegador no puede grabar vídeo. Prueba con Chrome, Edge o Firefox.'));return;}
 if(VID.on)return;VID.on=true;VID.cancel=false;
 const W=1280,H=720,cv=document.createElement('canvas');cv.width=W;cv.height=H;const ctx=cv.getContext('2d');
 const st=cv.captureStream(30),rec=new MediaRecorder(st,{mimeType:tipo,videoBitsPerSecond:4e6}),trozos=[];
 rec.ondataavailable=e=>{if(e.data.size)trozos.push(e.data);};
 const fin=new Promise(r=>rec.onstop=r);
 const caja=$('#vidProg');caja.hidden=false;
 const opt={invert:m.def.cara==='blanco',marcas:true},n=m.steps.length,DW=W-80,DH=H-230;
 const fondo=()=>{ctx.fillStyle='#ffffff';ctx.fillRect(0,0,W,H);};
 const rotulos=(num,txt)=>{ctx.fillStyle='#1d2733';ctx.fillRect(0,0,W,64);ctx.fillStyle='#fff';ctx.font='600 30px system-ui,Segoe UI,Arial';ctx.fillText(m.def.nombre,28,43);
  ctx.font='16px system-ui,Arial';ctx.globalAlpha=.75;ctx.textAlign='right';ctx.fillText('Papirolas — '+tr('Por Eloi A.A.'),W-28,40);ctx.textAlign='left';ctx.globalAlpha=1;
  ctx.fillStyle='#1f6fd1';ctx.beginPath();ctx.roundRect?ctx.roundRect(28,H-142,num.length*13+34,38,10):ctx.rect(28,H-142,num.length*13+34,38);ctx.fill();
  ctx.fillStyle='#fff';ctx.font='600 20px system-ui,Arial';ctx.fillText(num,45,H-116);
  ctx.fillStyle='#1f2329';ctx.font='24px system-ui,Arial';partirTexto(ctx,txt,W-80).slice(0,3).forEach((l,i)=>ctx.fillText(l,30,H-72+i*30));};
 const dibuja=async(svg,num,txt)=>{const im=await svgImg(svg,DW,DH);fondo();ctx.drawImage(im,40,74,DW,DH);rotulos(num,txt);};
 const espera=ms=>new Promise(r=>setTimeout(r,ms));
 const progreso=p=>{$('#vidBar').style.width=Math.round(p*100)+'%';};
 rec.start(250);const tIni=performance.now();
 try{
  for(let k=0;k<=n&&!VID.cancel;k++){const view=viewFor(m,k),s=m.states[k];
   if(k<n){const step=m.steps[k];const o=Object.assign({},opt,{extra:sw=>step.ops.map(x=>annotSVG(x.r,x.before,view,sw)).join('')});
    const num=tr('Paso {0} de {1}',k+1,n);await dibuja(svgOf(view,itemsStatic(s),o),num,step.txt);await espera(Math.min(4200,1400+step.txt.length*22));
    for(let i=0;i<step.ops.length&&!VID.cancel;i++){const op=step.ops[i];if(!op.anim)continue;
     const vF=i===0?view:viewFor(m,k),vT=i===step.ops.length-1?viewFor(m,k+1):viewFor(m,k);
     const ty=op.anim.type,dur=ty==='marcar'?1700:ty==='rotar'?900:ty==='morph'?1900:1250,t0=performance.now();
     for(;;){const t=Math.min(1,(performance.now()-t0)/dur),e=ease(t);await dibuja(svgOf(lerpV(vF,vT,e),itemsAnim(op.anim,e),opt),num,step.txt);if(t>=1)break;await espera(10);}
     await espera(250);}}
   else{const deco=decoOf(m.def,s);await dibuja(svgOf(view,itemsStatic(s),Object.assign({},opt,{extra:sw=>decoSVG(deco,sw)})),tr('¡Terminado!'),m.def.fin||tr('¡Figura terminada!'));await espera(3500);}
   progreso((k+1)/(n+1));}
 }catch(e){console.error(e);}
 const durMs=performance.now()-tIni;rec.stop();await fin;caja.hidden=true;VID.on=false;progreso(0);
 if(VID.cancel)return;
 let blob=new Blob(trozos,{type:'video/webm'});
 if(window.ysFixWebmDuration){try{blob=await ysFixWebmDuration(blob,durMs,{logger:false});}catch(e){}}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nomArchivo(m)+'.webm';a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast(tr('🎬 Vídeo guardado: {0}',a.download));}
function initVideo(){$('#vidCancel').onclick=()=>{VID.cancel=true;};}
