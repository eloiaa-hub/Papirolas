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
