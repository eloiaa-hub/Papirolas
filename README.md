# Papirolas

Programa para **aprender papiroflexia y doblar figuras**, pensado para usarlo en clase. Funciona sin conexión: abre `Papirolas.html` (o la portada `index.html`) en Chrome, Edge o Firefox. **Por Eloi A.A.**

## Manual

- [Manual en HTML](manual/manual.html)
- [Manual en PDF](manual/manual.pdf)
- Manual en valenciano: [HTML](manual/manual_va.html) · [PDF](manual/manual_va.pdf)
- Manual en inglés: [HTML](manual/manual_en.html) · [PDF](manual/manual_en.pdf)

## Qué incluye

- **Aprender**: qué es la papiroflexia, el papel y consejos, los símbolos de los diagramas (valle, monte, marcar, dar la vuelta, girar, cortar), pliegues básicos animados (valle, monte, marcar y desdoblar, escalonado, invertido interior y exterior, dar la vuelta), otros pliegues, bases tradicionales y matemáticas con papel.
- **Figuras paso a paso**: cada paso tiene su línea de pliegue, una flecha y una animación. Se puede imprimir el diagrama completo (o guardarlo como PDF).
  - Preparar el papel: *Cuadrado a partir de un folio A4*
  - Bases: *Base cometa*
  - Bases: *Base preliminar, Base pájaro* (con pliegues aplastado y pétalo)
  - Figuras fáciles: *Vaso, Sombrero, Avión dardo, Comecocos, Cara de perro, Cara de gato, Tulipán, Pez, Velero, Cisne, Corazón*
  - Clásicas: *Casa, Pajarita, Barco*
  - Bases: *Base rana*
  - Figuras avanzadas: *Grulla, Pájaro que bate las alas, Lirio, Rana*
  - Modulares y 3D: *Molinillo, Caja masu, Estrella ninja*
- **Vista 3D** (capas separadas o figura abierta), **modo clase** para la pizarra digital y **lectura en voz alta** de los pasos.
- **Imprimir / exportar**: diagrama, fichas para el alumno (escribir o dibujar los pasos), hoja con las líneas del modelo para recortar y doblar, y patrón de pliegues en **SVG** o **DXF** para la láser o la CNC.
- **Taller libre**: un papel virtual (cuadrado, rombo, A4 o tira) que se dobla con el ratón, en modo «punto sobre punto» o «línea por 2 puntos». Hace pliegues valle, monte, marcar, invertido interior y exterior, y cortes, en todas las capas o solo en la de encima. Puntos de referencia de tercios, cuartos y cruces de marcas, adornos (ojos, nariz, líneas) y pantalla táctil. Cada pliegue queda apuntado como un paso que puedes explicar, reordenar o borrar, ver en el visor o en 3D, imprimir, exportar y guardar (`.papiro.json`).

- **Novedades de la versión 4.0**: castellano, valenciano e inglés (selector ES/VA/EN); buscador y filtros; «mis figuras conseguidas»; calculadora de tamaño; código QR en las fichas; modulares con montaje animado en 3D (cubo sonobe, estrella sonobe y estrella de 8 puntas); avión planeador, flor de loto, pingüino y caja estrella; actividades de matemáticas; vídeo WebM de la animación; instalable como aplicación (PWA); práctica con plantilla en el taller y «compara tu papel» con una foto.

## Autores y enlaces

Cada figura indica su diseño junto al título (todas las actuales son **tradicionales**; si se añade un diseño de autor, se pone `autor:'Nombre'` en su definición). La pestaña **🔗 Enlaces** reúne webs para seguir aprendiendo: Jo Nakashima, OrigamiArt.Us, Origami Resource Center, Origami.me, OrigamiUSA, British Origami Society, Gilad's Origami Page, Robert J. Lang, Origami Heaven (Unamuno), EMOZ (Zaragoza) y Web Japan Kids.

## Estructura

```
index.html        Portada (web principal)
Papirolas.html    El programa
js/lib/           Three.js (visor 3D, licencia MIT)
css/estilos.css   Estilos
js/motor.js       Motor de plegado plano: caras, capas, simetrías, pliegues compuestos y patrón de pliegues
js/figuras.js     Figuras y demostraciones (datos)
js/dibujo.js      Dibujo SVG, líneas, flechas y animaciones
js/visor.js       Figuras paso a paso, modo clase y voz
js/imprimir.js    Diagramas, fichas, hoja con líneas y exportación SVG/DXF
js/vista3d.js     Vista 3D en canvas
js/aprender.js    Pestaña Aprender
js/taller.js      Taller libre
js/app.js         Arranque, pestañas y teclado
js/meta.js        Datos para buscar y filtrar (base, minutos, papeles)
js/i18n*.js       Idiomas (castellano en el código; valenciano e inglés)
js/progreso.js    Mis figuras conseguidas
js/tamano.js      Calculadora de tamaño
js/montaje.js     Montaje animado de modulares en 3D
js/video.js       Vídeo WebM de la animación
js/plantilla.js   Práctica con plantilla en el taller
js/foto.js        Compara tu papel
js/lib/           Three.js, qrcode-generator y fix-webm-duration (MIT)
sw.js, manifest.webmanifest   Aplicación instalable (funciona sin conexión)
manual/           Manual de uso (HTML y PDF) con capturas
```

Son scripts normales (sin módulos ni servidor), así que funciona con doble clic.

## Añadir una figura

En `js/figuras.js`, cada paso describe sus pliegues con puntos del **papel original** (`s.p(x, y)`, con el cuadrado de 0 a 1), así que no hace falta calcular dónde ha quedado cada punto:

```js
{t:'Lleva la esquina de abajo hasta la de arriba.', ops:[{f:'valle', onto:s=>[s.p(1,1), s.p(0,0)]}]}
```

- `onto:[A,B]` lleva el punto A sobre el B (el pliegue es la mediatriz).
- `linea:[A,B]` + `mover:P` dobla por la recta AB la parte donde está P.
- `sel:(x,y)=>…` elige qué capas se doblan (según la posición original del trozo de papel).
- `f`: `valle`, `monte`, `marcar`, `interior`, `exterior`, `cortar`, `girar`, `rotar`.
- `lim` limita la zona que se mueve; `tag` etiqueta las caras movidas para usarlas después (`sel:(x,y,f)=>tieneTag(f,'…')`).
- `mapa` mueve cada zona del papel con su propia isometría (así se recogen la base molino o se abre un sombrero en rombo).
- `compuesto` agrupa varios pliegues que ocurren a la vez (aplastado, pétalo, recoger una base) y se anima como una transición.

## Limitaciones

El simulador trabaja con el papel plano, como en los diagramas. Los pliegues aplastado y pétalo de las figuras guiadas se muestran como una transición entre el antes y el después; en el Taller libre no se pueden hacer (ni tampoco el hundido). La vista 3D de figura abierta es aproximada.

Programa en desarrollo, que se entrega «tal cual».

## Licencias

Programa: EUPL-1.2 (`LICENSE`) · Manual: CC BY-SA 4.0 (`LICENCIA-MANUAL.txt`) · Three.js: MIT (`js/lib/three-LICENSE.txt`). Los diagramas de Jo Nakashima no se incluyen: el programa enlaza a su web.
