/* Papirolas · Idiomas: castellano (original), valencià y English.
   Los textos se escriben en castellano en el código; tr('texto') busca su traducción en I18N[idioma].t
   (archivos i18n_va.js e i18n_en.js). Si falta una traducción, se ve en castellano. */
'use strict';
const IDIOMAS={es:'Castellano',va:'Valencià',en:'English'};
const LOCALE={es:'es-ES',va:'ca-ES',en:'en-GB'};
const I18N={es:{t:{},docs:{}}};
let LANG=(()=>{try{const s=localStorage.getItem('papiro_idioma');if(s&&IDIOMAS[s])return s;}catch(e){}
 const ls=(navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||'es']).map(l=>(l||'').toLowerCase());
 for(const l of ls){if(/^(ca|va)\b/.test(l)||/valencia/.test(l))return 'va';if(/^en\b/.test(l))return 'en';if(/^es\b/.test(l))return 'es';}
 return 'es';})();
const I18N_FALTAN=new Set();
function tr(s,...a){let r=s;
 if(s&&LANG!=='es'){const d=I18N[LANG]&&I18N[LANG].t;if(d&&Object.prototype.hasOwnProperty.call(d,s))r=d[s];else I18N_FALTAN.add(s);}
 return a.length?String(r).replace(/\{(\d)\}/g,(m,i)=>a[+i]):r;}
function numLoc(v,dec){return v.toLocaleString(LOCALE[LANG],{maximumFractionDigits:dec==null?1:dec});}
/* textos de las figuras: se traducen una vez al arrancar */
function traducirDatos(){if(LANG==='es')return;
 for(const d of MODELOS){d.nombre=tr(d.nombre);if(d.desc)d.desc=tr(d.desc);if(d.fin)d.fin=tr(d.fin);if(d.autorTxt)d.autorTxt=tr(d.autorTxt);}
 for(const d of DEMOS){d.nombre=tr(d.nombre);if(d.texto)d.texto=tr(d.texto);}
 for(const n of NAKASHIMA){n.es=LANG==='en'?n.en:tr(n.es);}}
/* HTML fijo de la página: bloques largos enteros y el resto texto a texto */
function traducirPagina(){const L=LANG;document.documentElement.lang=L==='va'?'ca':L;
 if(L==='es'||!I18N[L])return;const D=I18N[L].docs||{};
 for(const [id,k] of [['docAprender','aprender'],['docEnlaces','enlaces'],['docAyuda','ayuda']]){const e=document.getElementById(id);if(e&&D[k])e.innerHTML=D[k];}
 const saltar=new Set(['docAprender','docEnlaces','docAyuda']);
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT,{acceptNode(n){
  if(n.nodeType===1){if(saltar.has(n.id)||n.tagName==='SCRIPT'||n.tagName==='STYLE')return NodeFilter.FILTER_REJECT;return NodeFilter.FILTER_SKIP;}
  return n.nodeValue.trim()?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP;}});
 const nodos=[];while(w.nextNode())nodos.push(w.currentNode);
 for(const n of nodos){const v=n.nodeValue,k=v.trim();const r=tr(k);if(r!==k)n.nodeValue=v.replace(k,r);}
 document.querySelectorAll('[title],[placeholder]').forEach(e=>{if(e.closest('#docAprender,#docEnlaces,#docAyuda'))return;
  for(const a of ['title','placeholder']){const v=e.getAttribute(a);if(v){const r=tr(v);if(r!==v)e.setAttribute(a,r);}}});
 document.title=tr(document.title);}
function initIdioma(){const s=document.getElementById('bIdioma');if(!s)return;s.value=LANG;
 s.onchange=()=>{try{localStorage.setItem('papiro_idioma',s.value);}catch(e){}
  if(typeof V!=='undefined'&&V.m&&MODELOS.some(d=>d.id===V.m.def.id))location.hash='fig='+V.m.def.id;location.reload();};}

