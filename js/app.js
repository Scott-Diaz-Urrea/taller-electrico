// Taller Eléctrico — app (HTML + JS sin build). Rutas por #hash:
//   #/                 vehículos (buscador de los 50 modelos)
//   #/m/<slug>         ficha del modelo: manual y tablas de fusibles
//   #/codigos[/<cod>]  códigos de falla OBD2 (?auto=<slug> dentro de un vehículo)
//   #/t/<id>           una tabla de fusibles (con buscador y filtro por amperaje)
//   #/biblioteca       circuitos tipo, componentes, mediciones y normas
//   #/c/<id>           un circuito tipo con su diagnóstico paso a paso
//   #/d/<id>           diagrama de distribución de una tabla de fusibles
//   #/mis              circuitos levantados en el taller (guardados en el equipo)
//   #/mis/nuevo        levantar un circuito (en blanco o desde un circuito tipo)
//   #/mis/<id>         un circuito levantado; #/mis/<id>/editar lo edita
//   #/subir            subir un diagrama (PDF o fotos) de un vehículo nuevo o de la lista
//   #/diag/<id>        un diagrama subido; #/diag/<id>/editar cambia sus datos o páginas

import { MODELOS_TOP, ESTADOS_MANUAL } from '../conocimiento/modelos.js';
import { canonico } from '../conocimiento/alias-modelos.js';
import { textoExtremo, colorCable } from './conexiones-vista.js';
import { carpeta, iniciarCarpeta, elegirCarpeta, permitirCarpeta, completarDiagrama, abrirEnMemoria } from './carpeta.js';
import { CIRCUITOS } from '../conocimiento/circuitos.js';
import { esquemasDe, seArma } from '../conocimiento/circuitos-armados.js';
import { desempacar } from '../conocimiento/empaque.js';
import { enFacil } from '../conocimiento/autos/grand-i10-fusibles.js';
import { crearVisor, textoCable } from './diagrama.js';
import { crearVivo } from './vivo.js';
import { MODELOS_3D } from '../conocimiento/autos-3d.js';
import { cargarFotos } from './fotos-auto.js';
import { dondeEsta } from './piezas.js';
import { enOtroAnio, cambios, resumenAnios, sinComparar } from '../conocimiento/entre-anios.js';
import { tieneCajas, montarCajas, cajasDeCircuito, conPuestos } from './caja.js';
import { AUTOS, autoReal, motoresDe, elegirMotor, aniosDe, anioElegido, elegirAnio, anioDeMarca, conModulo, elegirModulo, tieneParejas, seVe, generalDe, circuitoPorId, autoDeCircuito, conCables, fallaDeCodigo } from '../conocimiento/autos.js';
import { caraConector, detallePin, cable, muestra, nombreColor } from './conector.js';
import { pasoEnDibujo } from '../conocimiento/simular.js';
import { esperar, aviso, cargando } from './avisos.js';
import { listar, obtener, crear, borrar, duplicar, exportar, importar } from './levantados.js';
import { cargarDiagramas, listarDiagramas, textoVersion, obtenerDiagrama, exportarDiagramas, importarDiagramas, diagramasError } from './diagramas.js';
import { leerVin, limpiarPatente, formatoPatente, mostrarPatente } from '../conocimiento/vin.js';
import { hayClave, consultarPatente, modeloDePatente } from './patentes.js';
import { lectorDisponible, abrirEscaner } from './escaner.js';
import { consultarNhtsa, cruzarModelo } from './nhtsa.js';
import { buscarConfirmado, confirmarLocal, quitarLocal, sugerirModelo } from '../conocimiento/vin-confirmados.js';
import { leerFoto } from './leer-foto.js';
import { crearHoja } from './hoja.js';
import { botonFoto, activarFotoCodigos } from './foto-codigos.js';
import { leerFicha, pareceFicha, modeloDeFicha, mismaMarca } from '../conocimiento/ficha.js';
import { cargarCodigos, obtenerCodigo, buscarCodigos, leerCodigos, circuitoDe, codigosDeCircuito, FRECUENTES } from '../conocimiento/codigos.js';
import { fichasDe, SECCIONES_FICHA, notaDe, guardarNota } from '../conocimiento/fichas.js';
import { exportarMediciones, importarMediciones, hayMediciones, montarResumenMediciones } from './mediciones-taller.js';
import { cargarClientes, listarAutos, buscarClientes, exportarClientes, importarClientes, marcarRespaldo } from './clientes.js';
import { vistaClientes, itemCliente, datosDeBusqueda, cambioNube } from './clientes-vista.js';
import { iniciarNube, conSesion } from './nube.js';
import { VIN_MODELOS } from '../conocimiento/vin-modelos.js';
import { COMPONENTES, CATEGORIAS } from '../conocimiento/componentes.js';
import { PRUEBAS, pruebaDe, CARGA_BATERIA, VALORES_REFERENCIA } from '../conocimiento/mediciones.js';
import { BORNES_DIN, COLORES_CABLE, COLORES_NOTA, FUSIBLES_CUCHILLA, TIPOS_FUSIBLE, CALIBRES_AWG, SECCIONES_METRICAS, OBD2_PINES, OBD2_NOTA } from '../conocimiento/normas.js';

const app = document.getElementById('app');

// ---------- utilidades ----------
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
// Marca y modelo con los nombres de la lista ("Mazda CX5" de LEMON es el "Mazda CX-5"),
// así los diagramas, circuitos y autos de clientes caen en el modelo correcto.
const canonicos = new Map();
const canon = v => { const k = (v?.marca ?? '') + '\u0001' + (v?.modelo ?? '') + '\u0001' + (v?.version ?? ''); if (!canonicos.has(k)) canonicos.set(k, canonico(v, MODELOS_TOP)); return canonicos.get(k); };
const slugs = new Map(); // canon devuelve siempre el mismo objeto para el mismo auto
const slug = m => { const c = canon(m); let s = slugs.get(c); if (s === undefined) slugs.set(c, s = norm(c.marca + '-' + c.modelo).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')); return s; };
const numCL = n => String(n).replace('.', ',');
const SEGMENTOS = { propio: 'Agregados en el taller', pasajeros: 'Autos de pasajeros', suv: 'SUV', camioneta: 'Camionetas', comercial: 'Comerciales' };

// Íconos de línea propios (SVG), para no depender de cómo cada sistema dibuja los emoji.
const ICONO = {
  abs: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 4v2M12 18v2M4 12h2M18 12h2"/>',
  airbag: '<circle cx="12" cy="7" r="3"/><path d="M6 21v-3a6 6 0 0 1 12 0v3M9 14h6"/>',
  aire: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/>',
  red: '<circle cx="5" cy="12" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 12h5M12 12l5-5M12 12l5 5"/>',
  audio: '<path d="M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
  candado: '<rect x="5" y="11" width="14" height="10" rx="1.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  masa: '<path d="M12 3v9M5 12h14M7.5 15.5h9M10 19h4"/>',
  motor: '<path d="M4 10h3l2-3h6v3h3l2 2v5h-2v2H7l-3-3z"/><path d="M10 7V5h4"/>',
  limpia: '<path d="M3 18a9 9 0 0 1 18 0M12 18 6 9"/><circle cx="12" cy="18" r="1.2"/>',
  rayo: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  esquema: '<path d="M4 6h5v4H4zM15 14h5v4h-5zM9 8h4v8h2M6.5 10v6"/><circle cx="6.5" cy="17.5" r="1.5"/>',
  libro: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5M8 7h7"/>',
  lapiz: '<path d="m4 20 4-1 11-11-3-3L5 16zM14 6l3 3"/>',
  fusible: '<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M10 3v5M14 3v5M9 12h6M9 16h6"/>',
  auto: '<path d="M5 16V11l2-5h10l2 5v5M3 16h18v3h-3v-1H6v1H3zM5 11h14"/><circle cx="7.5" cy="13.5" r="1"/><circle cx="16.5" cy="13.5" r="1"/>',
  manual: '<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5"/>',
  medidor: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8v5H8zM10 16h.01M14 16h.01M12 12l2-3"/>',
  subir: '<path d="M12 16V4M7 9l5-5 5 5M4 15v5h16v-5"/>',
  lista: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
  falla: '<path d="M12 3 2.5 20h19zM12 10v4M12 17h.01"/>',
  ayuda: '<path d="M12 3v3M5.6 5.6l2.1 2.1M3 12h3M18 12h3M16.3 7.7l2.1-2.1M9 17a5 5 0 1 1 6 0v2H9zM10 22h4"/>',
  luces_posicion: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.800V15h7v-1.200A6 6 0 0 0 12 3z"/>', neblineros: '<path d="M13 5c-5 0-8 3-8 7s3 7 8 7c1.300-4.500 1.300-9.500 0-14zM16 8l5 1.500M16.500 12l5 1.500M16 16l5 1.500M19 6v13"/>', desempanador: '<path d="M3 6h18l-2 12H5zM8 9c2 2-2 4 0 6M12 9c2 2-2 4 0 6M16 9c2 2-2 4 0 6"/>',
  toma_12v: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.500"/><path d="M12 11.900v.2"/>', encendido: '<path d="M10 3h4v5h-4zM9 8h6v5H9zM10.500 13h3v4h-3zM12 17v2M9.500 21h5"/>', sonda_oxigeno: '<path d="M12 3v5M8.500 8h7v4h-7zM10 12h4v7a2 2 0 0 1-4 0zM12 15v2"/>',
  precalentamiento: '<path d="M10 3h4v5h-4zM11 8h2v7h-2zM12 15v5M6 17c-1.500-2 1.500-3 0-5M18 17c1.500-2-1.500-3 0-5"/>', ventilador_interior: '<circle cx="12" cy="12" r="2"/><path d="M12 10c0-4 1-7 4-6s1 5-2.500 6.500M13.700 13c3.500 2 5.500 4.500 3 6.500s-4.700-2-4.700-5.500M10.300 13c-3.500 2-6.500 2.300-7-.800s4.500-3.200 7.300-1.200"/>', direccion_electrica: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.500"/><path d="M3.500 10.500 9.500 12M20.500 10.500 14.500 12M12 14.500V21"/>',
  asiento_calefaccionado: '<path d="M6 4c2 0 3 1 3 3l1 7h6a2 2 0 0 1 2 2v2H9c-1.500 0-2.500-1-2.700-2.500L5 6zM13 11c-1.200-1.500 1.200-2.500 0-4M17 11c-1.200-1.500 1.200-2.500 0-4"/>', luz_interior: '<path d="M4 6h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM8 16l-1.500 4M12 16v4M16 16l1.500 4"/>',
  radio: '<rect x="3" y="7" width="18" height="12" rx="2"/><circle cx="8" cy="13" r="2.500"/><path d="M13 11h5M13 15h5M7 7l9-4"/>', limpialuneta: '<path d="M4 5h16l1 11H3zM12 16 7 8M9 20h6M12 16v4"/>', espejos_calefaccionados: '<path d="M4 6h13a3 3 0 0 1 3 3v4a5 5 0 0 1-5 5H8a4 4 0 0 1-4-4zM9 9c1.500 1.500-1.500 3 0 5M13 9c1.500 1.500-1.500 3 0 5"/>',
  neblinero_trasero: '<path d="M13 5a7 7 0 0 1 0 14c-2-4-2-10 0-14zM10 8H4M9.300 12H3M10 16H4M5.500 6.500c1.500 4-1.500 7 0 11"/>', camara_retroceso: '<rect x="3" y="5" width="18" height="12" rx="2"/><circle cx="12" cy="11" r="3"/><path d="M8 20h8"/>', sensores_estacionamiento: '<path d="M4 6v12M8 8.500c1.500 2 1.500 5 0 7M12 6.500c2.500 3 2.500 8 0 11M16 4.500c3.500 4 3.500 11 0 15"/>',
  tablero_instrumentos: '<path d="M3 17a9 9 0 0 1 18 0zM12 17l4-5M6.500 14.500l1 .500M12 10.500v1M17.500 14.500l-1 .500"/>', asiento_electrico: '<path d="M7 4c2 0 3 1 3 3l1 6h5a2 2 0 0 1 2 2v1h-8c-1.500 0-2.500-1-2.700-2.500L6 6zM6 20h12M8.500 18 6 20l2.500 2M15.500 18l2.500 2-2.500 2"/>', espejos_electricos: '<path d="M4 6h13a3 3 0 0 1 3 3v4a5 5 0 0 1-5 5H8a4 4 0 0 1-4-4zM11 8.500v7M9 10.500l2-2 2 2M9 13.500l2 2 2-2"/>',
  lavaparabrisas: '<path d="M3 16C6 9 18 9 21 16zM12 9V5M9 6c0-2-2-3-3-3M15 6c0-2 2-3 3-3M8 6v1M16 6v1"/>', lavafaros: '<path d="M10 7a6 6 0 0 1 0 12c-2-3-2-9 0-12zM18 9l-2 1M19 13h-2M18 17l-2-1M5 4c2 0 4 1 5 3M5 1v0"/>', alarma: '<path d="M7 17v-5a5 5 0 0 1 10 0v5zM5 20h14M12 4V2M4.500 7 3 6M19.500 7 21 6"/>', caja_automatica: '<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M10 7v10M10 7h2.500a2 2 0 0 1 0 4H10M15.500 15v2"/>',
  toma_remolque: '<rect x="9" y="6" width="12" height="9" rx="1"/><circle cx="14" cy="17" r="2"/><path d="M9 13H3M3 11v4"/>', bomba_vacio: '<circle cx="12" cy="12" r="7"/><path d="M12 5V2M19 12h3M9 12h6M12 15l-3-3 3-3"/>', calefactor_ptc: '<rect x="4" y="13" width="16" height="7" rx="1"/><path d="M8 13v7M12 13v7M16 13v7M8 10c-1.500-2 1.500-3 0-6M12 10c-1.500-2 1.500-3 0-6M16 10c-1.500-2 1.500-3 0-6"/>', portalon_electrico: '<path d="M3 18V9l4-4h7M14 5l7-2M3 18h11V9M17 13V7m-2 2 2-2 2 2"/>',
  techo_corredizo: '<path d="M2 17c2-6 5-9 10-9s8 3 10 9M8 8.800 9 5h7M13 5l3-2M13 5l3 2"/>', bomba_agua: '<circle cx="12" cy="13" r="6"/><path d="M12 7V3M18 13h4M12 10c-1.500 2-2 2.800-2 3.800a2 2 0 0 0 4 0c0-1-.5-1.800-2-3.800z"/>', luces_diurnas: '<path d="M3 8c6-2 12-1 18 3v3c-6 2-12 2-18 0zM6 12c4 1 8 1 11 .500M7 18v2M12 18v2M17 18v2"/>', freno_mano_electrico: '<circle cx="12" cy="12" r="6"/><path d="M4.500 6a10 10 0 0 0 0 12M19.500 6a10 10 0 0 1 0 12M10.500 15V9h2a1.700 1.700 0 0 1 0 3.500h-2"/>',
  sensor_5v: '<path d="M4 16a8 8 0 0 1 16 0M12 16l4-5M4 19h16"/>', sensor_temperatura: '<path d="M10 4a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0zM12 9v7M17 6h3M17 10h2"/>',
  luces_freno: '<circle cx="12" cy="12" r="5"/><path d="M5.5 5.5a9.2 9.2 0 0 0 0 13M18.5 5.5a9.2 9.2 0 0 1 0 13M12 9.5v3M12 14.8h.01"/>',
  partida: '<circle cx="8" cy="15" r="4"/><path d="m11 12 8-8M16 7l3 3M13.5 9.5l2 2"/>',
  carga: '<rect x="3" y="7" width="18" height="12" rx="1"/><path d="M6 7V4.5h3V7M15 7V4.5h3V7M6.5 12.5h4M13.5 12.5h4M15.5 10.5v4"/>',
  electroventilador: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="1.6"/><path d="M12 10.4c-2-2-1.500-5 .5-5.400 2 .4 1.500 3.400-.5 5.400M13.600 12c2-2 5-1.500 5.400.5-.4 2-3.400 1.500-5.400-.5M12 13.600c2 2 1.500 5-.5 5.400-2-.4-1.500-3.400.5-5.400M10.400 12c-2 2-5 1.500-5.400-.5.4-2 3.400-1.500 5.400.5"/>',
  bocina: '<path d="M4 9.5v5h3.500L14 19V5L7.500 9.500zM17 9a4.500 4.500 0 0 1 0 6M19.300 6.500a8 8 0 0 1 0 11"/>',
  faros: '<path d="M13 5c-5 0-8 3-8 7s3 7 8 7c1.300-4.500 1.300-9.500 0-14zM16.500 7.500H21M17 12h4.500M16.500 16.500H21"/>',
  alzavidrios: '<path d="M4 20V11l6-7h10v16zM4 12h16M12 16h4"/>',
  bomba_combustible: '<path d="M5 20V5a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v15M3.500 20h12M7.500 7.500h4v3.500h-4zM14 12h2v5a1.500 1.500 0 0 0 3 0V9l-3-3"/>',
  intermitentes: '<path d="M10 7v3H4M10 17v-3M3 12l7-6v3.500M3 12l7 6v-3.500M14 9.500V6l7 6-7 6v-3.500"/>',
  aire_acondicionado: '<path d="M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.500 4.500 12 7l2.500-2.500M9.500 19.500 12 17l2.500 2.500"/>',
  retroceso: '<path d="M9 7 4 12l5 5M4 12h11a5 5 0 0 1 5 5v1"/>',
  inyectores: '<path d="M9 3h6v5l-1 2v5l-2 3-2-3v-5L9 8zM9 6h6M12 20v1.500M8.500 19.500l-.7 1.300M15.500 19.500l.7 1.300"/>',
  cliente: '<circle cx="12" cy="8" r="4"/><path d="M4 21c.5-5 3.500-7 8-7s7.500 2 8 7"/>',
  buscar: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 5 5"/>',
  codigo: '<path d="M4 7h16l-2 10H6zM8 10.5h.01M11 10.5h.01M14 10.5h.01M17 10.5h-.5M9.500 13.700h.01M12 13.700h.01M14.500 13.700h.01"/>',
  camara: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
};
// Ícono y color por familia de sistema, para reconocer la hoja sin leer (energía rojo, motor naranja,
// luces amarillo, clima azul, seguridad morado, carrocería verde, redes e instrumentos gris).
const FAMILIAS = [
  [/partida|arranque|carga|bateri|distribuci|fusible|masa|tierra|alimentaci/, '#c62828', t => /masa|tierra/.test(t) ? 'masa' : /fusible|distribuci/.test(t) ? 'fusible' : /carga/.test(t) ? 'carga' : 'partida'],
  [/motor|inyecci|encendido|ecu|ecm|pcm|computador|combustible|transmisi|caja|cambio|acelerador|emision/, '#c77700', t => /inyec|combust/.test(t) ? 'inyectores' : 'motor'],
  [/luz|luces|faro|foco|ilumina|intermitent|direccional|retroceso|freno de estac|stop|neblin/, '#a68b00', t => /intermitent|direccional/.test(t) ? 'intermitentes' : /retroceso/.test(t) ? 'retroceso' : 'faros'],
  [/aire|clima|calefac|ventilador|enfriamiento|refrigera/, '#1d5b94', t => /ventilador|enfriamiento|refrigera/.test(t) ? 'electroventilador' : 'aire'],
  [/abs|freno|airbag|srs|sujeci|alarma|inmoviliz|antirrobo|tracci|estabilidad|bolsa/, '#6a1b9a', t => /airbag|srs|sujeci|bolsa/.test(t) ? 'airbag' : /alarma|inmoviliz|antirrobo/.test(t) ? 'candado' : 'abs'],
  [/alzavidrio|ventana|vidrio|cierre|puerta|espejo|limpia|lava|bocina|claxon|asiento|techo|maleta|portal|carrocer|bcm/, '#1f6f36', t => /alzavidrio|ventana|vidrio/.test(t) ? 'alzavidrios' : /limpia|lava/.test(t) ? 'limpia' : /bocina|claxon/.test(t) ? 'bocina' : /cierre|puerta/.test(t) ? 'candado' : 'auto'],
  [/red|can\b|datos|comunicaci|tablero|instrumento|testigo|audio|radio|navega|camara|parlante/, '#37474f', t => /audio|radio|parlante/.test(t) ? 'audio' : /tablero|instrumento|testigo/.test(t) ? 'medidor' : 'red'],
];
function visualSistema(texto) {
  const t = norm(texto || '');
  for (const [re, color, icono] of FAMILIAS) if (re.test(t)) return { color, icono: icono(t) };
  return { color: '#5a5a55', icono: 'manual' };
}
// Insignia con las iniciales de la marca (no se usan logos de las marcas: son marcas registradas).
const COLORES_MARCA = ['#9f0102', '#1d5b94', '#1f6f36', '#6a1b9a', '#c77700', '#37474f', '#00796b', '#5d4037'];
// Logos que el taller agregue en icons/marcas/<marca>.png|.svg|.webp (lista.json la arma publicar-app.bat).
let LOGOS = new Map();
async function cargarLogos() {
  try { const r = await fetch('icons/marcas/lista.json'); if (r.ok) LOGOS = new Map((await r.json()).map(f => [norm(f.replace(/\.[a-z]+$/i, '')).replace(/[^a-z0-9]/g, ''), f])); } catch { LOGOS = new Map(); }
}
function monograma(marca) {
  const logo = LOGOS.get(norm(marca).replace(/[^a-z0-9]/g, ''));
  if (logo) return `<img class="monograma logo-marca" src="icons/marcas/${encodeURIComponent(logo)}" alt="" loading="lazy">`;
  const p = String(marca || '').split(/[\s/-]+/).filter(Boolean), ini = (p.length > 1 && p[1].length > 1 ? p[0][0] + p[1][0] : (p[0] || '?').slice(0, 2)).toUpperCase();
  const n = [...String(marca)].reduce((a, c) => a + c.charCodeAt(0), 0);
  return `<span class="monograma" style="--m:${COLORES_MARCA[n % COLORES_MARCA.length]}" aria-hidden="true">${esc(ini)}</span>`;
}
Object.assign(ICONO, { limpiaparabrisas: ICONO.limpia, cierre_central: ICONO.candado, alimentacion_ecu: ICONO.motor, red_can: ICONO.red });
const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICONO[n] || ''}</g></svg>`;
const itemCircuito = (c, href, det) => `<a class="item" href="${href}">${ic(ICONO[c.base || c.id] ? c.base || c.id : 'esquema')}<div class="txt"><div class="tit">${esc(c.nombre)}</div><div class="det">${esc(det)}</div></div></a>`;
// Botón grande: una acción por fila, con el mismo aspecto en toda la app.
const grande = (href, icono, titulo, det, clase = '') => `<a class="grande ${clase}" href="${href}">${ic(icono)}<span><b>${titulo}</b>${det ? `<small>${det}</small>` : ''}</span></a>`;

// Franja de título de cada pantalla. volver: [dirección, texto]
const banda = ({ volver, titulo, sub = '', abajo = '' }) => `<header class="banda">${volver ? `<div class="migas"><a href="${volver[0]}">‹ ${volver[1]}</a></div>` : ''}<h1>${titulo}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}${abajo}</header>`;
// La misma franja para todo lo de un vehículo: siempre se ve cuál es y se cambia de sección sin volver.
function bandaAuto(m, ver) {
  recordarAuto(m);
  const PEST = { ficha: 'Ficha', fusibles: 'Fusibles', falla: 'Diagnóstico', diagramas: 'Diagramas' };
  return `<header class="banda con-pestanas"><div class="migas"><a href="#/">‹ Vehículos</a></div><h1 class="con-logo">${monograma(m.marca)}<span>${esc(m.marca + ' ' + m.modelo)}</span></h1><p class="sub">${esc([rangoAnios(m), resumenAuto(m)].filter(Boolean).join(' · '))}</p>
    <nav class="pestanas-auto" aria-label="Secciones del vehículo">${Object.entries(PEST).map(([k, t]) => `<a href="#/m/${slug(m)}/${k}" class="${k === ver ? 'si' : ''}" ${k === ver ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav></header>${codigoPendiente && !/^#\/codigos|^#\/c\//.test(location.hash) ? `<div class="grandes">${grande(urlCodigo(codigoPendiente, m), 'codigo', `Ver ${esc(codigoPendiente)} en este vehículo`, 'Fusible, circuito y dónde medir', 'principal')}</div>` : ''}`;
}
const subtitulo = (href, texto, titulo) => `<div class="migas"><a href="${href}">‹ ${texto}</a></div><h2 class="grande-2">${titulo}</h2>`;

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
  ['precalentamiento', 'bujias de precalentamiento', 'bujias incandescentes', 'glow plug', 'glow'],
  ['direccion asistida', 'direccion electrica', 'servodireccion', 'eps', 'mdps', 'power steering'],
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
    const r = await fetch('datos/fusibles.json');
    if (!r.ok) throw new Error(r.status);
    TABLAS = enFacil(desempacar(await r.json()));
  } catch { TABLAS = []; tablasError = true; }
  return TABLAS;
}
// Vehículos que no están en la lista de la app: salen de los diagramas subidos y de los
// circuitos levantados en este equipo, así no hay que registrarlos aparte.
// El catálogo (datos/catalogo.json) es la lista liviana de los modelos que tienen diagramas en la
// carpeta de OneDrive: solo marca, modelo, años y versiones, sin ningún diagrama. Así la página publicada
// muestra todas las marcas y modelos aunque los PDF estén en OneDrive (pedido del usuario 2026-12-20).
let CATALOGO = [];
// Los demás modelos que circulan en Chile y no tienen diagramas (datos/modelos-chile.json, lo arma
// herramientas/modelos-chile.py), y los que son el mismo auto que uno de la carpeta con otro nombre.
let SIN_DIAGRAMAS = [], IGUALES = [];
let indice = null, indiceDe = null;
const enCatalogo = m => {
  if (indiceDe !== CATALOGO) { indiceDe = CATALOGO; indice = new Map(); for (const x of CATALOGO) { const s = slug(canon(x)); if (!indice.has(s)) indice.set(s, x); } }
  return indice.get(slug(m)) || null;
};
async function cargarCatalogo() {
  try { const r = await fetch('datos/catalogo.json'); if (r.ok) CATALOGO = (await r.json()).modelos || []; } catch { CATALOGO = []; }
  try {
    const r = await fetch('datos/modelos-chile.json'); if (!r.ok) return;
    const d = await r.json();
    SIN_DIAGRAMAS = Object.entries(d.modelos || {}).flatMap(([marca, ms]) => ms.map(modelo => ({ marca, modelo })));
    IGUALES = d.iguales || [];
  } catch { SIN_DIAGRAMAS = []; IGUALES = []; }
}
function modelosPropios() {
  const vistos = new Set(MODELOS_TOP.map(slug)), propios = [];
  for (const v of [...listarDiagramas(), ...listar().map(c => c.vehiculo || {}), ...listarAutos(), ...CATALOGO]) {
    if (!v.marca || !v.modelo) continue;
    const c = canon(v);
    if (vistos.has(slug(v)) || vistos.has(slug(c))) continue;
    vistos.add(slug(v)); vistos.add(slug(c));
    const k = enCatalogo(c);
    propios.push({ marca: c.marca, modelo: c.modelo, segmento: k ? 'onedrive' : 'propio', propio: !k, enOneDrive: !!k, anios: k ? Object.keys(k.anios).map(Number).filter(Boolean) : [], manual: { estado: 'no_hallado' } });
  }
  for (const v of SIN_DIAGRAMAS) {
    const c = canon(v), s = slug(v);
    if (vistos.has(s)) continue;
    vistos.add(s);
    propios.push({ marca: c.marca, modelo: c.modelo, segmento: 'chile', propio: false, enOneDrive: false, anios: [], manual: { estado: 'no_hallado' } });
  }
  return propios;
}
// Aviso en Diagramas cuando el modelo tiene diagramas en OneDrive que este equipo todavía no ha abierto.
function avisoOneDrive(m, hay) {
  const k = enCatalogo(m); if (!k || hay) return '';
  const as = Object.keys(k.anios).sort(), rango = as.length > 1 ? `${as[0]} a ${as[as.length - 1]}` : as[0];
  const donde = carpeta.estado === 'no-soportado' ? 'Toca <b>Abrir un auto desde OneDrive</b> y elige' : 'Arriba, elige la carpeta de diagramas o abre';
  return `<div class="aviso"><b>${k.n.toLocaleString('es-CL')} diagramas de este modelo en OneDrive</b> (años ${esc(rango)}). ${donde} <b>Diagramas taller › ${esc(k.marca)} › ${esc(k.modelo)} › año</b>.</div>`;
}
// todos: lo que la app reconoce (VIN, ficha, clientes). conDiagramas: lo que se muestra en marcas y buscador
// (pedido del usuario 2026-12-21): diagramas en OneDrive o en el equipo, circuitos del taller o esquemas armados.
const todos = () => [...modelosPropios(), ...MODELOS_TOP];
function conDiagramas(modelos) {
  const con = new Set([...CATALOGO.map(x => canon(x)), ...listarDiagramas(), ...listar().map(c => c.vehiculo || {}).filter(v => v.marca && v.modelo), ...(TABLAS || []).filter(t => seArma(t))].map(slug));
  return modelos.filter(m => con.has(slug(m)));
}
// Esquemas que dibuja la app con los fusibles del manual oficial (conocimiento/circuitos-armados.js)
const armadosDe = m => tablasDe(m).filter(t => seArma(t));
const tercero = t => t?.fuente?.tercero; // sitio de donde salió la tabla, cuando no es el de la marca
const versionTabla = t => t.etiqueta.split(' · ')[0];
// Autos con pines y colores conocidos (conocimiento/autos/): sus circuitos van primero, y después el conector del computador.
// Un mismo auto con dos motores: el selector va arriba de todo lo que cambia. href: a dónde lleva cada motor.
const selectorMotor = (a, href, ayuda) => { const l = motoresDe(a.slug); return l.length < 2 ? '' : `<div class="motor-de"><b id="motor-de">Motor</b><nav class="segmentos" aria-labelledby="motor-de">${l.map(x => `<a href="${esc(href(x))}" class="${x === a ? 'si' : ''}" ${x === a ? 'aria-current="true"' : ''}>${esc(x.etiqueta)}</a>`).join('')}</nav>${ayuda ? `<p>${esc(a.cualTengo)}</p>` : ''}</div>`; };
// El año del auto, igual que el motor: cambia el dibujo, los colores, los pines y las pruebas.
const selectorAnio = (a, ayuda) => { const l = aniosDe(a.slug), va = anioElegido(a.slug); return l.length < 2 ? '' : `<div class="motor-de anio-de"><b id="anio-de">Año</b><nav class="segmentos" aria-labelledby="anio-de">${l.map(x => `<a href="${esc(conAnio(x))}" class="${x.id === a.anio.id ? 'si' : ''}" ${x.id === a.anio.id ? 'aria-current="true"' : ''}>${esc(x.etiqueta)}</a>`).join('')}</nav>${va ? '' : `<p class="aviso">Elige el año de tu auto: cambian cables y pines. Se está mostrando ${esc(a.anio.etiqueta)}.</p>`}${ayuda ? `<p>${esc(a.anio.aviso)}${l[l.length - 1].hasta < new Date().getFullYear() ? ` Desde ${l[l.length - 1].hasta + 1} es otra generación, con otros diagramas.` : ''}</p>` : ''}</div>`; };
// Con o sin módulo de carrocería: mismo auto, otro cableado de luces y cierre. Se reconoce contando los cables del botón de emergencia.
const selectorModulo = (a, href, ayuda) => { if (!tieneParejas(a)) return ''; const va = conModulo(a.slug); return `<div class="motor-de modulo-de"><b id="modulo-de">Botón de emergencia</b><nav class="segmentos" aria-labelledby="modulo-de">${[[0, '8 cables'], [1, '4 cables']].map(([n, t]) => `<a href="${esc(href(n))}" class="${va === !!n ? 'si' : ''}" ${va === !!n ? 'aria-current="true"' : ''}>${t}</a>`).join('')}</nav><p>${va ? 'Con cuatro cables el auto trae módulo de carrocería: la caja del panel alimenta las luces directo.' : 'Con ocho cables el auto no trae módulo de carrocería: las luces van con relés y destellador.'}${ayuda ? ' Cambian los dibujos de luces, cierre y alarma.' : ''}</p></div>`; };
const conParam = (k, v) => { const [r, q = ''] = location.hash.split('?'), p = new URLSearchParams(q); p.set(k, v); return `${r}?${p}`; };
const conAnio = x => { const [r, q = ''] = location.hash.split('?'), p = new URLSearchParams(q); p.set('anio', x.desde); return `${r}?${p}`; };
const estadoAnio = (a, c) => c.estado ? `<p class="${/^(si|igual)$/.test(c.estado.nivel) ? 'sub' : 'aviso'} estado-anio"><b>${esc(a.anio.etiqueta)}.</b> ${esc(c.estado.txt)}</p>` : '';
// Qué cambia en el mismo circuito en el otro grupo de años. Cada fila lleva al punto en el dibujo.
const terminal = (q, x) => `<span class="ea-l"><i>${esc(x.anio.etiqueta)}</i>${q ? `<b>${esc(q.conector)}, pin ${esc(q.pin)}</b>${q.cables.map(([a, f]) => `<span>${muestra(a, f)} ${esc(nombreColor(a, f))}</span>`).join('')}` : '<span>No sale en este circuito</span>'}</span>`;
function entreAnios(a, c) {
  const o = enOtroAnio(AUTOS, a, c); if (!o || (o.c && sinComparar(c, o.c))) return ''; const otro = o.auto.anio.etiqueta;
  if (o.similar) return `<p class="sub">En ${esc(otro)} se usa otro dibujo: <a href="#/c/${o.similar.id}?auto=${a.slug}&anio=${o.auto.anio.desde}">${esc(o.similar.nombre)}</a>.</p>`;
  if (!o.c) return `<p class="sub">Este dibujo es solo de ${esc(a.anio.etiqueta)}: de ${esc(otro)} no hay lámina de este sistema.</p>`;
  const x = cambios(c, o.c), n = x.filas.length + x.soloAqui.length + x.soloAlla.length, parte = [c, o.c].some(z => z.estado?.nivel === 'parte');
  if (!n) return parte ? '' : `<p class="sub">En ${esc(otro)} este circuito es igual: mismos pines y colores.</p>`;
  const solo = (l, e) => l.length ? `<p><b>Solo en ${esc(e)}:</b> ${esc(l.join(', '))}.</p>` : '';
  return `<details class="tarjeta entre-anios"><summary>Qué cambia con ${esc(otro)} · ${n}</summary>${solo(x.soloAqui, a.anio.etiqueta)}${solo(x.soloAlla, otro)}<ul>${x.filas.map(f => `<li>${f.ref ? `<button type="button" data-ir="${esc(f.ref)}">` : '<div>'}<strong>${esc(f.nombre)}</strong>${terminal(f.aqui, a)}${terminal(f.alla, o.auto)}${f.ref ? '</button>' : '</div>'}</li>`).join('')}</ul>${parte ? '<p class="fuente">Hay cables por comprobar en este circuito: puede haber más diferencias.</p>' : ''}</details>`;
}
// Cómo reconocer el año mirando el auto, y qué sistemas cambian.
function resumenDeAnios(m, a) {
  const l = aniosDe(a.slug).filter(x => x.foto); if (l.length < 2) return ''; const r = resumenAnios(AUTOS, a), n18 = r.cambian.filter(x => x.solo18), otros = r.cambian.filter(x => !x.solo18), enl = c => `<a href="#/c/${c.id}?auto=${slug(m)}&t=${a.tabla}">${esc(c.nombre)}</a>`;
  return `<details class="tarjeta entre-anios"><summary>¿De qué año es? Cómo reconocerlo</summary><div class="ea-fotos">${l.map(x => `<figure><img src="${esc(x.foto)}" alt="Frente y cola del ${esc(m.modelo)} ${esc(x.etiqueta)}" loading="lazy" width="560" height="680"><figcaption><b>${esc(x.etiqueta)}</b>${esc(x.sena)}</figcaption></figure>`).join('')}</div>${a.dudaAnio ? `<p>${esc(a.dudaAnio)}</p>` : ''}
    <h3>Sistemas que cambian</h3><ul class="ea-sis">${otros.map(x => `<li>${enl(x.c)} <small>${x.n} ${x.n === 1 ? 'diferencia' : 'diferencias'}</small></li>`).join('')}</ul>${n18.length ? `<p>En ${n18.length} sistemas más solo cambia el color del cable del pin 18 del computador.</p>` : ''}${[[r.soloAqui, a], [r.soloAlla, r.otro]].map(([l, x]) => l.length ? `<p><b>Solo con lámina de ${esc(x.anio.etiqueta)}:</b> ${esc(l.map(c => c.nombre.toLowerCase()).join(', '))}.</p>` : '').join('')}</details>`;
}
// enlace al mismo sistema en el otro cableado, sin salir de la pantalla
const conModuloEn = (c, n) => { const [r, q = ''] = location.hash.split('?'), p = new URLSearchParams(q), id = !!c.modulo === !!n ? c.id : c.pareja; p.delete('ver'); p.set('modulo', n); return `${r.replace(/^(#\/(?:c|viaje)\/).*/, `$1${id}`)}?${p}`; };
const POR_VER = { parte: ' · confirmado en parte', no: ' · por confirmar en estos años' };
const conMotor = x => { const [r, q = ''] = location.hash.split('?'), p = new URLSearchParams(q); p.set('motor', x.id); return `${r}?${p}`; };
// sin códigos de enchufe: los pines del computador que usa el circuito, o sus fusibles
function subtituloPorPines(c) {
  const p = [...new Set(c.conexiones.flatMap(x => [x.desde, x.hasta]).filter(r => /^ecu\.\d/.test(r) && !['ecu.4', 'ecu.47', 'ecu.94'].includes(r)).map(r => +r.slice(4)))].sort((x, y) => x - y);
  return p.length ? 'Computador: pines ' + p.join(', ') : 'Fusibles ' + c.componentes.filter(k => k.tipo === 'fusible').map(k => k.codigo).join(', ');
}
const listaReal = (m, a) => `<h2 class="grande-2">${a.version ? `${esc(a.version)}, con sus pines y colores` : `Con los pines${a.sinColor ? '' : ' y colores'} de este auto`}</h2>${a.limite ? `<p class="aviso">${esc(a.limite)}</p>` : ''}${selectorAnio(a, true)}${resumenDeAnios(m, a)}${selectorMotor(a, conMotor, true)}${selectorModulo(a, n => conParam('modulo', n), true)}<p class="sub">Mueve los mandos, simula fallas y toca cualquier punto para ver su pin${a.sinColor ? '' : ' y su cable'}.</p>
  <div class="lista dos">${a.circuitos.filter(c => seVe(a, c)).map(c => itemCircuito(c, `#/c/${c.id}?auto=${slug(m)}&t=${a.tabla}`, (c.componentes.filter(k => k.conector && k.tipo !== 'computador').map(k => k.conector).filter((x, i, l) => l.indexOf(x) === i).join(' · ') || (a.sinCara ? subtituloPorPines(c) : a.sinColor ? 'Computador: pines ' + [...new Set(c.conexiones.flatMap(x => [x.desde, x.hasta]).filter(r => /^ecu\.\d/.test(r) && !['ecu.3', 'ecu.18', 'ecu.30'].includes(r)).map(r => +r.slice(4)))].sort((x, y) => x - y).join(', ') : 'Fusibles, relé y masas')) + (c.respaldo?.no ? ` · ${c.respaldo.no} ${c.respaldo.no === 1 ? 'cable' : 'cables'} por comprobar` : c.respaldo ? '' : POR_VER[c.estado?.nivel] || ''))).join('')}</div><p class="aviso">${esc(a.aviso)}</p>`;
const seccionConector = (m, a) => `<h2 class="grande-2">Conector del computador</h2>${a.sinCara ? '<p class="sub">Qué hace cada pin y qué debe marcar. Los números que no aparecen no figuran en el esquema.</p>' : `<p class="sub">${a.conector ? esc(a.conector) + ', 94' : 'Son 94'} pines. Toca un pin para ver qué hace y a dónde va.</p>
  <section class="tarjeta cn-caja" data-auto="${slug(m)}"><div class="cn-scroll">${caraConector(a)}</div><div class="cn-det" aria-live="polite"><p class="sub">Los pines en gris no se usan o no figuran en el esquema.</p></div></section>`}
  <details class="tarjeta"${a.sinCara ? ' open' : ''}><summary>Lista de pines</summary><table class="tabla cn-t"><tr><th>Pin</th>${a.sinColor ? '' : '<th>Cable</th>'}<th>Qué hace</th></tr>${Object.entries(a.pines).map(([n, p]) => `<tr><td><b>${n}</b></td>${a.sinColor ? '' : `<td>${cable(p[0])}</td>`}<td>${esc(p[1])}<small>${esc(p[2])}${a.niveles[n] ? '. Debe marcar: ' + esc(a.niveles[n]) : ''}</small></td></tr>`).join('')}</table></details>`;
const verPin = ev => { const p = ev.target.closest?.('.cn-caja [data-pin]'); if (!p) return; const caja = p.closest('.cn-caja'), a = autoReal(caja.dataset.auto); caja.querySelectorAll('.cn-p.si').forEach(x => x.classList.remove('si')); p.classList.add('si'); caja.querySelector('.cn-det').innerHTML = detallePin(a, p.dataset.pin, caja.dataset.auto, a.tabla); return true; };
document.addEventListener('click', verPin);
document.addEventListener('keydown', ev => { if ((ev.key === 'Enter' || ev.key === ' ') && verPin(ev)) ev.preventDefault(); });
const cuantosCircuitos = m => { const a = autoReal(slug(m)); return Math.max(...armadosDe(m).map(t => esquemasDe(t).filter(e => !a?.reemplaza[e.id]).length)) + (a?.circuitos.filter(c => seVe(a, c)).length || 0); };
function seccionArmados(m) {
  const ts = armadosDe(m), real = autoReal(slug(m)); if (!ts.length) return '';
  const deTabla = (t, xs) => `<div class="lista dos">${xs.map(e => itemCircuito(e.tipo, `#/c/${e.id}?auto=${slug(m)}&t=${esc(t.id)}`, e.fusibles.slice(0, 2).map(textoFusible).join(' · '))).join('')}</div>`;
  if (real) {
    // las tablas de otra generación van aparte: sus fusibles no son los de este auto
    const suyas = ts.some(t => t.id === real.tabla) ? ts.filter(t => t.id === real.tabla) : ts, ajenas = ts.filter(t => !suyas.includes(t));
    const otros = suyas.flatMap(t => esquemasDe(t).filter(e => !real.reemplaza[e.id]).map(e => itemCircuito(e.tipo, `#/c/${e.id}?auto=${slug(m)}&t=${esc(t.id)}`, e.fusibles.slice(0, 2).map(textoFusible).join(' · ')))).join('');
    return listaReal(m, real) + seccionConector(m, real) + (otros && `<h2 class="grande-2">Otros circuitos, con sus fusibles</h2><p class="sub">Recorrido general con el fusible de este auto. Todavía sin pines ni colores: confírmalos en el auto.</p><div class="lista dos">${otros}</div>`) + (ajenas.length ? `<h2 class="grande-2">Otra generación</h2>${ajenas.map(t => `<details class="tarjeta"><summary>${esc(versionTabla(t))} · ${esquemasDe(t).length} circuitos</summary><p class="sub">Recorrido general con sus fusibles, sin pines ni colores.</p>${deTabla(t, esquemasDe(t))}</details>`).join('')}` : '');
  }
  return `<h2 class="grande-2">Circuitos con sus fusibles</h2>
    <p class="sub">Recorrido general con el número, el amperaje y la caja de cada fusible según la tabla de esa versión. No indican colores de cables ni pines: confírmalos en el auto.</p>
    ${ts.map(t => { const xs = esquemasDe(t), lista = deTabla(t, xs);
      return ts.length > 1 ? `<details class="tarjeta"><summary>${esc(versionTabla(t))} · ${xs.length} circuitos</summary>${lista}</details>` : `<h3>${esc(versionTabla(t))}</h3>${lista}`; }).join('')}`;
}
const textoFusible = f => { const a = f.amp ?? f.ampTxt; return `${/^(\d|[A-Z]{1,3}\d)/.test(f.pos) ? 'Fusible ' : ''}${f.pos}${f.rotulo ? ' ' + f.rotulo : ''}${a !== undefined ? `, ${String(a).replace('.', ',')} A` : ''}`; };
const diagramasDe = m => listarDiagramas().filter(d => slug(d) === slug(m));
const circuitosDe = m => listar().filter(c => c.vehiculo?.marca && c.vehiculo.modelo && slug(c.vehiculo) === slug(m));
let pendiente = {}; // datos del auto buscado que se llevan al formulario sin ponerlos en la dirección

const tablasDe = m => (TABLAS || []).filter(t => t.marca === m.marca && t.modelo === m.modelo);
// Años que cubre una tabla de fusibles según su etiqueta: "(2014-2017)", "(desde 2024)", "(2018)", "(generación actual)".
// null = no se sabe. Sirve para no mostrar la tabla de otra generación como si fuera la del auto.
function aniosTabla(t) {
  const x = /\(([^)]*)\)/.exec(t.etiqueta || '')?.[1] || '';
  let r;
  if ((r = /^(\d{4})\s*-\s*(\d{4})$/.exec(x))) return [+r[1], +r[2]];
  if ((r = /^desde (\d{4})$/.exec(x))) return [+r[1], 9999];
  if ((r = /^(\d{4})$/.exec(x))) return [+r[1] - 4, +r[1] + 4];
  if (/generación actual/.test(x)) return [2010, 9999];
  return null;
}
// Años de los diagramas de este auto que están abiertos (OneDrive, carpeta o guardados).
const aniosAbiertos = ds => [...new Set(ds.flatMap(d => String(d.anios || '').match(/\d{4}/g) || []).map(Number))];
const otraGeneracion = (t, anios) => { const r = aniosTabla(t); return !!(r && anios.length && anios.every(a => a < r[0] || a > r[1])); };

// Últimos autos abiertos en este equipo, para retomar el trabajo.
const CLAVE_RECIENTES = 'taller_recientes_v1';
function recientes() {
  try { const l = JSON.parse(localStorage.getItem(CLAVE_RECIENTES) || '[]'); return (Array.isArray(l) ? l : []).map(x => todos().find(m => slug(m) === x)).filter(Boolean); } catch { return []; }
}
function recordarAuto(m) {
  try { localStorage.setItem(CLAVE_RECIENTES, JSON.stringify([slug(m), ...recientes().map(slug).filter(x => x !== slug(m))].slice(0, 6))); } catch { /* sin espacio: no es grave */ }
}

// ---------- vistas ----------
let busquedaInicio = '';

// Guía breve para quien abre la app por primera vez; se cierra una vez y no vuelve.
const CLAVE_BIENVENIDA = 'taller_bienvenida_v1';
function bienvenida() {
  try { if (localStorage.getItem(CLAVE_BIENVENIDA)) return ''; } catch { return ''; }
  const paso = (n, t, d) => `<li><b class="num">${n}</b><span><b>${t}</b><small>${d}</small></span></li>`;
  return `<section class="tarjeta bienvenida" id="bienvenida"><h2 class="sin-margen">Cómo se usa</h2>
    <ol class="pasos-inicio">${paso(1, 'Busca el vehículo', 'Escribe el modelo, la patente del cliente o el VIN, o fotografía la ficha.')}${paso(2, 'Diagnostica', 'Escribe el código del escáner o elige el sistema que falla y sigue las pruebas con el tester.')}${paso(3, 'Abre el diagrama', 'Elige el año, la versión y el sistema. Los fusibles y la ficha técnica están en el mismo vehículo.')}</ol>
    <div class="botones"><button type="button" class="boton" id="cerrar-bienvenida">Entendido</button></div></section>`;
}
function vistaInicio() {
  const TODOS = todos(), MODELOS = conDiagramas(TODOS), ult = recientes();
  app.innerHTML = `
    <header class="banda"><h1>Buscar vehículo</h1>
      <div class="buscar" id="ficha">
        <div class="fila-busqueda">${ic('buscar')}
          <input class="buscador" id="q" type="search" placeholder="Modelo, patente, cliente o código" value="${esc(busquedaInicio)}" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Buscar por modelo, patente, cliente, VIN o código de falla">
          <button type="button" class="boton-camara" id="escanear" hidden aria-label="Leer VIN con la cámara" title="Leer VIN con la cámara">${ic('camara')}</button>
        </div>
        <label class="boton amarillo">${ic('camara')} Fotografiar la ficha<input type="file" data-foto accept="image/*"></label>
      </div></header>
    <nav class="atajos" id="atajos" aria-label="Accesos directos">${[['#/codigos', 'codigo', 'Código del escáner'], ['#/c/partida', 'partida', 'No arranca'], ['#/c/carga', 'carga', 'Batería o carga'], ['#/biblioteca/circuitos', 'esquema', 'Circuitos en vivo']].map(([h, i, t]) => `<a href="${h}">${ic(i)}<b>${t}</b></a>`).join('')}</nav>
    <p id="foto-estado" role="status"></p>
    ${tarjetaInicioCarpeta()}
    <div id="res"></div>
    <div id="accesos">
      ${bienvenida()}
      ${codigoPendiente ? `<p class="aviso">Elige el vehículo para ver <b>${esc(codigoPendiente)}</b> con sus fusibles. <button type="button" class="enlace" id="soltar-codigo">Dejarlo</button></p>` : ''}
      ${ult.length ? `<h2 class="sin-margen">Últimos vehículos</h2><div class="recientes">${ult.map(m => `<section class="auto"><a class="auto-nombre" href="#/m/${slug(m)}">${monograma(m.marca)}<b>${esc(m.marca + ' ' + m.modelo)}</b><small>${esc(resumenAuto(m))}</small></a>
        <div class="auto-ir">${[['fusibles', 'Fusibles'], ['falla', 'Diagnóstico'], ['diagramas', 'Diagramas']].map(([k, t]) => `<a href="#/m/${slug(m)}/${k}">${t}</a>`).join('')}</div></section>`).join('')}</div>` : ''}
      <h2 ${ult.length ? '' : 'class="sin-margen"'}>Por marca</h2>
      <div class="marcas" id="por-marca">${[...new Set(MODELOS.map(m => m.marca))].sort((a, b) => a.localeCompare(b)).map(x => `<button type="button" data-marca-lista="${esc(x)}">${monograma(x)}<span class="marca-nombre">${esc(x)}<small>${(n => `${n} ${n === 1 ? 'modelo' : 'modelos'}`)(MODELOS.filter(m => m.marca === x).length)}</small></span></button>`).join('')}</div>
    </div>
    <details class="desplegable" id="pegar"><summary>Dónde está el VIN o pegar el texto de la ficha</summary>
      <p>El VIN figura en el padrón, en la base del parabrisas (lado del conductor) y en la etiqueta del marco de la puerta.</p>
      <label class="campo">Texto de la ficha<textarea id="texto-ficha" rows="4" placeholder="Marca: HYUNDAI&#10;Modelo: ACCENT RB GL CRDI 1.6&#10;Año: 2020&#10;N° Chasis/VIN: …"></textarea></label></details>`;
  document.getElementById('cerrar-bienvenida')?.addEventListener('click', () => { try { localStorage.setItem(CLAVE_BIENVENIDA, '1'); } catch { /* sin almacenamiento */ } document.getElementById('bienvenida').remove(); q.focus(); });
  document.getElementById('por-marca').addEventListener('click', ev => {
    const b = ev.target.closest('[data-marca-lista]'); if (!b) return;
    q.value = b.dataset.marcaLista; pintar(); window.scrollTo(0, 0);
  });
  document.getElementById('soltar-codigo')?.addEventListener('click', ev => { codigoPendiente = ''; ev.target.parentElement.remove(); });
  const q = document.getElementById('q');
  const pintar = () => {
    busquedaInicio = q.value;
    const res = document.getElementById('res');
    document.getElementById('accesos').hidden = document.getElementById('atajos').hidden = !!q.value.trim();
    const crudo = q.value.trim();
    const limpio = limpiarPatente(crudo);
    const pareceVin = limpio.length >= 15 && limpio.length <= 18 && /\d/.test(limpio) && /^[A-Z0-9]+$/.test(limpio);
    const suyos = crudo.length >= 3 && conSesion() ? buscarClientes(crudo, false) : [];
    const deClientes = suyos.length ? `<h2 class="sin-margen">${suyos.length === 1 ? 'Cliente del taller' : 'Clientes del taller'}</h2><div class="lista">${suyos.slice(0, 5).map(c => itemCliente(c, ic)).join('')}</div>${suyos.length > 5 ? `<p><a href="#/clientes">Ver todos en Clientes ›</a></p>` : ''}` : '';
    if (pareceVin) {
      const r = leerVin(crudo);
      res.innerHTML = deClientes + tarjetaVin(r);
      if (r.valido) pintarNhtsa(r, () => q.value.trim() === crudo);
      return;
    }
    const cods = leerCodigos(crudo);
    if (cods.length) {
      busquedaCodigo = crudo;
      res.innerHTML = `<div class="grandes">${grande('#/codigos', 'codigo', cods.length > 1 ? `Ver ${cods.length} códigos OBD2` : 'Código ' + esc(cods[0]), 'Significado y qué revisar')}</div>`;
      return;
    }
    // "mazda 3", "cx5" y "bt50" encuentran Mazda3, CX-5 y BT-50: se compara también sin espacios ni guiones
    const junto = x => norm(x).replace(/[^a-z0-9]/g, ''), tj = junto(crudo);
    const coincide = (marca, modelo) => norm(marca + ' ' + modelo).includes(norm(crudo)) || (tj.length > 1 && (junto(modelo).includes(tj) || junto(marca + modelo).startsWith(tj)));
    const esModelo = tj.length > 1 && TODOS.some(m => m.modelo.split('/').some(x => junto(x) === tj)); // BT50 y CS15 también tienen forma de patente
    if (formatoPatente(limpio) && !esModelo) {
      res.innerHTML = deClientes || `<div class="tarjeta"><h3>La patente <span class="patente">${esc(mostrarPatente(limpio))}</span> no está registrada</h3>
        <div id="de-patente" role="status">${hayClave() ? '<p class="cargando">Buscando la marca y el modelo…</p>' : '<p>Registra al cliente y su vehículo para guardar el historial de servicios. Para identificar el modelo, usa el VIN del padrón.</p>'}</div>
        <div class="botones"><a class="boton acento" href="#/clientes/nuevo" data-registrar>Registrar cliente</a></div></div>`;
      if (!deClientes && hayClave()) pintarPatente(limpio);
      return;
    }
    // Parece un VIN al que le faltan caracteres (de 11 a 16, letras y números, sin espacios)
    const casiVin = limpio.length >= 11 && limpio.length <= 16 && !/\s/.test(crudo.trim()) && /\d/.test(limpio) && /[A-Z]/.test(limpio) && /^[A-Z0-9]+$/.test(limpio);
    if (casiVin) {
      res.innerHTML = `<div class="aviso">Parece un VIN incompleto: tiene ${limpio.length} caracteres y un VIN tiene 17 (faltan ${17 - limpio.length}). Cópialo completo del padrón o de la base del parabrisas, o usa <b>Fotografiar la ficha</b>.</div>`;
      return;
    }
    const t = norm(crudo);
    const porNombre = (a, b) => (a.marca + a.modelo).localeCompare(b.marca + b.modelo);
    if (!t) { res.innerHTML = ''; return; }
    // el nombre exacto de una marca muestra solo esa marca
    const deMarca = MODELOS.filter(m => norm(m.marca) === t).sort(porNombre);
    const lista = deMarca.length ? deMarca : MODELOS.filter(m => coincide(m.marca, m.modelo)).sort(porNombre);
    const iguales = IGUALES.filter(x => (deMarca.length ? norm(x.marca) === t : coincide(x.marca, x.nombre)) && modeloIgual(x, MODELOS));
    const total = lista.length + iguales.length;
    res.innerHTML = total ? `${deClientes}<div class="res-cab${deClientes ? ' otra' : ''}"><h2>${total} ${total === 1 ? 'modelo' : 'modelos'}</h2><button type="button" class="enlace" data-limpiar>Limpiar búsqueda</button></div><div class="lista">${iguales.map(x => itemIgual(x, MODELOS)).join('')}${lista.map(itemModelo).join('')}</div>`
      : deClientes || sinDiagramas(TODOS.filter(m => norm(m.marca) === t || coincide(m.marca, m.modelo)).sort((a, b) => a.modelo.length - b.modelo.length || !!b.nivel - !!a.nivel), t) || `<p class="ninguno">No hay modelos ni clientes que coincidan con la búsqueda.</p><div class="grandes">${grande('#/subir', 'subir', 'Agregar un vehículo', 'Se crea al subir su primer diagrama')}</div>`;
  };
  // Se espera a que termine de escribir: cada patente gasta una consulta del día.
  let espera = 0, dePatente = null;
  const pintarPatente = p => {
    dePatente = null; clearTimeout(espera);
    espera = setTimeout(async () => {
      if (limpiarPatente(q.value) !== p) return;
      const r = await consultarPatente(p), caja = document.getElementById('de-patente');
      if (!caja || limpiarPatente(q.value) !== p) return;
      if (!r.ok) { caja.innerHTML = `<p class="aviso">${esc(r.error)}</p>`; return; }
      if (!r.encontrada) { caja.innerHTML = `<p>No aparece en el Registro Civil${r.corte ? ` (datos hasta ${esc(r.corte)})` : ''}. Revisa las letras, o usa el VIN del padrón si el auto es nuevo.</p>`; return; }
      const m = modeloDePatente(r, TODOS), visible = m && MODELOS.includes(m);
      dePatente = { patente: p, marca: m?.marca || r.marca, modelo: m?.modelo || r.modelo, motor: m ? r.modelo : '', anio: String(r.anio) };
      caja.innerHTML = `<dl class="datos"><dt>Marca</dt><dd>${esc(r.marca)}</dd><dt>Modelo</dt><dd>${esc(r.modelo)}</dd><dt>Año</dt><dd>${esc(r.anio || 'Sin dato')}</dd></dl>
        ${visible ? `<div class="lista">${itemModelo(m)}</div>` : `<p class="aviso">${esc(m ? m.marca + ' ' + m.modelo : r.marca + ' ' + r.modelo)} todavía no tiene diagramas en la app.</p>`}
        <p class="fuente">Según el Registro Civil${r.corte ? `, datos hasta ${esc(r.corte)}` : ''}, por patenteschile.cl. Confirma el año y el motor con el padrón.</p>`;
    }, 600);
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
    document.getElementById('accesos').hidden = true;
    if (!f.marca && !f.modelo && !f.vin && !foto) { res.innerHTML = '<p class="ninguno">No encontramos la marca, el modelo ni el VIN en ese texto.</p>'; return; }
    const v = f.vin ? leerVin(f.vin) : null;
    const marca = f.marca || v?.fabricante?.marca || '';
    let m = f.modelo ? modeloDeFicha([...todos(), ...IGUALES.map(x => ({ marca: x.marca, modelo: x.nombre, igual: x }))], marca, f.modelo) : null;
    if (m?.igual) m = modeloIgual(m.igual) || null;
    const conf = v?.valido ? buscarConfirmado(v.vin) : null;
    // la ficha es la prueba del modelo: se recuerda para los próximos VIN iguales
    const marcaOk = !v?.fabricante || mismaMarca(v.fabricante.marca, marca);
    const recordar = !!(m && v?.valido && marcaOk && !conf && (!foto || foto.ok));
    if (recordar) confirmarLocal(v.vin, m.marca, m.modelo);
    const choca = conf && m && slug(conf) !== slug(m);
    fichaVista = { marca: m?.marca || marca, modelo: m?.modelo || f.modelo.slice(0, 40), anios: f.anio, motor: m ? f.modelo.slice(0, 40) : '', vin: f.vin };
    if (/^\d{4}$/.test(f.anio)) anioDeMarca(fichaVista.marca, f.anio);
    res.innerHTML = `<div class="tarjeta">
        <h3>${esc([marca, f.modelo, f.anio].filter(Boolean).join(' ') || 'Vehículo sin marca ni modelo')}</h3>
        ${foto && !foto.ok ? `<div id="foto-ficha"></div>
          <label class="campo">VIN leído de la foto<input id="foto-vin" class="vin-txt" value="${esc(f.vin)}" maxlength="20" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="No se pudo leer: escríbelo"></label>
          ${foto.dudas.length && f.vin.length === 17 ? `<p class="vin-dudas" aria-label="Caracteres dudosos del VIN">${[...f.vin].map((x, i) => foto.dudas.includes(i) ? `<mark>${esc(x)}</mark>` : esc(x)).join('')}</p><p class="fuente">En amarillo, lo que el lector no vio claro. Puede haber errores sin marcar: revisa todo.</p>` : ''}
          <p class="aviso"><b>Compáralo letra por letra con la foto.</b> El lector a veces confunde B con 8, S con 5, G con 6 y Z con 2.</p>
          <div class="botones"><button type="button" class="boton acento" data-vin-ok ${v?.valido ? '' : 'disabled'}>El VIN coincide con la foto</button></div>`
          : f.vin ? `<p class="vin-txt">${esc(f.vin)}</p>${foto ? '<p class="ok-txt">VIN comparado con la foto.</p>' : ''}` : ''}
        ${v && !v.valido ? `<p class="aviso">El VIN tiene un error: ${esc(v.errores.join(' '))}</p>` : ''}
        ${v?.valido && !marcaOk ? `<p class="aviso">El VIN es de ${esc(v.fabricante.marca)} y la ficha dice ${esc(marca)}. Revisa los datos antes de seguir.</p>` : ''}
        ${v?.valido && f.anio && v.anios.length && !v.anios.includes(+f.anio) ? `<p class="aviso">La ficha dice ${esc(f.anio)} y el VIN indica año modelo ${v.anios[0]}. Puede ser normal por un año de diferencia; si es más, revisa los datos.</p>` : ''}
        ${choca ? `<p class="aviso">Antes se confirmó este tipo de VIN como ${esc(conf.marca)} ${esc(conf.modelo)}. Revisa cuál es el correcto.</p>` : ''}
        ${m ? `<div class="lista">${itemModelo(m)}</div>${recordar ? '<p class="ok-txt">Modelo registrado: los próximos VIN iguales se reconocerán automáticamente.</p>' : ''}`
          : f.modelo ? '<p>Ese modelo no está en la lista. Puedes agregarlo subiendo un diagrama.</p>' : '<p>No se leyó el modelo. Corrige el texto de arriba o busca el modelo por su nombre.</p>'}
        ${conf?.nota && !choca ? `<p class="aviso">${esc(conf.nota)}</p>` : tablasDe(m || {}).length ? '<p class="fuente">Compara el año y la versión con los de cada tabla de fusibles: entre generaciones cambian.</p>' : ''}
        <div class="botones"><a class="boton claro" href="#/subir" data-subir-ficha>${ic('subir')} Subir un diagrama de este vehículo</a><a class="boton claro" href="#/clientes/nuevo" data-registrar-ficha>${ic('cliente')} Registrar cliente</a></div></div>`;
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
      const espera = cargando('Leyendo la ficha', 'Abriendo la foto…');
      const { texto, vin, dudas } = await leerFoto(archivo, t => espera.texto('Leyendo la ficha', t)).finally(espera.fin);
      if (!vigente()) return;
      const f = leerFicha(texto);
      if (!f.marca && !f.modelo && !vin) { estado.textContent = 'No se pudo leer la ficha en esa foto. Prueba con una más nítida, de frente y sin reflejos, o pega el texto.'; tf.value = texto; return; }
      estado.textContent = 'Lectura terminada. Revisa los datos.';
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
  document.getElementById('res').addEventListener('click', ev => { if (ev.target.closest('[data-limpiar]')) { q.value = ''; pintar(); q.focus(); } else if (ev.target.closest('[data-vin-ok]') && foto) { foto.ok = true; verFicha(); } });
  q.addEventListener('paste', ev => {
    const t = ev.clipboardData?.getData('text') || '';
    if (!pareceFicha(t)) return;
    ev.preventDefault(); q.value = busquedaInicio = ''; document.getElementById('pegar').open = true; foto = null; tf.value = t; verFicha();
  });
  document.getElementById('res').addEventListener('click', ev => {
    const s = ev.target.closest('[data-subir-vin]');
    if (s) { const c = buscarConfirmado(s.dataset.subirVin); pendiente = { vin: s.dataset.subirVin, marca: c?.marca || '', modelo: c?.modelo || '' }; }
    if (ev.target.closest('[data-subir-ficha]')) pendiente = { ...fichaVista };
    if (ev.target.closest('[data-registrar]')) pendiente = dePatente?.patente === limpiarPatente(q.value) ? dePatente : datosDeBusqueda(q.value);
    if (ev.target.closest('[data-registrar-ficha]')) pendiente = { marca: fichaVista.marca, modelo: fichaVista.modelo, motor: fichaVista.motor, anio: /^\d{4}$/.test(fichaVista.anios) ? fichaVista.anios : '', vin: !foto || foto.ok ? fichaVista.vin : '' };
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
    if (ev.target.closest('[data-no]')) { document.getElementById('sugerencia').remove(); const d = document.getElementById('otro-modelo'); if (d) d.open = true; document.getElementById('modelo-confirmar')?.scrollIntoView({ block: 'center' }); }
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
    caja.innerHTML = `<p class="ok-txt">El VIN tiene el formato correcto.</p><p><b>Falta saber el modelo.</b> Lo buscamos en la base pública de EE. UU. (NHTSA) y no lo tiene: es normal en autos hechos para otros países. Míralo en el padrón y confírmalo aquí, o sube una foto de la ficha del auto y la app lo saca sola.</p>${pie}`;
    return;
  }
  // Código compartido por varias marcas (grupo Chrysler y otros): manda la marca que da NHTSA.
  let marca = (r.fabricante?.grupo && n.marca) || !r.fabricante ? canon({ marca: n.marca, modelo: '' }).marca : r.fabricante.marca;
  // Las camionetas RAM (NHTSA: "DODGE Ram 1500" en las antiguas, "RAM 1500" en las nuevas) van a RAM y su tamaño.
  const ram = canon({ marca: n.marca, modelo: n.modelo, version: n.version });
  if (ram.marca === 'RAM') marca = 'RAM';
  // Primero la lista de 50; si no está, los modelos que llegaron con los diagramas (LEMON y otros).
  const m = cruzarModelo(MODELOS_TOP, marca, n.modelo) || todos().find(x => slug(x) === slug({ marca, modelo: n.modelo }))
    || (ram.marca === 'RAM' ? todos().find(x => x.marca === 'RAM' && x.modelo === ram.modelo) : null)
    || todos().find(x => norm(x.marca) === norm(marca) && (norm(x.modelo).split(/\s*\/\s*/).includes(norm(n.modelo)) || norm(n.modelo).startsWith(norm(x.modelo) + ' ')));
  const detalle = [n.version, n.carroceria, n.cilindrada ? n.cilindrada + ' L' : '', n.combustible].filter(Boolean).map(esc).join(' · ');
  caja.innerHTML = `
    <h3>Modelo según NHTSA: ${esc(n.marca)} ${esc(n.modelo)}${n.anio ? ' ' + esc(n.anio) : ''}</h3>
    ${detalle ? `<p class="fuente">${detalle}</p>` : ''}
    ${n.exacto ? '<p class="ok-txt">VIN leído sin errores.</p>'
      : n.aproximado ? `<p class="aviso">Resultado aproximado: ${esc(n.problemas.join('; '))}. Revisa el VIN y confirma el modelo con el padrón.</p>`
      : `<p class="fuente">Nota de NHTSA: ${esc(n.problemas.join('; '))}.</p>`}
    ${m ? `<div class="lista">${itemModelo(m)}</div>${versionesDeVin(m, r.vin, n)}` : `<p>Ese modelo no está en la lista ni en los diagramas guardados en este equipo.</p>`}
    ${pie}`;
}

// Con el modelo, el año (carácter 10 o NHTSA), la cilindrada y el código de motor del VIN
// (carácter 8 en Ford, GM, Chrysler y otros de EE. UU.; LEMON lo escribe "5.7L Eng VIN T"),
// lleva directo a la versión exacta del auto en los diagramas guardados.
function versionesDeVin(m, vin, n) {
  const anio = String(n.anio || '');
  const ds = diagramasDe(m).filter(d => anioDe(d) === anio);
  if (!ds.length) return diagramasDe(m).length ? `<p class="fuente">No hay diagramas del año ${esc(anio)} de este modelo en este equipo.</p>` : '';
  const grupos = gruposVersion(ds), letra = vin[7], cil = n.cilindrada ? String(n.cilindrada).replace(/\.0$/, '') : '';
  const puntaje = ([k, xs]) => {
    const t = k + ' ' + (xs[0].motor || '');
    return (letra && new RegExp('VIN ' + letra + '\\b').test(t) ? 2 : 0) + (cil && new RegExp('\\b' + cil.replace('.', '\\.') + '\\s*L?\\b').test(t) ? 1 : 0);
  };
  const conPuntaje = grupos.map((g, i) => ({ g, i, p: puntaje(g) })).sort((a, b) => b.p - a.p);
  const mejor = conPuntaje[0].p, exactas = conPuntaje.filter(x => x.p === mejor && mejor > 0);
  const lista = (exactas.length ? exactas : conPuntaje).slice(0, 8);
  return `<h3>${exactas.length ? (exactas.length === 1 ? 'Versión que calza con este VIN' : 'Versiones que calzan con este VIN') : 'Diagramas de este modelo y año'}</h3>
    ${exactas.length && mejor >= 2 ? `<p class="fuente">Calza el código de motor del VIN (carácter 8: <b>${esc(letra)}</b>)${cil ? ' y la cilindrada' : ''}.</p>` : exactas.length ? `<p class="fuente">Calza la cilindrada (${esc(cil)} L); confirma la versión en el padrón.</p>` : '<p class="fuente">No se pudo saber la versión exacta: elige la que diga el padrón.</p>'}
    <div class="lista">${lista.map(({ g: [k, xs], i }) => `<a class="item" href="#/m/${slug(m)}/diagramas?a=${encodeURIComponent(anio)}&v=${i}">${ic('manual')}<div class="txt"><div class="tit">${esc(m.modelo)} ${esc(anio)} · ${esc(k ? sinModelo(k, m.modelo) : 'versión sin nombre')}</div><div class="det">${xs.length} sistemas${xs[0].motor ? ' · motor ' + esc(xs[0].motor) : ''}</div></div></a>`).join('')}</div>`;
}

async function activarEscaner(boton, alLeer) {
  if (boton && await lectorDisponible()) { boton.hidden = false; boton.addEventListener('click', () => abrirEscaner(alLeer)); }
}

function tarjetaVin(r) {
  if (!r.valido) return `<div class="tarjeta"><h3>VIN no válido</h3><ul class="limpia">${r.errores.map(e => `<li>${esc(e)}</li>`).join('')}</ul></div>`;
  const f = r.fabricante;
  const modelos = f ? todos().filter(m => f.grupo ? mismaMarca(f.marca, m.marca) : m.marca === f.marca).sort((a, b) => (a.marca + a.modelo).localeCompare(b.marca + b.modelo)) : [];
  const conf = buscarConfirmado(r.vin);
  const mConf = conf ? todos().find(m => m.marca === conf.marca && m.modelo === conf.modelo) : null;
  const bloqueConf = conf ? `<div class="tarjeta confirmado">
      <h3>${esc(conf.marca)} ${esc(conf.modelo)}</h3>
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
      <h3>Modelo probable: ${sug.modelos.map(n => `${esc(sug.marca)} ${esc(n)}`).join(' o ')}</h3>
      <p class="fuente">${porque} Compruébalo en el padrón antes de confirmar.</p>
      <div class="botones">${sug.modelos.map(n => `<button type="button" class="boton acento" data-si="${esc(n)}" data-marca="${esc(sug.marca)}" data-vin="${esc(r.vin)}">${sug.modelos.length > 1 ? 'Es ' + esc(n) : 'Confirmar modelo'}</button>`).join('')}
      <button type="button" class="boton claro" data-no>No corresponde</button></div>
      ${fichas.length ? `<div class="lista" style="margin-top:10px">${fichas.map(itemModelo).join('')}</div>` : ''}
    </div>`;
  })() : '';
  const bloqueConfirmar = f && !conf && modelos.length ? `<div class="confirmar">
      <h3>Confirmar el modelo</h3>
      <p class="fuente">Míralo en el padrón y confírmalo: la próxima vez que llegue un VIN que empiece con <span class="vin-txt">${esc(r.vin.slice(0, 8))}</span>, la app lo reconocerá.</p>
      <div class="fila-busqueda"><select id="modelo-confirmar" class="buscador"><option value="">Elige el modelo…</option>${modelos.map(m => `<option value="${slug(m)}">${esc(m.marca + ' ' + m.modelo)}</option>`).join('')}</select>
      <button type="button" class="boton" data-confirmar="${esc(r.vin)}">Confirmar</button></div>
    </div>` : '';
  const nombre = `${f ? esc(f.marca) : 'Marca no identificada'}${r.anios.length ? ' · ' + r.anios[0] : ''}`;
  // Se recuerda el último VIN buscado en esta sesión para avisar si el diagrama abierto es de otro año.
  try { sessionStorage.setItem('taller_vin', JSON.stringify({ vin: r.vin, marca: f?.marca || '', anios: r.anios.slice(0, 1) })); } catch { /* sin almacenamiento */ }
  anioDeMarca(f?.marca, r.anios[0]);
  const avisos = r.avisos.map(a => `<p class="aviso">${esc(a)}</p>`).join('');
  const datos = `<details class="tarjeta"><summary>Datos del VIN</summary>
    <p class="vin-txt">${esc(r.vin)}</p>
    <dl class="datos">
      <dt>Fabricante</dt><dd>${f ? esc(f.fabricante) : `Código ${esc(r.wmi)} no está en la tabla`}</dd>
      <dt>País de la planta</dt><dd>${esc(r.pais || 'No identificado')}</dd>
      <dt>Año modelo</dt><dd>${r.anios.length ? `${r.anios[0]}${r.anios[1] ? ` <span class="fuente">(o ${r.anios[1]})</span>` : ''}` : 'No viene en el VIN'}</dd>
    </dl>
    ${conf || sug ? '<div id="nhtsa" class="nhtsa"></div>' : ''}
    <div class="botones"><a class="boton claro" href="#/subir" data-subir-vin="${esc(r.vin)}">${ic('subir')} Subir un diagrama de este vehículo</a></div></details>`;
  if (conf) return `${avisos}${bloqueConf}${datos}`;
  if (sug) return `<p class="vin-cabeza">${nombre}</p>${avisos}${bloqueSug}
    ${bloqueConfirmar ? `<details class="tarjeta" id="otro-modelo"><summary>Elegir otro modelo</summary>${bloqueConfirmar}</details>` : ''}${datos}`;
  return `<p class="vin-cabeza">${nombre}</p>${avisos}
    <div id="nhtsa" class="tarjeta nhtsa"><p class="cargando">Buscando el modelo…</p></div>
    ${bloqueConfirmar ? `<div class="tarjeta">${bloqueConfirmar}</div>` : '<p class="ninguno">Busca el modelo por su nombre.</p>'}${datos}`;
}

// "Axela" es el Mazda3: el resultado abre el auto que tiene los diagramas y dice qué años sirven.
const modeloIgual = (x, modelos = todos()) => { const s = slug({ marca: x.deMarca, modelo: x.deModelo }); return modelos.find(m => slug(m) === s); };
function itemIgual(x, modelos) {
  const m = modeloIgual(x, modelos); if (!m) return '';
  const anios = !x.desde ? '' : x.desde === x.hasta ? `Año ${x.desde}. ` : `Años ${x.desde} a ${x.hasta}. `;
  return `<a class="item" href="#/m/${slug(m)}"><div class="txt"><div class="tit">${esc(x.marca + ' ' + x.nombre)}</div><div class="det">Usa los diagramas de ${esc(m.marca + ' ' + m.modelo)}. ${esc([anios.trim(), x.nota].filter(Boolean).join(' '))} Compara el motor.</div></div></a>`;
}
// Buscó un modelo que existe pero no se muestra porque todavía no tiene diagramas.
function sinDiagramas(ms, t) {
  if (!ms.length) return '';
  const m = ms[0], uno = ms.length === 1 || m.modelo.split('/').some(x => norm(x.trim()) === t) || ms.every(x => x.marca === m.marca && x.modelo.startsWith(m.modelo));
  return `<p class="ninguno">${esc(uno ? m.marca + ' ' + m.modelo : 'Los modelos con ese nombre')} todavía no ${uno ? 'tiene' : 'tienen'} diagramas en la app.</p>
    <div class="grandes">${grande('#/subir' + (uno ? '?modelo=' + slug(m) : ''), 'subir', 'Subir un diagrama', 'El modelo aparece en la lista al guardarlo')}${uno ? grande(`#/m/${slug(m)}/falla`, 'medidor', 'Circuitos en vivo y diagnóstico', '26 sistemas generales: por dónde pasa la corriente y dónde medir') : ''}</div>`;
}
function itemModelo(m) {
  return `<a class="item" href="#/m/${slug(m)}"><div class="txt"><div class="tit">${esc(m.marca + ' ' + m.modelo)}</div><div class="det">${esc(resumenAuto(m))}</div></div></a>`;
}
function resumenAuto(m) {
  const nf = tablasDe(m).reduce((s, t) => s + t.cajas.reduce((u, c) => u + c.fusibles.length, 0), 0), nd = diagramasDe(m).length + circuitosDe(m).length;
  return [nf ? `${nf} fusibles` : 'Sin tabla de fusibles', nd ? `${nd} ${nd === 1 ? 'diagrama' : 'diagramas'}` : enCatalogo(m) ? `${enCatalogo(m).n.toLocaleString('es-CL')} diagramas en OneDrive` : armadosDe(m).length ? `${cuantosCircuitos(m)} circuitos` : 'Sin diagramas'].filter(Boolean).join(' · ');
}

// Años con diagramas (guardados o en la carpeta de OneDrive), como rango: "2012 a 2024".
function rangoAnios(m) {
  const a = [...new Set([...aniosAbiertos(diagramasDe(m)), ...Object.keys(enCatalogo(m)?.anios || {}).map(Number)])].filter(Boolean).sort((x, y) => x - y);
  return !a.length ? '' : a.length === 1 ? `Año ${a[0]}` : `Años ${a[0]} a ${a[a.length - 1]}`;
}
// Lo que más se consulta al recibir un auto: sin partida, batería o carga, y el código del escáner.
const accesosAuto = m => `<div class="grandes tres">${grande(`#/c/partida?auto=${slug(m)}`, 'partida', 'No arranca', 'Motor de partida, relé y contacto')}${grande(`#/c/carga?auto=${slug(m)}`, 'carga', 'Batería o carga', 'Alternador y batería con el tester')}${grande(`#/codigos?auto=${slug(m)}`, 'codigo', 'Código del escáner', 'Significado y qué revisar')}</div>`;

// Ficha del vehículo: cada pestaña muestra solo lo suyo.
function vistaModelo(s, sub, qs = new URLSearchParams()) {
  const m = todos().find(x => slug(x) === s);
  if (!m) return noEncontrado();
  const subidos = diagramasDe(m), circuitos = circuitosDe(m), tablas = tablasDe(m);
  const fus = t => t.cajas.reduce((n, c) => n + c.fusibles.length, 0);
  const ver = !sub || sub === 'manual' ? 'ficha' : sub; // el manual ahora va dentro de la ficha
  if (!['ficha', 'fusibles', 'falla', 'diagramas'].includes(ver)) return noEncontrado();
  const fusDiag = subidos.filter(d => /distribuci|fusible|power distribution/i.test((d.sistema || '') + ' ' + d.titulo));
  const anios = aniosAbiertos(subidos);
  if (ver === 'fusibles' && tablas.length === 1 && !fusDiag.length && !otraGeneracion(tablas[0], anios)) return vistaTabla(tablas[0].id); // una sola tabla: se ve altiro
  // Los manuales importados traen su propia hoja de distribución de corriente y fusibles.
  const fusManual = () => !fusDiag.length ? '' : `<h2 class="grande-2">En el manual del vehículo</h2>
      ${fusDiag.length <= 6 ? `<div class="lista">${ordenarDiagramas(fusDiag).map(d => itemDiagrama(d, true)).join('')}</div>`
      : `<div class="grandes">${grande('#/m/' + slug(m) + '/diagramas', 'fusible', 'Distribución de corriente y fusibles', `${fusDiag.length} hojas: elige el año y la versión, y después "Distribución"`)}</div>`}`;
  const cuerpo = {
    fusibles: () => (tablas.length ? `<h2 class="grande-2">¿De qué año es?</h2>
      ${tablas.every(t => otraGeneracion(t, anios)) ? `<p class="aviso rojo">Ninguna tabla es del año del auto abierto (${anios.join(', ')}): las de abajo son de otra generación y los fusibles pueden ser distintos. Usa la hoja de fusibles de los diagramas y confírmala con la tapa de la caja.</p>` : ''}
      <div class="lista">${tablas.map(t => { const [v, ...resto] = t.etiqueta.split(' · '); const otra = otraGeneracion(t, anios); return `<a class="item" href="#/t/${esc(t.id)}"><div class="txt"><div class="tit">${esc(v)}${otra ? ' <small class="nivel verificar">otra generación</small>' : ''}</div><div class="det">${fus(t)} fusibles · ${esc(resto.join(' · '))}</div></div></a>`; }).join('')}</div>`
      : `<p>${tablasError ? 'Las tablas de fusibles no están cargadas en este equipo.' : fusDiag.length ? 'No hay tabla de fusibles del manual del propietario. Usa la hoja del manual de abajo y confírmala con la tapa de la caja.' : 'No hay una tabla de fusibles disponible para este modelo. Usa la información de la tapa de la caja.'}</p>
      <div class="grandes">${grande('#/subir?modelo=' + slug(m), 'camara', 'Adjuntar una foto de la tapa', 'Queda en los diagramas de este vehículo')}</div>`) + fusManual(),
    ficha: () => accesosAuto(m) + '<div id="ficha-auto"></div>',
    falla: () => `<div class="grandes">${grande('#/codigos?auto=' + slug(m), 'codigo', 'Buscar un código del escáner', 'Significado y qué revisar', 'principal')}${EN_3D.has(s) && autoReal(s) ? grande(url3d(autoReal(s).circuitos.find(c => /_partida$/.test(c.id)) || autoReal(s).circuitos[0]), ICONO_3D, 'Recorrer el auto en 3D', 'Busca la falla pieza por pieza, o practica') + grande(`#/fotos/${s}`, 'camara', 'Fotos del auto', 'Con ellas la app completa los enchufes y ubica las piezas') : ''}</div>
      ${circuitos.length ? `<h2 class="grande-2">Circuitos de este vehículo</h2>
      <div class="lista dos">${circuitos.map(c => itemLevantado(c, true)).join('')}</div>
      <h2 class="grande-2">Circuitos generales</h2>` : autoReal(s) ? '' : '<h2 class="grande-2">¿Qué sistema falla?</h2>'}${autoReal(s) ? listaReal(m, autoReal(s)) + '<h2 class="grande-2">Otros sistemas</h2>' : ''}
      ${(() => { // primero los que ya salen con los fusibles de este auto
        const con = new Set(armadosDe(m).flatMap(t => esquemasDe(t).map(e => e.id))), libres = CIRCUITOS.filter(c => !circuitos.some(x => x.base === c.id && x.diagnostico?.length) && !autoReal(s)?.reemplaza[c.id]);
        const suya = armadosDe(m).find(t => t.id === autoReal(s)?.tabla), conT = c => suya && esquemasDe(suya).some(e => e.id === c.id) ? '&t=' + esc(suya.id) : '';
        const lista = cs => `<div class="lista dos">${cs.map(c => itemCircuito(c, `#/c/${esc(c.id)}?auto=${slug(m)}${conT(c)}`, c.diagnostico.length + ' pasos')).join('')}</div>`;
        const a = libres.filter(c => con.has(c.id)), b = libres.filter(c => !con.has(c.id));
        return (a.length ? `<p class="sub">Con los fusibles de este vehículo</p>${lista(a)}` : '') + (b.length ? `${a.length ? '<p class="sub">Circuito general, sin el número de fusible</p>' : ''}${lista(b)}` : ''); })()}`,
    diagramas: () => subidos.length > MUCHOS_DIAGRAMAS ? diagramasPorVersion(m, subidos, circuitos, qs)
      : `${enCatalogo(m) ? '' : seccionArmados(m)}<h2 class="grande-2">${subidos.length + circuitos.length ? 'Diagramas guardados' : 'Sin diagramas guardados'}</h2>
      ${subidos.length + circuitos.length ? `<div class="lista">${ordenarDiagramas(subidos).map(x => itemDiagrama(x, true)).join('')}${circuitos.map(x => itemLevantado(x, true)).join('')}</div>` : `<p class="sub">Dibuja el circuito que estás revisando o sube el diagrama que ya tengas. Queda asociado a este vehículo.</p>${enCatalogo(m) || armadosDe(m).length ? '' : `<div class="grandes">${grande('#/m/' + slug(m) + '/falla', 'medidor', 'Circuitos en vivo y diagnóstico', '26 sistemas generales: por dónde pasa la corriente y dónde medir')}</div>`}`}
      ${accionesDiagrama('?modelo=' + slug(m))}${enCatalogo(m) ? seccionArmados(m) : ''}`,
  };
  app.innerHTML = `${bandaAuto(m, ver)}${(ver === 'diagramas' || ver === 'falla') && !(autoReal(s) && !enCatalogo(m)) ? tarjetaCarpeta(true) : ''}${ver === 'diagramas' ? avisoOneDrive(m, subidos.length) : ''}${cuerpo[ver]()}`;
  if (ver === 'ficha') montarFicha(document.getElementById('ficha-auto'), m);
  if (ver === 'diagramas') activarFiltroSistemas();
}

// ----- diagramas de un vehículo: año → versión → sistema -----
// Con los manuales de LEMON un modelo trae cientos de diagramas (un juego de ~34 sistemas
// por versión y año). En vez de una lista plana, el mecánico elige el año, después la
// versión (motor, tracción…) y llega a una grilla con los sistemas de ese auto.
const MUCHOS_DIAGRAMAS = 12;
const LEER = /c[oó]mo leer|colores, s[ií]mbolos/i;
const ordenarDiagramas = ds => [...ds].sort((a, b) => String(b.anios).localeCompare(String(a.anios)) || claveVersion(a).localeCompare(claveVersion(b))
  || (LEER.test(b.titulo) - LEER.test(a.titulo)) || String(a.sistema || a.titulo).localeCompare(String(b.sistema || b.titulo), 'es'));
// Diagramas importados antes de tener el campo `version` la traen en las notas.
const claveVersion = d => d.version || (String(d.notas || '').match(/Versi[oó]n del manual: ([^.]+(?:\.\d[^.]*)*)\./) || [])[1] || '';
const anioDe = d => String(d.anios || '').trim() || 'Sin año';
// "CX-5 Sport, AWD" dentro del Mazda CX-5 se muestra como "Sport, AWD".
function sinModelo(version, modelo) {
  for (const p of String(modelo).split(/\s*\/\s*/)) {
    const re = new RegExp('^' + p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[-\s]+/g, '[-\\s]*') + '\\b[\\s,]*', 'i');
    if (re.test(version)) return version.replace(re, '') || version;
  }
  return version;
}
function gruposVersion(ds) {
  const g = new Map();
  for (const d of ds) { const k = claveVersion(d); if (!g.has(k)) g.set(k, []); g.get(k).push(d); }
  return [...g.entries()].sort((a, b) => a[0].localeCompare(b[0], 'es'));
}
function resumenDiagramas(v, cosas) {
  const ds = cosas.filter(x => x.archivos), anios = [...new Set(ds.map(anioDe))].sort();
  const otros = cosas.length - ds.length;
  return `<a class="item" href="#/m/${slug(v)}/diagramas">${ic('manual')}<div class="txt"><div class="tit">${ds.length} diagramas${otros ? ` y ${otros} circuitos` : ''}</div><div class="det">${esc(anios.length > 1 ? `Años ${anios[0]} a ${anios[anios.length - 1]}` : anios[0] || '')} · elegir año, versión y sistema</div></div></a>`;
}
function diagramasPorVersion(m, subidos, circuitos, qs) {
  const base = `#/m/${slug(m)}/diagramas`;
  const porAnio = new Map();
  for (const d of subidos) { const a = anioDe(d); if (!porAnio.has(a)) porAnio.set(a, []); porAnio.get(a).push(d); }
  const anios = [...porAnio.keys()].sort((a, b) => b.localeCompare(a));
  const anio = porAnio.has(qs.get('a')) ? qs.get('a') : anios.length === 1 ? anios[0] : null;
  const pie = `${circuitos.length ? `<h2 class="grande-2">Circuitos dibujados en el taller</h2><div class="lista">${circuitos.map(x => itemLevantado(x, true)).join('')}</div>` : ''}${accionesDiagrama('?modelo=' + slug(m))}${seccionArmados(m)}`;
  if (!anio) {
    return `<h2 class="grande-2">¿De qué año es?</h2>
      <div class="grandes numeros anios">${anios.map(a => { const n = gruposVersion(porAnio.get(a)).length; return `<a class="grande" href="${base}?a=${encodeURIComponent(a)}"><span><b>${esc(a)}</b><small>${n === 1 ? '1 versión' : n + ' versiones'}</small></span></a>`; }).join('')}</div>
      <p class="fuente">${subidos.length} diagramas guardados de este modelo. El año está en el padrón o en el carácter 10 del VIN.</p>${pie}`;
  }
  const grupos = gruposVersion(porAnio.get(anio));
  const vi = qs.has('v') ? +qs.get('v') : grupos.length === 1 ? 0 : -1;
  const volverAnio = anios.length > 1 ? `<div class="migas"><a href="${base}">‹ Otro año</a></div>` : '';
  if (!(vi >= 0 && vi < grupos.length)) {
    return `${volverAnio}<h2 class="grande-2">${esc(m.modelo)} ${esc(anio)}: ¿qué versión?</h2>
      <p class="sub">Si no sabes la versión, mira el motor en el padrón o bajo el capó. Si dos versiones dicen "mismos diagramas", da igual cuál elijas.</p>
      <div class="lista">${grupos.map(([k, ds], i) => { const d = ds[0]; const det = [d.motor && `Motor ${d.motor}`, d.traccion, d.carroceria, d.transmision && `Caja ${d.transmision.toLowerCase()}`, `${ds.length} sistemas`].filter(Boolean).join(' · ');
        return `<a class="item" href="${base}?a=${encodeURIComponent(anio)}&v=${i}">${ic('auto')}<div class="txt"><div class="tit">${esc(k ? sinModelo(k, m.modelo) : 'Versión sin nombre')}</div><div class="det">${esc(det)}</div></div></a>`; }).join('')}</div>${pie}`;
  }
  const [k, ds] = grupos[vi], d0 = ds[0];
  const sist = ordenarDiagramas(ds);
  const otraVersion = grupos.length > 1 ? `<a href="${base}?a=${encodeURIComponent(anio)}">‹ Otra versión</a>` : volverAnio ? `<a href="${base}">‹ Otro año</a>` : '';
  return `${otraVersion ? `<div class="migas">${otraVersion}</div>` : ''}
    <div class="version"><div><h2>${esc(m.modelo)} ${esc(anio)}${k ? ' · ' + esc(sinModelo(k, m.modelo)) : ''}</h2>
      <p class="fuente">${esc([d0.motor && `Motor ${d0.motor}`, d0.traccion, d0.carroceria, d0.transmision && `Caja ${d0.transmision.toLowerCase()}`].filter(Boolean).join(' · ') || 'Elige el sistema que falla.')}</p></div></div>
    <div class="filtros"><input class="buscador" id="qs" type="search" placeholder="¿Qué sistema? Ej: luces, arranque, ABS" autocomplete="off" aria-label="Buscar sistema"></div>
    <div class="grandes dos sistemas">${sist.map(d => `<a class="grande sis" style="--c:${LEER.test(d.titulo) ? '#5a5a55' : visualSistema((d.sistema || '') + ' ' + d.titulo).color}" href="#/diag/${esc(d.id)}" data-sis="${esc(norm((d.sistema || '') + ' ' + d.titulo))}">${ic(LEER.test(d.titulo) ? 'libro' : visualSistema((d.sistema || '') + ' ' + d.titulo).icono)}<span><b>${esc(d.sistema && !LEER.test(d.titulo) ? d.sistema : d.titulo)}</b>${d.archivos.length > 1 ? `<small>${d.archivos.length} archivos</small>` : ''}</span></a>`).join('')}</div>
    <p class="sub" data-nada hidden>No hay un sistema con ese nombre. Prueba con otra palabra o revisa "Distribución de corriente".</p>${pie}`;
}
// Desde un diagrama se vuelve a la grilla de sistemas de su mismo año y versión.
function volverDiagrama(d) {
  const base = '#/m/' + slug(d) + '/diagramas', todos = listarDiagramas().filter(x => slug(x) === slug(d));
  if (todos.length <= MUCHOS_DIAGRAMAS) return base;
  const anio = anioDe(d), i = gruposVersion(todos.filter(x => anioDe(x) === anio)).findIndex(([k]) => k === claveVersion(d));
  return `${base}?a=${encodeURIComponent(anio)}${i >= 0 ? '&v=' + i : ''}`;
}
function activarFiltroSistemas() {
  const q = document.getElementById('qs'); if (!q) return;
  const items = [...document.querySelectorAll('.sistemas [data-sis]')], nada = document.querySelector('[data-nada]');
  q.addEventListener('input', () => {
    const t = norm(q.value).trim().split(/\s+/).filter(Boolean);
    let n = 0;
    for (const a of items) { const ok = t.every(x => a.dataset.sis.includes(x) || (SINONIMOS_SISTEMA[x] || []).some(y => a.dataset.sis.includes(y))); a.hidden = !ok; n += ok; }
    nada.hidden = n > 0;
  });
}
// Palabras de taller → nombres de sistema de los manuales (ya en minúsculas y sin tildes).
const SINONIMOS_SISTEMA = {
  partida: ['arranque', 'carga'], arranque: ['partida'], bateria: ['carga', 'distribucion', 'masa'], masas: ['masa', 'tierra'],
  luces: ['iluminacion', 'luz', 'faro'], focos: ['iluminacion', 'luz', 'faro'], intermitentes: ['senalizador', 'direccional', 'luz'],
  alzavidrios: ['ventana', 'vidrio'], radio: ['audio'], ac: ['aire acondicionado', 'climatizador'], aire: ['aire acondicionado', 'climatizador'],
  inyectores: ['motor', 'inyeccion', 'combustible'], bencina: ['combustible'], frenos: ['abs', 'freno'], tablero: ['instrumentos', 'testigos'],
  cierre: ['cierre centralizado', 'bloqueo', 'puertas'], alarma: ['alarma', 'inmovilizador', 'antirrobo'], fusibles: ['distribucion', 'fusible'],
  ventilador: ['enfriamiento', 'electroventilador', 'refrigeracion'], bocina: ['bocina', 'claxon'], limpia: ['limpiaparabrisas', 'lavaparabrisas'],
};

// ----- tabla de fusibles -----
// Encabezado común de la tabla y del diagrama de fusibles: versión del auto y cambio de vista.
function cabVersion(m, t, vista) {
  const [v, ...resto] = t.etiqueta.split(' · ');
  return `${bandaAuto(m, 'fusibles')}<div class="version"><div><h2>${esc(v)}</h2><p class="fuente">${esc(resto.join(' · ').replace(/^./, x => x.toUpperCase()))}${tablasDe(m).length > 1 ? `. <a href="#/m/${slug(m)}/fusibles">Cambiar versión</a>` : ''}</p></div>
    <div class="segmentos"><a href="#/t/${esc(t.id)}" class="${vista === 'lista' ? 'si' : ''}">Lista</a><a href="#/d/${esc(t.id)}" class="${vista === 'diagrama' ? 'si' : ''}">Diagrama</a></div></div>`;
}
const estadoTabla = { id: null, q: '', amp: null };

function vistaTabla(id) {
  const t = (TABLAS || []).find(x => x.id === id);
  if (!t) return noEncontrado(tablasError ? 'Las tablas de fusibles no están cargadas en este equipo.' : undefined);
  const m = MODELOS_TOP.find(x => x.marca === t.marca && x.modelo === t.modelo);
  if (estadoTabla.id !== id) Object.assign(estadoTabla, { id, q: '', amp: null });
  const amps = [...new Set(t.cajas.flatMap(c => c.fusibles.map(f => f.amp)).filter(a => a !== undefined))].sort((a, b) => a - b);
  const hayIngles = t.cajas.some(c => c.fusibles.some(f => f.en)), real = m && autoReal(slug(m)), conCajas = real?.tabla === t.id && tieneCajas(real) ? real : null;
  app.innerHTML = `
    ${cabVersion(m, t, 'lista')}
    ${conCajas ? `${selectorAnio(conCajas)}${selectorModulo(conCajas, n => conParam('modulo', n))}<section id="plano-cajas" class="cf-exp" aria-label="Dibujo de las cajas"></section>` : ''}
    <div class="filtros">
      <input class="buscador" id="qf" type="search" placeholder="¿Qué fusible buscas? Ej: radio" value="${esc(estadoTabla.q)}" autocomplete="off" aria-label="Buscar fusible">
      ${amps.length > 1 ? `<div class="amps" role="group" aria-label="Filtrar por amperaje">
        <button data-amp="" class="${estadoTabla.amp === null ? 'si' : ''}">Todos</button>
        ${amps.map(a => `<button data-amp="${a}" class="${estadoTabla.amp === a ? 'si' : ''}">${colorFusible(a) ? `<i class="muestra" style="width:12px;height:12px;background:${colorFusible(a)}"></i>` : ''}${numCL(a)} A</button>`).join('')}
      </div>` : ''}
    </div>
    ${conCajas ? `<h2>Lista completa</h2>${conCajas.anio?.id === '2013' ? '<p class="sub">Esta lista es la de la tapa de 2018 a 2019. Para tu auto usa el dibujo de arriba.</p>' : ''}` : ''}<div id="cajas" class="${t.cajas.length > 1 ? 'dos' : ''}"></div>
    <p class="aviso"><b>Ante cualquier diferencia, vale la tapa de la caja.</b> Nunca pongas un fusible de más amperaje: si se vuelve a cortar, hay un corto o un consumo que buscar.${t.sinAmperajes ? ' Este manual no da los amperajes: se leen en la tapa o en el mismo fusible.' : ''}${hayIngles ? (tercero(t) ? ' Algunos nombres de circuito están en inglés, como en la página.' : ' Los nombres de circuito están en inglés, como en el manual.') : ''}</p>
    <p class="fuente">Fuente: ${tercero(t) ? esc(tercero(t)) : 'manual del propietario oficial'}${t.fuente.edicion ? ' — ' + esc(t.fuente.edicion) : ''}${t.fuente.mercado ? ' (' + esc(t.fuente.mercado) + ')' : ''}.
      ${t.fuente.url ? `<a href="${esc(t.fuente.url)}" target="_blank" rel="noopener">${tercero(t) ? 'Ver la página' : 'Ver el manual'} ↗</a>` : ''}</p>
    ${t.nota ? `<p class="fuente">${esc(t.nota)}</p>` : ''}`;

  const qf = document.getElementById('qf');
  qf.addEventListener('input', () => { estadoTabla.q = qf.value; pintarCajas(t); });
  app.querySelectorAll('.amps button').forEach(b => b.addEventListener('click', () => {
    estadoTabla.amp = b.dataset.amp === '' ? null : Number(b.dataset.amp);
    app.querySelectorAll('.amps button').forEach(x => x.classList.toggle('si', x === b));
    pintarCajas(t);
  }));
  pintarCajas(t);
  if (conCajas) montarCajas(document.getElementById('plano-cajas'), conCajas, conModulo(conCajas.slug), { enlace: c => `#/c/${c.id}?auto=${conCajas.slug}&t=${t.id}` });
}

function pintarCajas(t) {
  const q = norm(estadoTabla.q.trim());
  const qAmp = q.match(/^(\d+(?:[.,]\d+)?)\s*a$/); // "15a" o "7,5 a"
  const terminos = terminosBusqueda(q);
  const coincide = f => {
    if (estadoTabla.amp !== null && f.amp !== estadoTabla.amp && f.ampAlt !== estadoTabla.amp) return false;
    if (!q) return true;
    if (qAmp) return f.amp === Number(qAmp[1].replace(',', '.'));
    const texto = norm([f.pos, f.rotulo, f.facil, f.circ, f.variante, f.nota, f.tipo].join(' '));
    return terminos.some(x => texto.includes(x));
  };
  let total = 0;
  const html = t.cajas.map(c => {
    const fs = c.fusibles.filter(coincide).sort((a, b) => !a.circ - !b.circ); // los sin uso, al final
    const rs = qAmp ? [] : (c.reles || []).filter(r => !q || norm(r.pos + ' ' + (r.circ || '')).includes(q));
    total += fs.length;
    if (!fs.length && !rs.length) return '';
    return `<section class="caja"><h2>${esc(c.nombre)} <small>${fs.length} de ${c.fusibles.length}</small></h2>
      ${fs.length ? `<div class="filas">${fs.map(f => filaFusible(f, qAmp ? '' : terminos)).join('')}</div>` : ''}
      ${rs.length && estadoTabla.amp === null ? `<h3 style="margin:16px 0 8px">Relés</h3><div class="filas">${rs.map(r => `<div class="fus"><div class="amp sin">Relé</div><div class="pos">${resaltar(r.pos, q)}</div><div class="circ">${r.circ ? resaltar(r.circ, q) : '<span class="vacio">Sin uso o sin descripción</span>'}</div></div>`).join('')}</div>` : ''}
    </section>`;
  }).join('');
  const caj = document.getElementById('cajas');
  caj.classList.toggle('dos', (html.match(/<section/g) || []).length > 1);
  caj.innerHTML = total || html ? html : `<p class="ninguno">Ningún fusible coincide con la búsqueda.</p>`;
}

function filaFusible(f, q) {
  const color = f.amp !== undefined && f.amp <= 40 ? colorFusible(f.amp) : null;
  const ampTexto = f.amp !== undefined ? numCL(f.amp) : (f.ampTxt || '—');
  // texto oscuro o blanco según qué tan claro es el color del fusible
  const claro = color && [1, 3, 5].reduce((n, i, k) => n + parseInt(color.slice(i, i + 2), 16) * [.299, .587, .114][k], 0) > 140;
  const amp = f.amp !== undefined
    ? `<div class="amp" style="${color ? `background:${color};color:${claro ? '#1b1f24' : '#fff'}` : ''}" title="${color ? 'Color de fusible de cuchilla' : 'Fusible grande: el color no sigue la tabla'}">${esc(ampTexto)} A</div>`
    : `<div class="amp sin">${f.ampTxt ? esc(f.ampTxt) : '—'}</div>`;
  const extra = [f.ampAlt !== undefined ? `O ${numCL(f.ampAlt)} A` : '', f.tipo ? esc(f.tipo) : '', f.variante ? resaltar(f.variante, q) : '', f.nota ? resaltar(f.nota, q) : ''].filter(Boolean).join(' · ');
  return `<div class="fus">${amp}<div class="pos">${resaltar(f.pos, q)}${f.rotulo ? ` <span class="rot">${resaltar(f.rotulo, q)}</span>` : ''}</div>
    <div class="circ">${f.circ ? resaltar(f.facil || f.circ, q) : '<span class="vacio">Sin uso o sin descripción en el manual</span>'}</div>
    ${extra ? `<div class="nota">${extra}</div>` : ''}</div>`;
}

// ----- biblioteca -----
const fuenteDe = x => x && x.fuente ? `<div class="fuente">${esc(x.fuente)}${x.confianza === 'verificar' ? ' · <b>por confirmar</b>' : ''}</div>` : '';

const GUIAS = {
  circuitos: ['esquema', 'Circuitos y diagnóstico', 'Funcionamiento y pasos de medición por sistema'],
  mediciones: ['medidor', 'Mediciones', 'Procedimientos y valores de referencia'],
  componentes: ['fusible', 'Componentes', 'Pruebas y fallas típicas'],
  tablas: ['libro', 'Tablas de referencia', 'Colores, bornes, calibres y OBD-II'],
};
function vistaBiblioteca(sub) {
  if (!sub) {
    app.innerHTML = `${banda({ titulo: 'Guías técnicas', sub: 'Información general, válida para cualquier marca.' })}
      <div class="grandes dos">${Object.entries(GUIAS).map(([k, g]) => grande('#/biblioteca/' + k, ...g)).join('')}</div>`;
    return;
  }
  if (!GUIAS[sub]) return noEncontrado();
  const porCat = Object.entries(CATEGORIAS).map(([k, nombre]) => ({ nombre, comps: COMPONENTES.filter(c => c.categoria === k) })).filter(g => g.comps.length);
  const partes = {};
  partes.circuitos = `<div class="lista dos">${CIRCUITOS.map(c => itemCircuito(c, '#/c/' + esc(c.id), c.diagnostico.length + ' pasos de diagnóstico')).join('')}</div>
    <div class="grandes">${grande('#/esquema', 'esquema', 'Ver todos en una hoja', 'Con el recorrido de la corriente')}</div>`;
  partes.mediciones = `
    ${PRUEBAS.map(p => `<details class="tarjeta"><summary>${esc(p.nombre)}</summary>
      <p><b>Cómo se hace:</b> ${esc(p.comoSeHace)}</p><p><b>Para qué sirve:</b> ${esc(p.paraQueSirve)}</p>
      ${p.cuidado ? `<div class="aviso">${esc(p.cuidado)}</div>` : ''}</details>`).join('')}
    <details class="tarjeta"><summary>Valores de referencia</summary>
      ${VALORES_REFERENCIA.map(v => `<div style="margin-bottom:12px"><h3>${esc(v.nombre)}</h3><p><b>${esc(v.valor)}</b></p>${v.nota ? `<p class="fuente" style="font-size:.88rem">${esc(v.nota)}</p>` : ''}${(v.refs || []).length ? `<div class="fuente">Fuentes: ${v.refs.map((r, i) => `<a href="${esc(r)}" target="_blank" rel="noopener">${i + 1}</a>`).join(' · ')}</div>` : ''}</div>`).join('')}
    </details>
    <details class="tarjeta"><summary>Estado de carga de la batería (en reposo)</summary>
      <table class="tabla"><tr><th>Voltaje</th><th>Carga</th></tr>${CARGA_BATERIA.filas.map(f => `<tr><td>${esc(f.voltios)} V</td><td>${esc(f.carga)}</td></tr>`).join('')}</table>
      <p class="fuente" style="font-size:.88rem">${esc(CARGA_BATERIA.nota)}</p></details>

    `;
  partes.componentes = `
    ${porCat.map(g => `<h3 style="margin-top:14px">${esc(g.nombre)}</h3>${g.comps.map(c => `<details class="tarjeta"><summary>${esc(c.nombre)}</summary>
      <p>${esc(c.desc)}</p>
      ${c.pines ? `<p><b>Pines:</b> ${c.pines.map(esc).join(' · ')}</p>` : ''}
      <p><b>Cómo probarlo</b></p><ul class="limpia">${c.comoProbar.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      ${c.fallasTipicas ? `<p><b>Fallas típicas</b></p><ul class="limpia">${c.fallasTipicas.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      ${c.nota ? `<div class="aviso">${esc(c.nota)}</div>` : ''}</details>`).join('')}`).join('')}

    `;
  partes.tablas = `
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
  app.innerHTML = `${banda({ volver: ['#/biblioteca', 'Guías técnicas'], titulo: GUIAS[sub][1], sub: GUIAS[sub][2] })}${partes[sub]}`;
}

// ----- códigos de falla OBD2 -----
let busquedaCodigo = '';
const PRIMERO = /^(P056[0-3]|P250[34]|P06[4589][0-3]|P068[5-9]|U)/; // voltaje, referencia de 5 V y comunicación: causan otros códigos
const urlCodigo = (c, m) => `#/codigos/${c}${m ? '?auto=' + slug(m) : ''}`;
// código propio de la marca: su nombre lo da el auto, si se conoce
const codigoDe = (c, m) => { const k = obtenerCodigo(c), t = !k.titulo && m && autoReal(slug(m))?.codigos[c]?.titulo; return t ? { ...k, titulo: t, luz: false, revisar: { pasos: [], airbag: /airbag/.test(autoReal(slug(m)).codigos[c].circ) } } : k; };
const itemCodigo = (c, m) => { const k = codigoDe(c, m); return `<a class="item" href="${urlCodigo(c, m)}"><b class="cod">${esc(c)}</b><div class="txt"><div class="tit">${k.titulo ? esc(k.titulo) : k.generico ? 'No está en la lista de códigos' : 'Código propio de la marca'}</div>${k.ingles ? '<div class="det">Descripción en inglés</div>' : ''}</div></a>`; };
const listaPuntos = l => `<ul class="limpia">${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;

// ----- del código al auto: qué fusible, qué circuito y dónde medir -----
let codigoPendiente = ''; // código que se estaba viendo al ir a elegir el vehículo
const SENSORES = new Set(['sensor_5v', 'sensor_temperatura', 'sonda_oxigeno', 'red_can']); // dependen de la alimentación del computador
const codigoReal = (c, m) => { const a = m && autoReal(slug(m)), q = a?.codigos[c]; return q ? { a, q, circ: conCables(a, circuitoDeAuto(m, a, q.circ)) } : null; };
// el circuito de este auto: el propio, o el general con sus fusibles
const circuitoDeAuto = (m, a, id) => { const c = circuitoPorId(id); if (c.real) return c; const t = armadosDe(m).find(x => x.id === a.tabla); return (t && esquemasDe(t).find(e => e.id === id)?.circuito) || c; };
const culpaDe = (c, r) => ({ cod: c, ...r.q, f: fallaDeCodigo(r.circ, r.q) });
// El código marcado en el circuito del auto: la pieza, su conector, el cable y el pin del computador.
function dondeReal(c, m, r) {
  const { a, q, circ } = r, k = circ.componentes.find(x => x.id === q.comp), url = `#/c/${q.circ}?auto=${slug(m)}&t=${a.tabla}&cod=${c}`;
  const quien = ref => { const i = ref.indexOf('.'), x = circ.componentes.find(y => y.id === ref.slice(0, i)), p = ref.slice(i + 1), n = x.pin?.[p] || (/^\d+$/.test(p) ? p : ''); return `${esc(x.nombre)}${n ? `, <b>pin ${n}</b>` : ''}`; };
  const visto = x => x.color || (a.sinColor && (x.pinDesde || x.pinHasta || x.nota)), xs = circ.conexiones.filter(x => visto(x) && [x.desde, x.hasta].some(z => z === q.ref));
  const fila = x => !x.color ? `<li><span>${quien(x.desde)} → ${quien(x.hasta)}${x.nota ? '. ' + esc(x.nota) : ''}</span></li>` : `<li>${muestra(x.color, x.franja)}<span><b>${esc(nombreColor(x.color, x.franja).replace(/^./, z => z.toUpperCase()))}</b>${quien(x.desde)} → ${quien(x.hasta)}${x.nota ? '. ' + esc(x.nota) : ''}</span></li>`;
  // la prueba que le toca: la que indica el código, la de ese pin, la de una pieza igual (otra rueda, otro solenoide) o la de esa pieza
  const pin = q.ref.slice(q.comp.length + 1), igual = p => { const i = p.ver?.indexOf('.'); return i > 0 && p.ver.slice(i + 1) === pin && circ.componentes.find(x => x.id === p.ver.slice(0, i))?.tipo === k.tipo; };
  const paso = circ.diagnostico[q.paso] || circ.diagnostico.find(p => p.ver === q.ref) || circ.diagnostico.find(igual) || circ.diagnostico.find(p => p.ver?.startsWith(q.comp + '.')) || circ.diagnostico[0];
  return `${selectorAnio(a)}${selectorMotor(a, conMotor)}${estadoAnio(a, circuitoPorId(q.circ))}<h2>Dónde está la falla</h2>${circ.real && EN_3D.has(slug(m)) ? `<div class="grandes">${grande(url3d(circ, 'cod=' + c), ICONO_3D, 'Ver la falla en el auto en 3D', 'La cámara viaja hasta la pieza y te dice qué medir', 'principal')}</div>` : ''}<section class="tarjeta falla-en"><h3>${esc(k.nombre)}${k.conector ? ` <span class="chip">${k.tipo === 'computador' ? '' : 'Conector '}${esc(k.conector)}</span>` : ''}</h3><p>${esc(q.txt)}</p>
      ${xs.length && k.tipo !== 'computador' ? `<h4>${q.falla ? 'Cable que acusa' : 'Cable que mirar'}</h4><ul class="cables-f">${xs.slice(0, 3).map(fila).join('')}</ul>` : ''}
      ${paso?.medir ? `<h4>Mide primero</h4><p>${esc(paso.medir.punto)}. ${esc(paso.medir.condicion)}. Debe dar: <b>${esc(paso.esperado)}</b>.</p>` : ''}</section>
    <div id="vivo-cod" data-cod="${esc(c)}"></div>
    <div class="grandes dos">${grande(url + '&buscar=1', 'medidor', 'Buscar la falla con el tester', 'Te dice dónde medir y va descartando', 'principal')}${grande(url, 'esquema', 'Todas las pruebas del circuito', esc(circ.nombre))}</div>
    <p class="fuente">El código indica el circuito que falla. La medición confirma si es la pieza, el cable o el conector.${circ.real ? ' ' + esc(a.aviso) : ''}</p>`;
}
function montarCodigo(c, m) { const d = document.getElementById('vivo-cod'), r = d && codigoReal(c, m); if (r) visor = crearVivo(d, r.a?.slug ? conPuestos(r.a, r.circ, conModulo(r.a.slug)) : r.circ, { culpa: culpaDe(c, r) }); }
function dondeRevisar(c, m, tabla) {
  const real = codigoReal(c, m); if (real) { codigoPendiente = ''; return dondeReal(c, m, real); }
  const este = m && autoReal(slug(m)), otro = este && motoresDe(este.slug).find(x => x.codigos[c]);
  if (otro) { codigoPendiente = ''; return `${selectorAnio(este)}${selectorMotor(este, conMotor, true)}<p class="aviso">${esc(c)} no corresponde al motor ${esc(este.motor)}: acusa una pieza que solo lleva el ${esc(otro.motor)}. Revisa que el motor elegido sea el de este auto.</p>`; }
  const id = circuitoDe(c), circ = CIRCUITOS.find(x => x.id === id);
  const enlace = (extra = '') => `#/c/${id}?cod=${c}${m ? '&auto=' + slug(m) : ''}${tabla ? '&t=' + tabla.id : ''}${extra}`;
  const abrir = circ ? `<div class="grandes dos">${grande(enlace(), ICONO[id] ? id : 'esquema', 'Ver el circuito en vivo', esc(circ.nombre), 'principal')}${grande(enlace('&buscar=1'), 'medidor', 'Buscar la falla con el tester', 'Te dice dónde medir y va descartando')}</div>` : '';
  if (!m) return `${abrir}<section class="tarjeta elegir-auto"><h3>¿En qué vehículo?</h3><p class="sub">Elígelo y verás el fusible, la caja y el circuito de ese auto para ${esc(c)}.</p>
      ${recientes().length ? `<div class="lista">${recientes().slice(0, 4).map(x => `<a class="item" href="${urlCodigo(c, x)}">${monograma(x.marca)}<div class="txt"><div class="tit">${esc(x.marca + ' ' + x.modelo)}</div></div></a>`).join('')}</div>` : ''}
      <div class="botones"><a class="boton acento" href="#/" data-elegir-auto="${esc(c)}">${ic('buscar')} Buscar el vehículo</a></div></section>`;
  codigoPendiente = '';
  const tablas = armadosDe(m), t = tabla || (tablas.length === 1 ? tablas[0] : null), nombre = esc(m.marca + ' ' + m.modelo);
  let fusibles = '';
  if (id && tablas.length) {
    const de = i => t && esquemasDe(t).find(e => e.id === i), e = de(id)?.fusibles.length ? de(id) : null, ecu = !e && SENSORES.has(id) ? de('alimentacion_ecu') : null, x = e || ecu;
    fusibles = `${tablas.length > 1 ? `<label class="campo version-c">Versión del auto<select data-version-cod="${esc(c)}"><option value="">Elige la versión</option>${tablas.map(y => `<option value="${esc(y.id)}" ${y === t ? 'selected' : ''}>${esc(versionTabla(y))}</option>`).join('')}</select></label>` : ''}
      ${x ? `<h3>${ecu ? 'Fusibles que alimentan el computador y sus sensores' : 'Fusibles que revisar primero'}</h3>${filasFusibles(x.fusibles)}${x.nota ? `<p class="fuente">${esc(x.nota)}</p>` : ''}<p class="fuente">Según la tabla de ${esc(versionTabla(t))}. Confirma con la tapa de la caja.</p>`
        : t ? `<p class="sub">La tabla de ${esc(versionTabla(t))} no dice qué fusible protege este sistema. <a href="#/t/${esc(t.id)}">Ver la tabla completa ›</a></p>` : ''}`;
  } else if (id && !tablasDe(m).length) fusibles = '<p class="sub">No hay tabla de fusibles de este modelo. Guíate por la tapa de la caja.</p>';
  if (!id) return `<h2>Dónde revisar en ${nombre}</h2><p class="sub">Este código no apunta a un solo circuito eléctrico: sigue las causas y las pruebas de abajo.</p>`;
  return `<h2>Dónde revisar en ${nombre}</h2>${fusibles}${abrir}`;
}
document.addEventListener('change', ev => { const s = ev.target.closest?.('[data-version-cod]'); if (!s) return; const p = new URLSearchParams(location.hash.split('?')[1] || ''); p.set('t', s.value); location.replace(`#/codigos/${s.dataset.versionCod}?${p}`); });
document.addEventListener('click', ev => { const b = ev.target.closest('[data-elegir-auto]'); if (b) codigoPendiente = b.dataset.elegirAuto; });

function fichaCodigo(c, m, tabla) {
  const k = codigoDe(c, m);
  if (!k.titulo) return `<section class="tarjeta codigo"><p class="cod-grande">${esc(c)}</p>
    <h2 class="grande-2">${k.generico ? 'No está en la lista de códigos' : 'Código propio de la marca'}</h2>
    <p>${k.generico ? 'Revisa que esté bien escrito. Los códigos genéricos que no figuran aquí están reservados o son muy recientes.' : `Es del grupo <b>${esc(k.sistema)}</b>, pero cada fabricante le da su propio significado: el mismo código puede ser otra falla en otra marca. Búscalo en el manual de servicio de la marca o con un escáner que tenga ese fabricante.`}</p></section>`;
  return `<section class="tarjeta codigo"><p class="cod-grande">${esc(c)}</p><h2 class="grande-2">${esc(k.titulo)}</h2>
      <p class="cod-datos">${[esc(k.grupo || k.sistema), k.luz ? 'Enciende la luz de falla' : k.revisar.airbag ? 'Avisa con la luz del airbag, no con la del motor' : /^C/i.test(c) ? 'Avisa con la luz de su sistema (ABS o dirección), no con la del motor' : 'Puede no encender la luz', k.limitado ? '<b>Puede quedar con potencia limitada</b>' : ''].filter(Boolean).join(' · ')}</p>
      ${k.ingles ? '<p class="fuente">La descripción está en inglés, como en la base de datos.</p>' : ''}</section>
    ${k.revisar.airbag ? '<div class="aviso rojo"><b>Sistema de airbag.</b> No midas con el tester los conectores del airbag ni de los pretensores: se pueden activar. Corta el contacto, desconecta la batería y sigue el procedimiento del fabricante.</div>' : ''}
    ${dondeRevisar(c, m, tabla)}
    ${k.causas.length ? `<section class="tarjeta"><h3>Causas frecuentes</h3><ol class="causas">${k.causas.map(x => `<li>${esc(x)}</li>`).join('')}</ol><p class="fuente">En orden general de probabilidad. Comprueba antes de cambiar piezas.</p></section>` : ''}
    ${k.revisar.pasos.length ? `<section class="tarjeta"><h3>Qué comprobar</h3><p>${esc(k.revisar.texto)}</p>${listaPuntos(k.revisar.pasos)}</section>` : ''}
    ${m ? codigoEnAuto(c, m) : ''}
    ${k.relacionados.length ? `<details class="tarjeta"><summary>Códigos relacionados</summary><div class="lista">${k.relacionados.map(x => itemCodigo(x, m)).join('')}</div></details>` : ''}`;
}
// Varios códigos a la vez: los que comparten circuito van juntos, y primero los de voltaje y comunicación.
function variosCodigos(cs, m) {
  const grupos = new Map();
  for (const c of [...cs].sort((a, b) => PRIMERO.test(b) - PRIMERO.test(a))) { const id = codigoReal(c, m)?.q.circ || circuitoDe(c) || ''; (grupos.get(id) || grupos.set(id, []).get(id)).push(c); }
  const orden = [...grupos].sort((a, b) => b[1].some(x => PRIMERO.test(x)) - a[1].some(x => PRIMERO.test(x)) || !a[0] - !b[0] || b[1].length - a[1].length);
  return `<h2 class="sin-margen">${cs.length} códigos, en este orden</h2>${cs.some(x => PRIMERO.test(x)) ? '<p class="aviso">Empieza por los primeros: los de voltaje y comunicación pueden causar los demás.</p>' : ''}
    ${orden.map(([id, l], i) => { const circ = id && circuitoPorId(id);
      return `<section class="grupo-cod"><h3><b class="num">${i + 1}</b>${circ ? esc(circ.nombre) : 'Otros códigos'}</h3>${circ && l.length > 1 ? `<p class="sub">${l.length} códigos del mismo circuito: una sola falla puede explicarlos.</p>` : ''}<div class="lista">${l.map(x => itemCodigo(x, m)).join('')}
        ${circ ? `<a class="item ir-c" href="#/c/${id}?cod=${l[0]}${m ? '&auto=' + slug(m) : ''}">${ic(ICONO[id] ? id : 'esquema')}<div class="txt"><div class="tit">Ver el circuito en vivo</div><div class="det">Corriente, voltajes y dónde medir</div></div></a>` : ''}</div></section>`; }).join('')}`;
}

async function vistaCodigos(cod, q) {
  const m = q.get('auto') ? todos().find(x => slug(x) === q.get('auto')) : null, aqui = location.hash;
  try { await esperar(cargarCodigos(), 'Cargando los códigos'); } catch (e) { if (location.hash === aqui) app.innerHTML = `${banda({ titulo: 'Códigos OBD2' })}<p class="aviso rojo">${esc(e.message)}</p>`; return; }
  if (location.hash !== aqui) return;
  const c = cod ? leerCodigos(cod)[0] : '';
  if (cod && !c) return noEncontrado('Ese código no tiene un formato válido.');
  const pie = `<p class="fuente">Significado de los códigos: <a href="https://github.com/foerbsnavi/OBDex" target="_blank" rel="noopener">OBDex ↗</a> (datos libres CC0), traducido para esta app. Las revisiones son pruebas eléctricas generales: si el fabricante indica otra cosa, vale la del fabricante.</p>`;
  const campo = `<div class="buscar una"><div class="fila-busqueda">${ic('buscar')}<input class="buscador" id="qc" type="search" placeholder="Ej: P0171" value="${esc(busquedaCodigo)}" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Código del escáner o nombre de la pieza"></div>${botonFoto(ic('camara'), m ? '' : 'amarillo')}</div>`;
  const volverA = [`#/codigos${m ? '?auto=' + slug(m) : ''}`, 'Buscar otro código'];
  if (c) { app.innerHTML = `${m ? bandaAuto(m, 'falla') + `<div class="migas"><a href="${volverA[0]}">‹ ${volverA[1]}</a></div>` : banda({ volver: volverA, titulo: 'Código ' + esc(c) })}${fichaCodigo(c, m, m && tablasDe(m).find(t => t.id === q.get('t')))}${pie}`; montarCodigo(c, m); return; }
  const ayuda = 'Escribe uno o varios códigos del escáner, o el nombre de la pieza.';
  app.innerHTML = `${m ? bandaAuto(m, 'falla') + subtitulo(`#/m/${slug(m)}/falla`, 'Diagnóstico', 'Códigos del escáner') + `<p class="sub">${ayuda}</p><div class="en-claro">${campo}</div>` : banda({ titulo: 'Códigos OBD2', sub: ayuda, abajo: campo })}
    <div id="foto-c"></div><div id="resc" aria-live="polite"></div>`;
  const qc = document.getElementById('qc'), res = document.getElementById('resc');
  const pintar = () => {
    busquedaCodigo = qc.value;
    const t = qc.value.trim(), cs = leerCodigos(t);
    if (!t) { res.innerHTML = `<h2 class="sin-margen">Códigos comunes</h2><div class="lista dos">${FRECUENTES.map(x => itemCodigo(x, m)).join('')}</div>
      <details class="tarjeta"><summary>Cómo leer un código</summary><dl class="datos"><dt>P</dt><dd>Motor y transmisión</dd><dt>C</dt><dd>Chasis: frenos, dirección y suspensión</dd><dt>B</dt><dd>Carrocería</dd><dt>U</dt><dd>Comunicación entre módulos</dd></dl>
        <p>Si el segundo carácter es 0, el significado es igual en todas las marcas. Si es 1, lo define cada fabricante.</p><p>Anota los códigos antes de borrarlos: al borrarlos también se pierden los datos guardados de la falla.</p></details>${pie}`; return; }
    if (cs.length === 1) { res.innerHTML = fichaCodigo(cs[0], m) + pie; montarCodigo(cs[0], m); return; }
    if (cs.length) { res.innerHTML = variosCodigos(cs, m) + pie; return; }
    const r = buscarCodigos(t), tope = 40;
    res.innerHTML = r.length ? `<h2 class="sin-margen">${r.length} ${r.length === 1 ? 'código' : 'códigos'}</h2><div class="lista">${r.slice(0, tope).map(x => itemCodigo(x, m)).join('')}</div>${r.length > tope ? `<p class="fuente">Se muestran los primeros ${tope}. Agrega otra palabra para acotar.</p>` : ''}${pie}`
      : '<p class="ninguno">Ningún código coincide. Un código tiene una letra (P, B, C o U) y cuatro caracteres, por ejemplo P0171.</p>';
  };
  const cerrarFoto = activarFotoCodigos(app.querySelector('.buscar'), document.getElementById('foto-c'), cs => { qc.value = cs.join(' '); pintar(); window.scrollTo(0, 0); }, () => { qc.value = busquedaCodigo = ''; res.innerHTML = ''; });
  qc.addEventListener('input', () => { cerrarFoto(); pintar(); });
  pintar();
}

// ----- ficha técnica del vehículo -----
const versionFicha = {};
function montarFicha(caja, m) {
  const fs = fichasDe(m), s = slug(m), i = Math.min(versionFicha[s] || 0, Math.max(fs.length - 1, 0)), f = fs[i], man = m.manual || {};
  const tablas = f ? tablasDe(m).filter(t => t.id === f.tabla) : tablasDe(m);
  const url = f ? f.url ?? (tablas[0]?.fuente.url || man.url) : '';
  const par = x => { const j = x.indexOf(': '); return `<dt>${esc(x.slice(0, j))}</dt><dd>${esc(x.slice(j + 2))}</dd>`; };
  const prefijos = (VIN_MODELOS[m.marca]?.[m.modelo] || '').split(' ').filter(Boolean);
  const id = f ? s + '|' + f.version : s;
  caja.innerHTML = `
    ${fs.length > 1 ? `<label class="campo version-ficha">Versión<select id="ver-ficha">${fs.map((x, k) => `<option value="${k}" ${k === i ? 'selected' : ''}>${esc(x.version)}</option>`).join('')}</select></label>` : f ? `<h2 class="grande-2">${esc(f.version.replace(/^./, x => x.toUpperCase()))}</h2>` : ''}
    <div class="fichas">
    <section class="tarjeta"><h3>Cajas de fusibles</h3>${tablas.length ? tablas.map(t => `<dl class="datos">${t.cajas.map(c => `<dt>${esc(c.nombre)}</dt><dd>${[c.fusibles.length ? c.fusibles.length + ' fusibles' : '', c.reles?.length ? c.reles.length + (c.reles.length === 1 ? ' relé' : ' relés') : ''].filter(Boolean).join(', ') || 'Sin detalle'}</dd>`).join('')}</dl><p><a href="#/t/${esc(t.id)}">${f ? 'Ver la tabla de fusibles' : esc(t.etiqueta)} ›</a></p>`).join('') : `<p>Sin tabla para esta versión. Usa la información de la tapa de la caja.</p>`}</section>
    ${f ? SECCIONES_FICHA.filter(([k]) => f[k]).map(([k, t]) => `<section class="tarjeta"><h3>${t}</h3><dl class="datos">${f[k].slice(1).map(par).join('')}</dl>${f[k][0] ? `<p class="fuente">Página ${f[k][0]} del PDF</p>` : ''}</section>`).join('') : ''}
    </div>
    ${f ? `${f.nota ? `<p class="aviso">${esc(f.nota)}</p>` : ''}<p class="fuente">Fuente: ${esc(f.fuente)}.${url ? ` <a href="${esc(url)}" target="_blank" rel="noopener">Abrir ↗</a>` : ''} Puede incluir motores o versiones que no se vendieron en Chile: compara con la pieza que trae el auto.${f.bateria ? '' : ' El manual no indica la medida de la batería: usa la que trae el auto.'}</p>`
      : `<p class="aviso">${m.propio ? 'Vehículo agregado en el taller: anota aquí lo que vayas midiendo.' : 'Todavía no hay datos técnicos para este modelo. Anota aquí lo que compruebes en el taller.'}</p>`}
    <div id="valores-auto"></div>
    <section class="tarjeta"><label class="campo sin-margen">Apuntes del taller<textarea id="nota-auto" rows="4" maxlength="2000" placeholder="Medida de batería, ampolletas, ubicación de relés…">${esc(notaDe(id))}</textarea></label><p class="fuente" id="nota-estado" role="status">Se guardan solos en este equipo. Lo de un auto en particular va en la ficha de su cliente.</p></section>
    ${m.propio ? '' : `<details class="tarjeta"><summary>Manual del propietario</summary><p>${esc(ESTADOS_MANUAL[man.estado])}</p>${man.nota ? `<p class="fuente">${esc(man.nota)}</p>` : ''}${man.url ? `<div class="botones"><a class="boton" href="${esc(man.url)}" target="_blank" rel="noopener">Abrir manual oficial ↗</a></div>` : ''}</details>`}
    ${prefijos.length ? `<details class="tarjeta"><summary>Comienzos de VIN conocidos</summary><p class="vin-txt">${prefijos.map(esc).join(' · ')}</p><p class="fuente">Sacados de las alertas de seguridad de SERNAC. No son todos los que existen.</p></details>` : ''}`;
  document.getElementById('ver-ficha')?.addEventListener('change', ev => { versionFicha[s] = +ev.target.value; montarFicha(caja, m); document.getElementById('ver-ficha').focus(); });
  montarResumenMediciones(document.getElementById('valores-auto'), m, { esc, mismoAuto: x => slug(x) === s, diagramas: '#/m/' + s + '/diagramas' });
  document.getElementById('nota-auto').addEventListener('input', ev => { document.getElementById('nota-estado').textContent = guardarNota(id, ev.target.value) ? 'Guardado en este equipo.' : 'No se pudo guardar en este equipo.'; });
}

// ----- circuito tipo -----
const estadoCircuito = { id: null, paso: 0, fallo: false, res: {} };

// Qué hoja del manual del auto y qué palabras del dibujo corresponden a cada circuito tipo.
const CIRCUITO_EN_AUTO = {
  luces_freno: [/luces exteriores|freno|stop/i, /STOP|BRAKE/], partida: [/partida|arranque/i, /STARTER|START|CRANK/],
  carga: [/partida|carga/i, /GENERATOR|ALTERNATOR|GEN |CHARG|BATTERY SENSOR/], electroventilador: [/electroventilador|enfriamiento|ventilador/i, /FAN/],
  bocina: [/bocina/i, /HORN/], faros: [/focos|faros|luces exteriores|delanteros/i, /HEADLAMP|HEADLIGHT|HIGH BEAM|LOW BEAM|DIMMER/],
  alzavidrios: [/alzavidrios|ventana/i, /WINDOW/], bomba_combustible: [/motor|combustible/i, /FUEL PUMP/],
  intermitentes: [/luces exteriores|intermitente|señal/i, /TURN|HAZARD|FLASHER/], aire_acondicionado: [/aire|climatizador/i, /COMPRESSOR|A\/C CLUTCH|CLUTCH/],
  retroceso: [/luces exteriores|retroceso/i, /BACKUP|BACK-UP|REVERSE/],
  luces_posicion: [/luces exteriores|posici/i, /PARK LAMP|PARKING|TAIL ?LAMP|LICENSE|MARKER/], neblineros: [/luces|neblin/i, /FOG/], limpiaparabrisas: [/limpia|lava/i, /WIPER|WASHER/], desempanador: [/desempa|luneta|vidrio/i, /DEFOG|DEFROST/],
  cierre_central: [/cierre|puerta/i, /DOOR LOCK|LOCK ACT/], toma_12v: [/toma|encendedor|accesorio/i, /POWER OUTLET|CIGAR|LIGHTER/], alimentacion_ecu: [/motor|inyecci|ecm|pcm|computador/i, /\bECM\b|\bPCM\b|ENGINE CONTROL|MAIN RELAY|POWERTRAIN RELAY/],
  encendido: [/motor|encendido/i, /COIL|SPARK/], sonda_oxigeno: [/motor|inyecci/i, /O2|OXYGEN|HO2S|AIR ?FUEL/], sensor_5v: [/motor|inyecci/i, /THROTTLE|TPS|APP\b|ACCEL|MAP\b|MANIFOLD ABS/], sensor_temperatura: [/motor|inyecci/i, /COOLANT|ECT|IAT|INTAKE AIR TEMP/],
  precalentamiento: [/motor|inyecci|diesel|diésel|precalent/i, /GLOW/], ventilador_interior: [/aire|climatizador|calefac/i, /BLOWER/], direccion_electrica: [/direcci/i, /STEERING|EPS\b|MDPS/], asiento_calefaccionado: [/asiento/i, /SEAT HEAT|HEATED SEAT/], luz_interior: [/luces interiores|interior/i, /DOME|COURTESY|MAP LAMP|ROOM LAMP|INTERIOR LAMP/],
  radio: [/radio|audio|sonido|entreten/i, /RADIO|AMPLIFIER|AUDIO/], limpialuneta: [/limpia|lava/i, /REAR WIPER|REAR WASHER/], espejos_calefaccionados: [/espejo|desempa/i, /MIRROR/], techo_corredizo: [/techo|sunroof/i, /SUNROOF|SUN ROOF|MOONROOF|SLIDING ROOF/], bomba_agua: [/motor|enfriamiento|refriger/i, /COOLANT PUMP|WATER PUMP/], luces_diurnas: [/luces exteriores|faros|diurna/i, /DAYTIME|DRL/], freno_mano_electrico: [/freno|abs/i, /PARK(ING)? BRAKE|EPB/],
  lavaparabrisas: [/limpia|lava/i, /WASHER/], lavafaros: [/faros|focos|lava/i, /HEADL\w+ (WASHER|CLEANER)/], alarma: [/alarma|antirrobo|seguridad/i, /THEFT|SIREN|ALARM|SECURITY/], caja_automatica: [/transmisi|caja/i, /TRANSMISSION|\bTCM\b|\bTCU\b|SHIFT SOLENOID/], toma_remolque: [/remolque|trailer/i, /TRAILER|TOW/], bomba_vacio: [/freno|vac[ií]o/i, /VACUUM PUMP/], calefactor_ptc: [/calefac|climatizador|aire/i, /\bPTC\b|AUX\w* HEATER/], portalon_electrico: [/portal[oó]n|maletero|puerta/i, /LIFTGATE|TAILGATE|BACK DOOR|HATCH/],
  neblinero_trasero: [/luces|neblin/i, /REAR FOG/], camara_retroceso: [/radio|audio|c[aá]mara|entreten/i, /CAMERA/], sensores_estacionamiento: [/estacionam|parking/i, /PARK(ING)? (ASSIST|AID|SENSOR|DISTANCE)|ULTRASONIC/], tablero_instrumentos: [/tablero|instrument/i, /INSTRUMENT CLUSTER|COMBINATION METER|INSTRUMENT PANEL CLUSTER|\bIPC\b/], asiento_electrico: [/asiento/i, /POWER SEAT|SEAT (MOTOR|ADJUST|SWITCH)|SLIDE MOTOR/], espejos_electricos: [/espejo/i, /MIRROR/],
  red_can: [/redes|datos|comunicaci|can\b/i, /CAN|DATA LINK|DLC|DIAGNOSTIC/], abs: [/abs|freno|estabilidad/i, /ABS|WHEEL SPEED|EBCM/], inyectores: [/motor|inyecci/i, /INJ/],
};
// Cables reales del auto para este circuito, sacados de los diagramas importados (campo `conexiones`).
function enEsteAuto(c, m) {
  const regla = CIRCUITO_EN_AUTO[c.id]; if (!regla) return '';
  return seccionEnAuto(m, regla[0], regla[1], 'En este auto, según su diagrama', 'Cables de este circuito leídos del manual del vehículo: color real, conector, pin y función.');
}
// Qué hoja del manual y qué componentes del dibujo mirar para cada código del escáner.
// Rangos SAE J2012 genéricos; si el código no calza, se muestran las hojas de su sistema.
function reglaCodigo(c) {
  const [l] = c, n = parseInt(c.slice(1), 16), entre = (a, b) => n >= parseInt(a, 16) && n <= parseInt(b, 16);
  if (l === 'U') return [/redes|datos|comunicaci|can\b/i, /CAN|LIN|BUS|DATA|DLC|DIAGNOSTIC/];
  if (l === 'C') return [/abs|freno|tracci|estabilidad/i, /WHEEL SPEED|ABS|BRAKE|EBCM|YAW/];
  if (l === 'B') return entre('0000', '00FF') ? [/airbag|srs|sujeci/i, /AIR ?BAG|SQUIB|IMPACT|PRETENS|CLOCKSPRING|OCCUPANT/] : [/carrocer|bcm|luces|cierre|ventana|tablero/i, /BODY CONTROL|BCM/];
  if (l !== 'P') return null;
  const motor = /motor|inyecci|encendido|ecm|pcm|computador/i;
  if (entre('0560', '0563') || entre('0620', '0625')) return [/carga|partida|distribuci/i, /GENERATOR|ALTERNATOR|BATTERY|GEN /];
  if (entre('0300', '0312') || entre('0350', '0362')) return [motor, /COIL|IGN|INJ|SPARK/];
  if (entre('0200', '0212') || entre('0261', '0296')) return [motor, /INJ/];
  if (entre('0335', '0339')) return [motor, /CRANK|CKP/];
  if (entre('0340', '0349') || entre('0365', '0369')) return [motor, /CAM|CMP/];
  if (entre('0100', '0104')) return [motor, /MAF|MASS AIR/];
  if (entre('0105', '0109')) return [motor, /MAP|MANIFOLD ABS|BARO/];
  if (entre('0110', '0114')) return [motor, /INTAKE AIR|IAT/];
  if (entre('0115', '0119') || entre('0125', '0128')) return [motor, /COOLANT|ECT|THERMOSTAT/];
  if (entre('0120', '0124') || entre('0220', '0229') || entre('2135', '2138')) return [motor, /THROTTLE|TP\b|TPS|APP|ACCEL/];
  if (entre('0130', '0167') || entre('2195', '2199')) return [motor, /O2|OXYGEN|HO2S|A\/F|AIR ?FUEL/];
  if (entre('0170', '0175')) return [motor, /MAF|O2|OXYGEN|INJ|FUEL/];
  if (entre('0230', '0233') || entre('0460', '0464')) return [/motor|combustible|bomba/i, /FUEL PUMP|FUEL LEVEL|FPCM|FUEL TANK/];
  if (entre('0325', '0334')) return [motor, /KNOCK/];
  if (entre('0400', '0409')) return [motor, /EGR/];
  if (entre('0440', '0459')) return [motor, /EVAP|PURGE|VENT|CANISTER/];
  if (entre('0480', '0485')) return [/enfriamiento|ventilador|electroventilador/i, /FAN/];
  if (entre('0500', '0503')) return [/motor|tablero|velocidad|transmisi|abs/i, /VEHICLE SPEED|VSS|OUTPUT SPEED|WHEEL SPEED/];
  if (entre('0505', '0509')) return [motor, /IDLE|IAC|THROTTLE/];
  if (entre('0600', '06FF')) return [motor, /ECM|PCM|POWERTRAIN|ENGINE CONTROL|GROUND|POWER/];
  if (entre('0700', '0999')) return [/transmisi|caja/i, /TRANS|TCM|SHIFT|SOLENOID|RANGE|TURBINE/];
  return [motor, null];
}
function codigoEnAuto(c, m) {
  const regla = reglaCodigo(c); if (!regla) return '';
  const [hoja, palabra] = regla;
  if (!palabra) {
    const hojas = diagramasDe(m).filter(d => hoja.test((d.sistema || '') + ' ' + d.titulo));
    return hojas.length ? `<h2>Diagramas de este auto para este código</h2><div class="grandes">${grande('#/m/' + slug(m) + '/diagramas', 'manual', 'Ver los diagramas del motor', 'Elige el año y la versión')}</div>` : '';
  }
  return seccionEnAuto(m, hoja, palabra, 'Qué medir en este auto', 'Componentes de este código en el diagrama del vehículo: color real del cable, conector, pin y función. Mide ahí antes de cambiar piezas.');
}
function seccionEnAuto(m, hoja, palabra, titulo, texto) {
  // Los diagramas de la carpeta del equipo traen sus cables en el archivo del año: esos
  // grupos se leen recién cuando el mecánico abre su año y versión.
  const grupos = new Map();
  for (const d of diagramasDe(m)) {
    if (!hoja.test((d.sistema || '') + ' ' + d.titulo)) continue;
    if (!d.conexiones && !d.externo) continue;
    const k = anioDe(d) + ' · ' + (claveVersion(d) ? sinModelo(claveVersion(d), m.modelo) : 'versión sin nombre');
    if (!grupos.has(k)) grupos.set(k, []);
    grupos.get(k).push(d);
  }
  const cablesDe = d => (d.conexiones?.cables || []).filter(x => (x.e || []).some(e => palabra.test((e.n || '') + ' ' + (e.f || '') + ' ' + (e.a || ''))));
  for (const [k, ds] of grupos) if (ds.every(d => d.conexiones) && !ds.some(d => cablesDe(d).length)) grupos.delete(k);
  if (!grupos.size) return '';
  const ks = [...grupos.keys()].sort((a, b) => b.localeCompare(a));
  pintarGrupoCables = ds => ds.map(d => ({ d, cables: cablesDe(d) })).filter(g => g.cables.length).map(g => `<p class="fuente"><a href="#/diag/${esc(g.d.id)}">${esc(g.d.titulo)} ›</a></p><div class="lista">${g.cables.slice(0, 40).map(x => `<div class="item cx-item"><div class="txt"><div class="tit">${colorCable(x.c, esc)}${x.k ? ` <span class="chip">${esc(x.k)}</span>` : ''}</div>${(x.e || []).map(e => `<div class="det">${esc(textoExtremo(e))}</div>`).join('')}<div class="det">Página ${x.p} · <a href="#/diag/${esc(g.d.id)}?cable=${g.d.conexiones.cables.indexOf(x)}">Ver en la hoja ›</a></div></div></div>`).join('')}</div>`).join('') || '<p class="sub">Este año y versión no tiene cables de este sistema en el dibujo.</p>';
  gruposCables = grupos;
  return `<h2>${esc(titulo)}</h2>
    <p class="sub">Elige el año y la versión. Cada cable tiene <b>Ver en la hoja ›</b>.</p><details class="como"><summary>¿Qué es esto?</summary><p class="fuente">${esc(texto)} Confírmalo en la hoja antes de medir.</p></details>
    ${ks.slice(0, 40).map(k => { const ds = grupos.get(k), listos = ds.every(d => d.conexiones);
      return `<details class="tarjeta" data-grupo-cx="${esc(k)}" ${ks.length === 1 && listos ? 'open' : ''}><summary>${esc(k)}${listos ? ' · ' + ds.reduce((n, d) => n + cablesDe(d).length, 0) + ' cables' : ''}</summary>
      <div data-cx-cuerpo>${listos ? pintarGrupoCables(ds) : '<p class="cargando">Leyendo los cables…</p>'}</div></details>`; }).join('')}${ks.length > 40 ? `<p class="fuente">Hay ${ks.length} versiones; se muestran las 40 más nuevas.</p>` : ''}`;
}
let gruposCables = new Map(), pintarGrupoCables = () => '';
document.addEventListener('toggle', async ev => {
  const det = ev.target; if (!det.open || !det.dataset?.grupoCx) return;
  const ds = gruposCables.get(det.dataset.grupoCx); if (!ds || ds.every(d => d.conexiones)) return;
  await esperar((async () => { for (const d of ds) await completarDiagrama(d); })(), 'Leyendo los cables');
  const c = det.querySelector('[data-cx-cuerpo]'); if (c) c.innerHTML = pintarGrupoCables(ds);
}, true);
// Fusibles de un sistema, con el mismo aspecto de la tabla: amperaje en su color, número, caja y texto del manual.
// el dibujo de un sensor muestra solo el contacto del computador: sin el relé de control tampoco trabaja
const tambienAlim = (c, a, cod) => { const al = c.real && a?.circuitos.find(x => x.base === 'alimentacion_ecu'), ecu = c.real && c.componentes.some(k => k.tipo === 'computador');
  return al && ecu && al.id !== c.id && !c.componentes.some(k => k.tipo === 'rele' && k.nombre === 'Relé de control del motor') ? `<p class="aviso">El computador del motor también se alimenta por el relé de control. Si fallan varios sensores a la vez, revisa primero <a href="#/c/${al.id}?auto=${a.slug}">${esc(al.nombre)}</a>.</p>` : ''; };
const filasFusibles = fs => `<div class="filas">${fs.filter((f, i) => fs.findIndex(x => x.caja === f.caja && x.pos === f.pos && x.circ === f.circ && x.variante === f.variante) === i).map(f => filaFusible({ ...f, nota: [f.caja, f.nota].filter(Boolean).join('. ') }, '')).join('')}</div>`;
let visor = null;
const verRef = (c, k) => { const x = k && c.conexiones.find(w => (w.color || w.pinDesde || w.pinHasta) && [w.desde, w.hasta].some(r => r.startsWith(k + '.'))); return x && [x.desde, x.hasta].find(r => r.startsWith(k + '.')); };
const accionImprimir = `<button type="button" class="boton" id="imprimir-c">Imprimir hoja de trabajo</button>`;
// Un circuito con dos cableados se abre en el elegido. Si el enlace trae un código o un punto, se respeta el que dice.
function segunModulo(id, q) { const a = autoDeCircuito(id), c = a?.circuitos.find(x => x.id === id); if (!c?.pareja || q.get('cod') || q.get('ver') || !!c.modulo === conModulo(a.slug)) return id; return c.pareja; }
const ONDAS = { // señales para el osciloscopio de cada auto, y de dónde salen
  'chevrolet-sail': [() => import('../conocimiento/autos/sail-ondas.js'), 'Medido en un Sail 1.4 de 2012 en buen estado. En otro auto igual puede cambiar un poco.'],
  'hyundai-accent-verna': [() => import('../conocimiento/autos/accent-rb-ondas.js'), 'Voltajes medidos por Hyundai en un Accent 1.6 de 2012; el 1.4 usa los mismos pines. Las formas del cigüeñal y de las levas salen de su manual. Las otras son la forma típica de cada pieza.'],
};
function vistaCircuito(id, q) {
  const a = autoDeCircuito(id) || autoReal(q.get('auto')); if (a && !circuitoPorId(id)) id = generalDe(id) || id; id = a?.reemplaza[id] || id; // este auto tiene su propia versión de ese circuito
  id = segunModulo(id, q);
  const propio = autoDeCircuito(id); if (propio) elegirMotor(propio.slug, propio.id); // los códigos y el conector siguen al motor de este circuito
  const c = circuitoPorId(id);
  if (!c) return noEncontrado();
  if (estadoCircuito.id !== id) Object.assign(estadoCircuito, { id, paso: 0, fallo: false, res: {} });
  const nombreDe = ref => {
    const [cid, pin] = ref.split('.');
    const comp = c.componentes.find(x => x.id === cid);
    return `${esc(comp ? comp.nombre : cid)} <span class="chip">${esc(comp?.pin?.[pin] ? 'pin ' + comp.pin[pin] : /^[A-D]?\d+$/.test(pin) && c.vivo?.mod?.[cid] ? 'pin ' + pin : pin)}</span>`;
  };
  const rolNombre = { potencia: 'Potencia', mando: 'Mando (control)', masa: 'Masa' };
  const autoUrl = propio ? propio.slug : q.get('auto'), m = autoUrl ? todos().find(x => slug(x) === autoUrl) : null;
  // Esquema con los fusibles reales: el de la versión elegida; si el modelo tiene una sola tabla, ese.
  const armados = m ? armadosDe(m).flatMap(t => esquemasDe(t).filter(e => e.id === id).map(e => ({ t, e }))) : [];
  const arm = armados.find(x => x.t.id === q.get('t')) || (armados.length === 1 && !enCatalogo(m) && armadosDe(m).length === 1 ? armados[0] : null);
  const cod = leerCodigos(q.get('cod') || '')[0], otros = armados.filter(x => x !== arm), volverCod = cod ? `#/codigos/${cod}${m ? '?auto=' + slug(m) : ''}` : '';
  const dib = conCables(a, arm ? { ...arm.e.circuito } : c), cr = cod && codigoReal(cod, m), culpa = cr?.q.circ === id ? culpaDe(cod, cr) : null;
  const fusReal = c.real ? c.componentes.filter(k => k.tipo === 'fusible').map(k => { const { pos, amp, usa } = k.reales?.[0] || { pos: k.codigo, amp: k.amperes }, es = f => f.pos === pos && f.amp === amp && (!usa || f.circ.includes(usa)), t = tablasDe(m).find(x => x.id === propio.tabla), cj = t?.cajas.find(x => x.fusibles.some(es)), f = cj?.fusibles.find(es); return f ? { ...f, caja: cj.nombre } : { pos, amp: k.amperes, circ: k.nombre, caja: k.ubicacion }; }) : null;
  app.innerHTML = `
    ${m ? bandaAuto(m, 'falla') + subtitulo(volverCod || `#/m/${slug(m)}/falla`, cod ? 'Código ' + cod : 'Todos los sistemas', esc(c.nombre)) : banda({ volver: cod ? [volverCod, 'Código ' + cod] : ['#/biblioteca/circuitos', 'Circuitos y diagnóstico'], titulo: esc(c.nombre) })}
    ${armados.length > 1 || (armados.length && !arm) ? `<label class="campo version-c">Versión del auto<select id="version-c">${arm ? '' : '<option value="">Elige la versión para ver sus fusibles</option>'}${armados.map(x => `<option value="${esc(x.t.id)}" ${x === arm ? 'selected' : ''}>${esc(versionTabla(x.t))}</option>`).join('')}</select></label>` : ''}
    ${!c.real && a?.anio && m ? selectorAnio(a) + `<p class="aviso estado-anio"><b>${esc(a.anio.etiqueta)}.</b> Este dibujo muestra cómo funciona el circuito. No trae los pines ni los colores de cable de estos años.</p>` : ''}${c.real ? `${selectorAnio(propio)}${selectorMotor(propio, x => { const p = new URLSearchParams(location.hash.split('?')[1] || ''); p.delete('ver'); p.set('auto', x.slug); return `#/c/${x.circuitos.find(y => y.id.slice(4) === id.slice(4))?.id || x.circuitos[0].id}?${p}`; })}${c.pareja ? selectorModulo(propio, n => conModuloEn(c, n)) : ''}<p class="sub">${propio.sinColor ? esc(propio.aviso) : propio.sinCara ? 'Pines y colores de cable de este auto.' : 'Pines, colores de cable y conectores de este auto.'}</p>${propio.limite ? `<p class="aviso">${esc(propio.limite)}</p>` : ''}${estadoAnio(propio, c)}${entreAnios(propio, c)}` : ''}
    ${c.real && EN_3D.has(propio.slug) ? `<div class="grandes">${grande(url3d(c, cod ? 'cod=' + cod : ''), ICONO_3D, 'Recorrerlo en el auto en 3D', 'La cámara te lleva pieza por pieza, o practica con una falla escondida', 'principal')}</div>` : ''}<div id="vivo"></div>${tambienAlim(c, propio, cod)}
    ${fusReal ? `<h2>Fusibles de este circuito</h2>${filasFusibles(fusReal)}<div class="cf-circ">${cajasDeCircuito(propio, c, conModulo(propio.slug))}</div>` : ''}${arm ? `<h2>Fusibles en ${esc(versionTabla(arm.t))}</h2>${filasFusibles(arm.e.fusibles)}
    ${arm.e.nota ? `<p class="aviso">${esc(arm.e.nota)}</p>` : ''}<p class="fuente">Fuente: ${esc(arm.t.etiqueta.split(' · ').slice(1).join(' · '))}. Compara el año y la versión, y confirma con la tapa de la caja. <a href="#/t/${esc(arm.t.id)}">Ver la tabla completa ›</a></p>` : ''}
    <div id="onda-c"></div>
    <h2>Paso a paso con el tester</h2>
    <div id="diag"></div>
    <div class="grandes">${accionImprimir}</div>
    <div id="donde-c">${dondeEsta(arm ? arm.e.circuito : c)}</div>
    ${m ? enEsteAuto(c.real ? { ...c, id: c.base } : c, m) : ''}
    <details class="tarjeta"><summary>Cómo funciona y variantes</summary><p>${esc(c.desc)}</p>${(c.variantes || []).length ? `<ul class="limpia">${c.variantes.map(v => `<li>${esc(v)}</li>`).join('')}</ul>` : ''}</details>
    <details class="tarjeta" id="cods-c"><summary>Códigos del escáner de este circuito</summary><div></div></details>
    <details class="tarjeta"><summary>Lista de conexiones</summary>
      ${dib.conexiones.map(x => `<div class="cx"><span class="linea rol-${esc(x.rol)}" title="${esc(rolNombre[x.rol] || x.rol)}"></span>${nombreDe(x.desde)} → ${nombreDe(x.hasta)}${x.color ? ` <span class="cx-c">${muestra(x.color, x.franja)}${esc(nombreColor(x.color, x.franja))}${x.resp === 'no' ? ', por comprobar' : ''}</span>` : ''}</div>`).join('')}
    </details>
    ${c.real ? `<p class="fuente">${propio.sinColor ? 'Pines' : 'Pines, colores y conectores'}: ${esc(c.fuente || propio.fuente)}. ${propio.sinColor ? 'Fusibles: tabla de Hyundai Chile.' : esc(propio.aviso)} Los voltajes son los de un circuito en buen estado con 12,6 V de batería; los de las señales de sensores son un ejemplo.</p>` : `<p class="fuente">${arm ? 'Dibujo general con los fusibles de esta versión según su tabla.' : 'Dibujo general, sin datos de un auto en particular.'} Los colores de cable, los pines y los relés cambian en cada modelo: confírmalos en el auto. Los voltajes son los de un circuito en buen estado con 12,6 V de batería.</p>
    <div class="grandes">${grande(`#/mis/nuevo?desde=${esc(c.id)}${m ? '&modelo=' + slug(m) : ''}`, 'lapiz', 'Dibujar este circuito para un vehículo', 'Parte de este esquema y se corrige con lo medido')}</div>`}`;
  document.getElementById('version-c')?.addEventListener('change', ev => { if (ev.target.value) location.replace(`#/c/${id}?auto=${slug(m)}&t=${ev.target.value}${cod ? '&cod=' + cod : ''}`); });
  document.getElementById('cods-c').addEventListener('toggle', async ev => {
    const d = ev.target.querySelector('div'); if (!ev.target.open || d.innerHTML) return;
    await esperar(cargarCodigos(), 'Cargando los códigos');
    const l = c.real ? Object.keys(propio.codigos).filter(x => propio.codigos[x].circ === id) : codigosDeCircuito(id); d.innerHTML = l.length ? `<div class="lista">${l.slice(0, 30).map(x => itemCodigo(x, m)).join('')}</div>` : '<p class="sub">Este circuito no suele dejar códigos en el escáner.</p>';
  });
  visor = crearVivo(document.getElementById('vivo'), c.real ? conPuestos(propio, dib, conModulo(propio.slug)) : dib, { modo: q.get('buscar') ? 'guia' : '', culpa, ver: verRef(dib, q.get('ver')), en3d: c.real && EN_3D.has(propio.slug) ? r => url3d(c, 'ver=' + encodeURIComponent(r)) : null });
  if (c.real) ONDAS[propio.slug]?.[0]().then(async ({ default: o }) => { // señales medidas con osciloscopio
    const w = o[id.replace(/^[^_]+_/, '')], d = document.getElementById('onda-c'); if (!w || !d || estadoCircuito.id !== id) return;
    const { crearOnda } = await import('./onda.js'); if (!d.isConnected) return; d.innerHTML = '<h2>La señal en el osciloscopio</h2><div></div><p class="fuente">' + ONDAS[propio.slug][1] + '</p>';
    crearOnda(d.children[1], { ...w, cable: r => { const q = dib.conexiones.find(y => (y.desde === r || y.hasta === r) && y.color); return q ? 'cable ' + nombreColor(q.color, q.franja).toLowerCase() : ''; }, ver: r => { document.getElementById('vivo').scrollIntoView({ block: 'start', behavior: 'smooth' }); visor.ir(r); } });
  }).catch(() => {});
  if (c.real) MODELOS_3D[propio.slug]?.().then(x => { const d = document.getElementById('donde-c'); if (d && estadoCircuito.id === id) d.innerHTML = dondeEsta(c, x.default); }).catch(() => {});
  document.getElementById('imprimir-c').addEventListener('click', () => esperar(import('./imprimir.js').then(x => x.imprimirCircuito(c.real ? conPuestos(propio, c, conModulo(propio.slug)) : c, { arm, auto: m, version: c.real ? propio.nombre : arm ? versionTabla(arm.t) : '' })), 'Preparando la hoja'));
  app.querySelectorAll('.entre-anios [data-ir]').forEach(b => b.addEventListener('click', () => { document.getElementById('vivo').scrollIntoView({ block: 'start', behavior: 'smooth' }); visor.ir(b.dataset.ir); }));
  document.getElementById('donde-c').addEventListener('click', e => { const b = e.target.closest('[data-pieza], [data-pl]'); if (b) visor.pieza(b.dataset.pieza || b.dataset.pl); });
  pintarDiagnostico(c);
}

function pintarDiagnostico(c) {
  const d = document.getElementById('diag'), E = estadoCircuito, { paso, fallo, res } = E;
  const total = c.diagnostico.length, p = c.diagnostico[paso];
  const prueba = pruebaDe(p);
  const notaValor = p?.valor ? VALORES_REFERENCIA.find(x => x.id === p.valor)?.nota : '';
  const reiniciar = '<button type="button" class="enlace" data-acc="reiniciar">Empezar de nuevo</button>';
  const cuerpo = !p ? `<p class="num">${total} pasos revisados</p><h3>${Object.values(res).includes('rep') ? 'Revisión terminada, con reparaciones' : 'Todas las mediciones son correctas'}</h3>
      <p>Si la falla sigue, revisa las variantes de más abajo: en autos recientes el circuito puede pasar por un módulo.</p><div class="diag-pie">${reiniciar}</div>`
    : `<p class="num">Paso ${paso + 1} de ${total}</p><h3 tabindex="-1">${esc(p.paso)}</h3>
      ${p.medir ? `<dl class="medir"><dt>${prueba.ojo ? 'Cómo' : 'Medir'}</dt><dd>${esc(prueba.nombre)}</dd><dt>${prueba.ojo ? 'Revisa' : 'Dónde'}</dt><dd>${esc(p.medir.punto)}</dd>${p.medir.condicion && !/^cualquiera/i.test(p.medir.condicion) ? `<dt>Con</dt><dd>${esc(p.medir.condicion)}</dd>` : ''}</dl>` : ''}
      <div class="esperado"><span>${prueba?.ojo ? 'Qué debe pasar' : 'Valor esperado'}</span><b>${esc(p.esperado)}</b></div>
      ${pasoEnDibujo(c, paso) ? '<button type="button" class="enlace" data-acc="dibujo">Ver el punto en el dibujo</button>' : ''}
      ${fallo ? `<div class="causa"><b>Revisa aquí</b>${esc(p.siNo || 'Corrige este punto antes de seguir.')}</div>
        <div class="respuesta"><button type="button" class="boton solo" data-acc="seguir">Reparado, continuar</button></div>`
      : `<div class="respuesta">${p.medir || p.siNo ? '<button type="button" class="boton bien" data-acc="bien">Correcto</button><button type="button" class="boton falla" data-acc="mal">Con falla</button>' : '<button type="button" class="boton solo" data-acc="bien">Siguiente</button>'}</div>`}
      ${prueba?.comoSeHace ? `<details><summary>Cómo se mide</summary><p>${esc(prueba.comoSeHace)}</p>${prueba.cuidado ? `<p class="fuente">${esc(prueba.cuidado)}</p>` : ''}${notaValor ? `<p class="fuente"><b>Sobre el valor:</b> ${esc(notaValor)}</p>` : ''}</details>` : ''}
      ${paso || fallo ? `<div class="diag-pie">${paso ? '<button type="button" class="enlace" data-acc="atras">Paso anterior</button>' : ''}${reiniciar}</div>` : ''}`;
  d.innerHTML = `<section class="diag"><ol class="diag-pasos" aria-label="Pasos">${c.diagnostico.map((x, i) => `<li class="${i === paso ? 'si' : res[i] || ''}"><button type="button" data-paso="${i}" data-n="${i + 1}" title="${esc(x.paso)}" ${i === paso ? 'aria-current="step"' : ''}>${esc(x.paso)}</button></li>`).join('')}</ol><div class="diag-paso">${cuerpo}</div></section>`;
  d.querySelectorAll('[data-acc], [data-paso]').forEach(b => b.addEventListener('click', () => {
    const a = b.dataset.acc;
    if (a === 'dibujo') { visor?.ir(pasoEnDibujo(c, paso)); return; }
    if (b.dataset.paso) Object.assign(E, { paso: +b.dataset.paso, fallo: false });
    else if (a === 'bien' || a === 'seguir') { res[paso] = a === 'bien' ? 'ok' : 'rep'; Object.assign(E, { paso: paso + 1, fallo: false }); }
    else if (a === 'mal') E.fallo = true;
    else if (a === 'atras') Object.assign(E, { paso: paso - 1, fallo: false });
    else Object.assign(E, { paso: 0, fallo: false, res: {} });
    pintarDiagnostico(c);
  }));
}

function vistaEsquema(id) {
  const ci = CIRCUITOS.findIndex(c => c.id === id);
  app.innerHTML = `
    ${banda({ volver: ['#/biblioteca/circuitos', 'Circuitos y diagnóstico'], titulo: 'Todos los circuitos', sub: 'Elige un circuito o toca un cable para ver su recorrido.' })}
    <div id="visor" class="visor-ancho"></div>`;
  crearVisor(document.getElementById('visor'), CIRCUITOS, { titulo: 'Circuitos tipo', circuito: ci >= 0 ? ci : null });
}

// ----- diagrama de distribución de fusibles -----
function vistaDistribucion(id) {
  const t = (TABLAS || []).find(x => x.id === id);
  if (!t) return noEncontrado(tablasError ? 'Las tablas de fusibles no están cargadas en este equipo.' : undefined);
  const m = MODELOS_TOP.find(x => x.marca === t.marca && x.modelo === t.modelo);
  app.innerHTML = `
    ${cabVersion(m, t, 'diagrama')}
    <div id="dist"></div>
    <div class="aviso">Armado con la tabla de fusibles de esta versión: dice qué protege cada fusible, no los colores de cable ni de qué alimentación viene cada uno. Ante cualquier diferencia, vale lo que indica la tapa de la caja.</div>
    ${t.nota ? `<p class="fuente">${esc(t.nota)}</p>` : ''}
    ${t.fuente.url ? `<p class="fuente"><a href="${esc(t.fuente.url)}" target="_blank" rel="noopener">${tercero(t) ? 'Ver la página' : 'Ver el manual'} ↗</a></p>` : ''}`;
  crearDistribucion(document.getElementById('dist'), t, { terminos: terminosBusqueda });
}

// ----- circuitos levantados -----
const fecha = iso => iso ? new Date(iso).toLocaleDateString('es-CL') : '';
const accionesDiagrama = q => `<div class="botones parejos"><a class="boton acento" href="#/mis/nuevo${q}">${ic('lapiz')} Dibujar circuito</a><a class="boton claro" href="#/subir${q}">${ic('subir')} Subir foto o PDF</a></div>`;
function itemLevantado(c, sinAuto) {
  const v = c.vehiculo || {};
  const auto = [v.marca, v.modelo, v.anio].filter(Boolean).join(' ') || 'Vehículo sin indicar';
  return `<a class="item" href="#/mis/${esc(c.id)}">${ic('esquema')}<div class="txt"><div class="tit">${esc(c.nombre)}</div><div class="det">${sinAuto ? (v.anio ? esc(v.anio) + ' · ' : '') : esc(auto) + ' · '}Circuito dibujado · ${c.componentes.length} componentes · ${esc(fecha(c.modificado))}</div></div></a>`;
}
function itemDiagrama(d, sinAuto) {
  const n = d.archivos.length;
  return `<a class="item sis" style="--c:${visualSistema((d.sistema || '') + ' ' + d.titulo).color}" href="#/diag/${esc(d.id)}">${ic(visualSistema((d.sistema || '') + ' ' + d.titulo).icono)}<div class="txt"><div class="tit">${esc(d.titulo)}</div><div class="det">${esc([sinAuto ? '' : `${d.marca} ${d.modelo}`, d.anios, textoVersion(d) || claveVersion(d), `${n} ${n === 1 ? 'archivo' : 'archivos'}`, fecha(d.modificado)].filter(Boolean).join(' · '))}</div></div></a>`;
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
  const autos = new Map(), sueltos = [];
  for (const [v, cosa] of [...ds.map(d => [d, d]), ...ls.map(c => [c.vehiculo || {}, c])]) {
    if (!v.marca || !v.modelo) { sueltos.push(cosa); continue; }
    const a = autos.get(slug(v)) || autos.set(slug(v), { v: canon(v), cosas: [], t: '' }).get(slug(v));
    a.cosas.push(cosa); if ((cosa.modificado || '') > a.t) a.t = cosa.modificado;
  }
  app.innerHTML = `
    ${banda({ titulo: 'Guardados', sub: ds.length + ls.length ? `${cuenta(ds.length + ls.length, 'documento', 'documentos')} en este equipo` : 'Los diagramas que subas o dibujes quedan aquí, ordenados por vehículo.', abajo: accionesDiagrama('') })}
    ${AVISO_SIN_GUARDAR()}
    ${tarjetaCarpeta(false)}
    ${[...autos.values()].sort((a, b) => b.t.localeCompare(a.t)).map(a => `<h2><a class="titulo-enlace" href="#/m/${slug(a.v)}/diagramas">${esc(a.v.marca + ' ' + a.v.modelo)}</a></h2><div class="lista">${a.cosas.length > MUCHOS_DIAGRAMAS ? resumenDiagramas(a.v, a.cosas) : a.cosas.map(x => x.archivos ? itemDiagrama(x, true) : itemLevantado(x, true)).join('')}</div>`).join('')}
    ${sueltos.length ? `<h2>Sin vehículo asignado</h2><div class="lista">${sueltos.map(x => itemLevantado(x)).join('')}</div>` : ''}
    <section class="tarjeta preferencias"><h3>Pantalla</h3><label class="check"><input type="checkbox" data-modo-taller ${modoTaller() ? 'checked' : ''}> Modo taller: letra y botones más grandes y más contraste (para usar con guantes o poca luz)</label></section>
    <details class="tarjeta"><summary>Respaldo y traspaso a otro equipo</summary>
      <p>La información se guarda únicamente en este equipo. Para respaldarla o usarla en otro, expórtala a un archivo.</p>
      <div class="botones">
        <button type="button" class="boton claro" id="expd" ${ds.length ? '' : 'disabled'}>Exportar diagramas</button>
        <button type="button" class="boton claro" id="expc" ${listarAutos().length && conSesion() ? '' : 'disabled'}>Exportar clientes</button>
        <button type="button" class="boton claro" id="exp" ${ls.length ? '' : 'disabled'}>Exportar circuitos</button>
        <button type="button" class="boton claro" id="expm" ${hayMediciones() ? '' : 'disabled'}>Exportar mediciones y revisiones</button>
        <label class="boton claro">Importar archivos<input type="file" id="imp" accept=".json,application/json" multiple hidden></label>
        <label class="boton claro">Importar una carpeta<input type="file" id="imp-carpeta" webkitdirectory multiple hidden></label>
        <p class="fuente" id="imp-estado" aria-live="polite"></p>
      </div>
    </details>`;
  const hoy = new Date().toISOString().slice(0, 10);
  document.getElementById('exp').addEventListener('click', () => descargar(`circuitos-taller-${hoy}.json`, exportar()));
  document.getElementById('expm').addEventListener('click', () => descargar(`mediciones-taller-${hoy}.json`, exportarMediciones()));
  document.getElementById('expc').addEventListener('click', () => { descargar(`clientes-taller-${hoy}.json`, exportarClientes()); marcarRespaldo(); });
  document.getElementById('expd').addEventListener('click', async ev => {
    const b = ev.currentTarget, espera = cargando('Preparando el archivo', 'Con muchos diagramas puede tardar unos segundos.'); b.disabled = true;
    try { descargar(`diagramas-taller-${hoy}.json`, await exportarDiagramas()); } catch (e) { aviso('No se pudo crear el archivo: ' + e.message); }
    espera.fin(); b.disabled = false;
  });
  // Varios archivos o una carpeta entera (por ejemplo lemon-ordenado/Toyota): uno tras otro.
  const importarVarios = async ev => {
    const campo = ev.target, fs = [...campo.files].filter(f => /\.json$/i.test(f.name)), estado = document.getElementById('imp-estado');
    if (!fs.length) return;
    if (fs.length === 1 && campo.id === 'imp') return importarUno(ev);
    const espera = cargando('Importando diagramas', 'No cierres la app.');
    const tot = { nuevos: 0, actualizados: 0, omitidos: 0, malos: 0, fallidos: [] };
    for (const [i, f] of fs.entries()) {
      espera.texto(`Importando ${i + 1} de ${fs.length}`, f.webkitRelativePath || f.name);
      try {
        const d = JSON.parse(await f.text());
        if (!Array.isArray(d?.diagramas)) { tot.fallidos.push(f.name); continue; }
        const r = await importarDiagramas(d);
        for (const k of ['nuevos', 'actualizados', 'omitidos', 'malos']) tot[k] += r[k] || 0;
      } catch (e) {
        tot.fallidos.push(f.name);
        if (/quota|espacio|QuotaExceeded/i.test(String(e?.name) + String(e?.message))) { aviso('El equipo se quedó sin espacio para guardar más diagramas. Se importaron los anteriores.'); break; }
      }
    }
    espera.fin();
    aviso(`Listo: ${cuenta(tot.nuevos, 'diagrama nuevo', 'diagramas nuevos')} y ${cuenta(tot.actualizados, 'actualizado', 'actualizados')} de ${cuenta(fs.length, 'archivo', 'archivos')}.${tot.omitidos ? ` ${cuenta(tot.omitidos, 'ya estaba', 'ya estaban')}.` : ''}${tot.fallidos.length ? ` No se pudieron leer: ${tot.fallidos.slice(0, 5).join(', ')}${tot.fallidos.length > 5 ? '…' : ''}.` : ''}`);
    campo.value = '';
    vistaMis();
  };
  document.getElementById('imp').addEventListener('change', importarVarios);
  document.getElementById('imp-carpeta').addEventListener('change', importarVarios);
  async function importarUno(ev) {
    const campo = ev.target, f = campo.files[0]; if (!f) return;
    const espera = cargando('Importando el archivo', f.name);
    try {
      const texto = await f.text();
      let d; try { d = JSON.parse(texto); } catch { throw new Error('no es un archivo guardado desde esta app.'); }
      if (Array.isArray(d?.mediciones)) {
        const r = importarMediciones(d);
        aviso(`Listo: ${cuenta(r.nuevos, 'medición nueva', 'mediciones nuevas')} y ${cuenta(r.actualizados, 'actualizada', 'actualizadas')}.${r.revisiones ? ` ${cuenta(r.revisiones, 'revisión de cable', 'revisiones de cables')}.` : ''}${r.malos ? ` ${cuenta(r.malos, 'no se pudo leer', 'no se pudieron leer')}.` : ''}`);
      } else if (Array.isArray(d?.clientes)) {
        if (!conSesion()) throw new Error('primero ingresa con tu cuenta en Clientes.');
        const r = await importarClientes(d);
        aviso(`Listo: ${cuenta(r.nuevos, 'registro nuevo', 'registros nuevos')} y ${cuenta(r.actualizados, 'actualizado', 'actualizados')}.${r.malos ? ` ${cuenta(r.malos, 'no se pudo leer', 'no se pudieron leer')}.` : ''}`);
      } else if (Array.isArray(d?.diagramas)) {
        const r = await importarDiagramas(d);
        const rc = Array.isArray(d.circuitos) ? importar(texto) : null; // un paquete de vehículo trae los diagramas y sus circuitos ya dibujados
        aviso(`Listo: ${cuenta(r.nuevos, 'diagrama nuevo', 'diagramas nuevos')} y ${cuenta(r.actualizados, 'actualizado', 'actualizados')}.${r.omitidos ? ` ${cuenta(r.omitidos, 'ya estaba', 'ya estaban')}.` : ''}${r.malos ? ` ${cuenta(r.malos, 'no se pudo leer', 'no se pudieron leer')}.` : ''}${rc ? ` ${cuenta(rc.nuevos, 'circuito nuevo', 'circuitos nuevos')} y ${cuenta(rc.actualizados, 'actualizado', 'actualizados')}.` : ''}`);
      } else {
        const r = importar(texto);
        aviso(`Listo: ${cuenta(r.nuevos, 'circuito nuevo', 'circuitos nuevos')} y ${cuenta(r.actualizados, 'actualizado', 'actualizados')}.`);
      }
      vistaMis();
    } catch (e) { aviso('No se pudo abrir el archivo: ' + e.message); campo.value = ''; } finally { espera.fin(); }
  }
}

// ----- diagramas subidos -----
const AVISO_SIN_GUARDAR = () => diagramasError ? '<div class="aviso rojo">Este navegador no permite guardar archivos (puede ser una ventana privada).</div>' : '';
function vistaSubir(q) {
  const m = q.get('modelo') ? todos().find(x => slug(x) === q.get('modelo')) : null;
  const inicial = m ? { marca: m.marca, modelo: m.modelo } : pendiente;
  pendiente = {};
  app.innerHTML = `
    ${banda({ volver: m ? ['#/m/' + slug(m) + '/diagramas', esc(m.marca + ' ' + m.modelo)] : ['#/mis', 'Guardados'], titulo: 'Subir un diagrama', sub: 'Si el vehículo no está en la lista, se agrega al guardar.' })}
    ${AVISO_SIN_GUARDAR()}
    <div id="subida"></div>`;
  montarSubida(document.getElementById('subida'), { modelos: todos(), slug, inicial });
}
// Aviso arriba del diagrama si el último VIN buscado (misma marca) es de otro año que el diagrama.
function avisoAnioVin(d) {
  let v; try { v = JSON.parse(sessionStorage.getItem('taller_vin') || 'null'); } catch { v = null; }
  if (!v?.anios?.length || !v.marca || norm(v.marca) !== norm(d.marca)) return '';
  const del = String(d.anios || '').match(/\d{4}/g)?.map(Number) || [];
  if (!del.length || v.anios.some(a => del.includes(+a))) return '';
  return `<p class="aviso rojo">El VIN que buscaste (${esc(v.vin)}) es de <b>${esc(v.anios[0])}</b> y este diagrama es de <b>${esc(d.anios)}</b>. Revisa que sea el mismo auto o abre el año correcto: entre generaciones cambian colores y pines.</p>`;
}
function vistaDiagrama(id, editar, q) {
  const d = obtenerDiagrama(id);
  if (!d) return noEncontrado('Ese diagrama no está en este equipo.');
  // Desde un código o un circuito: #/diag/<id>?cable=<n> abre la hoja con ese cable ya iluminado.
  const cable = q?.get('cable');
  if (!editar && cable != null && /^\d+$/.test(cable)) {
    const aqui = location.hash; let vueltas = 0;
    const intentar = () => {
      if (location.hash !== aqui) return;
      if (app.querySelector('.hoja-foto') || ++vueltas > 60) { document.dispatchEvent(new CustomEvent('taller:ver-cable', { detail: { diag: d.id, idx: +cable } })); return; }
      setTimeout(intentar, 250);
    };
    setTimeout(intentar, 300);
  }
  if (!editar) return montarDiagrama(app, d, { cab: bandaAuto(todos().find(x => slug(x) === slug(d)) || { ...d, propio: true }, 'diagramas') + avisoAnioVin(d) + subtitulo(volverDiagrama(d), 'Otros sistemas de este auto', esc(d.titulo)), slug, itemLevantado, descargar, circuitos: listar().filter(c => c.diagrama === id) });
  app.innerHTML = `${banda({ volver: ['#/diag/' + esc(id), 'Ver el diagrama'], titulo: 'Editar diagrama' })}<div id="subida"></div>`;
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
  const volver = dg ? ['#/diag/' + dg.id, esc(dg.titulo)] : m ? ['#/m/' + slug(m) + '/diagramas', esc(m.marca + ' ' + m.modelo)] : ['#/mis', 'Guardados'];
  const alInicio = ['#/mis/nuevo?' + extra.slice(1), 'Nuevo circuito'];
  const paso = q.get('paso');
  if (paso === 'asistente') {
    app.innerHTML = `${banda({ volver: alInicio, titulo: 'Asistente de circuito' })}<div id="asistente"></div>`;
    montarAsistente(document.getElementById('asistente'), partes => { const c = crear({ partes, vehiculo, diagrama: dg?.id }); location.replace('#/mis/' + c.id + '/editar'); });
    return;
  }
  if (paso === 'conocido') {
    app.innerHTML = `${banda({ volver: alInicio, titulo: 'Circuitos base', sub: 'Elige el más parecido; después se corrige en el editor.' })}
      <div class="lista dos">${CIRCUITOS.map(c => itemCircuito(c, `#/mis/nuevo?desde=${esc(c.id)}${extra}`, `${c.componentes.length} componentes`)).join('')}</div>`;
    return;
  }
  app.innerHTML = `
    ${banda({ volver, titulo: 'Nuevo circuito', sub: 'Elige cómo empezar. Todo se puede cambiar después.' })}
    <div class="grandes">
      ${grande('#/mis/nuevo?paso=asistente' + extra, 'lista', 'Asistente', 'Genera el circuito a partir de algunas preguntas')}
      ${grande('#/mis/nuevo?paso=conocido' + extra, 'esquema', 'Circuito base', 'Luces, partida, bocina, alzavidrios y otros')}
      ${grande('#/mis/nuevo?desde=blanco' + extra, 'lapiz', 'En blanco', 'Comienza con batería y masa')}
    </div>`;
}

function vistaLevantado(id) {
  const c = obtener(id);
  if (!c) return noEncontrado('Ese circuito no está en este equipo.');
  const v = c.vehiculo || {};
  const m = v.marca && v.modelo ? todos().find(x => slug(x) === slug(v)) : null;
  const dg = c.diagrama ? obtenerDiagrama(c.diagrama) : null;
  const nombreDe = ref => { const [cid, pin] = ref.split('.'); const k = c.componentes.find(x => x.id === cid); return `${esc(k ? (k.codigo ? k.codigo + ' ' : '') + k.nombre : cid)} <span class="chip">${esc(pin)}</span>`; };
  if (estadoCircuito.id !== id) Object.assign(estadoCircuito, { id, paso: 0, fallo: false, res: {} });
  app.innerHTML = `
    ${m ? bandaAuto(m, 'diagramas') + subtitulo('#/m/' + slug(m) + '/diagramas', 'Todos los diagramas', esc(c.nombre)) : banda({ volver: ['#/mis', 'Guardados'], titulo: esc(c.nombre) })}
    <p class="sub">${esc(cajetinDe(c)[0])}${v.vin ? ` · <span class="vin-txt">${esc(v.vin)}</span>` : ''} · ${esc(fecha(c.modificado))}</p>
    ${dg ? `<p><a href="#/diag/${esc(dg.id)}">Ver el diagrama original ›</a></p>` : ''}
    ${c.desc ? `<p>${esc(c.desc)}</p>` : ''}
    <div id="visor"></div>
    <div class="botones"><a class="boton acento" href="#/mis/${esc(c.id)}/editar">${ic('lapiz')} Editar</a></div>
    <details class="tarjeta"><summary>Lista de cables</summary>
      ${c.conexiones.map((x, i) => `<div class="cx"><span class="linea rol-${esc(x.rol)}"></span>${i + 1}. ${nombreDe(x.desde)} → ${nombreDe(x.hasta)}${textoCable(x) ? ` <b>${esc(textoCable(x))}</b>` : ''}${x.pinDesde || x.pinHasta ? ` <span class="fuente">pines ${esc((x.pinDesde || '?') + ' → ' + (x.pinHasta || '?'))}</span>` : ''}${x.nota ? ` <span class="fuente">${esc(x.nota)}</span>` : ''}</div>`).join('')}
    </details>
    ${c.diagnostico?.length ? `<h2>Diagnóstico paso a paso</h2><p class="fuente">Compara cada paso con lo que mides en el vehículo.</p><div id="diag"></div>` : ''}
    <details class="tarjeta"><summary>Más opciones</summary><div class="botones">
      <button type="button" class="boton claro" id="exp1">Exportar</button>
      <button type="button" class="boton claro" id="dup">Duplicar</button>
      <button type="button" class="boton mal" id="borrar">Borrar</button></div></details>`;
  try { crearVisor(document.getElementById('visor'), [c], { titulo: c.nombre, cajetin: cajetinDe(c) }); }
  catch { document.getElementById('visor').innerHTML = '<p class="aviso rojo">El circuito tiene errores: ábrelo en el editor.</p>'; }
  if (c.diagnostico?.length) pintarDiagnostico(c);
  document.getElementById('exp1').addEventListener('click', () => descargar(`circuito-${c.id}.json`, exportar([c.id])));
  document.getElementById('dup').addEventListener('click', () => {
    const n = duplicar(c.id);
    if (n) location.hash = '#/mis/' + n.id + '/editar';
  });
  document.getElementById('borrar').addEventListener('click', () => {
    if (confirm(`¿Borrar "${c.nombre}" de este equipo? No se puede deshacer.`)) { borrar(c.id); location.hash = m ? '#/m/' + slug(m) + '/diagramas' : '#/mis'; }
  });
}

function vistaEditar(id) {
  const c = obtener(id);
  if (!c) return noEncontrado('Ese circuito no está en este equipo.');
  const dg = c.diagrama ? obtenerDiagrama(c.diagrama) : null;
  document.body.classList.add('editando');
  app.innerHTML = `
    ${dg ? `<details class="tarjeta original" open><summary>Original: ${esc(dg.titulo)}</summary><div id="original"></div></details>` : ''}
    <div id="editor"></div>`;
  if (dg) montarArchivos(document.getElementById('original'), dg);
  montarEditor(document.getElementById('editor'), c);
}

function noEncontrado(msg) {
  app.innerHTML = `${banda({ titulo: 'No encontrado', sub: esc(msg || 'Esa página no existe o el enlace cambió.') })}<div class="grandes">${grande('#/', 'buscar', 'Buscar un vehículo', 'Por modelo, VIN, patente o cliente')}${grande('#/codigos', 'codigo', 'Códigos OBD2', 'Qué significa y qué medir')}${grande('#/mis', 'manual', 'Guardados', 'Diagramas y circuitos de este equipo')}</div>`;
}

// ---------- carpeta de diagramas del equipo (js/carpeta.js) ----------
let carpetaLista = false;
// Pantalla inicial: en el computador se conecta UNA vez la carpeta "Diagramas taller" de OneDrive y la app
// reparte sola los diagramas en cada marca, modelo y año usando su indice.json (pedido del usuario 2026-12-20).
function tarjetaInicioCarpeta() {
  const c = carpeta;
  if (c.estado === 'ok' || c.estado === 'no-soportado') return '';
  if (c.estado === 'permiso') return tarjetaCarpeta(true);
  return `<div class="tarjeta"><h3>Conecta la carpeta de OneDrive</h3><p class="sub">Elige <b>OneDrive › Diagramas taller</b> una sola vez y la app reparte sola los diagramas en cada auto.</p><div class="botones"><button type="button" class="boton acento" data-carpeta="elegir">Elegir carpeta de OneDrive</button></div>${c.estado === 'sin-indice' ? `<p class="fuente">La carpeta "${esc(c.nombre)}" no es la correcta: elige <b>Diagramas taller</b> (la que tiene el archivo indice.json).</p>` : ''}</div>`;
}
function tarjetaCarpeta(compacta) {
  const c = carpeta;
  // Teléfono (sin acceso a carpetas): se abre el año del auto desde la app de archivos, que muestra OneDrive
  // (pedido del usuario 2026-12-20: la misma carpeta compartida, sin servidor ni registro en Microsoft).
  if (c.estado === 'no-soportado') return `<div class="tarjeta"><h3>Diagramas desde OneDrive</h3><p class="sub">Elige el año en <b>OneDrive › Diagramas taller › marca › modelo</b>.</p><details class="como"><summary>¿Cómo funciona?</summary><p class="fuente">El diagrama se ve aquí mismo, interactivo, sin guardarse en el teléfono. Si el auto vuelve seguido, guárdalo y se abre sin buscarlo.</p></details><details class="ayuda-onedrive"><summary>¿No aparece OneDrive al elegir?</summary><p class="fuente"><b>Android:</b> toca <b>Archivos</b>, abre el menú ☰ de la izquierda y elige <b>OneDrive</b>. <b>iPhone:</b> toca <b>Elegir archivo</b> → <b>Explorar</b> → ⋯ → <b>Editar</b> y activa OneDrive. En ambos debe estar instalada la app de OneDrive con la sesión iniciada; en iPhone, si OneDrive tiene <i>código de acceso</i> activado, el iPhone no lo muestra (desactívalo en OneDrive › Configuración). Otra forma: en la app de OneDrive, en el archivo del año, ⋯ → Descargar / Guardar en Archivos, y elígelo desde aquí.</p></details><div class="botones"><label class="boton acento">Abrir un auto desde OneDrive<input type="file" data-abrir-auto hidden></label>${autoAbierto ? `<button type="button" class="boton claro" data-guardar-auto>Guardar ${esc(autoAbierto.nombre)} en este teléfono</button>` : ''}</div>${autoAbierto ? `<p class="fuente">${esc(autoAbierto.nombre)} abierto sin guardar (${autoAbierto.mb} MB). Si vuelve seguido, guárdalo.</p>` : ''}${(() => { const l = abiertos().filter(a => !autoAbierto || a.nombre !== autoAbierto.nombre); return l.length ? `<details class="ayuda-onedrive"><summary>Últimos autos abiertos en este teléfono</summary><ul class="fuente">${l.map(a => `<li><b>${esc(a.nombre)}</b> · ${esc(a.donde)}</li>`).join('')}</ul></details>` : ''; })()}<p class="fuente" data-abrir-estado aria-live="polite"></p></div>`;
  if (c.estado === 'ok') return compacta ? '' : `<div class="tarjeta carpeta-ok"><h3>Carpeta de diagramas: ${esc(c.nombre)}</h3><p class="sub">${c.n.toLocaleString('es-CL')} diagramas de ${c.autos.toLocaleString('es-CL')} autos, leídos desde este computador.</p><div class="botones"><button type="button" class="boton claro" data-carpeta="elegir">Cambiar carpeta</button></div></div>`;
  if (c.estado === 'permiso') return `<div class="aviso carpeta-permiso"><b>Diagramas en la carpeta "${esc(c.nombre)}".</b> El navegador pide permiso cada vez que se abre la app. <button type="button" class="boton acento" data-carpeta="permitir">Permitir acceso</button><p class="fuente">Para no tocarlo cada vez: instala la app (en Chrome o Edge, menú ⋮ → <b>Instalar</b> o el ícono de instalar en la barra de direcciones) y, al permitir, elige <b>Permitir en cada visita</b>.</p></div>`;
  if (c.estado === 'sin-indice') return `<div class="aviso rojo">La carpeta "${esc(c.nombre)}" no tiene el archivo indice.json. Elige la carpeta lemon-ordenado que se armó con herramientas\\ordenar-todo.bat. <button type="button" class="boton claro" data-carpeta="elegir">Elegir otra carpeta</button></div>`;
  if (compacta) return `<div class="tarjeta"><h3>Diagramas desde OneDrive</h3><p class="sub">Elige la carpeta <b>Diagramas taller</b> una vez, o abre solo este año.</p><div class="botones"><button type="button" class="boton acento" data-carpeta="elegir">Elegir carpeta de diagramas</button><label class="boton claro">Abrir un auto desde OneDrive<input type="file" data-abrir-auto hidden></label></div><p class="fuente" data-abrir-estado aria-live="polite"></p></div>`;
  return `<div class="tarjeta"><h3>Carpeta de diagramas</h3><p class="sub">Si te entregaron la carpeta con los diagramas (lemon-ordenado), elígela aquí: la app los lee directo desde este computador, sin copiarlos ni subirlos a internet.</p><div class="botones"><button type="button" class="boton acento" data-carpeta="elegir">Elegir carpeta de diagramas</button></div></div>`;
}
document.addEventListener('click', async ev => {
  const b = ev.target.closest('[data-carpeta]'); if (!b) return;
  b.disabled = true;
  try { await (b.dataset.carpeta === 'permitir' ? permitirCarpeta() : elegirCarpeta()); await esperar(ruta(), 'Leyendo la carpeta de diagramas'); }
  catch (e) { if (e?.name !== 'AbortError') aviso('No se pudo abrir la carpeta: ' + e.message); }
  ruta();
});

// Modo taller: se guarda en este equipo y se aplica al abrir la app.
const modoTaller = () => { try { return localStorage.getItem('taller_modo') === '1'; } catch { return false; } };
document.documentElement.classList.toggle('modo-taller', modoTaller());
document.addEventListener('change', ev => {
  if (!ev.target.matches?.('[data-modo-taller]')) return;
  try { localStorage.setItem('taller_modo', ev.target.checked ? '1' : '0'); } catch { /* sin almacenamiento */ }
  document.documentElement.classList.toggle('modo-taller', ev.target.checked);
});
// Reportar un problema: arma un mensaje con lo que escribe el mecánico y dónde estaba (pantalla, auto,
// versión y equipo) y lo comparte por WhatsApp o lo copia. No se envía nada solo.
document.addEventListener('click', async ev => {
  if (!ev.target.closest('[data-reportar]')) return;
  let dlg = document.getElementById('dlg-reportar');
  if (!dlg) {
    dlg = document.createElement('dialog'); dlg.id = 'dlg-reportar'; dlg.className = 'dialogo';
    dlg.innerHTML = `<form method="dialog"><h3>Reportar un problema</h3><p class="sub">Cuenta qué pasó o qué no encontraste. Se agrega solo en qué pantalla estabas.</p>
      <label class="campo">Qué pasó<textarea name="que" rows="4" maxlength="800" placeholder="Ej: en el Rio 2017 el cable del ventilador no se ilumina"></textarea></label>
      <div class="botones"><button class="boton acento" value="whatsapp">Enviar por WhatsApp</button><button class="boton claro" value="copiar">Copiar el texto</button><button class="boton claro" value="cancelar">Cancelar</button></div></form>`;
    document.body.append(dlg);
    dlg.addEventListener('close', async () => {
      const que = dlg.querySelector('textarea').value.trim(); if (!['whatsapp', 'copiar'].includes(dlg.returnValue) || !que) return;
      const ver = await caches.keys().then(k => k.find(x => /^te-v/.test(x)) || '').catch(() => '');
      const pantalla = (document.querySelector('main h1')?.textContent || '').trim() + (document.querySelector('main h2.grande-2')?.textContent ? ' › ' + document.querySelector('main h2.grande-2').textContent.trim() : '');
      const texto = `Problema en la app del taller:\n${que}\n\nPantalla: ${pantalla}\nDirección: ${location.href}\nVersión: ${ver}\nEquipo: ${navigator.userAgent}`;
      if (dlg.returnValue === 'whatsapp') window.open('https://wa.me/?text=' + encodeURIComponent(texto), '_blank', 'noopener');
      else { try { await navigator.clipboard.writeText(texto); aviso('Copiado: pégalo en un mensaje o correo.'); } catch { prompt('Copia este texto:', texto); } }
      dlg.querySelector('textarea').value = '';
    });
  }
  dlg.showModal();
});
let autoAbierto = null; // último auto abierto desde OneDrive en el teléfono (solo en memoria)
// Últimos años abiertos desde OneDrive en este teléfono (solo el nombre y dónde está, no los diagramas).
const CLAVE_ABIERTOS = 'taller_abiertos_v1';
function abiertos() { try { const l = JSON.parse(localStorage.getItem(CLAVE_ABIERTOS) || '[]'); return Array.isArray(l) ? l : []; } catch { return []; } }
function recordarAbierto(x, archivo, mb) {
  const cn = canon(x), nombre = `${cn.marca} ${cn.modelo} ${x.anios || ''}`.trim();
  const it = { nombre, donde: `Diagramas taller › ${x.marca} › ${x.modelo} › ${archivo}`, mb, slug: slug(x) };
  try { localStorage.setItem(CLAVE_ABIERTOS, JSON.stringify([it, ...abiertos().filter(a => a.nombre !== nombre)].slice(0, 5))); } catch { /* sin almacenamiento */ }
}
document.addEventListener('click', async ev => {
  const b = ev.target.closest('[data-guardar-auto]'); if (!b || !autoAbierto) return;
  b.disabled = true; b.textContent = 'Guardando…';
  try { await esperar(importarDiagramas(autoAbierto.doc), 'Guardando en este teléfono', 'No cierres la app.'); b.textContent = 'Guardado en este teléfono'; }
  catch (e) { b.disabled = false; b.textContent = 'Guardar en este teléfono'; aviso('No se pudo guardar: ' + e.message); }
});
document.addEventListener('change', async ev => {
  const campo = ev.target.closest('[data-abrir-auto]'); if (!campo) return;
  const f = campo.files[0]; if (!f) return;
  if (f.size > 150e6 && !confirm(`Este año pesa ${Math.round(f.size / 1e6)} MB. En algunos teléfonos puede tardar o no alcanzar la memoria. ¿Abrirlo igual?`)) { campo.value = ''; return; }
  const espera = cargando('Abriendo los diagramas', `${f.name}, ${Math.max(1, Math.round(f.size / 1e6))} MB. Puede tardar unos segundos.`);
  await new Promise(r => setTimeout(r, 220)); // deja que se vea el aviso antes de leer un archivo grande
  try {
    let d; try { d = JSON.parse(await f.text()); } catch { throw new Error('no es un archivo de diagramas de esta app (elige un archivo año.json de la carpeta Diagramas taller).'); }
    if (!Array.isArray(d?.diagramas) || !d.diagramas.length) throw new Error('el archivo no trae diagramas.');
    abrirEnMemoria(d);
    const x = d.diagramas[0];
    autoAbierto = { doc: d, nombre: `${canon(x).marca} ${canon(x).modelo} ${x.anios || ''}`.trim(), mb: Math.max(1, Math.round(f.size / 1e6)) };
    recordarAbierto(x, f.name, Math.max(1, Math.round(f.size / 1e6)));
    location.hash = '#/m/' + slug(d.diagramas[0]) + '/diagramas';
    ruta();
  } catch (e) {
    aviso(/quota|espacio|QuotaExceeded/i.test(String(e?.name) + String(e?.message)) ? 'El teléfono no tiene espacio para guardar este auto. Borra en Guardados los autos que ya no uses.' : 'No se pudo abrir: ' + e.message);
  }
  espera.fin(); campo.value = '';
});

// ---------- rutas ----------
// Partes que no hacen falta para abrir la app: se cargan la primera vez que se entra a su pantalla.
let montarEditor, cajetinDe, montarAsistente, crearDistribucion, montarSubida, montarDiagrama, montarArchivos, soltarArchivos = () => {};
const PARTES = {
  editor: async () => { ({ montarEditor, cajetinDe } = await import('./editor.js')); },
  asistente: async () => { ({ montarAsistente } = await import('./asistente.js')); },
  distribucion: async () => { ({ crearDistribucion } = await import('./distribucion.js')); },
  subir: async () => { ({ montarSubida, montarDiagrama, montarArchivos, soltarArchivos } = await import('./subir.js')); },
};
const NECESITA = { mis: ['editor', 'asistente', 'subir'], subir: ['subir'], diag: ['subir'], d: ['distribucion'] };
const listas = new Set();
async function partesDe(sec) {
  const faltan = (NECESITA[sec] || []).filter(p => !listas.has(p)); if (!faltan.length) return;
  await esperar(Promise.all(faltan.map(p => PARTES[p]().then(() => listas.add(p)))), 'Abriendo');
}
// El viaje en 3D: solo para los autos que tienen modelo dibujado
const EN_3D = new Set(Object.keys(MODELOS_3D));
const ICONO_3D = 'auto', url3d = (c, extra = '') => `#/viaje/${c.id}${extra ? '?' + extra : ''}`;
let viaje = null;
async function vistaViaje(id, q) {
  const a = autoDeCircuito(id) || autoReal(q.get('auto') || [...EN_3D][0]); if (!a || !EN_3D.has(a.slug) || !(autoDeCircuito(id) || generalDe(id) || a.reemplaza[id])) return noEncontrado();
  if (!autoDeCircuito(id)) id = a.reemplaza[generalDe(id) || id] || id;
  id = segunModulo(id, q);
  const falta = !a.circuitos.some(c => c.id === id), c = falta ? a.circuitos.find(c => /_partida$/.test(c.id)) || a.circuitos[0] : circuitoPorId(id); // un sistema que no existe en los años elegidos
  elegirMotor(a.slug, a.id); const m = todos().find(x => slug(x) === a.slug), cod = leerCodigos(q.get('cod') || '')[0], r = cod && codigoReal(cod, m), culpa = r?.q.circ === c.id ? culpaDe(cod, r) : null;
  app.innerHTML = `${bandaAuto(m, 'falla')}${subtitulo(`#/c/${c.id}${cod ? '?auto=' + a.slug + '&cod=' + cod : ''}`, 'Ver el dibujo del circuito', esc(c.nombre) + ' en 3D')}
    <div class="vj-auto">${selectorAnio(a)}${selectorMotor(a, x => `#/viaje/${x.circuitos.find(y => y.id.slice(4) === c.id.slice(4))?.id || x.circuitos[0].id}`)}${c.pareja ? selectorModulo(a, n => conModuloEn(c, n)) : ''}</div>${falta ? '<p class="aviso">Ese sistema no tiene dibujo propio en estos años. Se muestra la partida: elige otro en la lista.</p>' : ''}
    <label class="campo">Sistema<select id="viaje-c">${a.circuitos.filter(x => seVe(a, x) || x.id === c.id).sort((x, y) => x.nombre.localeCompare(y.nombre, 'es')).map(x => `<option value="${esc(x.id)}" ${x.id === c.id ? 'selected' : ''}>${esc(x.nombre)}</option>`).join('')}</select></label>
    <div id="viaje"><p class="sub">Preparando el auto en 3D…</p></div>
    <p class="fuente">El auto es un dibujo propio, con las medidas generales del ${esc(m.modelo)}. La posición de cada pieza es aproximada y <span id="fuente-3d">sale de las vistas de arnés de Hyundai</span>. Sirve para saber dónde mirar. Con <a href="#/fotos/${a.slug}">fotos de tu auto</a> queda más exacta.${c.estado?.nivel === 'no' || c.estado?.nivel === 'parte' ? ' ' + esc(c.estado.txt) : ''}</p>`;
  document.getElementById('viaje-c').addEventListener('change', ev => { location.hash = `#/viaje/${ev.target.value}`; });
  const d = document.getElementById('viaje'), donde = location.hash, [{ crearViaje }, { default: modelo }] = await esperar(Promise.all([import('./viaje.js'), MODELOS_3D[a.slug]()]), 'Preparando el auto en 3D');
  if (location.hash !== donde || !d.isConnected) return; if (modelo.fuente) document.getElementById('fuente-3d').textContent = modelo.fuente; const cual = modelo.cuerpos && (() => { let g = ''; try { g = localStorage.getItem('taller_cuerpo'); } catch { /* sin almacenamiento */ } return modelo.cuerpos[g] ? g : Object.keys(modelo.cuerpos)[0]; })();
  if (cual) { const caja = app.querySelector('.vj-auto'); caja.insertAdjacentHTML('beforeend', `<div class="motor-de"><b id="cuerpo-de">Carrocería</b><div class="segmentos" role="group" aria-labelledby="cuerpo-de">${Object.entries(modelo.cuerpos).map(([k, [t]]) => `<button type="button" data-cuerpo="${k}" class="${k === cual ? 'si' : ''}" aria-pressed="${k === cual}">${esc(t)}</button>`).join('')}</div></div>`);
    caja.addEventListener('click', ev => { const k = ev.target.closest('[data-cuerpo]')?.dataset.cuerpo; if (!k || k === cual) return; try { localStorage.setItem('taller_cuerpo', k); } catch { return; } viaje?.soltar(); viaje = null; vistaViaje(id, q); }); }
  const v = await crearViaje(d, c, { culpa, modelo: cual ? modelo.cuerpos[cual][1] : modelo, a, ver: falta ? null : q.get('ver') }); if (location.hash !== donde || !d.isConnected) v.soltar(); else viaje = v;
}
// Fotos que toma el taller: la app saca de ellas la forma de los enchufes y el lugar de las piezas
async function pantallaFotos(partes) {
  const a = autoReal(partes[2] || ''), m = a && todos().find(x => slug(x) === a.slug); if (!m || !EN_3D.has(a.slug)) return noEncontrado();
  const donde = location.hash, [{ vistaFotos }, { default: modelo }] = await esperar(Promise.all([import('./fotos-vista.js'), MODELOS_3D[a.slug]()]), 'Abriendo'); if (location.hash !== donde) return;
  vistaFotos(partes, { app, a, m, modelo, noEncontrado, descargar, volver: h => { if (location.hash === h) ruta(); else location.hash = h; },
    cabeza: (titulo, atras) => `${bandaAuto(m, 'falla')}${subtitulo(atras || `#/m/${a.slug}/falla`, atras ? 'Fotos del auto' : 'Volver al vehículo', titulo)}${atras ? '' : `<div class="vj-auto">${selectorAnio(a)}</div>`}` });
}
async function ruta() {
  const motor = location.hash.match(/[?&]motor=([\d.]+)/), deAuto = location.hash.match(/(?:^#\/(?:m|fotos)\/|[?&]auto=)([^/?&]+)/) || [0, 0].fill(AUTOS.find(x => x.circuitos.some(c => c.id === location.hash.match(/^#\/(?:viaje|c)\/([^/?&]+)/)?.[1]))?.slug, 1);
  if (motor && deAuto[1]) elegirMotor(deAuto[1], motor[1]);
  const anio = location.hash.match(/[?&]anio=(\d{4})/); if (anio && deAuto[1]) elegirAnio(deAuto[1], anio[1]);
  const modulo = location.hash.match(/[?&]modulo=([01])/); if (modulo && deAuto[1]) elegirModulo(deAuto[1], modulo[1] === '1');
  await Promise.all([cargarTablas(), cargarDiagramas(), cargarClientes()]);
  if (!carpetaLista) { carpetaLista = true; await Promise.all([iniciarCarpeta().catch(() => {}), cargarCatalogo(), cargarLogos(), cargarFotos()]); }
  const seccionNueva = location.hash.replace(/^#/, '').split('/')[1] || '', antesDe = location.hash;
  try { await partesDe(seccionNueva.split('?')[0]); } catch { return noEncontrado('No se pudo cargar esta pantalla. Revisa la conexión y prueba de nuevo.'); }
  if (location.hash !== antesDe) return; // cambió de pantalla mientras cargaba
  soltarArchivos(); viaje?.soltar(); viaje = null;
  document.body.classList.remove('editando');
  const [h, qs] = (location.hash.replace(/^#/, '') || '/').split('?');
  const partes = h.split('/').map(decodeURIComponent), [, sec, arg, sub] = h.split('/');
  const seccion = sec === 'viaje' || sec === 'fotos' || (sec === 'c' && /(^|&)auto=/.test(qs || '')) ? 'vehiculos' : ['codigos', 'clientes'].includes(sec) ? sec : ['biblioteca', 'c', 'esquema'].includes(sec) ? 'biblioteca' : ['mis', 'subir', 'diag'].includes(sec) ? 'mis' : 'vehiculos';
  document.querySelectorAll('.abajo a').forEach(a => a.classList.toggle('activa', a.dataset.sec === seccion));
  if (!sec) vistaInicio();
  else if (sec === 'm') vistaModelo(decodeURIComponent(arg || ''), sub, new URLSearchParams(qs || ''));
  else if (sec === 'clientes') {
    const inicial = pendiente; if (conSesion()) pendiente = {};
    vistaClientes(partes, { app, banda, ic, modelos: todos(), slug, inicial, llevar: d => { pendiente = d; }, noEncontrado, descargar });
  }
  else if (sec === 't') vistaTabla(decodeURIComponent(arg || ''));
  else if (sec === 'd') vistaDistribucion(decodeURIComponent(arg || ''));
  else if (sec === 'codigos') await vistaCodigos(decodeURIComponent(arg || ''), new URLSearchParams(qs || ''));
  else if (sec === 'biblioteca') vistaBiblioteca(arg);
  else if (sec === 'c') vistaCircuito(decodeURIComponent(arg || ''), new URLSearchParams(qs || ''));
  else if (sec === 'viaje') await vistaViaje(decodeURIComponent(arg || ''), new URLSearchParams(qs || ''));
  else if (sec === 'fotos') await pantallaFotos(partes);
  else if (sec === 'esquema') vistaEsquema(decodeURIComponent(arg || ''));
  else if (sec === 'subir') vistaSubir(new URLSearchParams(qs || ''));
  else if (sec === 'diag') vistaDiagrama(decodeURIComponent(arg || ''), sub === 'editar', new URLSearchParams(qs || ''));
  else if (sec === 'mis' && !arg) vistaMis();
  else if (sec === 'mis' && arg === 'nuevo') vistaNuevo(new URLSearchParams(qs || ''));
  else if (sec === 'mis' && sub === 'editar') vistaEditar(decodeURIComponent(arg));
  else if (sec === 'mis') vistaLevantado(decodeURIComponent(arg));
  else noEncontrado();
  // un circuito o un diagrama de un vehículo también es parte de ese vehículo
  if (document.querySelector('.con-pestanas')) document.querySelectorAll('.abajo a').forEach(a => a.classList.toggle('activa', a.dataset.sec === 'vehiculos'));
  const h1 = document.querySelector('#app h1');
  document.title = (h1 ? h1.textContent + ' · ' : '') + 'Taller Eléctrico';
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', ruta);
ruta().then(() => iniciarNube(() => { if (/^#\/clientes/.test(location.hash)) cambioNube(); }));

// Versión nueva: el service worker la baja completa sin molestar. Si ya estaba lista al abrir, se aplica
// de inmediato; si llega con la app en uso, se avisa y el mecánico elige cuándo.
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  let recargar = false;
  const aplicar = w => { recargar = true; cargando('Actualizando la app'); w.postMessage('activar'); };
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (recargar) location.reload(); });
  navigator.serviceWorker.register('sw.js').then(reg => {
    if (reg.waiting && navigator.serviceWorker.controller) return aplicar(reg.waiting);
    reg.addEventListener('updatefound', () => {
      const w = reg.installing;
      w?.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) aviso('Hay una versión nueva de la app.', '', ['Actualizar', () => aplicar(w)]); });
    });
    let ultima = Date.now();
    document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - ultima > 36e5) { ultima = Date.now(); reg.update().catch(() => {}); } });
  }).catch(() => {});
}
