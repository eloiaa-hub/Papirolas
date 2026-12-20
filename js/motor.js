/* Papirolas · Motor de plegado plano (geometría, capas y operaciones) */
'use strict';
const R2=Math.SQRT2;
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]], add=(a,b)=>[a[0]+b[0],a[1]+b[1]], mulS=(a,k)=>[a[0]*k,a[1]*k];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1], len=a=>Math.hypot(a[0],a[1]);
const nrm=a=>{const l=len(a)||1;return [a[0]/l,a[1]/l];};
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t], mid=(a,b)=>lerp(a,b,.5), dist=(a,b)=>len(sub(a,b));
function ap(M,p){return [M[0]*p[0]+M[2]*p[1]+M[4], M[1]*p[0]+M[3]*p[1]+M[5]];}
function mulM(A,B){return [A[0]*B[0]+A[2]*B[1],A[1]*B[0]+A[3]*B[1],A[0]*B[2]+A[2]*B[3],A[1]*B[2]+A[3]*B[3],A[0]*B[4]+A[2]*B[5]+A[4],A[1]*B[4]+A[3]*B[5]+A[5]];}
function detM(M){return M[0]*M[3]-M[1]*M[2];}
function invM(M){const d=detM(M),a=M[3]/d,b=-M[1]/d,c=-M[2]/d,e=M[0]/d;return [a,b,c,e,-(a*M[4]+c*M[5]),-(b*M[4]+e*M[5])];}
function reflM(P,u){const c=u[0]*u[0]-u[1]*u[1],s=2*u[0]*u[1];const t=[c*P[0]+s*P[1],s*P[0]-c*P[1]];return [c,s,s,-c,P[0]-t[0],P[1]-t[1]];}
function rotAbout(deg,c){const r=deg*Math.PI/180,co=Math.cos(r),si=Math.sin(r);return [co,si,-si,co,c[0]-co*c[0]+si*c[1],c[1]-si*c[0]-co*c[1]];}
function side(P,u,p){return u[0]*(p[1]-P[1])-u[1]*(p[0]-P[0]);}
function reflP(P,u,p){const v=sub(p,P),s=dot(v,u);return sub(mulS(add(P,mulS(u,s)),2),p);}
function area(q){let s=0;for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length];s+=a[0]*b[1]-b[0]*a[1];}return s/2;}
function centroid(q){let x=0,y=0;for(const p of q){x+=p[0];y+=p[1];}return [x/q.length,y/q.length];}
function dedupe(q){const o=[];for(const p of q){const l=o[o.length-1];if(!l||Math.abs(l[0]-p[0])+Math.abs(l[1]-p[1])>1e-10)o.push(p);}
 while(o.length>1){const a=o[0],b=o[o.length-1];if(Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])<=1e-10)o.pop();else break;}return o;}
function clipHalf(q,P,u,sg){const o=[],n=q.length;for(let i=0;i<n;i++){const a=q[i],b=q[(i+1)%n];const da=sg*side(P,u,a),db=sg*side(P,u,b);
 if(da>=-1e-12)o.push(a);
 if((da>1e-12&&db<-1e-12)||(da<-1e-12&&db>1e-12)){const t=da/(da-db);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}}
 return dedupe(o);}
function convexClip(sj,cl){const o=area(cl)>0?1:-1;let out=sj;for(let i=0;i<cl.length&&out.length>=3;i++){const a=cl[i],b=cl[(i+1)%cl.length];out=clipHalf(out,a,nrm(sub(b,a)),o);}return out.length>=3?out:[];}
function inConvex(q,p,eps){let pos=0,neg=0;for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length];const s=side(a,nrm(sub(b,a)),p);if(s>eps)pos++;else if(s<-eps)neg++;}return !(pos&&neg);}
function segClip(a,b,q){const o=area(q)>0?1:-1;let t0=0,t1=1;for(let i=0;i<q.length;i++){const p=q[i],r=q[(i+1)%q.length],u=nrm(sub(r,p));
 const fa=o*side(p,u,a),fb=o*side(p,u,b);if(fa<-1e-9&&fb<-1e-9)return null;
 if(fa<-1e-9)t0=Math.max(t0,fa/(fa-fb));else if(fb<-1e-9)t1=Math.min(t1,fa/(fa-fb));}
 if(t1-t0<1e-6)return null;return [lerp(a,b,t0),lerp(a,b,t1)];}
function clipLineBox(P,u,b){let t0=-1e9,t1=1e9;const L=[[b.x0,b.x1,0],[b.y0,b.y1,1]];
 for(const [lo,hi,k] of L){if(Math.abs(u[k])<1e-12){if(P[k]<lo||P[k]>hi)return null;}else{let a=(lo-P[k])/u[k],c=(hi-P[k])/u[k];if(a>c)[a,c]=[c,a];t0=Math.max(t0,a);t1=Math.min(t1,c);}}
 if(t1<=t0)return null;return [add(P,mulS(u,t0)),add(P,mulS(u,t1))];}

/* Estado del papel: caras convexas con su polígono original (o), su transformación (M) y su capa (z) */
function paperNew(w,h,ini){let M=[1,0,0,1,0,0];if(ini==='rombo')M=rotAbout(45,[w/2,h/2]);
 return {faces:[{o:[[0,0],[w,0],[w,h],[0,h]],M,z:0}],creases:[],cp:[],w,h};}
function cloneSt(s){return {faces:s.faces.map(f=>({o:f.o,M:f.M,z:f.z,tag:f.tag})),creases:s.creases.slice(),cp:(s.cp||[]).slice(),w:s.w,h:s.h};}
function curPoly(f){return f.o.map(p=>ap(f.M,p));}
function normZ(fs){fs.slice().sort((a,b)=>a.z-b.z).forEach((f,i)=>f.z=i);}
function stateBox(st){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const f of st.faces)for(const p of curPoly(f)){if(p[0]<x0)x0=p[0];if(p[0]>x1)x1=p[0];if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1];}return {x0,y0,x1,y1};}
function posOf(st,o){let best=null,bd=1e9;for(const f of st.faces){if(inConvex(f.o,o,1e-7))return ap(f.M,o);
 const c=centroid(f.o),d=dist(c,o);if(d<bd){bd=d;best=f;}}return ap(best.M,o);}
/* Separa las caras en la parte que se mueve y la que se queda. «lim» (opcional) limita la zona que se mueve con más semiplanos. */
function splitFaces(st,P,u,sg,selFn,lim){const keep=[],mov=[];const H=[{P,u,sg}].concat(lim||[]);
 const mk=(f,poly)=>{const Mi=invM(f.M);return {o:poly.map(p=>ap(Mi,p)),M:f.M,z:f.z,tag:f.tag};};
 for(const f of st.faces){if(selFn&&!selFn(f)){keep.push(f);continue;}
  const cur=curPoly(f);
  let inside=true,outside=false;for(const h of H){let mx=-1e9,mn=1e9;for(const p of cur){const v=h.sg*side(h.P,h.u,p);if(v>mx)mx=v;if(v<mn)mn=v;}
   if(mx<=1e-9){outside=true;break;}if(mn<-1e-9)inside=false;}
  if(outside){keep.push(f);continue;}if(inside){mov.push(f);continue;}
  let rest=cur;for(const h of H){const fuera=clipHalf(rest,h.P,h.u,-h.sg);if(fuera.length>=3&&Math.abs(area(fuera))>1e-9)keep.push(mk(f,fuera));
   rest=clipHalf(rest,h.P,h.u,h.sg);if(rest.length<3)break;}
  if(rest.length>=3&&Math.abs(area(rest))>1e-9)mov.push(mk(f,rest));}
 return {keep,mov};}
function topSelect(st,P,u,sg){/* capa de encima en la zona que se mueve */const parts=[];
 for(const f of st.faces){const a=clipHalf(curPoly(f),P,u,sg);if(a.length>=3&&Math.abs(area(a))>1e-8)parts.push({f,poly:a,z:f.z});}
 const S=new Set();for(const p of parts){let cov=false;for(const q of parts){if(q.z>p.z){const c=convexClip(p.poly,q.poly);if(c.length>=3&&Math.abs(area(c))>1e-7){cov=true;break;}}}if(!cov)S.add(p.f);}
 return S;}
function creasesFrom(mov,P,u){const out=[];for(const m of mov){const cp=curPoly(m),Mi=invM(m.M);
 for(let i=0;i<cp.length;i++){const a=cp[i],b=cp[(i+1)%cp.length];if(Math.abs(side(P,u,a))<1e-7&&Math.abs(side(P,u,b))<1e-7&&dist(a,b)>1e-6)out.push([ap(Mi,a),ap(Mi,b)]);}}return out;}

/* Patrón de pliegues (crease pattern): segmentos en el papel original con su tipo visto desde la cara de delante */
function cpFrom(mov,P,u,kind){const out=[];for(const m of mov){const cp=curPoly(m),Mi=invM(m.M),front=detM(m.M)>0;
 for(let i=0;i<cp.length;i++){const a=cp[i],b=cp[(i+1)%cp.length];if(Math.abs(side(P,u,a))<1e-7&&Math.abs(side(P,u,b))<1e-7&&dist(a,b)>1e-6){
  let t;if(kind==='cortar')t='C';else{const v=(kind==='monte'||kind==='interior')?'M':'V';t=front?v:(v==='V'?'M':'V');}
  out.push({a:ap(Mi,a),b:ap(Mi,b),t});}}}return out;}
function cpOf(st){const out=[];for(const c of st.cp||[]){if(out.some(d=>(dist(d.a,c.a)<1e-6&&dist(d.b,c.b)<1e-6)||(dist(d.a,c.b)<1e-6&&dist(d.b,c.a)<1e-6)))continue;out.push(c);}return out;}
/* Cara visible (la de más arriba) en un punto: devuelve el punto equivalente en el papel original */
function faceAt(st,p){const fs=st.faces.slice().sort((a,b)=>b.z-a.z);for(const f of fs){if(inConvex(curPoly(f),p,1e-9))return {f,o:ap(invM(f.M),p)};}return null;}

/* Aplica una operación ya resuelta. Devuelve el nuevo estado y los datos para animar. */
function applyOp(st,r){
 if(r.f==='compuesto'){let s=st;for(const sr of r.subs)s=applyOp(s,sr).st;
  const pairs=s.faces.map(fa=>{const c=centroid(fa.o);let fb=st.faces.find(f=>inConvex(f.o,c,1e-7));
   if(!fb){let bd=1e9;for(const f of st.faces){const d=dist(centroid(f.o),c);if(d<bd){bd=d;fb=f;}}}
   return {o:fa.o,Mb:fb.M,Ma:fa.M,zb:fb.z,za:fa.z};});
  return {st:cloneSt(s),anim:{type:'morph',pairs,creases:st.creases}};}
 if(r.f==='mapa'){/* cada zona (polígono convexo en coordenadas actuales) se mueve con su isometría; capas por profundidad */
  const out=[];for(const f of st.faces){const cur=curPoly(f),Mi=invM(f.M);
   for(const g of r.regs){if(g.sel&&!g.sel(f))continue;const c=convexClip(cur,g.poly);if(c.length<3||Math.abs(area(c))<1e-10)continue;
    const flip=detM(g.M)<0;out.push({o:c.map(p=>ap(Mi,p)),M:mulM(g.M,f.M),z:(g.d||0)*100000+(flip?-f.z:f.z),tag:g.tag?(f.tag||[]).concat([g.tag]):f.tag});}}
  const ns=cloneSt(st);ns.faces=out;normZ(ns.faces);return {st:ns,anim:null};}
 if(r.f==='etiquetar'){const ns=cloneSt(st);ns.faces.forEach(f=>{const c=centroid(curPoly(f));
   if((!r.sel||r.sel(f))&&(r.lim||[]).every(h=>h.sg*side(h.P,h.u,c)>0))f.tag=(f.tag||[]).concat([r.tag]);});return {st:ns,anim:null};}
 if(r.f==='partir'){const {keep,mov}=splitFaces(st,r.P,r.u,1,null);const ns=cloneSt(st);ns.faces=keep.concat(mov).map(f=>({o:f.o,M:f.M,z:f.z,tag:f.tag}));return {st:ns,anim:null};}
 if(r.f==='ordenar'){const ns=cloneSt(st);ns.faces.forEach(f=>{const o=centroid(f.o),c=centroid(curPoly(f));f.z=r.z(o[0],o[1],c[0],c[1],f);});normZ(ns.faces);return {st:ns,anim:null};}
 if(r.f==='girar'){const b=stateBox(st),cx=(b.x0+b.x1)/2,F=[-1,0,0,1,2*cx,0];const ns=cloneSt(st);
  ns.faces.forEach(f=>{f.M=mulM(F,f.M);f.z=-f.z;});normZ(ns.faces);return {st:ns,anim:{type:'girar',cx,faces:st.faces,creases:st.creases}};}
 if(r.f==='rotar'){const b=stateBox(st),c=[(b.x0+b.x1)/2,(b.y0+b.y1)/2],R=rotAbout(r.ang,c);const ns=cloneSt(st);
  ns.faces.forEach(f=>{f.M=mulM(R,f.M);});return {st:ns,anim:{type:'rotar',c,ang:r.ang,faces:st.faces,creases:st.creases}};}
 let sel=r.sel||null;if(r.capas==='sup'&&r.sel){const S=topSelect(st,r.P,r.u,r.sign);sel=f=>S.has(f)&&r.sel(f);}else if(r.capas==='sup'){const S=topSelect(st,r.P,r.u,r.sign);sel=f=>S.has(f);}
 const {keep,mov}=splitFaces(st,r.P,r.u,r.sign,sel,r.lim);
 if(!mov.length)return {st:cloneSt(st),anim:null};
 if(r.f==='cortar'){const ns={faces:keep.map(f=>({o:f.o,M:f.M,z:f.z,tag:f.tag})),creases:st.creases.slice(),cp:(st.cp||[]).concat(cpFrom(mov,r.P,r.u,'cortar')),w:st.w,h:st.h};normZ(ns.faces);
  return {st:ns,anim:{type:'cortar',keep,mov,P:r.P,u:r.u,sign:r.sign,creases:st.creases}};}
 const nc=(r.f==='marcar'||r.marca)?creasesFrom(mov,r.P,r.u):[];
 const ncp=cpFrom(mov,r.P,r.u,r.f);
 if(r.f==='marcar'){const ns=cloneSt(st);ns.creases=st.creases.concat(nc);ns.cp=ns.cp.concat(ncp);return {st:ns,anim:{type:'marcar',kind:'valle',keep,mov,P:r.P,u:r.u,creases:ns.creases}};}
 const R=reflM(r.P,r.u);let zmax=-1e9,zmin=1e9,mmax=-1e9,mmin=1e9;
 for(const f of st.faces){zmax=Math.max(zmax,f.z);zmin=Math.min(zmin,f.z);}for(const f of mov){mmax=Math.max(mmax,f.z);mmin=Math.min(mmin,f.z);}
 const midz=(mmin+mmax)/2;
 const movN=mov.map(f=>{let z;
  if(r.f==='monte')z=zmin-1-(f.z-mmin);
  else if(r.f==='interior')z=midz+(midz-f.z)*0.5;
  else if(r.f==='exterior')z=f.z>=midz?zmax+1+(f.z-midz):zmin-1-(midz-f.z);
  else z=zmax+1+(mmax-f.z);
  return {o:f.o,M:mulM(R,f.M),z,tag:r.tag?(f.tag||[]).concat([r.tag]):f.tag};});
 const ns={faces:keep.map(f=>({o:f.o,M:f.M,z:f.z,tag:f.tag})).concat(movN),creases:st.creases.concat(nc),cp:(st.cp||[]).concat(ncp),w:st.w,h:st.h};normZ(ns.faces);
 return {st:ns,anim:{type:'fold',kind:r.f,keep,mov,P:r.P,u:r.u,creases:st.creases}};}

/* Convierte una operación escrita con «puntos de referencia» en una operación concreta */
function resolve(op,st){
 if(op.f==='girar'||op.f==='rotar')return {f:op.f,ang:op.ang||0};
 if(op.f==='ordenar')return {f:'ordenar',z:op.z};
 if(op.f==='etiquetar'){const S={p:(x,y)=>posOf(st,[x,y]),st};const lim=op.lim?op.lim(S).map(l=>{const uu=nrm(sub(l[1],l[0]));return {P:l[0],u:uu,sg:side(l[0],uu,l[2])>=0?1:-1};}):[];
  return {f:'etiquetar',tag:op.tag,lim,sel:op.sel?(f=>{const c=centroid(f.o);return op.sel(c[0],c[1],f);}):null};}
 if(op.f==='mapa'){const regs=op.regs({p:(x,y)=>posOf(st,[x,y]),st});return {f:'mapa',regs:regs.map(g=>Object.assign({},g,{sel:g.sel?(f=>{const c=centroid(f.o);return g.sel(c[0],c[1],f);}):null}))};}
 if(op.f==='partir'){const L=op.linea({p:(x,y)=>posOf(st,[x,y]),st});return {f:'partir',P:L[0],u:nrm(sub(L[1],L[0]))};}
 if(op.f==='compuesto'){const S0={p:(x,y)=>posOf(st,[x,y]),st};let s=st;const subs=[];
  for(const so of op.subs){const r=so.P?so:resolve(so,s);subs.push(r);s=applyOp(s,r).st;}
  const ann=op.lineas?op.lineas(S0).map(l=>({f:l[0],a:l[1],b:l[2]})):[];
  return {f:'compuesto',subs,ann,arrows:op.flechas?op.flechas(S0):[]};}
 const S={p:(x,y)=>posOf(st,[x,y]),st};let A,B,mv,arrow;
 if(op.onto){const [X,Y]=op.onto(S);A=mid(X,Y);const d=sub(Y,X);B=[A[0]-d[1],A[1]+d[0]];mv=op.mover?op.mover(S):X;arrow=[X,Y];}
 else{const L=op.linea(S);A=L[0];B=L[1];mv=op.mover(S);}
 const u=nrm(sub(B,A)),sign=side(A,u,mv)>=0?1:-1;
 if(!arrow&&op.f!=='cortar')arrow=[mv,reflP(A,u,mv)];
 let sel=null;
 if(op.sel)sel=f=>{const c=centroid(f.o);return op.sel(c[0],c[1],f);};
 else if(op.selCur)sel=f=>{const c=centroid(curPoly(f));return op.selCur(c[0],c[1]);};
 let lim=null;if(op.lim)lim=op.lim(S).map(l=>{const uu=nrm(sub(l[1],l[0]));return {P:l[0],u:uu,sg:side(l[0],uu,l[2])>=0?1:-1};});
 return {f:op.f,P:A,u,sign,sel,lim,tag:op.tag,capas:op.capas||'todas',arrow,marca:!!op.marca};}

function buildModel(def){
 const st0=paperNew(def.papel.w,def.papel.h,def.inicio);if(def.base)def.base(st0);
 const states=[st0],steps=[];let st=st0;
 for(const p of def.pasos){const ops=[];let s=st;
  for(const op of p.ops){const r=op.P?op:resolve(op,s);const res=applyOp(s,r);ops.push({r,before:s,after:res.st,anim:res.anim});s=res.st;}
  const TR=typeof tr==='function'?tr:(x=>x);steps.push({txt:p.t&&TR(p.t),tip:p.tip&&TR(p.tip),ops});st=s;states.push(st);}
 return {def,states,steps};}

/* ---------- Puntos de referencia auxiliares para los modelos ---------- */
function ala(s,W,d){const A=s.p(.5,0),B=s.p(.5,R2),u=nrm(sub(B,A)),n=[-u[1],u[0]];const sg=dot(sub(W,A),n)>0?1:-1;const off=mulS(n,d*sg);return [add(A,off),add(B,off)];}
function horiz(Q){return [Q,[Q[0]+1,Q[1]]];}
function ejes(O,T){const up=nrm(sub(T,O));return {up,rt:[-up[1],up[0]],a:dist(O,T)};}
function at(O,E,x,y){return add(O,add(mulS(E.rt,x*E.a),mulS(E.up,y*E.a)));}

