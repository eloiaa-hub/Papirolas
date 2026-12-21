/* Papirolas · Montaje animado de figuras modulares en 3D (cubo sonobe, estrella sonobe de 12, estrella de 8 puntas).
   Cada módulo es un grupo de piezas planas; algunas giran sobre una bisagra (las pestañas) según el avance del doblado.
   La animación: primero se doblan todos los módulos y después vuelan uno a uno a su sitio. */
'use strict';
const COLS_MOD=['#e4572e','#2f7fd0','#f2b632','#3aa76d'];
/* ---- definición geométrica de cada montaje: lista de módulos {partes, color, destino:{o,x,y,z}} ---- */
function montajeCubo6(){const U=[];const I=[1,0,0],J=[0,1,0],K=[0,0,1],neg=v=>v.map(c=>-c);
 /* cara Z → pestañas en X, cara X → en Y, cara Y → en Z (cada cara recibe dos pestañas) */
 const caras=[[K,I,0],[neg(K),I,0],[I,J,1],[neg(I),J,1],[J,K,2],[neg(J),K,2]];
 for(const [z,x,c] of caras){const y=cross3(z,x);
  const e=.03;/* las pestañas quedan un poco por dentro, en los bolsillos */
  U.push({color:COLS_MOD[c],partes:[
   {poly:[[-1,-1,0],[1,-1,0],[1,1,0],[-1,1,0]],diag:[[-1,-1,0],[1,1,0]]},
   {poly:[[1,1,-e],[1,-1,-e],[3,1,-e]],bisagra:{p:[1,0,0],eje:[0,1,0],ang:Math.PI/2}},
   {poly:[[-1,-1,-e],[-1,1,-e],[-3,-1,-e]],bisagra:{p:[-1,0,0],eje:[0,1,0],ang:-Math.PI/2}}],
   destino:{o:z,x,y,z}});}
 return {U,dur:14};}
function montajeKusu12(){const U=[];const a=Math.SQRT2,al=Math.atan2(1/3,Math.sqrt(8)/3);
 const ejes=[[1,0,0],[0,1,0],[0,0,1]];
 for(let i=0;i<3;i++)for(let j=i+1;j<3;j++)for(const si of [1,-1])for(const sj of [1,-1]){
  const A=ejes[i].map(v=>v*a*si),B=ejes[j].map(v=>v*a*sj),k=3-i-j,C=ejes[k].map(v=>v*a);
  const M=A.map((v,q)=>(v+B[q])/2),x=nrm3(sub3(B,A)),z=nrm3(M);
  const y=cross3(z,x);
  U.push({color:COLS_MOD[k],partes:[
   {poly:[[-1,0,0],[1,0,0],[0,1,0]],bisagra:{p:[0,0,0],eje:[1,0,0],ang:al}},
   {poly:[[1,0,0],[-1,0,0],[0,-1,0]],bisagra:{p:[0,0,0],eje:[1,0,0],ang:-al}}],
   destino:{o:M,x,y,z}});}
 return {U,dur:18};}
function montajeAnillo8(){const U=[];
 for(let k=0;k<8;k++){const th=Math.PI/2+k*Math.PI/4,d=t=>[Math.cos(t),Math.sin(t),0];
  /* módulo triangular: punta fuera y dos esquinas interiores; se solapa con el vecino */
  const P=d(th).map(v=>v*1.7),Q=d(th-Math.PI/4).map(v=>v*.62),R=d(th+Math.PI/4).map(v=>v*.62),z=.012*k;
  const c=[(P[0]+Q[0]+R[0])/3,(P[1]+Q[1]+R[1])/3,0];
  U.push({color:COLS_MOD[k%2],partes:[{poly:[P,Q,R].map(p=>[p[0]-c[0],p[1]-c[1],z])}],destino:{o:c,x:[1,0,0],y:[0,1,0],z:[0,0,1]}});}
 return {U,dur:12};}
/* Caja masu: el último paso en volumen. Fondo fijo, cuatro paredes que giran sobre el borde del fondo
   y, en cada esquina, dos triángulos (la esquina partida por su diagonal) que se meten hacia dentro sobre la pared vecina. */
function montajeMasu(){let paredes=[],tris=[];
 function build(T,grupo){const fr=new T.Color(COL.front),bk=new T.Color(COL.back),osc=document.documentElement.dataset.theme==='dark';
  const mF=new T.MeshStandardMaterial({color:bk,roughness:.85,side:T.FrontSide,flatShading:true,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
  const mB=new T.MeshStandardMaterial({color:fr,roughness:.85,side:T.BackSide,flatShading:true,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
  const mL=new T.LineBasicMaterial({color:osc?0x0b0e12:0x3b342e,transparent:true,opacity:.75});
  /* polígono en el plano y=0 (cara de dentro hacia +y) con su contorno */
  const pieza=(pts,yo)=>{const g=new T.Group(),pos=[];for(let k=1;k<pts.length-1;k++){const A=pts[0],B=pts[k],C=pts[k+1];pos.push(A[0],yo,A[1],C[0],yo,C[1],B[0],yo,B[1]);}
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.computeVertexNormals();
   g.add(new T.Mesh(geo,mF),new T.Mesh(geo,mB));const lin=[];pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];lin.push(p[0],yo,p[1],q[0],yo,q[1]);});
   const lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(lin,3));g.add(new T.LineSegments(lg,mL));return g;};
  grupo.add(pieza([[-1,-1],[1,-1],[1,1],[-1,1]],0));
  for(let k=0;k<4;k++){const lado=new T.Group();lado.rotation.y=-k*Math.PI/2;grupo.add(lado);
   /* pared norte en coordenadas propias: bisagra en z=-1 */
   const piv=new T.Group();piv.position.set(0,0,-1);lado.add(piv);piv.add(pieza([[-1,0],[-1,-1],[1,-1],[1,0]],0));paredes.push(piv);
   const e=.015;
   const tA=new T.Group();tA.position.set(-1,0,0);tA.add(pieza([[0,0],[-1,-1],[0,-1]],e));piv.add(tA);tris.push({g:tA,s:-1});
   const tB=new T.Group();tB.position.set(1,0,0);tB.add(pieza([[0,0],[0,-1],[1,-1]],e));piv.add(tB);tris.push({g:tB,s:1});}}
 function update(t){const a=suave(t/.55)*Math.PI/2,b=suave((t-.35)/.6)*Math.PI/2;
  for(const p of paredes)p.rotation.x=a;for(const q of tris)q.g.rotation.z=q.s*b;}
 return {custom:true,build,update,dur:7};}
const MONTAJES={cubo6:montajeCubo6,kusu12:montajeKusu12,anillo8:montajeAnillo8,masu:montajeMasu};
function nrm3(v){const l=Math.hypot(...v)||1;return v.map(c=>c/l);}
/* ---- construcción en la escena ---- */
function construirMontaje(){const v=V3.T,T=v.T,def=MONTAJES[V3.m.def.montaje];if(!def)return;const D=def();
 if(D.custom){D.build(T,v.grupo);V3.mont={custom:D,dur:D.dur};actualizarMontaje();return;}
 const N=D.U.length,R=Math.max(4.2,N*.55),osc=document.documentElement.dataset.theme==='dark';
 const mods=D.U.map((u,i)=>{const g=new T.Group();const mat=new T.MeshStandardMaterial({color:new T.Color(u.color),roughness:.8,metalness:0,side:T.DoubleSide,flatShading:true,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
  const lmat=new T.LineBasicMaterial({color:osc?0x0b0e12:0x3b342e,transparent:true,opacity:.8});
  const bis=[];
  for(const p of u.partes){const piv=new T.Group();let pts=p.poly;
   if(p.bisagra){piv.position.set(...p.bisagra.p);pts=pts.map(q=>sub3(q,p.bisagra.p));bis.push({piv,eje:new T.Vector3(...p.bisagra.eje),ang:p.bisagra.ang});}
   const pos=[];for(let k=1;k<pts.length-1;k++)pos.push(...pts[0],...pts[k],...pts[k+1]);
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.computeVertexNormals();
   piv.add(new T.Mesh(geo,mat));
   const lin=[];for(let k=0;k<pts.length;k++)lin.push(...pts[k],...pts[(k+1)%pts.length]);
   if(p.diag){const d0=p.bisagra?p.diag.map(q=>sub3(q,p.bisagra.p)):p.diag;lin.push(...d0[0],...d0[1]);}
   const lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(lin,3));piv.add(new T.LineSegments(lg,lmat));
   g.add(piv);}
  /* destino */
  const d=u.destino,mD=new T.Matrix4().makeBasis(new T.Vector3(...d.x),new T.Vector3(...d.y),new T.Vector3(...d.z));mD.setPosition(...d.o);
  const pD=new T.Vector3(),qD=new T.Quaternion(),sD=new T.Vector3();mD.decompose(pD,qD,sD);
  /* salida: en corro sobre la mesa, boca arriba */
  const an=i/N*Math.PI*2,pS=new T.Vector3(Math.cos(an)*R,-2.6,Math.sin(an)*R);
  const mS=new T.Matrix4().makeBasis(new T.Vector3(-Math.sin(an),0,Math.cos(an)),new T.Vector3(Math.cos(an),0,Math.sin(an)),new T.Vector3(0,1,0));
  const qS=new T.Quaternion().setFromRotationMatrix(mS);
  v.grupo.add(g);return {g,bis,pS,qS,pD,qD};});
 V3.mont={mods,dur:D.dur,N};actualizarMontaje();}
const suave=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
function actualizarMontaje(){const M=V3.mont;if(!M)return;
 if(M.custom){M.custom.update(V3.t||0);const r=$('#m3dT');if(r)r.value=V3.t||0;pedir3D();return;}const t=V3.t||0,f0=.18,u=suave(t/f0);
 M.mods.forEach((m,i)=>{for(const b of m.bis)b.piv.quaternion.setFromAxisAngle(b.eje,b.ang*u);
  const s=suave((t-f0-(1-f0)*i/M.N)/((1-f0)/M.N));
  m.g.position.lerpVectors(m.pS,m.pD,s);m.g.position.y+=Math.sin(Math.PI*s)*1.2;
  m.g.quaternion.slerpQuaternions(m.qS,m.qD,s);});
 const r=$('#m3dT');if(r)r.value=t;pedir3D();}
function jugarMontaje(on){V3.jugando=on;$('#m3dPlay').textContent=on?'⏸':'▶';if(!on)return;
 if((V3.t||0)>=1)V3.t=0;let last=performance.now();
 const paso=now=>{if(!V3.jugando||V3.modo!=='montaje'||$('#modal3d').style.display!=='flex'){jugarMontaje(false);return;}
  V3.t=Math.min(1,(V3.t||0)+(now-last)/1000/V3.mont.dur);last=now;actualizarMontaje();
  if(V3.t>=1){jugarMontaje(false);return;}requestAnimationFrame(paso);};
 requestAnimationFrame(paso);}
