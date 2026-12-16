# Antenista Fuentes

Web de instalación y reparación de antenas para instalaciondeantenasurgente.com.

## Compilar

Ejecuta `node src/build.mjs` con Node.js 22. El resultado se escribe en `dist/`. Netlify lee automáticamente el comando y el directorio de salida de `netlify.toml`. El sitio no tiene dependencias de instalación ni requiere variables de entorno.

## Inventario histórico y contenido

La edición por provincias descrita al final es la que se publica. Estos datos se conservan como fuente de cobertura, casos y rutas anteriores.

- `src/contenido.mjs` contiene los municipios con página propia, su contenido, los servicios y los municipios con trabajos confirmados.
- Las antiguas páginas municipales cubrían poblaciones principales y lugares con trabajos confirmados.
- `data/municipios.json` registra el código INE, el nombre, la población a 1 de enero de 2025, latitud, longitud y capital municipal cuando tiene otro nombre.
- La versión anterior agrupaba municipios sin ficha por cercanía. En la nueva edición se consultan directamente en su provincia. Se confirma cada desplazamiento al contactar.
- Los casos documentados enlazan la foto y la descripción de la intervención con su municipio. La galería general de equipos no acredita por sí sola un trabajo en un municipio concreto.

## Criterios para futuras actualizaciones

- Este repositorio corresponde solo a instalaciondeantenasurgente.com. No incorporar trabajos ni fotos de Antenas Rapid u otras webs sin confirmación expresa para este proyecto.
- En cada caso publicado conservar la ubicación y el alcance comunicados por el titular. Distinguir avería, actuación y resultado conocido; no inventar mediciones, fechas, resultados, direcciones, reseñas ni certificaciones. Un aviso pendiente no es una reparación terminada.
- Las orientaciones de servicio se presentan como consejos o posibilidades, no como experiencias realizadas en ese municipio. `src/burgos.mjs` reúne cuatro orientaciones prácticas de Burgos.
- `src/orientacion-provincial.mjs` reúne las consultas provinciales y la ayuda ampliada de León, Ponferrada, Logroño y Haro. La guía de canales permanece centralizada en `/ayuda-antenas/`; las fichas enlazan sus apartados.
- Actualizar las guías sobre canales con fuentes oficiales y fechas comprobadas. No multiplicar una noticia por todos los municipios ni cambiar fechas solo para aparentar actualidad.
- Priorizar información que ayude a decidir o preparar una visita. Reescribir sinónimos, añadir nombres de pueblos o alcanzar una cantidad de palabras no convierte una ficha en contenido propio.
- Mantener las URL existentes. Antes de eliminar o consolidar una página, revisar sus enlaces y sus datos de Search Console para preparar la redirección que corresponda.

## Validación de publicación

`node src/build.mjs` ejecuta `src/validar-sitio.mjs` antes de escribir `dist/`. El despliegue se detiene si detecta páginas sin H1 único, títulos o descripciones duplicados, canonical incorrecto, bloqueos de indexación en páginas indexables, JSON-LD no válido, identificadores duplicados, destinos internos o imágenes ausentes, anclas rotas o páginas indexables sin ruta de enlaces desde la portada.

Esta comprobación técnica no determina la calidad editorial ni garantiza indexación o posiciones. La evolución real se comprueba en Search Console: rendimiento, indexación, acciones manuales y seguridad.

Revisión de las ocho provincias y prioridades editoriales: [12 de noviembre de 2026](docs/revision-provincias-2026-11-12.md).

## Fuentes

- [INE. Cifras oficiales de población municipal a 1 de enero de 2025](https://www.ine.es/dynt3/inebase/es/index.htm?padre=9041)
- [IGN. Información geográfica destacada, listado de municipios](https://www.ign.es/web/ane-datos-geograficos)
- Mapa del pie: [límites provinciales del IGN, servidos por el Ministerio de Transportes](https://mapas.fomento.gob.es/arcgis/rest/services/SIU/ENTIDADES_TERRITORIALES_EGRN/MapServer/2) y [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) para el contexto internacional.

## Publicación

Conecta la rama `main` en Netlify y configura `instalaciondeantenasurgente.com` como dominio principal. Tras confirmar que responde por HTTPS, el sitemap estará en `https://instalaciondeantenasurgente.com/sitemap.xml`.

## Edición por provincias

La salida de producción reúne la oferta comercial en la portada y en ocho páginas
provinciales. Los 1.188 nombres se imprimen en HTML, dentro de listados desplegables,
y el buscador abre el municipio en su propia provincia, sin fichas duplicadas.
Asturias reúne los 78 concejos de la [reseña municipal de SADEI](https://www.sadei.es/sadei/resena-estadistica-de-los-municipios-asturianos/resena-estadistica-de-los-municipios-asturianos.-aplicacion-de-consulta_1547_341_4180_0_1_publi.html). Ribadesella conserva su aviso documentado. Las guías propias se
editan en `src/fuentes-cobertura.mjs`; las fotos y los hechos de los casos proceden
del inventario de este repositorio.

La compilación valida que las rutas anteriores tengan un 301 directo a la
provincia y el municipio correspondiente, o a la sección que recoge su servicio,
guía o experiencia. `FUENTES_LEGACY=1 node src/build.mjs` permite regenerar la
versión anterior para inventario o reversión. No reenvíes el sitemap por rutina.
