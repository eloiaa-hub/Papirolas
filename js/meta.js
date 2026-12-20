/* Papirolas · Datos para buscar y filtrar figuras: base de la que salen, minutos aproximados y número de papeles.
   b: base tradicional (ninguna, cometa, preliminar, pajaro, molino, rana, bomba, modular) · min: minutos para un alumno que empieza · pap: papeles */
'use strict';
const BASES_T={ninguna:'Sin base',cometa:'Base cometa',preliminar:'Base preliminar',pajaro:'Base pájaro',molino:'Base molino',rana:'Base rana',bomba:'Base bomba de agua',modular:'Módulos'};
const META={
 a4:{b:'ninguna',min:2,pap:1,kw:'folio cuadrado recortar'},
 cometa:{b:'cometa',min:2,pap:1,kw:'base'},
 vaso:{b:'ninguna',min:4,pap:1,kw:'agua taza'},
 sombrero:{b:'ninguna',min:4,pap:1,kw:'gorro periodico'},
 avion:{b:'ninguna',min:5,pap:1,kw:'avion volar dardo'},
 comecocos:{b:'ninguna',min:6,pap:1,kw:'sacapuntas adivino juego'},
 perro:{b:'ninguna',min:3,pap:1,kw:'animal cara'},
 gato:{b:'ninguna',min:5,pap:1,kw:'animal cara'},
 tulipan:{b:'ninguna',min:3,pap:1,kw:'flor'},
 pez:{b:'cometa',min:5,pap:1,kw:'animal mar'},
 velero:{b:'ninguna',min:3,pap:1,kw:'barco mar'},
 cisne:{b:'cometa',min:8,pap:1,kw:'ave pajaro animal'},
 corazon:{b:'ninguna',min:7,pap:1,kw:'amor san valentin'},
 preliminar:{b:'preliminar',min:5,pap:1,kw:'base cuadrada'},
 pajaro:{b:'pajaro',min:10,pap:1,kw:'base'},
 grulla:{b:'pajaro',min:15,pap:1,kw:'ave tsuru japon paz'},
 casa:{b:'ninguna',min:6,pap:1,kw:'tejado'},
 molinillo:{b:'molino',min:10,pap:1,kw:'viento juguete'},
 pajarita:{b:'molino',min:12,pap:1,kw:'unamuno espana ave'},
 pajaroalas:{b:'pajaro',min:14,pap:1,kw:'ave alas juguete'},
 barco:{b:'ninguna',min:8,pap:1,kw:'barca mar sombrero'},
 masu:{b:'ninguna',min:12,pap:1,kw:'caja japon'},
 estrella:{b:'modular',min:12,pap:2,kw:'shuriken ninja'},
 baserana:{b:'rana',min:15,pap:1,kw:'base'},
 lirio:{b:'rana',min:20,pap:1,kw:'flor'},
 rana:{b:'rana',min:25,pap:1,kw:'animal'}
};
function metaDe(d){const m=META[d.id]||{};return {b:d.baseT||m.b||'ninguna',min:d.min||m.min||5,pap:d.papeles||m.pap||1,kw:(d.kw||m.kw||'')};}
/* nivel de los diseños de Jo Nakashima (texto de su web) a estrellas */
function nivelNk(t){t=(t||'').toLowerCase();if(!t)return 0;if(/complejo/.test(t))return 3;if(/intermedio/.test(t))return 2;return 1;}
/* texto sin acentos para buscar */
function plano(t){return (t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');}
