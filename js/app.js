// Taller Eléctrico — app (HTML + JS sin build). Rutas por #hash:
//   #/                 vehículos (buscador de los 50 modelos)
//   #/m/<slug>         ficha del modelo: manual y tablas de fusibles
//   #/t/<id>           una tabla de fusibles (con buscador y filtro por amperaje)
//   #/biblioteca       circuitos tipo, componentes, mediciones y normas
//   #/c/<id>           un circuito tipo con su diagnóstico paso a paso
//   #/d/<id>           diagrama de distribución de una tabla de fusibles
//   #/mis              circuitos levantados en el taller (guardados en el equipo)
//   #/mis/nuevo        levantar un circuito (en blanco o desde un circuito tipo)
//   #/mis/<id>         un circuito levantado; #/mis/<id>/editar lo edita
//   #/subir            subir un diagrama (PDF o fotos) de un vehículo nuevo o de la lista
//   #/diag/<id>        un diagrama subido; #/diag/<id>/editar cambia sus datos o páginas

import { MODELOS_TOP, ESTADOS_MANUAL, MODELOS_NOTA } from '../conocimiento/modelos.js';
import { CIRCUITOS } from '../conocimiento/circuitos.js';
import { crearVisor, textoCable } from './diagrama.js';
import { listar, obtener, crear, borrar, duplicar, exportar, importar } from './levantados.js';
import { montarEditor, cajetinDe } from './editor.js';
import { crearDistribucion } from './distribucion.js';
import { cargarDiagramas, listarDiagramas, obtenerDiagrama, exportarDiagramas, importarDiagramas, diagramasError } from './diagramas.js';
import { montarSubida, montarDiagrama, montarArchivos, soltarArchivos } from './subir.js';
import { leerVin, limpiarPatente, formatoPatente, mostrarPatente } from '../conocimiento/vin.js';
import { lectorDisponible, abrirEscaner } from './escaner.js';
import { consultarNhtsa, cruzarModelo } from './nhtsa.js';
import { buscarConfirmado, confirmarLocal, quitarLocal, sugerirModelo } from '../conocimiento/vin-confirmados.js';
import { leerFoto } from './leer-foto.js';
import { crearHoja } from './hoja.js';
import { leerFicha, pareceFicha, modeloDeFicha, mismaMarca } from '../conocimiento/ficha.js';
import { COMPONENTES, CATEGORIAS } from '../conocimiento/componentes.js';
import { PRUEBAS, CARGA_BATERIA, VALORES_REFERENCIA } from '../conocimiento/mediciones.js';
import { BORNES_DIN, COLORES_CABLE, COLORES_NOTA, FUSIBLES_CUCHILLA, TIPOS_FUSIBLE, CALIBRES_AWG, SECCIONES_METRICAS, OBD2_PINES, OBD2_NOTA } from '../conocimiento/normas.js';

const app = document.getElementById('app');

// ---------- utilidades ----------
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const slug = m => norm(m.marca + '-' + m.modelo).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const numCL = n => String(n).replace('.', ',');
const SEGMENTOS = { propio: 'Agregados en el taller', pasajeros: 'Autos de pasajeros', suv: 'SUV', camioneta: 'Camionetas', comercial: 'Comerciales' };
const SEG_CORTO = { propio: 'Agregados', pasajeros: 'Pasajeros', suv: 'SUV', camioneta: 'Camionetas', comercial: 'Comerciales' };
const numMiles = n => n.toLocaleString('es-CL');

// Íconos de línea propios (SVG), para no depender de cómo cada sistema dibuja los emoji.
const ICONO = {
  rayo: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  esquema: '<path d="M4 6h5v4H4zM15 14h5v4h-5zM9 8h4v8h2M6.5 10v6"/><circle cx="6.5" cy="17.5" r="1.5"/>',
  libro: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5M8 7h7"/>',
  lapiz: '<path d="m4 20 4-1 11-11-3-3L5 16zM14 6l3 3"/>',
  fusible: '<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M10 3v5M14 3v5M9 12h6M9 16h6"/>',
  auto: '<path d="M5 16V11l2-5h10l2 5v5M3 16h18v3h-3v-1H6v1H3zM5 11h14"/><circle cx="7.5" cy="13.5" r="1"/><circle cx="16.5" cy="13.5" r="1"/>',
  manual: '<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5"/>',
  medidor: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8v5H8zM10 16h.01M14 16h.01M12 12l2-3"/>',
  subir: '<path d="M12 16V4M7 9l5-5 5 5M4 15v5h16v-5"/>',
  camara: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
};
const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${ICONO[n] || ''}</g></svg>`;
// Distintivo por marca: iniciales sobre un color estable (no es el logo de la marca).
const PALETA = ['#e4572e', '#2b6cb0', '#2f855a', '#b7791f', '#6b46c1', '#c53030', '#2c7a7b', '#d53f8c', '#4a5568', '#dd6b20', '#3182ce', '#38a169'];
function insignia(marca) {
  let h = 0; for (const ch of marca) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const ps = marca.replace(/[^A-Za-zÀ-ÿ0-9 ]/g, ' ').trim().split(/\s+/);
  const ini = (ps.length > 1 ? ps[0][0] + ps[1][0] : ps[0].slice(0, 2)).toUpperCase();
  return `<span class="insignia" style="--c:${PALETA[h % PALETA.length]}" aria-hidden="true">${esc(ini)}</span>`;
}
const ICONO_CIRCUITO = { luces_freno: '🛑', partida: '🔑', carga: '🔋', electroventilador: '🌀', bocina: '📯', faros: '💡', alzavidrios: '↕️', bomba_combustible: '⛽', intermitentes: '↔️', aire_acondicionado: '❄️', retroceso: '⏪', inyectores: '💧' };
const itemCircuito = (c, href, det) => `<a class="item" href="${href}"><span class="tile" aria-hidden="true">${ICONO_CIRCUITO[c.id] || '⚡'}</span><div class="txt"><div class="tit">${esc(c.nombre)}</div><div class="det">${esc(det)}</div></div><span class="flecha">›</span></a>`;
const titulo2 = (icono, texto, extra = '') => `<h2 class="sec">${ic(icono)}<span>${texto}</span>${extra}</h2>`;

function resaltar(texto, q) {
  // q: texto o lista de términos (ya normalizados). Se resalta sin importar tildes.
  const terms = (Array.isArray(q) ? q : [q]).filter(Boolean);
  const plano = String(texto ?? ''), n = norm(plano);
  if (!terms.length) return esc(plano);
  const partes = [];
  let i = 0;
  for (;;) {
    let mejor = -1, largo = 0;
    for (const t of terms) { const j = n.indexOf(t, i); if (j !== -1 && (mejor === -1 || j < mejor)) { mejor = j; largo = t.length; } }
    if (mejor === -1) break;
    partes.push(esc(plano.slice(i, mejor)), '<mark>', esc(plano.slice(mejor, mejor + largo)), '</mark>');
    i = mejor + largo;
  }
  partes.push(esc(plano.slice(i)));
  return partes.join('');
}

// Sinónimos de taller: el manual dice "Audio" y el mecánico busca "radio".
const SINONIMOS = [
  ['radio', 'audio', 'multimedia', 'infoentretenimiento', 'pantalla'],
  ['ventana', 'vidrio', 'alzavidrios', 'levantavidrios', 'elevalunas', 'ventanilla', 'power window'],
  ['bocina', 'claxon', 'horn'],
  ['limpiaparabrisas', 'limpiavidrios', 'limpia', 'wiper', 'lavaparabrisas', 'washer'],
  ['freno', 'stop', 'brake'],
  ['luz', 'luces', 'lampara', 'faro', 'light', 'headlight'],
  ['ventilador', 'electroventilador', 'radiator fan', 'blower', 'soplador'],
  ['encendedor', 'toma de corriente', 'power outlet', 'enchufe', 'cigarr', 'usb', 'accesorio'],
  ['aire acondicionado', 'a/c', 'climatizador', 'compresor', 'compressor'],
  ['combustible', 'bencina', 'fuel', 'inyector', 'injector'],
  ['partida', 'arranque', 'starter', 'starting', 'motor de partida'],
  ['desempanador', 'desempanado', 'luneta', 'defogger', 'defroster', 'descongel'],
  ['espejo', 'retrovisor', 'mirror'],
  ['seguro', 'cierre centralizado', 'bloqueo', 'door lock'],
  ['airbag', 'srs', 'bolsa de aire'],
  ['computador', 'ecu', 'ecm', 'pcm', 'calculador', 'modulo de control del motor'],
  ['tablero', 'instrumentos', 'cluster', 'meter', 'cuadro'],
];
function terminosBusqueda(q) {
  const t = new Set([q]);
  if (q.length >= 3) for (const g of SINONIMOS) if (g.some(x => x.startsWith(q) || q.startsWith(x))) g.forEach(x => t.add(x));
  return [...t];
}

function colorFusible(amp) {
  const f = FUSIBLES_CUCHILLA.find(x => x.amperes === amp);
  return f ? f.hex : null;
}

// ---------- datos de fusibles (paquete local, no se publica) ----------
let TABLAS = null;       // [{id, marca, modelo, etiqueta, cajas...}]
let tablasError = false;
async function cargarTablas() {
  if (TABLAS) return TABLAS;
  try {
    const r = await fetch('datos/fusibles.json', { cache: 'no-cache' });
    if (!r.ok) throw new Error(r.status);
    TABLAS = (await r.json()).tablas || [];
  } catch { TABLAS = []; tablasError = true; }
  return TABLAS;
}
// Vehículos que no están en la lista de la app: salen de los diagramas subidos y de los
// circuitos levantados en este equipo, así no hay que registrarlos aparte.
function modelosPropios() {
  const vistos = new Set(MODELOS_TOP.map(slug)), propios = [];
  for (const v of [...listarDiagramas(), ...listar().map(c => c.vehiculo || {})]) {
    if (!v.marca || !v.modelo || vistos.has(slug(v))) continue;
    vistos.add(slug(v));
    propios.push({ marca: v.marca, modelo: v.modelo, segmento: 'propio', propio: true, anios: [], manual: { estado: 'no_hallado' } });
  }
  return propios;
}
const todos = () => [...modelosPropios(), ...MODELOS_TOP];
const diagramasDe = m => listarDiagramas().filter(d => slug(d) === slug(m));
const circuitosDe = m => listar().filter(c => c.vehiculo?.marca && c.vehiculo.modelo && slug(c.vehiculo) === slug(m));
let pendiente = {}; // datos del auto buscado que se llevan al formulario sin ponerlos en la dirección

const tablasDe = m => (TABLAS || []).filter(t => t.marca === m.marca && t.modelo === m.modelo);

// ---------- vistas ----------
let busquedaInicio = '';
const filtroInicio = { seg: '', conTabla: false };

function vistaInicio() {
  const nTablas = (TABLAS || []).length;
  const nFus = (TABLAS || []).reduce((s, t) => s + t.cajas.reduce((u, c) => u + c.fusibles.length, 0), 0);
  const MODELOS = todos();
  const conteo = seg => MODELOS.filter(m => !seg || m.segmento === seg).length;
  app.innerHTML = `
    <section class="hero">
      <p class="hero-eti">${ic('rayo')} Diagnóstico eléctrico</p>
      <h1>¿Qué auto llegó al taller?</h1>
      <p class="hero-sub">Busca por <b>VIN</b> (número de chasis) o por modelo, y encuentra sus fusibles y esquemas.</p>
      <div class="fila-busqueda">
        <input class="buscador" id="q" type="search" placeholder="VIN o modelo (ej: KNA…, Morning)" value="${esc(busquedaInicio)}" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Buscar por VIN o modelo">
        <button type="button" class="boton-camara" id="escanear" hidden aria-label="Leer VIN con la cámara" title="Leer VIN con la cámara">${ic('camara')}</button>
      </div>
      <details class="hero-ayuda"><summary>¿Dónde está el VIN?</summary>En el padrón, en la base del parabrisas (lado del conductor) o en la etiqueta del marco de la puerta. En iPhone, mantén presionado el campo y toca "Escanear texto".</details>
      <details class="hero-ayuda" id="ficha"><summary>Leer la ficha del auto (foto o texto)</summary>
        <p>Sube una foto o captura de la ficha o del padrón: la app saca sola la marca, el modelo, el año y el VIN. La foto no sale de este equipo.</p>
        <div class="botones"><label class="boton acento">${ic('camara')} Elegir foto<input type="file" data-foto accept="image/*"></label>
          <label class="boton claro solo-tactil">Tomar foto<input type="file" data-foto accept="image/*" capture="environment"></label></div>
        <p id="foto-estado" role="status"></p>
        <p>También puedes pegar el texto:</p>
        <textarea class="buscador" id="texto-ficha" rows="4" aria-label="Texto de la ficha del auto" placeholder="Marca: HYUNDAI&#10;Modelo: ACCENT RB GL CRDI 1.6&#10;Año: 2020&#10;N° Chasis/VIN: …"></textarea></details>
      <div class="cifras">
        <div><b>${MODELOS.length}</b><span>modelos</span></div>
        <div><b>${numMiles(nFus)}</b><span>fusibles</span></div>
        <div><b>${CIRCUITOS.length}</b><span>circuitos tipo</span></div>
      </div>
    </section>
    <div class="accesos" id="accesos">
      <a class="acceso a1" href="#/esquema">${ic('esquema')}<b>Esquemas eléctricos</b><span>${CIRCUITOS.length} circuitos tipo con recorrido de la corriente</span></a>
      <a class="acceso a4" href="#/subir">${ic('subir')}<b>Subir un diagrama</b><span>PDF o fotos, de cualquier vehículo</span></a>
      <a class="acceso a2" href="#/biblioteca">${ic('medidor')}<b>Diagnóstico y mediciones</b><span>Cómo probar cada componente</span></a>
      <a class="acceso a3" href="#/mis/nuevo">${ic('lapiz')}<b>Levantar un circuito</b><span>Anota cables, colores y pines del auto</span></a>
    </div>
    <div class="filtro-seg" id="filtros" role="group" aria-label="Filtrar modelos">
      ${['', ...Object.keys(SEGMENTOS).filter(conteo)].map(k => `<button type="button" data-seg="${k}" class="${filtroInicio.seg === k ? 'si' : ''}">${k ? SEG_CORTO[k] : 'Todos'} <small>${conteo(k)}</small></button>`).join('')}
      ${nTablas ? `<button type="button" data-tabla class="${filtroInicio.conTabla ? 'si' : ''}">${ic('fusible')} Con fusibles</button>` : ''}
    </div>
    <div id="res"></div>`;
  document.getElementById('filtros').addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    if ('tabla' in b.dataset) filtroInicio.conTabla = !filtroInicio.conTabla; else filtroInicio.seg = b.dataset.seg;
    document.querySelectorAll('#filtros button').forEach(x => x.classList.toggle('si', 'tabla' in x.dataset ? filtroInicio.conTabla : x.dataset.seg === filtroInicio.seg));
    pintar();
  });
  const q = document.getElementById('q');
  const pintar = () => {
    busquedaInicio = q.value;
    const res = document.getElementById('res');
    const pareceCodigo = /\d/.test(q.value) && q.value.trim().length >= 6;
    document.getElementById('accesos').hidden = !!q.value.trim();
    document.getElementById('filtros').hidden = pareceCodigo;
    const crudo = q.value.trim();
    const limpio = limpiarPatente(crudo);
    const pareceVin = limpio.length >= 15 && limpio.length <= 18 && /\d/.test(limpio) && /^[A-Z0-9]+$/.test(limpio);
    if (pareceVin) {
      const r = leerVin(crudo);
      res.innerHTML = tarjetaVin(r);
      if (r.valido) pintarNhtsa(r, () => q.value.trim() === crudo);
      return;
    }
    if (formatoPatente(limpio)) {
      res.innerHTML = `<div class="tarjeta">
        <p>La patente <b class="patente">${esc(mostrarPatente(limpio))}</b> no dice qué auto es: en Chile no hay un registro público y gratuito que entregue el modelo a partir de la patente.</p>
        <p>Escribe el <b>VIN</b> (está en el padrón, junto a la patente) o busca por modelo.</p></div>`;
      return;
    }
    const t = norm(crudo);
    const lista = MODELOS.filter(m => (!t || norm(m.marca + ' ' + m.modelo).includes(t))
      && (!filtroInicio.seg || m.segmento === filtroInicio.seg) && (!filtroInicio.conTabla || tablasDe(m).length));
    if (!lista.length) { res.innerHTML = `<p class="ninguno">Ningún modelo coincide${filtroInicio.seg || filtroInicio.conTabla ? ' con el filtro' : ' en la lista'}.</p><div class="botones" style="justify-content:center"><a class="boton" href="#/subir">${ic('subir')} Subir un diagrama de este vehículo</a></div>`; return; }
    res.innerHTML = Object.entries(SEGMENTOS).map(([seg, nombre]) => {
      const de = lista.filter(m => m.segmento === seg).sort((a, b) => (a.marca + a.modelo).localeCompare(b.marca + b.modelo));
      if (!de.length) return '';
      return `${titulo2('auto', nombre, `<small>${de.length}</small>`)}<div class="lista dos">${de.map(itemModelo).join('')}</div>`;
    }).join('');
  };
  q.addEventListener('input', () => { tf.value = ''; foto = null; pintar(); });
  // ficha pegada: en su cuadro o directamente en el buscador (que perdería los saltos de línea)
  let fichaVista = {};
  const tf = document.getElementById('texto-ficha');
  let foto = null; // { url, vin, ok }: lo leído de una foto no vale hasta que alguien compare el VIN
  const verFicha = () => {
    if (!tf.value.trim() && !foto) { pintar(); return; }
    const f = leerFicha(tf.value), res = document.getElementById('res');
    if (foto) f.vin = foto.vin;
    document.getElementById('accesos').hidden = document.getElementById('filtros').hidden = true;
    if (!f.marca && !f.modelo && !f.vin && !foto) { res.innerHTML = '<p class="ninguno">No encontramos la marca, el modelo ni el VIN en ese texto.</p>'; return; }
    const v = f.vin ? leerVin(f.vin) : null;
    const marca = f.marca || v?.fabricante?.marca || '';
    const m = f.modelo ? modeloDeFicha(todos(), marca, f.modelo) : null;
    const conf = v?.valido ? buscarConfirmado(v.vin) : null;
    // la ficha es la prueba del modelo: se recuerda para los próximos VIN iguales
    const marcaOk = !v?.fabricante || mismaMarca(v.fabricante.marca, marca);
    const recordar = !!(m && v?.valido && marcaOk && !conf && (!foto || foto.ok));
    if (recordar) confirmarLocal(v.vin, m.marca, m.modelo);
    const choca = conf && m && slug(conf) !== slug(m);
    fichaVista = { marca: m?.marca || marca, modelo: m?.modelo || f.modelo.slice(0, 40), anios: f.anio, motor: m ? f.modelo.slice(0, 40) : '', vin: f.vin };
    res.innerHTML = `<div class="tarjeta">
        <h3>${esc([marca, f.modelo, f.anio].filter(Boolean).join(' ') || 'Auto sin marca ni modelo')}</h3>
        ${foto && !foto.ok ? `<div id="foto-ficha"></div>
          <label class="campo">VIN leído de la foto<input id="foto-vin" class="vin-txt" value="${esc(f.vin)}" maxlength="20" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="No se pudo leer: escríbelo"></label>
          ${foto.dudas.length && f.vin.length === 17 ? `<p class="vin-dudas" aria-label="Caracteres dudosos del VIN">${[...f.vin].map((x, i) => foto.dudas.includes(i) ? `<mark>${esc(x)}</mark>` : esc(x)).join('')}</p><p class="fuente">En amarillo, lo que el lector no vio claro. Puede haber errores sin marcar: revisa todo.</p>` : ''}
          <p class="aviso"><b>Compáralo letra por letra con la foto.</b> El lector a veces confunde B con 8, S con 5, G con 6 y Z con 2.</p>
          <div class="botones"><button type="button" class="boton ok" data-vin-ok ${v?.valido ? '' : 'disabled'}>El VIN está igual a la foto</button></div>`
          : f.vin ? `<p class="vin-txt">${esc(f.vin)}</p>${foto ? '<p class="ok-txt">✓ VIN comparado con la foto.</p>' : ''}` : ''}
        ${v && !v.valido ? `<p class="aviso">El VIN tiene un error: ${esc(v.errores.join(' '))}</p>` : ''}
        ${v?.valido && !marcaOk ? `<p class="aviso">El VIN es de ${esc(v.fabricante.marca)} y la ficha dice ${esc(marca)}. Revisa los datos antes de seguir.</p>` : ''}
        ${v?.valido && f.anio && v.anios.length && !v.anios.includes(+f.anio) ? `<p class="aviso">La ficha dice ${esc(f.anio)} y el VIN indica año modelo ${v.anios[0]}. Puede ser normal por un año de diferencia; si es más, revisa los datos.</p>` : ''}
        ${choca ? `<p class="aviso">Antes se confirmó este tipo de VIN como ${esc(conf.marca)} ${esc(conf.modelo)}. Revisa cuál es el correcto.</p>` : ''}
        ${m ? `<div class="lista">${itemModelo(m)}</div>${recordar ? '<p class="ok-txt">✓ La próxima vez basta con escribir el VIN de un auto igual.</p>' : ''}`
          : f.modelo ? '<p>Ese modelo no está en la lista. Puedes agregarlo subiendo un diagrama.</p>' : '<p>No se leyó el modelo. Corrige el texto de arriba o busca el modelo por su nombre.</p>'}
        ${conf?.nota && !choca ? `<p class="aviso">${esc(conf.nota)}</p>` : tablasDe(m || {}).length ? '<p class="fuente">Compara el año y la versión con los de cada tabla de fusibles: entre generaciones cambian.</p>' : ''}
        <div class="botones"><a class="boton claro" href="#/subir" data-subir-ficha>${ic('subir')} Subir un diagrama de este auto</a></div></div>`;
    const marco = document.getElementById('foto-ficha');
    if (marco) crearHoja(marco, foto.url, 'Foto de la ficha');
  };
  tf.addEventListener('input', () => { if (!tf.value.trim()) foto = null; verFicha(); });
  const estado = document.getElementById('foto-estado');
  let turno = 0;
  document.getElementById('ficha').addEventListener('change', async ev => {
    const campo = ev.target; if (!('foto' in campo.dataset)) return;
    const archivo = campo.files[0]; campo.value = ''; if (!archivo) return;
    const mio = ++turno, vigente = () => mio === turno && estado.isConnected;
    if (foto) URL.revokeObjectURL(foto.url);
    foto = null; tf.value = ''; q.value = busquedaInicio = ''; pintar();
    try {
      const { texto, vin, dudas } = await leerFoto(archivo, t => { if (vigente()) estado.textContent = t; });
      if (!vigente()) return;
      const f = leerFicha(texto);
      if (!f.marca && !f.modelo && !vin) { estado.textContent = 'No se pudo leer la ficha en esa foto. Prueba con una más nítida, de frente y sin reflejos, o pega el texto.'; tf.value = texto; return; }
      estado.textContent = 'Listo. Revisa los datos abajo.';
      foto = { url: URL.createObjectURL(archivo), vin, dudas, ok: false };
      tf.value = texto; verFicha();
      document.getElementById('res').scrollIntoView({ block: 'start' });
    } catch (e) { if (vigente()) estado.textContent = e.message; }
  });
  document.getElementById('res').addEventListener('input', ev => {
    if (ev.target.id !== 'foto-vin' || !foto) return;
    foto.vin = ev.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); foto.dudas = []; // al escribir solo se habilita el botón; la tarjeta se rehace al salir del campo
    document.querySelector('[data-vin-ok]').disabled = !leerVin(foto.vin).valido;
  });
  document.getElementById('res').addEventListener('change', ev => { if (ev.target.id === 'foto-vin' && foto && !foto.ok) { const y = scrollY; setTimeout(() => { if (foto && !foto.ok) { verFicha(); scrollTo(0, y); } }, 150); } });
  document.getElementById('res').addEventListener('click', ev => { if (ev.target.closest('[data-vin-ok]') && foto) { foto.ok = true; verFicha(); } });
  q.addEventListener('paste', ev => {
    const t = ev.clipboardData?.getData('text') || '';
    if (!pareceFicha(t)) return;
    ev.preventDefault(); q.value = busquedaInicio = ''; document.getElementById('ficha').open = true; foto = null; tf.value = t; verFicha();
  });
  document.getElementById('res').addEventListener('click', ev => {
    const s = ev.target.closest('[data-subir-vin]');
    if (s) { const c = buscarConfirmado(s.dataset.subirVin); pendiente = { vin: s.dataset.subirVin, marca: c?.marca || '', modelo: c?.modelo || '' }; }
    if (ev.target.closest('[data-subir-ficha]')) pendiente = { ...fichaVista };
    const c = ev.target.closest('[data-confirmar]');
    if (c) {
      const sel = document.getElementById('modelo-confirmar');
      const m = MODELOS.find(x => slug(x) === sel.value);
      if (!m) { sel.focus(); return; }
      confirmarLocal(c.dataset.confirmar, m.marca, m.modelo);
      pintar();
    }
    const si = ev.target.closest('[data-si]');
    if (si) { confirmarLocal(si.dataset.vin, si.dataset.marca, si.dataset.si); pintar(); }
    if (ev.target.closest('[data-no]')) { document.getElementById('sugerencia').remove(); document.getElementById('modelo-confirmar')?.scrollIntoView({ block: 'center' }); }
    const x = ev.target.closest('[data-quitar]');
    if (x && confirm('¿Quitar esta confirmación de este equipo?')) { quitarLocal(x.dataset.quitar); pintar(); }
  });
  activarEscaner(document.getElementById('escanear'), vin => { q.value = vin; pintar(); });
  pintar();
}

// Consulta el modelo en NHTSA y lo muestra arriba de la lista de modelos de la marca.
async function pintarNhtsa(r, sigueVigente) {
  const n = await consultarNhtsa(r.vin);
  const caja = document.getElementById('nhtsa');
  if (!caja || !sigueVigente()) return;
  const pie = `<p class="fuente">Consulta al decodificador público del gobierno de EE. UU. (NHTSA vPIC). Es exacto para autos hechos para Norteamérica; con autos fabricados para otros mercados puede no saber el modelo.</p>`;
  if (!n.ok) { caja.innerHTML = `<p>${esc(n.error)} Elige el modelo de la lista.</p>${pie}`; return; }
  // En autos que no son de Norteamérica ni China el dígito 9 no es verificador: NHTSA lo reporta como error y como "carácter inválido".
  if (!r.digito.obligatorio) n.problemas = n.problemas.filter(t => t !== 'el dígito verificador no calza' && t !== 'el VIN tiene caracteres inválidos');
  if (!n.modelo && buscarConfirmado(r.vin)) { caja.innerHTML = `<p class="fuente">NHTSA (EE. UU.) no tiene el modelo de este VIN; vale la confirmación del taller.</p>`; return; }
  if (!n.modelo && sugerirModelo(r.vin)) { caja.innerHTML = '<p class="fuente">La base de EE. UU. (NHTSA) no tiene el modelo exacto de este VIN. Vale lo que diga el padrón.</p>'; return; }
  if (!n.modelo) {
    caja.innerHTML = `<p class="ok-txt">✓ El VIN tiene el formato correcto.</p><p><b>Falta saber el modelo.</b> Lo buscamos en la base pública de EE. UU. (NHTSA) y no lo tiene: es normal en autos hechos para otros países. Míralo en el padrón y confírmalo aquí, o sube una foto de la ficha del auto y la app lo saca sola.</p>${pie}`;
    return;
  }
  const marca = r.fabricante?.marca;
  const m = cruzarModelo(MODELOS_TOP, marca, n.modelo);
  const detalle = [n.version, n.carroceria, n.cilindrada ? n.cilindrada + ' L' : '', n.combustible].filter(Boolean).map(esc).join(' · ');
  caja.innerHTML = `
    <h3>Modelo según NHTSA: ${esc(n.marca)} ${esc(n.modelo)}${n.anio ? ' ' + esc(n.anio) : ''}</h3>
    ${detalle ? `<p class="fuente">${detalle}</p>` : ''}
    ${n.exacto ? '<p class="ok-txt">✓ VIN leído sin errores.</p>'
      : n.aproximado ? `<p class="aviso">Resultado aproximado: ${esc(n.problemas.join('; '))}. Revisa el VIN y confirma el modelo con el padrón.</p>`
      : `<p class="fuente">Nota de NHTSA: ${esc(n.problemas.join('; '))}.</p>`}
    ${m ? `<div class="lista">${itemModelo(m)}</div>` : `<p>Ese modelo no está en la lista de los 50 modelos.</p>`}
    ${pie}`;
}

async function activarEscaner(boton, alLeer) {
  if (boton && await lectorDisponible()) { boton.hidden = false; boton.addEventListener('click', () => abrirEscaner(alLeer)); }
}

function tarjetaVin(r) {
  if (!r.valido) return `<div class="tarjeta"><h3>VIN no válido</h3><ul class="limpia">${r.errores.map(e => `<li>${esc(e)}</li>`).join('')}</ul></div>`;
  const f = r.fabricante;
  const modelos = f ? todos().filter(m => m.marca === f.marca).sort((a, b) => a.modelo.localeCompare(b.modelo)) : [];
  const conf = buscarConfirmado(r.vin);
  const mConf = conf ? todos().find(m => m.marca === conf.marca && m.modelo === conf.modelo) : null;
  const bloqueConf = conf ? `<div class="tarjeta confirmado">
      <h3>✓ ${esc(conf.marca)} ${esc(conf.modelo)}</h3>
      <p class="fuente">Modelo confirmado en el taller para los VIN que empiezan con <span class="vin-txt">${esc(conf.prefijo)}</span>. ${esc(conf.fuente)}.</p>
      ${conf.nota ? `<p class="aviso">${esc(conf.nota)}</p>` : ''}
      ${mConf ? `<div class="lista">${itemModelo(mConf)}</div>` : ''}
      ${conf.local ? `<div class="botones"><button type="button" class="boton claro" data-quitar="${esc(conf.prefijo)}">Quitar confirmación</button></div>` : ''}
    </div>` : '';
  const sug = conf ? null : sugerirModelo(r.vin);
  const bloqueSug = sug ? (() => {
    const fichas = sug.modelos.map(n => todos().find(m => m.marca === sug.marca && m.modelo === n)).filter(Boolean);
    const porque = { sernac: 'Autos con este mismo comienzo de VIN aparecen así en las alertas de SERNAC en Chile.',
      parecido: 'Los autos con un comienzo de VIN parecido aparecen así en las alertas de SERNAC en Chile.',
      nhtsa: 'Así figura esta línea de modelo en la base pública de EE. UU. (NHTSA).' }[sug.base];
    return `<div class="tarjeta confirmar" id="sugerencia">
      <h3>Probablemente es ${sug.modelos.map(n => `${esc(sug.marca)} ${esc(n)}`).join(' o ')}</h3>
      <p class="fuente">${porque} Compruébalo en el padrón antes de confirmar.</p>
      <div class="botones">${sug.modelos.map(n => `<button type="button" class="boton ok" data-si="${esc(n)}" data-marca="${esc(sug.marca)}" data-vin="${esc(r.vin)}">${sug.modelos.length > 1 ? 'Es ' + esc(n) : 'Sí, es correcto'}</button>`).join('')}
      <button type="button" class="boton claro" data-no>No, es otro</button></div>
      ${fichas.length ? `<div class="lista" style="margin-top:10px">${fichas.map(itemModelo).join('')}</div>` : ''}
    </div>`;
  })() : '';
  const otros = modelos.filter(m => m !== mConf);
  const bloqueConfirmar = f && !conf && modelos.length ? `<div class="tarjeta confirmar">
      <h3>¿Sabes el modelo?</h3>
      <p class="fuente">Míralo en el padrón y confírmalo: la próxima vez que llegue un VIN que empiece con <span class="vin-txt">${esc(r.vin.slice(0, 8))}</span>, la app lo reconocerá.</p>
      <div class="fila-busqueda"><select id="modelo-confirmar" class="buscador"><option value="">Elige el modelo…</option>${modelos.map(m => `<option value="${slug(m)}">${esc(m.marca + ' ' + m.modelo)}</option>`).join('')}</select>
      <button type="button" class="boton" data-confirmar="${esc(r.vin)}">Confirmar</button></div>
    </div>` : '';
  return `<div class="tarjeta">
    <h3>${f ? esc(f.marca) : 'Marca no identificada'}${r.anios.length ? ' · ' + r.anios[0] : ''}</h3>
    <p class="vin-txt">${esc(r.vin)}</p>
    <dl class="datos">
      <dt>Fabricante</dt><dd>${f ? esc(f.fabricante) : `Código ${esc(r.wmi)} no está en la tabla`}</dd>
      <dt>País de la planta</dt><dd>${esc(r.pais || 'No identificado')}</dd>
      <dt>Año modelo</dt><dd>${r.anios.length ? `${r.anios[0]}${r.anios[1] ? ` <span class="fuente">(o ${r.anios[1]})</span>` : ''}` : 'No viene en el VIN'}</dd>
    </dl>
    ${r.avisos.map(a => `<p class="aviso">${esc(a)}</p>`).join('')}
  </div>
  ${bloqueConf}${bloqueSug}
  <div id="nhtsa" class="tarjeta nhtsa"><p class="fuente">Buscando el modelo en NHTSA (EE. UU.)…</p></div>
  ${otros.length ? `<h2>${conf ? 'Otros modelos ' + esc(f.marca) : 'Elige el modelo ' + esc(f.marca)}</h2>
    ${conf ? '' : '<p class="fuente">El VIN dice la marca y el año, pero no el modelo de forma pública.</p>'}
    <div class="lista dos">${otros.map(itemModelo).join('')}</div>`
  : f ? '' : `<p class="ninguno">Busca el modelo por su nombre.</p>`}
  ${bloqueConfirmar}
  <div class="botones"><a class="boton claro" href="#/subir" data-subir-vin="${esc(r.vin)}">${ic('subir')} Subir un diagrama de este vehículo</a></div>`;
}

function itemModelo(m) {
  const ts = tablasDe(m);
  const nf = ts.reduce((s, t) => s + t.cajas.reduce((u, c) => u + c.fusibles.length, 0), 0);
  const nd = diagramasDe(m).length;
  const chips = [
    nd ? `<span class="chip subido">${ic('esquema')} ${nd} ${nd === 1 ? 'diagrama' : 'diagramas'}</span>` : '',
    nf ? `<span class="chip tabla">${ic('fusible')} ${nf} fusibles</span>` : '',
    m.propio ? '<span class="chip">Agregado en el taller</span>' : `<span class="chip ${m.manual.estado}">${esc(etiquetaCorta(m.manual.estado))}</span>`,
  ].join(' ');
  return `<a class="item modelo" href="#/m/${slug(m)}">${insignia(m.marca)}<div class="txt"><div class="marca-txt">${esc(m.marca)}</div><div class="tit">${esc(m.modelo)}</div><div class="det">${chips}</div></div><span class="flecha">›</span></a>`;
}
const etiquetaCorta = e => ({ chile: 'Manual de Chile', oficial: 'Manual oficial', otro_idioma: 'Manual en otro idioma', no_hallado: 'Sin manual en línea' }[e] || e);

function vistaModelo(s) {
  const m = todos().find(x => slug(x) === s);
  if (!m) return noEncontrado();
  const subidos = diagramasDe(m);
  const tablas = tablasDe(m);
  const man = m.manual;
  app.innerHTML = `
    <div class="migas"><a href="#/">‹ Vehículos</a></div>
    <section class="ficha">
      ${insignia(m.marca)}
      <div><p class="ficha-marca">${esc(m.marca)}</p><h1>${esc(m.modelo)}</h1>
      <p class="ficha-sub">${m.propio ? 'Agregado en el taller' : `${esc(SEGMENTOS[m.segmento])} · ranking de ventas ANAC ${m.anios.join(', ')}`}</p></div>
    </section>

    ${titulo2('subir', 'Diagramas subidos', subidos.length ? `<small>${subidos.length}</small>` : '')}
    ${subidos.length ? `<div class="lista">${subidos.map(itemDiagrama).join('')}</div>` : '<p class="vacio">Todavía no hay diagramas subidos de este modelo en este equipo.</p>'}
    <div class="botones"><a class="boton" href="#/subir?modelo=${slug(m)}">${ic('subir')} Subir un diagrama</a></div>

    ${titulo2('fusible', 'Cajas de fusibles')}
    ${tablas.length ? `<div class="lista">${tablas.map(t => {
      const nf = t.cajas.reduce((s, c) => s + c.fusibles.length, 0);
      return `<a class="item" href="#/t/${esc(t.id)}"><span class="tile amarillo" aria-hidden="true">${ic('fusible')}</span><div class="txt"><div class="tit">${esc(t.etiqueta)}</div><div class="det">${t.cajas.length} ${t.cajas.length === 1 ? 'caja' : 'cajas'} · ${nf} fusibles</div></div><span class="flecha">›</span></a>`;
    }).join('')}</div>
    <div class="aviso">El manual de un año o país distinto sirve de guía. Antes de cambiar un fusible, confírmalo con la tapa de la caja del auto.</div>`
    : `<div class="tarjeta"><p class="vacio">${tablasError ? 'Las tablas de fusibles no están cargadas en este equipo.' : 'Todavía no hay una tabla de fusibles de este modelo.'}</p>
       ${m.propio ? '' : `<p>${esc(MODELOS_NOTA.texto)}</p>`}</div>`}

    ${titulo2('esquema', 'Esquemas eléctricos')}
    ${tablas.length ? `<div class="lista" style="margin-bottom:8px">${tablas.map(t => `<a class="item destacado" href="#/d/${esc(t.id)}"><span class="tile azul" aria-hidden="true">${ic('esquema')}</span><div class="txt"><div class="tit">Distribución de fusibles</div><div class="det">${esc(t.etiqueta.split(' · ')[0])} · según su manual</div></div><span class="flecha">›</span></a>`).join('')}</div>` : ''}
    <div class="lista dos">${CIRCUITOS.map(c => itemCircuito(c, '#/esquema/' + esc(c.id), 'Circuito tipo')).join('')}</div>
    <p class="fuente">Son circuitos tipo: muestran cómo funciona cada sistema en cualquier auto. Los colores de cable y los pines de este modelo están en su manual de servicio, o se levantan midiendo el auto.</p>

    ${titulo2('lapiz', 'Circuitos levantados en el taller')}
    ${(() => { const ls = circuitosDe(m);
      return ls.length ? `<div class="lista">${ls.map(itemLevantado).join('')}</div>` : '<p class="vacio">Todavía no hay circuitos levantados de este modelo en este equipo.</p>'; })()}
    <div class="botones"><a class="boton" href="#/mis/nuevo?modelo=${slug(m)}">✏️ Levantar un circuito de este modelo</a></div>

    ${m.propio ? '' : `${titulo2('manual', 'Manual del propietario')}
    <div class="tarjeta">
      <p><span class="chip ${man.estado}">${esc(ESTADOS_MANUAL[man.estado])}</span></p>
      ${man.nota ? `<p>${esc(man.nota)}</p>` : ''}
      ${man.url ? `<div class="botones"><a class="boton" href="${esc(man.url)}" target="_blank" rel="noopener">Abrir manual oficial ↗</a></div>` : ''}
    </div>`}`;
}

// ----- tabla de fusibles -----
const estadoTabla = { id: null, q: '', amp: null };

function vistaTabla(id) {
  const t = (TABLAS || []).find(x => x.id === id);
  if (!t) return noEncontrado(tablasError ? 'Las tablas de fusibles no están cargadas en este equipo.' : undefined);
  const m = MODELOS_TOP.find(x => x.marca === t.marca && x.modelo === t.modelo);
  if (estadoTabla.id !== id) Object.assign(estadoTabla, { id, q: '', amp: null });
  const amps = [...new Set(t.cajas.flatMap(c => c.fusibles.map(f => f.amp)).filter(a => a !== undefined))].sort((a, b) => a - b);
  const hayIngles = t.cajas.some(c => c.fusibles.some(f => f.en));
  app.innerHTML = `
    <div class="migas"><a href="#/m/${slug(m)}">‹ ${esc(m.marca)} ${esc(m.modelo)}</a></div>
    <h1>${esc(t.etiqueta.split(' · ')[0])}</h1>
    <p class="sub">${esc(t.etiqueta.split(' · ').slice(1).join(' · '))}</p>
    <div class="aviso"><b>Manda la tapa de la caja.</b> Nunca pongas un fusible de más amperaje: si se vuelve a cortar, hay un corto o un consumo que buscar.${t.sinAmperajes ? ' <b>Este manual no da los amperajes:</b> se leen en la tapa o en el mismo fusible.' : ''}${hayIngles ? ' Los nombres de circuito están en inglés, como en el manual.' : ''}</div>
    <div class="filtros">
      <input class="buscador" id="qf" type="search" placeholder="Buscar: radio, freno, ventana, 15A…" value="${esc(estadoTabla.q)}" autocomplete="off" aria-label="Buscar fusible">
      ${amps.length > 1 ? `<div class="amps" role="group" aria-label="Filtrar por amperaje">
        <button data-amp="" class="${estadoTabla.amp === null ? 'si' : ''}">Todos</button>
        ${amps.map(a => `<button data-amp="${a}" class="${estadoTabla.amp === a ? 'si' : ''}">${colorFusible(a) ? `<i class="muestra" style="width:12px;height:12px;background:${colorFusible(a)}"></i>` : ''}${numCL(a)} A</button>`).join('')}
      </div>` : ''}
    </div>
    <div class="botones" style="margin:0 0 10px"><a class="boton claro" href="#/d/${esc(t.id)}">🗂️ Ver como diagrama</a></div>
    <div id="cajas"></div>
    <p class="fuente">Fuente: manual del propietario oficial${t.fuente.edicion ? ' — ' + esc(t.fuente.edicion) : ''}${t.fuente.mercado ? ' (' + esc(t.fuente.mercado) + ')' : ''}.
      ${t.fuente.url ? `<a href="${esc(t.fuente.url)}" target="_blank" rel="noopener">Ver el manual ↗</a>` : ''}</p>
    ${t.nota ? `<p class="fuente">${esc(t.nota)}</p>` : ''}`;

  const qf = document.getElementById('qf');
  qf.addEventListener('input', () => { estadoTabla.q = qf.value; pintarCajas(t); });
  app.querySelectorAll('.amps button').forEach(b => b.addEventListener('click', () => {
    estadoTabla.amp = b.dataset.amp === '' ? null : Number(b.dataset.amp);
    app.querySelectorAll('.amps button').forEach(x => x.classList.toggle('si', x === b));
    pintarCajas(t);
  }));
  pintarCajas(t);
}

function pintarCajas(t) {
  const q = norm(estadoTabla.q.trim());
  const qAmp = q.match(/^(\d+(?:[.,]\d+)?)\s*a$/); // "15a" o "7,5 a"
  const terminos = terminosBusqueda(q);
  const coincide = f => {
    if (estadoTabla.amp !== null && f.amp !== estadoTabla.amp && f.ampAlt !== estadoTabla.amp) return false;
    if (!q) return true;
    if (qAmp) return f.amp === Number(qAmp[1].replace(',', '.'));
    const texto = norm([f.pos, f.rotulo, f.circ, f.variante, f.nota, f.tipo].join(' '));
    return terminos.some(x => texto.includes(x));
  };
  let total = 0;
  const html = t.cajas.map(c => {
    const fs = c.fusibles.filter(coincide);
    const rs = qAmp ? [] : (c.reles || []).filter(r => !q || norm(r.pos + ' ' + (r.circ || '')).includes(q));
    total += fs.length;
    if (!fs.length && !rs.length) return '';
    return `<section class="caja"><h2>${esc(c.nombre)} <small>${fs.length} de ${c.fusibles.length}</small></h2>
      ${fs.map(f => filaFusible(f, qAmp ? '' : terminos)).join('')}
      ${rs.length && estadoTabla.amp === null ? `<h3 style="margin-top:12px">Relés</h3>${rs.map(r => `<div class="fus"><div class="izq"><div class="fusible-ic sin">R</div></div><div><div class="pos">${resaltar(r.pos, q)}</div><div class="circ">${r.circ ? resaltar(r.circ, q) : '<span class="vacio">Sin uso o sin descripción</span>'}</div></div></div>`).join('')}` : ''}
    </section>`;
  }).join('');
  document.getElementById('cajas').innerHTML = total || html ? html : `<p class="ninguno">Ningún fusible coincide con la búsqueda.</p>`;
}

function filaFusible(f, q) {
  const color = f.amp !== undefined && f.amp <= 40 ? colorFusible(f.amp) : null;
  const ampTexto = f.amp !== undefined ? numCL(f.amp) : (f.ampTxt || '—');
  const ic = f.amp !== undefined
    ? `<div class="fusible-ic" style="background:${color || '#78909c'}" title="${color ? 'Color de fusible de cuchilla' : 'Fusible grande: el color no sigue la tabla'}">${esc(ampTexto)}</div>`
    : `<div class="fusible-ic sin">${f.ampTxt ? esc(f.ampTxt) : '?'}</div>`;
  const meta = [
    f.amp !== undefined ? `<span class="chip">${esc(ampTexto)} A${f.ampAlt !== undefined ? ' o ' + numCL(f.ampAlt) + ' A' : ''}</span>` : '',
    f.tipo ? `<span class="chip">${esc(f.tipo)}</span>` : '',
    f.variante ? `<span class="chip oficial">${resaltar(f.variante, q)}</span>` : '',
  ].join('');
  return `<div class="fus"><div class="izq">${ic}</div><div>
    <div class="pos">${resaltar(f.pos, q)}${f.rotulo ? ` <span class="rot">${resaltar(f.rotulo, q)}</span>` : ''}</div>
    <div class="circ">${f.circ ? resaltar(f.circ, q) : '<span class="vacio">Sin uso o sin descripción en el manual</span>'}</div>
    ${meta ? `<div class="meta">${meta}</div>` : ''}
    ${f.nota ? `<div class="nota">${resaltar(f.nota, q)}</div>` : ''}
  </div></div>`;
}

// ----- biblioteca -----
const fuenteDe = x => x && x.fuente ? `<div class="fuente">${esc(x.fuente)}${x.confianza === 'verificar' ? ' · <b>por confirmar</b>' : ''}</div>` : '';

function vistaBiblioteca() {
  const porCat = Object.entries(CATEGORIAS).map(([k, nombre]) => ({ nombre, comps: COMPONENTES.filter(c => c.categoria === k) })).filter(g => g.comps.length);
  app.innerHTML = `
    <section class="hero chico"><p class="hero-eti">${ic('libro')} Biblioteca</p><h1>Diagnóstico para cualquier marca</h1>
    <p class="hero-sub">Circuitos tipo, cómo probar cada componente, valores de referencia y normas.</p></section>

    ${titulo2('esquema', 'Circuitos tipo y diagnóstico')}
    <a class="item destacado" href="#/esquema"><span class="tile azul" aria-hidden="true">${ic('esquema')}</span><div class="txt"><div class="tit">Esquema completo</div><div class="det">Los ${CIRCUITOS.length} circuitos en una hoja, con zoom y recorrido de la corriente</div></div><span class="flecha">›</span></a>
    <div style="height:8px"></div>
    <div class="lista dos">${CIRCUITOS.map(c => itemCircuito(c, '#/c/' + esc(c.id), c.diagnostico.length + ' pasos de diagnóstico')).join('')}</div>

    ${titulo2('medidor', 'Mediciones')}
    ${PRUEBAS.map(p => `<details class="tarjeta"><summary>${esc(p.nombre)}</summary>
      <p><b>Cómo se hace:</b> ${esc(p.comoSeHace)}</p><p><b>Para qué sirve:</b> ${esc(p.paraQueSirve)}</p>
      ${p.cuidado ? `<div class="aviso">${esc(p.cuidado)}</div>` : ''}</details>`).join('')}
    <details class="tarjeta"><summary>Valores de referencia</summary>
      ${VALORES_REFERENCIA.map(v => `<div style="margin-bottom:12px"><h3>${esc(v.nombre)}</h3><p><b>${esc(v.valor)}</b></p>${v.nota ? `<p class="fuente" style="font-size:.88rem">${esc(v.nota)}</p>` : ''}${(v.refs || []).length ? `<div class="fuente">Fuentes: ${v.refs.map((r, i) => `<a href="${esc(r)}" target="_blank" rel="noopener">${i + 1}</a>`).join(' · ')}</div>` : ''}</div>`).join('')}
    </details>
    <details class="tarjeta"><summary>Estado de carga de la batería (en reposo)</summary>
      <table class="tabla"><tr><th>Voltaje</th><th>Carga</th></tr>${CARGA_BATERIA.filas.map(f => `<tr><td>${esc(f.voltios)} V</td><td>${esc(f.carga)}</td></tr>`).join('')}</table>
      <p class="fuente" style="font-size:.88rem">${esc(CARGA_BATERIA.nota)}</p></details>

    ${titulo2('fusible', 'Componentes: cómo probarlos')}
    ${porCat.map(g => `<h3 style="margin-top:14px">${esc(g.nombre)}</h3>${g.comps.map(c => `<details class="tarjeta"><summary>${esc(c.nombre)}</summary>
      <p>${esc(c.desc)}</p>
      ${c.pines ? `<p><b>Pines:</b> ${c.pines.map(esc).join(' · ')}</p>` : ''}
      <p><b>Cómo probarlo</b></p><ul class="limpia">${c.comoProbar.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      ${c.fallasTipicas ? `<p><b>Fallas típicas</b></p><ul class="limpia">${c.fallasTipicas.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      ${c.nota ? `<div class="aviso">${esc(c.nota)}</div>` : ''}</details>`).join('')}`).join('')}

    ${titulo2('libro', 'Normas')}
    <details class="tarjeta"><summary>Fusibles: color y amperaje</summary>
      <table class="tabla"><tr><th></th><th>Amperaje</th><th>Color</th></tr>${FUSIBLES_CUCHILLA.map(f => `<tr><td><span class="muestra" style="background:${f.hex}"></span></td><td>${numCL(f.amperes)} A</td><td>${esc(f.color)}</td></tr>`).join('')}</table>
      <p class="fuente" style="font-size:.88rem">${esc(FUSIBLES_CUCHILLA[0].nota)}</p>${fuenteDe(FUSIBLES_CUCHILLA[0])}
      <h3 style="margin-top:12px">Tipos de fusible</h3><ul class="limpia">${TIPOS_FUSIBLE.map(t => `<li><b>${esc(t.nombre)}:</b> ${esc(t.desc)}</li>`).join('')}</ul></details>
    <details class="tarjeta"><summary>Colores de cable y sus abreviaturas</summary>
      <table class="tabla"><tr><th></th><th>Color</th><th>IEC</th><th>Alemán</th><th>Japonés</th></tr>${COLORES_CABLE.map(c => `<tr><td><span class="muestra" style="background:${c.hex}"></span></td><td>${esc(c.id)}</td><td>${esc(c.iec || '—')}</td><td>${esc(c.de || '—')}</td><td>${esc(c.jp || '—')}</td></tr>`).join('')}</table>
      <div class="aviso">${esc(COLORES_NOTA.texto)}</div><p class="fuente">${esc(COLORES_CABLE[0].nota)}</p></details>
    <details class="tarjeta"><summary>Bornes DIN 72552 (15, 30, 31, 50…)</summary>
      <table class="tabla"><tr><th>Borne</th><th>Significado</th></tr>${BORNES_DIN.map(b => `<tr><td><b>${esc(b.id)}</b></td><td><b>${esc(b.nombre)}.</b> ${esc(b.desc)}</td></tr>`).join('')}</table>${fuenteDe(BORNES_DIN[0])}</details>
    <details class="tarjeta"><summary>Calibre de cable: AWG y mm²</summary>
      <table class="tabla"><tr><th>AWG</th><th>mm²</th></tr>${CALIBRES_AWG.map(c => `<tr><td>${esc(c.awg)}</td><td>${numCL(c.mm2)}</td></tr>`).join('')}</table>
      <p class="fuente" style="font-size:.88rem">${esc(SECCIONES_METRICAS.nota)} Secciones habituales: ${SECCIONES_METRICAS.valores.map(numCL).join(' · ')} mm².</p>${fuenteDe(CALIBRES_AWG[0])}</details>
    <details class="tarjeta"><summary>Conector OBD-II (pines)</summary>
      <table class="tabla"><tr><th>Pin</th><th>Función</th></tr>${OBD2_PINES.map(p => `<tr><td><b>${p.pin}</b></td><td>${esc(p.funcion)}</td></tr>`).join('')}</table>
      <p class="fuente" style="font-size:.88rem">${esc(OBD2_NOTA.texto)}</p>${fuenteDe(OBD2_PINES[0])}</details>`;
}

// ----- circuito tipo -----
const estadoCircuito = { id: null, paso: 0, fallo: false, comp: null };

function vistaCircuito(id) {
  const c = CIRCUITOS.find(x => x.id === id);
  if (!c) return noEncontrado();
  if (estadoCircuito.id !== id) Object.assign(estadoCircuito, { id, paso: 0, fallo: false, comp: null });
  const nombreDe = ref => {
    const [cid, pin] = ref.split('.');
    const comp = c.componentes.find(x => x.id === cid);
    return `${esc(comp ? comp.nombre : cid)} <span class="chip">${esc(pin)}</span>`;
  };
  const rolNombre = { potencia: 'Potencia', mando: 'Mando (control)', masa: 'Masa' };
  app.innerHTML = `
    <div class="migas"><a href="#/biblioteca">‹ Biblioteca</a></div>
    <h1>${esc(c.nombre)}</h1>
    <p>${esc(c.desc)}</p>
    <div class="aviso">Es un circuito <b>tipo</b>: muestra cómo funciona en general. Los colores de cable, pines y fusibles cambian en cada modelo.</div>
    <div class="botones"><a class="boton" href="#/mis/nuevo?desde=${esc(c.id)}">✏️ Levantarlo en un auto</a></div>

    <h2>Esquema</h2>
    <p class="sub" style="margin-bottom:6px">Toca un cable para ver el recorrido de la corriente, o un componente para ver sus conexiones. <a href="#/esquema/${esc(c.id)}">Ver junto a los demás circuitos ›</a></p>
    <div id="visor"></div>
    <details class="tarjeta"><summary>Lista de conexiones</summary>
      ${c.conexiones.map(x => `<div class="cx"><span class="linea rol-${esc(x.rol)}" title="${esc(rolNombre[x.rol] || x.rol)}"></span>${nombreDe(x.desde)} → ${nombreDe(x.hasta)}</div>`).join('')}
    </details>

    <h2>Diagnóstico paso a paso</h2>
    <div id="diag"></div>

    ${(c.variantes || []).length ? `<h2>Variantes y ojo con</h2><div class="tarjeta"><ul class="limpia">${c.variantes.map(v => `<li>${esc(v)}</li>`).join('')}</ul></div>` : ''}`;

  crearVisor(document.getElementById('visor'), [c]);
  pintarDiagnostico(c);
}

function pintarDiagnostico(c) {
  const d = document.getElementById('diag');
  const { paso, fallo } = estadoCircuito;
  const total = c.diagnostico.length;
  if (paso >= total) {
    d.innerHTML = `<div class="tarjeta paso"><p class="hecho"><b>✓ Todos los pasos dieron bien.</b></p><p>Si la falla sigue, revisa las variantes de abajo: en autos recientes el circuito puede pasar por un módulo.</p><div class="botones"><button class="boton claro" data-acc="reiniciar">Empezar de nuevo</button></div></div>`;
  } else {
    const p = c.diagnostico[paso];
    const prueba = p.medir ? PRUEBAS.find(x => x.id === p.medir.prueba) : null;
    d.innerHTML = `<div class="tarjeta paso">
      <div class="num">Paso ${paso + 1} de ${total}</div>
      <h3 style="font-size:1.08rem;margin-top:4px">${esc(p.paso)}</h3>
      ${p.medir ? `<div class="medir"><div><b>Medir:</b> ${esc(prueba ? prueba.nombre : p.medir.prueba)}</div><div><b>Dónde:</b> ${esc(p.medir.punto)}</div>${p.medir.condicion ? `<div><b>Cómo:</b> ${esc(p.medir.condicion)}</div>` : ''}</div>` : ''}
      <p><b>Debería dar:</b> ${esc(p.esperado)}</p>
      ${fallo ? `<div class="aviso rojo"><b>Diagnóstico:</b> ${esc(p.siNo || 'Revisa este punto antes de seguir.')}</div>
        <div class="botones"><button class="boton claro" data-acc="seguir">Ya lo reparé, seguir</button><button class="boton claro" data-acc="reiniciar">Empezar de nuevo</button></div>`
      : `<div class="botones">${p.medir || p.siNo ? `<button class="boton ok" data-acc="bien">Está bien</button><button class="boton mal" data-acc="mal">No está bien</button>` : `<button class="boton" data-acc="bien">Siguiente</button>`}${paso > 0 ? `<button class="boton claro" data-acc="atras">‹ Atrás</button>` : ''}</div>`}
      ${prueba ? `<details style="margin-top:10px"><summary class="fuente" style="cursor:pointer">Cómo se mide: ${esc(prueba.nombre.toLowerCase())}</summary><p style="font-size:.9rem">${esc(prueba.comoSeHace)}</p>${prueba.cuidado ? `<p class="fuente" style="font-size:.86rem">${esc(prueba.cuidado)}</p>` : ''}</details>` : ''}
    </div>`;
  }
  d.querySelectorAll('[data-acc]').forEach(b => b.addEventListener('click', () => {
    const a = b.dataset.acc;
    if (a === 'bien' || a === 'seguir') Object.assign(estadoCircuito, { paso: estadoCircuito.paso + 1, fallo: false });
    else if (a === 'mal') estadoCircuito.fallo = true;
    else if (a === 'atras') Object.assign(estadoCircuito, { paso: Math.max(0, estadoCircuito.paso - 1), fallo: false });
    else if (a === 'reiniciar') Object.assign(estadoCircuito, { paso: 0, fallo: false });
    pintarDiagnostico(c);
  }));
}

function vistaEsquema(id) {
  const ci = CIRCUITOS.findIndex(c => c.id === id);
  app.innerHTML = `
    <div class="migas"><a href="#/biblioteca">‹ Biblioteca</a></div>
    <h1>Esquemas eléctricos</h1>
    <p class="sub">Circuitos tipo en una sola hoja, como en un manual de taller. Elige un circuito o toca un cable.</p>
    <div id="visor" class="visor-ancho"></div>`;
  crearVisor(document.getElementById('visor'), CIRCUITOS, { titulo: 'Circuitos tipo', circuito: ci >= 0 ? ci : null });
}

// ----- diagrama de distribución de fusibles -----
function vistaDistribucion(id) {
  const t = (TABLAS || []).find(x => x.id === id);
  if (!t) return noEncontrado(tablasError ? 'Las tablas de fusibles no están cargadas en este equipo.' : undefined);
  const m = MODELOS_TOP.find(x => x.marca === t.marca && x.modelo === t.modelo);
  app.innerHTML = `
    <div class="migas"><a href="#/m/${slug(m)}">‹ ${esc(m.marca)} ${esc(m.modelo)}</a> · <a href="#/t/${esc(t.id)}">Ver como lista</a></div>
    <h1>Distribución de fusibles</h1>
    <p class="sub">${esc(t.etiqueta)}</p>
    <div class="aviso">Armado con la tabla del manual del propietario: dice qué protege cada fusible, no los colores de cable ni de qué alimentación viene cada uno. <b>Manda la tapa de la caja.</b></div>
    <div id="dist"></div>
    ${t.nota ? `<p class="fuente">${esc(t.nota)}</p>` : ''}
    ${t.fuente.url ? `<p class="fuente"><a href="${esc(t.fuente.url)}" target="_blank" rel="noopener">Ver el manual ↗</a></p>` : ''}`;
  crearDistribucion(document.getElementById('dist'), t, { terminos: terminosBusqueda });
}

// ----- circuitos levantados -----
const fecha = iso => iso ? new Date(iso).toLocaleDateString('es-CL') : '';
function itemLevantado(c) {
  const v = c.vehiculo || {};
  const auto = [v.marca, v.modelo, v.anio].filter(Boolean).join(' ') || 'Vehículo sin indicar';
  return `<a class="item" href="#/mis/${esc(c.id)}">${v.marca ? insignia(v.marca) : `<span class="tile" aria-hidden="true">${ic('lapiz')}</span>`}<div class="txt"><div class="tit">${esc(c.nombre)}</div><div class="det">${esc(auto)} · ${c.componentes.length} componentes · ${c.conexiones.length} cables · ${esc(fecha(c.modificado))}</div></div><span class="flecha">›</span></a>`;
}
function itemDiagrama(d) {
  const n = d.archivos.length;
  return `<a class="item" href="#/diag/${esc(d.id)}">${insignia(d.marca)}<div class="txt"><div class="tit">${esc(d.titulo)}</div><div class="det">${esc([`${d.marca} ${d.modelo}`, d.anios, d.motor, `${n} ${n === 1 ? 'archivo' : 'archivos'}`, fecha(d.modificado)].filter(Boolean).join(' · '))}</div></div><span class="flecha">›</span></a>`;
}
function descargar(nombre, texto) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([texto], { type: 'application/json' }));
  a.download = nombre; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

function vistaMis() {
  const ls = listar(), ds = listarDiagramas();
  const cuenta = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
  app.innerHTML = `
    <section class="hero chico"><p class="hero-eti">${ic('lapiz')} Mi taller</p><h1>Diagramas y circuitos del taller</h1>
    <p class="hero-sub">Sube diagramas de cualquier vehículo, o levanta un circuito midiendo en el auto.</p>
    <div class="botones"><a class="boton acento" href="#/subir">${ic('subir')} Subir un diagrama</a><a class="boton claro" href="#/mis/nuevo">${ic('lapiz')} Levantar un circuito</a></div></section>
    ${titulo2('subir', 'Diagramas subidos', ds.length ? `<small>${ds.length}</small>` : '')}
    ${AVISO_SIN_GUARDAR()}
    ${ds.length ? `<div class="lista">${ds.map(itemDiagrama).join('')}</div>` : '<p class="vacio">Todavía no hay diagramas subidos en este equipo.</p>'}
    ${titulo2('lapiz', 'Circuitos levantados', ls.length ? `<small>${ls.length}</small>` : '')}
    ${ls.length ? `<div class="lista">${ls.map(itemLevantado).join('')}</div>` : '<p class="vacio">Todavía no hay circuitos levantados en este equipo.</p>'}
    ${titulo2('manual', 'Pasar a otro equipo')}
    <div class="tarjeta">
      <p>Todo se guarda solo en este equipo. Para tenerlo en otro celular o computador, guárdalo en un archivo, envíalo y ábrelo allá.</p>
      <div class="botones">
        <button type="button" class="boton claro" id="expd" ${ds.length ? '' : 'disabled'}>Guardar diagramas</button>
        <button type="button" class="boton claro" id="exp" ${ls.length ? '' : 'disabled'}>Guardar circuitos</button>
        <label class="boton claro">Abrir un archivo<input type="file" id="imp" accept=".json,application/json" hidden></label>
      </div>
    </div>`;
  const hoy = new Date().toISOString().slice(0, 10);
  document.getElementById('exp').addEventListener('click', () => descargar(`circuitos-taller-${hoy}.json`, exportar()));
  document.getElementById('expd').addEventListener('click', async ev => {
    const b = ev.currentTarget; b.disabled = true;
    try { descargar(`diagramas-taller-${hoy}.json`, await exportarDiagramas()); } catch (e) { alert('No se pudo crear el archivo: ' + e.message); }
    b.disabled = false;
  });
  document.getElementById('imp').addEventListener('change', async ev => {
    const campo = ev.target, f = campo.files[0]; if (!f) return;
    try {
      const texto = await f.text();
      let d; try { d = JSON.parse(texto); } catch { throw new Error('no es un archivo guardado desde esta app.'); }
      if (Array.isArray(d?.diagramas)) {
        const r = await importarDiagramas(d);
        alert(`Listo: ${cuenta(r.nuevos, 'diagrama nuevo', 'diagramas nuevos')} y ${cuenta(r.actualizados, 'actualizado', 'actualizados')}.${r.omitidos ? ` ${cuenta(r.omitidos, 'ya estaba', 'ya estaban')}.` : ''}${r.malos ? ` ${cuenta(r.malos, 'no se pudo leer', 'no se pudieron leer')}.` : ''}`);
      } else {
        const r = importar(texto);
        alert(`Listo: ${cuenta(r.nuevos, 'circuito nuevo', 'circuitos nuevos')} y ${cuenta(r.actualizados, 'actualizado', 'actualizados')}.`);
      }
      vistaMis();
    } catch (e) { alert('No se pudo abrir el archivo: ' + e.message); campo.value = ''; }
  });
}

// ----- diagramas subidos -----
const AVISO_SIN_GUARDAR = () => diagramasError ? '<div class="aviso rojo">Este navegador no permite guardar archivos (puede ser una ventana privada).</div>' : '';
function vistaSubir(q) {
  const m = q.get('modelo') ? todos().find(x => slug(x) === q.get('modelo')) : null;
  const inicial = m ? { marca: m.marca, modelo: m.modelo } : pendiente;
  pendiente = {};
  app.innerHTML = `
    <div class="migas"><a href="${m ? '#/m/' + slug(m) : '#/mis'}">‹ ${m ? esc(m.marca + ' ' + m.modelo) : 'Mi taller'}</a></div>
    <h1>Subir un diagrama</h1>
    <p class="sub">De cualquier vehículo. Si no está en la lista, se agrega al guardar.</p>
    ${AVISO_SIN_GUARDAR()}
    <div id="subida"></div>`;
  montarSubida(document.getElementById('subida'), { modelos: todos(), slug, inicial });
}
function vistaDiagrama(id, editar) {
  const d = obtenerDiagrama(id);
  if (!d) return noEncontrado('Ese diagrama no está en este equipo.');
  if (!editar) return montarDiagrama(app, d, { slug, insignia, itemLevantado, descargar, circuitos: listar().filter(c => c.diagrama === id) });
  app.innerHTML = `<div class="migas"><a href="#/diag/${esc(id)}">‹ Ver el diagrama</a></div><h1>Editar diagrama</h1><div id="subida"></div>`;
  montarSubida(document.getElementById('subida'), { modelos: todos(), slug, d });
}

function vistaNuevo(q) {
  const dg = q.get('diagrama') ? obtenerDiagrama(q.get('diagrama')) : null;
  if (q.get('diagrama') && !dg) return noEncontrado('Ese diagrama no está en este equipo.');
  const m = dg || (q.get('modelo') ? todos().find(x => slug(x) === q.get('modelo')) : null);
  const vehiculo = m ? { marca: m.marca, modelo: m.modelo, ...(dg ? { anio: /^\d{4}$/.test(dg.anios) ? dg.anios : '', vin: dg.vin } : {}) } : undefined;
  const desde = q.get('desde');
  if (desde) {
    if (desde !== 'blanco' && !CIRCUITOS.some(c => c.id === desde)) return noEncontrado();
    const c = crear({ desde: desde === 'blanco' ? null : desde, vehiculo, diagrama: dg?.id });
    location.replace('#/mis/' + c.id + '/editar');
    return;
  }
  const extra = dg ? '&diagrama=' + dg.id : m ? '&modelo=' + slug(m) : '';
  app.innerHTML = `
    <div class="migas"><a href="${dg ? '#/diag/' + dg.id : m ? '#/m/' + slug(m) : '#/mis'}">‹ ${dg ? esc(dg.titulo) : m ? esc(m.marca + ' ' + m.modelo) : 'Mi taller'}</a></div>
    <h1>${dg ? 'Armar un circuito' : 'Levantar un circuito'}</h1>
    <p class="sub">${m ? `Para el ${esc(m.marca + ' ' + m.modelo)}. ` : ''}Parte de un circuito tipo y corrígelo con ${dg ? 'el diagrama que subiste' : 'lo que mides en el auto'}, o empieza en blanco.</p>
    <div class="lista dos">
      <a class="item destacado" href="#/mis/nuevo?desde=blanco${extra}"><span class="tile" aria-hidden="true">${ic('lapiz')}</span><div class="txt"><div class="tit">En blanco</div><div class="det">Solo batería y masa</div></div><span class="flecha">›</span></a>
      ${CIRCUITOS.map(c => itemCircuito(c, `#/mis/nuevo?desde=${esc(c.id)}${extra}`, `${c.componentes.length} componentes · ${c.conexiones.length} cables`)).join('')}
    </div>`;
}

function vistaLevantado(id) {
  const c = obtener(id);
  if (!c) return noEncontrado('Ese circuito no está en este equipo.');
  const v = c.vehiculo || {};
  const m = v.marca && v.modelo ? todos().find(x => slug(x) === slug(v)) : null;
  const dg = c.diagrama ? obtenerDiagrama(c.diagrama) : null;
  const nombreDe = ref => { const [cid, pin] = ref.split('.'); const k = c.componentes.find(x => x.id === cid); return `${esc(k ? (k.codigo ? k.codigo + ' ' : '') + k.nombre : cid)} <span class="chip">${esc(pin)}</span>`; };
  if (estadoCircuito.id !== id) Object.assign(estadoCircuito, { id, paso: 0, fallo: false, comp: null });
  app.innerHTML = `
    <div class="migas"><a href="${m ? '#/m/' + slug(m) : '#/mis'}">‹ ${m ? esc(m.marca + ' ' + m.modelo) : 'Mi taller'}</a></div>
    <h1>${esc(c.nombre)}</h1>
    <p class="sub">${esc(cajetinDe(c)[0])}${v.vin ? ` · <span class="vin-txt">${esc(v.vin)}</span>` : ''} · ${c.diagrama ? 'armado desde un diagrama,' : 'levantado en el taller,'} ${esc(fecha(c.modificado))}</p>
    ${dg ? `<p><a href="#/diag/${esc(dg.id)}">Ver el diagrama original ›</a></p>` : ''}
    ${c.desc ? `<p>${esc(c.desc)}</p>` : ''}
    <div class="botones"><a class="boton" href="#/mis/${esc(c.id)}/editar">✏️ Editar</a>
      <button type="button" class="boton claro" id="exp1">Guardar en archivo</button>
      <button type="button" class="boton claro" id="dup">Duplicar</button>
      <button type="button" class="boton mal" id="borrar">Borrar</button></div>
    <h2>Esquema</h2>
    <div id="visor"></div>
    <details class="tarjeta"><summary>Lista de cables</summary>
      ${c.conexiones.map((x, i) => `<div class="cx"><span class="linea rol-${esc(x.rol)}"></span>${i + 1}. ${nombreDe(x.desde)} → ${nombreDe(x.hasta)}${textoCable(x) ? ` <b>${esc(textoCable(x))}</b>` : ''}${x.pinDesde || x.pinHasta ? ` <span class="fuente">pines ${esc((x.pinDesde || '?') + ' → ' + (x.pinHasta || '?'))}</span>` : ''}${x.nota ? ` <span class="fuente">${esc(x.nota)}</span>` : ''}</div>`).join('')}
    </details>
    ${c.diagnostico?.length ? `<h2>Diagnóstico paso a paso</h2><p class="fuente">Copiado del circuito tipo; compáralo con lo que levantaste.</p><div id="diag"></div>` : ''}
    ${(c.variantes || []).length ? `<h2>Variantes y ojo con</h2><div class="tarjeta"><ul class="limpia">${c.variantes.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}`;
  try { crearVisor(document.getElementById('visor'), [c], { titulo: c.nombre, cajetin: cajetinDe(c) }); }
  catch { document.getElementById('visor').innerHTML = '<p class="aviso rojo">El circuito tiene errores: ábrelo en el editor.</p>'; }
  if (c.diagnostico?.length) pintarDiagnostico(c);
  document.getElementById('exp1').addEventListener('click', () => descargar(`circuito-${c.id}.json`, exportar([c.id])));
  document.getElementById('dup').addEventListener('click', () => {
    const n = duplicar(c.id);
    if (n) location.hash = '#/mis/' + n.id + '/editar';
  });
  document.getElementById('borrar').addEventListener('click', () => {
    if (confirm(`¿Borrar "${c.nombre}" de este equipo? No se puede deshacer.`)) { borrar(c.id); location.hash = m ? '#/m/' + slug(m) : '#/mis'; }
  });
}

function vistaEditar(id) {
  const c = obtener(id);
  if (!c) return noEncontrado('Ese circuito no está en este equipo.');
  const dg = c.diagrama ? obtenerDiagrama(c.diagrama) : null;
  app.innerHTML = `
    <div class="migas"><a href="#/mis/${esc(c.id)}">‹ Ver el circuito</a></div>
    <h1>${dg ? 'Armar circuito' : 'Levantar circuito'}</h1>
    <p class="sub">${dg ? 'Copia los datos del diagrama. Lo que no se lea, déjalo sin anotar: no lo adivines.' : 'Anota lo que mides en el auto.'} Se guarda solo, a cada cambio.</p>
    ${dg ? `<details class="tarjeta original" open><summary>Diagrama original: ${esc(dg.titulo)}</summary><div id="original"></div></details>` : ''}
    <div id="editor"></div>
    <div class="botones"><a class="boton" href="#/mis/${esc(c.id)}">Listo</a></div>`;
  if (dg) montarArchivos(document.getElementById('original'), dg);
  montarEditor(document.getElementById('editor'), c);
}

function noEncontrado(msg) {
  app.innerHTML = `<h1>No encontrado</h1><p>${esc(msg || 'Esa página no existe.')}</p><p><a class="boton" href="#/">Ir a vehículos</a></p>`;
}

// ---------- rutas ----------
async function ruta() {
  await Promise.all([cargarTablas(), cargarDiagramas()]);
  soltarArchivos();
  const [h, qs] = (location.hash.replace(/^#/, '') || '/').split('?');
  const [, sec, arg, sub] = h.split('/');
  const seccion = ['biblioteca', 'c', 'esquema'].includes(sec) ? 'biblioteca' : ['mis', 'subir', 'diag'].includes(sec) ? 'mis' : 'vehiculos';
  document.querySelectorAll('.abajo a').forEach(a => a.classList.toggle('activa', a.dataset.sec === seccion));
  if (!sec) vistaInicio();
  else if (sec === 'm') vistaModelo(decodeURIComponent(arg || ''));
  else if (sec === 't') vistaTabla(decodeURIComponent(arg || ''));
  else if (sec === 'd') vistaDistribucion(decodeURIComponent(arg || ''));
  else if (sec === 'biblioteca') vistaBiblioteca();
  else if (sec === 'c') vistaCircuito(decodeURIComponent(arg || ''));
  else if (sec === 'esquema') vistaEsquema(decodeURIComponent(arg || ''));
  else if (sec === 'subir') vistaSubir(new URLSearchParams(qs || ''));
  else if (sec === 'diag') vistaDiagrama(decodeURIComponent(arg || ''), sub === 'editar');
  else if (sec === 'mis' && !arg) vistaMis();
  else if (sec === 'mis' && arg === 'nuevo') vistaNuevo(new URLSearchParams(qs || ''));
  else if (sec === 'mis' && sub === 'editar') vistaEditar(decodeURIComponent(arg));
  else if (sec === 'mis') vistaLevantado(decodeURIComponent(arg));
  else noEncontrado();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', ruta);
ruta();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
