/* Papirolas · Service worker: guarda el programa para que funcione sin conexión una vez instalado */
const CACHE='papirolas-v5';
const ARCHIVOS=[
"./",
"index.html",
"Papirolas.html",
"manifest.webmanifest",
"css/estilos.css",
"js/app.js",
"js/aprender.js",
"js/dibujo.js",
"js/figuras.js",
"js/foto.js",
"js/i18n.js",
"js/i18n_en.js",
"js/i18n_va.js",
"js/imprimir.js",
"js/meta.js",
"js/montaje.js",
"js/motor.js",
"js/plantilla.js",
"js/progreso.js",
"js/taller.js",
"js/tamano.js",
"js/video.js",
"js/visor.js",
"js/vista3d.js",
"js/lib/fix-webm-duration.js",
"js/lib/qrcode.js",
"js/lib/three-bundle.js",
"img/icono/icono-192.png",
"img/icono/icono-512.png",
"img/principal.jpg"
];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARCHIVOS)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
/* primero la red (para tener siempre la última versión) y, si no hay conexión, lo guardado */
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 e.respondWith(fetch(r).then(resp=>{if(resp.ok){const cp=resp.clone();caches.open(CACHE).then(c=>c.put(r,cp));}return resp;}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('Papirolas.html'))));});
