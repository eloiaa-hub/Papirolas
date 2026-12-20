/* Papirolas · Vista 3D sencilla en canvas (sin WebGL): capas separadas y figuras abiertas */
'use strict';
const V3={m:null,modo:'capas',yaw:-.55,pitch:.55,zoom:1,sep:.35,drag:null,polys:[]};
/* Mallas de las figuras «abiertas». Cada polígono: p (puntos x,y,z con y hacia arriba), n (hacia dónde mira la cara «cn»), cn/co: 'f' color, 'b' dorso */
function q(p,n,cn,co){return {p,n,cn,co:co||(cn==='f'?'b':'f')};}
const MALLAS={
 avion(){const L=.62,o=[],e=.012;
  o.push(q([[L,0,e],[-L,0,e],[-L,-.27,e]],[0,0,1],'f'),q([[L,0,-e],[-L,0,-e],[-L,-.27,-e]],[0,0,-1],'f'));
  o.push(q([[L,0,e],[-L,.03,.42],[-L,0,e]],[0,1,0],'b','f'),q([[L,0,-e],[-L,.03,-.42],[-L,0,-e]],[0,1,0],'b','f'));return o;},
 vaso(){const o=[],N=14,H=.62,wb=.56,wt=.86,dt=.56;
  for(let side of [1,-1])for(let i=0;i<N;i++){const t0=Math.PI*i/N,t1=Math.PI*(i+1)/N;
   const P=(t,y)=>{const k=y/H;const x=(wb/2*(1-k)+wt/2*k)*Math.cos(t),z=side*dt/2*k*Math.sin(t);return [x,y,z];};
   const tm=(t0+t1)/2;o.push(q([P(t0,0),P(t1,0),P(t1,H),P(t0,H)],[Math.cos(tm)*.3,0,side],'f'));}
  for(let side of [1,-1]){const zc=side*(dt/2*Math.sqrt(1-Math.pow(.27/(wt/2),2))+.014),zt=side*(dt/2*((H-.3)/H)+.014);
   o.push(q([[-.27,H,zc],[.27,H,zc],[0,H-.3,zt]],[0,0,side],'b'));}
  return o;},
 sombrero(){const o=[],H=.55,D=.17,zt=y=>D*(1-y/H);
  for(let s of [1,-1]){o.push(q([[-.5,0,s*D],[.5,0,s*D],[0,H,0]],[0,.3,s],'b'));
   const hb=.15,e=.008;o.push(q([[-.5,0,s*(D+e)],[.5,0,s*(D+e)],[.5,hb,s*(zt(hb)+e)],[-.5,hb,s*(zt(hb)+e)]],[0,.3,s],'f'));}
  return o;},
 masu(){const o=[],a=.27,h=.16,e=.006;o.push(q([[-a,0,-a],[a,0,-a],[a,0,a],[-a,0,a]],[0,-1,0],'f'));
  const W=[[[-a,0,a],[a,0,a],[a,h,a],[-a,h,a]],[[a,0,-a],[-a,0,-a],[-a,h,-a],[a,h,-a]],[[a,0,a],[a,0,-a],[a,h,-a],[a,h,a]],[[-a,0,-a],[-a,0,a],[-a,h,a],[-a,h,-a]]];
  const N=[[0,0,1],[0,0,-1],[1,0,0],[-1,0,0]];W.forEach((w,i)=>o.push(q(w,N[i],'f')));
  o.push(q([[-a+e,e,-a+e],[a-e,e,-a+e],[a-e,e,a-e],[-a+e,e,a-e]],[0,1,0],'b'));return o;},
 barco(){const o=[],L=.55,H=.22,b=.2;
  for(const s of [1,-1])o.push(q([[-L,H,s*.01],[L,H,s*.01],[b,0,s*.06],[-b,0,s*.06]],[0,0,s],'f'));
  o.push(q([[-L,H,.01],[0,H,.12],[-b,0,.06]],[-1,0,0],'f'),q([[L,H,.01],[0,H,.12],[b,0,.06]],[1,0,0],'f'));
  o.push(q([[-L,H,-.01],[0,H,-.12],[-b,0,-.06]],[-1,0,0],'f'),q([[L,H,-.01],[0,H,-.12],[b,0,-.06]],[1,0,0],'f'));
  o.push(q([[-.22,H,0],[.22,H,0],[0,H+.42,0]],[0,0,1],'f'));return o;},
 lirio(){const o=[];for(let k=0;k<4;k++){const a=k*Math.PI/2+Math.PI/4,c=Math.cos(a),sn=Math.sin(a),pc=Math.cos(a+Math.PI/2)*.07,ps=Math.sin(a+Math.PI/2)*.07;
   const base=[0,0,0],p1=[pc,.35,ps],p2=[-pc,.35,-ps],t1=[c*.18+pc*.6,.6,sn*.18+ps*.6],t2=[c*.18-pc*.6,.6,sn*.18-ps*.6],tip=[c*.42,.62,sn*.42],tip2=[c*.5,.48,sn*.5];
   o.push(q([base,p1,p2],[c,0,sn],'f'),q([p1,t1,tip,t2,p2],[c,.3,sn],'f'),q([tip,tip2,t1],[c,.6,sn],'f'));}
  o.push(q([[0,0,0],[.012,-.55,0],[-.012,-.55,0]],[0,0,1],'f'));return o;},
 comecocos(){const o=[];for(const sx of [-1,1])for(const sz of [-1,1]){const cx=sx*.25,cz=sz*.25,a=[cx,.34,cz];
  const b=[[cx-.24,0,cz-.24],[cx+.24,0,cz-.24],[cx+.24,0,cz+.24],[cx-.24,0,cz+.24]];
  for(let i=0;i<4;i++){const p1=b[i],p2=b[(i+1)%4];const mx=(p1[0]+p2[0])/2-cx,mz=(p1[2]+p2[2])/2-cz;o.push(q([p1,p2,a],[mx,.5,mz],'f'));}}return o;}
};
function polysCapas(st,inv){const b=stateBox(st),cx=(b.x0+b.x1)/2,cy=(b.y0+b.y1)/2;const fs=st.faces.slice().sort((a,b)=>a.z-b.z);
 const g=Math.max(b.x1-b.x0,b.y1-b.y0)*.05*V3.sep,o=[];
 fs.forEach((f,i)=>{const z=(i-(fs.length-1)/2)*g;const front=detM(f.M)>0;
  const colArriba=(inv?!front:front)?'f':'b';o.push({p:curPoly(f).map(p=>[p[0]-cx,-(p[1]-cy),z]),n:[0,0,1],cn:colArriba,co:colArriba==='f'?'b':'f'});});
 return o;}
function abrir3D(m){V3.m=m;const tiene=!!MALLAS[m.def.id];$('#m3dAbierta').disabled=!tiene;
 V3.modo=tiene?'abierta':'capas';$$('#m3dModo button').forEach(b=>b.classList.toggle('on',b.dataset.v===V3.modo));
 $('#m3dTit').textContent='Vista 3D · '+m.def.nombre;$('#modal3d').style.display='flex';V3.zoom=1;construir3D();dibujar3D();}
function construir3D(){const m=V3.m,inv=m.def.cara==='blanco';
 V3.polys=V3.modo==='abierta'&&MALLAS[m.def.id]?MALLAS[m.def.id]():polysCapas(m.states[m.states.length-1],inv);
 $('#m3dSepBox').style.visibility=V3.modo==='capas'?'visible':'hidden';
 let r=0;for(const P of V3.polys)for(const p of P.p)r=Math.max(r,Math.hypot(...p));V3.radio=r||1;}
function rot(p){const cy=Math.cos(V3.yaw),sy=Math.sin(V3.yaw),cp=Math.cos(V3.pitch),sp=Math.sin(V3.pitch);
 const x=p[0]*cy+p[2]*sy,z=-p[0]*sy+p[2]*cy;const y=p[1]*cp-z*sp,z2=p[1]*sp+z*cp;return [x,y,z2];}
function dibujar3D(){const cv=$('#c3d'),dpr=window.devicePixelRatio||1,W=cv.clientWidth,H=cv.clientHeight;
 cv.width=W*dpr;cv.height=H*dpr;const ctx=cv.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
 const esc=Math.min(W,H)*.42/V3.radio*V3.zoom,fd=V3.radio*4;
 const L=nrm3([.4,.8,.6]);
 const items=V3.polys.map(P=>{const r=P.p.map(rot);let n=cross3(sub3(P.p[1],P.p[0]),sub3(P.p[2],P.p[0]));if(dot3(n,P.n)<0)n=mul3(n,-1);n=nrm3(n);
  const nr=rot(n);const haciaMi=nr[2]>0;const col=(haciaMi?P.cn:P.co)==='f'?COL.front:COL.back;
  const luz=.62+.38*Math.abs(dot3(nr,L));const zm=r.reduce((s,p)=>s+p[2],0)/r.length;
  return {r,zm,fill:mix(col,'#000000',1-luz)};});
 items.sort((a,b)=>a.zm-b.zm);
 for(const it of items){ctx.beginPath();it.r.forEach((p,i)=>{const k=fd/(fd-p[2]);const x=W/2+p[0]*esc*k,y=H/2-p[1]*esc*k;i?ctx.lineTo(x,y):ctx.moveTo(x,y);});
  ctx.closePath();ctx.fillStyle=it.fill;ctx.fill();ctx.strokeStyle='#3b342e';ctx.lineWidth=1;ctx.lineJoin='round';ctx.stroke();}}
const sub3=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],mul3=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const cross3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm3=a=>{const l=Math.hypot(...a)||1;return mul3(a,1/l);};
function initVista3D(){const cv=$('#c3d');
 cv.addEventListener('pointerdown',ev=>{V3.drag=[ev.clientX,ev.clientY,V3.yaw,V3.pitch];cv.setPointerCapture(ev.pointerId);});
 cv.addEventListener('pointermove',ev=>{if(!V3.drag)return;V3.yaw=V3.drag[2]+(ev.clientX-V3.drag[0])*.01;V3.pitch=Math.max(-1.5,Math.min(1.5,V3.drag[3]+(ev.clientY-V3.drag[1])*.01));dibujar3D();});
 cv.addEventListener('pointerup',()=>V3.drag=null);
 cv.addEventListener('wheel',ev=>{ev.preventDefault();V3.zoom=Math.max(.4,Math.min(4,V3.zoom*(ev.deltaY<0?1.1:.9)));dibujar3D();},{passive:false});
 $$('#m3dModo button').forEach(b=>b.onclick=()=>{if(b.disabled)return;V3.modo=b.dataset.v;$$('#m3dModo button').forEach(x=>x.classList.toggle('on',x===b));construir3D();dibujar3D();});
 $('#m3dSep').oninput=()=>{V3.sep=+$('#m3dSep').value;construir3D();dibujar3D();};
 $('#m3dCerrar').onclick=()=>$('#modal3d').style.display='none';
 $('#modal3d').addEventListener('click',ev=>{if(ev.target.id==='modal3d')$('#modal3d').style.display='none';});
 window.addEventListener('resize',()=>{if($('#modal3d').style.display==='flex')dibujar3D();});}
