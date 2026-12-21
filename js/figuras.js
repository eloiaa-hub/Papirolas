/* Papirolas · Figuras paso a paso y demostraciones.
   Cada paso usa puntos del papel ORIGINAL (s.p(x,y)) para situar líneas, así las figuras son fáciles de añadir. */
'use strict';
/* ======================= FIGURAS ======================= */
const MODELOS=[
{id:'a4',nombre:'Cuadrado a partir de un folio A4',grupo:'Preparar el papel',nivel:1,papel:{w:1,h:R2},inicio:'recto',cara:'color',
 desc:'Cómo sacar un cuadrado perfecto de un folio.',
 pasos:[
 {t:'Pon el folio en vertical. Lleva la esquina superior derecha hasta el borde izquierdo, de modo que el borde de arriba quede pegado al borde izquierdo.',ops:[{f:'valle',onto:s=>[s.p(1,0),s.p(0,1)]}]},
 {t:'Corta con tijeras la tira que sobra por debajo del triángulo (o márcala bien en los dos sentidos y rásgala con cuidado).',ops:[{f:'cortar',linea:s=>[s.p(0,1),s.p(1,1)],mover:s=>s.p(.5,R2)}]},
 {t:'Desdobla el triángulo.',ops:[{f:'valle',marca:true,linea:s=>[s.p(0,0),s.p(1,1)],mover:s=>s.p(1,0),sel:(x,y)=>y<x}]}
 ],fin:'¡Ya tienes un cuadrado con una diagonal marcada! Curiosidad: esa diagonal mide exactamente lo mismo que el lado largo del folio (proporción √2).'},

{id:'cometa',nombre:'Base cometa',grupo:'Bases',nivel:1,papel:{w:1,h:1},inicio:'rombo',cara:'blanco',
 desc:'La base más sencilla. De ella salen peces, cisnes, conejos...',
 pasos:[
 {t:'Cara blanca hacia arriba y el papel en rombo. Marca la diagonal vertical: lleva la esquina izquierda sobre la derecha y desdobla.',ops:[{f:'marcar',onto:s=>[s.p(0,1),s.p(1,0)]}]},
 {t:'Lleva los dos bordes de arriba hasta la línea central.',tip:'Empieza por la punta de arriba y alinea el borde con la marca antes de aplastar.',ops:[
  {f:'valle',onto:s=>[s.p(0,1),lerp(s.p(0,0),s.p(1,1),1/R2)]},
  {f:'valle',onto:s=>[s.p(1,0),lerp(s.p(0,0),s.p(1,1),1/R2)]}]}
 ],fin:'Esta es la base cometa. Fíjate: en la punta de arriba se forma un ángulo de 45° partido en dos de 22,5°.'},

{id:'vaso',nombre:'Vaso',grupo:'Figuras fáciles',nivel:1,papel:{w:1,h:1},inicio:'rombo',cara:'blanco',
 desc:'Un vaso de verdad: aguanta agua un rato.',
 pasos:[
 {t:'Cara blanca hacia arriba y el papel en rombo. Sube la esquina de abajo hasta la de arriba para formar un triángulo.',ops:[{f:'valle',onto:s=>[s.p(1,1),s.p(0,0)]}]},
 {t:'Lleva la esquina derecha hasta el borde izquierdo, de forma que el borde de arriba de la solapa quede horizontal.',ops:[{f:'valle',onto:s=>[s.p(1,0),lerp(s.p(0,1),s.p(0,0),2-R2)]}]},
 {t:'Lleva la esquina izquierda hasta la esquina de la solapa anterior, en el borde derecho.',ops:[{f:'valle',onto:s=>{const T=s.p(0,0),Q=lerp(s.p(0,1),T,2-R2);return [s.p(0,1),[2*T[0]-Q[0],Q[1]]];}}]},
 {t:'Baja la capa de delante de la punta de arriba y dóblala sobre las solapas.',tip:'Solo la capa de delante: la de detrás se queda arriba.',ops:[{f:'valle',linea:s=>horiz(lerp(s.p(.5,.5),s.p(0,0),2-R2)),mover:s=>s.p(0,0),sel:(x,y)=>x+y>1}]},
 {t:'Da la vuelta al modelo.',ops:[{f:'girar'}]},
 {t:'Baja también la otra punta.',ops:[{f:'valle',linea:s=>horiz(lerp(s.p(.5,.5),s.p(0,0),2-R2)),mover:s=>s.p(0,0),sel:(x,y)=>x+y<1}]}
 ],fin:'Separa un poco las dos capas de arriba para abrir la boca del vaso. ¡Ya puedes usarlo!'},

{id:'sombrero',nombre:'Sombrero',grupo:'Figuras fáciles',nivel:1,papel:{w:1,h:R2},inicio:'recto',cara:'color',
 desc:'El gorro de toda la vida. Con una hoja de periódico sale de tu talla.',
 pasos:[
 {t:'Folio en vertical. Dobla por la mitad bajando el borde de arriba hasta el de abajo.',ops:[{f:'valle',onto:s=>[s.p(.5,0),s.p(.5,R2)]}]},
 {t:'Marca la línea central vertical: dobla por la mitad y desdobla.',ops:[{f:'marcar',linea:s=>[s.p(.5,R2/2),s.p(.5,R2)],mover:s=>s.p(0,R2)}]},
 {t:'Lleva las dos esquinas de arriba hasta la línea central.',ops:[
  {f:'valle',linea:s=>[s.p(.5,R2/2),s.p(0,R2/2+.5)],mover:s=>s.p(0,R2/2)},
  {f:'valle',linea:s=>[s.p(.5,R2/2),s.p(1,R2/2+.5)],mover:s=>s.p(1,R2/2)}]},
 {t:'Sube la tira de abajo (solo la capa de delante) por encima de los triángulos.',ops:[{f:'valle',linea:s=>[s.p(0,R2/2+.5),s.p(1,R2/2+.5)],mover:s=>s.p(.5,0),sel:(x,y)=>y<R2/2}]},
 {t:'Da la vuelta.',ops:[{f:'girar'}]},
 {t:'Sube también la otra tira.',ops:[{f:'valle',linea:s=>[s.p(0,R2/2+.5),s.p(1,R2/2+.5)],mover:s=>s.p(.5,R2),sel:(x,y)=>y>R2/2}]}
 ],fin:'Mete las manos por abajo entre las dos capas, abre el sombrero... ¡y póntelo!'},

{id:'avion',nombre:'Avión dardo',grupo:'Figuras fáciles',nivel:2,papel:{w:1,h:R2},inicio:'recto',cara:'color',
 desc:'El avión clásico, rápido y que vuela recto.',
 pasos:[
 {t:'Folio en vertical. Marca la línea central a lo largo: dobla por la mitad y desdobla.',ops:[{f:'marcar',linea:s=>[s.p(.5,0),s.p(.5,R2)],mover:s=>s.p(0,.7)}]},
 {t:'Lleva las dos esquinas de arriba hasta la línea central.',ops:[
  {f:'valle',linea:s=>[s.p(.5,0),s.p(0,.5)],mover:s=>s.p(0,0)},
  {f:'valle',linea:s=>[s.p(.5,0),s.p(1,.5)],mover:s=>s.p(1,0)}]},
 {t:'Vuelve a llevar los bordes inclinados hasta la línea central.',ops:[
  {f:'valle',linea:s=>[s.p(.5,0),s.p(0,.5+R2/2)],mover:s=>s.p(0,.8)},
  {f:'valle',linea:s=>[s.p(.5,0),s.p(1,.5+R2/2)],mover:s=>s.p(1,.8)}]},
 {t:'Dobla el avión por la mitad hacia atrás (pliegue monte).',ops:[{f:'monte',linea:s=>[s.p(.5,0),s.p(.5,R2)],mover:s=>s.p(0,R2)}]},
 {t:'Gira el modelo para que la punta mire a la izquierda y el doblez central (la quilla) quede abajo.',ops:[{f:'rotar',ang:-90}]},
 {t:'Baja el ala de delante: lleva su borde de arriba hasta la quilla.',ops:[{f:'valle',linea:s=>ala(s,s.p(1,R2),.25),mover:s=>s.p(1,R2),sel:(x,y)=>x>.5}]},
 {t:'Da la vuelta.',ops:[{f:'girar'}]},
 {t:'Baja la otra ala igual que la primera.',ops:[{f:'valle',linea:s=>ala(s,s.p(0,R2),.25),mover:s=>s.p(0,R2),sel:(x,y)=>x<.5}]}
 ],fin:'Abre las alas hasta que queden horizontales, con la quilla debajo. Lánzalo suave y recto, un poco hacia arriba.'},

{id:'comecocos',nombre:'Comecocos',grupo:'Figuras fáciles',nivel:2,papel:{w:1,h:1},inicio:'recto',cara:'blanco',
 desc:'También llamado sacapuntas o adivino. ¡Para jugar en el patio!',
 pasos:[
 {t:'Cara blanca hacia arriba. Marca las dos diagonales (dobla y desdobla).',ops:[
  {f:'marcar',linea:s=>[s.p(0,0),s.p(1,1)],mover:s=>s.p(1,0)},
  {f:'marcar',linea:s=>[s.p(1,0),s.p(0,1)],mover:s=>s.p(0,0)}]},
 {t:'Lleva las cuatro esquinas al centro.',ops:[[0,0],[1,0],[1,1],[0,1]].map(c=>({f:'valle',onto:s=>[s.p(c[0],c[1]),s.p(.5,.5)]}))},
 {t:'Da la vuelta.',ops:[{f:'girar'}]},
 {t:'Vuelve a llevar las cuatro esquinas nuevas al centro.',ops:[[.5,0],[1,.5],[.5,1],[0,.5]].map(c=>({f:'valle',onto:s=>[s.p(c[0],c[1]),s.p(.5,.5)]}))},
 {t:'Marca las dos medianas: dobla por la mitad en los dos sentidos y desdobla.',ops:[
  {f:'marcar',linea:s=>horiz(s.p(.5,.5)),mover:s=>add(s.p(.5,.5),[0,-.1])},
  {f:'marcar',linea:s=>{const C=s.p(.5,.5);return [C,[C[0],C[1]+1]];},mover:s=>add(s.p(.5,.5),[-.1,0])}]}
 ],fin:'Escribe colores en los cuadraditos y números en los triángulos. Dale la vuelta, mete pulgares e índices bajo las solapas y junta las puntas hacia el centro: ¡a jugar!'},

{id:'perro',nombre:'Cara de perro',grupo:'Figuras fáciles',nivel:1,papel:{w:1,h:1},inicio:'rombo',cara:'blanco',
 desc:'La primera figura de muchos: solo cinco pliegues.',
 pasos:[
 {t:'Cara blanca arriba y el papel en rombo. Baja la esquina de arriba hasta la de abajo.',ops:[{f:'valle',onto:s=>[s.p(0,0),s.p(1,1)]}]},
 {t:'Dobla la esquina izquierda hacia abajo para hacer una oreja.',ops:[{f:'valle',linea:s=>{const L=s.p(0,1);return [lerp(s.p(.5,.5),L,.45),lerp(L,s.p(1,1),.25)];},mover:s=>s.p(0,1)}]},
 {t:'Haz lo mismo con la esquina derecha.',ops:[{f:'valle',linea:s=>{const R=s.p(1,0);return [lerp(s.p(.5,.5),R,.45),lerp(R,s.p(1,1),.25)];},mover:s=>s.p(1,0)}]},
 {t:'Sube la punta de abajo, solo la capa de delante: será el hocico.',ops:[{f:'valle',linea:s=>horiz(lerp(s.p(.5,.5),s.p(1,1),.72)),mover:s=>s.p(0,0),sel:(x,y)=>x+y<1}]},
 {t:'Dobla hacia atrás la punta que queda.',ops:[{f:'monte',linea:s=>horiz(lerp(s.p(.5,.5),s.p(1,1),.72)),mover:s=>s.p(1,1),sel:(x,y)=>x+y>1}]}
 ],fin:'Dibuja los ojos y la nariz. ¡Guau!',
 deco:s=>{const O=s.p(.5,.5),E=ejes(O,s.p(1,1));return [
  {t:'c',p:at(O,E,-.2,.27),r:.045*E.a,f:'#222'},{t:'c',p:at(O,E,.2,.27),r:.045*E.a,f:'#222'},
  {t:'c',p:at(O,E,0,.5),r:.065*E.a,f:'#222'}];}},

{id:'gato',nombre:'Cara de gato',grupo:'Figuras fáciles',nivel:2,papel:{w:1,h:1},inicio:'rombo',cara:'blanco',
 desc:'Orejas puntiagudas sacadas de dos solapas.',
 pasos:[
 {t:'Cara blanca arriba y el papel en rombo. Sube la esquina de abajo hasta la de arriba.',ops:[{f:'valle',onto:s=>[s.p(1,1),s.p(0,0)]}]},
 {t:'Lleva las esquinas izquierda y derecha hasta la punta de arriba.',ops:[
  {f:'valle',onto:s=>[s.p(0,1),s.p(0,0)]},{f:'valle',onto:s=>[s.p(1,0),s.p(0,0)]}]},
 {t:'Dobla las puntas de las dos solapas hacia fuera para formar las orejas.',ops:[
  {f:'valle',linea:s=>{const O=s.p(.5,.5),T=s.p(0,0);return [lerp(O,T,.45),lerp(s.p(0,.5),T,.7)];},mover:s=>s.p(0,1),sel:(x,y)=>x<.5&&y>.5},
  {f:'valle',linea:s=>{const O=s.p(.5,.5),T=s.p(0,0);return [lerp(O,T,.45),lerp(s.p(.5,0),T,.7)];},mover:s=>s.p(1,0),sel:(x,y)=>x>.5&&y<.5}]},
 {t:'Dobla hacia atrás la punta de arriba (la que queda entre las orejas).',ops:[{f:'monte',linea:s=>horiz(lerp(s.p(.5,.5),s.p(0,0),.55)),mover:s=>s.p(0,0),sel:(x,y)=>(x<.5&&y<.5)||(x>.5&&y>.5)}]}
 ],fin:'Dibuja ojos, nariz y bigotes. ¡Miau!',
 deco:s=>{const O=s.p(.5,.5),E=ejes(O,mid(s.p(0,.5),s.p(.5,0)));E.a*=2;const d=[
  {t:'c',p:at(O,E,-.17,.33),r:.05*E.a,f:'#222'},{t:'c',p:at(O,E,.17,.33),r:.05*E.a,f:'#222'},
  {t:'c',p:at(O,E,0,.2),r:.035*E.a,f:'#e07a8c'}];
  for(const k of [-1,1])for(const y of [.24,.13])d.push({t:'l',a:at(O,E,k*.07,.18),b:at(O,E,k*.36,y),w:.008*E.a});return d;}},

{id:'tulipan',nombre:'Tulipán',grupo:'Figuras fáciles',nivel:1,papel:{w:1,h:1},inicio:'rombo',cara:'blanco',
 desc:'Una flor en tres pliegues. Haz varias para un ramo.',
 pasos:[
 {t:'Cara blanca arriba y el papel en rombo. Sube la esquina de abajo hasta la de arriba.',ops:[{f:'valle',onto:s=>[s.p(1,1),s.p(0,0)]}]},
 {t:'Sube la esquina izquierda inclinada, haciendo que su punta sobresalga un poco por encima del triángulo. El pliegue empieza en el centro de la base.',ops:[{f:'valle',onto:s=>{const O=s.p(.5,.5),E=ejes(O,s.p(0,0));return [s.p(0,1),at(O,E,-.342,.94)];}}]},
 {t:'Haz lo mismo con la esquina derecha, simétrica.',ops:[{f:'valle',onto:s=>{const O=s.p(.5,.5),E=ejes(O,s.p(0,0));return [s.p(1,0),at(O,E,.342,.94)];}}]}
 ],fin:'¡Ya tienes la flor! Pégala en un palito o haz un tallo con otro papel verde.'},

{id:'pez',nombre:'Pez',grupo:'Figuras fáciles',nivel:2,papel:{w:1,h:1},inicio:'rombo',cara:'blanco',
 desc:'Un pez con la cola abierta. Se parece mucho al gato: ¡fíjate en las diferencias!',
 pasos:[
 {t:'Cara blanca arriba y el papel en rombo. Sube la esquina de abajo hasta la de arriba.',ops:[{f:'valle',onto:s=>[s.p(1,1),s.p(0,0)]}]},
 {t:'Lleva las esquinas izquierda y derecha hasta la punta de arriba.',ops:[{f:'valle',onto:s=>[s.p(0,1),s.p(0,0)]},{f:'valle',onto:s=>[s.p(1,0),s.p(0,0)]}]},
 {t:'Abre hacia fuera las puntas de las dos solapas: serán las aletas de la cola.',ops:[
  {f:'valle',linea:s=>{const O=s.p(.5,.5),T=s.p(0,0);return [lerp(O,T,.5),lerp(s.p(0,.5),T,.62)];},mover:s=>s.p(0,1),sel:(x,y)=>x<.5&&y>.5},
  {f:'valle',linea:s=>{const O=s.p(.5,.5),T=s.p(0,0);return [lerp(O,T,.5),lerp(s.p(.5,0),T,.62)];},mover:s=>s.p(1,0),sel:(x,y)=>x>.5&&y<.5}]},
 {t:'Gira el modelo para que la cola quede a la derecha.',ops:[{f:'rotar',ang:90}]},
 {t:'Dobla hacia atrás la punta de la cabeza para que quede chata.',ops:[{f:'monte',linea:s=>{const O=s.p(.5,.5),T=s.p(0,0),Q=lerp(O,T,.07),d=nrm(sub(T,O));return [Q,add(Q,[-d[1],d[0]])];},mover:s=>s.p(.5,.5)}]}
 ],fin:'Dibuja el ojo y, si quieres, unas escamas. ¡Glu, glu!',
 deco:s=>{const C=mid(s.p(0,.5),s.p(.5,0)),T=s.p(0,0),E=ejes(C,T);return [{t:'c',p:at(C,E,-.12,-.55),r:.05*E.a,f:'#222'}];}},

{id:'velero',nombre:'Velero',grupo:'Figuras fáciles',nivel:1,papel:{w:1,h:1},inicio:'rombo',cara:'blanco',
 desc:'Un barco de vela en tres pliegues.',
 pasos:[
 {t:'Cara blanca arriba y el papel en rombo. Sube la esquina de abajo hasta la de arriba: será la vela.',ops:[{f:'valle',onto:s=>[s.p(1,1),s.p(0,0)]}]},
 {t:'Sube una tira de abajo (todas las capas) para hacer el casco.',ops:[{f:'valle',linea:s=>horiz(lerp(s.p(.5,.5),s.p(0,0),.3)),mover:s=>s.p(.5,.5)}]},
 {t:'Dobla hacia atrás la parte derecha de la vela para que quede más fina.',ops:[{f:'monte',linea:s=>{const T=s.p(0,0),O=s.p(.5,.5),a=dist(O,T),X=add(T,[a*.12,0]);return [X,add(X,[0,1])];},mover:s=>add(s.p(0,0),[.3,.2]),sel:(x,y)=>Math.abs(x+y-1)>.3}]}
 ],fin:'¡A navegar! Si lo haces con papel de colores puedes montar una flota.'},

{id:'cisne',nombre:'Cisne',grupo:'Figuras fáciles',nivel:3,papel:{w:1,h:1},inicio:'rombo',cara:'blanco',
 desc:'Sale de la base cometa. Tiene pliegues invertidos para el cuello.',
 pasos:[
 {t:'Cara blanca arriba y en rombo. Marca la diagonal vertical (izquierda sobre derecha y desdobla).',ops:[{f:'marcar',onto:s=>[s.p(0,1),s.p(1,0)]}]},
 {t:'Lleva los bordes de arriba a la línea central (base cometa).',ops:[
  {f:'valle',onto:s=>[s.p(0,1),lerp(s.p(0,0),s.p(1,1),1/R2)]},{f:'valle',onto:s=>[s.p(1,0),lerp(s.p(0,0),s.p(1,1),1/R2)]}]},
 {t:'Da la vuelta.',ops:[{f:'girar'}]},
 {t:'Vuelve a llevar los bordes largos hasta la línea central: la punta de arriba queda muy fina.',ops:[
  {f:'valle',onto:s=>[s.p(.4142,1),lerp(s.p(0,0),s.p(1,1),.7654)]},{f:'valle',onto:s=>[s.p(1,.4142),lerp(s.p(0,0),s.p(1,1),.7654)]}]},
 {t:'Baja la punta fina hasta la punta ancha de abajo.',ops:[{f:'valle',onto:s=>[s.p(0,0),s.p(1,1)]}]},
 {t:'Vuelve a subir un trocito de la punta: será la cabeza.',ops:[{f:'valle',linea:s=>horiz(lerp(s.p(1,1),s.p(.5,.5),.3)),mover:s=>s.p(0,0),sel:(x,y)=>x+y<1}]},
 {t:'Dobla el modelo por la mitad hacia atrás (monte), por la línea central.',ops:[{f:'monte',linea:s=>[s.p(.5,.5),s.p(1,1)],mover:s=>add(s.p(.5,.5),[-.05,.05])}]},
 {t:'Gira el modelo para que el doblez central quede abajo.',ops:[{f:'rotar',ang:-90}]},
 {t:'Levanta el cuello con un pliegue invertido exterior: el cuello gira hacia arriba.',ops:[{f:'exterior',linea:s=>{const M=lerp(s.p(.5,.5),s.p(1,1),.1);return [M,add(M,[.7,-.7])];},mover:s=>s.p(1,1),sel:(x,y)=>x+y<1}]}
 ],fin:'Abre un poco la base para que se sostenga de pie. ¡Un cisne elegante!'},

{id:'corazon',nombre:'Corazón',grupo:'Figuras fáciles',nivel:2,papel:{w:1,h:1},inicio:'recto',cara:'blanco',
 desc:'Perfecto para regalar con un mensaje escrito por detrás.',
 pasos:[
 {t:'Cara blanca arriba. Marca las dos medianas (dobla por la mitad en los dos sentidos y desdobla).',ops:[
  {f:'marcar',linea:s=>[[0,.5],[1,.5]],mover:s=>[.5,0]},{f:'marcar',linea:s=>[[.5,0],[.5,1]],mover:s=>[0,.5]}]},
 {t:'Baja el borde de arriba hasta la marca horizontal del centro.',ops:[{f:'valle',onto:s=>[s.p(.5,0),s.p(.5,.5)]}]},
 {t:'Sube el borde de abajo hasta el borde de arriba.',ops:[{f:'valle',onto:s=>[s.p(.5,1),s.p(.5,.25)]}]},
 {t:'Sube las dos mitades de abajo: el borde inferior de cada lado tiene que quedar sobre la marca vertical del centro.',ops:[
  {f:'valle',linea:s=>[[.5,.625],[.875,.25]],mover:s=>[1,.5]},{f:'valle',linea:s=>[[.5,.625],[.125,.25]],mover:s=>[0,.5]}]},
 {t:'Da la vuelta.',ops:[{f:'girar'}]},
 {t:'Dobla las cuatro esquinitas de arriba para redondear el corazón.',ops:[
  {f:'valle',linea:s=>[[.125,.195],[.195,.125]],mover:s=>[.125,.125],selCur:(x,y)=>x<.49},
  {f:'valle',linea:s=>[[.43,.125],[.5,.195]],mover:s=>[.5,.125],selCur:(x,y)=>x<.49},
  {f:'valle',linea:s=>[[.5,.195],[.57,.125]],mover:s=>[.5,.125],selCur:(x,y)=>x>.51},
  {f:'valle',linea:s=>[[.805,.125],[.875,.195]],mover:s=>[.875,.125],selCur:(x,y)=>x>.51}]}
 ],fin:'¡Listo! Puedes escribir un mensaje en la parte de atrás.'}
];

/* ---------- Pliegues 3D: base preliminar, base pájaro y grulla ----------
   Los pliegues aplastado y pétalo se calculan como pliegues «compuestos»: cada zona del papel se refleja por su línea,
   las capas se ordenan como en el papel real y la animación es una transición entre los dos estados. */
const QD=(x,y)=>(y<.5?'T':'B')+(x<.5?'L':'R');
/* Geometría de la base preliminar: C arriba (centro del papel), K abajo (las cuatro esquinas), unidades = media diagonal */
function G(s){const C=s.p(.5,.5),d=.5/R2,O=add(C,[0,d]);return {C,O,d,P:(x,y)=>add(O,[x*d,-y*d])};}
const tieneTag=(f,t)=>!!(f.tag&&f.tag.includes(t));
const PL=[-(2-R2),R2-1],PR=[2-R2,R2-1];
function pasosPreliminar(){return [
 {t:'Cara blanca hacia arriba. Marca las dos medianas con pliegues valle (dobla por la mitad en los dos sentidos y desdobla).',ops:[
  {f:'marcar',linea:s=>[[0,.5],[1,.5]],mover:s=>[.5,.1]},{f:'marcar',linea:s=>[[.5,0],[.5,1]],mover:s=>[.1,.5]}]},
 {t:'Da la vuelta (cara de color arriba).',ops:[{f:'girar'}]},
 {t:'Marca las dos diagonales con pliegues valle (dobla y desdobla).',ops:[
  {f:'marcar',linea:s=>[s.p(0,0),s.p(1,1)],mover:s=>s.p(1,0)},{f:'marcar',linea:s=>[s.p(1,0),s.p(0,1)],mover:s=>s.p(0,0)}]},
 {t:'Da la vuelta otra vez (cara blanca arriba): las medianas se ven como valles y las diagonales como montes.',ops:[{f:'girar'}]},
 {t:'Recoge el papel: empuja el centro hacia abajo y junta las cuatro esquinas abajo. Las diagonales se doblan hacia dentro y las medianas quedan en los bordes. Aplasta: es la base preliminar (cuadrada).',
  tip:'Si cuesta, dobla primero por una diagonal (triángulo) y aplasta cada mitad del triángulo hasta formar un cuadrado.',ops:[{f:'compuesto',
  subs:[{f:'valle',onto:s=>[s.p(.5,0),s.p(.5,1)]},{f:'valle',linea:s=>[[.5,0],[.5,1]],mover:s=>[.9,.9]},{f:'rotar',ang:-45},
   {f:'partir',linea:s=>{const g=G(s);return [g.C,g.P(0,-1)];}},
   {f:'ordenar',z:(x,y,cx,cy)=>{const q=QD(x,y),izq=cx<.25;return izq?{BR:4,TR:3,BL:2,TL:1}[q]:{BR:4,BL:3,TR:2,TL:1}[q];}}],
  lineas:s=>[['valle',[.5,0],[.5,.5]],['valle',[.5,.5],[.5,1]],['monte',[0,0],[.5,.5]],['monte',[.5,.5],[1,1]],['monte',[1,0],[.5,.5]],['monte',[.5,.5],[0,1]]].map(l=>[l[0],s.p(...l[1]),s.p(...l[2])]),
  flechas:s=>[[s.p(0,0),mid(s.p(.5,.5),s.p(1,1))],[s.p(1,0),mid(s.p(.5,.5),s.p(1,1))]]}]}];}
/* Pliegue pétalo de la capa de delante. q: cuadrante de delante; qi/qd: capa compañera a la izquierda/derecha; sufijo para las etiquetas */
function pasosPetalo(q,qi,qd,suf,detras){const E=suf;return [
 {t:`Lleva los bordes de abajo de la capa de delante hasta la línea central y desdobla. Baja también la punta de arriba por encima, marca y desdobla.${detras?' (Igual que por el otro lado.)':''}`,ops:[
  {f:'marcar',linea:s=>{const g=G(s);return [g.P(0,-1),g.P(...PL)];},mover:s=>G(s).P(-.9,0),sel:(x,y)=>[q,qi].includes(QD(x,y))},
  {f:'marcar',linea:s=>{const g=G(s);return [g.P(0,-1),g.P(...PR)];},mover:s=>G(s).P(.9,0),sel:(x,y)=>[q,qd].includes(QD(x,y))},
  {f:'marcar',linea:s=>{const g=G(s);return [g.P(...PL),g.P(...PR)];},mover:s=>G(s).P(0,.9),sel:(x,y)=>QD(x,y)===q}]},
 {t:'Pliegue pétalo: levanta la punta de abajo de la capa de delante por la marca horizontal y llévala hacia arriba; los lados se meten hacia el centro por las marcas. Aplasta.',
  tip:'Sujeta la parte de arriba con un dedo mientras levantas la punta. Los bordes tienen que quedar juntos en el centro.',ops:[{f:'compuesto',
  subs:[{f:'valle',linea:s=>{const g=G(s);return [g.P(...PL),g.P(...PR)];},mover:s=>G(s).P(0,-.6),sel:(x,y)=>QD(x,y)===q,tag:'petalo'+E,
    lim:s=>{const g=G(s),K=g.P(0,-1);return [[K,g.P(...PL),g.O],[K,g.P(...PR),g.O]];}},
   {f:'valle',linea:s=>{const g=G(s);return [g.P(0,-1),g.P(...PL)];},mover:s=>G(s).P(-.9,0),sel:(x,y,f)=>[q,qi].includes(QD(x,y))&&!tieneTag(f,'petalo'+E),tag:'patI'+E,
    lim:s=>{const g=G(s);return [[g.P(...PL),g.P(...PR),g.P(0,-1)]];}},
   {f:'valle',linea:s=>{const g=G(s);return [g.P(0,-1),g.P(...PR)];},mover:s=>G(s).P(.9,0),sel:(x,y,f)=>[q,qd].includes(QD(x,y))&&!tieneTag(f,'petalo'+E),tag:'patD'+E,
    lim:s=>{const g=G(s);return [[g.P(...PL),g.P(...PR),g.P(0,-1)]];}}],
  lineas:s=>{const g=G(s),K=g.P(0,-1);return [['valle',g.P(...PL),g.P(...PR)],['monte',K,g.P(...PL)],['monte',K,g.P(...PR)]];},
  flechas:s=>{const g=G(s);return [[g.P(0,-.95),g.P(0,1.75)],[g.P(-.95,.02),g.P(-.12,.3)],[g.P(.95,.02),g.P(.12,.3)]];}}]}];}
function pasosPajaro(){return pasosPreliminar().concat(pasosPetalo('BR','TR','BL','D',false),[{t:'Da la vuelta.',ops:[{f:'girar'}]}],pasosPetalo('TL','TR','BL','T',true));}
/* Estrechar las patas: lleva el borde exterior de la solapa de delante a la línea central */
function estrechar(tagI,tagD){const bis=(g,pt)=>{const K=g.P(0,-1),A=g.P(0,R2-1);return add(K,nrm(add(nrm(sub(g.P(...pt),K)),nrm(sub(A,K)))));};
 return [{f:'valle',linea:s=>{const g=G(s);return [g.P(0,-1),bis(g,PL)];},mover:s=>lerp(G(s).P(...PL),G(s).P(0,-1),.15),sel:(x,y,f)=>tieneTag(f,tagI),
   lim:s=>{const g=G(s);return [[g.P(...PL),g.P(...PR),g.P(0,-1)]];}},
  {f:'valle',linea:s=>{const g=G(s);return [g.P(0,-1),bis(g,PR)];},mover:s=>lerp(G(s).P(...PR),G(s).P(0,-1),.15),sel:(x,y,f)=>tieneTag(f,tagD),
   lim:s=>{const g=G(s);return [[g.P(...PL),g.P(...PR),g.P(0,-1)]];}}];}
function pata(lado,tag){/* pliegue invertido interior de una pata (lado -1 izquierda, +1 derecha) */
 const lin=s=>{const g=G(s),Q=g.P(0,.25),down=[0,1],tgt=nrm([lado*.42*1,-.9]);return [Q,add(Q,nrm(add(down,tgt)))];};
 return {f:'interior',linea:lin,mover:s=>add(G(s).P(0,-1),[lado*.004,0]),tag,
  lim:s=>{const g=G(s);return [[g.C,g.P(0,-1),g.P(lado,0)]];}};}
const GRULLA=pasosPajaro().concat([
 {t:'Estrecha las patas: lleva los bordes exteriores de la parte de abajo (capa de delante) hasta la línea central.',ops:estrechar('patID','patDD')},
 {t:'Da la vuelta.',ops:[{f:'girar'}]},
 {t:'Estrecha también las patas por este lado.',ops:estrechar('patIT','patDT')},
 {t:'Haz un pliegue invertido interior con cada pata: súbelas entre las capas, una hacia cada lado. Serán el cuello y la cola.',ops:[pata(-1,'cuello'),pata(1,'cola')]},
 {t:'Haz otro pliegue invertido interior en la punta del cuello para formar la cabeza.',ops:[{f:'interior',
  linea:s=>{const g=G(s),Q=g.P(0,.25),dir=nrm(add([0,1],nrm([-.42,-.9]))),T1=reflP(Q,dir,g.P(0,-1)),Hh=lerp(T1,Q,.2),nd=nrm(sub(T1,Hh)),hd=nrm([-.95,.3]);return [Hh,add(Hh,nrm(add(nd,hd)))];},
  mover:s=>{const g=G(s),Q=g.P(0,.25),dir=nrm(add([0,1],nrm([-.42,-.9])));return reflP(Q,dir,g.P(0,-1));},sel:(x,y,f)=>tieneTag(f,'cuello')}]},
 {t:'Baja las alas: la de delante hacia delante y la de detrás hacia atrás, por la línea horizontal.',ops:[
  {f:'valle',linea:s=>{const g=G(s);return [g.P(...PL),g.P(...PR)];},mover:s=>G(s).P(0,1.6),sel:(x,y,f)=>tieneTag(f,'petaloT')},
  {f:'monte',linea:s=>{const g=G(s);return [g.P(...PL),g.P(...PR)];},mover:s=>G(s).P(0,1.6),sel:(x,y,f)=>tieneTag(f,'petaloD')}]}
]);
MODELOS.push(
 {id:'preliminar',nombre:'Base preliminar',grupo:'Bases',nivel:2,papel:{w:1,h:1},inicio:'recto',cara:'blanco',desc:'Base de la grulla, la rana y el lirio. Se recoge con las marcas.',pasos:pasosPreliminar(),
  fin:'Esta es la base preliminar (o base cuadrada): las esquinas sueltas abajo y el centro del papel arriba.'},
 {id:'pajaro',nombre:'Base pájaro',grupo:'Bases',nivel:3,papel:{w:1,h:1},inicio:'recto',cara:'blanco',desc:'Base preliminar + dos pliegues pétalo.',pasos:pasosPajaro(),
  fin:'Esta es la base pájaro. De ella salen la grulla, el pájaro que bate las alas y muchas más figuras.'},
 {id:'grulla',nombre:'Grulla',grupo:'Figuras avanzadas',nivel:3,papel:{w:1,h:1},inicio:'recto',cara:'blanco',desc:'La figura más famosa del origami, símbolo de paz y buena suerte.',pasos:GRULLA,
  fin:'Separa un poco las alas y sopla por el agujero de abajo para inflar el cuerpo. Dice la leyenda que quien dobla mil grullas puede pedir un deseo.'});

/* ---------- Base molino (molinillo y pajarita) ----------
   Estado plegado calculado buscando en la cuadrícula 4×4 con diagonales un plegado plano con simetría de giro de 90°
   y el centro plano. Cada triángulo: 3 vértices, isometría y profundidad de capa (coordenadas ×4, papel de -4 a 4). */
const MOLINO_T=[[-3,-3,-4,-4,-2,-4,1,0,0,-1,0,-4,1],[-3,-3,-2,-4,-2,-2,1,0,0,-1,0,-4,1],[-3,-3,-2,-2,-4,-2,0,-1,1,0,0,-4,2],[-3,-3,-4,-2,-4,-4,0,-1,1,0,0,-4,2],[-3,-1,-4,-2,-2,-2,0,-1,1,0,0,-4,2],[-3,-1,-2,-2,-2,0,-1,0,0,1,-4,0,1],[-3,-1,-2,0,-4,0,-1,0,0,1,-4,0,1],[-3,-1,-4,0,-4,-2,0,-1,1,0,0,-4,2],[-3,1,-4,0,-2,0,-1,0,0,1,-4,0,1],[-3,1,-2,0,-2,2,-1,0,0,1,-4,0,1],[-3,1,-2,2,-4,2,-1,0,0,1,-4,0,1],[-3,1,-4,2,-4,0,-1,0,0,1,-4,0,1],[-3,3,-4,2,-2,2,-1,0,0,1,-4,0,1],[-3,3,-2,2,-2,4,0,-1,1,0,-4,0,2],[-3,3,-2,4,-4,4,0,-1,1,0,-4,0,2],[-3,3,-4,4,-4,2,-1,0,0,1,-4,0,1],[-1,-3,-2,-4,0,-4,1,0,0,-1,0,-4,1],[-1,-3,0,-4,0,-2,1,0,0,-1,0,-4,1],[-1,-3,0,-2,-2,-2,1,0,0,-1,0,-4,1],[-1,-3,-2,-2,-2,-4,1,0,0,-1,0,-4,1],[-1,-1,-2,-2,0,-2,1,0,0,1,0,0,0],[-1,-1,0,-2,0,0,1,0,0,1,0,0,0],[-1,-1,0,0,-2,0,1,0,0,1,0,0,0],[-1,-1,-2,0,-2,-2,1,0,0,1,0,0,0],[-1,1,-2,0,0,0,1,0,0,1,0,0,0],[-1,1,0,0,0,2,1,0,0,1,0,0,0],[-1,1,0,2,-2,2,1,0,0,1,0,0,0],[-1,1,-2,2,-2,0,1,0,0,1,0,0,0],[-1,3,-2,2,0,2,1,0,0,-1,0,4,1],[-1,3,0,2,0,4,1,0,0,-1,0,4,1],[-1,3,0,4,-2,4,0,-1,1,0,-4,0,2],[-1,3,-2,4,-2,2,0,-1,1,0,-4,0,2],[1,-3,0,-4,2,-4,0,-1,1,0,4,0,2],[1,-3,2,-4,2,-2,0,-1,1,0,4,0,2],[1,-3,2,-2,0,-2,1,0,0,-1,0,-4,1],[1,-3,0,-2,0,-4,1,0,0,-1,0,-4,1],[1,-1,0,-2,2,-2,1,0,0,1,0,0,0],[1,-1,2,-2,2,0,1,0,0,1,0,0,0],[1,-1,2,0,0,0,1,0,0,1,0,0,0],[1,-1,0,0,0,-2,1,0,0,1,0,0,0],[1,1,0,0,2,0,1,0,0,1,0,0,0],[1,1,2,0,2,2,1,0,0,1,0,0,0],[1,1,2,2,0,2,1,0,0,1,0,0,0],[1,1,0,2,0,0,1,0,0,1,0,0,0],[1,3,0,2,2,2,1,0,0,-1,0,4,1],[1,3,2,2,2,4,1,0,0,-1,0,4,1],[1,3,2,4,0,4,1,0,0,-1,0,4,1],[1,3,0,4,0,2,1,0,0,-1,0,4,1],[3,-3,2,-4,4,-4,0,-1,1,0,4,0,2],[3,-3,4,-4,4,-2,-1,0,0,1,4,0,1],[3,-3,4,-2,2,-2,-1,0,0,1,4,0,1],[3,-3,2,-2,2,-4,0,-1,1,0,4,0,2],[3,-1,2,-2,4,-2,-1,0,0,1,4,0,1],[3,-1,4,-2,4,0,-1,0,0,1,4,0,1],[3,-1,4,0,2,0,-1,0,0,1,4,0,1],[3,-1,2,0,2,-2,-1,0,0,1,4,0,1],[3,1,2,0,4,0,-1,0,0,1,4,0,1],[3,1,4,0,4,2,0,-1,1,0,0,4,2],[3,1,4,2,2,2,0,-1,1,0,0,4,2],[3,1,2,2,2,0,-1,0,0,1,4,0,1],[3,3,2,2,4,2,0,-1,1,0,0,4,2],[3,3,4,2,4,4,0,-1,1,0,0,4,2],[3,3,4,4,2,4,1,0,0,-1,0,4,1],[3,3,2,4,2,2,1,0,0,-1,0,4,1]];
/* Zonas del molinillo para un cuadrado de centro c y semilado h (en coordenadas actuales) */
function molinoRegs(c,h){const k=h/4;return MOLINO_T.map(t=>{const v=[[t[0],t[1]],[t[2],t[3]],[t[4],t[5]]].map(p=>[c[0]+p[0]*k,c[1]+p[1]*k]);
 const a=t[6],b=t[7],cc=t[8],d=t[9];const M=[a,b,cc,d,c[0]-(a*c[0]+cc*c[1])+k*t[10],c[1]-(b*c[0]+d*c[1])+k*t[11]];
 const cen=centroid(v),grow=v.map(p=>add(cen,mulS(sub(p,cen),1.0001)));return {poly:grow,M,d:t[12]};});}
/* Líneas del molinillo que se doblan: aristas entre triángulos con distinta transformación */
const MOLINO_PL=(()=>{const L=[],k=p=>p.join(',');const T=MOLINO_T.map(t=>({v:[[t[0],t[1]],[t[2],t[3]],[t[4],t[5]]],M:t.slice(6,12).join(',')}));
 for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++){const sh=T[i].v.filter(p=>T[j].v.some(q=>k(p)===k(q)));if(sh.length===2&&T[i].M!==T[j].M)L.push(sh);}
 return L;})();
function molinoLineas(c,h){const k=h/4;return MOLINO_PL.map(l=>['valle',[c[0]+l[0][0]*k,c[1]+l[0][1]*k],[c[0]+l[1][0]*k,c[1]+l[1][1]*k]]);}

/* ---------- Figuras de nivel medio y avanzado ---------- */
/* Pájaro que bate las alas: base pájaro + cuello y cola sin estrechar */
function pataAncha(lado,tag){const lin=s=>{const g=G(s),Q=g.P(0,.3),down=[0,1],tgt=nrm([lado*.75,-.66]);return [Q,add(Q,nrm(add(down,tgt)))];};
 return {f:'interior',linea:lin,mover:s=>add(G(s).P(0,-1),[lado*.004,0]),tag,lim:s=>{const g=G(s);return [[g.C,g.P(0,-1),g.P(lado,0)]];}};}
const PAJARO_ALAS=pasosPajaro().concat([
 {t:'Haz un pliegue invertido interior con cada punta de abajo: súbelas entre las alas, una a cada lado. Serán el cuello y la cola.',tip:'Aquí no se estrechan las puntas: así el pájaro aletea mejor.',ops:[pataAncha(-1,'cuello'),pataAncha(1,'cola')]},
 {t:'Haz otro pliegue invertido interior en la punta del cuello para la cabeza.',ops:[{f:'interior',
  linea:s=>{const g=G(s),Q=g.P(0,.3),dir=nrm(add([0,1],nrm([-.75,-.66]))),T1=reflP(Q,dir,g.P(0,-1)),Hh=lerp(T1,Q,.22),nd=nrm(sub(T1,Hh)),hd=nrm([-.85,.55]);return [Hh,add(Hh,nrm(add(nd,hd)))];},
  mover:s=>{const g=G(s),Q=g.P(0,.3),dir=nrm(add([0,1],nrm([-.75,-.66])));return reflP(Q,dir,g.P(0,-1));},sel:(x,y,f)=>tieneTag(f,'cuello')}]},
 {t:'Baja un poco las alas, una hacia delante y otra hacia atrás, por la línea que une el cuello y la cola.',ops:[
  {f:'valle',linea:s=>{const g=G(s);return [g.P(-1,R2-1+.12),g.P(1,R2-1+.12)];},mover:s=>G(s).P(0,1.6),sel:(x,y,f)=>tieneTag(f,'petaloT')},
  {f:'monte',linea:s=>{const g=G(s);return [g.P(-1,R2-1+.12),g.P(1,R2-1+.12)];},mover:s=>G(s).P(0,1.6),sel:(x,y,f)=>tieneTag(f,'petaloD')}]}
]);

/* Casa: el tejado sale de aplastar la parte de arriba de cada solapa */
function aplastarTejado(lado){/* lado -1: solapa izquierda (bisagra x=.25), +1: derecha (bisagra x=.75) */
 const hx=lado<0?.25:.75,fx=.5;const a=[hx,.5],b=[fx,.5],c=[fx,.75],d=[hx,.75];
 const L1=lado<0?((x,y)=>x<.25&&y>.5):((x,y)=>x>.75&&y>.5),L2=lado<0?((x,y)=>x<.25&&y<.5):((x,y)=>x>.75&&y<.5),tg='t2'+lado;
 const arriba=s=>[[d,c,a]];
 return [
  {f:'valle',linea:s=>[a,c],mover:s=>lerp(b,mid(a,c),.3),sel:L1,lim:arriba},
  {f:'valle',linea:s=>[a,d],mover:s=>lerp(mid(c,d),a,.2),sel:L2,lim:s=>[[d,c,a],[a,c,d]]},
  {f:'valle',linea:s=>[a,c],mover:s=>lerp(b,mid(a,c),.3),sel:L2,lim:arriba,tag:tg},
  {f:'valle',linea:s=>[a,d],mover:s=>lerp(mid(c,d),a,.2),sel:(x,y,f)=>tieneTag(f,tg),lim:arriba}];}

MODELOS.push(
 {id:'casa',nombre:'Casa',grupo:'Clásicas',nivel:2,papel:{w:1,h:1},inicio:'recto',cara:'blanco',
  desc:'La casita tradicional. Aquí se aprende el pliegue aplastado.',
  pasos:[
  {t:'Cara blanca arriba. Dobla por la mitad bajando el borde de arriba hasta el de abajo.',ops:[{f:'valle',onto:s=>[s.p(.5,0),s.p(.5,1)]}]},
  {t:'Marca la línea central vertical (dobla por la mitad y desdobla).',ops:[{f:'marcar',linea:s=>[[.5,.5],[.5,1]],mover:s=>[.2,.8]}]},
  {t:'Lleva los bordes izquierdo y derecho hasta la línea central.',ops:[{f:'valle',linea:s=>[[.25,.5],[.25,1]],mover:s=>[.1,.8]},{f:'valle',linea:s=>[[.75,.5],[.75,1]],mover:s=>[.9,.8]}]},
  {t:'Marca en cada solapa la diagonal de su cuadrado de arriba (dobla la esquina interior hacia fuera y desdobla).',ops:[
   {f:'marcar',linea:s=>[[.25,.5],[.5,.75]],mover:s=>[.45,.55],lim:s=>[[[.25,.75],[.5,.75],[.25,.5]]]},
   {f:'marcar',linea:s=>[[.75,.5],[.5,.75]],mover:s=>[.55,.55],lim:s=>[[[.75,.75],[.5,.75],[.75,.5]]]}]},
  {t:'Pliegue aplastado: abre la solapa izquierda por arriba, mete el dedo y aplasta la parte de arriba formando un triángulo: será el tejado.',
   tip:'La línea del centro del triángulo tiene que quedar justo sobre el borde de la solapa.',ops:[{f:'compuesto',subs:aplastarTejado(-1),
   lineas:s=>[['valle',[.25,.5],[.5,.75]],['valle',[.25,.5],[0,.75]],['monte',[.25,.5],[.25,.75]]],flechas:s=>[[[.47,.52],[.05,.72]]]}]},
  {t:'Haz lo mismo con la solapa derecha.',ops:[{f:'compuesto',subs:aplastarTejado(1),
   lineas:s=>[['valle',[.75,.5],[.5,.75]],['valle',[.75,.5],[1,.75]],['monte',[.75,.5],[.75,.75]]],flechas:s=>[[[.53,.52],[.95,.72]]]}]}
  ],fin:'¡Ya tienes la casa! Las solapas del centro son las puertas: dibuja las ventanas y el pomo.',
  deco:s=>[{t:'c',p:[.46,.88],r:.012,f:'#3a2a2a'},{t:'c',p:[.54,.88],r:.012,f:'#3a2a2a'},
   {t:'l',a:[.5,.6],b:[.5,.7],w:.004}]},

 {id:'molinillo',nombre:'Molinillo',grupo:'Modulares y 3D',nivel:2,papel:{w:1,h:1},inicio:'recto',cara:'blanco',
  desc:'El molinillo de viento con la base molino, sin tijeras. Clávalo en un palito y sopla.',
  pasos:[
  {t:'Cara blanca arriba. Marca las dos medianas (dobla por la mitad en los dos sentidos y desdobla).',ops:[
   {f:'marcar',linea:s=>[[0,.5],[1,.5]],mover:s=>[.5,.1]},{f:'marcar',linea:s=>[[.5,0],[.5,1]],mover:s=>[.1,.5]}]},
  {t:'Lleva los cuatro bordes hasta la línea central y desdobla cada vez.',ops:[
   {f:'marcar',linea:s=>[[.25,0],[.25,1]],mover:s=>[.1,.5]},{f:'marcar',linea:s=>[[.75,0],[.75,1]],mover:s=>[.9,.5]},
   {f:'marcar',linea:s=>[[0,.25],[1,.25]],mover:s=>[.5,.1]},{f:'marcar',linea:s=>[[0,.75],[1,.75]],mover:s=>[.5,.9]}]},
  {t:'Da la vuelta y lleva las cuatro esquinas al centro, marcando y desdoblando cada vez.',ops:[{f:'girar'}].concat([[0,0],[1,0],[1,1],[0,1]].map(c=>({f:'marcar',onto:s=>[s.p(c[0],c[1]),s.p(.5,.5)]}))).concat([{f:'girar'}])},
  {t:'Recoge el molinillo: lleva los bordes al centro por las marcas y saca hacia fuera las esquinas, una a una y siempre girando en el mismo sentido. Aplasta.',
   tip:'Hazlo esquina por esquina: dobla un borde, saca la esquina hacia el lado y aplástala formando un triángulo.',ops:[{f:'compuesto',subs:[{f:'mapa',regs:s=>molinoRegs([.5,.5],.5)}],
   lineas:s=>molinoLineas([.5,.5],.5),flechas:s=>[[[.98,.02],[.62,.38]],[[.02,.98],[.38,.62]]]}]}
  ],fin:'¡Listo! Clava un alfiler en el centro, sujétalo a un palito (con una cuenta detrás para que gire suelto) y sopla.'},

 {id:'pajarita',nombre:'Pajarita',grupo:'Clásicas',nivel:3,papel:{w:1,h:1},inicio:'rombo',cara:'blanco',
  desc:'El símbolo de la papiroflexia española. Sale de la base molino de un cuadrado doblado con las esquinas al centro.',
  pasos:[
  {t:'Cara blanca arriba y en rombo. Marca las dos diagonales (dobla y desdobla).',ops:[
   {f:'marcar',onto:s=>[s.p(0,1),s.p(1,0)]},{f:'marcar',onto:s=>[s.p(0,0),s.p(1,1)]}]},
  {t:'Lleva las cuatro esquinas al centro.',ops:[[0,0],[1,0],[1,1],[0,1]].map(c=>({f:'valle',onto:s=>[s.p(c[0],c[1]),s.p(.5,.5)]}))},
  {t:'Da la vuelta.',ops:[{f:'girar'}]},
  {t:'Marca las medianas del cuadrado y lleva cada borde al centro marcando y desdoblando.',ops:[
   {f:'marcar',linea:s=>{const C=s.p(.5,.5);return [C,add(C,[1,0])];},mover:s=>add(s.p(.5,.5),[0,-.1])},
   {f:'marcar',linea:s=>{const C=s.p(.5,.5);return [C,add(C,[0,1])];},mover:s=>add(s.p(.5,.5),[-.1,0])}].concat(
   [[-1,0],[1,0],[0,-1],[0,1]].map(v=>({f:'marcar',linea:s=>{const C=s.p(.5,.5),h=R2/4,P=add(C,mulS(v,h/2));return [P,add(P,[v[1],v[0]])];},mover:s=>add(s.p(.5,.5),mulS(v,R2/4*.9))})))},
  {t:'Recoge la base molino: lleva los bordes al centro por las marcas sacando las esquinas hacia fuera, siempre girando en el mismo sentido.',
   tip:'Es como el molinillo, pero con el cuadrado ya doblado con las esquinas al centro.',ops:[{f:'compuesto',subs:[{f:'mapa',regs:s=>molinoRegs(s.p(.5,.5),R2/4)}],
   lineas:s=>molinoLineas(s.p(.5,.5),R2/4)}]},
  {t:'Gira el modelo para que quede como una M: el centro en punta hacia arriba y las solapas colgando.',ops:[{f:'rotar',ang:45}]},
  {t:'Dobla por la mitad por la línea vertical: la mitad izquierda va sobre la derecha.',ops:[{f:'valle',linea:s=>{const C=s.p(.5,.5);return [C,add(C,[0,1])];},mover:s=>add(s.p(.5,.5),[-.1,0])}]},
  {t:'Saca la cola: tira hacia fuera de la solapa de abajo (la de delante) y aplánala hacia la derecha.',ops:[{f:'valle',
   linea:s=>{const b=stateBox(s.st);return [[b.x1,b.y0],[b.x1,b.y1]];},mover:s=>{const b=stateBox(s.st),w=b.x1-b.x0;return [b.x1-w*.2,b.y1-w*.2];},capas:'sup',
   lim:s=>{const b=stateBox(s.st),w=b.x1-b.x0;return [[[b.x0,b.y0+w],[b.x1,b.y0+w],[b.x1,b.y1]],[[b.x1,b.y0+w],[b.x0,b.y1],[b.x1,b.y1]]];}}]},
  {t:'Saca la cabeza: tira hacia arriba de la solapa de arriba (la de delante) y aplánala.',ops:[{f:'valle',
   linea:s=>{const b=stateBox(s.st);return [[b.x0,b.y0],[b.x1,b.y0]];},mover:s=>{const b=stateBox(s.st),w=b.x1-b.x0;return [b.x0+w*.8,b.y0+w*.2];},capas:'sup',
   lim:s=>{const b=stateBox(s.st),w=b.x1-b.x0;return [[[b.x0,b.y0],[b.x0+w,b.y0+w],[b.x1,b.y0]]];}}]}
  ],fin:'¡La pajarita! Sepárale un poco las patas para que se tenga de pie. Miguel de Unamuno las hacía de niño y escribió sobre ellas.'}
);
/* Abrir un triángulo (sombrero) y aplastarlo en rombo: cada cara se dobla por su eje y va a un lado */
function abrirRombo(T,Lb,front){/* T vértice de arriba, Lb esquina izquierda de la base; front(f): capa de delante */
 const cx=T[0],Bn=[cx,T[1]+dist(T,Lb)];
 const a1=Math.atan2(Lb[1]-T[1],Lb[0]-T[0]),a2=Math.atan2(Bn[1]-T[1],Bn[0]-T[0]),F=rotAbout((a2-a1)*180/Math.PI,T),Rc=[-1,0,0,1,2*cx,0];
 const big=10,L=[[cx-big,T[1]-big],[cx,T[1]-big],[cx,T[1]+big],[cx-big,T[1]+big]],Rr=[[cx,T[1]-big],[cx+big,T[1]-big],[cx+big,T[1]+big],[cx,T[1]+big]];
 return [{poly:L,M:F,d:2,sel:(x,y,f)=>front(f)},{poly:Rr,M:mulM(F,Rc),d:1,sel:(x,y,f)=>front(f)},
  {poly:L,M:mulM(Rc,F),d:1,sel:(x,y,f)=>!front(f)},{poly:Rr,M:mulM(mulM(Rc,F),Rc),d:0,sel:(x,y,f)=>!front(f)}];}
const H2=R2/2;
MODELOS.push(
 {id:'barco',montaje:'barco',nombre:'Barco',grupo:'Clásicas',nivel:2,papel:{w:1,h:R2},inicio:'recto',cara:'color',
  desc:'El barquito de papel de toda la vida, que sale del sombrero.',
  pasos:[
  {t:'Folio en vertical. Dobla por la mitad bajando el borde de arriba hasta el de abajo.',ops:[{f:'valle',onto:s=>[s.p(.5,0),s.p(.5,R2)]}]},
  {t:'Marca la línea central vertical.',ops:[{f:'marcar',linea:s=>[s.p(.5,H2),s.p(.5,R2)],mover:s=>s.p(0,R2)}]},
  {t:'Lleva las dos esquinas de arriba hasta la línea central.',ops:[
   {f:'valle',linea:s=>[s.p(.5,H2),s.p(0,H2+.5)],mover:s=>s.p(0,H2)},{f:'valle',linea:s=>[s.p(.5,H2),s.p(1,H2+.5)],mover:s=>s.p(1,H2)}]},
  {t:'Sube la tira de abajo (capa de delante) por encima de los triángulos y dobla hacia atrás las puntitas que sobresalen.',ops:[
   {f:'valle',linea:s=>[s.p(0,H2+.5),s.p(1,H2+.5)],mover:s=>s.p(.5,0),sel:(x,y)=>y<H2},
   {f:'monte',linea:s=>[[0,H2+.5],[.5,H2]],mover:s=>[.02,H2+.32],sel:(x,y)=>y<H2,capas:'sup'},
   {f:'monte',linea:s=>[[1,H2+.5],[.5,H2]],mover:s=>[.98,H2+.32],sel:(x,y)=>y<H2,capas:'sup'}]},
  {t:'Da la vuelta y haz lo mismo: sube la otra tira y dobla sus puntitas hacia atrás. Ya tienes el sombrero.',ops:[{f:'girar'},
   {f:'valle',linea:s=>[s.p(0,H2+.5),s.p(1,H2+.5)],mover:s=>s.p(.5,R2),sel:(x,y)=>y>H2},
   {f:'monte',linea:s=>[[0,H2+.5],[.5,H2]],mover:s=>[.02,H2+.32],sel:(x,y)=>y>H2,capas:'sup'},
   {f:'monte',linea:s=>[[1,H2+.5],[.5,H2]],mover:s=>[.98,H2+.32],sel:(x,y)=>y>H2,capas:'sup'}]},
  {t:'Abre el sombrero por abajo y aplástalo al revés, juntando las dos puntas de abajo: queda un rombo.',tip:'Mete los pulgares por la abertura y tira hacia los lados; las esquinas de abajo se juntan.',ops:[{f:'compuesto',
   subs:[{f:'mapa',regs:s=>abrirRombo([.5,H2],[0,H2+.5],f=>{const c=centroid(f.o);return c[1]<H2;})}],
   flechas:s=>[[[.02,H2+.48],[.45,H2+.68]],[[.98,H2+.48],[.55,H2+.68]]]}]},
  {t:'Sube la punta de abajo, solo la capa de delante, hasta la punta de arriba. Repite por detrás.',ops:[
   {f:'valle',onto:s=>{const b=stateBox(s.st);return [[.5,b.y1],[.5,b.y0]];},capas:'sup',tag:'f9'},
   {f:'monte',onto:s=>{const b=stateBox(s.st);return [[.5,b.y1],[.5,b.y0]];},tag:'b10'}]},
  {t:'Vuelve a abrir el triángulo por abajo y aplástalo en un rombo más pequeño.',ops:[{f:'compuesto',
   subs:[{f:'mapa',regs:s=>{const b=stateBox(s.st);return abrirRombo([.5,b.y0],[b.x0,b.y1],f=>tieneTag(f,'f9')||(!tieneTag(f,'b10')&&centroid(curPoly(f))[0]>.5));}}],
   flechas:s=>{const b=stateBox(s.st);return [[[b.x0+.01,b.y1-.01],[.47,b.y1+.15]],[[b.x1-.01,b.y1-.01],[.53,b.y1+.15]]];}}]}
  ],fin:'Ahora coge las dos puntas de arriba y sepáralas tirando hacia los lados: aparece el barco con su vela en el centro. Míralo en «Ver en 3D».'},

 {id:'masu',montaje:'masu',nombre:'Caja masu',grupo:'Modulares y 3D',nivel:2,papel:{w:1,h:1},inicio:'rombo',cara:'blanco',
  desc:'La caja tradicional japonesa. Con dos papeles un poco distintos de tamaño, haz caja y tapa.',
  pasos:[
  {t:'Cara blanca arriba y en rombo. Marca las dos diagonales.',ops:[{f:'marcar',onto:s=>[s.p(0,1),s.p(1,0)]},{f:'marcar',onto:s=>[s.p(0,0),s.p(1,1)]}]},
  {t:'Lleva las cuatro esquinas al centro.',ops:[[0,0],[1,0],[1,1],[0,1]].map(c=>({f:'valle',onto:s=>[s.p(c[0],c[1]),s.p(.5,.5)]}))},
  {t:'Lleva los bordes de arriba y de abajo hasta el centro, marca y desdobla.',ops:[
   {f:'marcar',linea:s=>{const C=s.p(.5,.5),h=R2/4;return [add(C,[-1,-h/2]),add(C,[1,-h/2])];},mover:s=>add(s.p(.5,.5),[0,-R2/4*.9])},
   {f:'marcar',linea:s=>{const C=s.p(.5,.5),h=R2/4;return [add(C,[-1,h/2]),add(C,[1,h/2])];},mover:s=>add(s.p(.5,.5),[0,R2/4*.9])}]},
  {t:'Lleva los bordes izquierdo y derecho hasta el centro, marca y desdobla.',ops:[
   {f:'marcar',linea:s=>{const C=s.p(.5,.5),h=R2/4;return [add(C,[-h/2,-1]),add(C,[-h/2,1])];},mover:s=>add(s.p(.5,.5),[-R2/4*.9,0])},
   {f:'marcar',linea:s=>{const C=s.p(.5,.5),h=R2/4;return [add(C,[h/2,-1]),add(C,[h/2,1])];},mover:s=>add(s.p(.5,.5),[R2/4*.9,0])}]},
  {t:'Abre las dos solapas de los lados (izquierda y derecha).',ops:[
   {f:'valle',linea:s=>[s.p(0,.5),s.p(.5,1)],mover:s=>s.p(0,1),sel:(x,y)=>y-x>.5},
   {f:'valle',linea:s=>[s.p(.5,0),s.p(1,.5)],mover:s=>s.p(1,0),sel:(x,y)=>x-y>.5}]},
  {t:'Dobla hacia dentro los bordes largos por las marcas, que queden de pie: son dos paredes.',tip:'En el papel de verdad estos pasos se hacen en volumen: mira «Ver en 3D».',ops:[
   {f:'valle',linea:s=>{const C=s.p(.5,.5),h=R2/4;return [add(C,[-1,-h/2]),add(C,[1,-h/2])];},mover:s=>add(s.p(.5,.5),[0,-R2/4*.9])},
   {f:'valle',linea:s=>{const C=s.p(.5,.5),h=R2/4;return [add(C,[-1,h/2]),add(C,[1,h/2])];},mover:s=>add(s.p(.5,.5),[0,R2/4*.9])}]}
  ],fin:'Levanta las paredes de los lados cortos, empuja las esquinas hacia dentro y dobla las solapas abiertas por encima, hasta el fondo. ¡Caja terminada! Mírala en «Ver en 3D».'}
);
/* Estrella ninja: dos papeles (A en x 0..1, B en x 2..3 del papel original; B se dibuja a la derecha) */
const ES_A=(x,y)=>x<1.5,ES_B=(x,y)=>x>1.5,DX=1.2;
MODELOS.push({id:'estrella',nombre:'Estrella ninja',grupo:'Modulares y 3D',nivel:3,papel:{w:1,h:1},inicio:'recto',cara:'color',
 desc:'Shuriken de dos piezas. Usa dos papeles iguales, mejor de dos colores.',
 base:st=>{st.faces.push({o:[[2,0],[3,0],[3,1],[2,1]],M:[1,0,0,1,DX-2,0],z:-1});normZ(st.faces);},
 pasos:[
 {t:'Usa dos papeles. Dobla cada uno por la mitad a lo largo.',ops:[
  {f:'valle',linea:s=>[[.5,0],[.5,1]],mover:s=>[.1,.5],sel:ES_A},{f:'valle',linea:s=>[[DX+.5,0],[DX+.5,1]],mover:s=>[DX+.9,.5],sel:ES_B}]},
 {t:'Vuelve a doblar cada uno por la mitad a lo largo: quedan dos tiras largas y estrechas.',ops:[
  {f:'valle',linea:s=>[[.75,0],[.75,1]],mover:s=>[.9,.5],sel:ES_A},{f:'valle',linea:s=>[[DX+.25,0],[DX+.25,1]],mover:s=>[DX+.1,.5],sel:ES_B}]},
 {t:'Dobla las puntas de cada tira en diagonal, en sentidos contrarios. Fíjate: la segunda tira es la imagen en el espejo de la primera.',ops:[
  {f:'valle',linea:s=>[[.5,0],[.75,.25]],mover:s=>[.74,.01],sel:ES_A},{f:'valle',linea:s=>[[.75,1],[.5,.75]],mover:s=>[.51,.99],sel:ES_A},
  {f:'valle',linea:s=>[[DX+.5,0],[DX+.25,.25]],mover:s=>[DX+.26,.01],sel:ES_B},{f:'valle',linea:s=>[[DX+.25,1],[DX+.5,.75]],mover:s=>[DX+.49,.99],sel:ES_B}]},
 {t:'Dobla los extremos otra vez en diagonal, desde las esquinas del cuadrado del centro: quedan dos «Z» simétricas.',ops:[
  {f:'valle',linea:s=>[[.75,.375],[.5,.125]],mover:s=>[.56,.05],sel:ES_A},{f:'valle',linea:s=>[[.5,.625],[.75,.875]],mover:s=>[.69,.95],sel:ES_A},
  {f:'valle',linea:s=>[[DX+.25,.375],[DX+.5,.125]],mover:s=>[DX+.44,.05],sel:ES_B},{f:'valle',linea:s=>[[DX+.5,.625],[DX+.25,.875]],mover:s=>[DX+.31,.95],sel:ES_B}]},
 {t:'Da la vuelta a la segunda pieza y colócala encima de la primera, cruzada, con los centros juntos.',ops:[{f:'compuesto',subs:[{f:'mapa',regs:s=>{
  const cA=[.625,.5],cB=[DX+.375,.5],R=mulM(rotAbout(90,cA),[1,0,0,1,cA[0]-cB[0],cA[1]-cB[1]]),F=mulM([-1,0,0,1,2*cA[0],0],R),big=[[-9,-9],[9,-9],[9,9],[-9,9]];
  return [{poly:big,M:[1,0,0,1,0,0],d:0,sel:ES_A},{poly:big,M:F,d:1,sel:ES_B}];}}],flechas:s=>[[[DX+.375,.5],[.68,.48]]]}]},
 ],fin:'Para terminar, dobla en diagonal las dos puntas de la pieza de arriba por encima de la otra y mételas en sus bolsillos; da la vuelta y haz lo mismo con las otras dos puntas. ¡Estrella ninja terminada! Lánzala con cuidado, nunca hacia nadie.'});
MODELOS.push({id:'pajaroalas',nombre:'Pájaro que bate las alas',grupo:'Figuras avanzadas',nivel:3,papel:{w:1,h:1},inicio:'recto',cara:'blanco',
 desc:'Desde la base pájaro. Al tirar de la cola, las alas suben y bajan.',pasos:PAJARO_ALAS,
 fin:'Sujeta el pájaro por la base del cuello y tira suavemente de la cola: ¡las alas baten!'});

/* ---------- Base rana: cuatro aplastados con su pétalo (lirio y rana) ----------
   En unidades de la base preliminar (G): aplastar una solapa lleva su borde al eje; el pliegue sale del centro C
   hacia S=(∓(2-√2), -(√2-1)). El pétalo del rombo resultante se dobla por la horizontal del centro (y=0) y su punta cae en C. */
const SQ=[-(2-R2),-(R2-1)],QQ=[-(R2-1),0];
const conTag=t=>(x,y,f)=>tieneTag(f,t);
const algunSQ=f=>!!(f.tag&&f.tag.some(t=>/^sq\d$/.test(t)));
function aplastarSolapa(lado,qf,qb,t,txt,tip){const S=s=>G(s).P(lado*-SQ[0],SQ[1]);
 const ladoLim=s=>{const g=G(s);return [[g.C,g.P(0,-1),g.P(lado,0)]];};
 return {t:txt,tip,ops:[{f:'compuesto',subs:[
  {f:'etiquetar',tag:t,sel:(x,y,f)=>[qf,qb].includes(QD(x,y))&&!algunSQ(f),lim:ladoLim},
  {f:'valle',linea:s=>[G(s).C,S(s)],mover:s=>G(s).P(lado*.9,0),sel:(x,y,f)=>tieneTag(f,t)&&QD(x,y)===qf,lim:ladoLim},
  {f:'valle',linea:s=>[G(s).C,S(s)],mover:s=>G(s).P(lado*.9,0),sel:(x,y,f)=>tieneTag(f,t)&&QD(x,y)===qb,lim:ladoLim},
  {f:'valle',linea:s=>[G(s).C,G(s).P(0,-1)],mover:s=>G(s).P(lado*.4,0),sel:(x,y,f)=>tieneTag(f,t)&&QD(x,y)===qb,lim:ladoLim}],
  lineas:s=>{const g=G(s);return [['valle',g.C,S(s)],['valle',g.C,g.P(-lado*-SQ[0]*-1*-1,SQ[1])],['monte',g.C,g.P(lado,0)]];},
  flechas:s=>{const g=G(s);return [[g.P(lado*.95,.05),g.P(lado*.08,-.3)]];}}]};}
function petaloRombo(t,txt){const Ql=s=>G(s).P(...QQ),Qr=s=>G(s).P(-QQ[0],0),K=s=>G(s).P(0,-1),H=s=>[G(s).P(-1,0),G(s).P(1,0)];
 return {t:txt,tip:'Igual que en la base pájaro, pero sobre el rombo estrecho: la punta de abajo sube hasta arriba del todo.',ops:[{f:'compuesto',subs:[
  {f:'valle',linea:H,mover:s=>G(s).P(0,-.6),sel:conTag(t),tag:'pt'+t,lim:s=>[[K(s),Ql(s),G(s).P(0,-.5)],[K(s),Qr(s),G(s).P(0,-.5)]]},
  {f:'valle',linea:s=>[K(s),Ql(s)],mover:s=>G(s).P(-.45,-.25),sel:(x,y,f)=>tieneTag(f,t)&&!tieneTag(f,'pt'+t),tag:'pi'+t,lim:s=>[[...H(s),K(s)]]},
  {f:'valle',linea:s=>[K(s),Qr(s)],mover:s=>G(s).P(.45,-.25),sel:(x,y,f)=>tieneTag(f,t)&&!tieneTag(f,'pt'+t),tag:'pd'+t,lim:s=>[[...H(s),K(s)]]}],
  lineas:s=>[['valle',...H(s)],['monte',K(s),Ql(s)],['monte',K(s),Qr(s)]],
  flechas:s=>[[G(s).P(0,-.95),G(s).P(0,.92)]]}]};}
function pasarPagina(t,haciaIzq,txt){/* pliegue «libro»: las capas de una solapa pasan de un lado al otro */
 const lado=haciaIzq?1:-1;
 return {t:txt,ops:[{f:'valle',linea:s=>[G(s).C,G(s).P(0,-1)],mover:s=>G(s).P(lado*.3,0),sel:conTag(t),lim:s=>{const g=G(s);return [[g.C,g.P(0,-1),g.P(lado,0)]];}}]};}
function pasosBaseRana(){return pasosPreliminar().concat([
 aplastarSolapa(-1,'BR','TR','sq1','Pliegue aplastado: levanta la solapa de la izquierda hasta que quede de pie, ábrela por dentro y aplástala para que su borde quede sobre la línea central.','Las dos mitades del rombo que se forma tienen que ser iguales.'),
 petaloRombo('sq1','Haz un pliegue pétalo en el rombo: lleva sus bordes de abajo al centro levantando la punta de abajo hasta arriba.'),
 pasarPagina('sq1',true,'Pasa la mitad derecha hacia la izquierda, como la página de un libro.'),
 aplastarSolapa(1,'BR','BL','sq2','Aplasta igual la solapa de la derecha.'),
 petaloRombo('sq2','Pliegue pétalo en este rombo.'),
 {t:'Da la vuelta.',ops:[{f:'girar'}]},
 aplastarSolapa(-1,'TL','TR','sq3','Aplasta la solapa de la izquierda.'),
 petaloRombo('sq3','Pliegue pétalo.'),
 pasarPagina('sq3',true,'Pasa la mitad derecha hacia la izquierda.'),
 aplastarSolapa(1,'TL','BL','sq4','Aplasta la última solapa.'),
 petaloRombo('sq4','Último pliegue pétalo. ¡Ya tienes la base rana!')]);}
MODELOS.push({id:'baserana',nombre:'Base rana',grupo:'Bases',nivel:3,papel:{w:1,h:1},inicio:'recto',cara:'blanco',
 desc:'Base preliminar + cuatro aplastados + cuatro pétalos. Base del lirio y de la rana.',pasos:pasosBaseRana(),
 fin:'Esta es la base rana: cuatro puntas arriba y cuatro abajo.'});

/* Estrechar las cuatro caras de la base rana: los bordes de abajo (de K a Q) van a la línea central */
const N11=[-Math.sin(Math.PI/16),Math.cos(Math.PI/16)];
/* Marco tomado del contorno cuando el centro del papel se ha movido: arriba la línea de las esquinas (y=0) y abajo K (y=-1) */
function Gbox(s){const b=stateBox(s.st),d=b.y1-b.y0,O=[(b.x0+b.x1)/2,b.y0];return {C:O,O,d,P:(x,y)=>add(O,[x*d,-y*d])};}
function estrecharRana(txt,Gf0){let fijo=null;const Gf=Gf0?(s=>fijo||(fijo=Gf0(s))):G;const K=s=>Gf(s).P(0,-1),lin=(s,l)=>{const g=Gf(s);return [K(s),g.P(l*N11[0]*1.6,-1+N11[1]*1.6)];};
 const H=s=>[Gf(s).P(-1,0),Gf(s).P(1,0)];
 return {t:txt,tip:'En el papel se hace cara por cara: estrecha, pasa página, estrecha... hasta las cuatro.',ops:[
  {f:'valle',linea:s=>lin(s,1),mover:s=>Gf(s).P(-.3,-.3),lim:s=>[[...H(s),K(s)]],tag:'ni'},
  {f:'valle',linea:s=>lin(s,-1),mover:s=>Gf(s).P(.3,-.3),lim:s=>[[...H(s),K(s)]],tag:'nd'}]};}
const esPetalo=(...ts)=>(x,y,f)=>ts.some(t=>tieneTag(f,'pt'+t));
MODELOS.push(
 {id:'lirio',montaje:'lirio',nombre:'Lirio',grupo:'Figuras avanzadas',nivel:3,papel:{w:1,h:1},inicio:'recto',cara:'blanco',
  desc:'Flor tradicional que sale de la base rana. Ideal para hacer ramos.',
  pasos:pasosBaseRana().concat([
   {t:'Baja las solapas de arriba: las de delante hacia delante y las de detrás hacia atrás, por la línea de las esquinas.',tip:'En el papel: baja la de delante, pasa página y baja la siguiente; da la vuelta y repite.',ops:[
    {f:'valle',linea:s=>[G(s).P(-1,0),G(s).P(1,0)],mover:s=>G(s).P(0,.7),sel:(x,y,f)=>tieneTag(f,'sq3')||tieneTag(f,'sq4')},
    {f:'monte',linea:s=>[G(s).P(-1,0),G(s).P(1,0)],mover:s=>G(s).P(0,.7),sel:(x,y,f)=>tieneTag(f,'sq1')||tieneTag(f,'sq2')}]},
   estrecharRana('Estrecha las cuatro caras: lleva los bordes de cada cara hasta la línea central. Quedan cuatro pétalos largos y finos.',Gbox),
   {t:'Da la vuelta al modelo de arriba abajo: los pétalos quedan arriba.',ops:[{f:'rotar',ang:180}]}]),
  fin:'Separa los cuatro pétalos y enróllalos hacia fuera con un lápiz para que se curven. Míralo en «Ver en 3D». ¡Lirio terminado! Con un tallo de alambre o un palito tienes una flor de verdad.'},
 {id:'rana',nombre:'Rana',grupo:'Figuras avanzadas',nivel:3,papel:{w:1,h:1},inicio:'recto',cara:'blanco',
  desc:'La rana tradicional, desde la base rana: cuatro patas y cuerpo que se infla.',
  pasos:pasosBaseRana().concat([
   estrecharRana('Estrecha las cuatro caras: lleva los bordes de abajo de cada cara hasta la línea central.'),
   {t:'Patas traseras: haz un pliegue invertido interior con cada punta de abajo, hacia los lados.',ops:[-1,1].map(l=>({f:'interior',
    linea:s=>{const Q=G(s).P(0,-.35),tgt=nrm([l*.85,-.53]);return [Q,add(Q,nrm(add([0,1],tgt)))];},mover:s=>add(G(s).P(0,-1),[l*.004,0]),tag:l<0?'pti':'ptd',
    lim:s=>{const g=G(s);return [[g.C,g.P(0,-1),g.P(l,0)]];}}))},
   {t:'Pies traseros: otro pliegue invertido en la punta de cada pata, hacia abajo.',ops:[-1,1].map(l=>({f:'interior',
    linea:s=>{const g=G(s),Q=g.P(0,-.35),dir=nrm(add([0,1],nrm([l*.85,-.53]))),T1=reflP(Q,dir,g.P(0,-1)),Hh=lerp(T1,Q,.25),nd=nrm(sub(T1,Hh)),hd=[0,1];return [Hh,add(Hh,nrm(add(nd,hd)))];},
    mover:s=>{const g=G(s),Q=g.P(0,-.35),dir=nrm(add([0,1],nrm([l*.85,-.53])));return reflP(Q,dir,g.P(0,-1));},sel:(x,y,f)=>tieneTag(f,l<0?'pti':'ptd')}))},
   {t:'Patas delanteras: abre hacia los lados los dos pétalos de delante, en diagonal.',ops:[
    {f:'valle',linea:s=>{const g=G(s),O=g.P(0,0);return [O,add(O,nrm([-.45,-1]))];},mover:s=>G(s).P(0,.8),sel:esPetalo('sq4')},
    {f:'valle',linea:s=>{const g=G(s),O=g.P(0,0);return [O,add(O,nrm([.45,-1]))];},mover:s=>G(s).P(0,.8),sel:esPetalo('sq3')}]},
   {t:'Baja hacia atrás los dos pétalos que quedan arriba: será la espalda.',ops:[{f:'monte',linea:s=>[G(s).P(-1,.15),G(s).P(1,.15)],mover:s=>G(s).P(0,.8),sel:esPetalo('sq1','sq2')}]}]),
  fin:'Sopla con cuidado por el agujero de abajo para inflar el cuerpo y dibújale los ojos. ¡Rana terminada!',
  deco:s=>{const g=G(s);return [{t:'c',p:g.P(-.1,.08),r:.045*g.d,f:'#222'},{t:'c',p:g.P(.1,.08),r:.045*g.d,f:'#222'}];}}
);

/* Diseños de Jo Nakashima: solo enlaces a sus diagramas en su web (jonakashima.com.br). Los diagramas son suyos. */
/* ---------- Modulares con montaje animado (módulo sonobe y estrella de 8 puntas) ---------- */
function pasosSonobe(n){return [
 {t:'Cara blanca hacia arriba. Marca la línea central vertical (dobla por la mitad y desdobla).',ops:[{f:'marcar',linea:s=>[s.p(.5,0),s.p(.5,1)],mover:s=>s.p(0,.5)}]},
 {t:'Lleva los bordes izquierdo y derecho a la línea central, marca y desdobla.',ops:[
  {f:'marcar',linea:s=>[s.p(.25,0),s.p(.25,1)],mover:s=>s.p(0,.5)},{f:'marcar',linea:s=>[s.p(.75,0),s.p(.75,1)],mover:s=>s.p(1,.5)}]},
 {t:'Dobla la esquina de abajo a la izquierda y la de arriba a la derecha hasta las marcas de los cuartos.',tip:'Siempre las mismas dos esquinas en todos los módulos: si no, no encajan.',ops:[
  {f:'valle',linea:s=>[s.p(0,.75),s.p(.25,1)],mover:s=>s.p(0,1)},{f:'valle',linea:s=>[s.p(.75,0),s.p(1,.25)],mover:s=>s.p(1,0)}]},
 {t:'Vuelve a llevar los bordes izquierdo y derecho a la línea central, por las marcas.',ops:[
  {f:'valle',linea:s=>[s.p(.25,0),s.p(.25,1)],mover:s=>s.p(0,.5)},{f:'valle',linea:s=>[s.p(.75,0),s.p(.75,1)],mover:s=>s.p(1,.5)}]},
 {t:'Lleva la esquina de arriba a la izquierda hasta el borde derecho, y la de abajo a la derecha hasta el borde izquierdo. Marca bien y desdobla.',ops:[
  {f:'marcar',linea:s=>[s.p(.75,0),s.p(.25,.5)],mover:s=>s.p(.25,0)},{f:'marcar',linea:s=>[s.p(.25,1),s.p(.75,.5)],mover:s=>s.p(.75,1)}]},
 {t:'Vuelve a doblar esas dos esquinas por las marcas y mételas por debajo de la solapa del otro lado: queda un paralelogramo.',tip:'En el papel, la punta se esconde dentro del bolsillo; aquí se ve doblada encima.',ops:[
  {f:'valle',linea:s=>[s.p(.75,0),s.p(.25,.5)],mover:s=>s.p(.25,0)},{f:'valle',linea:s=>[s.p(.25,1),s.p(.75,.5)],mover:s=>s.p(.75,1)}]},
 {t:'Da la vuelta.',ops:[{f:'girar'}]},
 {t:'Lleva cada punta a la esquina contraria para formar un cuadrado, marca y desdobla. ¡Módulo terminado! Haz '+n+' iguales.',tip:'Las dos puntas son las pestañas; los bolsillos están debajo de las solapas.',ops:[
  {f:'marcar',linea:s=>[s.p(.75,.5),s.p(.5,.25)],mover:s=>s.p(.75,0)},{f:'marcar',linea:s=>[s.p(.25,.5),s.p(.5,.75)],mover:s=>s.p(.25,1)}]}];}
MODELOS.push(
 {id:'cubo6',nombre:'Cubo sonobe (6 piezas)',grupo:'Modulares y 3D',nivel:2,papel:{w:1,h:1},inicio:'recto',cara:'blanco',montaje:'cubo6',papeles:6,min:30,baseT:'modular',autor:'Mitsunobu Sonobe (módulo)',kw:'modular cubo sonobe',
  desc:'Seis módulos sonobe iguales forman un cubo, sin pegamento. Mejor con tres colores (dos papeles de cada).',pasos:pasosSonobe(6),
  fin:'Haz 6 módulos y encájalos: cada pestaña entra en el bolsillo de otro módulo, y cada cara del cubo es el cuadrado central de un módulo. Pulsa «🧊 Ver en 3D» para ver el montaje animado.'},
 {id:'kusu12',nombre:'Estrella sonobe (12 piezas)',grupo:'Modulares y 3D',nivel:3,papel:{w:1,h:1},inicio:'recto',cara:'blanco',montaje:'kusu12',papeles:12,min:50,baseT:'modular',autor:'Mitsunobu Sonobe (módulo)',kw:'modular kusudama octaedro estrellado sonobe',
  desc:'Doce módulos sonobe forman un octaedro estrellado: ocho pirámides de tres caras. Mejor con tres colores.',pasos:pasosSonobe(12),
  fin:'Con 12 módulos, dobla cada uno por la diagonal de su cuadrado y monta pirámides de tres: cada pestaña entra en un bolsillo. Pulsa «🧊 Ver en 3D» para ver el montaje animado.'},
 {id:'anillo8',nombre:'Estrella de 8 puntas (8 piezas)',grupo:'Modulares y 3D',nivel:2,papel:{w:1,h:1},inicio:'recto',cara:'blanco',montaje:'anillo8',papeles:8,min:20,baseT:'modular',kw:'modular anillo corona rueda',
  desc:'Ocho módulos triangulares encajados en anillo forman una estrella. Queda muy bien con dos colores alternos.',
  pasos:[
  {t:'Cara blanca hacia arriba. Dobla por la mitad subiendo el borde de abajo hasta el de arriba.',ops:[{f:'valle',linea:s=>[s.p(0,.5),s.p(1,.5)],mover:s=>s.p(.5,1)}]},
  {t:'Marca la línea central vertical (dobla por la mitad y desdobla).',ops:[{f:'marcar',linea:s=>[s.p(.5,0),s.p(.5,.5)],mover:s=>s.p(0,.25)}]},
  {t:'Baja las dos esquinas de arriba hasta el centro del borde de abajo: queda un triángulo.',ops:[
   {f:'valle',linea:s=>[s.p(.5,0),s.p(0,.5)],mover:s=>s.p(0,0)},{f:'valle',linea:s=>[s.p(.5,0),s.p(1,.5)],mover:s=>s.p(1,0)}]},
  {t:'Dobla el triángulo por la mitad, la izquierda sobre la derecha. ¡Módulo terminado! Haz 8 iguales.',tip:'Entre las capas quedan dos bolsillos: ahí entra la punta del módulo siguiente.',ops:[{f:'valle',linea:s=>[s.p(.5,0),s.p(.5,.5)],mover:s=>s.p(0,.5)}]}],
  fin:'Mete la punta de cada módulo en el bolsillo del siguiente, siempre girando hacia el mismo lado, hasta cerrar el anillo de 8. Pulsa «🧊 Ver en 3D» para ver el montaje animado.'});
/* ---------- Más figuras tradicionales ---------- */
const lotoBl=(txt,P,tip)=>({t:txt,tip,ops:P.map(([a,b,m])=>({f:'valle',linea:s=>[s.p(...a),s.p(...b)],mover:s=>s.p(...m)}))});
MODELOS.push(
 {id:'planeador',nombre:'Avión planeador',grupo:'Figuras fáciles',nivel:2,papel:{w:1,h:R2},inicio:'recto',cara:'color',min:6,kw:'avion volar planear alas largas',
  desc:'Avión de alas anchas que planea despacio y lejos. La punta queda roma y bloqueada.',
  pasos:[
  {t:'Folio en vertical. Marca la línea central a lo largo: dobla por la mitad y desdobla.',ops:[{f:'marcar',linea:s=>[s.p(.5,0),s.p(.5,R2)],mover:s=>s.p(0,.7)}]},
  {t:'Lleva las dos esquinas de arriba hasta la línea central.',ops:[
   {f:'valle',linea:s=>[s.p(.5,0),s.p(0,.5)],mover:s=>s.p(0,0)},{f:'valle',linea:s=>[s.p(.5,0),s.p(1,.5)],mover:s=>s.p(1,0)}]},
  {t:'Baja la punta de arriba por la línea de la base de los triángulos.',ops:[{f:'valle',linea:s=>[s.p(0,.5),s.p(1,.5)],mover:s=>s.p(.5,0)}]},
  {t:'Lleva las dos esquinas nuevas de arriba hasta la línea central: se juntan sobre la punta que bajaste.',ops:[
   {f:'valle',linea:s=>[s.p(.5,.5),s.p(0,1)],mover:s=>s.p(0,.5)},{f:'valle',linea:s=>[s.p(.5,.5),s.p(1,1)],mover:s=>s.p(1,.5)}]},
  {t:'Sube la puntita que asoma por debajo para sujetar las dos solapas: es el «cierre».',tip:'Así el avión no se abre en vuelo.',ops:[{f:'valle',linea:s=>horiz(s.p(.5,.88)),mover:s=>s.p(.5,0),sel:(x,y)=>y<.5}]},
  {t:'Dobla el avión por la mitad hacia atrás (pliegue monte).',ops:[{f:'monte',linea:s=>[s.p(.5,0),s.p(.5,R2)],mover:s=>s.p(0,R2)}]},
  {t:'Gira el modelo para que la punta mire a la izquierda.',ops:[{f:'rotar',ang:-90}]},
  {t:'Baja el ala de delante, dejando un cuerpo estrecho: alas anchas para planear.',ops:[{f:'valle',linea:s=>ala(s,s.p(1,R2),.12),mover:s=>s.p(1,R2),sel:(x,y)=>x>.5}]},
  {t:'Da la vuelta.',ops:[{f:'girar'}]},
  {t:'Baja la otra ala igual que la primera.',ops:[{f:'valle',linea:s=>ala(s,s.p(0,R2),.12),mover:s=>s.p(0,R2),sel:(x,y)=>x<.5}]}],
  fin:'Abre las alas en horizontal y lánzalo suave, sin fuerza, un poco hacia abajo: planea despacio. Si cae de morro, dobla un poco hacia arriba el borde de atrás de las alas.'},
 {id:'loto',montaje:'loto',nombre:'Flor de loto',grupo:'Clásicas',nivel:2,papel:{w:1,h:1},inicio:'recto',cara:'blanco',min:15,kw:'flor nenufar',
  desc:'Esquinas al centro una y otra vez; al final se sacan los pétalos. Mejor con papel grande y fino.',
  pasos:[
  {t:'Cara blanca arriba. Marca las dos diagonales (dobla y desdobla).',ops:[
   {f:'marcar',linea:s=>[s.p(0,0),s.p(1,1)],mover:s=>s.p(1,0)},{f:'marcar',linea:s=>[s.p(1,0),s.p(0,1)],mover:s=>s.p(0,0)}]},
  lotoBl('Lleva las cuatro esquinas al centro.',[[[.5,0],[0,.5],[0,0]],[[1,.5],[.5,0],[1,0]],[[.5,1],[1,.5],[1,1]],[[0,.5],[.5,1],[0,1]]]),
  lotoBl('Vuelve a llevar las cuatro esquinas nuevas al centro.',[[[.25,.25],[.75,.25],[.5,0]],[[.75,.25],[.75,.75],[1,.5]],[[.75,.75],[.25,.75],[.5,1]],[[.25,.75],[.25,.25],[0,.5]]]),
  lotoBl('Y otra vez: las cuatro esquinas al centro.',[[[.5,.25],[.25,.5],[.25,.25]],[[.75,.5],[.5,.25],[.75,.25]],[[.5,.75],[.75,.5],[.75,.75]],[[.25,.5],[.5,.75],[.25,.75]]],'Aprieta bien cada pliegue: el papel ya es grueso.'),
  {t:'Da la vuelta.',ops:[{f:'girar'}]},
  lotoBl('Por este lado, lleva también las cuatro esquinas al centro.',[[[.375,.375],[.625,.375],[.5,.25]],[[.625,.375],[.625,.625],[.75,.5]],[[.625,.625],[.375,.625],[.5,.75]],[[.375,.625],[.375,.375],[.25,.5]]])],
  fin:'Sujeta el centro con los dedos y, por detrás, saca hacia fuera la punta de cada solapa: primero las cuatro de arriba, luego las siguientes... Se abren hasta 12 pétalos. ¡Flor de loto terminada!'},
 {id:'pinguino',nombre:'Pingüino',grupo:'Figuras fáciles',nivel:2,papel:{w:1,h:1},inicio:'rombo',cara:'blanco',min:6,kw:'animal ave polo',
  desc:'Un pingüino de pie con la tripa blanca y la cabeza doblada hacia delante.',
  pasos:[
  {t:'Cara blanca arriba y el papel en rombo. Marca la diagonal vertical (izquierda sobre derecha y desdobla).',ops:[{f:'marcar',linea:s=>[s.p(0,0),s.p(1,1)],mover:s=>s.p(0,1)}]},
  {t:'Sube un poco la esquina de abajo: serán los pies.',ops:[{f:'valle',linea:s=>horiz(lerp(s.p(1,1),s.p(.5,.5),.42)),mover:s=>s.p(1,1)}]},
  {t:'Da la vuelta.',ops:[{f:'girar'}]},
  {t:'Dobla los dos lados hacia el centro en diagonal, desde la punta de arriba, sin llegar a la línea central: queda una franja blanca para la tripa.',ops:[
   {f:'valle',linea:s=>{const L=lerp(s.p(1,1),s.p(0,1),.42),R=lerp(s.p(1,1),s.p(1,0),.42);return [s.p(0,0),lerp(L,R,.3)];},mover:s=>s.p(0,1)},
   {f:'valle',linea:s=>{const L=lerp(s.p(1,1),s.p(0,1),.42),R=lerp(s.p(1,1),s.p(1,0),.42);return [s.p(0,0),lerp(R,L,.3)];},mover:s=>s.p(1,0)}]},
  {t:'Dobla el modelo por la mitad hacia atrás (monte), por la línea central.',ops:[{f:'monte',linea:s=>{const L=lerp(s.p(1,1),s.p(0,1),.42),R=lerp(s.p(1,1),s.p(1,0),.42);return [s.p(0,0),lerp(L,R,.5)];},
   mover:s=>{const L=lerp(s.p(1,1),s.p(0,1),.42),R=lerp(s.p(1,1),s.p(1,0),.42);return lerp(L,R,.92);}}]},
  {t:'Haz un pliegue invertido interior en la punta de arriba para la cabeza: mete la punta hacia dentro y hacia delante.',ops:[{f:'interior',linea:s=>{const T=s.p(0,0),L=lerp(s.p(1,1),s.p(0,1),.42),R=lerp(s.p(1,1),s.p(1,0),.42),M=lerp(L,R,.5);
    return [lerp(T,M,.36),lerp(T,lerp(L,R,.3),.2)];},mover:s=>s.p(0,0)}]}],
  fin:'Abre un poco la parte de abajo para que se sostenga de pie y dibújale los ojos. ¡Pingüino terminado!'},
 {id:'cajaestrella',montaje:'cajaestrella',nombre:'Caja estrella',grupo:'Modulares y 3D',nivel:3,papel:{w:1,h:1},inicio:'recto',cara:'blanco',min:25,baseT:'rana',kw:'caja estrella cuenco',
  desc:'Una cajita con forma de estrella que sale de la base rana.',
  pasos:pasosBaseRana().concat([
   {t:'Baja las solapas de arriba: las de delante hacia delante y las de detrás hacia atrás, por la línea de las esquinas.',tip:'En el papel: baja la de delante, pasa página y baja la siguiente; da la vuelta y repite.',ops:[
    {f:'valle',linea:s=>[G(s).P(-1,0),G(s).P(1,0)],mover:s=>G(s).P(0,.7),sel:(x,y,f)=>tieneTag(f,'sq3')||tieneTag(f,'sq4')},
    {f:'monte',linea:s=>[G(s).P(-1,0),G(s).P(1,0)],mover:s=>G(s).P(0,.7),sel:(x,y,f)=>tieneTag(f,'sq1')||tieneTag(f,'sq2')}]},
   {t:'Da la vuelta al modelo de arriba abajo: la punta abierta queda arriba.',ops:[{f:'rotar',ang:180}]}]),
  fin:'Abre la caja: separa con cuidado las cuatro puntas largas hacia fuera, mete el dedo y aplasta el fondo para que quede plano. Las puntas forman la estrella. ¡Caja estrella terminada!'});
/* ---------- Base bomba de agua y figuras que salen de ella ---------- */
/* sector original del cuadrado de arriba (centro en .5,.5): T/B arriba/abajo, L/R, v (junto al borde vertical) o h (junto al horizontal) */
function sectorB(x,y){const T=y<.5,L=x<.5,v=L?(T?x<y:x<1-y):(T?1-x<y:1-x<1-y);return (T?'T':'B')+(L?'L':'R')+(v?'v':'h');}
const ZBOMBA={TLv:4,TLh:3,BLh:2,BLv:1,TRv:4,TRh:3,BRh:2,BRv:1};
function pasosBomba(h){return [
 {t:'Cara blanca arriba. Marca la mediana horizontal del cuadrado de arriba con un pliegue valle (dobla por la mitad y desdobla).',ops:[{f:'marcar',linea:s=>[[0,.5],[1,.5]],mover:s=>[.5,.1]}].concat(h?[]:[{f:'marcar',linea:s=>[[.5,0],[.5,1]],mover:s=>[.1,.5]}])},
 {t:'Da la vuelta (cara de color arriba).',ops:[{f:'girar'}]},
 {t:'Marca las dos diagonales del cuadrado con pliegues valle (dobla y desdobla).',ops:[
  {f:'marcar',linea:s=>[s.p(0,0),s.p(1,1)],mover:s=>s.p(1,0)},{f:'marcar',linea:s=>[s.p(1,0),s.p(0,1)],mover:s=>s.p(0,0)}]},
 {t:'Recoge el papel: baja la mitad de arriba y mete los dos lados hacia dentro por las diagonales, de modo que el centro quede arriba. Aplasta: es la base bomba de agua (un triángulo).',
  tip:'Es la base preliminar «al revés»: las diagonales son valles y la mediana es monte.',ops:[{f:'compuesto',
  subs:[{f:'valle',onto:s=>[s.p(.5,0),s.p(.5,1)]},
   {f:'valle',linea:s=>[s.p(.5,.5),s.p(0,1)],mover:s=>s.p(0,.5)},{f:'valle',linea:s=>[s.p(.5,.5),s.p(1,1)],mover:s=>s.p(1,.5)},
   {f:'partir',linea:s=>[s.p(.5,.5),s.p(.5,1)]},
   {f:'ordenar',z:(x,y)=>y>1?0:ZBOMBA[sectorB(x,y)]}],
  lineas:s=>[['monte',[0,.5],[.5,.5]],['monte',[.5,.5],[1,.5]],['valle',[0,0],[.5,.5]],['valle',[.5,.5],[1,1]],['valle',[1,0],[.5,.5]],['valle',[.5,.5],[0,1]]].map(l=>[l[0],s.p(...l[1]),s.p(...l[2])]),
  flechas:s=>[[s.p(.5,0),s.p(.5,.8)]]}]}];}
const pataDelantera=(txt)=>({t:txt,ops:[
 {f:'valle',linea:s=>[s.p(.5,1),mid(s.p(0,1),s.p(.5,.5))],mover:s=>s.p(0,1),sel:(x,y)=>y<.5},
 {f:'valle',linea:s=>[s.p(.5,1),mid(s.p(1,1),s.p(.5,.5))],mover:s=>s.p(1,1),sel:(x,y)=>y<.5}]});
const cocos=MODELOS.find(d=>d.id==='comecocos');
MODELOS.push(
 {id:'basebomba',nombre:'Base bomba de agua',grupo:'Bases',nivel:2,papel:{w:1,h:1},inicio:'recto',cara:'blanco',min:5,baseT:'bomba',kw:'base triangulo globo',
  desc:'La «hermana» de la base preliminar: un triángulo de cuatro capas. De ella salen la mariposa, la rana saltarina y la bomba de agua.',pasos:pasosBomba(false),
  fin:'Esta es la base bomba de agua: el centro del papel arriba y dos solapas a cada lado.'},
 {id:'mariposa',nombre:'Mariposa',grupo:'Clásicas',nivel:2,papel:{w:1,h:1},inicio:'recto',cara:'blanco',min:8,baseT:'bomba',kw:'animal insecto alas',
  desc:'Una mariposa sencilla que sale de la base bomba de agua.',
  pasos:pasosBomba(false).concat([
   pataDelantera('Sube las dos esquinas de abajo de la capa de delante hasta la punta de arriba.'),
   {t:'Da la vuelta.',ops:[{f:'girar'}]},
   {t:'Baja la punta de arriba de modo que sobresalga un poco por debajo del borde.',ops:[{f:'valle',linea:s=>horiz(lerp(s.p(.5,.5),s.p(.5,1),.56)),mover:s=>s.p(.5,.5)}]},
   {t:'Sube la puntita que sobresale por encima del borde: sujeta las capas.',ops:[{f:'valle',linea:s=>horiz(s.p(.5,1)),mover:s=>s.p(.5,.5)}]},
   {t:'Da la vuelta.',ops:[{f:'girar'}]}]),
  fin:'Dobla un poco la mariposa por la mitad, a lo largo, y vuelve a abrirla: las alas se levantan. ¡Mariposa terminada!'},
 {id:'ranasalto',nombre:'Rana saltarina',grupo:'Clásicas',nivel:3,papel:{w:1,h:1.6},inicio:'recto',cara:'blanco',min:15,baseT:'bomba',kw:'animal saltar juguete tarjeta',
  desc:'La rana que salta al apretarle el lomo. Se hace con un papel rectangular (una ficha o un trozo de folio de 10 × 16 cm).',
  pasos:pasosBomba(true).concat([
   pataDelantera('Patas delanteras: sube las dos esquinas de abajo de la capa de delante del triángulo hasta la punta.'),
   {t:'Lleva los dos lados del cuerpo (la parte rectangular) hasta la línea central, por debajo del triángulo.',ops:[
    {f:'valle',linea:s=>[s.p(.25,1.1),s.p(.25,1.5)],mover:s=>s.p(0,1.3),lim:s=>[[s.p(0,1),s.p(1,1),s.p(.5,1.3)]]},
    {f:'valle',linea:s=>[s.p(.75,1.1),s.p(.75,1.5)],mover:s=>s.p(1,1.3),lim:s=>[[s.p(0,1),s.p(1,1),s.p(.5,1.3)]]}]},
   {t:'Sube la parte de abajo hasta la base del triángulo.',ops:[{f:'valle',linea:s=>horiz(s.p(.5,1.3)),mover:s=>s.p(.5,1.6)}]},
   {t:'Vuelve a bajar esa parte doblándola por la mitad: es el muelle para saltar.',ops:[{f:'valle',linea:s=>horiz(lerp(s.p(.5,1),s.p(.5,1.3),.5)),mover:s=>s.p(.5,1.6),sel:(x,y)=>y>1.3}]},
   {t:'Da la vuelta.',ops:[{f:'girar'}]}]),
  fin:'Aprieta con el dedo el borde de atrás de la rana y deslízalo hacia fuera: ¡salta! Dibújale los ojos y haz carreras.'},
 {id:'sapo',nombre:'Sapo que habla',grupo:'Figuras fáciles',nivel:2,papel:{w:1,h:1},inicio:'recto',cara:'blanco',min:8,kw:'animal boca marioneta comecocos',
  desc:'Un sapo con boca que se abre y se cierra, hecho a partir del comecocos.',
  pasos:cocos.pasos.concat([
   {t:'Dobla por la mitad subiendo la mitad de abajo: es la boca.',ops:[{f:'valle',linea:s=>horiz(s.p(.5,.5)),mover:s=>add(s.p(.5,.5),[0,.1])}]}]),
  deco:s=>{const C=s.p(.5,.5);return [{t:'c',p:add(C,[-.09,-.16]),r:.03,f:'#222'},{t:'c',p:add(C,[.09,-.16]),r:.03,f:'#222'}];},
  fin:'Mete los dedos por detrás en los bolsillos y abre y cierra: el sapo habla. Dibújale ojos y una lengua dentro de la boca.'});
const NAKASHIMA=[{"es": "Dragón oriental", "en": "Eastern Dragon", "nivel": "intermedio", "url": "https://jonakashima.com.br/2024/01/01/origami-eastern-dragon/"}, {"es": "Calavera de papel higiénico", "en": "Toilet Paper Skull", "nivel": "intermedio bajo", "url": "https://jonakashima.com.br/2023/10/02/toilet-paper-skull/"}, {"es": "Gato de papel higiénico", "en": "Toilet Paper Cat", "nivel": "sencillo", "url": "https://jonakashima.com.br/2023/07/26/toilet-paper-cat/"}, {"es": "Caca de papel higiénico", "en": "Toilet Paper Poop", "nivel": "", "url": "https://jonakashima.com.br/2023/07/06/toilet-paper-poop/"}, {"es": "Marcapáginas calavera", "en": "Skull Bookmark", "nivel": "intermedio bajo", "url": "https://jonakashima.com.br/2023/06/13/origami-skull-bookmark/"}, {"es": "Libélula", "en": "Dragonfly", "nivel": "intermedio", "url": "https://jonakashima.com.br/2023/03/18/origami-dragonfly/"}, {"es": "Corazón fácil", "en": "Easy Origami Heart", "nivel": "fácil", "url": "https://jonakashima.com.br/2023/02/10/easy-origami-heart/"}, {"es": "Mantis religiosa", "en": "Praying Mantis", "nivel": "complejo", "url": "https://jonakashima.com.br/2023/02/01/origami-praying-mantis/"}, {"es": "Emoji alienígena", "en": "Alien Emoji", "nivel": "sencillo", "url": "https://jonakashima.com.br/2022/11/20/origami-alien-emoji/"}, {"es": "Hormiga", "en": "Ant", "nivel": "complejo", "url": "https://jonakashima.com.br/2022/10/13/origami-ant/"}, {"es": "Araña", "en": "Spider", "nivel": "complejo", "url": "https://jonakashima.com.br/2022/08/02/origami-spider/"}, {"es": "Emoji calavera", "en": "Skull Emoji", "nivel": "sencillo", "url": "https://jonakashima.com.br/2022/05/15/origami-skull-emoji/"}, {"es": "Serpiente", "en": "Snake", "nivel": "intermedio bajo", "url": "https://jonakashima.com.br/2022/04/14/origami-snake/"}, {"es": "Lazo / pajarita de cuello", "en": "Ribbon / Bow tie", "nivel": "", "url": "https://jonakashima.com.br/2022/02/20/origami-ribbon-bow-tie/"}, {"es": "Ganso", "en": "Goose", "nivel": "", "url": "https://jonakashima.com.br/2022/02/15/origami-goose/"}, {"es": "Cuchillo / espada", "en": "Knife / Sword", "nivel": "", "url": "https://jonakashima.com.br/2022/02/15/origami-knife-sword/"}, {"es": "Pavo", "en": "Turkey", "nivel": "intermedio", "url": "https://jonakashima.com.br/2021/11/26/origami-turkey/"}, {"es": "Flamenco", "en": "Flamingo", "nivel": "intermedio bajo", "url": "https://jonakashima.com.br/2021/11/10/origami-flamingo/"}];

/* Demostraciones de pliegues para «Aprender» */
const DEMOS=[
{id:'dValle',nombre:'Pliegue valle',texto:'El papel se dobla hacia ti: el pliegue queda hundido como un valle. Línea de trazos y flecha de punta llena.',papel:{w:1,h:1},inicio:'recto',cara:'color',
 pasos:[{t:'',ops:[{f:'valle',onto:s=>[s.p(1,1),s.p(0,0)]}]}]},
{id:'dMonte',nombre:'Pliegue monte',texto:'El papel se dobla hacia atrás: el pliegue sobresale como una montaña. Línea de raya y punto, flecha de punta hueca.',papel:{w:1,h:1},inicio:'recto',cara:'color',
 pasos:[{t:'',ops:[{f:'monte',onto:s=>[s.p(1,1),s.p(0,0)]}]}]},
{id:'dMarcar',nombre:'Marcar y desdoblar',texto:'Se dobla, se marca bien y se vuelve a abrir. Deja una línea de referencia para pasos posteriores.',papel:{w:1,h:1},inicio:'recto',cara:'color',
 pasos:[{t:'',ops:[{f:'marcar',onto:s=>[s.p(.5,1),s.p(.5,0)]}]}]},
{id:'dEscalon',nombre:'Pliegue escalonado',texto:'Un valle y un monte seguidos forman un escalón (o un acordeón si se repite).',papel:{w:1,h:1},inicio:'recto',cara:'color',
 pasos:[{t:'',ops:[{f:'valle',linea:s=>[[0,.4],[1,.4]],mover:s=>[.5,0]},{f:'valle',linea:s=>[[0,.6],[1,.6]],mover:s=>[.5,.75],sel:(x,y)=>y<.4}]}]},
{id:'dInterior',nombre:'Invertido interior',texto:'Una punta de dos capas se mete hacia dentro, entre las capas, cambiando de dirección. Así se hacen cuellos y cabezas.',papel:{w:1,h:1},inicio:'rombo',cara:'blanco',
 pasos:[{t:'',ops:[{f:'valle',onto:s=>[s.p(0,0),s.p(1,1)]}]},{t:'',ops:[{f:'interior',linea:s=>{const R=s.p(1,0);return [lerp(s.p(.5,.5),R,.35),lerp(R,s.p(1,1),.4)];},mover:s=>s.p(1,0)}]}]},
{id:'dExterior',nombre:'Invertido exterior',texto:'La punta se dobla por fuera, envolviendo a las capas. Se ve el color del interior del papel.',papel:{w:1,h:1},inicio:'rombo',cara:'blanco',
 pasos:[{t:'',ops:[{f:'valle',onto:s=>[s.p(0,0),s.p(1,1)]}]},{t:'',ops:[{f:'exterior',linea:s=>{const R=s.p(1,0);return [lerp(s.p(.5,.5),R,.35),lerp(R,s.p(1,1),.4)];},mover:s=>s.p(1,0)}]}]},
{id:'dGirar',nombre:'Dar la vuelta',texto:'Se gira el modelo como una tortilla: lo de delante pasa a estar detrás.',papel:{w:1,h:1},inicio:'recto',cara:'color',
 pasos:[{t:'',ops:[{f:'valle',onto:s=>[s.p(0,0),s.p(.5,.5)]}]},{t:'',ops:[{f:'girar'}]}]}
];

/* Actividades de matemáticas (pestaña Aprender): animación + pregunta + solución */
const MATES=[
{id:'mHaga',nombre:'Dividir en tercios sin regla (teorema de Haga)',papel:{w:1,h:1},inicio:'recto',cara:'color',punto:[1,2/3],
 texto:'Marca el punto medio del borde de arriba. Lleva la esquina de abajo a la izquierda hasta ese punto. El borde que se mueve corta el lado derecho justo a 2/3 de altura (punto rojo).',
 pregunta:'¿Por qué sale 2/3? Pista: mira los tres triángulos rectángulos que se forman y usa Pitágoras.',
 solucion:'Si el lado mide 1, el triángulo de abajo a la izquierda tiene catetos x y 1/2 e hipotenusa 1 − x: x² + 1/4 = (1 − x)², luego x = 3/8. Los triángulos son semejantes (3-4-5) y el corte queda a 2/3 del borde de arriba. Repitiendo el truco con otros puntos se divide en quintos, séptimos...',
 pasos:[{t:'',ops:[{f:'marcar',linea:s=>[s.p(.5,0),s.p(.5,.12)],mover:s=>s.p(0,.05)}]},{t:'',ops:[{f:'valle',onto:s=>[s.p(0,1),s.p(.5,0)]}]}]},
{id:'m60',nombre:'Un ángulo de 60° y un triángulo equilátero',papel:{w:1,h:1},inicio:'recto',cara:'color',punto:[.5,1-Math.sqrt(.75)],
 texto:'Marca la línea central vertical. Con un pliegue que pase por la esquina de abajo a la izquierda, lleva la esquina de abajo a la derecha hasta la línea central.',
 pregunta:'¿Qué triángulo forman las dos esquinas de abajo y el punto rojo? ¿Cuánto mide su ángulo?',
 solucion:'Los tres lados miden lo mismo que el lado del papel (el pliegue no cambia las distancias): es un triángulo equilátero y cada ángulo mide 60°. El pliegue parte el ángulo recto en 30° + 60°.',
 pasos:[{t:'',ops:[{f:'marcar',linea:s=>[s.p(.5,0),s.p(.5,1)],mover:s=>s.p(0,.5)}]},{t:'',ops:[{f:'valle',onto:s=>[s.p(1,1),[.5,1-Math.sqrt(.75)]]}]}]},
{id:'mAreas',nombre:'Fracciones y áreas: esquinas al centro',papel:{w:1,h:1},inicio:'recto',cara:'color',
 texto:'Lleva las cuatro esquinas al centro y después otra vez las cuatro esquinas nuevas.',
 pregunta:'¿Qué fracción del papel ocupa el cuadrado después del primer paso? ¿Y después del segundo? ¿Cuántas capas hay ahora?',
 solucion:'Cada vez el área se reduce a la mitad: 1/2 y luego 1/4. El papel no desaparece, se reparte en capas: ahora casi todo el cuadrado tiene 4 capas (4 × 1/4 = 1). Su lado pasa de 1 a √2/2 y a 1/2.',
 pasos:[{t:'',ops:[[[.5,0],[0,.5],[0,0]],[[1,.5],[.5,0],[1,0]],[[.5,1],[1,.5],[1,1]],[[0,.5],[.5,1],[0,1]]].map(([a,b,m])=>({f:'valle',linea:s=>[s.p(...a),s.p(...b)],mover:s=>s.p(...m)}))},
  {t:'',ops:[[[.25,.25],[.75,.25],[.5,0]],[[.75,.25],[.75,.75],[1,.5]],[[.75,.75],[.25,.75],[.5,1]],[[.25,.75],[.25,.25],[0,.5]]].map(([a,b,m])=>({f:'valle',linea:s=>[s.p(...a),s.p(...b)],mover:s=>s.p(...m)}))}]},
{id:'mRaiz2',nombre:'La proporción √2 del folio A4',papel:{w:1,h:R2},inicio:'recto',cara:'color',
 texto:'Lleva la esquina de arriba a la derecha hasta el borde izquierdo: se forma un cuadrado y el pliegue es su diagonal. Mide la diagonal y el lado largo del folio.',
 pregunta:'El lado corto del A4 mide 21 cm. ¿Cuánto mide la diagonal del cuadrado? Compárala con el lado largo (29,7 cm).',
 solucion:'Diagonal = 21 · √2 ≈ 29,7 cm: igual que el lado largo. Por eso al doblar un A4 por la mitad sale un A5 con la misma forma: todos los DIN A tienen lados en proporción 1 : √2.',
 pasos:[{t:'',ops:[{f:'valle',onto:s=>[s.p(1,0),s.p(0,1)]}]}]}];
