# PRISA Media Hub

Presentación interactiva de PRISA Media Colombia. [Ver en GitHub Pages](https://andefla.github.io/prisa-media-hub/).

## Desarrollo

Abre index.html directamente o ejecuta `python3 -m http.server 8000` en la raíz y visita http://localhost:8000/. No requiere compilación. Montserrat Variable se incluye con licencia OFL.

- Edita textos y diagramas en index.html. El atributo data-length controla la duración relativa de cada tramo.
- Ajusta la paleta en :root y las composiciones en style.css.
- motion.js vincula el desplazamiento con los elementos visibles. Comprueba ambos sentidos y el modo de movimiento reducido después de cada cambio.

## Presentación

Usa pantalla completa en 16:9. Desplázate con rueda, trackpad o pantalla táctil. Las flechas, espacio y Av Pág avanzan por momentos. Usa Re Pág para retroceder e Inicio y Fin para saltar a los extremos.

## Publicación

En Settings → Pages selecciona Deploy from a branch, main y / (root). Guarda una vez. Para publicar cambios ejecuta `git push origin main` tras confirmar los archivos y verifica el despliegue en Actions. Mantén las rutas relativas para conservar el prefijo /prisa-media-hub/.
