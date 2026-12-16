import { provincialFocus } from './fuentes-provincial.mjs';
import { townId, services as compactServices, guides as practicalGuides, provinceHints } from './fuentes-cobertura.mjs';
import { orientacionProvincial, ayudaMunicipal } from './orientacion-provincial.mjs';
import { fichasPrioritarias } from './fichas-prioritarias.mjs';
import { ayudaBurgos } from './burgos.mjs';
import { validarSitio } from './validar-sitio.mjs';
import { guiasServicio } from './guias-servicio.mjs';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { ampliaciones, diagnosticos, fichas, provincias, servicioProvincial, servicios, trabajos } from './contenido.mjs';

const read = (path) => JSON.parse(readFileSync(new URL('../' + path, import.meta.url), 'utf8'));
const compact = process.env.FUENTES_LEGACY !== '1';
const output = new URL('../dist/', import.meta.url);
const base = 'https://instalaciondeantenasurgente.com';
const brand = 'Antenista Fuentes';
const owner = 'David Corregidor Gonzalo';
const legalAddress = 'Calle La Fragua s/n, Madrid';
const phone = '+34 641 49 05 36';
const tel = 'tel:+34641490536';
const wa = (place, request = 'necesito un antenista') => 'https://wa.me/34641490536?text=' + encodeURIComponent(
  'Hola, ' + request + (place ? ' en ' + place : '') + '.'
);
const esc = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);
const normalize = (text) => text.toLowerCase().normalize('NFD')
  .replace(/\p{Diacritic}/gu, '').replace(/[^a-z0-9]+/g, ' ').trim();
const slug = (text) => normalize(text).replaceAll(' ', '-');
const names = {
  '20069': ['Donostia / San Sebastián', 'donostia-san-sebastian', 'donosti san sebastian'],
  '20067': ['Errenteria', 'errenteria', 'renteria'],
  '20055': ['Arrasate / Mondragón', 'arrasate-mondragon', 'mondragon'],
  '20045': ['Irun', 'irun', 'irun irún'],
  '01036': ['Llodio / Laudio', 'llodio', 'laudio llodio'],
  '01051': ['Agurain / Salvatierra', 'agurain-salvatierra', 'salvatierra'],
  '01901': ['Iruña de Oca', 'iruna-de-oca', 'iruna oka nanclares de la oca langraiz oka'],
  '01059': ['Vitoria-Gasteiz', 'vitoria-gasteiz', 'vitoria gasteiz'],
  '01043': ['Oyón-Oion', 'oyon-oion', 'oyon oion'],
  '09903': ['Villarcayo', 'villarcayo', 'merindad de castilla la vieja'],
};
const photoData = read('data/fotos.json');
const photos = photoData.filter(([name]) => name !== 'antena-en-cubierta' && name !== 'antenas-cielo-azul' && name !== 'antena-tdt-y-parabolica');
const photosByName = new Map(photos.map((photo) => [photo[0], photo]));
const bilbaoPhotos = ['bilbao-cabecera-medidor', 'bilbao-cabecera-modular'].map((key) => photosByName.get(key));
const bilbaoCasePhoto = photosByName.get('bilbao-centro-antena-tdt');
const bilbaoCaseUrl = '/bizkaia/bilbao/#caso-pixelacion-bilbao';
const bilbaoCommunityUrl = '/bizkaia/bilbao/#instalaciones-comunitarias';
const bilbaoCommunityNotice = wa('Bilbao', 'quiero dar un aviso de antena comunitaria')
  + encodeURIComponent('\n\nCalle y portal: \nPlantas o escaleras afectadas: \nCanales que fallan y desde cuándo: \nContacto para acceder a la cabecera: ');
const bilbaoCommunityHelp = '<aside class="note" id="aviso-comunidad"><h3>Aviso de antena comunitaria en Bilbao</h3>'
  + '<p>Si eres administrador de fincas, presidente o vecino, indica el portal, las plantas afectadas y qué canales fallan. Confirma quién puede abrir el cuarto de telecomunicaciones.</p>'
  + '<p>Si el edificio tiene varias escaleras o cabeceras, dinos cuáles siguen recibiendo señal. Así podemos decidir dónde empezar a medir.</p>'
  + '<div class="actions">' + link(bilbaoCommunityNotice, 'Dar aviso de antena comunitaria', 'btn whatsapp') + '</div>'
  + '<p>' + link('#instalaciones-comunitarias', 'Ver los trabajos en Arbolantxa y Cortes', 'text-link') + '</p></aside>';
const bilbaoFaultLinks = '<section class="section wrap local-extra" aria-labelledby="averias-bilbao"><h2 id="averias-bilbao">¿Qué problema tienes con la televisión?</h2>'
  + '<ul class="places"><li>' + link('/servicios/reparacion/', 'Falla una toma de TV') + '</li><li>'
  + link('/servicios/comunidades/', 'Varios vecinos han perdido canales') + '</li><li>'
  + link('/servicios/satelite/', 'La parabólica ha dejado de recibir') + '</li></ul>'
  + '<p>' + link('/ayuda-antenas/#colectiva', 'Qué comprobar si falla la antena colectiva', 'text-link') + '</p></section>';

const gernikaSecondPhoto = photosByName.get('gernika-lumo-dos-antenas');
const gernikaPhoto = photosByName.get('gernika-lumo-antena-tdt');
const gernikaCaseUrl = '/bizkaia/gernika-lumo/#trabajos-locales';
const durangoPhoto = photosByName.get('durango-antena-caida-reparada');
const ribadesellaPhoto = ['ribadesella-antena-tdt-caida', 'Antena TDT caída en el suelo tras una tormenta en Ribadesella', 900, 1200];
const ribadesellaTitle = 'Antena TDT caída tras una tormenta en Ribadesella';
const ribadesellaSummary = 'La antena cayó al suelo después de la tormenta. Está prevista una intervención urgente para sustituir por completo la instalación de antena.';
const asturiasUrl = '/asturias/';
const ribadesella = { name: 'Ribadesella', url: asturiasUrl + 'ribadesella/' };
const asturias = { name: 'Asturias', url: asturiasUrl, centers: [ribadesella] };
const ribadesellaCaseUrl = ribadesella.url + '#ribadesella-antena-caida';
const villablinoPhoto = ['villablino-antena-tdt-tres-parabolicas', 'Montaje exterior de antena TDT y parabólicas en Villablino', 1086, 1448];
const villablinoCaseUrl = '/leon/villablino/#trabajos-locales';
const lekeitioLocalPhoto = ['lekeitio-antena-tdt-canales-locales', 'Detalle de una antena TDT sobre la cubierta en Lekeitio', 675, 1200];
const lekeitioLocalCaseUrl = '/bizkaia/lekeitio/#trabajos-locales';
const salasPhoto = ['salas-infantes-ellipse-avenida-castrillo', 'Antena Televes Ellipse montada en un poste de la avenida Castrillo, en Salas de los Infantes', 675, 1200];
const salasCaseUrl = '/burgos/salas-de-los-infantes/#trabajos-locales';
const udalaPhoto = ['udala-arrasate-dos-antenas-tdt', 'Dos antenas de TDT en el mástil de una vivienda del barrio de Udala, en Arrasate', 675, 1200];
const udalaCaseUrl = '/gipuzkoa/arrasate-mondragon/#trabajos-locales';
const castroPhoto = ['castro-urdiales-antena-tdt-amplificador', 'Antena TDT y amplificador fijados al mástil sobre un tejado en Castro Urdiales', 675, 1200];
const castroCaseUrl = '/cantabria/castro-urdiales/#trabajos-locales';
const erandioPhoto = ['erandio-renovacion-antena-tdt', 'Antena UHF de TDT y parabólica sobre la cubierta de la instalación de Erandio', 904, 1200];
const erandioCaseUrl = '/bizkaia/erandio/#trabajos-locales';
const getxoPhoto = ['getxo-antena-uhf-filtro-5g', 'Antena UHF del trabajo de Getxo, sujeta a la fachada de piedra', 675, 1200];
const getxoCaseUrl = '/bizkaia/getxo/#trabajos-locales';
const tolosaPhoto = ['tolosa-mastil-antenas-caidas', 'Mástil doblado y antenas caídas por el viento en Tolosa antes de la reparación', 900, 1200];
const tolosaCaseUrl = '/gipuzkoa/tolosa/#trabajos-locales';
const azpeitiaPhoto = ['azpeitia-antenas-uhf-fm', 'Antenas UHF y FM montadas en un mástil en Azpeitia', 676, 1200];
const azpeitiaCaseUrl = '/gipuzkoa/azpeitia/#trabajos-locales';
const amurrioPhoto = ['amurrio-antena-caida', 'Antena de televisión caída sobre un tejado de Amurrio antes de la reparación', 675, 1200];
const balmasedaPhoto = ['balmaseda-tdt-parabolica', 'Antena TDT y parabólica montadas en un mástil en Balmaseda', 647, 1150];
const gizaburuagaPhoto = ['gizaburuaga-antena-uhf-torreta', 'Antena UHF sobre la torreta nueva en Gizaburuaga', 647, 1150];
const zierbenaPhoto = ['zierbena-televes-dipolo-activo', 'Antena TDT Televes con dipolo activo sobre un mástil en Zierbena', 810, 1080];
const amorebietaCaseUrl = '/bizkaia/amorebieta-etxano/#trabajos-locales';
const amorebietaPhotos = [
  ['amorebieta-etxano-parabolica-astra', 'Parabólica Fte instalada en la cubierta de un pabellón en Amorebieta-Etxano', 840, 1120],
  ['amorebieta-etxano-parabolica-lnb', 'Detalle de la parabólica, el LNB y el cableado exterior de la misma instalación', 840, 1120],
];
const sondikaPhoto = ['sondika-antena-tdt-antes', 'Antena TDT antigua en el tejado de Sondika, antes de la sustitución', 675, 1200];
const sondikaCaseUrl = '/bizkaia/sondika/#trabajos-locales';
const zierbenaCaseUrl = '/bizkaia/zierbena/#trabajos-locales';
const balmasedaCaseUrl = '/bizkaia/balmaseda/#trabajos-locales';
const gizaburuagaCaseUrl = '/bizkaia/gizaburuaga/#trabajos-locales';
const corralesCaseUrl = '/cantabria/los-corrales-de-buelna/#trabajos-locales';
const corralesPhotos = [
  ['corrales-buelna-antenas-cubierta', 'Dos antenas de televisión terrestre en una cubierta de Los Corrales de Buelna', 647, 1150],
  ['corrales-buelna-trabajo-antenas', 'Trabajo sobre un mástil con dos antenas en Los Corrales de Buelna', 850, 1133],
  photoData.find(([name]) => name === 'antena-tdt-y-parabolica'),
];
const amurrioCaseUrl = '/alava/amurrio/#trabajos-locales';
const durangoCaseUrl = '/bizkaia/durango/#trabajos-locales';
const bermeoPhoto = photosByName.get('bermeo-antena-cable-vientos');
const bermeoCaseUrl = '/bizkaia/bermeo/#trabajos-locales';
const santurtziPhoto = ['santurtzi-antena-tdt', 'Antena TDT sobre un mástil exterior en Santurtzi', 676, 1200];
const santurtziCaseUrl = '/bizkaia/santurtzi/#trabajos-locales';
const debaPhotos = photos.filter(([name]) => name.startsWith('deba-'));
const galleryPhoto = photosByName.get('tdt-en-tejado');
const homeHeroPhoto = ['antenista-ajustando-dos-antenas-tdt-retocada', 'Roberto Fuentes ajustando dos antenas de TDT en un tejado', 1086, 1448];
const servicePhotos = {
  instalacion: ['antenas-mastil-cubierta-teja', 'tdt-en-tejado', 'mastil-varias-antenas'],
  reparacion: ['mastil-varias-antenas', 'amplificador-de-senal'],
  comunidades: ['medidor-y-cabecera', 'amplificador-de-senal'],
  satelite: ['mastil-varias-antenas'],
};
const areaMap = new Map(provincias.map(([code, name, key, intro]) =>
  [code, { name, key, intro, url: '/' + key + '/', places: [] }]));
const towns = new Map(read('data/municipios.json').map(([code, official, population, lat, lon, capital]) => {
  const [name, key, alias = ''] = names[code] ?? [official.replaceAll('/', ' / '), slug(official)];
  const province = areaMap.get(code.slice(0, 2));
  const place = { code, name, population, lat, lon, capital, province, key, alias, official };
  province.places.push(place);
  return [code, place];
}));
const collator = new Intl.Collator('es');
const byName = (a, b) => collator.compare(a.name, b.name);
const radians = Math.PI / 180;

function distance(a, b) {
  const lat = Math.sin((a.lat - b.lat) * radians / 2) ** 2;
  const lon = Math.sin((a.lon - b.lon) * radians / 2) ** 2;
  return lat + Math.cos(a.lat * radians) * Math.cos(b.lat * radians) * lon;
}

for (const area of areaMap.values()) {
  area.centers = area.places.filter((place) => Object.hasOwn(fichas, place.code))
    .sort((a, b) => b.population - a.population);
  for (const center of area.centers) {
    center.url = area.url + center.key + '/';
    center.nearby = [];
  }
  for (const place of area.places.filter((item) => !item.url)) {
    const center = area.centers.reduce((nearest, candidate) =>
      distance(place, candidate) < distance(place, nearest) ? candidate : nearest);
    place.center = center;
    place.url = center.url + '#pueblo-' + place.code;
    center.nearby.push(place);
  }
  for (const center of area.centers) center.nearby.sort(byName);
}

const featured = trabajos.map((code) => towns.get(code));
const areaNames = [...areaMap.values()].map((area) => area.name);
const organization = {
  '@type': 'Organization',
  '@id': base + '/#empresa',
  name: brand,
  url: base + '/',
  logo: base + '/assets/logo.svg',
  telephone: phone,
  areaServed: [...areaNames, compact ? asturias.name : ribadesella.name],
};

function link(href, label, className = '') {
  return '<a href="' + esc(href) + '"' + (className ? ' class="' + className + '"' : '') + '>' + esc(label) + '</a>';
}

function logo() {
  return '<a class="brand" href="/"><img src="/assets/logo.svg" width="42" height="42" alt="">Antenista<br>Fuentes</a>';
}

const mapWidth = 640;
const mapHeight = 350;
// Límites geográficos del SVG en assets/mapa-cobertura.svg.
const { west, east, north, south } = { west: -7.3, east: -1.25, north: 43.87, south: 41.45 };
const mapAreas = ['24089', '39075', '48020', '20069', '01059', '09059', '26089'].map((code, index) => {
  const town = towns.get(code);
  const x = (town.lon - west) / (east - west) * 100;
  const y = (north - town.lat) / (north - south) * 100;
  return { ...town.province, number: index + 1, x: x.toFixed(2), y: y.toFixed(2) };
});
const footer = `<footer class="footer" id="mapa-cobertura"><div class="wrap">
<div class="footer-coverage">
  <div class="footer-intro"><p class="kicker dot">Zonas de servicio</p>
<h2>¿Hasta dónde llegamos?</h2><p>Desde nuestra base en Bilbao organizamos visitas en las provincias del mapa${compact ? ', incluida Asturias' : ' y en Ribadesella, Asturias'}. Consulta la cobertura y la disponibilidad para la dirección del aviso.</p></div>
  <div class="footer-map" role="group" aria-label="Mapa de zonas de servicio">
    <img src="/assets/mapa-cobertura.svg" alt="" width="${mapWidth}" height="${mapHeight}" loading="lazy">
    <span class="footer-map-north" aria-hidden="true">↑ N</span>
    ${mapAreas.map(({ url, name, number, x, y }) =>
      `<a class="footer-pin" href="${esc(url)}" aria-label="Ver municipios de ${esc(name)}" style="--x:${x}%;--y:${y}%"><span aria-hidden="true">${number}</span></a>`).join('')}
  </div>
  <nav class="footer-zones" aria-label="Provincias con servicio de antenista">
    <ul>${mapAreas.map(({ url, name, number }) =>
      `<li><a href="${esc(url)}"><span aria-hidden="true">${number}</span>${esc(name)}</a></li>`).join('')}<li><a href="/asturias/">Asturias${compact ? '' : ' · Ribadesella'}</a></li></ul>
    <a class="footer-search" href="/#zonas">Ver todos los municipios <span aria-hidden="true">↗</span></a>
  </nav>
</div>
<div class="footer-base">${logo()}<nav class="footer-links" aria-label="Pie de página">
<a href="/servicios/">Servicios</a><a href="/trabajos/">Trabajos reales</a><a href="/ayuda-antenas/">Ayuda con la TDT</a><a href="/aviso-legal/">Aviso legal</a><a href="/privacidad/">Privacidad</a>
</nav></div></div></footer>`;

function buttons(place = '', callLabel = 'Llamar al 641 49 05 36') {
  return '<div class="actions desktop-contact">' + link(tel, callLabel, 'btn')
    + link(wa(place), 'WhatsApp', 'btn whatsapp') + '</div>';
}

function callout(place = '') {
  return '<section class="section wrap"><div class="callout"><p class="kicker dot">Urgencias 24 horas</p><h2>'
    + esc(place ? '¿Necesitas un antenista en ' + place + '?' : 'Cuéntanos qué le pasa a tu antena')
    + '</h2><p>Atendemos avisos urgentes las 24 horas y nos desplazamos desde Bilbao. Indica el municipio, desde cuándo falla y si afecta a una toma o a varios vecinos. Te confirmamos la disponibilidad y el plazo estimado de llegada.</p>'
    + buttons(place, 'Llamar') + '</div></section>';
}

function crumbs(items) {
  return '<nav class="crumb wrap" aria-label="Ruta de navegación"><ol>'
    + items.map(([name, url], index) => '<li>' + (index === items.length - 1
      ? '<span aria-current="page">' + esc(name) + '</span>' : link(url, name)) + '</li>').join('')
    + '</ol></nav>';
}

function smallHero(eyebrow, heading, intro, place = '', contact = true) {
  return '<section class="hero"><div class="wrap hero-small"><p class="kicker">'
    + esc(eyebrow) + '</p><h1>' + esc(heading) + '</h1><p>' + esc(intro) + '</p>'
    + (contact ? buttons(place) : '') + '</div></section>';
}

function image([name, alt, width, height, extension = 'webp'], eager = false) {
  return '<img src="/assets/trabajos/' + name + '.' + extension + '" alt="' + esc(alt) + '" width="' + width
    + '" height="' + height + '"' + (eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"') + '>';
}

const tdtTuningFigure = '<figure class="service-photo tdt-tuning-photo">'
  + '<img src="/assets/televisor-sintonizando-tdt.webp" alt="Televisor en la búsqueda automática de canales TDT con la barra de progreso visible" width="1050" height="788" loading="lazy" decoding="async">'
  + '<figcaption>Ejemplo de una búsqueda automática de canales TDT.</figcaption></figure>';

function photoGrid(selection, className = 'photo-grid') {
  return '<div class="' + className + '">' + selection.map((photo) =>
    '<figure><a href="/assets/trabajos/' + photo[0] + '.webp">' + image(photo)
    + '</a><figcaption>' + esc(photo[1]) + '</figcaption></figure>').join('') + '</div>';
}

const porteroVisits = {"20036": [["hondarribia-placa-alcad", "Placa Alcad existente en una comunidad de Hondarribia, fotografiada para preparar el cambio a videoportero", 750, 1000], ["hondarribia-medicion-placa", "Medición del conjunto de placa y marco en Hondarribia para valorar el montaje del nuevo videoportero", 450, 1000], ["hondarribia-portero-exterior", "Portero comunitario exterior en Hondarribia antes de valorar su sustitución por videoportero", 750, 1000], ["hondarribia-placa-comunitaria", "Placa de audio de dos columnas en Hondarribia documentada durante la visita técnica", 450, 1000]], "20040": [["hernani-medicion-tegui", "Medición vertical de una placa Tegui antigua en Hernani para preparar el cambio a videoportero", 450, 1000], ["hernani-medicion-tres-escaleras", "Medición del conjunto Tegui de tres escaleras en Hernani antes de presupuestar la renovación", 750, 1000]]};
const llodioPhoto = ["llodio-fermax-grupo-fonico", "Placa comunitaria Fermax en Llodio / Laudio, documentada en una reparación urgente del grupo fónico", 1200, 903];
const llodioCaseUrl = "/alava/llodio/#visita-portero-01036";
const torrelavegaPhoto = ['torrelavega-golmar-estadio', 'Placa exterior Golmar Stadio de un portero automático en Torrelavega', 780, 1040];
const torrelavegaCaseUrl = '/cantabria/torrelavega/#visita-portero-39087';
const banezaPhoto = ['la-baneza-videoportero-ip-dahua', 'Placa exterior Dahua del videoportero IP instalado en La Bañeza', 1152, 1536, 'jpeg'];
const banezaCaseUrl = towns.get('24010').url + '#videoportero-ip-dahua';
const sestaoPhoto = ['sestao-videoportero-comelit-comunidad', 'Placa Comelit del videoportero reparado en una comunidad de vecinos de Sestao', 1152, 1536, 'jpeg'];
const sestaoCaseUrl = towns.get('48084').url + '#reparacion-videoportero-comelit';
const communityDoorPath = '/servicios/videoporteros-comunidades/';
const najeraPhoto = ['najera-videoportero-tegui-antes', 'Videoportero Tegui convencional en Nájera, antes de la renovación prevista', 864, 1536, 'jpeg'];
const najeraCaseUrl = towns.get('26102').url + '#renovacion-videoportero-tegui';
const zarautzCameraPhoto = ['zarautz-camara-videovigilancia-4g-solar', 'Cámara de videovigilancia y panel solar montados en un poste en Zarautz', 864, 1536, 'jpeg'];
const zarautzCameraCaseUrl = towns.get('20079').url + '#camara-4g-solar';
const zarautzCameraCase = '<section class="section surface" id="camara-4g-solar"><div class="wrap split">'
  + '<div class="prose"><p class="kicker">Trabajo real en Zarautz · Videovigilancia</p><h2>Instalación de cámara 4G solar sin suministro eléctrico ni internet fijo</h2>'
  + '<p class="intro">Instalamos una cámara de videovigilancia 4G con panel solar en Zarautz, a petición de un cliente que no disponía de suministro eléctrico ni de conexión fija a internet en el lugar.</p>'
  + '<h3>La necesidad del cliente y el montaje realizado</h3><p>Para esta ubicación se eligió una cámara con alimentación solar y conexión móvil 4G. La fotografía muestra la cámara y su panel solar sujetos a un poste exterior.</p>'
  + '<h3>Qué indicar para valorar una instalación similar</h3><p>Cuéntanos qué zona necesitas vigilar, si hay cobertura móvil en el emplazamiento y dónde se podría colocar el panel solar. Una fotografía general del lugar ayuda a preparar la valoración.</p>'
  + '<div class="actions">' + link(wa('Zarautz', 'quiero consultar una cámara de videovigilancia 4G solar'), 'Consultar una cámara 4G solar', 'btn whatsapp')
  + link('/trabajos/', 'Ver otros trabajos', 'text-link') + '</div></div>'
  + '<figure class="service-photo service-photo--satelite"><a href="/assets/trabajos/' + zarautzCameraPhoto[0] + '.jpeg">' + image(zarautzCameraPhoto)
  + '</a><figcaption>Cámara 4G con panel solar instalada en Zarautz.</figcaption></figure></div></section>';
function porteroVisit(code, name) {
 if (code === '48084') return '<section class="section surface" id="reparacion-videoportero-comelit"><div class="wrap split">'
  + '<div class="prose"><p class="kicker">Trabajo real · Comunidad de vecinos · Sestao</p><h2>Reparación de videoportero Comelit en una comunidad</h2>'
  + '<p class="intro">Reparamos el videoportero Comelit de una comunidad de vecinos en Sestao. La fotografía corresponde a la placa de la instalación comunitaria.</p>'
  + '<h3>La placa de esta comunidad</h3><p>El conjunto fotografiado incorpora cámara, pantalla, teclado de llamada y lector de llaves. El trabajo realizado fue la reparación del videoportero existente.</p>'
  + '<h3>Cómo comunicar una avería en un videoportero comunitario</h3><p>Indica si falla la llamada, el sonido, la imagen o la apertura, y si ocurre en una vivienda o en varias. Si el edificio tiene más de una entrada, dinos qué placa presenta el problema. Una foto de la placa y del monitor ayuda a preparar la visita.</p>'
  + '<div class="actions">' + link(communityDoorPath, 'Servicio para comunidades de vecinos', 'text-link')
  + link(wa(name, 'necesito reparar el videoportero de una comunidad de vecinos'), 'Consultar reparación de la comunidad', 'btn whatsapp') + '</div></div>'
  + '<figure class="service-photo service-photo--satelite"><a href="/assets/trabajos/' + sestaoPhoto[0] + '.jpeg">' + image(sestaoPhoto)
  + '</a><figcaption>Videoportero Comelit reparado en una comunidad de vecinos de Sestao.</figcaption></figure></div></section>';
 if (code === '26102') return '<section class="section surface" id="renovacion-videoportero-tegui"><div class="wrap split">'
  + '<div class="prose"><p class="kicker">Nájera, La Rioja · Renovación prevista</p><h2>Cambio de videoportero convencional a Tegui Serie 8 con monitor Classe 100</h2>'
  + '<p class="intro">Está previsto sustituir el videoportero convencional existente en Nájera por un conjunto Tegui Serie 8 con monitor Classe 100. La fotografía corresponde al equipo antiguo, antes del cambio.</p>'
  + '<h3>El equipo que se va a sustituir</h3><p>La instalación actual tiene la cámara separada de la placa de audio y pulsadores, ambas sobre el revestimiento de madera de la entrada. Este es el estado previo a la renovación.</p>'
  + '<h3>Preparar la renovación del conjunto</h3><p>Antes del montaje hay que concretar cómo se adaptará el espacio ocupado por los módulos antiguos, qué recorrido tiene el cableado y cuántos monitores necesita el edificio. Esos datos permiten definir los equipos y los remates del cambio.</p>'
  + '<div class="actions">' + link('/servicios/porteros-videoporteros/', 'Consultar renovación de videoporteros', 'text-link')
  + link(wa(name, 'quiero consultar el cambio de un videoportero antiguo'), 'Consultar por WhatsApp', 'btn whatsapp') + '</div></div>'
  + '<figure class="service-photo service-photo--satelite"><a href="/assets/trabajos/' + najeraPhoto[0] + '.jpeg">' + image(najeraPhoto)
  + '</a><figcaption>Equipo antiguo en Nájera. Cambio previsto a Tegui Serie 8 con monitor Classe 100.</figcaption></figure></div></section>';
 if (code === '24010') return '<section class="section surface" id="videoportero-ip-dahua"><div class="wrap split">'
  + '<div class="prose"><p class="kicker">Trabajo real · La Bañeza, León</p><h2>Instalación de videoportero IP Dahua con monitor Wi-Fi</h2>'
  + '<p class="intro">Instalamos un videoportero IP Dahua en La Bañeza con un monitor interior IP con conexión Wi-Fi. En el montaje utilizamos cable UTP y un switch PoE.</p>'
  + '<h3>Equipos y cableado del montaje</h3><ul><li>Placa exterior de videoportero Dahua.</li><li>Monitor interior IP con Wi-Fi.</li><li>Cableado UTP y switch PoE para la instalación.</li></ul>'
  + '<h3>Para preparar una instalación similar</h3><p>Indica cuántos accesos y monitores necesitas, dónde está el router y si existe un recorrido para el cable. Una foto de la entrada y del equipo interior ayuda a preparar la valoración.</p>'
  + '<div class="actions">' + link('/servicios/porteros-videoporteros/', 'Consultar instalación de videoporteros', 'text-link')
  + link(wa(name, 'quiero consultar la instalación de un videoportero IP'), 'Consultar por WhatsApp', 'btn whatsapp') + '</div></div>'
  + '<figure class="service-photo service-photo--satelite"><a href="/assets/trabajos/' + banezaPhoto[0] + '.jpeg">' + image(banezaPhoto)
  + '</a><figcaption>Placa exterior Dahua instalada en La Bañeza. La instalación incluye monitor IP Wi-Fi, cable UTP y switch PoE.</figcaption></figure></div></section>';
 if (code === '39087') return '<section class="section surface" id="visita-portero-39087"><div class="wrap split">'
  + '<div><p class="kicker">Trabajo real en Torrelavega</p><h2>Reparación del grupo fónico de un portero Golmar Stadio</h2>'
  + '<p class="intro">Reparamos el grupo fónico de la placa exterior Golmar Stadio de un portero automático comunitario en Torrelavega. El grupo fónico permite hablar y escuchar entre la entrada y los telefonillos.</p>'
  + '<div class="actions">' + link('/servicios/porteros-videoporteros/', 'Ver el servicio de reparación de porteros', 'text-link')
  + link(wa(name, 'necesito reparar un portero automático'), 'Consultar por WhatsApp', 'btn dark') + '</div></div>'
  + '<figure class="service-photo service-photo--satelite">' + image(torrelavegaPhoto)
  + '<figcaption>Placa exterior Golmar Stadio del portal donde se reparó el grupo fónico.</figcaption></figure></div></section>';
 if (code === '01036') return '<section class="section surface" id="visita-portero-01036"><div class="wrap"><p class="kicker">Portero automático · Reparación urgente · Caso real</p><h2>Reparación del grupo fónico Fermax PVT9696 en Llodio / Laudio</h2><div class="split local-extra"><div><p class="intro">Intervención real de urgencia en el grupo fónico Fermax PVT9696 de un portero comunitario en Llodio / Laudio.</p><p>La fotografía muestra la placa exterior Fermax con tres columnas de pulsadores por vivienda. El trabajo corresponde a la reparación del sistema de audio existente.</p><p>'+link('/servicios/porteros-videoporteros/','Consultar reparación de porteros automáticos','text-link')+'</p></div><figure class="service-photo service-photo--satelite"><a href="/assets/trabajos/llodio-fermax-grupo-fonico.webp">'+image(llodioPhoto)+'</a><figcaption>'+esc(llodioPhoto[1])+'</figcaption></figure></div></div></section>';
 if (!porteroVisits[code]) return '';
 return '<section class="section surface" id="visita-portero-'+code+'"><div class="wrap"><p class="kicker">Porteros y videoporteros · Trabajo real</p><h2>Reparación de porteros y medición para un posible cambio a videoportero en '+esc(name)+'</h2>'
 +'<p class="intro">Trabajos reales realizados por David C. G. en '+esc(name)+': cambio de grupos fónicos que todavía disponen de recambio y medición de las placas existentes para valorar una posible sustitución por videoportero. Las fotografías documentan los equipos y las medidas tomadas durante estas intervenciones.</p>'
 +photoGrid(porteroVisits[code], 'photo-grid photo-grid--mediciones')
 +'<p>'+link('/servicios/porteros-videoporteros/','Reparación de porteros y renovación a videoportero','btn dark')+'</p>'
 +'<div class="prose"><h3>Por qué medimos antes de presupuestar</h3><p>El tamaño de la placa y del marco condiciona el montaje. Medir el conjunto permite estudiar si la nueva placa cubre el espacio existente o si necesita una adaptación. En una comunidad también hay que tener en cuenta la distribución de los pulsadores y las distintas escaleras.</p>'
 +'<h3>Qué debe concretar la valoración</h3><p>Además del montaje exterior, al preparar el presupuesto se determina qué monitores se necesitan y se comprueba la compatibilidad del sistema con el cableado del edificio. La posibilidad de aprovechar los cables se valora en la instalación, antes de darla por hecha.</p><p>La reparación de audio ya realizada y la posible renovación a videoportero son actuaciones distintas. Disponer de recambio para el grupo fónico permite reparar el portero actual; las medidas sirven para preparar una alternativa de renovación si la comunidad decide cambiarlo.</p></div></div></section>';
}
const documentedCases = [
  ['48','Sestao · Comunidad de vecinos','Reparación de videoportero Comelit comunitario',sestaoPhoto,sestaoCaseUrl],
  ['20','Zarautz · Videovigilancia','Cámara 4G solar para una ubicación sin luz ni internet fijo',zarautzCameraPhoto,zarautzCameraCaseUrl],
  ['26','Nájera · Renovación prevista','Cambio a Tegui Serie 8 con monitor Classe 100: equipo antiguo',najeraPhoto,najeraCaseUrl],
  ['24','Villablino · TDT y satélite','Antena TDT, tres parabólicas y central amplificadora de TV y SAT',villablinoPhoto,villablinoCaseUrl],
  ['24','La Bañeza · Videoporteros','Instalación de videoportero IP Dahua con monitor Wi-Fi, UTP y switch PoE',banezaPhoto,banezaCaseUrl],
  ['48','Lekeitio · Antenas','Antena TDT nueva por problemas de recepción de canales locales',lekeitioLocalPhoto,lekeitioLocalCaseUrl],
  ['09','Salas de los Infantes · Antenas','Instalación de una Televes Ellipse en la avenida Castrillo',salasPhoto,salasCaseUrl],
  ['20','Arrasate / Mondragón · Udala','Dos antenas TDT y amplificador multibanda para recuperar canales',udalaPhoto,udalaCaseUrl],
  ['39','Castro Urdiales · Antenas','Renovación de antena TDT con amplificador de mástil y fuente',castroPhoto,castroCaseUrl],
  ['48','Erandio · Antenas','Renovación de antena UHF, cableado y tomas de TV',erandioPhoto,erandioCaseUrl],
  ['48','Getxo · Antenas','Cambio de antena UHF con filtro 5G y revisión de tomas',getxoPhoto,getxoCaseUrl],
  ['20','Tolosa · Antenas','Sustitución urgente de mástil y antenas tras fuertes vientos',tolosaPhoto,tolosaCaseUrl],
  ['48','Amorebieta-Etxano · Antenas','Instalación de parabólica para Astra 19,2° Este en un pabellón',amorebietaPhotos[0],amorebietaCaseUrl],
  ['48','Sondika · Antenas','Cambio de antena por pixelación en laSexta y Antena 3',sondikaPhoto,sondikaCaseUrl],
  ['39','Los Corrales de Buelna · Antenas','Cambio de antenas para recuperar todos los canales',corralesPhotos[0],corralesCaseUrl],
  ['39','Torrelavega · Porteros','Reparación del grupo fónico Golmar Stadio',torrelavegaPhoto,torrelavegaCaseUrl],
  ['01','Amurrio · Antenas','Reparación urgente de una antena caída',amurrioPhoto,amurrioCaseUrl],
  ['01','Llodio / Laudio · Porteros','Reparación urgente del grupo fónico Fermax PVT9696',llodioPhoto,llodioCaseUrl],
  ['48','Bilbao centro · Antenas','Canales que desaparecían a ciertas horas',bilbaoCasePhoto,bilbaoCaseUrl],
  ['48','Bilbao · Antenas comunitarias','Arbolantxa, 5 y Cortes, 6',bilbaoPhotos[1],bilbaoCommunityUrl],
  ['48','Santurtzi · Antenas','Antena TDT en mástil exterior',santurtziPhoto,santurtziCaseUrl],
  ['48','Zierbena · Antenas','Antena Televes con dipolo activo',zierbenaPhoto,zierbenaCaseUrl],
  ['48','Balmaseda · Antenas','Instalación de TDT y parabólica con diplexor',balmasedaPhoto,balmasedaCaseUrl],
  ['48','Gizaburuaga · Antenas','Antena UHF y torreta nueva',gizaburuagaPhoto,gizaburuagaCaseUrl],
  ['48','Durango · Antenas','Reparación de una antena caída',durangoPhoto,durangoCaseUrl],
  ['48','Bermeo · Antenas','Aldatseta Kalea: cable, vientos y amplificador',bermeoPhoto,bermeoCaseUrl],
  ['48','Gernika-Lumo · Antenas','Fotografías del montaje exterior',gernikaSecondPhoto,gernikaCaseUrl],
  ['20','Azpeitia · Antenas','Cambio de antenas UHF y FM',azpeitiaPhoto,azpeitiaCaseUrl],
  ['20','Deba · Antenas','Medición con Promax y equipos de distribución',photosByName.get('deba-medicion-promax'),'/gipuzkoa/deba/#trabajos-locales'],
  ['20','Hondarribia · Porteros','Grupos fónicos y medición para valorar el cambio a videoportero',porteroVisits['20036'][1],'/gipuzkoa/hondarribia/#visita-portero-20036'],
  ['20','Hernani · Porteros','Reparaciones de audio y toma de medidas',porteroVisits['20040'][0],'/gipuzkoa/hernani/#visita-portero-20040']
];
function provinceCaseCards(code) {
 const cases = documentedCases.filter(item=>item[0]===code);
 return cases.length ? '<div class="cards case-previews">'+cases.map(([,place,title,photo,url])=>'<article class="card">'+(photo ? image(photo) : '')+'<p class="kicker">'+esc(place)+'</p><h3>'+esc(title)+'</h3><p>'+link(url,'Ver el caso de '+place.split(' · ')[0],'text-link')+'</p></article>').join('')+'</div>' : '';
}
const hondarribiaAdvice = '<section class="section wrap prose"><h2>Cómo orientamos una avería de televisión en Hondarribia</h2>'
 +'<p>El primer dato es saber si falla un televisor, todas las tomas de una vivienda o varios vecinos. Si el mismo aparato funciona en otra toma, revisamos el recorrido de señal hacia la habitación afectada. Cuando coinciden varias viviendas, se compara la cabecera comunitaria con la distribución del edificio.</p>'
 +'<h3>Si los cortes aparecen con viento o lluvia</h3><p>Indica cuándo empezó el fallo y si afecta siempre a los mismos canales. En la revisión exterior se comprueban las fijaciones, el estado visible del coaxial y las conexiones. Después se compara la señal con la que llega al interior: el síntoma por sí solo no permite decidir que haya que cambiar la antena.</p>'
 +'<h3>Medición con Promax y valoración del equipo afectado</h3><p>Con el medidor de campo profesional Promax comprobamos nivel y calidad de señal en los puntos que necesita el diagnóstico. Comparar la entrada y la salida de los equipos ayuda a localizar dónde se pierde la recepción. Una medición en la toma permite valorar el resultado en el punto de uso.</p>'
 +'<p>Según lo observado, la propuesta puede incluir reparar una conexión, renovar un tramo de cable, ajustar la antena o sustituir el amplificador, su alimentación o la propia antena. Te explicamos qué intervención conviene según el estado real de la instalación.</p>'
 +'<h3>Qué enviar al solicitar una visita urgente</h3><p>Indica la dirección en Hondarribia, qué canales o tomas fallan y si otros vecinos tienen el mismo problema. Una foto del equipo accesible ayuda a orientar la consulta. Si es comunitaria, conviene coordinar el acceso a la cabecera con la persona responsable del edificio.</p></section>';

const diagnosticoEnVisita = '<p>Revisamos el estado de la antena, el cable coaxial, los conectores y los equipos de amplificación o reparto. Con un medidor de campo profesional Promax comprobamos el nivel y la calidad de la señal en los puntos necesarios, como la salida de la antena, la cabecera o la toma de TV.</p>'
  + '<p>Con esas medidas te explicamos dónde está el fallo y qué conviene hacer. A veces basta con reparar una conexión o cambiar un tramo de cable. Si el problema está en la antena, la fuente de alimentación o el amplificador, valoramos la sustitución del equipo afectado.</p>';

function workTowns(selection = featured) {
  return '<ul class="work-towns">' + selection.map((place) =>
    '<li>' + link(place.url, place.name) + '</li>').join('') + '</ul>';
}

function search(area) {
  return `<section class="search-panel" aria-labelledby="buscar-municipio"><div class="wrap search-grid">
  <div><p class="kicker">Cobertura por municipio</p><h2 id="buscar-municipio">${area ? 'Busca tu municipio en ' + esc(area.name) : 'Encuentra tu pueblo'}</h2>
  <p>Busca por nombre o consulta el <a href="${area ? '#municipios' : '#zonas'}">${area ? 'listado de municipios' : 'listado de provincias'}</a>.</p></div>
  <div><form role="search" data-search aria-labelledby="buscar-municipio"><div class="search-controls">
  <label>Municipio<input type="search" placeholder="${area?.name === 'Asturias' ? 'Ej. Llanes o Gijón' : 'Ej. Zalla o Lerma'}" autocomplete="off" aria-controls="resultados-municipios"></label>
  <label>Provincia<select><option value="">Todas las provincias</option>${[...areaNames, asturias.name].map((name) => '<option' + (name === area?.name ? ' selected' : '') + '>' + esc(name) + '</option>').join('')}</select></label>
  </div></form><p id="estado-busqueda" aria-live="polite"></p><ul id="resultados-municipios" class="search-results"></ul>
  <noscript>Consulta los municipios en el listado por provincia.</noscript></div></div></section>`;
}

const mobileAntennaPath = '/servicios/antenas-4g-5g/';
const mobileAntennaName = 'Antenas 4G y 5G para cobertura móvil';

function serviceCards() {
  const cards = Object.entries(servicios).map(([key, [name, intro]]) => ['/servicios/' + key + '/', name, intro]);
  cards.push(
    ['/servicios/porteros-videoporteros/', 'Porteros automáticos y videoporteros', 'Reparación de audio, cambio de grupos fónicos y valoración del paso de portero convencional a videoportero.'],
    [communityDoorPath, 'Porteros y videoporteros para comunidades', 'Avisos de vecinos, reparación del equipo común y preparación de la renovación del portal. Casos reales de comunidades.'],
    ['/ayuda-antenas/#servicio-resintonizacion', 'Resintonización de TDT y UHD', 'Buscamos y ordenamos los canales y comprobamos la compatibilidad del televisor con UHD.'],
    [mobileAntennaPath, mobileAntennaName, 'Medimos la señal de tu operador e instalamos antenas exteriores para routers compatibles. Valoramos opciones para las llamadas dentro del edificio.']
  );
  return '<div class="cards service-cards">' + cards.map(([url, name, intro]) =>
    '<article class="card"><h3>' + link(url, name) + '</h3><p>' + esc(intro) + '</p></article>').join('') + '</div>';
}

function diagnosticCards() {
  return '<div class="cards diagnostic-cards">' + Object.entries(diagnosticos).map(([key, [name]]) =>
    '<article class="card"><h3>' + link('/ayuda-antenas/#' + key, name) + '</h3><p>'
    + link('/ayuda-antenas/#' + key, 'Ver qué comprobar →', 'text-link') + '</p></article>').join('') + '</div>';
}

function directory(showAll = false) {
  return '<div class="zones">' + [...areaMap.values(), asturias].map((area) => {
    const featuredPlaces = area.centers.slice(0, showAll ? 12 : 6);
    const highlights = featuredPlaces.map((place) =>
      '<li>' + link(place.url, 'Antenista en ' + place.name) + '</li>').join('');
    const remaining = []; // El listado completo permanece en cada provincia y en el buscador.
    const fullList = remaining.length ? '<details class="zone-all"><summary>Ver todos los municipios (' + area.places.length
      + ')</summary><ul>' + remaining.map((place) =>
        '<li>' + link(place.url, place.center ? place.name : 'Antenista en ' + place.name) + '</li>').join('')
      + '</ul></details>' : '';
    return '<article class="zone"><h3>' + link(area.url, area.name) + '</h3><ul>' + highlights + '</ul>'
      + fullList + link(area.url, 'Página de ' + area.name + ' →', 'text-link') + '</article>';
  }).join('') + '</div>';
}

const pages = new Map();

function add(path, title, description, content, options = {}) {
  if (pages.has(path)) throw new Error('URL duplicada: ' + path);
  const { trail = [], area, type, indexed = true, searchEnabled = false } = options;
  const seoDescription = description;
  const url = base + path;
  const data = [organization];
  if (trail.length) data.push({
    '@type': 'BreadcrumbList',
    itemListElement: trail.map(([name, item], index) =>
      ({ '@type': 'ListItem', position: index + 1, name, item: base + item })),
  });
  if (type) data.push({
    '@type': 'Service', '@id': url + '#servicio', name: type, description, url,
    provider: { '@id': organization['@id'] }, areaServed: area ?? [...areaNames, compact ? asturias.name : ribadesella.name],
  });
  if (path === '/') data.push({ '@type': 'WebSite', '@id': base + '/#web', name: brand, url, inLanguage: 'es' });

  const firstPhotoName = content.match(/<img\b[^>]*src="\/assets\/trabajos\/([^"/]+)\.(?:webp|jpe?g|png)"/)?.[1];
  const sharePhoto = options.sharePhoto ?? photosByName.get(firstPhotoName) ?? (path === '/' ? homeHeroPhoto : galleryPhoto);
  const shareImageUrl = base + '/assets/trabajos/' + sharePhoto[0] + '.' + (sharePhoto[4] || 'webp');
  data.push({ '@type': 'WebPage', '@id': url + '#pagina', url, name: title, description,
    inLanguage: 'es', isPartOf: { '@id': base + '/#web' },
    publisher: { '@id': organization['@id'] },
    ...(firstPhotoName ? { primaryImageOfPage: { '@type': 'ImageObject', url: shareImageUrl } } : {}) });
  const html = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(seoDescription)}">
${indexed ? '<link rel="canonical" href="' + esc(url) + '">' : '<meta name="robots" content="noindex,follow">'}
<meta property="og:type" content="website"><meta property="og:site_name" content="${brand}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(seoDescription)}">
<meta property="og:url" content="${esc(url)}"><meta property="og:image" content="${shareImageUrl}">
<meta property="og:image:alt" content="${esc(sharePhoto[1])}">
<link rel="icon" type="image/svg+xml" href="/assets/logo.svg"><link rel="stylesheet" href="/assets/site.css">
<script src="/assets/visor-fotos.js" defer></script>
${searchEnabled ? '<script src="/assets/buscar.js" defer></script>' : ''}
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':data}).replaceAll('<', '\\u003c')}</script>
</head><body><a class="skip" href="#contenido">Saltar al contenido</a>
<header class="site-header"><div class="urgent-bar"><div class="wrap"><span class="urgent-status"><span aria-hidden="true"></span>Urgencias 24 horas</span></div></div><div class="wrap header-row">${logo()}<nav class="site-nav" aria-label="Principal">
<a href="/servicios/">Servicios</a><a href="/#zonas">Zonas</a><a href="/trabajos/">Trabajos reales</a>
</nav></div></header>
<main id="contenido">${trail.length ? crumbs(trail) : ''}${content}</main>
${footer}
<nav class="mobile-actions" aria-label="Contacto rápido">${link(tel, 'Llamar', 'btn')}${link(wa(options.contactPlace), 'WhatsApp', 'btn whatsapp')}</nav>
</body></html>`;
  pages.set(path, { html, indexed });
}

const homeTrail = ['Inicio', '/'];

add('/', 'Antenista urgente | Instalación y reparación de antenas TDT y SAT',
  'Antenista Fuentes. Instalación y reparación de antenas TDT, parabólicas y antenas de comunidades. Busca tu municipio por provincia.',
  `<section class="hero"><div class="wrap hero-grid"><div><p class="kicker dot">Instalación y reparación de antenas</p>
  <h1>Antenista urgente.<br><em>TDT y satélite.</em></h1>
  <p>Instalamos antenas y reparamos fallos de señal en viviendas y comunidades. Cuéntanos en qué pueblo estás y qué falla en tu televisión.</p>
  ${buttons()}</div><figure class="hero-photo">${image(homeHeroPhoto, true)}<figcaption>Antenista Fuentes durante una instalación</figcaption></figure>
  </div></section>${search()}
  <section class="section surface" id="trabajos-destacados"><div class="wrap"><h2>Trabajos reales de instalación y reparación</h2>
  <div class="cards case-previews">
    <article class="card">${image(bilbaoCasePhoto)}<p class="kicker">Bilbao centro · Reparación</p>
      <h3>Canales que desaparecían a ciertas horas</h3>
      <p>La instalación había perdido blindaje. Los cortes se resolvieron al sustituir la antena TDT, el previo y su fuente de alimentación.</p>
      ${link(bilbaoCaseUrl, 'Ver el caso de Bilbao', 'text-link')}</article>
    <article class="card">${image(photosByName.get('deba-medicion-promax'))}<p class="kicker">Deba · Medición de señal</p>
      <h3>TDT, parabólica y distribución en viviendas</h3>
      <p>Las fotos muestran el espectro de la señal TDT medido con Promax, una central Rover Polar con repartidores y las antenas de una de las viviendas.</p>
      ${link('/gipuzkoa/deba/#trabajos-locales', 'Ver los trabajos de Deba', 'text-link')}</article>
    <article class="card">${image(bilbaoPhotos[1])}<p class="kicker">Bilbao · Antenas comunitarias</p>
      <h3>Instalaciones en Arbolantxa y Cortes</h3>
      <p>Trabajos reales en comunidades de Calle Arbolantxa, 5 y Calle Cortes, 6. Las fotografías del caso muestran cabeceras y equipos de distribución de televisión.</p>
      ${link(bilbaoCommunityUrl, 'Ver las instalaciones comunitarias de Bilbao', 'text-link')}</article>
    <article class="card">${image(durangoPhoto)}<p class="kicker">Durango · Antenas</p>
      <h3>Reparación de una antena caída</h3><p>Trabajo real en Durango. La fotografía muestra la antena caída sobre la cubierta antes de la reparación.</p>
      ${link(durangoCaseUrl, 'Ver el trabajo en Durango', 'text-link')}</article>
    <article class="card">${image(bermeoPhoto)}<p class="kicker">Bermeo · Antena TDT</p>
      <h3>Antena TDT en Aldatseta Kalea</h3><p>Cambio de cable, vientos de sujeción y amplificador. Trabajo real en Bermeo, con desplazamiento urgente desde Bilbao. Intervención en la instalación de televisión terrestre y sus elementos de sujeción.</p>
      ${link(bermeoCaseUrl, 'Ver el trabajo real de antena en Bermeo', 'text-link')}</article>
  </div>
  <div class="cards home-antenna-cases">
    <article class="card">${image(zarautzCameraPhoto)}<p class="kicker">Zarautz · Videovigilancia</p><h3>Cámara 4G solar sin luz ni internet fijo</h3>
      <p>A petición del cliente, instalamos una cámara con panel solar y conexión móvil 4G en una ubicación sin suministro eléctrico ni internet fijo.</p>
      ${link(zarautzCameraCaseUrl, 'Ver la instalación de Zarautz', 'text-link')}</article>
    <article class="card">${image(najeraPhoto)}<p class="kicker">Nájera · Renovación prevista</p><h3>Cambio a Tegui Serie 8 y Classe 100</h3>
      <p>El videoportero convencional se va a sustituir. La foto muestra el equipo antiguo antes del cambio.</p>
      ${link(najeraCaseUrl, 'Ver la renovación prevista en Nájera', 'text-link')}</article>
    <article class="card">${image(villablinoPhoto)}<p class="kicker">Villablino · TDT y satélite</p><h3>TDT y tres parabólicas con central amplificadora</h3>
      <p>Instalación de antena TDT y tres parabólicas para Astra, Hot Bird y TDT por satélite, con central amplificadora de TV y SAT.</p>
      ${link(villablinoCaseUrl, 'Ver la instalación de Villablino', 'text-link')}</article>
    <article class="card">${image(banezaPhoto)}<p class="kicker">La Bañeza · Videoportero IP</p><h3>Dahua con monitor IP Wi-Fi</h3>
      <p>Instalamos un videoportero IP con monitor interior Wi-Fi, cable UTP y switch PoE.</p>
      ${link(banezaCaseUrl, 'Ver la instalación de La Bañeza', 'text-link')}</article>
    <article class="card">${image(lekeitioLocalPhoto)}<p class="kicker">Lekeitio · TDT</p><h3>Antena nueva para los canales locales</h3>
      <p>En la vivienda se veían mal los canales locales. Instalamos una antena TDT nueva en la cubierta.</p>
      ${link(lekeitioLocalCaseUrl, 'Ver el trabajo de Lekeitio', 'text-link')}</article>
    <article class="card">${image(salasPhoto)}<p class="kicker">Salas de los Infantes · TDT</p><h3>Antena Televes Ellipse en la avenida Castrillo</h3>
      <p>Montamos una antena TDT con dipolo activo en un poste de alumbrado.</p>
      ${link(salasCaseUrl, 'Ver la instalación de Salas de los Infantes', 'text-link')}</article>
    <article class="card">${image(udalaPhoto)}<p class="kicker">Udala · Arrasate / Mondragón</p><h3>Dos antenas para captar todos los canales</h3>
      <p>En esta vivienda faltaban cadenas de TDT. Instalamos dos antenas y ajustamos el amplificador multibanda para recuperar la recepción.</p>
      ${link(udalaCaseUrl, 'Ver la instalación de Udala', 'text-link')}</article>
    <article class="card">${image(castroPhoto)}<p class="kicker">Castro Urdiales · TDT</p><h3>Renovación de antena TDT por mala recepción</h3>
      <p>La televisión se veía mal con la antena y los amplificadores antiguos. Montamos una antena nueva, un amplificador de mástil y su fuente.</p>
      ${link(castroCaseUrl, 'Ver la instalación de Castro Urdiales', 'text-link')}</article>
    <article class="card">${image(erandioPhoto)}<p class="kicker">Erandio · TDT</p><h3>Renovación de antena UHF y tomas de TV</h3>
      <p>Renovamos la antena y el cableado, añadimos un diplexor y un amplificador de mástil e instalamos varias tomas de televisión.</p>
      ${link(erandioCaseUrl, 'Ver la renovación de antena en Erandio', 'text-link')}</article>
    <article class="card">${image(ribadesellaPhoto)}<p class="kicker">Ribadesella · Aviso urgente</p><h3>${esc(ribadesellaTitle)}</h3>
      <p>${esc(ribadesellaSummary)}</p>
      ${link(ribadesellaCaseUrl, 'Ver el aviso de Ribadesella', 'text-link')}</article>
    <article class="card">${image(getxoPhoto)}<p class="kicker">Getxo · TDT</p><h3>Canales que no se veían por interferencias 5G</h3>
      <p>Sustituimos la antena por una UHF con filtro 5G, la ajustamos con el medidor de campo y revisamos todas las tomas de la vivienda.</p>
      ${link(getxoCaseUrl, 'Ver el cambio de antena en Getxo', 'text-link')}</article>
    <article class="card">${image(tolosaPhoto)}<p class="kicker">Tolosa · Reparación urgente</p><h3>Mástil y antenas caídas tras fuertes vientos</h3>
      <p>Sustituimos el mástil, las antenas y todo el material de la instalación dañada.</p>
      ${link(tolosaCaseUrl, 'Ver la reparación de antenas en Tolosa', 'text-link')}</article>
    <article class="card">${image(amorebietaPhotos[0])}<p class="kicker">Amorebieta-Etxano</p><h3>Primera instalación de parabólica para Astra</h3>
      <p>El pabellón no tenía parabólica. Montamos una antena Fte y la orientamos a Astra 19,2° Este para recibir televisión por satélite.</p>
      ${link(amorebietaCaseUrl, 'Ver las fotos de Amorebieta-Etxano', 'text-link')}</article>
    <article class="card">${image(sondikaPhoto)}<p class="kicker">Sondika</p><h3>Cambio de antena TDT por pixelación</h3>
      <p>LaSexta y Antena 3 se pixelaban. Sustituimos la antena antigua que se ve en la foto.</p>
      ${link(sondikaCaseUrl, 'Ver el cambio de antena en Sondika', 'text-link')}</article>
    <article class="card">${image(zierbenaPhoto)}<p class="kicker">Zierbena</p><h3>Antena Televes con dipolo activo</h3>
      <p>Montamos una antena con amplificación en el dipolo para reforzar la señal de TDT.</p>
      ${link(zierbenaCaseUrl, 'Ver la instalación de Zierbena', 'text-link')}</article>
    <article class="card">${image(amurrioPhoto)}<p class="kicker">Amurrio</p><h3>Reparación urgente de una antena caída</h3>
      <p>Atendimos el aviso tras perderse la señal de televisión y reparamos la instalación.</p>
      ${link(amurrioCaseUrl, 'Ver la reparación de Amurrio', 'text-link')}</article>
    <article class="card">${image(balmasedaPhoto)}<p class="kicker">Balmaseda</p><h3>TDT y parabólica en un mismo mástil</h3>
      <p>Montamos las dos antenas y usamos un diplexor para llevar ambas señales por un solo cable coaxial.</p>
      ${link(balmasedaCaseUrl, 'Ver la instalación de Balmaseda', 'text-link')}</article>
    <article class="card">${image(gizaburuagaPhoto)}<p class="kicker">Gizaburuaga</p><h3>Torreta nueva tras la caída de la anterior</h3>
      <p>Instalamos una antena UHF con previo de mástil y fuente de alimentación para amplificar la señal.</p>
      ${link(gizaburuagaCaseUrl, 'Ver el montaje de Gizaburuaga', 'text-link')}</article>
    <article class="card">${image(corralesPhotos[0])}<p class="kicker">Los Corrales de Buelna</p><h3>Dos antenas para captar todos los canales</h3>
      <p>Sustituimos las antenas y montamos dos antenas TDT en cubierta.</p>
      ${link(corralesCaseUrl, 'Ver el cambio de antenas en Los Corrales de Buelna', 'text-link')}</article>
    <article class="card">${image(azpeitiaPhoto)}<p class="kicker">Azpeitia</p><h3>Cambio de antenas UHF y FM</h3>
      <p>Sustituimos las antenas del mástil que reciben la televisión terrestre y la radio FM.</p>
      ${link(azpeitiaCaseUrl, 'Ver el trabajo de Azpeitia', 'text-link')}</article>
  </div>
  <h3 class="home-portero-cases-heading">Porteros y videoporteros en comunidades de vecinos</h3>
  <div class="cards case-previews">
    <article class="card">${image(sestaoPhoto)}<p class="kicker">Sestao · Comunidad de vecinos</p><h3>Videoportero Comelit reparado</h3><p>Reparación del videoportero existente en una comunidad de Sestao. La foto muestra la placa con cámara, pantalla, teclado y lector de llaves.</p>${link(sestaoCaseUrl,'Ver la reparación de Comelit en Sestao','text-link')}</article>
    <article class="card">${image(llodioPhoto)}<p class="kicker">Llodio / Laudio · Porteros</p><h3>Reparación urgente de grupo fónico Fermax</h3><p>Trabajo real de reparación del grupo fónico Fermax PVT9696 en un portero comunitario.</p>${link(llodioCaseUrl,'Ver el caso real en Llodio / Laudio','text-link')}</article>
    <article class="card">${image(porteroVisits['20036'][1])}<p class="kicker">Hondarribia · Porteros comunitarios</p>
      <h3>Reparación de audio y medición para renovar</h3><p>David C. G. realizó cambios de grupos fónicos con recambio vigente y tomó medidas de las placas para valorar un posible cambio a videoportero.</p>
      ${link('/gipuzkoa/hondarribia/#visita-portero-20036', 'Ver el trabajo real de Hondarribia', 'text-link')}</article>
    <article class="card">${image(porteroVisits['20040'][0])}<p class="kicker">Hernani · Porteros comunitarios</p>
      <h3>Grupos fónicos y medidas de la placa existente</h3><p>Trabajos reales de David C. G.: reparación mediante cambio de grupos fónicos y medición para preparar una alternativa de renovación a videoportero.</p>
      ${link('/gipuzkoa/hernani/#visita-portero-20040', 'Ver el trabajo real de Hernani', 'text-link')}</article>
  </div>
  ${workTowns()}
  <div class="actions">${link('/trabajos/', 'Ver todos los trabajos', 'btn dark')}</div></div></section>
  <section class="section wrap"><p class="kicker">Viviendas y comunidades</p><h2>Antenas, porteros automáticos y videoporteros</h2>
  <p class="intro">Si solo falla una habitación, empezamos por su toma. Si varios vecinos pierden los mismos canales, revisamos qué parte de la instalación comparten.</p>${serviceCards()}</section>
  <section class="section wrap" id="zonas"><h2>Antenas en tu municipio</h2>
  <h3>Bilbao y alrededores</h3>
  <p class="intro">El equipo se desplaza desde Bilbao para visitas programadas y averías urgentes. Busca tu municipio o consulta tu provincia. Al contactar, te confirmamos la disponibilidad para tu dirección.</p>${workTowns(['48020', '48013', '48082', '48078', '48084', '48044', '48054', '48015'].map(code => towns.get(code)))}
  ${directory(true)}</section>
  <section class="section surface"><div class="wrap"><p class="kicker">Antes de llamar</p><h2>¿Qué le pasa a tu televisión?</h2><p class="intro">Comprueba si el fallo está en una toma o si afecta a todo el edificio. Estas son las pruebas que puedes hacer desde casa.</p><p>${link('/ayuda-antenas/#resintonizar', 'Cómo resintonizar la TDT y comprobar los canales UHD', 'text-link')}</p><p>${link('/ayuda-antenas/#la-septima', 'Cómo sintonizar La Séptima en la TDT', 'text-link')}</p>${diagnosticCards()}</div></section>
  ${callout()}`, { searchEnabled: true, type: 'Instalación y reparación de antenas' });

const septimaHelp = '<p>¿Buscas La Séptima? Revisa toda la lista de canales y, si no aparece, haz una búsqueda automática en modo Antena o TDT. ' + link('/ayuda-antenas/#la-septima', 'Cómo encontrar La Séptima y qué hacer si falta', 'text-link') + '</p>';

const localCaseGuides = {
  '24202': {
    title: 'Preparar una instalación con TDT y varios satélites',
    checks: [
      'Indica qué servicios quieres recibir y qué receptores tienes. Si conoces sus modelos, inclúyelos en la consulta.',
      'Dinos cuántas tomas de televisión o satélite necesitas y cuáles se utilizarán a la vez.',
      'Envía una foto del montaje exterior y de la central accesible, si ya existe. Así podemos preparar la revisión del conjunto.',
    ],
    request: 'quiero consultar una instalación de TDT y parabólicas',
    service: 'satelite',
  },
  '48057': {
    title: '¿Se ven mal solo los canales locales?',
    checks: [
      'Apunta el nombre de los canales que fallan y si se pixelan, desaparecen o muestran un aviso de falta de señal.',
      'Comprueba si los canales estatales siguen viéndose y si ocurre lo mismo en otra toma de la casa.',
      'Si la antena es comunitaria, pregunta si otro vecino del mismo portal tiene problemas con esas mismas cadenas.',
    ],
    request: 'tengo problemas para ver los canales locales de TDT',
    service: 'reparacion',
  },
  '09330': {
    title: '¿Qué conviene indicar si la antena va fuera de la vivienda?',
    checks: [
      'Dinos dónde está la antena actual o qué emplazamiento quieres valorar. Una foto general del entorno ayuda a ver el acceso y los obstáculos.',
      'Indica por dónde entra el cable en la vivienda y si hay tomas de televisión que quieras aprovechar.',
      'Si quieres mejorar una instalación existente, apunta qué canales recibes bien y cuáles fallan. Esa información orienta la comprobación de la señal.',
    ],
    request: 'quiero valorar una instalación de TDT en Salas de los Infantes',
    service: 'instalacion',
  },
  '20055': {
    title: '¿Cuándo puede hacer falta una segunda antena?',
    checks: [
      'Apunta qué cadenas faltan y cuáles se ven bien. Si puedes, comprueba si ocurre lo mismo en otra toma.',
      'Antes de decidir el montaje, conviene medir qué grupos de canales capta bien la antena. En esta vivienda de Udala hicieron falta dos antenas para completar la recepción.',
      'Si ya tienes un amplificador, indica el modelo si lo conoces. Así se puede valorar si admite las señales que hay que combinar y ajustar.',
    ],
    request: 'me faltan canales de TDT en Udala',
    service: 'instalacion',
  },
  '39020': {
    title: '¿Falla la TDT en todas las tomas?',
    checks: [
      'Prueba dos tomas de la vivienda y apunta si faltan los mismos canales o si falla toda la TDT.',
      'Si hay una fuente de alimentación de antena accesible, dinos si tiene algún piloto y si está encendido. Esa información ayuda a preparar la revisión del amplificador.',
      'Indica si la imagen fue empeorando con el tiempo o si el fallo apareció de golpe. En el aviso, menciona si la instalación ya tiene un amplificador de mástil.',
    ],
    request: 'tengo mala recepción de TDT y quiero revisar la antena y la amplificación',
    service: 'instalacion',
  },
  '48904': {
    title: '¿Se pixelan laSexta y Antena 3?',
    checks: [
      'Apunta si los dos canales se pixelan a la vez y si ocurre también con otras cadenas.',
      'Si el fallo va y viene, anota a qué hora ocurre y cuánto dura. Un vídeo corto del televisor puede ayudar a mostrar un fallo intermitente.',
      'Si compartes antena con otros vecinos, pregunta si ven bien esas mismas cadenas en ese momento.',
    ],
    request: 'se pixelan algunos canales de TDT',
    service: 'reparacion',
  },
  '48003': {
    title: '¿Qué necesitas para instalar una parabólica para Astra?',
    checks: [
      'Indica qué canales o servicio quieres recibir. Ese dato permite valorar la orientación y el equipo que necesitas.',
      'Dinos si ya tienes una toma marcada SAT o un cable desde la cubierta y en cuántos puntos quieres ver la señal.',
      'Si ya tienes un receptor de satélite o un televisor con entrada SAT, comparte el modelo para valorar si se puede aprovechar.',
    ],
    request: 'quiero instalar una parabólica para Astra 19,2° Este',
    service: 'satelite',
  },
  '48044': {
    title: '¿Faltan solo algunos canales de TDT?',
    checks: [
      'Anota qué cadenas faltan y si muestran «sin señal» o si la imagen se pixela.',
      'Prueba otra toma o televisor y apunta si fallan las mismas cadenas en ambos.',
      'Indica cuándo empezó el problema y si ocurre siempre o a ciertas horas.',
    ],
    request: 'me faltan algunos canales de TDT',
    service: 'reparacion',
  },
  '20071': {
    title: '¿Qué indicar si la antena se ha movido tras el viento?',
    checks: [
      'Indica si el mástil se ve inclinado desde la calle o si se ha desprendido alguna pieza.',
      'Dinos si la televisión dejó de verse durante el temporal o si la imagen se corta desde entonces.',
      'Si ya tienes una foto tomada desde el suelo, adjúntala al aviso para que podamos ver el estado del montaje.',
    ],
    request: 'tengo la antena dañada tras el viento',
    service: 'reparacion',
  },
  '48902': {
    title: '¿La televisión falla solo en una habitación?',
    checks: [
      'Anota en qué tomas funciona la televisión y en cuáles falla.',
      'Si en casa usas TDT y satélite, indica si falla uno de los dos o ambos en la misma toma.',
      'Si puedes, prueba el mismo televisor y su cable en una toma que funcione. Cuéntanos si el fallo cambia de habitación con el equipo.',
    ],
    request: 'tengo problemas de señal en una toma de televisión',
    service: 'instalacion',
  },
};

function caseVisitGuide(guide, placeName) {
  return '<section class="note" id="antes-de-pedir-visita" aria-labelledby="titulo-guia-local">'
    + '<h3 id="titulo-guia-local">' + esc(guide.title) + '</h3><ul>'
    + guide.checks.map((check) => '<li>' + esc(check) + '</li>').join('') + '</ul>'
    + '<div class="actions">' + link(wa(placeName, guide.request), 'Enviar el aviso por WhatsApp', 'btn whatsapp')
    + '</div></section>';
}

function casePhotoAndGuide(photo, guide, placeName) {
  return '<div class="case-photo-guide">'
    + photoGrid([photo], 'photo-grid photo-grid--mediciones')
    + caseVisitGuide(guide, placeName) + '</div>';
}

const bizkaiaHelp = '<section class="section wrap local-extra" id="averias-en-bizkaia"><h2>Cómo orientar una avería de antena en Bizkaia</h2>'
  + '<div class="cards diagnostic-cards">'
  + '<article class="card"><h3>Varios vecinos pierden los mismos canales</h3><p>Apunta los portales y plantas afectados y quién puede abrir el cuarto de telecomunicaciones. En Bilbao hay un aviso de WhatsApp preparado para comunidades.</p>'
  + link('/bizkaia/bilbao/#aviso-comunidad', 'Ver cómo avisar de un fallo comunitario', 'text-link') + '</article>'
  + '<article class="card"><h3>Faltan algunas cadenas en varias tomas</h3><p>Anota qué cadenas se ven y cuáles faltan. En Getxo, una medición y la revisión de todas las tomas acompañaron el cambio a una antena UHF con filtro 5G.</p>'
  + link(getxoCaseUrl, 'Ver el caso de recepción en Getxo', 'text-link') + '</article>'
  + '<article class="card"><h3>Quieres TDT y satélite con un solo cable</h3><p>Indica qué tomas quieres usar y si ya hay parabólica. En Balmaseda se montaron las dos antenas en un mástil y se combinaron sus señales en una bajante.</p>'
  + link(balmasedaCaseUrl, 'Ver el montaje de Balmaseda', 'text-link') + '</article></div></section>';

const burgosHelp = '<section class="section wrap local-extra" id="diagnostico-tdt-burgos"><h2>Qué comprobar si falla la TDT en Burgos</h2>'
  + '<div class="cards diagnostic-cards">'
  + '<article class="card"><h3>Solo falla un televisor o una toma</h3><p>Si tienes otra toma que funciona, prueba allí el mismo televisor con su cable corto. Apunta si el fallo se queda en la habitación o sigue al equipo.</p>'
  + link('/servicios/reparacion/', 'Ver cómo revisamos el cable y la toma', 'text-link') + '</article>'
  + '<article class="card"><h3>Varios vecinos pierden los mismos canales</h3><p>Anota qué plantas o portales están afectados y quién puede abrir el cuarto de telecomunicaciones. Esa información ayuda a decidir dónde medir primero.</p>'
  + link('/burgos/burgos/', 'Consultar averías de antena colectiva en Burgos capital', 'text-link') + '</article>'
  + '<article class="card"><h3>Necesitas una antena nueva en una casa</h3><p>Indica el pueblo exacto, qué cadenas quieres recibir y cuántas tomas vas a usar. Si ya hay cableado o un soporte, cuéntanos dónde está.</p>'
  + link(salasCaseUrl, 'Ver la instalación real en Salas de los Infantes', 'text-link') + '</article></div></section>';

function municipalAdvice(place) {
  const guide = ayudaBurgos[place.code] ?? ayudaMunicipal[place.code];
  if (!guide) return '';
  const notice = wa(place.name, guide.request) + encodeURIComponent('\n\n' + guide.fields.map((field) => field + ': ').join('\n'));
  return '<section class="wrap section local-extra visit-advice" id="preparar-visita"><div class="prose guide"><h2>' + esc(guide.title) + '</h2>'
    + guide.blocks.map(([title, copy]) => '<h3>' + esc(title) + '</h3><p>' + esc(copy) + '</p>').join('')
    + '<p>' + link(...guide.related, 'text-link') + '</p>'
    + '<div class="actions">' + link(notice, 'Enviar los datos de la avería o instalación', 'btn whatsapp') + '</div></div></section>';
}

function provincialAdvice(code, area) {
  const guide = orientacionProvincial[code];
  if (!guide) return '';
  const notice = wa(area.name, 'quiero consultar una visita de antenista')
    + encodeURIComponent('\n\n' + guide.fields.map((field) => field + ': ').join('\n'));
  return '<section class="section wrap local-extra" id="orientar-visita"><h2>' + esc(guide.title) + '</h2>'
    + '<div class="cards diagnostic-cards">' + guide.cards.map(([title, copy, url, label]) =>
      '<article class="card"><h3>' + esc(title) + '</h3><p>' + esc(copy) + '</p>' + link(url, label, 'text-link') + '</article>').join('') + '</div>'
    + '<div class="actions">' + link(notice, 'Preparar mi consulta por WhatsApp', 'btn whatsapp') + '</div></section>';
}

function focusedLocalAdvice(place, focus) {
  if (!focus) return '';
  const notice = wa(place.name, 'quiero consultar una reparación o instalación de antena')
    + encodeURIComponent('\n\n' + focus.fields.map(field => field + ': ').join('\n'));
  return '<section class="section wrap" id="preparar-aviso"><h2>' + esc(focus.heading) + '</h2>'
    + '<div class="cards case-previews">' + focus.blocks.map(([title, text]) => '<article class="card"><h3>'
      + esc(title) + '</h3><p>' + esc(text) + '</p></article>').join('') + '</div>'
    + (place.code === '48013' ? '<p class="intro">' + link(bilbaoCommunityUrl, 'Ver un trabajo documentado de antena comunitaria en Bilbao', 'text-link') + '.</p>' : '')
    + '<div class="service-questions"><h3>Antes de pedir la visita</h3>'
    + focus.questions.map(([question, answer]) => '<details><summary>' + esc(question) + '</summary><p>' + esc(answer) + '</p></details>').join('')
    + '</div><p class="intro">Antenista Fuentes organiza las visitas desde Bilbao. Al contactar, concretamos la disponibilidad, el acceso y el alcance del trabajo para valorar el presupuesto.</p>'
    + '<div class="actions">' + link(notice, 'Consultar mi instalación en ' + place.name, 'btn whatsapp')
    + link(tel, 'Llamar al ' + phone, 'btn dark') + '</div></section>';
}

function relatedProvincialWork(code, area) {
  const cases = documentedCases.filter((item) => item[0] === code).slice(0, 2);
  if (!cases.length) return 'Servicio de antena en ' + esc(area.name) + '</h2><p>'
    + link(area.url, 'Consultar cómo preparar la visita en ' + area.name, 'text-link') + '</p>';
  return 'Trabajos documentados en ' + esc(area.name) + '</h2><ul class="places">'
    + cases.map(([, place, title, , url]) => '<li>' + link(url, place.split(' · ')[0] + ': ' + title) + '</li>').join('') + '</ul>';
}

for (const [code, area] of areaMap) {
  const heading = 'Antenista en ' + area.name;
  const centerLinks = area.centers.map((place) => '<li>' + link(place.url, 'Antenista en ' + place.name) + '</li>').join('');
  const covered = area.centers.filter((place) => place.nearby.length).map((center) =>
    '<details class="coverage-group"><summary>Entorno de ' + esc(center.name) + '</summary><p>' + link(center.url, 'Consultar el servicio en ' + center.name) + '</p><ul class="places">'
    + center.nearby.map((place) => '<li>' + link(place.url, place.name) + '</li>').join('') + '</ul></details>').join('');
  const localWorks = featured.filter((place) => place.province === area);
  const [serviceHeading, serviceText, serviceKey, photoKey] = servicioProvincial[code];
  const servicePhoto = photosByName.get(photoKey === 'antena-en-cubierta' ? 'mastil-varias-antenas' : photoKey);
  add(area.url, heading + ' | Antenas TDT y parabólicas',
    'Instalación y reparación de antenas en ' + area.name + '. Consulta la cobertura de Antenista Fuentes por municipio y solicita una visita.',
    smallHero('Cobertura provincial', 'Cobertura de antenas en ' + area.name, area.intro, area.name)
    + search(area)
    + '<section class="section wrap split"><div><p class="kicker">Instalación y reparación de antenas</p><h2>' + esc(serviceHeading)
    + '</h2><p class="intro">' + esc(serviceText) + '</p><div class="actions">'
    + link('/servicios/' + serviceKey + '/', servicios[serviceKey][0], 'text-link')
    + link('#municipios', 'Consultar mi municipio', 'text-link') + '</div></div>'
    + '<figure class="service-photo">' + image(servicePhoto) + '<figcaption>' + esc(servicePhoto[1]) + '</figcaption></figure></section>'
    + (code === '48' ? bizkaiaHelp : '')
    + (code === '48' ? '<section class="section wrap prose"><h2>Porteros y videoporteros de comunidades en Bizkaia</h2><p>Si el aviso afecta a varios vecinos, indica qué viviendas y accesos comparten el fallo. Para preparar una renovación, necesitamos conocer las entradas del edificio y los equipos interiores.</p><div class="actions">' + link(sestaoCaseUrl, 'Reparación real de Comelit en Sestao', 'text-link') + link(communityDoorPath, 'Consultar el servicio para comunidades', 'btn dark') + '</div></section>' : '')
    + (code === '09' ? burgosHelp : '')
    + provincialAdvice(code, area)
    + '<section class="section wrap" id="municipios"><h2>Servicio de antenista por municipio</h2><ul class="places">' + centerLinks + '</ul></section>'
    + (localWorks.length || documentedCases.some(item => item[0] === code) ? '<section class="surface"><div class="wrap section"><h2>Trabajos y avisos en ' + esc(area.name)
      + '</h2>' + provinceCaseCards(code) + (localWorks.length ? '<h3 class="province-work-towns">Municipios donde hemos trabajado</h3>'+workTowns(localWorks) : '') + link('/trabajos/', 'Ver galería de trabajos', 'text-link') + '</div></section>' : '')
    + '<section class="section wrap region-directory"><h2>Todos los municipios de ' + esc(area.name)
    + '</h2><p class="intro">Además de las poblaciones anteriores, puedes consultar estos municipios, organizados por la zona más cercana.</p>'
    + covered + '</section>'
    + (area.code === '20' || area.name === 'Gipuzkoa' ? '<section class="section wrap"><h2>Reparaciones y mediciones reales de porteros</h2><p class="intro">David C. G. realizó cambios de grupos fónicos con recambio vigente y tomó medidas para valorar un posible cambio a videoportero.</p><ul class="places"><li>'+link('/gipuzkoa/hondarribia/#visita-portero-20036','Mediciones en Hondarribia')+'</li><li>'+link('/gipuzkoa/hernani/#visita-portero-20040','Mediciones en Hernani')+'</li></ul></section>' : '')
    + callout(area.name),
    { trail: [homeTrail, [area.name, area.url]], area: area.name, type: heading, contactPlace: area.name, searchEnabled: true });

  for (const place of area.centers) {
    const focus = fichasPrioritarias[place.code];
    const [topic, advice, service] = fichas[place.code];
    const [serviceName, serviceIntro] = servicios[service];
    const choices = servicePhotos[service];
    const isSanturtzi = place.code === '48082';
    const servicePhoto = place.code === '48046' ? gernikaPhoto
      : photosByName.get(choices[Number(place.code) % choices.length]);
    const extra = ampliaciones[place.code];
    const guideKey = service === 'comunidades' ? 'colectiva' : service === 'reparacion' ? 'pixelacion' : 'sin-senal';
    const guide = link('/ayuda-antenas/#' + guideKey, diagnosticos[guideKey][0], 'text-link');
    const caseGuide = localCaseGuides[place.code];
    const heading = 'Antenista en ' + place.name;
    const localService = service === 'satelite' ? 'TDT y parabólicas'
      : service === 'comunidades' ? 'TDT y antenas colectivas' : 'Instalación y reparación TDT';
    const otherServices = Object.entries(servicios).filter(([key]) => key !== service).map(([key, [name]]) =>
      '<li>' + link('/servicios/' + key + '/', name) + '</li>').join('');
    const near = place.nearby.map((item) => '<li id="pueblo-' + item.code + '"><strong>' + esc(item.name)
      + '</strong>' + (item.capital ? '<small class="nucleus"> · ' + esc(item.capital) + '</small>' : '')
      + ' <small>' + link(wa(item.name), 'Consultar visita') + '</small>'
      + '</li>').join('');
    const nearbyCenters = area.centers.filter((center) => center !== place)
      .sort((a, b) => distance(place, a) - distance(place, b)).slice(0, 3);
    const diagnosisService = place.code === '48027' ? 'reparacion' : service;
    const signalCheck = '<div class="local-signal-check"><h3>Cómo comprobamos la señal y valoramos la reparación</h3>'
      + '<p>' + esc(guiasServicio[diagnosisService].local) + '</p></div>';
    const durangoCase = '<section class="surface durango-case" id="trabajos-locales"><div class="wrap section split">'
      + '<div><p class="kicker">Trabajo real en Durango</p><h2>Reparación de una antena caída</h2>'
      + '<p class="intro">Reparamos una antena que había caído sobre la cubierta. La foto muestra la antena y el mástil antes de la intervención.</p>'
      + signalCheck
      + '<div class="actions">' + link('/servicios/reparacion/', 'Ver el servicio de reparación', 'btn dark') + '</div></div>'
      + '<figure class="service-photo durango-photo"><a href="/assets/trabajos/durango-antena-caida-reparada.webp">'
      + image(durangoPhoto) + '</a><figcaption>' + esc(durangoPhoto[1]) + '</figcaption></figure></div></section>';
    const diagnosisBlock = (focus ? '' : place.code === '48027' ? durangoCase
        : '<section class="section wrap' + (isSanturtzi || place.code === '48046' ? ' split' : ' municipal-diagnosis') + '"><div><p class="kicker">Diagnóstico y reparación</p><h2>' + esc(topic)
      + '</h2><p class="intro">' + esc(advice) + '</p>' + signalCheck
      + (place.code === '48020' ? bilbaoCommunityHelp : '<aside class="note"><h3>' + esc(serviceName)
        + '</h3><p>' + esc(serviceIntro) + '</p><p>' + link('/servicios/' + service + '/', 'Ver cómo se realiza el servicio', 'text-link')
        + '</p><p>' + guide + '</p></aside>') + '</div>'
      + (isSanturtzi ? '<figure class="service-photo service-photo--reparacion" id="trabajos-locales">'
        + '<a href="/assets/trabajos/' + santurtziPhoto[0] + '.webp">' + image(santurtziPhoto) + '</a>'
        + '<figcaption>Trabajo real en Santurtzi. La fotografía muestra la antena TDT, su abrazadera y el cable que baja por el mástil.</figcaption></figure>'
        : place.code === '48046' ? '<figure class="service-photo service-photo--' + service + '">' + image(servicePhoto)
          + '<figcaption>' + esc(servicePhoto[1]) + '</figcaption></figure>' : '') + '</section>');
    add(place.url, focus?.title ?? (heading + ' | ' + localService),
      focus?.description ?? (place.code === '48084' ? 'Antenas y videoporteros en Sestao. Reparación real de un Comelit en una comunidad de vecinos, con foto de la placa y consulta de averías.' : heading + '. ' + topic.replace(/[?¿]/g, '') + '. Visitas para viviendas y comunidades.'),
      smallHero(area.name + ' · Servicio de antenista', heading,
        focus?.intro ?? (place.code === '48084' ? 'Antenas TDT, parabólicas y reparación de porteros y videoporteros para viviendas y comunidades de vecinos en Sestao.' : 'Instalación y reparación de antenas en ' + place.name + '. TDT, parabólicas y señal de televisión para viviendas y comunidades.'), place.name)
      + (place.code === '48084' ? porteroVisit(place.code, place.name) : '')
      + (place.code === '48027' || isSanturtzi ? diagnosisBlock : '')
      + (place.code === '48020' ? bilbaoFaultLinks : '')
      + (place.code !== '48084' ? porteroVisit(place.code, place.name) : '')
      + (place.code === '20079' ? zarautzCameraCase : '')
      + (place.code !== '48027' && place.code !== '39087' && place.code !== '24010' && place.code !== '20079' && place.code !== '48084' && !isSanturtzi && trabajos.includes(place.code) ? '<section class="surface" id="trabajos-locales"><div class="wrap section"><p class="kicker">Trabajos realizados</p><h2>'
        + (place.code === '48003' ? 'Instalación de una parabólica para Astra 19,2° Este en Amorebieta-Etxano</h2>'
          + '<p class="intro">El pabellón no tenía parabólica. Instalamos una antena Fte en la cubierta y la orientamos a Astra 19,2° Este. Las fotos muestran el montaje exterior y el detalle del LNB, donde se conecta el cable coaxial que lleva la señal al interior.</p>'
          + photoGrid(amorebietaPhotos, 'photo-grid photo-grid--equipos photo-grid--mediciones')
          + '<div class="actions">' + caseVisitGuide(caseGuide, place.name) + '</div>'
          : place.code === '48904' ? 'Cambio de antena TDT en Sondika</h2>'
          + '<p class="intro">La imagen se pixelaba en canales como laSexta y Antena 3. La instalación tenía una antena antigua, así que la sustituimos por una nueva.</p>'
          + casePhotoAndGuide(sondikaPhoto, caseGuide, place.name)
          : place.code === '48913' ? 'Antena TDT Televes con dipolo activo en Zierbena</h2>'
          + '<div class="split local-extra"><div><p class="intro">Montamos una antena Televes con dipolo activo para reforzar la señal de TDT. El dipolo activo amplifica la señal en la propia antena, antes de que recorra el cable coaxial.</p>'
          + '<div class="actions">' + link('/servicios/instalacion/', 'Ver el servicio de instalación de antenas', 'text-link') + '</div></div>'
          + '<figure class="service-photo service-photo--satelite">' + image(zierbenaPhoto) + '<figcaption>' + esc(zierbenaPhoto[1]) + '</figcaption></figure></div>'
          : place.code === '48090' ? 'Instalación de antena TDT y parabólica en Balmaseda</h2>'
          + '<div class="split local-extra"><div><p class="intro">Montamos una antena TDT y una parabólica en un mismo mástil. El montaje requería llevar las dos señales por una única bajada. Para ello usamos un diplexor que combina la señal terrestre y la de satélite en el mismo cable coaxial.</p>'
          + '<div class="actions">' + link('/servicios/satelite/', 'Ver el servicio de instalación de parabólicas', 'text-link') + '</div></div>'
          + '<figure class="service-photo service-photo--satelite">' + image(balmasedaPhoto) + '<figcaption>' + esc(balmasedaPhoto[1]) + '</figcaption></figure></div>'
          : place.code === '48047' ? 'Antena UHF y torreta nueva en Gizaburuaga</h2>'
          + '<div class="split local-extra"><div><p class="intro">Tras la caída de la torreta anterior, instalamos una torreta nueva con una antena UHF para la TDT. Añadimos un previo de mástil para amplificar la señal y su fuente de alimentación.</p>'
          + '<div class="actions">' + link('/servicios/instalacion/', 'Ver el servicio de instalación de antenas', 'text-link') + '</div></div>'
          + '<figure class="service-photo service-photo--satelite">' + image(gizaburuagaPhoto) + '<figcaption>' + esc(gizaburuagaPhoto[1]) + '</figcaption></figure></div>'
          : place.code === '39025' ? 'Cambio de antenas TDT en Los Corrales de Buelna</h2>'
          + '<p class="intro">Sustituimos las antenas de televisión terrestre y montamos dos antenas TDT en cubierta para captar todos los canales.</p>'
          + photoGrid(corralesPhotos)
          : place.code === '24202' ? 'Instalación de antena TDT y tres parabólicas en Villablino</h2>'
          + '<p class="intro">Instalamos una antena TDT y tres parabólicas para Astra, Hot Bird y TDT por satélite en Villablino, León. El trabajo incluye una central amplificadora de televisión y SAT.</p>'
          + '<p>La fotografía muestra el montaje exterior: las antenas terrestres, las parabólicas, los mástiles y los vientos de sujeción. La central amplificadora forma parte de la instalación, aunque no aparece en esta imagen.</p>'
          + casePhotoAndGuide(villablinoPhoto, caseGuide, place.name)
          : place.code === '48057' ? 'Antena TDT nueva por problemas con los canales locales en Lekeitio</h2>'
          + '<p class="intro">En esta vivienda de Lekeitio los canales locales se veían mal. Instalamos una antena TDT nueva en la cubierta. La foto muestra el detalle de la antena y la conexión del cable.</p>'
          + casePhotoAndGuide(lekeitioLocalPhoto, caseGuide, place.name)
          : place.code === '09330' ? 'Instalación de una antena TDT en la avenida Castrillo</h2>'
          + '<p class="intro">En la avenida Castrillo, en Salas de los Infantes, montamos una antena Televes Ellipse con dipolo activo para la TDT. La foto muestra la antena instalada en un poste de alumbrado.</p>'
          + casePhotoAndGuide(salasPhoto, caseGuide, place.name)
          : place.code === '20055' ? 'Instalación de dos antenas TDT en Udala, Arrasate</h2>'
          + '<p class="intro">En esta vivienda del barrio de Udala faltaban varias cadenas de TDT. Instalamos dos antenas para completar la captación y ajustamos el amplificador multibanda para que se recibieran bien todos los canales.</p>'
          + casePhotoAndGuide(udalaPhoto, caseGuide, place.name)
          : place.code === '39020' ? 'Renovación de antena TDT en Castro Urdiales</h2>'
          + '<p class="intro">En una vivienda de la avenida Primero de Mayo, la televisión se veía mal con la antena y los amplificadores antiguos. Renovamos la instalación con una antena TDT en la cubierta, un amplificador de mástil y su fuente de alimentación.</p>'
          + '<p>El amplificador va cerca de la antena y eleva el nivel de señal antes de que recorra la bajante. La fuente suministra al amplificador la corriente que necesita a través del cable coaxial.</p>'
          + casePhotoAndGuide(castroPhoto, caseGuide, place.name)
          : place.code === '48902' ? 'Renovación de antena UHF para TDT en Erandio</h2>'
          + '<p class="intro">Renovamos la antena UHF de TDT y sustituimos el cable coaxial. La instalación también tenía una parabólica. Añadimos un diplexor para combinar las señales terrestre y de satélite en la misma bajante.</p>'
          + '<p>Montamos un amplificador de mástil y varias tomas de televisión. En la fotografía se ven la antena terrestre y la parabólica sobre la cubierta.</p>'
          + casePhotoAndGuide(erandioPhoto, caseGuide, place.name)
          : place.code === '48044' ? 'Cambio de antena UHF con filtro 5G en Getxo</h2>'
          + '<p class="intro">En esta vivienda de Getxo habían dejado de verse algunas cadenas de TDT por interferencias de la señal móvil 5G. Sustituimos la antena por una UHF con filtro 5G. El soporte estaba a gran altura en la fachada y usamos una escalera para acceder a él.</p>'
          + '<p>Ajustamos la antena con un medidor de campo y revisamos todas las tomas de televisión de la vivienda para comprobar cómo llegaba la señal a cada punto.</p>'
          + casePhotoAndGuide(getxoPhoto, caseGuide, place.name)
          : place.code === '20071' ? 'Reparación urgente de mástil y antenas caídas en Tolosa</h2>'
          + '<p class="intro">Los fuertes vientos tumbaron el conjunto de antenas y dejaron el mástil doblado. Atendimos el aviso de urgencia y sustituimos el mástil, las antenas y todo el material de la instalación dañada. La foto muestra cómo quedó el conjunto tras el viento, antes de la reparación.</p>'
          + casePhotoAndGuide(tolosaPhoto, caseGuide, place.name)
          : place.code === '20018' ? 'Cambio de antenas UHF y FM en Azpeitia</h2>'
          + '<div class="split local-extra"><div><p class="intro">Sustituimos las antenas UHF y FM de una instalación en Azpeitia. La UHF se usa para recibir la TDT y la FM para la radio. En la foto se ve el conjunto exterior montado en el mástil.</p>'
          + '<div class="actions">' + link('/servicios/instalacion/', 'Ver el servicio de instalación de antenas', 'text-link') + '</div></div>'
          + '<figure class="service-photo service-photo--satelite">' + image(azpeitiaPhoto) + '<figcaption>' + esc(azpeitiaPhoto[1]) + '</figcaption></figure></div>'
          : place.code === '01002' ? 'Reparación urgente de una antena caída en Amurrio</h2>'
          + '<div class="split local-extra"><div><p class="kicker">Urgencias 24 horas</p><p class="intro">Atendimos un aviso en Amurrio por una antena caída que había dejado la vivienda sin televisión. Reparamos la instalación de antena. La foto muestra cómo encontramos el mástil y la antena sobre las tejas.</p>'
          + '<div class="actions">' + link(wa(place.name, 'tengo una avería urgente de antena'), 'Consultar una urgencia por WhatsApp', 'btn dark') + '</div></div>'
          + '<figure class="service-photo service-photo--satelite">' + image(amurrioPhoto) + '<figcaption>' + esc(amurrioPhoto[1]) + '</figcaption></figure></div>'
          : place.code === '48020' ? 'Equipos de antena comunitaria en Bilbao</h2><p class="intro">Estas fotos de Bilbao muestran dos cabeceras de televisión. La cabecera recibe la señal de la antena y la prepara para distribuirla a las viviendas. Al revisar una avería, el medidor de campo permite comparar la señal antes y después de la amplificación.</p>'
          + photoGrid(bilbaoPhotos, 'photo-grid photo-grid--equipos')
          + '<div class="split local-extra" id="caso-pixelacion-bilbao"><div><p class="kicker">Caso real en Bilbao centro</p><h3>Canales que dejaban de verse a ciertas horas</h3>'
          + '<p class="intro">En una instalación de Bilbao centro, algunos canales desaparecían a determinadas horas. La instalación había perdido blindaje. Sustituimos el previo de antena, su fuente de alimentación y la antena TDT. Con esos cambios se resolvieron los cortes.</p></div>'
          + '<figure class="service-photo"><a href="/assets/trabajos/bilbao-centro-antena-tdt.webp">' + image(bilbaoCasePhoto)
          + '</a><figcaption>' + esc(bilbaoCasePhoto[1]) + '</figcaption></figure></div>'
          + '<div class="local-extra" id="instalaciones-comunitarias"><h3>Instalaciones de antena comunitaria en Bilbao</h3>'
          + '<p class="intro">Hemos realizado trabajos en las instalaciones comunitarias de estos dos portales de Bilbao.</p>'
          + '<ul class="work-towns"><li>Calle Arbolantxa, 5</li><li>Calle Cortes, 6</li></ul>'
          + '<p class="intro">Cuando varios vecinos pierden los mismos canales, podemos comparar la señal en la cabecera común y en distintas tomas. Así se distingue un problema del equipo compartido de una pérdida en un ramal del edificio.</p>'
          + '<div class="actions">' + link('#aviso-comunidad', 'Qué datos enviar para dar un aviso', 'text-link') + '</div></div>'
          : place.code === '48046' ? 'Trabajo real de antena TDT en Gernika-Lumo</h2>'
            + '<div class="split local-extra"><div><h3>Antena y montaje sobre cubierta</h3><p>La fotografía principal de esta página corresponde al trabajo real en Gernika-Lumo: antena de televisión terrestre instalada sobre un mástil en cubierta, con su cableado y elementos de sujeción.</p><p>Al revisar un montaje de este tipo se comprueban tanto la recepción de señal como el estado del mástil, el cable y las conexiones.</p></div><figure class="service-photo service-photo--satelite"><a href="/assets/trabajos/gernika-lumo-dos-antenas.webp">'+image(gernikaSecondPhoto)+'</a><figcaption>'+esc(gernikaSecondPhoto[1])+'</figcaption></figure></div>'
          : place.code === '48017' ? 'Trabajo real de antena TDT en Bermeo</h2>'
            + '<div class="split local-extra"><div><p class="kicker">Desplazamiento urgente desde Bilbao</p><h3>Cambio de cable, vientos de sujeción y amplificador</h3><p class="intro">En esta intervención real en Aldatseta Kalea, Bermeo, se trabajó sobre la instalación de antena de televisión terrestre, con cambio del cable, los vientos de sujeción del mástil y el amplificador.</p><p>La fotografía muestra la antena TDT sobre el mástil y los vientos de sujeción. El trabajo incluyó tanto elementos de la recepción y distribución de señal como de la sujeción de la instalación.</p></div><figure class="service-photo service-photo--satelite"><a href="/assets/trabajos/bermeo-antena-cable-vientos.webp">'+image(bermeoPhoto)+'</a><figcaption>'+esc(bermeoPhoto[1])+'</figcaption></figure></div>'
          : place.code === '20029' ? 'Trabajos de antena en varias viviendas de Deba</h2>'
            + '<p class="intro">Una de las intervenciones se realizó en la Calle de Galtzada, 5, en Deba. Las fotos muestran antenas terrestres y parabólica, una central Rover Polar con sus repartidores y una medición de TDT con Promax. Medir el nivel y la calidad de la señal ayuda a decidir si conviene intervenir en la antena o revisar el equipo y el cable que llevan la televisión a las tomas.</p>'
            + photoGrid(debaPhotos)
          : relatedProvincialWork(code, area))
        + '<div class="actions' + (caseGuide ? ' case-links' : '') + '">'
        + (caseGuide ? link('/servicios/' + caseGuide.service + '/', servicios[caseGuide.service][0], 'text-link') : '')
        + link('/trabajos/', 'Ver la galería', caseGuide ? 'text-link' : 'btn dark') + '</div></div></section>' : '')
      + (place.code === '20036' ? hondarribiaAdvice : '')
      + (place.code !== '48027' && !isSanturtzi ? diagnosisBlock : '')
      + focusedLocalAdvice(place, focus)
      + municipalAdvice(place)
      + (extra && !focus && !ayudaBurgos[place.code] && !ayudaMunicipal[place.code] ? '<section class="wrap section local-extra"><h2>' + esc(extra[0]) + '</h2><p class="intro">' + esc(extra[1]) + '</p>'
        + (extra[2] ? '<p>' + link(...extra[2], 'text-link') + '</p>' : '') + '</section>' : '')
      + '<section class="wrap section local-extra" id="resintonizar-tdt"><h2>Resintonización de TDT en ' + esc(place.name) + '</h2>'
      + '<p class="intro">Si un canal no aparece en la lista, consulta cómo buscarlo en el televisor o receptor. Si la imagen se corta o faltan las mismas cadenas en varias tomas, indícalo al pedir la revisión.</p>'
      + '<ul class="places"><li>' + link('/ayuda-antenas/#resintonizar', 'Pasos para resintonizar la TDT') + '</li><li>'
      + link('/ayuda-antenas/#la-septima', 'Buscar La Séptima') + '</li><li>'
      + link('/ayuda-antenas/#tdt-uhd', 'Comprobar compatibilidad UHD') + '</li></ul>'
      + '<div class="actions">' + link(wa(place.name, 'necesito resintonizar los canales TDT'), 'Consultar una resintonización', 'btn dark') + '</div></section>'
      + '<section class="section surface" id="pueblos-cercanos"><div class="wrap"><p class="kicker">Zona de servicio</p><h2>'
      + (near ? 'Municipios cercanos a ' : 'Servicio en ') + esc(place.name) + '</h2>'
      + (near ? '<p class="intro">Si estás en alguno de estos municipios, puedes enviar el aviso indicando dónde está la vivienda.</p><ul class="places nearby">' + near + '</ul>' : '')
      + (place.code === '48047' ? '<ul class="places">' + ['48049', '48057', '48063', '48073'].map((code) => {
        const town = towns.get(code);
        return '<li id="pueblo-' + code + '">' + link(town.url, 'Antenista en ' + town.name) + '</li>';
      }).join('') + '</ul>' : '')
      + (place.code === '48020' ? '<p id="pueblo-48904">' + link(sondikaCaseUrl, 'Ver el cambio de antena en Sondika', 'text-link') + '</p>' : '')
      + '<h3>Otras páginas de la zona</h3><ul class="places">' + nearbyCenters.map((item) =>
        '<li>' + link(item.url, 'Antenista en ' + item.name) + '</li>').join('') + '</ul>'
      + link(area.url, 'Ver todos los municipios de ' + area.name, 'text-link') + '</div></section>'
      + '<section class="section wrap"><h2>Otros servicios de antenista</h2><ul class="places">' + otherServices + '</ul></section>'
      + callout(place.name),
      { trail: [homeTrail, [area.name, area.url], [place.name, place.url]], area: place.name, type: heading, contactPlace: place.name,
        sharePhoto: ({ '48044': getxoPhoto, '48057': lekeitioLocalPhoto, '20029': photosByName.get('deba-medicion-promax') })[place.code] });
  }
}

const officialTdt = 'https://television.digital.gob.es/atencion-a-la-ciudadania/notas-prensa/tdt/nueva-tdt-uhd--que-cambia-el-5-de-noviembre-de-2026';
const tdtGuide = '<section class="section wrap tdt-guide"><div class="split tdt-tuning"><div class="prose guide"><h2 id="resintonizar">Cómo resintonizar la TDT</h2>'
  + '<p>El 5 de noviembre de 2026 se redistribuyeron varios canales estatales. Si has perdido Clan, DKiss, A3Series, BeMad o Boing, o quieres buscar La Séptima HD, haz una búsqueda nueva. En esta primera fase se mantienen las emisiones habituales en HD y se incorporan emisiones UHD en DVB-T2.</p>'
  + '<ol><li>Abre el menú del equipo al que está conectado el cable de antena. Si usas un receptor externo para ver la TDT, busca en ese receptor.</li>'
  + '<li>En Ajustes, abre Canales, Emisión o Sintonización. Elige Antena, Terrestre o TDT y selecciona la búsqueda automática de canales digitales.</li>'
  + '<li>Deja que termine, guarda la lista y revisa también los últimos puestos. Si faltan tus favoritos, vuelve a ordenarlos.</li></ol>'
  + '<p>' + link(officialTdt, 'Consulta los cambios y las fechas en el portal oficial de Televisión Digital', 'text-link') + '.</p>'
  + '</div>' + tdtTuningFigure + '</div>'
  + '<div class="prose guide local-extra" id="la-septima"><h2>Cómo encontrar La Séptima en la TDT</h2>'
  + '<p>La Séptima emite en abierto y en HD desde el 5 de noviembre de 2026. Puedes verla con un equipo que reciba TDT en HD. El número 7 es una posición que puedes asignarle desde el menú de canales.</p>'
  + '<ol><li>Busca La Séptima en toda la lista, incluidos los últimos puestos.</li>'
  + '<li>Si no aparece, abre la sintonización del televisor o receptor conectado a la antena. Elige Antena, Terrestre o TDT, ejecuta la búsqueda automática y guarda la lista.</li>'
  + '<li>Si sigue faltando, comprueba otra toma o televisor. Si hay antena colectiva, pregunta si otro vecino del mismo portal recibe el canal. Indica también si faltan otras cadenas o si la imagen se pixela.</li></ol>'
  + '<p>' + link('https://sintoniza.laseptima.com/', 'Guía oficial de sintonización de La Séptima', 'text-link') + '</p></div>'
  + '<div class="split local-extra tdt-guide-details"><div class="prose guide"><h2 id="tdt-uhd">Qué necesitas para ver la TDT en UHD</h2>'
  + '<p>Busca DVB-T2 y HEVC/H.265 en la ficha de tu televisor o receptor. Para ver la imagen en 4K necesitas también una pantalla UHD. Si los canales HD funcionan pero faltan los UHD, comprueba primero el modelo exacto. Si el equipo es compatible, pregunta si otro vecino con un equipo compatible recibe esas emisiones.</p>'
  + '</div><div class="prose guide"><h2 id="servicio-resintonizacion">Servicio de resintonización de canales y comprobación UHD</h2>'
  + '<p>Podemos sintonizar y ordenar los canales de tu televisor o receptor TDT y comprobar si admite las emisiones UHD. Si siguen faltando canales, medimos la señal en la toma. Cuando el fallo afecta a varias viviendas, podemos revisar la cabecera comunitaria con acceso autorizado por la comunidad.</p>'
  + '<p>Al pedir visita, indica tu municipio, el modelo del televisor o receptor y los canales que faltan. Dinos también si ya has hecho la búsqueda y si el problema afecta a algún vecino.</p>'
  + '<div class="actions">' + link(wa('', 'necesito resintonizar los canales TDT'), 'Pedir ayuda por WhatsApp', 'btn dark') + '</div></div></div></section>';

add('/ayuda-antenas/', 'Resintonizar la TDT: La Séptima y canales UHD | Antenista Fuentes',
  'Cómo buscar los canales tras los cambios de noviembre de 2026, comprobar la compatibilidad UHD y pedir ayuda con la resintonización o la señal de antena.',
  smallHero('Ayuda con la televisión', 'Resintonización de la TDT y canales UHD', 'Busca los canales que han cambiado, comprueba qué admite tu televisor y averigua cuándo conviene revisar la antena.', '', false)
  + tdtGuide
  + '<div class="wrap guide tdt-diagnostics">' + Object.entries(diagnosticos).map(([key, [title, copy]]) =>
    '<section id="' + key + '"><h2>' + esc(title) + '</h2><p>' + esc(copy) + '</p>'
    + (key === 'pixelacion' ? '<ul>'
      + '<li><strong>Cableado y conectores.</strong> Un coaxial deteriorado, un conector flojo o un repartidor con pérdidas pueden reducir la señal en una o varias tomas.</li>'
      + '<li><strong>Emisiones móviles en 700 MHz.</strong> En algunas instalaciones, una señal 5G intensa puede saturar el amplificador. Una medición permite comprobar si un filtro es adecuado. Consulta la ' + link('https://television.digital.gob.es/2DD-5G/5g-banda-700', 'información oficial sobre TDT y 5G') + '.</li>'
      + '<li><strong>Rebotes o ecos.</strong> Una señal reflejada en edificios o en el terreno puede llegar con retraso y afectar a la calidad de recepción.</li>'
      + '<li><strong>Emisiones en el mismo canal.</strong> Con ciertas condiciones de propagación puede llegar una emisión de otro repetidor en la misma frecuencia y dificultar la recepción de algunos canales.</li>'
      + '</ul><p>' + link(bilbaoCaseUrl, 'Ver el caso real de canales intermitentes en Bilbao centro') + '</p>' : '')
    + '</section>').join('')
  + '</div>' + callout(),
  { trail: [homeTrail, ['Ayuda con la TDT', '/ayuda-antenas/']] });

add('/trabajos/', 'Trabajos reales de instalación | Antenista Fuentes',
  'Galería de trabajos reales de Antenista Fuentes. Antenas TDT, porteros, videoporteros y cámaras de videovigilancia, con fotos y descripción.',
  smallHero('Galería de obra', 'Trabajos reales de instalación y reparación', 'Fotografías y descripción de intervenciones en antenas, porteros, videoporteros y cámaras de videovigilancia, organizadas por provincia.', '', false)
  + '<section class="section wrap"><h2>Trabajos y avisos por provincia</h2>'
  + '<div class="cards case-previews gallery-provinces">' + [...areaMap].map(([code,area]) => {
    const cases = documentedCases.filter(item => item[0] === code);
    const preview = cases.find(([, , , photo]) => photo)?.[3];
    return cases.length ? '<article class="card">' + (preview ? image(preview) : '') + '<h3>' + esc(area.name) + '</h3><ul>'
      + cases.map(([,place,title,,url]) => '<li>' + link(url,place.split(' · ')[0] + ' — ' + title,'text-link') + '</li>').join('')
      + '</ul></article>' : '';
  }).join('')
  + '<article class="card" id="ribadesella-antena-caida">' + image(ribadesellaPhoto) + '<h3>' + link(asturiasUrl, 'Asturias') + '</h3><ul><li>'
  + link(ribadesellaCaseUrl, 'Ribadesella — Aviso urgente por una antena TDT caída', 'text-link') + '</li></ul></article>'
  + '</div></section>'
  + '<section class="section wrap local-extra"><h2>Municipios donde hemos trabajado</h2>' + workTowns()
  + '<div class="prose"><h3>Qué hacemos en una visita de antena</h3>' + diagnosticoEnVisita + '</div></section>'
  + '<section class="section wrap local-extra"><h2>Ejemplos de antenas y equipos</h2>'
  + photoGrid(photos.filter(([name]) => !/^(gernika-lumo|bermeo|durango|bilbao|deba)-/.test(name)))
  + '</section>' + porteroVisit('20036','Hondarribia') + porteroVisit('20040','Hernani') + porteroVisit('01036','Llodio / Laudio') + callout(),
  { trail: [homeTrail, ['Trabajos reales', '/trabajos/']] });

add(asturiasUrl, 'Antenista en Asturias | Instalación y reparación de antenas',
  'Consulta el servicio de antenas TDT en Ribadesella y el aviso urgente por la caída de una antena tras una tormenta.',
  smallHero('Cobertura provincial', 'Antenas en Asturias', 'Instalación y reparación de antenas TDT en Ribadesella. Consulta la disponibilidad para tu dirección.', 'Asturias')
  + '<section class="section wrap" id="municipios"><h2>Servicio de antenista por municipio</h2><ul class="places"><li>'
  + link(ribadesella.url, 'Antenista en Ribadesella', 'text-link') + '</li></ul></section>'
  + '<section class="surface" id="ribadesella-antena-caida"><div class="wrap section split"><div><p class="kicker">Aviso urgente en Ribadesella</p><h2>' + esc(ribadesellaTitle) + '</h2>'
  + '<p class="intro">La reparación y la sustitución de la instalación están previstas.</p>'
  + '<div class="actions">' + link(ribadesellaCaseUrl, 'Ver el aviso de Ribadesella', 'text-link') + '</div></div>'
  + '<figure class="service-photo service-photo--satelite">' + image(ribadesellaPhoto) + '<figcaption>Antena caída antes de la intervención en Ribadesella.</figcaption></figure></div></section>'
  + '<section class="section wrap local-extra" id="orientar-visita"><h2>Preparar un aviso de antena en Ribadesella</h2><p class="intro">Indica la dirección, cuándo se perdió la señal y si afecta a todas las tomas. Si el mástil ha caído, una foto tomada desde el suelo ayuda a describir el estado del montaje. Confirma quién podrá facilitar el acceso a la vivienda.</p><div class="actions">'
  + link(ribadesella.url, 'Consultar la ficha de Ribadesella', 'text-link') + link(wa('Ribadesella', 'necesito revisar una antena dañada tras una tormenta'), 'Consultar disponibilidad', 'btn whatsapp') + '</div></section>'
  + callout('Ribadesella'),
  { trail: [homeTrail, ['Asturias', asturiasUrl]], contactPlace: 'Ribadesella' });

add(ribadesella.url, 'Antenista en Ribadesella | Reparación e instalación de TDT',
  'Instalación y reparación de antenas TDT en Ribadesella. Aviso urgente por una antena caída tras una tormenta, con foto y sustitución prevista.',
  smallHero('Asturias · Servicio de antenista', 'Antenista en Ribadesella', 'Instalación y reparación de antenas TDT. Consúltanos si has perdido la señal o si el viento ha dañado la instalación exterior.', ribadesella.name)
  + '<section class="section wrap split" id="ribadesella-antena-caida"><div><p class="kicker">Aviso urgente</p><h2>' + esc(ribadesellaTitle) + '</h2>'
  + '<p class="intro">' + esc(ribadesellaSummary) + '</p>'
  + '<div class="actions">' + link('/servicios/reparacion/', 'Ver el servicio de reparación de antenas', 'text-link') + '</div></div>'
  + '<figure class="service-photo service-photo--satelite"><a href="/assets/trabajos/' + ribadesellaPhoto[0] + '.webp">' + image(ribadesellaPhoto) + '</a><figcaption>Estado de la antena antes de la intervención.</figcaption></figure></section>'
  + '<section class="section wrap local-extra"><h2>Qué indicar al pedir la reparación</h2><p class="intro">Dinos si el fallo apareció con la tormenta, si afecta a todas las tomas y si hay más elementos dañados. Una fotografía desde el suelo y la información de acceso permiten preparar la visita. La sustitución se valora según el estado de la antena, el soporte, el cableado y los equipos de alimentación.</p></section>'
  + '<section class="section wrap local-extra"><h2>Resintonización de la TDT en Ribadesella</h2>' + septimaHelp + '</section>'
  + callout(ribadesella.name),
  { trail: [homeTrail, ['Asturias', asturiasUrl], ['Ribadesella', ribadesella.url]], area: ribadesella.name, type: 'Instalación y reparación de antenas TDT', contactPlace: ribadesella.name });

const serviceTrail = ['Servicios', '/servicios/'];
add('/servicios/', 'Antenas TDT, 4G y 5G, porteros y videoporteros | Antenista Fuentes',
  'Instalación de antenas TDT, parabólicas y antenas para routers 4G y 5G. Resintonización de canales y reparación de porteros.',
  smallHero('Viviendas y comunidades', 'Servicios de antenas, porteros y videoporteros', 'Instalamos y reparamos antenas de televisión, montamos antenas para conexión móvil 4G y 5G y reparamos porteros automáticos.')
  + '<section class="section wrap"><h2>Servicios de instalación y reparación</h2>' + serviceCards() + '</section>' + callout(),
  { trail: [homeTrail, serviceTrail] });

const repeaterInfo = 'https://digital.gob.es/telecomunicaciones-infraestructuras-digitales/areas-interes/equipos-telecomunicacion/repetidores-senal-telefonia-movil';
add(mobileAntennaPath, 'Instalación de antenas 4G y 5G para cobertura móvil | Antenista Fuentes',
  'Medición de señal móvil e instalación de antenas exteriores para routers 4G y 5G. Valoración de cobertura para llamadas GSM y datos en interiores.',
  smallHero('Cobertura móvil', 'Instalación de antenas 4G y 5G', 'Medimos la señal móvil del operador y valoramos cómo mejorar la conexión en viviendas, locales y comunidades.', '', false)
  + '<section class="section wrap split"><div class="prose guide"><h2>Antena exterior para internet 4G o 5G</h2>'
  + '<p>Comparamos la señal exterior con la del interior. Si el router admite antena externa y hay señal aprovechable, instalamos y orientamos la antena y comprobamos la conexión desde el router.</p></div>'
  + '<div class="prose guide"><h2>Cobertura para llamadas GSM y móvil</h2>'
  + '<p>Si el móvil pierde llamadas dentro, dinos el operador y en qué habitaciones sucede. Comprobamos la señal y valoramos opciones como las llamadas por Wi-Fi, si el teléfono y el operador las admiten. Los repetidores activos requieren la intervención o autorización del operador.</p>'
  + '<p>' + link(repeaterInfo, 'Información oficial sobre repetidores de telefonía móvil', 'text-link') + '</p></div></section>'
  + '<section class="wrap section local-extra"><div class="prose"><h2>Pide una valoración de cobertura</h2><p>Indica el municipio, el operador, si fallan las llamadas o los datos y si tienes un router 4G o 5G. Si conoces el modelo del router, inclúyelo.</p>'
  + '<div class="actions">' + link(wa('', 'necesito revisar la cobertura móvil 4G o 5G'), 'Consultar cobertura por WhatsApp', 'btn dark') + '</div></div></section>',
  { trail: [homeTrail, serviceTrail, [mobileAntennaName, mobileAntennaPath]], type: mobileAntennaName });

const porteroPath = '/servicios/porteros-videoporteros/';
const porteroWhatsApp = 'https://wa.me/34641490536?text='+encodeURIComponent('Hola, necesito consultar una reparación de portero automático o un cambio a videoportero.');
const communityDoorNotice = wa('', 'quiero consultar el portero o videoportero de una comunidad de vecinos')
  + encodeURIComponent('\n\nMunicipio y portal: \nQué falla o qué queremos renovar: \nViviendas afectadas: \nNúmero de accesos y escaleras: \nMarca y modelo, si se conocen: \nDisponibilidad para la visita: ');
add(communityDoorPath, 'Porteros y videoporteros para comunidades de vecinos | Antenista Fuentes',
  'Reparación y renovación de porteros y videoporteros comunitarios. Cómo preparar el aviso o presupuesto, con casos reales en Sestao, Laudio y Torrelavega.',
  smallHero('Comunidades de vecinos', 'Porteros y videoporteros para comunidades', 'Reparación del equipo existente y valoración de la renovación del portal. Información para vecinos, presidentes y administradores de fincas.', '', false)
  + '<section class="section wrap split"><div class="prose"><p class="kicker">Reparación realizada · Sestao</p><h2>Un videoportero Comelit reparado en una comunidad</h2><p>Este trabajo corresponde a la reparación del videoportero de una comunidad de vecinos de Sestao. La placa fotografiada tiene cámara, pantalla, teclado y lector de llaves.</p><div class="actions">' + link(sestaoCaseUrl, 'Ver la ficha y la foto del trabajo', 'btn dark') + '</div></div>'
  + '<figure class="service-photo service-photo--satelite"><a href="/assets/trabajos/' + sestaoPhoto[0] + '.jpeg">' + image(sestaoPhoto) + '</a><figcaption>Placa Comelit de la comunidad de Sestao.</figcaption></figure></section>'
  + '<section class="section surface"><div class="wrap"><h2>Preparar el aviso de la comunidad</h2><ol class="door-steps"><li><strong>Concretar qué falla</strong><span>Indica si no llama, no se oye, no aparece la imagen o no abre la puerta. Anota si sucede siempre o a ratos.</span></li><li><strong>Identificar a quién afecta</strong><span>Comprueba si ocurre en una vivienda, una escalera o varios pisos. En edificios con distintas entradas, indica desde cuál se reproduce el fallo.</span></li><li><strong>Organizar el acceso</strong><span>Facilita la disponibilidad de quien pueda abrir el portal y coordinar una prueba en las viviendas afectadas. Envía fotos de la placa y de un equipo interior.</span></li></ol><div class="actions">' + link(communityDoorNotice, 'Preparar el aviso de la comunidad', 'btn whatsapp') + link(tel, 'Llamar', 'btn dark') + '</div></div></section>'
  + '<section class="section wrap split"><div class="prose"><h2>Si la comunidad quiere conservar el equipo</h2><p>La visita permite localizar la avería y valorar la reparación según el estado del sistema y la disponibilidad de recambios compatibles. El aviso debe distinguir el problema observado de la solución que todavía hay que comprobar.</p><p>Dos ejemplos documentados son la ' + link(llodioCaseUrl, 'reparación del grupo fónico Fermax PVT9696 en Llodio / Laudio') + ' y la ' + link(torrelavegaCaseUrl, 'reparación del grupo fónico Golmar Stadio en Torrelavega') + '.</p></div>'
  + '<div class="prose"><h2>Si se plantea renovar el portal</h2><p>Para preparar una propuesta hacen falta el número de viviendas, las entradas y escaleras, los monitores o telefonillos que se quieren cambiar y las medidas de la placa. El cableado que se pueda aprovechar se valora en la instalación.</p><p>El presupuesto debe concretar qué equipos se incluyen, los trabajos en el portal, los remates y el alcance dentro de las viviendas. También conviene acordar cómo se coordinarán los accesos a los pisos.</p><p>' + link('/gipuzkoa/hondarribia/#visita-portero-20036', 'Ver una visita con medición de la placa en Hondarribia') + '.</p></div></section>'
  + '<section class="section surface"><div class="wrap prose"><h2>Qué datos ayudan a valorar el coste</h2><p>La marca y el modelo, el número de accesos y viviendas, el estado del cableado y el alcance de la reparación o renovación condicionan la valoración. Una foto por sí sola no permite fijar el precio de todo el trabajo.</p><h3>¿El problema es la antena colectiva?</h3><p>Si varios vecinos han perdido canales de televisión, consulta el ' + link('/servicios/comunidades/', 'servicio de antenas para comunidades') + '.</p><div class="actions">' + link(communityDoorNotice, 'Consultar mi comunidad', 'btn whatsapp') + '</div></div></section>',
  { trail: [homeTrail, serviceTrail, ['Comunidades de vecinos', communityDoorPath]], type: 'Reparación y renovación de porteros y videoporteros para comunidades de vecinos' });
add(porteroPath, 'Reparación de porteros y cambio a videoportero | Antenista Fuentes',
 'Reparación de porteros e instalación de videoporteros. Casos reales: Comelit en una comunidad de Sestao, audio comunitario y montaje IP Dahua en La Bañeza.',
 '<section class="hero door-hero"><div class="wrap door-layout"><div><p class="kicker">Viviendas y comunidades</p><h1>Tu portero, reparado.<br><em>O listo para renovarlo.</em></h1><p>Reparación de audio y valoración del cambio a videoportero, partiendo del equipo que ya tiene tu comunidad.</p><div class="actions">'+link(tel,'Llamar: '+phone,'btn')+link(porteroWhatsApp,'Consultar por WhatsApp','btn whatsapp')+'</div><a class="door-jump" href="#trabajos-porteros">Ver trabajos reales de David C. G. ↓</a></div><figure class="door-photo">'+image(porteroVisits['20036'][0],true)+'<figcaption>Hondarribia · Placa existente durante la visita técnica</figcaption></figure></div></section>'
 +'<section class="section wrap door-section"><div class="door-heading"><p class="kicker">01 · Reparar</p><h2>¿No suena, no se oye<br>o no abre?</h2><p>Primero localizamos el fallo. No todas las averías requieren cambiar el portero completo.</p></div><div class="cards door-cards"><article class="card"><h3>Revisar el sistema actual</h3><p>Indica si afecta a una vivienda o a toda la comunidad. Según el síntoma, revisamos telefonillo, pulsadores, grupo fónico, alimentación, cableado o abrepuertas.</p></article><article class="card"><h3>Cambiar el grupo fónico</h3><p>Si hay recambio compatible, se puede valorar la sustitución del módulo de audio. Identificamos la marca y el modelo antes de elegir la referencia. David C. G. ha realizado estos trabajos en Hondarribia y Hernani.</p></article></div></section>'
 +'<section class="surface"><div class="section wrap door-layout door-renew"><figure class="door-photo">'+image(porteroVisits['20040'][0])+'<figcaption>Hernani · Medición de una placa Tegui para valorar la renovación</figcaption></figure><div><p class="kicker">02 · Renovar</p><h2>Del portero de audio<br>al videoportero</h2><p>Medimos la placa y el marco, contamos viviendas y escaleras e identificamos el sistema existente. Así podemos estudiar qué placa y monitores necesita la comunidad.</p><h3>El cableado también cuenta</h3><p>Un sistema de dos hilos puede ser una opción. Aprovechar los cables depende de su estado y de la compatibilidad con el equipo elegido; se comprueba antes de presupuestar.</p><h3>Una placa que encaje en tu portal</h3><p>La anchura y la altura del conjunto permiten valorar si hace falta adaptar el hueco o el marco. El presupuesto debe indicar equipos, remates y cableado que se conserva o sustituye.</p></div></div></section>'
 +'<section class="section wrap prose"><h2>Porteros y videoporteros en comunidades de vecinos</h2><p>La reparación de un Comelit en Sestao es uno de los trabajos comunitarios documentados. Si el aviso corresponde a varios pisos o la comunidad está valorando renovar el portal, consulta qué datos preparar para organizar la visita.</p><div class="actions">'+link(sestaoCaseUrl,'Ver la reparación de Comelit en Sestao','text-link')+link(communityDoorPath,'Servicio para comunidades de vecinos','btn dark')+'</div></section>'
 +'<section class="section wrap split" id="instalacion-videoportero-ip"><div class="prose"><p class="kicker">Instalación realizada · León</p><h2>Videoportero IP Dahua en La Bañeza</h2><p>Montaje de videoportero IP con monitor interior Wi-Fi, cable UTP y switch PoE. La fotografía muestra la placa exterior de esta instalación.</p><div class="actions">'+link(banezaCaseUrl,'Ver el trabajo completo de La Bañeza','btn dark')+'</div></div><figure class="service-photo service-photo--satelite">'+image(banezaPhoto)+'<figcaption>Placa exterior Dahua instalada en La Bañeza.</figcaption></figure></section>'
 +'<section class="section wrap split" id="renovacion-prevista-najera"><div class="prose"><p class="kicker">Nájera · La Rioja · Renovación prevista</p><h2>Del videoportero convencional a Tegui Serie 8</h2><p>Está previsto renovar el equipo antiguo con Tegui Serie 8 y monitor Classe 100. La fotografía documenta el estado anterior al cambio.</p><div class="actions">'+link(najeraCaseUrl,'Ver el caso de Nájera','btn dark')+'</div></div><figure class="service-photo service-photo--satelite">'+image(najeraPhoto)+'<figcaption>Videoportero antiguo de Nájera antes de su sustitución.</figcaption></figure></section>'
 +'<section class="section wrap door-section" id="trabajos-porteros"><div class="door-heading"><p class="kicker">Fotografías propias · Trabajo real</p><h2>Reparaciones y mediciones<br>de David C. G.</h2><p>Cambio de grupos fónicos con recambio vigente y toma de medidas para un posible cambio a videoportero. La renovación con cámara es una actuación que se está valorando.</p></div>'+photoGrid([porteroVisits['20036'][1],porteroVisits['20036'][2],porteroVisits['20036'][3],porteroVisits['20040'][1]],'photo-grid photo-grid--mediciones')+'<div class="actions">'+link('/gipuzkoa/hondarribia/#visita-portero-20036','Ver la intervención en Hondarribia','text-link')+link('/gipuzkoa/hernani/#visita-portero-20040','Ver la intervención en Hernani','text-link')+link(llodioCaseUrl,'Reparación urgente Fermax en Llodio / Laudio','text-link')+link(torrelavegaCaseUrl,'Reparación Golmar Stadio en Torrelavega','text-link')+'</div></section>'
 +'<section class="surface"><div class="section wrap door-section"><div class="door-heading"><p class="kicker">Preparar la visita</p><h2>Cuéntanos qué necesita tu entrada</h2></div><ol class="door-steps"><li><strong>Municipio y edificio</strong><span>Indica dónde está la instalación y si es una casa o comunidad.</span></li><li><strong>Fotos del equipo</strong><span>Envía la placa exterior y el telefonillo o monitor interior.</span></li><li><strong>Fallo o renovación</strong><span>Explica qué ocurre y cuántas viviendas están afectadas.</span></li></ol><div class="door-contact"><div><h3>¿Necesitas atención urgente?</h3><p>Consulta la disponibilidad de desplazamiento para tu localidad.</p></div><div class="actions">'+link(tel,'Llamar','btn dark')+link(porteroWhatsApp,'WhatsApp','btn whatsapp')+'</div></div></div></section>',
 {trail:[homeTrail,serviceTrail,['Porteros y videoporteros',porteroPath]],type:'Reparación de porteros automáticos y renovación a videoportero'});

for (const [key, [name, intro, steps]] of Object.entries(servicios)) {
  const path = '/servicios/' + key + '/';
  const detail = guiasServicio[key];
  add(path, name + ' | ' + brand, intro, smallHero('Servicio de antenista', name, intro)
    + '<section class="section wrap split"><div><p class="kicker">Diagnóstico y valoración</p><h2>'+esc(detail.heading)+'</h2><p class="intro">'+esc(steps)+'</p></div><figure class="service-photo service-photo--satelite">'+image(photosByName.get(detail.photo))+'<figcaption>'+esc(photosByName.get(detail.photo)[1])+'</figcaption></figure></section>'
    + '<section class="section surface"><div class="wrap"><h2>Cómo planteamos el trabajo</h2><div class="cards diagnostic-cards">'+detail.blocks.map(([title,copy])=>'<article class="card"><h3>'+esc(title)+'</h3><p>'+esc(copy)+'</p></article>').join('')+'</div></div></section>'
    + '<section class="section wrap"><h2>Trabajos documentados relacionados</h2><ul class="places">'+detail.cases.map(([url,label])=>'<li>'+link(url,label)+'</li>').join('')+'</ul><p class="intro">Consulta las fotos y la descripción de cada intervención para conocer el alcance del trabajo mostrado.</p></section>'
    + '<section class="section wrap service-questions"><h2>Antes de pedir presupuesto</h2>'+detail.questions.map(([q,a])=>'<details><summary>'+esc(q)+'</summary><p>'+esc(a)+'</p></details>').join('')+'</section>'
    + '<section class="section surface"><div class="wrap"><h2>Consulta la cobertura de este servicio</h2>'
    + directory() + '</div></section>' + callout(),
    { trail: [homeTrail, serviceTrail, [name, path]], type: name });
}

add('/aviso-legal/', 'Aviso legal | Antenista Fuentes', 'Información y contacto de Antenista Fuentes.',
  '<article class="section wrap prose"><h1>Aviso legal</h1><h2>Titular del sitio</h2><p>' + owner + ', titular de Antenista Fuentes.</p>'
  + '<p>Domicilio a efectos de este aviso legal: ' + esc(legalAddress) + '.</p><p>Teléfono de contacto: '
  + link(tel, phone) + '.</p><h2>Información del servicio</h2><p>La web informa sobre instalación y reparación de antenas, porteros automáticos y videoporteros. La disponibilidad, el alcance de cada visita y el presupuesto se confirman al contactar.</p></article>',
  { trail: [homeTrail, ['Aviso legal', '/aviso-legal/']], indexed: false });

add('/privacidad/', 'Privacidad | Antenista Fuentes', 'Información sobre el uso de datos al contactar con Antenista Fuentes.',
  '<article class="section wrap prose"><h1>Privacidad</h1><h2>Responsable del tratamiento</h2><p>' + owner + '. Puedes consultar sus datos de contacto en el <a href="/aviso-legal/">aviso legal</a>.</p>'
  + '<h2>Datos de contacto</h2><p>Si nos llamas o escribes, usamos los datos que facilites para responder a tu consulta, preparar un presupuesto o gestionar el servicio solicitado. Se conservan durante el tiempo necesario para atender la solicitud y, si procede, para cumplir las obligaciones aplicables.</p>'
  + '<h2>WhatsApp y cookies</h2><p>Los enlaces de WhatsApp abren un servicio externo sujeto a su propia política de privacidad. La web no incorpora formularios, publicidad, cookies propias ni scripts de analítica.</p>'
  + '<h2>Derechos</h2><p>Puedes solicitar acceso, rectificación, supresión, oposición, limitación o portabilidad mediante los datos de contacto del responsable. También puedes acudir a la Agencia Española de Protección de Datos.</p></article>',
  { trail: [homeTrail, ['Privacidad', '/privacidad/']], indexed: false });

add('/404.html', 'Página no encontrada | Antenista Fuentes', 'Accede a la portada de Antenista Fuentes para encontrar servicios y municipios.',
  '<section class="section wrap"><h1>Página no encontrada</h1><p class="intro">Consulta el buscador de municipios o los servicios de antenista desde la portada.</p><div class="actions">'
  + link('/', 'Volver a la portada', 'btn dark') + '</div></section>', { indexed: false });

// La construcción anterior conserva los contenidos y el inventario histórico para
// comprobar la migración. No se publica ninguna de sus fichas en el modo compacto.
const redirects = new Map();
ribadesella.code = '33056';
const asturianPlaces = Object.entries(read('data/asturias.json')).map(([code, name]) =>
  code === ribadesella.code ? ribadesella : { code, name });
if (asturianPlaces.length !== 78 || !asturianPlaces.includes(ribadesella)) throw new Error('Inventario incompleto de Asturias');
const compactAreas = [...areaMap.values(), { ...asturias, key: 'asturias', places: asturianPlaces }];
if (compact) {
  const historical = new Map(pages);
  const oldServices = new Map(compactServices.map(([id]) => ['/servicios/' + id + '/', '/#servicio-' + id]));
  const cases = [...documentedCases, ['33', 'Ribadesella · Aviso pendiente', ribadesellaTitle, ribadesellaPhoto, ribadesellaCaseUrl]];
  const areaForCase = ([code]) => compactAreas.find(a => a.url === (areaMap.get(code)?.url || asturiasUrl));
  const caseId = ([, , , photo]) => 'caso-' + photo[0];
  const caseHref = c => areaForCase(c).url + '#' + caseId(c);
  const caseCopy = new Map([
    [bilbaoCasePhoto[0], 'Los canales se perdían a ciertas horas. La instalación había perdido blindaje y se sustituyeron la antena, el previo y su fuente de alimentación.'],
    [sestaoPhoto[0], 'Se reparó un videoportero Comelit ya instalado. En la foto se distingue la placa con cámara, teclado y lector de llaves.'],
    [villablinoPhoto[0], 'Se montaron una antena TDT y tres parabólicas, con central amplificadora de televisión terrestre y satélite.'],
    [banezaPhoto[0], 'La instalación incorporó monitor interior Wi-Fi, cable UTP y un switch PoE para el videoportero IP.'],
    [najeraPhoto[0], 'Está previsto renovar el equipo con Tegui Serie 8 y monitor Classe 100. La foto muestra el equipo antiguo, no una instalación realizada.'],
    [ribadesellaPhoto[0], 'La intervención está prevista. La imagen muestra el estado tras la tormenta, antes de la reparación.'],
    [balmasedaPhoto[0], 'Se llevó la señal de TDT y satélite por una bajada común mediante un diplexor.'],
    [tolosaPhoto[0], 'La foto documenta el estado del mástil tras las rachas, antes de la sustitución.'],
    [zarautzCameraPhoto[0], 'La instalación se hizo con panel solar y conexión móvil porque no había suministro ni internet fijo.'],
  ]);
  for (const focus of Object.values(provincialFocus)) {
    for (const [file, , body] of focus.cases) caseCopy.set(file, body);
  }
  const cardCase = (c, small = false) => {
    const [, label, heading, photo] = c;
    const [file, alt, , , ext = 'webp'] = photo;
    const picture = small ? image(photo) : '<a href="/assets/trabajos/' + esc(file + '.' + ext) + '">' + image(photo) + '</a>';
    return '<article class="card compact-case"' + (small ? '' : ' id="' + caseId(c) + '"') + '>' + picture
      + '<p class="kicker">' + esc(label) + '</p><h3>' + esc(heading) + '</h3>'
      + (!small && file === ribadesellaPhoto[0] ? '<span id="ribadesella-antena-caida"></span>' : '')
      + (small ? '<p>' + link(caseHref(c), 'Ver el trabajo', 'text-link') + '</p>'
        : '<p>' + esc(caseCopy.get(file) || alt + '.') + '</p>') + '</article>';
  };
  const visibleTowns = new Map([
    ['bizkaia', '48020 48027 48057 48013 48044 48084 48082 48078 48015 48036 48902 48003 48069 48046 48017 48090'.split(' ')],
    ['alava', '01059 01002 01036 01051 01901 01043 01001 01010 01063 01058 01004 01018 01028 01031 01017 01055'.split(' ')],
    ['gipuzkoa', '20069 20029 20045 20067 20030 20079 20055 20040 20071 20036 20018 20074 20019 20032 20059 20081'.split(' ')],
    ['burgos', '09059 09194 09219 09018 09056 09209 09410 09903 09321 09330 09048 09124 09211 09289 09427 09238'.split(' ')],
    ['leon', '24089 24115 24142 24222 24008 24010 24014 24202 24188 24030 24070 24134 24157 24056 24209 24139'.split(' ')],
    ['cantabria', '39075 39020 39087 39016 39052 39008 39073 39025 39079 39035 39085 39059 39012 39042 39006 39028'.split(' ')],
    ['la-rioja', '26089 26071 26036 26018 26084 26011 26168 26102 26138 26021 26125 26064 26105 26047 26046 26061'.split(' ')],
    ['asturias', '33044 33024 33004 33056 33036 33066 33031 33037 33016 33076 33012 33026 33011 33073 33034 33041'.split(' ')],
  ]);
  const provinceNav = '<nav aria-label="Provincias y localidades destacadas" id="pueblos-destacados" class="compact-featured-towns">'
    + compactAreas.map(a => {
      const shown = visibleTowns.get(a.key);
      if (shown.length !== Math.min(16, a.places.length) || new Set(shown).size !== shown.length) {
        throw new Error('Selección incompleta o repetida: ' + a.name);
      }
      return '<section><h3>' + link(a.url, a.name) + '</h3><ul>'
        + shown.map(code => {
          const town = a.places.find(p => p.code === code);
          if (!town) throw new Error('Municipio destacado fuera de su provincia: ' + code);
          return '<li>' + link(a.url + '#' + townId(town), town.name) + '</li>';
        }).join('') + '</ul>'
        + (a.places.length > shown.length ? link(a.url, 'Ver todos los municipios de ' + a.name, 'featured-all') : '')
        + '</section>';
    }).join('') + '</nav>';
  const updatedSearch = search();
  const guidePaths = new Map();
  for (const area of compactAreas) {
    const key = provinceHints[area.key][1];
    if (!guidePaths.has(key)) guidePaths.set(key, area.url + '#' + key);
  }
  guidePaths.set('portero-pruebas', '/#portero-pruebas');
  guidePaths.set('router-o-movil', '/#router-o-movil');
  const guideMap = new Map(practicalGuides.map(g => [g[0], g]));
  const oneGuide = (key, heading = 'h3') => {
    const [id, title, first, second] = guideMap.get(key);
    return '<article class="card compact-guide" id="' + id + '"><' + heading + '>' + esc(title) + '</' + heading + '><p>'
      + esc(first) + '</p><p>' + esc(second) + '</p></article>';
  };
  const unitLinks = keys => '<ul class="compact-guide-links">' + keys.map(id =>
    '<li>' + link(guidePaths.get(id), guideMap.get(id)[1]) + '</li>').join('') + '</ul>';
  const serviceSections = compactServices.map(([id, title, copy, guide]) =>
    '<article class="card" id="servicio-' + id + '"><h3>' + esc(title) + '</h3><p>' + esc(copy) + '</p>'
    + (id === 'comunidades' ? link('/bizkaia/#servicio-provincial', 'Antenas comunitarias en Bilbao y Bizkaia', 'text-link')
      : link(guidePaths.get(guide), 'Qué comprobar antes de pedir visita', 'text-link')) + '</article>').join('');
  const starterCases = [bilbaoCasePhoto, durangoPhoto, banezaPhoto, corralesPhotos[0], salasPhoto, sestaoPhoto]
    .map(photo => cases.find(c => c[3][0] === photo[0]));
  const firstChecks = '<section class="section wrap" id="primeras-comprobaciones"><h2>Qué está fallando</h2>'
    + '<div class="cards compact-services">' + Object.entries(diagnosticos).map(([id,[label,copy]]) =>
      '<article class="card" id="' + id + '"><h3>' + esc(label) + '</h3><p>' + esc(copy) + '</p></article>').join('')
    + '</div></section>';
  const prepare = wa('', 'quiero consultar una avería')
    + encodeURIComponent('\n\nMunicipio y núcleo: \nQué falla: \nDesde cuándo: \nTomas, viviendas o accesos afectados: ');
  const compactContact = '<section class="section wrap prose" id="contacto"><p class="kicker">Pedir visita</p>'
    + '<h2>Cuéntanos qué falla y dónde</h2><p>Para antenas, indica qué canales o tomas fallan. Para porteros, dinos si el fallo es de llamada, audio, imagen o apertura y a cuántas viviendas afecta. Confirmamos disponibilidad y desplazamiento al contactar.</p>'
    + '<div class="actions">' + link(tel, 'Llamar: 641 49 05 36', 'btn dark')
    + link(prepare, 'Enviar el aviso por WhatsApp', 'btn whatsapp') + '</div></section>';

  for (const path of historical.keys()) {
    if (path === '/' || !historical.get(path).indexed || compactAreas.some(a => a.url === path)) continue;
    if (oldServices.has(path)) redirects.set(path, oldServices.get(path));
    else if (path === '/servicios/') redirects.set(path, '/#servicios');
    else if (path === '/ayuda-antenas/') redirects.set(path, '/#resintonizar');
    else if (path === '/trabajos/') redirects.set(path, '/#trabajos-destacados');
    else {
      const area = compactAreas.find(a => path.startsWith(a.url));
      const place = area?.places.find(p => p.url === path);
      if (!place) throw new Error('URL anterior sin destino equivalente: ' + path);
      redirects.set(path, area.url + '#' + townId(place));
    }
  }

  for (const [path, page] of historical) if (page.indexed) pages.delete(path);
  const quickFaq = [
    ['¿Resintonizo si toda la tele pone «sin señal»?', 'No es la primera prueba. Comprueba que estás en la fuente correcta y si otro televisor de la casa o del portal ve la TDT. Si no llega señal, una búsqueda nueva no repara la avería.'],
    ['¿Hay que cambiar la antena para ver UHD?', 'No necesariamente. Comprueba el modelo del televisor o receptor y que admite DVB-T2 y HEVC. Si otro equipo compatible del edificio recibe UHD y el tuyo no, compara la toma y el receptor antes de tocar la antena.'],
    ['¿Se puede reparar el portero sin cambiarlo entero?', 'Depende del origen del fallo y de si hay recambio compatible. Identificamos qué funciona, cuántas viviendas están afectadas y el modelo antes de recomendar una reparación o renovación.'],
    ['¿Atendéis todos los servicios en mi pueblo?', 'Consulta tu provincia y cuéntanos qué necesitas. Confirmamos la disponibilidad, el tipo de visita y el desplazamiento para esa dirección antes de concertarla.'],
  ];
  add('/', 'Antenista Fuentes | Reparación e instalación de antenas TDT y SAT',
    'Reparación e instalación de antenas TDT, parabólicas, antenas colectivas y videoporteros. Consulta provincias, trabajos reales y guías de averías.',
    `<section class="hero compact-home"><div class="wrap hero-grid"><div><p class="kicker dot">Antenista Fuentes · Desde Bilbao</p>
    <h1>Instalación y reparación de antenas <em>TDT y satélite</em></h1>
    <p>Reparamos cortes de señal, instalamos antenas y revisamos porteros y videoporteros en viviendas y comunidades.</p>
    ${buttons()}<p class="compact-jump">${link('#zonas', 'Consultar mi provincia')} · ${link('#servicios', 'Ver servicios')}</p></div>
    <figure class="hero-photo">${image(homeHeroPhoto, true)}</figure></div></section>
    <section class="section wrap" id="servicios"><p class="kicker">Viviendas y comunidades</p><h2>Qué instalamos y qué reparamos</h2>
    <div class="cards compact-services">${serviceSections}</div></section>
    <section class="section surface" id="zonas"><div class="wrap"><p class="kicker">Cobertura</p><h2>Pueblos y ciudades que atendemos</h2>
    <p class="intro">Desde Bilbao organizamos el desplazamiento. Abre una localidad destacada o consulta el listado completo y las guías de su provincia.</p>${provinceNav}</div></section>
    ${updatedSearch}
    <section class="section wrap" id="trabajos-destacados"><p class="kicker">Fotografías propias</p><h2>Trabajos de Antenista Fuentes</h2>
    <div class="cards compact-cases">${starterCases.map(c => cardCase(c, true)).join('')}</div></section>
    <section class="section surface" id="guias"><div class="wrap"><h2>Ayuda antes de pedir visita</h2>
    <p class="intro">Empieza por lo que ves: una toma que falla, la parabólica sin señal o un problema que coincide en varios vecinos.</p>
    ${unitLinks([...guideMap.keys()])}</div></section>
    ${firstChecks}
    ${tdtGuide}
    <section class="section wrap compact-faq"><h2>Preguntas frecuentes</h2>
    ${quickFaq.map(([q,a]) => '<details><summary>' + esc(q) + '</summary><p>' + esc(a) + '</p></details>').join('')}</section>
    <section class="section wrap compact-services-help"><h2>Portero y cobertura móvil: dos comprobaciones más</h2>
    <div class="cards compact-guide-grid">${oneGuide('portero-pruebas')}${oneGuide('router-o-movil')}</div></section>
    ${compactContact}`, {searchEnabled:true, type:'Instalación y reparación de antenas'});

  for (const area of compactAreas) {
    const [advice, key] = provinceHints[area.key];
    const isAsturias = area.key === 'asturias';
    const intro = isAsturias
      ? 'Instalación y reparación de antenas TDT y parabólicas en Asturias. Busca tu concejo y dinos el núcleo o la dirección para confirmar la visita.'
      : area.intro;
    const localCases = cases.filter(c => areaForCase(c).url === area.url);
    const focus = provincialFocus[area.key];
    if (!focus) throw new Error('Falta el enfoque de ' + area.name);
    const focusCaseLinks = focus.cases.map(([file, label]) => {
      const match = localCases.find(c => c[3][0] === file);
      if (!match) throw new Error('Caso provincial sin foto atribuida: ' + area.name + ' ' + file);
      return '<li>' + link('#' + caseId(match), label, 'text-link') + '</li>';
    }).join('');
    const destination = area.name;
    const highlights = '<section class="section wrap regional-focus" id="servicio-provincial">'
      + '<div class="regional-focus-grid"><div class="prose"><p class="kicker">Instalación y reparación</p><h2>'
      + esc(focus.heading) + '</h2><p>' + esc(focus.intro) + '</p><h3>' + esc(focus.question) + '</h3><p>'
      + esc(focus.answer) + '</p></div><aside class="note"><h3>' + (isAsturias ? 'Aviso documentado' : 'Casos documentados') + '</h3>'
      + '<ul>' + focusCaseLinks + '</ul><div class="actions">' + link(wa(destination, focus.request), 'Consultar por WhatsApp', 'btn whatsapp')
      + '</div></aside></div></section>';
    const show = [...area.places].sort(byName).map(place =>
      '<li id="' + townId(place) + '"><span>' + esc(place.name) + '</span>'
      + (place.capital && normalize(place.capital) !== normalize(place.name) ? '<small>' + esc(place.capital) + '</small>' : '')
      + '</li>').join('');
    const localGuides = isAsturias ? [key, 'comparar-tomas', 'terrestre-o-satelite'] : [key];
    const townCases = new Map(localCases.reduce((entries,c) => {
      const [path] = c[4].split('#');
      const place = area.places.find(p => p.url === path);
      if (place) entries.push([townId(place), c]);
      return entries;
    }, []));
    const namedList = show.replace(/(<li id="([^"]+)">[\s\S]*?)(<\/li>)/g,
      (_, lead, id, close) => lead + (townCases.has(id) ? ' ' + link('#' + caseId(townCases.get(id)), 'Trabajo o aviso', 'town-case-link') : '') + close);
    add(area.url, focus.title,
      focus.description,
      smallHero('Cobertura · Antenista Fuentes', 'Antenista en ' + area.name, intro, destination, false)
      + highlights
      + (isAsturias ? search(area) : '')
      + '<section class="section wrap compact-area" id="municipios"><h2>' + (isAsturias ? 'Los 78 concejos de Asturias' : 'Municipios de ' + esc(area.name)) + '</h2>'
      + '<p class="intro">Dinos también el barrio, pedanía o núcleo si no coincide con el municipio. Confirmamos cada visita al contactar.</p>'
      + '<details class="compact-town-list"><summary>'
      + (isAsturias ? 'Ver los 78 concejos de Asturias' : 'Ver los ' + area.places.length + ' municipios de ' + esc(area.name)) + '</summary>'
      + '<ul class="compact-towns">' + namedList + '</ul></details>'
      + '<div class="actions">' + link(wa(area.name), 'Confirmar visita por WhatsApp', 'btn whatsapp')
      + link('/#zonas', 'Cambiar de provincia', 'btn dark') + '</div></section>'
      + '<section class="section surface"><div class="wrap"><p class="kicker">Ayuda práctica</p><h2>Qué comprobar antes de la visita</h2><p class="intro">'
      + esc(advice) + '</p><div class="cards compact-guide-grid">' + localGuides.map(g => oneGuide(g)).join('') + '</div>'
      + '<p class="compact-more">' + link('/#resintonizar', 'Resintonizar la TDT y comprobar UHD', 'text-link')
      + ' · ' + link('/#guias', 'Consultar más ayudas', 'text-link') + '</p></div></section>'
      + (localCases.length ? '<section class="section wrap" id="trabajos-provincia"><h2>Fotografías y avisos en ' + esc(area.name)
        + '</h2><div class="cards compact-cases">' + localCases.map(c => cardCase(c)).join('') + '</div></section>' : '')
      + '<section class="section wrap"><h2>Servicios de Antenista Fuentes</h2><p class="intro">Antena individual o comunitaria, parabólica, portero o videoportero. El tipo de instalación y la ubicación nos sirven para preparar la visita.</p><div class="actions">'
      + link('/#servicios', 'Ver qué instalamos y reparamos', 'btn dark') + link(tel, 'Llamar', 'btn') + '</div></section>',
      { trail:[homeTrail,[area.name,area.url]], area:destination, contactPlace:destination, searchEnabled:isAsturias,
        type:'Instalación y reparación de antenas' });
  }

  for (const [path, page] of pages) {
    page.html = page.html
      .replaceAll('href="/servicios/"', 'href="/#servicios"')
      .replaceAll('href="/trabajos/"', 'href="/#trabajos-destacados"')
      .replaceAll('href="/ayuda-antenas/"', 'href="/#resintonizar"')
      .replace('href="/assets/site.css"', 'href="/assets/site.css?v=fuentes-provincias-' + (path === '/' ? '2' : compactAreas.some(a => a.url === path) ? '3' : '1') + '"')
      .replace('</head>', '<script src="/assets/abrir-municipio.js" defer></script></head>');
  }
  for (const [from,to] of redirects) {
    const [path,id] = to.split('#');
    if (pages.has(from) || redirects.has(path) || !pages.get(path)?.html.includes('id="' + id + '"'))
      throw new Error('Redirección no válida: ' + from + ' → ' + to);
  }
}

const validation = validarSitio(pages, base, new URL('../assets/', import.meta.url).pathname);
console.log('Control técnico superado: ' + validation.pages + ' páginas y enlaces revisados.');

const dist = decodeURIComponent(output.pathname);
rmSync(dist, { force: true, recursive: true });
mkdirSync(dist, { recursive: true });
cpSync(new URL('../assets/', import.meta.url), join(dist, 'assets'), { recursive: true });
for (const [path, { html }] of pages) {
  const file = join(dist, path.endsWith('/') ? path + 'index.html' : path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

const searchRows = [...towns.values()].map((place) => [
  place.name, place.province.name, compact ? place.province.url + '#' + townId(place) : place.url, compact ? '' : place.center?.name ?? '',
  normalize([place.name, place.official, place.capital, place.alias].join(' ')),
]);
const asturianAliases = {
  '33024':'Xixón', '33044':'Uviéu', '33034':'Luarca', '33066':'Pola de Siero Lugones Llugones',
  '33056':'Ribeseya', '33012':'Cangues d’Onís', '33032':'Pola de Laviana', '33045':'Arriondas Les Arriondes',
};
for (const place of compact ? asturianPlaces : [ribadesella]) {
  searchRows.push([place.name, asturias.name, compact ? asturiasUrl + '#' + townId(place) : place.url,
    '', normalize(place.name + ' ' + (asturianAliases[place.code] || ''))]);
}
searchRows.sort(([a], [b]) => collator.compare(a, b));
writeFileSync(join(dist, 'assets/municipios.json'), JSON.stringify(searchRows));

if (compact) writeFileSync(join(dist, '_redirects'), [...redirects].map(([from, to]) => from + ' ' + to + ' 301!').join('\n') + '\n');
const urls = [...pages].filter(([, page]) => page.indexed).map(([path]) => '  <url><loc>' + esc(base + path) + '</loc></url>');
writeFileSync(join(dist, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n'
  + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.join('\n') + '\n</urlset>\n');
writeFileSync(join(dist, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: ' + base + '/sitemap.xml\n');
if (compact) console.log(`${urls.length} URLs indexables · ${redirects.size} redirecciones · ${searchRows.length} municipios en HTML · 0 fichas municipales`);
else console.log(`${urls.length} URLs indexables · ${Object.keys(fichas).length + 1} páginas municipales · ${towns.size + 1} municipios en el directorio`);
if (!compact) for (const area of areaMap.values()) console.log(`${area.name} · ${area.centers.length} páginas · ${area.places.length} municipios`);

if (!compact) console.log('Asturias · 1 página municipal · Ribadesella');
