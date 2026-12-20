/* Papirolas · Dibujo SVG del papel, líneas de pliegue, flechas y animaciones */
'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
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
function opPts(r){if(!r)return [];let o=arrowPts(r.arrow);if(r.arrows)for(const a of r.arrows)o=o.concat(arrowPts(a));return o;}
function annArrows(step){const pts=[];if(step)for(const o of step.ops)pts.push(...opPts(o.r));return pts;}
function fitView(pts,pad){const b=boxOfPts(pts);let w=b.x1-b.x0,h=b.y1-b.y0;const m=Math.max(w,h,.2)*(pad||.12);
 w+=2*m;h+=2*m;const minS=.35;if(w<minS){b.x0-=(minS-w)/2;w=minS;}if(h<minS){b.y0-=(minS-h)/2;h=minS;}
 return [b.x0-m,b.y0-m,w,h];}
const lerpV=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
function decoOf(def,st){return def&&def.deco?def.deco({p:(x,y)=>posOf(st,[x,y]),st}):null;}

/* -------- elementos dibujables -------- */
function crSegs(f,creases,map){const out=[];for(const c of creases){const cl=segClip(c[0],c[1],f.o);if(cl){let a=ap(f.M,cl[0]),b=ap(f.M,cl[1]);if(map){a=map(a);b=map(b);}out.push([a,b]);}}return out;}
function itemsStatic(st){return st.faces.slice().sort((a,b)=>a.z-b.z).map(f=>({pts:curPoly(f),sgn:Math.sign(detM(f.M)),cr:crSegs(f,st.creases)}));}
function itemsAnim(an,t){
 if(an.type==='morph'){const its=an.pairs.map(q=>{const Mt=q.Mb.map((v,i)=>v+(q.Ma[i]-v)*t),d=detM(Mt);
   return {z:t<.5?q.zb:q.za,pts:q.o.map(p=>ap(Mt,p)),sgn:d>=0?1:-1,shade:.32*(1-Math.min(1,Math.abs(d))),cr:crSegs({o:q.o,M:Mt},an.creases)};});
  its.sort((a,b)=>a.z-b.z);return its;}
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
function lineSVG(a,b,f,sw){const E=ESTILO[f]||ESTILO.valle;
 return `<line x1="${f4(a[0])}" y1="${f4(a[1])}" x2="${f4(b[0])}" y2="${f4(b[1])}" stroke="${E.c}" stroke-width="${f4(sw*2)}" stroke-dasharray="${E.d.map(v=>f4(v*sw)).join(' ')}" stroke-linecap="round"/>`;}
function annotSVG(r,st,view,sw){
 if(!r)return '';
 const fs=view[3]*.055;
 const label=t=>`<text x="${f4(view[0]+view[2]*.5)}" y="${f4(view[1]+fs*1.25)}" font-size="${f4(fs)}" text-anchor="middle" fill="#2f6f73" font-weight="700" font-family="system-ui,Arial">${t}</text>`;
 if(r.f==='girar')return label(tr('⟲ Da la vuelta al modelo'));
 if(r.f==='rotar')return label((r.ang<0?'⟲ ':'⟳ ')+tr('Gira el modelo {0}°',Math.abs(r.ang)));
 if(r.f==='compuesto'){let s='';for(const l of r.ann||[]){const d=nrm(sub(l.b,l.a)),e=dist(l.a,l.b)*.06;s+=lineSVG(sub(l.a,mulS(d,e)),add(l.b,mulS(d,e)),l.f,sw);}
  for(const a of r.arrows||[])s+=arrowSVG(a[0],a[1],sw,a[2]||'valle');return s;}
 const b=stateBox(st),m=Math.max(b.x1-b.x0,b.y1-b.y0)*.07;b.x0-=m;b.y0-=m;b.x1+=m;b.y1+=m;
 const seg=clipLineBox(r.P,r.u,b);let s='';
 if(seg){s+=lineSVG(seg[0],seg[1],r.f,sw);
  if(r.f==='cortar'){const p=lerp(seg[0],seg[1],.12);s+=`<text x="${f4(p[0])}" y="${f4(p[1]-sw*3)}" font-size="${f4(fs*1.3)}" text-anchor="middle">✂</text>`;}}
 if(r.arrow)s+=arrowSVG(r.arrow[0],r.arrow[1],sw,r.f);
 return s;}
function decoSVG(list,sw){let s='';for(const d of list||[]){
 if(d.t==='c')s+=`<circle cx="${f4(d.p[0])}" cy="${f4(d.p[1])}" r="${f4(d.r)}" fill="${d.f||'#222'}"/>`;
 else if(d.t==='l')s+=`<line x1="${f4(d.a[0])}" y1="${f4(d.a[1])}" x2="${f4(d.b[0])}" y2="${f4(d.b[1])}" stroke="${d.f||'#222'}" stroke-width="${f4(d.w||sw)}" stroke-linecap="round"/>`;}return s;}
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
 const ty=op.anim.type;const dur=(ty==='marcar'?1700:ty==='rotar'?900:ty==='morph'?1900:1250)/(speed||1);const t0=performance.now();
 function fr(now){const t=Math.min(1,(now-t0)/dur),e=ease(t);
  el.innerHTML=svgOf(lerpV(vFrom,vTo,e),itemsAnim(op.anim,e),opt);
  if(t<1)requestAnimationFrame(fr);else res();}
 requestAnimationFrame(fr);});}
