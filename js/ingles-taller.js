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
  // revisadas en hojas reales (Accent 2017 y otras): la pieza completa, para no traducir palabra por palabra
  ['IGNITION LOCK SWITCH', 'cerradura de contacto (chapa)'], ['KEY LOCK SOLENOID', 'solenoide de bloqueo de la llave'], ['ATM SHIFT LOCK', 'bloqueo de la palanca de cambios'], ['SHIFT LOCK', 'bloqueo de la palanca de cambios'], ['PHOTO SENSOR', 'fotosensor (luz exterior)'], ['AUTO LIGHT', 'luces automáticas'],
  ['SHIFT LEVER', 'palanca de cambios'], ['SHIFT LEVEL', 'palanca de cambios'], ['ATM', 'caja automática'], ['TRANSAXLE RANGE SWITCH', 'interruptor de posición de la caja (inhibidor)'],
  ['CLOCK SPRING', 'resorte de reloj (clockspring)'], ['AIR BAG', 'airbag'], ['SEAT BELT PRETENSIONER', 'pretensor del cinturón'], ['ANCHOR PRETENSIONER', 'pretensor del anclaje del cinturón'],
  ['PRETENSIONER', 'pretensor'], ['SEAT BELT BUCKLE SWITCH', 'interruptor de la hebilla del cinturón'], ['BUCKLE SWITCH', 'interruptor de la hebilla'], ['OCCUPANT DETECTION SENSOR', 'sensor de detección de ocupante'], ['CURTAIN AIR BAG', 'airbag de cortina'],
  ['ENGINE COOLANT TEMPERATURE SENSOR', 'sensor de temperatura del refrigerante (ECT)'], ['CRANKSHAFT POSITION SENSOR', 'sensor de posición del cigüeñal (CKP)'],
  ['CAMSHAFT POSITION SENSOR', 'sensor de posición del árbol de levas (CMP)'], ['THROTTLE POSITION SENSOR', 'sensor de posición de mariposa (TPS)'],
  ['ACCEL PEDAL POSITION SENSOR', 'sensor del pedal del acelerador (APS)'], ['ACCELERATOR PEDAL POSITION SENSOR', 'sensor del pedal del acelerador (APS)'],
  ['VEHICLE SPEED SENSOR', 'sensor de velocidad del vehículo (VSS)'], ['KNOCK SENSOR', 'sensor de detonación'], ['MAP SENSOR', 'sensor MAP (presión del múltiple)'],
  ['RAIL PRESSURE SENSOR', 'sensor de presión del riel'], ['FUEL PRESSURE REGULATOR', 'regulador de presión de combustible'], ['FUEL TANK PRESSURE SENSOR', 'sensor de presión del estanque'],
  ['FUEL SENDER', 'flotador (sensor de nivel) de combustible'], ['FUEL TANK', 'estanque de combustible'], ['CANISTER PURGE CONTROL SOLENOID VALVE', 'válvula de purga del canister'],
  ['CANISTER CLOSE VALVE', 'válvula de cierre del canister'], ['OIL PRESSURE SWITCH', 'bulbo de presión de aceite'], ['OIL CONTROL VALVE', 'válvula de control de aceite (VVT)'],
  ['OIL TEMPERATURE SENSOR', 'sensor de temperatura del aceite'], ['VARIABLE INTAKE SOLENOID VALVE', 'válvula de admisión variable'], ['STEERING ANGLE SENSOR', 'sensor de ángulo de dirección'],
  ['YAW RATE SENSOR', 'sensor de giro (yaw)'], ['BRAKE FLUID LEVEL SENSOR', 'sensor de nivel del líquido de frenos'], ['PARKING BRAKE SWITCH', 'interruptor del freno de mano'],
  ['PARKING BRAKE', 'freno de mano'], ['STOP LAMP SWITCH', 'interruptor de luz de freno (pedal)'], ['HIGH-MOUNTED STOP LAMP', 'tercera luz de freno'], ['HIGHMOUNTED STOP LAMP', 'tercera luz de freno'],
  ['LICENSE LAMP', 'luz de patente'], ['COMBINATION LAMP', 'farol trasero'], ['ROOM LAMP', 'luz interior'], ['LUGGAGE ROOM LAMP', 'luz del maletero'], ['LUGGAGE LAMP', 'luz del maletero'],
  ['HAZARD SWITCH', 'botón de luces de emergencia'], ['HAZARD RELAY', 'relé de luces de emergencia'], ['FLASHER UNIT', 'destellador (relé de intermitentes)'],
  ['E/R FUSE & RELAY BOX', 'caja de fusibles y relés del motor'], ['FUSE & RELAY BOX', 'caja de fusibles y relés'], ['I/P JUNCTION BOX', 'caja de fusibles del tablero'], ['JUNCTION BOX', 'caja de fusibles'],
  ['JOINT CONNECTOR', 'conector de unión'], ['START MOTOR', 'motor de partida'], ['START RELAY', 'relé de partida'], ['START SOLENOID', 'automático del motor de partida'],
  ['CIGARETTE LIGHTER', 'encendedor'], ['POWER OUTLET', 'enchufe 12 V'], ['POWER WINDOW MAIN SWITCH', 'botonera principal de alzavidrios'], ['POWER WINDOW MOTOR', 'motor del alzavidrios'],
  ['POWER WINDOW SWITCH', 'botón del alzavidrios'], ['POWER WINDOW RELAY', 'relé de alzavidrios'], ['POWER WINDOW', 'alzavidrios'], ['POWER OUTSIDE MIRROR SWITCH', 'botón de espejos eléctricos'],
  ['POWER OUTSIDE MIRROR', 'espejo eléctrico'], ['OUTSIDE MIRROR', 'espejo exterior'], ['TIRE PRESSURE MONITORING MODULE', 'módulo de presión de neumáticos (TPMS)'], ['TIRE PRESSURE SENSOR', 'sensor de presión de neumático'],
  ['WHEEL SENSOR', 'sensor de rueda (ABS)'], ['BLOWER RESISTOR', 'resistencia del ventilador del climatizador'], ['BLOWER RELAY', 'relé del ventilador del climatizador'], ['BLOWER SWITCH', 'perilla del ventilador del climatizador'],
  ['IMMOBILIZER MODULE', 'módulo inmovilizador'], ['MULTI-FUNCTION SWITCH', 'palanca multifunción'], ['MULTIFUNCTION SWITCH', 'palanca multifunción'], ['DIMMER/ PASSING SWITCH', 'palanca de cambio de luces'],
  ['HEADLAMP HI', 'luz alta'], ['DOOR WARNING SWITCH', 'interruptor de aviso de puerta'], ['DOOR UNLOCK', 'desbloqueo de puertas'], ['TRUNK LID', 'tapa del maletero'], ['TAIL GATE', 'portalón'],
  ['TAILGATE', 'portalón'], ['SEAT WARMER', 'calefactor de asiento'], ['ELECTRONIC A/C COMPRESSOR', 'compresor eléctrico del aire acondicionado'], ['A/C PRESSURE TRANSDUCER', 'sensor de presión del aire acondicionado'],
  ['A/C', 'aire acondicionado'], ['EVAPORATOR SENSOR', 'sensor del evaporador'], ['AMBIENT TEMPERATURE SENSOR', 'sensor de temperatura exterior'], ['AMBIENT SENSOR', 'sensor de temperatura exterior'],
  ['COOLING FAN MOTOR', 'motor del electroventilador'], ['ENGINE CONTROL RELAY', 'relé principal del motor'], ['ENGINE CHECK IND', 'testigo de falla del motor (check)'], ['INJECTORS', 'inyectores'],
  ['POWER SUPPLY', 'alimentación'], ['PRESSURE SIDE IMPACT SENSOR', 'sensor de impacto lateral (presión)'], ['SIDE IMPACT SENSOR', 'sensor de impacto lateral'],
  ['FRONT IMPACT SENSOR', 'sensor de impacto frontal'], ['SIDE AIR BAG', 'airbag lateral'], ['SEAT HEATER MODULE', 'módulo del calefactor de asiento'], ['INPUT SPEED SENSOR', 'sensor de velocidad de entrada (caja)'],
  ['OUTPUT SPEED SENSOR', 'sensor de velocidad de salida (caja)'], ['SAFETY POWER WINDOW MODULE', 'módulo del alzavidrios antipinzamiento'], ['CRUISE REMOTE CONTROL SWITCH', 'botones del control crucero (volante)'],
  ['AUDIO REMOTE CONTROL SWITCH', 'botones del audio (volante)'], ['OVERHEAD CONSOLE LAMP', 'luz de la consola del techo'], ['OVERHEAD CONSOLE', 'consola del techo'], ['DOOR LOCK ACTUATOR', 'actuador del seguro de puerta'],
  ['HOT IN ON OR START', 'con corriente en contacto o partida'], ['HOT IN ACC OR ON', 'con corriente en accesorios o contacto'], ['HOT IN ON', 'con corriente en contacto'],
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
  UNIT: 'unidad', TRANSDUCER: 'transductor', REGULATOR: 'regulador', RESISTOR: 'resistencia', DIODE: 'diodo', CONDENSER: 'condensador', BUZZER: 'zumbador', SPEEDOMETER: 'velocímetro',
  IMMOBILIZER: 'inmovilizador', SUNROOF: 'techo solar', DEICER: 'desempañador', UNLOCK: 'desbloqueo', WARMER: 'calefactor', TELLTALE: 'testigo', INPUT: 'entrada', OUTPUT: 'salida', MAIN: 'principal',
  LEVEL: 'nivel', ELECTRONIC: 'electrónico', ELECTRICAL: 'eléctrico', FUEL: 'combustible', OIL: 'aceite', BRAKE: 'freno', TIRE: 'neumático', WHEEL: 'rueda', COIL: 'bobina', INJECTOR: 'inyector',
  HAZARD: 'emergencia', WARNING: 'aviso', DISPLAY: 'pantalla', AUDIO: 'audio', POWER: 'eléctrico', OUTLET: 'enchufe', INTAKE: 'admisión', AMBIENT: 'ambiente', EVAPORATOR: 'evaporador', HI: 'alta',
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
// La pieza va al final en inglés y al principio en español: "CLUTCH SWITCH" → "interruptor de embrague".
const NUCLEO = { SWITCH: 'interruptor', RELAY: 'relé', SENSOR: 'sensor', MOTOR: 'motor', MODULE: 'módulo', VALVE: 'válvula', ACTUATOR: 'actuador', SOLENOID: 'solenoide',
  LAMP: 'luz', UNIT: 'unidad', FUSE: 'fusible', IND: 'testigo', SPEAKER: 'parlante', HEATER: 'calefactor', CONNECTOR: 'conector', ANTENNA: 'antena' };
const FR_FINAL = FR.map(([r, es]) => [new RegExp(r.source + '$'), es]);
function conNucleo(t) {
  const w = t.trim().split(/\s+/);
  let k = w.length - 1; const num = []; while (k > 0 && /^\d{1,2}$/.test(w[k])) num.unshift(w[k--]);
  const head = NUCLEO[w[k]];
  if (!head || k < 1 || /[(),&]/.test(t) || FR_FINAL.some(([r]) => r.test(w.slice(0, k + 1).join(' ')))) return null;
  let resto = w.slice(0, k);
  let pieza = head;
  if (resto[resto.length - 1] === 'CONTROL' && resto.length > 1) { pieza += ' de control'; resto = resto.slice(0, -1); }
  const r = resto.join(' '), tr = traducirBase(r, true) || r;
  return [pieza, 'de', tr, ...num].join(' ');
}
function traducirBase(texto, sinNucleo) {
  let t = String(texto ?? '').toUpperCase();
  if (!t.trim()) return '';
  const desde = t.trim().match(/^(FROM|TO) (.+)$/);
  if (desde && !sinNucleo) return `${desde[1] === 'FROM' ? 'viene de' : 'va a'} ${traducirBase(desde[2]) || desde[2]}`;
  const quien = t.trim().match(/^(DRIVER|PASSENGER) (.+)$/);
  if (quien && !sinNucleo) { const r = traducirBase(quien[2]); if (r) return `${r} del ${quien[1] === 'DRIVER' ? 'conductor' : 'pasajero'}`; }
  if (!sinNucleo) { const n = conNucleo(t); if (n) return n; }
  const guardadas = [];
  for (const [r, es] of FR) t = t.replace(r, (m, pre) => { guardadas.push(es); return pre + '\u0001' + (guardadas.length - 1) + '\u0002'; });
  let cambio = guardadas.length > 0;
  t = t.split(/(\s+|[(),])/).map(p => { const w = PALABRAS[p]; if (w) { cambio = true; return w; } return p; }).join('');
  t = t.replace(/\u0001(\d+)\u0002/g, (_, i) => guardadas[+i]);
  if (!cambio) return '';
  return t.replace(/\s+/g, ' ').trim();
}

// Siglas y palabras que sí aparecen en nombres de piezas aunque no tengan traducción.
const SIGLAS = new Set(('ECM PCM BCM TCM TCU ECU ABS ESC ESP SRS EPS MDPS DRL TPMS VFS FET CPU MICOM EEPROM IPS NCA MIC ISG DC CAN C-CAN USB AUX JACK HVAC EVAP EGR VVT CVVT TPS MAF MAP CKP CMP ' +
  'APS ETC IAT ECT O2 HO2S IG1 IG2 B+ ACC GND RH LH FR RR IP I/P J/B J/C R/B E/R BOX UNIT RELAY FUSE DIAGRAM PIN TRIP ODO ECO PHOTO AUTO KEY TRANSPONDER RHEOSTAT ROOM TAIL CRUISE ' +
  'VOICE BLUETOOTH SHIFT DOWN UP MODE SELECT SELECTOR TREAD SET MULTI MIST ACTIVE MATRIX DOT DIMMER PASSING CRASH PAD INTERNAL ENERGIZED DEF TO FROM JEB JMA JMB JMC SAFETY ANCHOR CURTAIN ' +
  'SEAT BELT BUCKLE OCCUPANT DETECTION OUTSIDE VARIABLE CANISTER PURGE CLOSE RAIL ACCEL PEDAL POSITION COOLANT CRANKSHAFT CAMSHAFT THROTTLE STEERING ANGLE YAW RATE FLUID PARKING ' +
  'LICENSE COMBINATION LUGGAGE FLASHER TURN STOP LMP SW TAILGATE LID GATE TRANSAXLE RANGE IMMOBILIZER HEADLAMP HEADLIGHT INJECTORS SENDER TANK KNOCK LIGHTER CIGARETTE CLOCK SPRING ' +
  'CLOCKSPRING TWO JOINT JUNCTION LOCK SUNROOF DEICER MONITORING OVERHEAD LEVER LEVEL ILL ILLUMINATION COOLING SPEEDOMETER REGULATOR PRETENSIONER').split(' '));
let PAL_FR = null;
// ¿La palabra es conocida (glosario o sigla de taller)? Sirve para detectar nombres mal leídos.
export function palabraConocida(w) {
  if (!PAL_FR) PAL_FR = new Set(FRASES.flatMap(([en]) => en.split(/[\s/&-]+/)));
  const x = String(w || '').toUpperCase();
  return !!(PALABRAS[x] || SIGLAS.has(x) || PAL_FR.has(x) || NUCLEO[x]);
}
