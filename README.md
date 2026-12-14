# Papirolas

Programa para **aprender papiroflexia y doblar figuras**, pensado para usarlo en clase. Funciona sin conexión: basta con abrir `index.html` en Chrome, Edge o Firefox.

## Manual

- [Manual en HTML](manual/manual.html)
- [Manual en PDF](manual/manual.pdf)

## Qué incluye

- **Aprender**: qué es la papiroflexia, el papel y consejos, los símbolos de los diagramas (valle, monte, marcar, dar la vuelta, girar, cortar), pliegues básicos animados (valle, monte, marcar y desdoblar, escalonado, invertido interior y exterior, dar la vuelta), otros pliegues, bases tradicionales y matemáticas con papel.
- **Figuras paso a paso**: cada paso tiene su línea de pliegue, una flecha y una animación. Se puede imprimir el diagrama completo (o guardarlo como PDF).
  - Preparar el papel: *Cuadrado a partir de un folio A4*
  - Bases: *Base cometa*
  - Figuras: *Vaso, Sombrero, Avión dardo, Comecocos, Cara de perro, Cara de gato, Tulipán, Corazón*
- **Taller libre**: un papel virtual (cuadrado, rombo, A4 o tira) que se dobla con el ratón, en modo «punto sobre punto» o «línea por 2 puntos». Hace pliegues valle, monte, marcar, invertido interior y exterior, y cortes, en todas las capas o solo en la de encima. Cada pliegue queda apuntado como un paso: puedes escribir su explicación, verlo en el visor, imprimirlo como diagrama y guardarlo o abrirlo (`.papiro.json`).

## Estructura

```
index.html        Página y estructura de las pestañas
css/estilos.css   Estilos
js/motor.js       Motor de plegado plano: caras, capas, simetrías y operaciones
js/figuras.js     Figuras y demostraciones (datos)
js/app.js         Dibujo SVG, visor, Aprender y Taller libre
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

## Limitaciones

El simulador trabaja con el papel plano, como en los diagramas. No representa los pliegues que necesitan abrir el papel en 3D (aplastado, pétalo, hundido); por eso aún no están la grulla ni la rana.

Programa en desarrollo, que se entrega «tal cual».
