/* Papirolas · Vista 3D con Three.js (como Mol3D): girar, desplazar y zoom con el ratón o los dedos */
'use strict';
const V3={m:null,modo:'capas',sep:.35,polys:[],T:null};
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
const sub3=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function iniciar3D(){if(V3.T)return;const T=window.THREE,cv=$('#c3d');
 const r=new T.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
 r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.05;
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(35,1,.001,100);cam.position.set(1.2,1,1.6);
 const ctl=new T.OrbitControls(cam,cv);ctl.enableDamping=false;ctl.screenSpacePanning=true;ctl.zoomToCursor=true;
 scene.add(new T.HemisphereLight(0xffffff,0xd8d2c8,1.1));const l1=new T.DirectionalLight(0xffffff,1.6);l1.position.set(-2,3,4);scene.add(l1);
 const l2=new T.DirectionalLight(0xffffff,.5);l2.position.set(3,-1,-2);scene.add(l2);
 const grupo=new T.Group();scene.add(grupo);
 V3.T={T,r,scene,cam,ctl,grupo,pend:false};
 ctl.addEventListener('change',pedir3D);
 new ResizeObserver(()=>{ajustar3D();}).observe(cv.parentElement);
 colores3D();}
function pedir3D(){const v=V3.T;if(!v||v.pend)return;v.pend=true;requestAnimationFrame(()=>{v.pend=false;v.r.render(v.scene,v.cam);});}
function ajustar3D(){const v=V3.T;if(!v)return;const cv=$('#c3d'),w=cv.clientWidth,h=cv.clientHeight;if(w<2||h<2)return;
 v.r.setSize(w,h,false);v.cam.aspect=w/h;v.cam.updateProjectionMatrix();pedir3D();}
function colores3D(){const v=V3.T;if(!v)return;const osc=document.documentElement.dataset.theme==='dark';
 v.scene.background=new v.T.Color(osc?'#1a1f25':'#eef0f2');construir3D();}
function construir3D(){const v=V3.T;if(!v||!V3.m)return;const T=v.T,m=V3.m,inv=m.def.cara==='blanco';
 $('#m3dTiempo').hidden=V3.modo!=='montaje';
 if(V3.modo==='montaje'){$('#m3dSepBox').style.visibility='hidden';v.grupo.children.slice().forEach(o=>{v.grupo.remove(o);o.traverse(c=>{c.geometry&&c.geometry.dispose();c.material&&c.material.dispose();});});construirMontaje();return;}
 V3.mont=null;
 V3.polys=V3.modo==='abierta'&&MALLAS[m.def.id]?MALLAS[m.def.id]():polysCapas(m.states[m.states.length-1],inv);
 $('#m3dSepBox').style.visibility=V3.modo==='capas'?'visible':'hidden';
 v.grupo.children.slice().forEach(o=>{v.grupo.remove(o);o.traverse(c=>{c.geometry&&c.geometry.dispose();c.material&&c.material.dispose();});});
 const cubos={ff:[],bf:[],fb:[],bb:[]},lineas=[];
 for(const P of V3.polys){let pts=P.p;let n=cross3(sub3(pts[1],pts[0]),sub3(pts[2],pts[0]));if(dot3(n,P.n)<0){pts=pts.slice().reverse();}
  const tri=[];for(let i=1;i<pts.length-1;i++)tri.push(...pts[0],...pts[i],...pts[i+1]);
  cubos[P.cn+'f'].push(...tri);cubos[P.co+'b'].push(...tri);
  for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];lineas.push(...a,...b);}}
 const col={f:COL.front,b:COL.back};
 for(const k in cubos){if(!cubos[k].length)continue;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(cubos[k],3));g.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({color:new T.Color(col[k[0]]),roughness:.85,metalness:0,side:k[1]==='f'?T.FrontSide:T.BackSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1,flatShading:true});
  v.grupo.add(new T.Mesh(g,mat));}
 const gl=new T.BufferGeometry();gl.setAttribute('position',new T.Float32BufferAttribute(lineas,3));
 v.grupo.add(new T.LineSegments(gl,new T.LineBasicMaterial({color:document.documentElement.dataset.theme==='dark'?0x0b0e12:0x3b342e,transparent:true,opacity:.75})));
 pedir3D();}
function encuadrar3D(dir){const v=V3.T;if(!v)return;const T=v.T,box=new T.Box3().setFromObject(v.grupo);if(box.isEmpty())return;
 const sph=box.getBoundingSphere(new T.Sphere()),d=sph.radius/Math.sin(v.cam.fov*Math.PI/360)*1.15;
 const D=new T.Vector3(...(dir||[.55,.45,.75])).normalize();v.cam.position.copy(sph.center).addScaledVector(D,d);v.cam.near=d/100;v.cam.far=d*100;v.cam.updateProjectionMatrix();
 v.ctl.target.copy(sph.center);v.ctl.update();pedir3D();}
function abrir3D(m){V3.m=m;const tiene=!!MALLAS[m.def.id];$('#m3dAbierta').disabled=!tiene;V3.modo=tiene?'abierta':'capas';
 const mon=!!(m.def.montaje&&MONTAJES[m.def.montaje]);$('#m3dMontaje').hidden=!mon;$('#m3dMontaje').textContent=m.def.montaje==='masu'?tr('📦 Formar la caja'):tr('🧩 Montaje');if(mon){V3.modo='montaje';V3.t=0;}
 $$('#m3dModo button').forEach(b=>b.classList.toggle('on',b.dataset.v===V3.modo));
 $('#m3dTit').textContent=tr('Vista 3D')+' · '+m.def.nombre;$('#modal3d').style.display='flex';
 if(!window.THREE){$('#m3dHint').textContent=tr('No se ha podido cargar la librería 3D (js/lib/three-bundle.js).');return;}
 iniciar3D();ajustar3D();construir3D();encuadrar3D(V3.modo==='montaje'?[.35,.6,.75]:null);if(V3.modo==='montaje')setTimeout(()=>jugarMontaje(true),500);}
function dibujar3D(){construir3D();}
function initVista3D(){
 $$('#m3dModo button').forEach(b=>b.onclick=()=>{if(b.disabled)return;V3.modo=b.dataset.v;$$('#m3dModo button').forEach(x=>x.classList.toggle('on',x===b));if(V3.modo==='montaje')V3.t=0;construir3D();encuadrar3D(V3.modo==='montaje'?[.35,.6,.75]:null);if(V3.modo==='montaje')jugarMontaje(true);});
 $('#m3dPlay').onclick=()=>jugarMontaje(!V3.jugando);
 $('#m3dT').oninput=()=>{jugarMontaje(false);V3.t=+$('#m3dT').value;actualizarMontaje();};
 $('#m3dSep').oninput=()=>{V3.sep=+$('#m3dSep').value;construir3D();};
 $$('#m3dVistas [data-cam]').forEach(b=>b.onclick=()=>{const d={encuadrar:null,iso:[.55,.45,.75],frente:[0,0,1],arriba:[0,1,.0001],lado:[1,0,0]}[b.dataset.cam];encuadrar3D(d);});
 $('#m3dImagen').onclick=()=>{const v=V3.T;if(!v)return;v.r.render(v.scene,v.cam);const a=document.createElement('a');a.href=$('#c3d').toDataURL('image/png');a.download=nomArchivo(V3.m)+'_3D.png';a.click();};
 $('#m3dCerrar').onclick=()=>{$('#modal3d').style.display='none';V3.jugando=false;};
 $('#modal3d').addEventListener('click',ev=>{if(ev.target.id==='modal3d')$('#modal3d').style.display='none';});}
