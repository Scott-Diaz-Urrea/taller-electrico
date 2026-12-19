// Glosario de taller inglés → español para los nombres de componentes, funciones de pin y
// ubicaciones que vienen en los diagramas en inglés. Es una ayuda de lectura: siempre se
// muestra junto al texto original y marcada como traducción aproximada.
const FRASES = [
  ['POWERTRAIN CONTROL MODULE', 'computador del motor y caja (PCM)'], ['ENGINE CONTROL MODULE', 'computador del motor (ECM)'],
  ['TRANSMISSION CONTROL MODULE', 'computador de la caja (TCM)'], ['BODY CONTROL MODULE', 'módulo de carrocería (BCM)'],
  ['INSTRUMENT CLUSTER', 'tablero de instrumentos'], ['COMBINATION METER', 'tablero de instrumentos'], ['DRIVER INFORMATION CENTER', 'pantalla de información'],
  ['POWER DISTRIBUTION CENTER', 'caja de fusibles y relés'], ['POWER DISTRIBUTION', 'distribución de corriente'], ['UNDERHOOD FUSE BLOCK', 'caja de fusibles del motor'],
  ['ENGINE ROOM R/B', 'caja de relés del motor'], ['INSTRUMENT PANEL J/B', 'caja de conexiones del tablero'], ['JUNCTION BLOCK', 'caja de conexiones'], ['FUSE BLOCK', 'caja de fusibles'],
  ['FUSE PANEL', 'caja de fusibles'], ['FUSIBLE LINK', 'fusible de enlace'], ['IGNITION SWITCH', 'chapa de contacto'], ['STARTER MOTOR', 'motor de partida'],
  ['COOLING FAN', 'electroventilador'], ['RADIATOR FAN', 'electroventilador'], ['BLOWER MOTOR', 'motor del ventilador del climatizador'], ['COMPRESSOR CLUTCH', 'embrague del compresor'],
  ['FUEL PUMP', 'bomba de combustible'], ['FUEL INJECTOR', 'inyector'], ['IGNITION COIL', 'bobina de encendido'], ['OXYGEN SENSOR', 'sonda lambda'], ['O2 SENSOR', 'sonda lambda'],
  ['THROTTLE POSITION', 'posición de mariposa'], ['ACCELERATOR PEDAL', 'pedal del acelerador'], ['CRANKSHAFT POSITION', 'posición del cigüeñal'], ['CAMSHAFT POSITION', 'posición del árbol de levas'],
  ['COOLANT TEMPERATURE', 'temperatura del refrigerante'], ['MASS AIR FLOW', 'flujo de aire (MAF)'], ['MANIFOLD ABSOLUTE PRESSURE', 'presión del múltiple (MAP)'], ['VEHICLE SPEED', 'velocidad del vehículo'],
  ['WINDOW MOTOR', 'motor del alzavidrios'], ['WINDOW SWITCH', 'botón del alzavidrios'], ['DOOR LOCK', 'seguro de puerta'], ['STOP LAMP', 'luz de freno'], ['BRAKE LAMP', 'luz de freno'],
  ['BACKUP LAMP', 'luz de retroceso'], ['BACK-UP LAMP', 'luz de retroceso'], ['TURN SIGNAL', 'intermitente'], ['HEADLAMP', 'foco delantero'], ['HEADLIGHT', 'foco delantero'], ['TAIL LAMP', 'luz trasera'],
  ['FOG LAMP', 'neblinero'], ['HIGH BEAM', 'luz alta'], ['LOW BEAM', 'luz baja'], ['HORN', 'bocina'], ['WIPER', 'limpiaparabrisas'], ['WASHER', 'lavaparabrisas'],
  ['COMPUTER DATA LINES', 'redes de datos'], ['DATA LINK CONNECTOR', 'conector de diagnóstico (OBD)'], ['ENGINE COMPT', 'compartimiento del motor'], ['ENGINE COMPARTMENT', 'compartimiento del motor'],
  ['PASSENGER COMPT', 'habitáculo'], ['INSTRUMENT PANEL', 'tablero'], ['KICK PANEL', 'panel lateral bajo el tablero'], ['DOOR SILL', 'zócalo de la puerta'], ['STEERING COLUMN', 'columna de dirección'],
  ['QUARTER PANEL', 'costado trasero'], ['NEGATIVE POST', 'borne negativo'], ['POSITIVE POST', 'borne positivo'], ['HOT AT ALL TIMES', 'con corriente siempre'], ['HOT IN RUN', 'con corriente en contacto'],
  ['HOT IN START', 'con corriente al dar partida'], ['HOT W/ RUN', 'con corriente en contacto'],
  ['BATTERY NEGATIVE POST', 'borne negativo de la batería'], ['BATTERY POSITIVE POST', 'borne positivo de la batería'], ['BATTERY NEGATIVE (-) TERMINAL', 'borne negativo de la batería'],
  ['NEGATIVE BATTERY TERMINAL', 'borne negativo de la batería'], ['INSTRUMENT PANEL HARNESS', 'arnés del tablero'], ['I/P', 'tablero'], ['WINDOW DEFOGGER', 'desempañador'], ['DEFOGGER', 'desempañador'],
  ['IMPACT SENSOR', 'sensor de impacto'], ['INTELLIGENT BATTERY SENSOR', 'sensor inteligente de batería'], ['BATTERY SENSOR', 'sensor de batería'], ['BATTERY CURRENT SENSOR', 'sensor de corriente de la batería'], ['SPEED SENSOR', 'sensor de velocidad'],
  ['WHEEL SPEED SENSOR', 'sensor de velocidad de rueda'], ['SEAT BELT', 'cinturón de seguridad'], ['CLOCKSPRING', 'resorte de reloj (clockspring)'], ['STEERING WHEEL', 'volante'],
];
const PALABRAS = {
  BATTERY: 'batería', GENERATOR: 'alternador', ALTERNATOR: 'alternador', STARTER: 'motor de partida', MODULE: 'módulo', SENSOR: 'sensor', SWITCH: 'interruptor', RELAY: 'relé',
  FUSE: 'fusible', MOTOR: 'motor', LAMP: 'ampolleta', LAMPS: 'ampolletas', LIGHT: 'luz', ACTUATOR: 'actuador', SOLENOID: 'solenoide', VALVE: 'válvula', PUMP: 'bomba', HEATER: 'calefactor',
  SPEAKER: 'parlante', RADIO: 'radio', AMPLIFIER: 'amplificador', ANTENNA: 'antena', MIRROR: 'espejo', SEAT: 'asiento', DOOR: 'puerta', WINDOW: 'ventana', LOCK: 'seguro', TRUNK: 'maleta',
  LIFTGATE: 'portalón', HOOD: 'capó', ROOF: 'techo', CONSOLE: 'consola', DASH: 'tablero', CLUSTER: 'tablero de instrumentos', GROUND: 'masa', GND: 'masa', SIGNAL: 'señal', SIG: 'señal',
  SUPPLY: 'alimentación', REFERENCE: 'referencia', REF: 'referencia', LOW: 'bajo', HIGH: 'alto', CONTROL: 'control', CTRL: 'control', TEMPERATURE: 'temperatura', PRESSURE: 'presión', SPEED: 'velocidad',
  LEFT: 'izquierdo', RIGHT: 'derecho', FRONT: 'delantero', REAR: 'trasero', CENTER: 'centro', UPPER: 'superior', LOWER: 'inferior', TOP: 'arriba', BOTTOM: 'abajo', SIDE: 'lado', END: 'extremo', CORNER: 'esquina',
  BEHIND: 'detrás de', NEAR: 'cerca de', UNDER: 'bajo', ABOVE: 'sobre', BELOW: 'debajo de', ON: 'en', IN: 'en', OF: 'de', AT: 'en', AND: 'y', OR: 'o', WITH: 'con', 'W/': 'con', 'W/O': 'sin', EXCEPT: 'excepto',
  HARNESS: 'arnés', TERMINAL: 'borne', NEGATIVE: 'negativo', POSITIVE: 'positivo', POST: 'borne', FENDER: 'tapabarro', RADIATOR: 'radiador', BUMPER: 'parachoques', FIREWALL: 'cortafuego', BULKHEAD: 'cortafuego',
  WHEELHOUSE: 'pasarrueda', TRANSMISSION: 'caja', ENGINE: 'motor', BLOCK: 'bloque', SPLICE: 'empalme', CONNECTOR: 'conector', JUMP: 'puente', REMOTE: 'remoto', INTELLIGENT: 'inteligente', ASSEMBLY: 'conjunto',
  DRIVER: 'conductor', DRV: 'conductor', PASSENGER: 'pasajero', PASS: 'pasajero', IGNITION: 'encendido', IGN: 'contacto', RUN: 'contacto', START: 'partida', ACCY: 'accesorios', ACC: 'accesorios', OFF: 'apagado',
  FAN: 'ventilador', BLOWER: 'ventilador', COMPRESSOR: 'compresor', CLUTCH: 'embrague', HORN: 'bocina', AIRBAG: 'airbag', SQUIB: 'detonador', IMPACT: 'impacto', INDICATOR: 'testigo', IND: 'testigo', CHARGE: 'carga',
};
const re = s => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
const FR = [...FRASES].sort((a, b) => b[0].length - a[0].length).map(([en, es]) => [new RegExp('(^|[^A-Z])' + re(en) + '(?![A-Z])', 'g'), es]);

const POS = { LEFT: ['izquierdo', 'izquierda'], RIGHT: ['derecho', 'derecha'], FRONT: ['delantero', 'delantera'], REAR: ['trasero', 'trasera'], CENTER: ['central', 'central'],
  UPPER: ['superior', 'superior'], LOWER: ['inferior', 'inferior'], TOP: ['superior', 'superior'], BOTTOM: ['inferior', 'inferior'], INNER: ['interior', 'interior'], OUTER: ['exterior', 'exterior'] };
const SUST = { END: ['extremo', 0], SIDE: ['lado', 0], CORNER: ['esquina', 1], PART: ['parte', 1] };
const adjs = (ps, fem) => ps.slice().sort((a, b) => (a === 'LEFT' || a === 'RIGHT') - (b === 'LEFT' || b === 'RIGHT')).map(x => POS[x][fem ? 1 : 0]).join(' ');
const femenino = es => /^(la |una )?[a-záéíóúñ]+a(?![a-záéíóúñ])/.test(es) && !/^(sistema|tablero|problema)/.test(es) || /^(bomba|bobina|batería|ampolleta|luz|caja|puerta|ventana|consola|esquina|parte|sonda|válvula|bocina|antena)/.test(es);

// "RIGHT FRONT OF ENGINE COMPT" → "parte delantera derecha del compartimiento del motor";
// "LEFT FRONT WINDOW MOTOR" → "motor del alzavidrios delantero izquierdo".
function ordenar(t) {
  const w = t.trim().split(/\s+/);
  let i = 0; while (i < w.length && POS[w[i]]) i++;
  if (!i || i === w.length) return null;
  const ps = w.slice(0, i);
  let j = i, sust = ['parte', 1];
  if (SUST[w[j]]) { sust = SUST[w[j]]; j++; }
  if (w[j] === 'OF') {
    const resto = traducirBase(w.slice(j + 1).join(' ')) || w.slice(j + 1).join(' ').toLowerCase();
    const art = /^(compartimiento|tablero|lado|motor|panel|piso|techo|asiento|maletero|parachoques|radiador|habitáculo|portalón|capó|borne|arnés|zócalo|costado|cortafuego|pasarrueda|tapabarro)/.test(resto) ? 'del ' : /^(batería|puerta|consola|columna|caja|maleta|rueda)/.test(resto) ? 'de la ' : 'de ';
    return `${sust[0]} ${adjs(ps, sust[1])} ${art}${resto}`;
  }
  if (j > i) return null;
  const resto = traducirBase(w.slice(i).join(' '));
  if (!resto) return null;
  return `${resto} ${adjs(ps, femenino(resto))}`;
}

// Devuelve la traducción aproximada, o '' si no cambia nada útil.
export function traducir(texto) {
  const t = String(texto ?? '').toUpperCase().replace(/\s+/g, ' ').trim();
  const partes = t.split(/\s*,\s*/);
  const out = partes.map(p => ordenar(p.replace(/^(ON|IN|BEHIND|NEAR|UNDER|AT) /, '')) ? (PALABRAS[p.split(' ')[0]] && /^(ON|IN|BEHIND|NEAR|UNDER|AT) /.test(p) ? PALABRAS[p.split(' ')[0]] + ' ' : '') + ordenar(p.replace(/^(ON|IN|BEHIND|NEAR|UNDER|AT) /, '')) : traducirBase(p) || p.toLowerCase());
  const r = out.join(', ');
  return r.toLowerCase() === t.toLowerCase() || !partes.some(p => ordenar(p.replace(/^(ON|IN|BEHIND|NEAR|UNDER|AT) /, '')) || traducirBase(p)) ? '' : r.replace(/^./, c => c.toUpperCase());
}
function traducirBase(texto) {
  let t = String(texto ?? '').toUpperCase();
  if (!t.trim()) return '';
  const guardadas = [];
  for (const [r, es] of FR) t = t.replace(r, (m, pre) => { guardadas.push(es); return pre + '\u0001' + (guardadas.length - 1) + '\u0002'; });
  let cambio = guardadas.length > 0;
  t = t.split(/(\s+|[(),])/).map(p => { const w = PALABRAS[p]; if (w) { cambio = true; return w; } return p; }).join('');
  t = t.replace(/\u0001(\d+)\u0002/g, (_, i) => guardadas[+i]);
  if (!cambio) return '';
  return t.replace(/\s+/g, ' ').trim();
}
