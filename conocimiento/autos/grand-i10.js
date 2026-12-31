// Hyundai Grand i10 (generación BA) con motor 1.2 Kappa G4LA: circuitos del control de motor con el pin, el color
// de cable y el conector de ESTE auto. Transcrito a mano del esquema de Hyundai para el BA (2019, G 1.2 MPI, SD313-9 a 15),
// que trae la lista completa de pines con color y función. Hasta te-v75 venía de una lámina 2017 que resultó ser del i10
// europeo (IA): cambian el pin 84, el inyector 3 y los colores de 12, 13, 18 y 19. El dibujo es propio de la app.
// Los circuitos de carrocería (partida, carga, frenos, etc.) están en grand-i10-carroceria.js.
// Un dato que el esquema no da (posición de una pieza, voltaje exacto de un sensor) no se inventa: se dice.
import { carroceria, REEMPLAZA } from './grand-i10-carroceria.js';
import { luces, REEMPLAZA_LUCES } from './grand-i10-luces.js';
import { mas, REEMPLAZA_MAS } from './grand-i10-mas.js';
import { puertas, REEMPLAZA_PUERTAS } from './grand-i10-puertas.js';
import { opcional } from './grand-i10-opcional.js';
import { ENCHUFES } from './grand-i10-enchufes.js';
import { masaDe, notaMasa, otroColor, POR_CUERPO } from './grand-i10-masas.js';
import { releDe } from './grand-i10-cajas.js';

// abreviaturas de Chevrolet (GM), con dos letras o más: no chocan con las de Hyundai
export const COLORES_GM = { BK: 'negro', WH: 'blanco', RD: 'rojo', YE: 'amarillo', BN: 'café', GY: 'gris', OG: 'naranjo', BU: 'azul', GN: 'verde', PK: 'rosado', VT: 'violeta', PU: 'morado', 'L-GN': 'verde claro', 'D-GN': 'verde oscuro', 'L-BU': 'azul claro', 'D-BU': 'azul oscuro' };
export const COL = { B: 'negro', W: 'blanco', R: 'rojo', G: 'verde', L: 'azul', Y: 'amarillo', Br: 'café', Gr: 'gris', O: 'naranjo', P: 'rosado', ...COLORES_GM };
export const colores = cod => cod.split('/').map(c => COL[c]);

// ---------- conector del computador (E100-K, 94 pines) ----------
// pin: [color, función, a dónde va, circuito, pieza]
export const PINES = {
  1: ['Br', 'Motor de la mariposa (+)', 'E122 pin 3', 'g4la_mariposa', 'mar'], 2: ['P', 'Motor de la mariposa (−)', 'E122 pin 6', 'g4la_mariposa', 'mar'],
  3: ['B', 'Masa', 'GE102', 'g4la_alimentacion', 'ecu'], 4: ['B', 'Masa', 'GE101', 'g4la_alimentacion', 'ecu'],
  5: ['G/B', 'Voltaje después del relé de control del motor', 'Fusible SENSOR1', 'g4la_alimentacion', 'f27'], 6: ['G', 'Voltaje después del relé de control del motor', 'Fusible INYECTOR', 'g4la_alimentacion', 'f32'],
  7: ['W/B', 'Calefactor del sensor de oxígeno superior', 'E116-1 pin 4', 'g4la_sondas', 'sup'], 8: ['W', 'Inyector 2', 'E138-2 pin 2', 'g4la_inyectores', 'iny2'], 9: ['L', 'Inyector 1', 'E138-1 pin 2', 'g4la_inyectores', 'iny1'],
  10: ['G', 'Señal de RPM para el módulo del botón de partida', 'M09-A pin 23'], 12: ['R/B', 'Señal de partida (cable café en caja automática)', 'Fusible START', 'g4la_partida', 'f12'], 13: ['L/B', 'Señal del desempañador', 'Fusible RETROVISOR EXTERIOR', 'g4la_desempanador', 'f8'],
  14: ['Y/B', 'Botón del A/C', 'Mando del aire (M07)', 'g4la_aire', 'mac'], 15: ['Gr', 'Trabajo del alternador (FR)', 'E166 pin 3', 'g4la_regulacion', 'alt'], 16: ['O', 'Señal del sensor de levas de escape', 'E113-2 pin 2', 'g4la_levas', 'esc'], 17: ['L', 'Señal del sensor de levas de admisión', 'E113-1 pin 2', 'g4la_levas', 'adm'],
  18: ['R/O', 'Contacto (ON o START)', 'Fusible MOT', 'g4la_alimentacion', 'f26'], 19: ['P/B', '3,3 V del pedal, pista 2', 'E144 pin 2', 'g4la_pedal', 'ped'], 20: ['Y', '3,3 V del sensor de mariposa', 'E122 pin 2', 'g4la_mariposa', 'mar'],
  22: ['W/O', 'Temperatura del aire', 'E125 pin 3', 'g4la_map', 'map'], 23: ['G/O', 'Señal del sensor MAP', 'E125 pin 1', 'g4la_map', 'map'], 24: ['O', 'Señal 1 del sensor de mariposa', 'E122 pin 4', 'g4la_mariposa', 'mar'],
  25: ['G', 'Señal de presión del A/C', 'E129 pin 2', 'g4la_presion_ac', 'apt'], 26: ['Br/B', 'Masa del sensor de levas de admisión', 'E113-1 pin 3', 'g4la_levas', 'adm'], 27: ['G', 'Bobina, cilindros 2 y 3', 'E148 pin 1', 'g4la_encendido', 'bob'],
  28: ['W', 'Bobina, cilindros 1 y 4', 'E148 pin 2', 'g4la_encendido', 'bob'], 29: ['P', 'Válvula de purga', 'E121 pin 2', 'g4la_valvulas', 'pur'], 30: ['L/O', 'Mando del relé de control del motor', 'Caja del motor', 'g4la_alimentacion', 'rel'],
  31: ['Gr', 'Mando del relé de baja del ventilador', 'Caja del motor', 'g4la_ventilador', 'relb'], 32: ['O', 'Control del alternador (COM)', 'E166 pin 1', 'g4la_regulacion', 'alt'], 33: ['Br/O', 'Interruptor de embrague', 'E136 pin 1', 'g4la_embrague', 'emb'], 34: ['R/B', 'Luces de freno', 'E109 pin 6', 'g4la_frenos', 'ssem'],
  36: ['W', 'Aviso del limpiaparabrisas', 'Fusible LIMPIAPARABRISAS DELANTERO', 'g4la_limpia', 'mot'], 37: ['G/B', 'Interruptor de presión del A/C', 'Mando del aire (M07)', 'g4la_aire', 'mac'], 38: ['W/B', 'Interruptor de freno', 'E139 pin 2, o E130 pin 3 sin ABS', 'g4la_frenos', 'int2'], 39: ['Br', 'Velocidad del vehículo (R en versiones sin Euro III)', 'ABS o sensor de velocidad', 'g4la_velocidad'],
  40: ['W', 'Masa del sensor de presión del A/C', 'E129 pin 1', 'g4la_presion_ac', 'apt'], 41: ['B', 'Masa del pedal, pista 1', 'E144 pin 5', 'g4la_pedal', 'ped'], 42: ['P', '5 V del MAP y de la presión del A/C', 'E125 pin 2 y E129 pin 3', 'g4la_map', 'map'],
  43: ['R', '3,3 V del pedal, pista 1', 'E144 pin 3', 'g4la_pedal', 'ped'], 44: ['W', 'Señal de temperatura del motor', 'E111 pin 1', 'g4la_temperatura', 'ntc'], 48: ['G', 'Masa del sensor de levas de escape', 'E113-2 pin 3', 'g4la_levas', 'esc'],
  51: ['Br', 'Inyector 3', 'E138-3 pin 2', 'g4la_inyectores', 'iny3'], 52: ['Y/O', 'Relé de la bomba de combustible (con inmovilizador o botón de partida: relé del A/C)', 'Caja del motor', 'g4la_bomba', 'relb'], 53: ['W', 'Mando del relé de alta del ventilador', 'Caja del motor', 'g4la_ventilador', 'rela'],
  54: ['Y/B', 'Testigo del inmovilizador', 'M01-A pin 11', 'g4la_inmovilizador', 'imm'], 56: ['W', 'Señal del sensor de cigüeñal', 'E114-2 pin 2', 'g4la_ciguenal', 'ckp'], 57: ['R', 'Red CAN alta', 'Caja del panel', 'g4la_red_can', 'ecu'], 58: ['P/B', 'Sensor de batería (LIN)', 'E13 pin 1', 'g4la_regulacion', 'sba'], 59: ['R', 'Red CAN de calibración, alta', 'No llega a otras piezas'],
  60: ['Br', 'Sensor de rueda (sin ABS)', 'E134 pin 2', 'g4la_velocidad', 'rue'], 63: ['B', 'Masa de la temperatura del motor', 'E111 pin 3', 'g4la_temperatura', 'ntc'], 65: ['L/O', 'Masa del pedal, pista 2', 'E144 pin 6', 'g4la_pedal', 'ped'],
  66: ['O', 'Señal del sensor de oxígeno inferior', 'E116-2 pin 1', 'g4la_sondas', 'inf'], 67: ['Br', 'Señal del pedal, pista 1', 'E144 pin 4', 'g4la_pedal', 'ped'], 69: ['Y', 'Señal del pedal, pista 2', 'E144 pin 1', 'g4la_pedal', 'ped'],
  70: ['R', 'Masa del sensor de detonación', 'E123 pin 1', 'g4la_picado', 'ks'], 71: ['L', 'Calefactor del sensor de oxígeno inferior', 'E116-2 pin 4', 'g4la_sondas', 'inf'], 74: ['G', 'Inyector 4', 'E138-4 pin 2', 'g4la_inyectores', 'iny4'],
  75: ['L', 'Relé del A/C (con inmovilizador o botón de partida: relé de la bomba)', 'Caja del motor', 'g4la_aire', 'relc'], 76: ['B/O', 'Mando del relé de partida', 'Caja del motor', 'g4la_partida', 'rel'], 77: ['B', 'Masa', 'GE102', 'g4la_alimentacion', 'ecu'],
  78: ['Br', 'Masa del sensor de cigüeñal', 'E114-2 pin 1', 'g4la_ciguenal', 'ckp'], 79: ['L', 'Red CAN baja', 'Caja del panel', 'g4la_red_can', 'ecu'], 80: ['L/B', 'Comunicación con el inmovilizador', 'M18 pin 4 (con botón de partida: M09-A pin 24)', 'g4la_inmovilizador', 'imm'], 81: ['L', 'Red CAN de calibración, baja', 'No llega a otras piezas'],
  82: ['W', 'Sensor de rueda (sin ABS)', 'E134 pin 1', 'g4la_velocidad', 'rue'], 83: ['O', 'Masa del sensor MAP', 'E125 pin 4', 'g4la_map', 'map'], 84: ['Br/B', 'Masa del sensor de oxígeno inferior', 'E116-2 pin 2', 'g4la_sondas', 'inf'], 85: ['W/B', 'Masa del sensor de mariposa', 'E122 pin 1', 'g4la_mariposa', 'mar'],
  86: ['G/B', 'Masa del sensor de oxígeno superior', 'E116-1 pin 2', 'g4la_sondas', 'sup'], 87: ['L', 'Señal del sensor de oxígeno superior', 'E116-1 pin 1', 'g4la_sondas', 'sup'], 88: ['Gr', 'Señal 2 del sensor de mariposa', 'E122 pin 5', 'g4la_mariposa', 'mar'],
  89: ['Gr/B', 'Ventilador de calefacción andando', 'Fusible VENTILADOR de 7,5 A del panel', 'g4la_calefaccion', 'vel'], 91: ['B', 'Señal del sensor de detonación', 'E123 pin 2', 'g4la_picado', 'ks'], 92: ['P', 'Válvula de aceite VVT de admisión', 'E105-1 pin 1', 'g4la_valvulas', 'adm'], 93: ['B', 'Válvula de aceite VVT de escape', 'E105-2 pin 1', 'g4la_valvulas', 'esc'],
};

// Qué debe marcar cada pin, conector puesto y punta negra en el negativo de la batería. Sale de la tabla de señales del
// computador de estos motores (1.0 y 1.25 MPI, 94 pines) en el manual de taller del Kia Picanto: los dos dan lo mismo.
const M50 = 'Menos de 0,05 V', PUL = 'En ralentí, pulsos entre batería y menos de 1 V', INY = 'En ralentí, pulsos: batería en reposo y menos de 1 V al abrir', REP = 'Batería con el relé suelto y menos de 1 V con el relé pegado', BOT = 'Batería con el A/C pedido y menos de 0,5 V sin pedir', O2 = 'Mezcla rica, 0,6 a 1 V. Mezcla pobre, menos de 0,4 V';
export const NIVELES = {
  1: PUL, 2: PUL, 3: M50, 4: M50, 77: M50, 5: 'Con contacto, voltaje de batería', 6: 'Con contacto, voltaje de batería', 18: 'Con contacto, voltaje de batería', 7: 'Motor en marcha, pulsos entre batería y menos de 1 V', 71: 'Motor en marcha, pulsos entre batería y menos de 1 V',
  8: INY, 9: INY, 51: INY, 74: INY, 10: 'En ralentí, pulsos entre batería y menos de 0,5 V, 20 a 26 por segundo', 14: BOT, 37: BOT, 16: 'En ralentí, pulsos entre batería y menos de 0,5 V', 17: 'En ralentí, pulsos entre batería y menos de 0,5 V',
  19: 'Con contacto, 3,2 a 3,4 V', 20: 'Con contacto, 3,2 a 3,4 V', 43: 'Con contacto, 3,2 a 3,4 V', 42: 'Con contacto, 4,9 a 5,1 V', 22: 'En ralentí, entre 0 y 5 V según la temperatura (ejemplo: 2,55 V)', 23: 'En ralentí, 0,8 a 1,6 V', 24: 'Cerrada, 0,3 a 0,9 V. Abierta, 1,5 a 3 V', 88: 'Cerrada, 4,2 a 5 V. Abierta, 3,3 a 3,8 V', 25: 'Con el A/C puesto, menos de 4,8 V (ejemplo: 1,88 V)',
  26: M50, 40: M50, 41: M50, 48: M50, 63: M50, 65: M50, 70: M50, 78: M50, 83: M50, 84: M50, 85: M50, 86: M50, 29: 'Con purga, pulsos de batería. Sin trabajar, menos de 1 V', 30: REP, 31: REP, 53: REP, 52: REP, 75: REP, 76: REP, 34: 'Batería al pisar el freno y menos de 1 V al soltar', 38: 'Menos de 0,5 V al pisar el freno y batería al soltar', 39: 'Pulsos: arriba más de 4,5 V, abajo menos de 1 V',
  44: 'En ralentí, 0,5 a 4,5 V (ejemplo: 1,43 V)', 56: 'En ralentí, onda alterna de más de 1 V', 57: 'En reposo 2 a 3 V; al comunicar sube a 2,75 a 4,5 V', 79: 'En reposo 2 a 3 V; al comunicar baja a 0,5 a 2,25 V', 66: O2, 87: O2, 67: 'Suelto, 0,2 a 0,7 V. A fondo, 1,2 a 2,4 V', 69: 'Suelto, 0,2 a 0,7 V. A fondo, 1,2 a 2,4 V', 80: 'Al dar contacto, pulsos: arriba más de 8,5 V, abajo menos de 3,5 V', 92: PUL, 93: PUL,
  27: 'En ralentí, menos de 2 V mientras carga y un salto de 300 a 400 V al dar chispa: usa osciloscopio con atenuador, no el tester', 28: 'En ralentí, menos de 2 V mientras carga y un salto de 300 a 400 V al dar chispa: usa osciloscopio con atenuador, no el tester',
};

// ---------- piezas que se repiten ----------
const MOTOR = 'Compartimento del motor (junto a la batería)', PANEL = 'Panel del lado del conductor (bajo el tablero)';
// nombre abreviado para el dibujo; la lista de fusibles muestra el completo
const CORTO = { 'AIRE ACONDICIONADO 2': 'AIRE ACOND. 2', 'TABLERO DE INSTRUMENTOS': 'TABLERO INSTR.', 'INTERRUPTOR FRENO': 'INT. FRENO', 'PILOTO DE MARCHA ATRÁS': 'MARCHA ATRÁS', 'LIMPIAPARABRISAS TRASERO': 'LIMPIA TRASERO', 'ELEVALUNAS ELÉCTRICO IZQ': 'ELEVALUNAS IZQ', 'ELEVALUNAS ELÉCTRICO DCH': 'ELEVALUNAS DCH', 'RETROVISOR EXTERIOR': 'RETROVISOR EXT.', 'BOMBA DE COMBUSTIBLE': 'BOMBA COMB.', 'FARO DE LUCES DE CRUCE': 'LUZ BAJA', 'FAROS DE LUCES DE CRUCE': 'LUZ BAJA', 'FARO DE LA LUZ DE CAR-': 'LUZ ALTA' };
// nombres que en la tapa no se entienden o vienen cortados: el dibujo muestra además lo que dice la tapa
const CONFUSO = /^FAROS? DE L/;
// usa: texto de la fila de la tabla, para los nombres que se repiten (hay tres VENTILADOR)
const fus = (id, pos, amp, nombre, caja = MOTOR, usa) => ({ id, tipo: 'fusible', nombre, codigo: CORTO[pos] || pos, ...(CONFUSO.test(pos) ? { tapa: pos } : {}), amperes: amp, ubicacion: caja, reales: [{ pos, amp, caja, usa }] });
const BAT = { id: 'bat', tipo: 'bateria', nombre: 'Batería' }, ECU = { id: 'ecu', tipo: 'computador', nombre: 'Computador del motor', conector: 'E100-K' };
const F26 = fus('f26', 'MOT', 10, 'Fusible del contacto del computador', PANEL), F16 = fus('f16', 'ECU1', 30, 'Fusible del relé de control del motor'), F27 = fus('f27', 'SENSOR1', 10, 'Fusible de sensores y válvulas'), F32 = fus('f32', 'INYECTOR', 10, 'Fusible de inyectores');
const REL = { id: 'rel', tipo: 'rele', nombre: 'Relé de control del motor' }, tierra = nombre => ({ id: 'masa', tipo: 'masa', nombre });
// alimentación del computador: contacto por el pin 18 y masa por el pin 3
const NUCLEO = [['bat.+', 'f26.entrada', 'potencia'], ['f26.salida', 'ecu.18', 'potencia', 'R/O'], ['ecu.3', 'masa.masa', 'masa', 'B'], ['masa.masa', 'bat.-', 'masa']];
// relé de control del motor: lo cierra el computador por el pin 30 y alimenta los fusibles que van después
const RELE = [['bat.+', 'f16.entrada', 'potencia'], ['f16.salida', 'rel.30', 'potencia'], ['f16.salida', 'rel.86', 'mando'], ['rel.85', 'ecu.30', 'mando', 'L/O']];
const llave = { id: 'contacto', txt: 'Contacto' };
const nucleo = (pines = {}, orden = {}) => ({ mod: { ecu: { alim: ['18'], masa: '3', pines } }, orden: { ecu: orden } });
const D30 = { 30: ['masa', 'pin:18'] };

// Arma un circuito. Lo que es de cada auto (a qué masa llega cada pieza, cables que cambian de color, relés soldados) entra por fuera: hay enchufes
// con el mismo código en autos distintos. `lugares`: dónde está cada punto de masa, solo si no es el Grand i10.
export const hacerCircuito = ({ masaDe, notaMasa = () => undefined, otroColor = () => undefined, porCuerpo = {}, releDe = () => null, lugares, ultimos = ['ecu.30', 'ecu.18'] }) => function ({ id, base, nombre, desc, comps, cx, vivo, donde = {}, diag, notas = [] }) {
  const cuerpo = /motor|compresor|carrocería/i.exec(comps.find(k => k.tipo === 'masa')?.nombre || '')?.[0].toLowerCase(); // masa por el apoyo de la pieza, sin cable
  vivo = { contacto: ['f26'], ...vivo }; comps = comps.map(k => k.tipo === 'rele' && !k.placa && releDe(k.nombre) ? { ...k, placa: true } : k); // relés soldados a la placa de su caja: no se cambian por otro
  const sinLlave = vivo.controles?.some(k => k.id === 'contacto') || !comps.some(k => vivo.contacto.includes(k.id)); // ya la trae, o no depende de ella
  const pinDe = Object.fromEntries(comps.map(k => [k.id, k.pin])), punto = r => { const i = r.indexOf('.'), k = r.slice(0, i), p = r.slice(i + 1); return vivo.mod?.[k] ? p : pinDe[k]?.[p]; };
  // con relé, los pines 30 y 18 van al final: el computador queda bajo las piezas que maneja
  const lugar = x => ultimos.indexOf(x[1]) + 1;
  if (cx.some(x => x[1] === ultimos[0])) cx = [...cx].sort((a, b) => lugar(a) - lugar(b));
  return {
    id, base, nombre, desc, componentes: comps, real: true, ...(lugares ? { lugares } : {}), variantes: notas, donde: { ecu: 'ecu', masa: 'motor', ...donde },
    conexiones: cx.map(([desde, hasta, rol, cod]) => { const [color, franja] = cod ? colores(cod) : [], tierra = hasta === 'masa.masa' && masaDe(id, comps, comps.find(k => k.id === desde.slice(0, desde.indexOf('.'))), desde.slice(desde.indexOf('.') + 1)), suyo = porCuerpo[`${id.replace(/^g\d[a-z]{2}_/, '')}/${desde.slice(0, desde.indexOf('.'))}`] || cuerpo, en = cod && [desde, hasta].find(r => otroColor(id, r, cod)), [c2, f2] = en ? colores(otroColor(id, en, cod)) : []; const varias = tierra && !cod && notaMasa(comps.find(k => k.id === desde.slice(0, desde.indexOf('.')))); return { desde, hasta, rol, ...(varias ? { nota: varias } : {}), ...(tierra ? { tierra } : hasta === 'masa.masa' && suyo && !cod && !desde.startsWith('bat.') ? { cuerpo: suyo } : {}), ...(cod ? { cod, color, franja } : {}), ...(en ? { otro: { ref: en, color: c2, franja: f2 } } : {}), pinDesde: punto(desde), pinHasta: punto(hasta) }; }),
    vivo: { ...vivo, controles: [...(sinLlave ? [] : [llave]), ...(vivo.controles || [])] },
    diagnostico: diag.map(([paso, prueba, punto2, condicion, esperado, siNo, ver]) => ({ paso, medir: { prueba, punto: punto2, condicion }, esperado, siNo, ver })),
  };
};
export const circuito = hacerCircuito({ masaDe, notaMasa, otroColor, porCuerpo: POR_CUERPO, releDe });
const V = 'voltaje', R = 'continuidad', CD = 'caida_voltaje', DADO = 'Contacto dado', CORTADO = 'Contacto cortado y conector desenchufado', SUELTO = 'Contacto dado y conector desenchufado';
const MASA_ECU = ['Masa del computador.', CD, 'Pines 3 y 77 (negro) del computador a negativo de batería', DADO, 'Menos de 0,1 V', 'Limpia y aprieta la masa GE102.', 'ecu.3'];
// lo que usa el otro motor de este auto (grand-i10-10.js)
export const piezas = { CD, PANEL, F27, BAT, F26, F16, F32, REL, ECU, NUCLEO, RELE, D30, MASA_ECU, V, R, DADO, CORTADO, SUELTO, fus, tierra, nucleo };

export const CIRCUITOS_AUTO = [
  circuito({
    id: 'g4la_alimentacion', base: 'alimentacion_ecu', nombre: 'Alimentación del computador', desc: 'El contacto llega al pin 18. El computador responde poniendo a masa el pin 30, el relé de control del motor se cierra y alimenta sensores, inyectores y bobina. Por los pines 5 y 6 el computador comprueba que el relé cerró.',
    comps: [BAT, F26, F16, REL, F27, F32, ECU, tierra('Masas GE102 y GE101')],
    cx: [...NUCLEO, ...RELE, ['rel.87', 'f27.entrada', 'potencia'], ['rel.87', 'f32.entrada', 'potencia'], ['f27.salida', 'ecu.5', 'potencia', 'G/B'], ['f32.salida', 'ecu.6', 'potencia', 'G'], ['ecu.4', 'masa.masa', 'masa', 'B'], ['ecu.77', 'masa.masa', 'masa', 'B']],
    vivo: nucleo({ 4: 'gnd', 77: 'gnd', 5: 'carga', 6: 'carga' }, D30),
    diag: [['Contacto en el computador.', V, 'Pin 18 (rojo con línea naranja)', DADO, '12 V', 'Revisa el fusible MOT de 10 A del panel del conductor y la chapa de contacto.', 'ecu.18'], MASA_ECU,
      ['Fusible y alimentación del relé.', V, 'Fusible ECU1 de 30 A, los dos lados', 'Cualquiera', '12 V en ambos lados', 'Fusible quemado o sin positivo de batería en la caja.', 'f16.salida'],
      ['Mando del relé.', V, 'Pin 30 (azul con línea naranja)', DADO, 'Casi 0 V: el computador lo pone a masa', 'Si marca 12 V, el computador no da la orden: revisa primero el pin 18 y las masas. Si no hay voltaje y el relé no pega, la bobina o el cable está cortado.', 'ecu.30'],
      ['Salida del relé.', V, 'Pin 5 (verde con línea negra) y pin 6 (verde)', DADO, '12 V en los dos', 'Falta en los dos: relé. Falta en uno: su fusible, SENSOR1 o INYECTOR, de 10 A.', 'ecu.5']],
  }),
  circuito({
    id: 'g4la_inyectores', base: 'inyectores', nombre: 'Inyectores', desc: 'Los cuatro inyectores reciben 12 V por el mismo fusible, cada uno con un cable de distinto color. El computador pone a masa cada uno por su propio cable, y ahí abre.',
    comps: [BAT, F26, F16, REL, F32, ...[1, 2, 3, 4].map(n => ({ id: 'iny' + n, tipo: 'solenoide', nombre: 'Inyector cilindro ' + n, conector: 'E138-' + n, pin: { '+': '1', '-': '2' } })), ECU, tierra('Masa GE102')],
    cx: [...NUCLEO, ...RELE, ['rel.87', 'f32.entrada', 'potencia'], ...[['1', '9', 'L', 'Gr'], ['2', '8', 'W', 'Y'], ['3', '51', 'Br', 'P'], ['4', '74', 'G', 'O']].flatMap(([n, p, c, m]) => [['f32.salida', `iny${n}.+`, 'potencia', m], [`iny${n}.-`, 'ecu.' + p, 'mando', c]])],
    vivo: { ...nucleo({}, { ...D30, 9: ['masa', 'orden'], 8: ['masa', 'orden'], 51: ['masa', 'orden'], 74: ['masa', 'orden'] }), controles: [{ id: 'orden', txt: 'Motor girando: el computador da los pulsos' }], pulso: ['iny1', 'iny2', 'iny3', 'iny4'] },
    donde: { iny1: 'motor', iny2: 'motor', iny3: 'motor', iny4: 'motor' },
    diag: [['Positivo de los inyectores.', V, 'Pin 1 de cada inyector (1: gris; 2: amarillo; 3: rosado; 4: naranjo)', SUELTO, '12 V', 'Falta en los cuatro: fusible INYECTOR de 10 A o relé de control del motor. Falta en uno: su cable cortado.', 'iny1.+'],
      ['Bobina del inyector.', R, 'Entre los pines 1 y 2 del inyector', CORTADO, 'El mismo valor en los cuatro', 'Si uno marca abierto o muy distinto de los demás, ese inyector está malo.', 'iny1.+'],
      ['Pulso del computador.', V, 'Pin 2 del inyector, con lámpara de LED o noid', 'Motor girando', 'Parpadea', 'Sin pulso en uno: mide continuidad de su cable hasta el computador (1: azul al pin 9; 2: blanco al pin 8; 3: café al pin 51; 4: verde al pin 74).', 'iny1.-'], MASA_ECU],
  }),
  circuito({
    id: 'g4la_encendido', base: 'encendido', nombre: 'Bobina de encendido', desc: 'Una sola bobina atiende a los cuatro cilindros: una mitad da chispa a los cilindros 1 y 4, y la otra a los cilindros 2 y 3. Por eso las fallas aparecen de a pares.',
    comps: [BAT, F26, F16, REL, fus('f33', 'BOBINA ENCENDIDO', 15, 'Fusible de la bobina'), { id: 'bob', tipo: 'bobina_doble', nombre: 'Bobina de encendido', conector: 'E148', pin: { '+': '3', '2-3': '1', '1-4': '2' } }, ECU, tierra('Masas GE102 y GE101')],
    cx: [...NUCLEO, ...RELE, ['rel.87', 'f33.entrada', 'potencia'], ['f33.salida', 'bob.+', 'potencia', 'P'], ['bob.1-4', 'ecu.28', 'mando', 'W'], ['bob.2-3', 'ecu.27', 'mando', 'G']],
    vivo: { ...nucleo({}, { ...D30, 27: ['masa', 'orden'], 28: ['masa', 'orden'] }), controles: [{ id: 'orden', txt: 'Motor girando: el computador da los pulsos' }], pulso: ['bob'] }, donde: { bob: 'motor' },
    diag: [['Positivo de la bobina.', V, 'Pin 3 (rosado) del conector E148', SUELTO, '12 V', 'Fusible BOBINA ENCENDIDO de 15 A o relé de control del motor.', 'bob.+'],
      ['Las dos mitades de la bobina.', R, 'Entre pin 3 y pin 2, y entre pin 3 y pin 1', CORTADO, 'El mismo valor en las dos', 'Si una marca abierto o muy distinto, cambia la bobina.', 'bob.1-4'],
      ['Pulso del computador.', V, 'Pin 2 (blanco, cilindros 1 y 4) y pin 1 (verde, cilindros 2 y 3), con lámpara de LED', 'Motor girando', 'Parpadea en los dos', 'Sin pulso en uno: mide continuidad hasta el computador (blanco al pin 28, verde al pin 27).', 'bob.1-4'],
      ['Señal del cigüeñal.', V, 'Dato de RPM en el escáner', 'Dando partida', 'Marca unas 200 RPM o más', 'Sin RPM el computador no da chispa: revisa el sensor de cigüeñal.', null]].map(x => x[6] === null ? x.slice(0, 6) : x),
  }),
  circuito({
    id: 'g4la_sondas', base: 'sonda_oxigeno', nombre: 'Sensores de oxígeno', desc: 'El superior va antes del catalizador y ajusta la mezcla. El inferior va después y vigila el catalizador. Cada uno tiene su propio cable de masa hasta el computador.',
    comps: [BAT, F26, F16, REL, F27, { id: 'sup', tipo: 'sonda_o2', nombre: 'Sensor superior', conector: 'E116-1', pin: { señal: '1', 'masa señal': '2', 'calef +': '3', 'calef -': '4' } }, { id: 'inf', tipo: 'sonda_o2', nombre: 'Sensor inferior', conector: 'E116-2', pin: { señal: '1', 'masa señal': '2', 'calef +': '3', 'calef -': '4' } }, ECU, tierra('Masa GE102')],
    cx: [...NUCLEO, ...RELE, ['rel.87', 'f27.entrada', 'potencia'], ['f27.salida', 'sup.calef +', 'potencia', 'W'], ['f27.salida', 'inf.calef +', 'potencia', 'W'], ['sup.calef -', 'ecu.7', 'mando', 'W/B'], ['sup.señal', 'ecu.87', 'mando', 'L'], ['sup.masa señal', 'ecu.86', 'mando', 'G/B'], ['inf.calef -', 'ecu.71', 'mando', 'L'], ['inf.señal', 'ecu.66', 'mando', 'O'], ['inf.masa señal', 'ecu.84', 'mando', 'Br/B']],
    vivo: { ...nucleo({ 86: 'gnd', 84: 'gnd', 87: 'alta', 66: 'alta' }, { ...D30, 7: ['masa', 'pin:18'], 71: ['masa', 'pin:18'] }), senal: true, controles: [{ id: 'mezcla', pos: [[0.1, 'Mezcla pobre'], [0.9, 'Mezcla rica']] }] }, donde: { sup: 'escape', inf: 'escape' },
    diag: [['Positivo del calefactor.', V, 'Pin 3 (blanco) de cada sensor', SUELTO, '12 V', 'Fusible SENSOR1 de 10 A o relé de control del motor.', 'sup.calef +'],
      ['Calefactor.', R, 'Entre los pines 3 y 4 del sensor', CORTADO, 'Unos pocos ohms', 'Abierto: calefactor quemado, cambia el sensor.', 'sup.calef -'],
      ['Cable del calefactor al computador.', R, 'Superior: pin 4 (blanco con línea negra) al pin 7. Inferior: pin 4 (azul) al pin 71', CORTADO, 'Continuidad', 'Cable cortado, muchas veces rozado con el escape.', 'ecu.7'],
      ['Señal del superior.', V, 'Pin 1 (azul) del E116-1', 'Motor caliente en marcha', 'Cambia rápido entre 0,1 y 0,9 V', 'Fija abajo: mezcla pobre o entrada de aire. Fija arriba: mezcla rica. Sin cambio alguno: sensor.', 'sup.señal'],
      ['Masa de los sensores.', CD, 'Pin 2 de cada sensor a negativo de batería', DADO, 'Casi 0 V', 'Cable cortado hasta el computador (superior: verde con línea negra al pin 86; inferior: café con línea negra al pin 84).', 'sup.masa señal']],
  }),
  circuito({
    id: 'g4la_levas', base: 'sensor_5v', nombre: 'Sensores de levas', desc: 'Dos sensores de efecto Hall, uno por eje de levas. Reciben 12 V por el fusible SENSOR1 y su señal baja a 0 V cada vez que pasa un diente.',
    comps: [BAT, F26, F16, REL, F27, { id: 'adm', tipo: 'sensor_hall', nombre: 'Sensor de levas de admisión', conector: 'E113-1', pin: { '+': '1', señal: '2', masa: '3' } }, { id: 'esc', tipo: 'sensor_hall', nombre: 'Sensor de levas de escape', conector: 'E113-2', pin: { '+': '1', señal: '2', masa: '3' } }, ECU, tierra('Masa GE102')],
    cx: [...NUCLEO, ...RELE, ['rel.87', 'f27.entrada', 'potencia'], ['f27.salida', 'adm.+', 'potencia', 'G/B'], ['f27.salida', 'esc.+', 'potencia', 'G/B'], ['adm.señal', 'ecu.17', 'mando', 'L'], ['adm.masa', 'ecu.26', 'mando', 'Br/B'], ['esc.señal', 'ecu.16', 'mando', 'O'], ['esc.masa', 'ecu.48', 'mando', 'G']],
    vivo: { ...nucleo({ 17: 'tira5', 16: 'tira5', 26: 'gnd', 48: 'gnd' }, D30), senal: true, controles: [{ id: 'diente', pos: [[0, 'Sin diente'], [1, 'Diente al frente']] }] }, donde: { adm: 'motor', esc: 'motor' },
    diag: [['Positivo del sensor.', V, 'Pin 1 (verde con línea negra)', SUELTO, '12 V', 'Fusible SENSOR1 de 10 A o relé de control del motor.', 'adm.+'],
      ['Masa del sensor.', CD, 'Pin 3 a negativo de batería', DADO, 'Casi 0 V', 'Cable cortado hasta el computador (admisión: pin 26; escape: pin 48).', 'adm.masa'],
      ['Línea de señal.', V, 'Pin 2 del lado del arnés', SUELTO, 'Voltaje que manda el computador, normalmente 5 V', 'Sin voltaje: cable de señal cortado o a masa (admisión: azul al pin 17; escape: naranjo al pin 16).', 'adm.señal'],
      ['Señal con el motor girando.', V, 'Pin 2, con el conector puesto', 'Dando partida', 'Sube y baja', 'Con positivo, masa y línea buenos: cambia el sensor.', 'adm.señal']],
    notas: ['Si aparecen P0016 o P0017 y las mediciones están bien, revisa el calado de la distribución y el variador antes de cambiar sensores.'],
  }),
  circuito({
    id: 'g4la_ciguenal', base: 'sensor_5v', nombre: 'Sensor de cigüeñal', desc: 'Sensor magnético de dos cables: no recibe alimentación. Al pasar los dientes genera una corriente alterna. Sin esta señal el motor no parte.',
    comps: [BAT, F26, { id: 'ckp', tipo: 'sensor_inductivo', nombre: 'Sensor de cigüeñal', conector: 'E114-2', pin: { masa: '1', señal: '2' } }, ECU, tierra('Masa GE102')],
    cx: [...NUCLEO, ['ckp.masa', 'ecu.78', 'mando', 'Br'], ['ckp.señal', 'ecu.56', 'mando', 'W']],
    vivo: { ...nucleo({ 78: 'gnd', 56: 'alta' }), senal: true, controles: [{ id: 'gira', txt: 'Motor girando' }] }, donde: { ckp: 'motor' },
    diag: [['Bobina del sensor.', R, 'Entre los pines 1 y 2 del sensor', CORTADO, 'Una resistencia estable, de cientos de ohms', 'Abierto o en corto: cambia el sensor. Si falla en caliente, mide de nuevo con el motor caliente.', 'ckp.señal'],
      ['Que no esté a masa.', R, 'De cada pin del sensor a la carcasa del motor', CORTADO, 'No suena', 'Si suena, el sensor o su cable está a masa.', 'ckp.señal'],
      ['Cables hasta el computador.', R, 'Pin 1 (café) al pin 78 y pin 2 (blanco) al pin 56', CORTADO, 'Suenan los dos', 'Cable cortado o conector sulfatado.', 'ecu.56'],
      ['Señal.', V, 'Entre los dos pines, tester en voltaje alterno', 'Dando partida, con el conector puesto', 'Aparece voltaje y sube con las vueltas', 'Sin señal y con la bobina buena: revisa la distancia del sensor y los dientes de la rueda.', 'ckp.señal']],
    notas: ['El tester en voltaje continuo marca casi 0 V aunque el sensor esté bueno: usa voltaje alterno u osciloscopio.'],
  }),
  circuito({
    id: 'g4la_map', base: 'sensor_5v', nombre: 'Sensor MAP y temperatura del aire', desc: 'Una sola pieza mide la presión del múltiple y la temperatura del aire. Comparte los 5 V del pin 42 con el sensor de presión del A/C: un corto en uno deja sin 5 V al otro.',
    comps: [BAT, F26, ECU, { id: 'map', tipo: 'sensor_map', nombre: 'Sensor MAP', conector: 'E125', pin: { señal: '1', '5V': '2', temp: '3', masa: '4' } }, tierra('Masa GE102')],
    cx: [...NUCLEO, ['ecu.42', 'map.5V', 'mando', 'P'], ['map.señal', 'ecu.23', 'mando', 'G/O'], ['map.temp', 'ecu.22', 'mando', 'W/O'], ['map.masa', 'ecu.83', 'mando', 'O']],
    vivo: { ...nucleo({ 42: '5V', 23: 'alta', 22: 'tira5', 83: 'gnd' }), cincoV: true, controles: [{ id: 'giro', pos: [[0.25, 'Ralentí'], [0.5, 'Media carga'], [0.85, 'Motor detenido']], ini: 0.25 }] }, donde: { map: 'motor' },
    diag: [['5 V del sensor.', V, 'Pin 2 (rosado) del E125', SUELTO, '5 V', 'Desenchufa también el sensor de presión del A/C (E129): si vuelven los 5 V, el corto está ahí. Si no, cable rosado al pin 42.', 'map.5V'],
      ['Masa del sensor.', CD, 'Pin 4 (naranjo) a negativo de batería', DADO, 'Casi 0 V', 'Cable cortado hasta el pin 83.', 'map.masa'],
      ['Señal de presión.', V, 'Pin 1 (verde con línea naranja)', 'Primero motor detenido y después en ralentí', 'Alto con el motor detenido y baja claramente en ralentí', 'Si no cambia: sensor, o manguera y sello del múltiple. Si la señal es buena en el sensor y el escáner no la ve: cable al pin 23.', 'map.señal'],
      ['Temperatura del aire.', V, 'Pin 3 (blanco con línea naranja)', DADO, 'Entre 0,5 y 4,5 V, según la temperatura', 'Cerca de 5 V: sensor o cable abierto. Cerca de 0 V: a masa. Va al pin 22.', 'map.temp']],
  }),
  circuito({
    id: 'g4la_temperatura', base: 'sensor_temperatura', nombre: 'Sensor de temperatura del motor', desc: 'Una resistencia que baja al calentarse. El computador manda 5 V por el pin 44 y lee cuánto queda.',
    comps: [BAT, F26, ECU, { id: 'ntc', tipo: 'sensor_temperatura', nombre: 'Sensor de temperatura del motor', conector: 'E111', pin: { señal: '1', masa: '3' } }, tierra('Masa GE102')],
    cx: [...NUCLEO, ['ntc.señal', 'ecu.44', 'mando', 'W'], ['ntc.masa', 'ecu.63', 'mando', 'B']],
    vivo: { ...nucleo({ 44: 'tira5', 63: 'gnd' }), cincoV: true, controles: [{ id: 'temp', pos: [[2500, 'Motor frío'], [1000, 'Tibio'], [280, 'Caliente']], ini: 1000 }] }, donde: { ntc: 'motor' },
    diag: [['Línea de señal.', V, 'Pin 1 (blanco) del lado del arnés', SUELTO, 'Cerca de 5 V', 'Sin voltaje: cable blanco cortado o a masa hasta el pin 44.', 'ntc.señal'],
      ['Masa del sensor.', CD, 'Pin 3 (negro) a negativo de batería', DADO, 'Casi 0 V', 'Cable cortado hasta el pin 63. El escáner marcará una temperatura muy baja.', 'ntc.masa'],
      ['Sensor.', R, 'Entre los pines 1 y 3 del sensor, frío y caliente', CORTADO, 'Baja al calentarse, sin saltos', 'Si no cambia, está abierto o en corto: cambia el sensor.', 'ntc.señal']],
    notas: ['El conector tiene otro pin que este esquema no conecta al computador: no lo confundas al contar. Los que se miden son el 1 y el 3.'],
  }),
  circuito({
    id: 'g4la_picado', base: 'sensor_5v', nombre: 'Sensor de detonación', desc: 'Un cristal atornillado al block que genera una señal muy pequeña con cada golpe. Sus dos cables van dentro de una malla unida a la masa GE101, para que no entre ruido.',
    comps: [BAT, F26, { id: 'ks', tipo: 'sensor_picado', nombre: 'Sensor de detonación', conector: 'E123', pin: { masa: '1', señal: '2' } }, ECU, tierra('Masa GE102')],
    cx: [...NUCLEO, ['ks.masa', 'ecu.70', 'mando', 'R'], ['ks.señal', 'ecu.91', 'mando', 'B']],
    vivo: { ...nucleo({ 70: 'gnd', 91: 'alta' }), senal: true, controles: [{ id: 'golpe', txt: 'Golpear el block', ini: 0 }] }, donde: { ks: 'motor' },
    diag: [['Que no esté en corto.', R, 'Entre los pines 1 y 2 del sensor', CORTADO, 'Resistencia muy alta: no suena', 'Si suena, cambia el sensor.', 'ks.señal'],
      ['Cables hasta el computador.', R, 'Pin 1 (rojo) al pin 70 y pin 2 (negro) al pin 91', CORTADO, 'Suenan los dos', 'Cable cortado o conector sulfatado.', 'ecu.91'],
      ['Malla de protección.', R, 'Malla del cable a la masa GE101', CORTADO, 'Suena', 'Malla cortada: entra ruido y aparece el código sin falla en el sensor.', 'ks.masa'],
      ['Señal.', V, 'Entre los dos pines, tester en milivolts de corriente alterna', 'Golpeando suave el block cerca del sensor', 'Aparece señal con cada golpe', 'Sin señal: revisa el apriete del sensor y después cámbialo.', 'ks.señal']],
  }),
  circuito({
    id: 'g4la_mariposa', base: 'sensor_5v', nombre: 'Cuerpo de aceleración', desc: 'Lleva un motor que abre la mariposa y dos sensores que dicen cuánto abrió. Las dos señales van al revés: cuando una sube, la otra baja. Si no calzan, el computador limita la potencia.',
    comps: [BAT, F26, ECU, { id: 'mar', tipo: 'mariposa', nombre: 'Cuerpo de aceleración', volt: '3,3V', conector: 'E122', pin: { masa: '1', '5V': '2', 'motor +': '3', 'señal 1': '4', 'señal 2': '5', 'motor -': '6' } }, tierra('Masa GE102')],
    cx: [...NUCLEO, ['ecu.20', 'mar.5V', 'mando', 'Y'], ['mar.señal 1', 'ecu.24', 'mando', 'O'], ['mar.señal 2', 'ecu.88', 'mando', 'Gr'], ['mar.masa', 'ecu.85', 'mando', 'W/B'], ['ecu.1', 'mar.motor +', 'potencia', 'Br'], ['ecu.2', 'mar.motor -', 'potencia', 'P']],
    vivo: { ...nucleo({ 20: '3V3', 24: 'alta', 88: 'alta', 85: 'gnd' }, { 1: ['+', 'orden'], 2: ['masa', 'orden'] }), cincoV: true, controles: [{ id: 'orden', txt: 'El computador mueve la mariposa' }, { id: 'giro', pos: [[0.1, 'Cerrada'], [0.5, 'A la mitad'], [0.9, 'Abierta']], ini: 0.1 }] }, donde: { mar: 'motor' },
    diag: [['Alimentación del sensor.', V, 'Pin 2 (amarillo) del E122', SUELTO, 'Entre 3,2 y 3,4 V', 'Cable amarillo cortado o a masa hasta el pin 20.', 'mar.5V'],
      ['Masa del sensor.', CD, 'Pin 1 (blanco con línea negra) a negativo de batería', DADO, 'Casi 0 V', 'Cable cortado hasta el pin 85.', 'mar.masa'],
      ['Las dos señales.', V, 'Pin 4 (naranjo) y pin 5 (gris)', 'Contacto dado, abriendo despacio la mariposa con el pedal', 'Cerrada: 0,3 a 0,9 V en el pin 4 y 4,2 a 5 V en el pin 5. Abierta: 1,5 a 3 V y 3,3 a 3,8 V. Sin saltos', 'Salto o corte en una: pista gastada, cambia el cuerpo. Señal buena en el sensor y mala en el escáner: cables a los pines 24 y 88.', 'mar.señal 1'],
      ['Motor de la mariposa.', R, 'Entre los pines 3 y 6', CORTADO, 'Unos pocos ohms, sin cortes', 'Abierto: cambia el cuerpo de aceleración. Bueno: revisa los cables café y rosado a los pines 1 y 2.', 'mar.motor +']],
    notas: ['La alimentación de este sensor es de 3,3 V, no de 5 V: no la tomes por una falla.', 'En el dibujo las señales son un ejemplo dentro del rango normal. Lo que importa es que se muevan al revés y sin saltos.'],
  }),
  circuito({
    id: 'g4la_pedal', base: 'sensor_5v', nombre: 'Pedal del acelerador', desc: 'Dos sensores separados, cada uno con su propia alimentación de 3,3 V y su masa. Las dos señales suben juntas al pisar. El computador las compara: si no calzan, limita la potencia.',
    comps: [BAT, F26, ECU, { id: 'ped', tipo: 'pedal', nombre: 'Pedal del acelerador', volt: '3,3V', conector: 'E144', pin: { 'señal 2': '1', '5V 2': '2', '5V 1': '3', 'señal 1': '4', 'masa 1': '5', 'masa 2': '6' } }, tierra('Masa GE102')],
    cx: [...NUCLEO, ['ecu.43', 'ped.5V 1', 'mando', 'R'], ['ped.señal 1', 'ecu.67', 'mando', 'Br'], ['ped.masa 1', 'ecu.41', 'mando', 'B'], ['ecu.19', 'ped.5V 2', 'mando', 'P/B'], ['ped.señal 2', 'ecu.69', 'mando', 'Y'], ['ped.masa 2', 'ecu.65', 'mando', 'L/O']],
    vivo: { ...nucleo({ 43: '3V3', 19: '3V3', 67: 'alta', 69: 'alta', 41: 'gnd', 65: 'gnd' }), cincoV: true, controles: [{ id: 'giro', pos: [[0.15, 'Suelto'], [0.4, 'A la mitad'], [0.64, 'A fondo']], ini: 0.15 }] }, donde: { ped: 'pedales' },
    diag: [['Las dos alimentaciones.', V, 'Pin 3 (rojo) y pin 2 (rosado con línea negra) del E144', SUELTO, 'Entre 3,2 y 3,4 V en los dos', 'Falta uno: cable al computador (rojo al pin 43, rosado con línea negra al pin 19).', 'ped.5V 1'],
      ['Las dos masas.', CD, 'Pin 5 (negro) y pin 6 (azul con línea naranja) a negativo de batería', DADO, 'Casi 0 V', 'Cable cortado hasta los pines 41 y 65.', 'ped.masa 1'],
      ['Las dos señales.', V, 'Pin 4 (café) y pin 1 (amarillo)', 'Contacto dado, pisando despacio', 'Suelto: 0,2 a 0,7 V. A fondo: 1,2 a 2,4 V. Suben juntas, sin saltos', 'Salto en una: cambia el pedal. Señales buenas en el pedal y malas en el escáner: cables a los pines 67 y 69.', 'ped.señal 1']],
    notas: ['La alimentación del pedal es de 3,3 V, no de 5 V: no la tomes por una falla.'],
  }),
  circuito({
    id: 'g4la_valvulas', base: 'inyectores', nombre: 'Válvulas VVT y de purga', desc: 'Las válvulas de aceite mueven los variadores de los dos ejes de levas, y la de purga lleva los vapores de bencina al motor. Las tres reciben 12 V por el fusible SENSOR1 y el computador las pone a masa.',
    comps: [BAT, F26, F16, REL, F27, { id: 'adm', tipo: 'solenoide', nombre: 'Válvula VVT de admisión', conector: 'E105-1', pin: { '-': '1', '+': '2' } }, { id: 'esc', tipo: 'solenoide', nombre: 'Válvula VVT de escape', conector: 'E105-2', pin: { '-': '1', '+': '2' } }, { id: 'pur', tipo: 'solenoide', nombre: 'Válvula de purga', conector: 'E121', pin: { '+': '1', '-': '2' } }, ECU, tierra('Masa GE102')],
    cx: [...NUCLEO, ...RELE, ['rel.87', 'f27.entrada', 'potencia'], ...[['adm', '92', 'P'], ['esc', '93', 'B'], ['pur', '29', 'P']].flatMap(([k, p, c]) => [['f27.salida', k + '.+', 'potencia', 'Br/O'], [k + '.-', 'ecu.' + p, 'mando', c]])],
    vivo: { ...nucleo({}, { ...D30, 92: ['masa', 'vvt'], 93: ['masa', 'vvt'], 29: ['masa', 'purga'] }), controles: [{ id: 'vvt', txt: 'El computador mueve los variadores' }, { id: 'purga', txt: 'Orden de purga' }] }, donde: { adm: 'motor', esc: 'motor', pur: 'motor' },
    diag: [['Positivo de la válvula.', V, 'Cable café con línea naranja (VVT: pin 2; purga: pin 1)', SUELTO, '12 V', 'Fusible SENSOR1 de 10 A o relé de control del motor.', 'adm.+'],
      ['Bobina de la válvula.', R, 'Entre los dos pines de la válvula', CORTADO, 'Unos ohms. Las dos VVT, iguales entre sí', 'Abierta o en corto: cambia la válvula.', 'adm.-'],
      ['Cable al computador.', R, 'VVT admisión: pin 1 (rosado) al 92. VVT escape: pin 1 (negro) al 93. Purga: pin 2 (rosado) al 29', CORTADO, 'Continuidad', 'Cable cortado o conector sulfatado.', 'ecu.92'],
      ['Que se mueva.', V, 'Activarla con el escáner', 'Motor en ralentí', 'Se siente el clic, y con la VVT cambia el ralentí', 'Con todo lo eléctrico bueno: válvula trabada, filtro tapado o aceite viejo.', 'adm.-']],
  }),
  circuito({
    id: 'g4la_bomba', base: 'bomba_combustible', nombre: 'Bomba de combustible', desc: 'El fusible de la bomba da la fuerza al relé. La bobina del relé recibe 12 V del relé de control del motor y el computador la pone a masa por el pin 52. Trabaja unos segundos al dar contacto y después solo con el motor girando.',
    comps: [BAT, F26, F16, REL, F32, fus('f17', 'BOMBA DE COMBUSTIBLE', 15, 'Fusible de la bomba'), { id: 'relb', tipo: 'rele', nombre: 'Relé de la bomba' }, { id: 'bom', tipo: 'motor', nombre: 'Bomba de combustible', conector: 'F09', pin: { '+': '4', '-': '5' } }, ECU, tierra('Masas GE102 y GF06')],
    cx: [...NUCLEO, ...RELE, ['rel.87', 'f32.entrada', 'potencia'], ['f32.salida', 'relb.86', 'mando', 'G'], ['bat.+', 'f17.entrada', 'potencia'], ['f17.salida', 'relb.30', 'potencia'], ['relb.85', 'ecu.52', 'mando', 'Y/O'], ['relb.87', 'bom.+', 'potencia', 'P'], ['bom.-', 'masa.masa', 'masa', 'B']],
    vivo: { ...nucleo({}, { ...D30, 52: ['masa', 'orden'] }), controles: [{ id: 'orden', txt: 'Primeros segundos, o motor girando' }] }, donde: { bom: 'estanque', masa: 'estanque' },
    diag: [['Voltaje en la bomba.', V, 'Pin 4 (rosado) del conector F09', 'Al dar contacto, los primeros segundos', '12 V', 'Sin voltaje: sigue con el fusible y el relé. Con voltaje y sin ruido: masa o bomba.', 'bom.+'],
      ['Masa de la bomba.', CD, 'Pin 5 (negro) a negativo de batería', 'Bomba trabajando', 'Menos de 0,1 V', 'Limpia y aprieta la masa GF06.', 'bom.-'],
      ['Fusible de la bomba.', V, 'Fusible BOMBA DE COMBUSTIBLE de 15 A, los dos lados', 'Cualquiera', '12 V en ambos lados', 'Quemado: antes de cambiarlo mide si la bomba está trabada o el cable rosado está a masa.', 'f17.salida'],
      ['Mando del relé.', V, 'Pin 52 del computador (amarillo con línea naranja)', 'Al dar contacto', 'Baja a casi 0 V por unos segundos', 'Se queda en 12 V: el computador no da la orden, revisa la señal de cigüeñal y el inmovilizador. Sin voltaje: bobina del relé o cable.', 'ecu.52'],
      ['Relé.', V, 'Borne 87', 'Bomba con orden', '12 V', 'Con mando y fusible buenos: el relé no pega. Va fijo en la placa de la caja del motor: se repara o se cambia la caja.', 'relb.87']],
    notas: ['Con inmovilizador o botón de partida el mando del relé cambia de lugar: pin 75, cable azul. Lo trae si en el tablero se prende un auto con una llave al dar contacto.'],
  }),
  circuito({
    id: 'g4la_presion_ac', base: 'sensor_5v', nombre: 'Sensor de presión del A/C', desc: 'Mide la presión del gas. Sin una lectura correcta el computador no conecta el compresor. Comparte los 5 V con el sensor MAP.',
    comps: [BAT, F26, ECU, { id: 'apt', tipo: 'sensor_5v', nombre: 'Sensor de presión del A/C', conector: 'E129', pin: { masa: '1', señal: '2', '5V': '3' } }, tierra('Masa GE102')],
    cx: [...NUCLEO, ['ecu.42', 'apt.5V', 'mando', 'P'], ['apt.señal', 'ecu.25', 'mando', 'G'], ['apt.masa', 'ecu.40', 'mando', 'W']],
    vivo: { ...nucleo({ 42: '5V', 25: 'alta', 40: 'gnd' }), cincoV: true, controles: [{ id: 'giro', pos: [[0.05, 'Sin gas'], [0.3, 'Normal'], [0.8, 'Presión alta']], ini: 0.3 }] }, donde: { apt: 'radiador' },
    diag: [['5 V del sensor.', V, 'Pin 3 (rosado) del E129', SUELTO, '5 V', 'Desenchufa también el MAP (E125): comparten el pin 42.', 'apt.5V'], ['Masa del sensor.', CD, 'Pin 1 (blanco) a negativo de batería', DADO, 'Casi 0 V', 'Cable cortado hasta el pin 40.', 'apt.masa'],
      ['Señal.', V, 'Pin 2 (verde)', 'Compara con los manómetros', 'Sube con la presión', 'Si no sigue a los manómetros: sensor. Buena en el sensor y mala en el escáner: cable al pin 25.', 'apt.señal']],
  }),
  circuito({
    id: 'g4la_5v', base: 'sensor_5v', nombre: 'Líneas de 5 V y 3,3 V de los sensores', desc: 'El computador alimenta sus sensores por cuatro pines: 5 V por el 42, y 3,3 V por el 20, el 43 y el 19. Un solo sensor o cable a masa tumba su línea y aparecen códigos de varios sensores a la vez.',
    comps: [BAT, F26, ECU, { id: 'map', tipo: 'sensor_5v', nombre: 'Sensor MAP', conector: 'E125', pin: { '5V': '2', masa: '4' } }, { id: 'apt', tipo: 'sensor_5v', nombre: 'Presión del A/C', conector: 'E129', pin: { '5V': '3', masa: '1' } }, { id: 'mar', tipo: 'sensor_5v', nombre: 'Sensor de mariposa', volt: '3,3V', conector: 'E122', pin: { '5V': '2', masa: '1' } }, { id: 'pd1', tipo: 'sensor_5v', nombre: 'Pedal, pista 1', volt: '3,3V', conector: 'E144', pin: { '5V': '3', masa: '5' } }, { id: 'pd2', tipo: 'sensor_5v', nombre: 'Pedal, pista 2', volt: '3,3V', conector: 'E144', pin: { '5V': '2', masa: '6' } }, tierra('Masa GE102')],
    cx: [...NUCLEO, ...[['map', '42', 'P', '83', 'O'], ['apt', '42', 'P', '40', 'W'], ['mar', '20', 'Y', '85', 'W/B'], ['pd1', '43', 'R', '41', 'B'], ['pd2', '19', 'P/B', '65', 'L/O']].flatMap(([k, a, ca, m, cm]) => [['ecu.' + a, k + '.5V', 'mando', ca], [k + '.masa', 'ecu.' + m, 'mando', cm]])],
    vivo: { ...nucleo({ 42: '5V', 20: '3V3', 43: '3V3', 19: '3V3', 83: 'gnd', 40: 'gnd', 85: 'gnd', 41: 'gnd', 65: 'gnd' }), cincoV: true, controles: [] }, donde: { map: 'motor', apt: 'radiador', mar: 'motor', pd1: 'pedales', pd2: 'pedales' },
    diag: [['Cuál línea cayó.', V, 'Pines 42, 20, 43 y 19 del computador', DADO, '5 V en el 42, y entre 3,2 y 3,4 V en los otros tres', 'La que marca menos es la del corto: 42 (MAP y A/C), 20 (mariposa), 43 y 19 (pedal).', 'ecu.42'],
      ['Desenchufar de a uno.', V, 'La línea que cayó', 'Contacto dado, desenchufando sus sensores uno por uno', 'El voltaje vuelve al soltar el culpable', 'Si no vuelve con todo desenchufado: cable a masa.', 'map.5V'],
      ['Cable a masa.', R, 'De la línea a negativo de batería', 'Batería desconectada, computador y sensores desenchufados', 'No suena', 'Si suena, busca el roce en el arnés. Si no suena y con el computador puesto no hay voltaje: revisa su alimentación y después el computador.', 'ecu.42']],
  }),
  circuito({
    id: 'g4la_embrague', base: 'retroceso', nombre: 'Interruptor de embrague', desc: 'Solo en caja mecánica. Al pisar el pedal cambia el estado del cable del pin 33 y el computador sabe que estás cambiando de marcha.',
    comps: [BAT, F26, ECU, { id: 'emb', tipo: 'interruptor', nombre: 'Interruptor de embrague', conector: 'E136', pin: { entrada: '1', salida: '2' } }, tierra('Masas GE102 y GE104')],
    cx: [...NUCLEO, ['ecu.33', 'emb.entrada', 'mando', 'Br/O'], ['emb.salida', 'masa.masa', 'masa', 'B/O']],
    vivo: { ...nucleo({ 33: 'tira12' }), controles: [{ id: 'emb', txt: 'Interruptor cerrado', comp: 'emb' }] }, donde: { emb: 'pedales' },
    diag: [['Señal en el interruptor.', V, 'Pin 1 (café con línea naranja) del E136', 'Contacto dado, pisando y soltando', 'Cambia entre voltaje y casi 0 V', 'No cambia: interruptor desajustado o malo. Sin voltaje nunca: cable al pin 33.', 'emb.entrada'], ['Masa del interruptor.', CD, 'Pin 2 (negro con línea naranja) a negativo de batería', DADO, 'Casi 0 V', 'Masa GE104.', 'emb.salida'], ['Cable al computador.', R, 'Del pin 1 del E136 al pin 33 del E100-K', 'Batería desconectada, los dos conectores desenchufados', 'Suena', 'Cable cortado: el computador no se entera del pedal.', 'ecu.33']],
  }),
  circuito({
    id: 'g4la_velocidad', base: 'sensor_5v', nombre: 'Velocidad del vehículo', desc: 'En los autos sin ABS el computador lee directo el sensor de la rueda delantera derecha. Con ABS no usa este sensor: la velocidad llega desde el módulo ABS (E117, pin 25) por el pin 39, cable café.',
    comps: [BAT, F26, { id: 'rue', tipo: 'sensor_inductivo', nombre: 'Sensor rueda delantera derecha', conector: 'E134', pin: { señal: '1', masa: '2' } }, ECU, tierra('Masa GE102')],
    cx: [...NUCLEO, ['rue.señal', 'ecu.82', 'mando', 'W'], ['rue.masa', 'ecu.60', 'mando', 'Br']],
    vivo: { ...nucleo({ 82: 'alta', 60: 'gnd' }), senal: true, controles: [{ id: 'gira', txt: 'Rueda girando' }] }, donde: { rue: 'dd' },
    diag: [['¿Tiene ABS?', V, 'Testigo de ABS en el tablero al dar contacto', DADO, 'Si enciende, tiene ABS', 'Con ABS: lee primero los códigos del módulo ABS y revisa el cable café del pin 39. Sin ABS: sigue con este sensor.', null], ['Bobina del sensor.', R, 'Entre los pines 1 y 2', CORTADO, 'Una resistencia estable', 'Abierto: cambia el sensor.', 'rue.señal'],
      ['Cables hasta el computador.', R, 'Pin 1 (blanco) al pin 82 y pin 2 (café) al pin 60', CORTADO, 'Suenan los dos', 'Cable cortado, muchas veces donde se dobla junto a la rueda.', 'ecu.82'], ['Señal.', V, 'Entre los dos pines, tester en voltaje alterno', 'Girando la rueda a mano', 'Aparece voltaje', 'Sin señal: revisa la distancia y la corona dentada.', 'rue.señal']].map(x => x[6] === null ? x.slice(0, 6) : x),
  }),
  ...carroceria({ circuito, piezas }), ...luces({ circuito, piezas }), ...mas({ circuito, piezas }), ...puertas({ circuito, piezas }), ...opcional({ circuito, piezas }),
];

// ---------- cables conocidos de los demás circuitos ----------
// Son los que llegan al computador; el resto de esos circuitos no está en el esquema que se tiene.
export const CABLES = {};

// ---------- del código del escáner a la pieza ----------
// código: [circuito, pieza, punto, qué falla se dibuja, qué significa aquí]
// falla: 'a' cable abierto · 'x' cable a masa · 'q' pieza dañada · 'h' calefactor quemado · 'b' bobina de relé · '' solo se marca la pieza
export const CODIGOS = {};
const pon = (cods, circ, comp, ref, falla, txt) => cods.split(' ').forEach(c => { CODIGOS[c] = { circ, comp, ref: comp + '.' + ref, falla, txt }; });
const ab = 'El cable está cortado, el conector suelto o la pieza abierta.', co = 'El cable está a masa o la pieza en corto.', po = 'El voltaje se queda arriba: suele faltar la masa, o el cable toca positivo.';
pon('P0105 P0106', 'g4la_map', 'map', 'señal', '', 'La presión que informa el sensor no calza con cómo trabaja el motor. Busca primero entradas de aire y mangueras sueltas.');
pon('P0107', 'g4la_map', 'map', 'señal', 'a', 'La señal de presión llega en 0 V. ' + ab); pon('P0108', 'g4la_map', 'map', 'masa', 'a', 'La señal de presión se queda en 5 V. ' + po);
pon('P0110 P0111 P0113 P0114', 'g4la_map', 'map', 'temp', 'a', 'El computador lee aire muy frío. ' + ab); pon('P0112', 'g4la_map', 'map', 'temp', 'x', 'El computador lee aire muy caliente. ' + co);
pon('P0115 P0118 P0119', 'g4la_temperatura', 'ntc', 'señal', 'a', 'El computador lee un motor helado. ' + ab); pon('P0117', 'g4la_temperatura', 'ntc', 'señal', 'x', 'El computador lee un motor hirviendo. ' + co); pon('P0116 P0125 P0126 P0128', 'g4la_temperatura', 'ntc', 'señal', '', 'La temperatura sube muy lento o no calza. Lo más común es el termostato pegado abierto; después, este sensor.');
pon('P0120 P0121 P0122', 'g4la_mariposa', 'mar', 'señal 1', 'a', 'La señal 1 de la mariposa no llega. ' + ab); pon('P0123', 'g4la_mariposa', 'mar', 'masa', 'a', 'La señal 1 de la mariposa se queda arriba. ' + po); pon('P0220 P0221 P0222', 'g4la_mariposa', 'mar', 'señal 2', 'a', 'La señal 2 de la mariposa no llega. ' + ab); pon('P0223', 'g4la_mariposa', 'mar', 'masa', 'a', 'La señal 2 de la mariposa se queda arriba. ' + po); pon('P2135', 'g4la_mariposa', 'mar', 'señal 2', 'a', 'Las dos señales de la mariposa no calzan entre sí.');
pon('P0638 P2100 P2101 P2102 P2103', 'g4la_mariposa', 'mar', 'motor +', 'a', 'El motor de la mariposa no responde. ' + ab); pon('P0505 P0506 P0507 P2106 P2110 P2111 P2112 P2118 P2119', 'g4la_mariposa', 'mar', 'motor +', '', 'La mariposa no queda donde el computador pide. Límpiala y haz la adaptación antes de cambiarla.');
pon('P2120 P2121 P2122', 'g4la_pedal', 'ped', 'señal 1', 'a', 'La señal 1 del pedal no llega. ' + ab); pon('P2123', 'g4la_pedal', 'ped', 'masa 1', 'a', 'La señal 1 del pedal se queda arriba. ' + po); pon('P2125 P2126 P2127', 'g4la_pedal', 'ped', 'señal 2', 'a', 'La señal 2 del pedal no llega. ' + ab); pon('P2128', 'g4la_pedal', 'ped', 'masa 2', 'a', 'La señal 2 del pedal se queda arriba. ' + po); pon('P2138', 'g4la_pedal', 'ped', 'señal 2', 'a', 'Las dos señales del pedal no calzan entre sí.');
pon('P0030 P0031 P0135', 'g4la_sondas', 'sup', 'calef -', 'a', 'El calefactor del sensor superior no trabaja. ' + ab); pon('P0032', 'g4la_sondas', 'sup', 'calef -', '', 'El calefactor del sensor superior tiene un corto a positivo o está en corto.'); pon('P0036 P0037 P0141', 'g4la_sondas', 'inf', 'calef -', 'a', 'El calefactor del sensor inferior no trabaja. ' + ab); pon('P0038', 'g4la_sondas', 'inf', 'calef -', '', 'El calefactor del sensor inferior tiene un corto a positivo o está en corto.');
pon('P0130 P0134', 'g4la_sondas', 'sup', 'señal', 'a', 'El sensor superior no entrega señal. ' + ab); pon('P0131', 'g4la_sondas', 'sup', 'señal', 'x', 'La señal del sensor superior se queda abajo. ' + co + ' También ocurre con entradas de aire.'); pon('P0132 P0133 P2195 P2196', 'g4la_sondas', 'sup', 'señal', '', 'La señal del sensor superior es lenta o se queda fija.'); pon('P0136 P0140', 'g4la_sondas', 'inf', 'señal', 'a', 'El sensor inferior no entrega señal. ' + ab); pon('P0137', 'g4la_sondas', 'inf', 'señal', 'x', 'La señal del sensor inferior se queda abajo. ' + co); pon('P0138 P0139', 'g4la_sondas', 'inf', 'señal', '', 'La señal del sensor inferior es lenta o se queda fija.');
pon('P0171 P0172 P2187 P2188', 'g4la_sondas', 'sup', 'señal', '', 'La mezcla está corrida según este sensor. Casi nunca es el sensor: busca entradas de aire, presión de bencina e inyectores.'); pon('P0420', 'g4la_sondas', 'inf', 'señal', '', 'El sensor inferior ve pasar el mismo gas que el superior: catalizador gastado. Descarta fugas de escape antes de cambiarlo.');
pon('P0201 P0261', 'g4la_inyectores', 'iny1', '-', 'a', 'El inyector 1 no responde. ' + ab); pon('P0202 P0264', 'g4la_inyectores', 'iny2', '-', 'a', 'El inyector 2 no responde. ' + ab); pon('P0203 P0267', 'g4la_inyectores', 'iny3', '-', 'a', 'El inyector 3 no responde. ' + ab); pon('P0204 P0270', 'g4la_inyectores', 'iny4', '-', 'a', 'El inyector 4 no responde. ' + ab);
[['P0262', 1], ['P0265', 2], ['P0268', 3], ['P0271', 4]].forEach(([c, n]) => pon(c, 'g4la_inyectores', 'iny' + n, '-', '', `El mando del inyector ${n} está a positivo o el inyector en corto.`));
pon('P0351 P2300 P2301', 'g4la_encendido', 'bob', '1-4', 'a', 'Falla el mando de los cilindros 1 y 4. ' + ab); pon('P0352 P2303 P2304', 'g4la_encendido', 'bob', '2-3', 'a', 'Falla el mando de los cilindros 2 y 3. ' + ab); pon('P0350', 'g4la_encendido', 'bob', '+', 'a', 'La bobina no recibe positivo o no responde.');
pon('P0301 P0304', 'g4la_encendido', 'bob', '1-4', '', 'Los cilindros 1 y 4 comparten esta mitad de la bobina. Si fallan los dos, es la bobina o su cable. Si falla uno solo, revisa su bujía, su cable, su inyector y la compresión.'); pon('P0302 P0303', 'g4la_encendido', 'bob', '2-3', '', 'Los cilindros 2 y 3 comparten esta mitad de la bobina. Si fallan los dos, es la bobina o su cable. Si falla uno solo, revisa su bujía, su cable, su inyector y la compresión.'); pon('P0300', 'g4la_encendido', 'bob', '+', '', 'Fallan varios cilindros. Empieza por lo que comparten: positivo de la bobina, bujías, presión de bencina y entradas de aire.');
pon('P0325 P0327', 'g4la_picado', 'ks', 'señal', 'a', 'El sensor de detonación no entrega señal. ' + ab); pon('P0326 P0328', 'g4la_picado', 'ks', 'señal', '', 'La señal del sensor de detonación es demasiado alta o extraña. Revisa el apriete y la malla del cable.');
pon('P0335 P0337 P0338 P0339', 'g4la_ciguenal', 'ckp', 'señal', 'a', 'No llega la señal del cigüeñal: el motor no parte o se apaga. ' + ab); pon('P0336 P0315', 'g4la_ciguenal', 'ckp', 'señal', '', 'La señal del cigüeñal llega con errores. Revisa la distancia del sensor, la suciedad y los dientes de la rueda.');
pon('P0340', 'g4la_levas', 'adm', 'señal', 'a', 'No llega la señal de levas de admisión. ' + ab); pon('P0342', 'g4la_levas', 'adm', 'señal', 'x', 'La señal de levas de admisión se queda abajo. ' + co); pon('P0343', 'g4la_levas', 'adm', 'masa', 'a', 'La señal de levas de admisión se queda arriba. ' + po); pon('P0341 P0016', 'g4la_levas', 'adm', 'señal', '', 'El eje de admisión y el cigüeñal no calzan. Revisa cadena, calado y variador antes de cambiar el sensor.'); pon('P0365', 'g4la_levas', 'esc', 'señal', 'a', 'No llega la señal de levas de escape. ' + ab); pon('P0367', 'g4la_levas', 'esc', 'señal', 'x', 'La señal de levas de escape se queda abajo. ' + co); pon('P0368', 'g4la_levas', 'esc', 'masa', 'a', 'La señal de levas de escape se queda arriba. ' + po); pon('P0366 P0017', 'g4la_levas', 'esc', 'señal', '', 'El eje de escape y el cigüeñal no calzan. Revisa cadena, calado y variador antes de cambiar el sensor.');
pon('P0010 P0075 P0076 P2088', 'g4la_valvulas', 'adm', '-', 'a', 'La válvula VVT de admisión no responde. ' + ab); pon('P0077 P2089', 'g4la_valvulas', 'adm', '-', '', 'El mando de la válvula VVT de admisión está a positivo o la válvula en corto.'); pon('P0011 P0012', 'g4la_valvulas', 'adm', '-', '', 'El eje de admisión no llega a la posición pedida. Primero nivel y estado del aceite; después, la válvula trabada o su filtro.'); pon('P0013 P0078 P0079 P2090', 'g4la_valvulas', 'esc', '-', 'a', 'La válvula VVT de escape no responde. ' + ab); pon('P0080 P2091', 'g4la_valvulas', 'esc', '-', '', 'El mando de la válvula VVT de escape está a positivo o la válvula en corto.'); pon('P0014 P0015', 'g4la_valvulas', 'esc', '-', '', 'El eje de escape no llega a la posición pedida. Primero nivel y estado del aceite; después, la válvula trabada o su filtro.');
pon('P0443 P0444 P0458', 'g4la_valvulas', 'pur', '-', 'a', 'La válvula de purga no responde. ' + ab); pon('P0445 P0459 P0441 P0496', 'g4la_valvulas', 'pur', '-', '', 'La válvula de purga queda abierta, en corto o con flujo que no corresponde. Sóplala: cerrada no debe pasar aire.');
pon('P0230 P0231 P0627 P0628', 'g4la_bomba', 'relb', '85', 'a', 'El computador no puede manejar el relé de la bomba. ' + ab); pon('P0232 P0629', 'g4la_bomba', 'relb', '85', '', 'El relé de la bomba queda pegado o su mando está a positivo.');
pon('P0685 P0686 P0688 P0689', 'g4la_alimentacion', 'rel', '85', 'a', 'El relé de control del motor no cierra. ' + ab); pon('P0687 P0690', 'g4la_alimentacion', 'rel', '87', '', 'El relé de control del motor queda pegado o el voltaje llega cuando no debe.'); pon('P0560 P0561', 'g4la_alimentacion', 'ecu', '18', '', 'El computador recibe un voltaje inestable. Revisa batería, bornes, masas y carga antes que el computador.'); pon('P0601 P0602 P0603 P0604 P0605 P0606 P0607', 'g4la_alimentacion', 'ecu', '18', '', 'El computador informa una falla propia. Antes de condenarlo, comprueba estas alimentaciones y masas.');
pon('P0641 P0642 P0643 P0651 P0652 P0653 P0697 P0698 P0699', 'g4la_5v', 'ecu', '42', '', 'Cayó o subió la alimentación de los sensores. El código no dice cuál: mide los pines 42, 20, 43 y 19 y desenchufa de a uno los sensores de la que esté mal.');
pon('P0530 P0532', 'g4la_presion_ac', 'apt', 'señal', 'a', 'La señal de presión del A/C llega en 0 V. ' + ab + ' También ocurre si no tiene gas.'); pon('P0533', 'g4la_presion_ac', 'apt', 'masa', 'a', 'La señal de presión del A/C se queda arriba. ' + po); pon('P0531', 'g4la_presion_ac', 'apt', 'señal', '', 'La presión que informa el sensor no calza. Compárala con los manómetros.');
pon('P0704 P0830 P0831 P0832 P0833', 'g4la_embrague', 'emb', 'entrada', 'a', 'El computador no ve el pedal de embrague. ' + ab); pon('P0500 P0501 P0502 P0503', 'g4la_velocidad', 'rue', 'señal', 'a', 'El computador no recibe la velocidad. Si el auto tiene ABS, empieza por el módulo ABS.');
pon('P0480 P0691 P0692', 'g4la_ventilador', 'relb', '85', 'a', 'El computador no puede manejar el relé de baja del ventilador. Su cable es gris y sale del pin 31.'); pon('P0481 P0693 P0694', 'g4la_ventilador', 'rela', '85', 'a', 'El computador no puede manejar el relé de alta del ventilador. Su cable es blanco y sale del pin 53.'); pon('P0645 P0646 P0647', 'g4la_aire', 'relc', '85', 'a', 'El computador no puede manejar el relé del compresor. Su cable es azul y sale del pin 75 (con inmovilizador o botón de partida: pin 52, amarillo con línea naranja).');
pon('P0504 P0571 P0572 P0573', 'g4la_frenos', 'int', 'salida', 'a', 'El computador compara dos señales del pedal: pin 34 (rojo con línea negra, luces de freno) y pin 38 (blanco con línea negra). Una no cambia al pisar.'); pon('P0562', 'g4la_carga', 'alt', 'B+', '', 'Voltaje bajo: el alternador no carga lo suficiente o hay caída en el cable o los bornes.'); pon('P0563', 'g4la_carga', 'alt', 'B+', '', 'Voltaje alto: el regulador del alternador deja pasar de más.');
pon('P0615 P0616 P0617', 'g4la_partida', 'rel', '85', 'a', 'El computador no puede manejar el relé de partida. Su cable es negro con línea naranja y sale del pin 76.');
pon('U0001 U0073', 'g4la_red_can', 'ecu', '57', 'x', 'La red entera está caída: casi siempre uno de sus dos cables toca masa o al otro. En el computador llega al pin 57 (rojo, alta) y al pin 79 (azul, baja).');
pon('U0100 U0101', 'g4la_red_can', 'ecu', '57', 'a', 'Un módulo no responde. En el computador la red llega al pin 57 (rojo, alta) y al pin 79 (azul, baja). Un cable cortado aquí no cambia el voltaje: búscalo con continuidad, batería desconectada.');
[['U0121', 'abs', '23', 'El módulo del ABS no responde. Mide su fusible ABS de 7,5 A, su masa GE106 y sus cables de red: E117, pines 23 (rojo, alta) y 21 (azul, baja).'], ['U0131', 'dir', 'M29-7', 'La dirección eléctrica no responde. Mide su fusible MDPS de 7,5 A, su masa y sus cables de red: M29, pines 7 (rojo, alta) y 8 (azul, baja).'], ['U0151', 'air', 'M03-18', 'El módulo del airbag no responde. Mide primero su fusible AIRBAG de 10 A. Desconecta la batería y espera unos minutos antes de tocar sus enchufes.'], ['U0155', 'tab', 'A32', 'El tablero no responde. Mide sus dos fusibles, su masa GM02 y sus cables de red: M01-A, pines 32 (rojo con línea naranja, alta) y 33 (azul con línea naranja, baja).']].forEach(([c, m, p, t]) => pon(c, 'g4la_red_modulos', m, p, 'a', t));

pon('P0513 P0633', 'g4la_inmovilizador', 'imm', '4', '', 'El computador no reconoce la llave. Prueba con la otra llave y mide la alimentación del módulo del inmovilizador.');

// Caja automática: todos los autos con esa caja, los dos motores.
pon('P0705 P0706 P0707 P0708', 'g4la_selector', 'sel', 'C', '', 'El computador ve dos posiciones a la vez o ninguna. Mide las cuatro salidas del selector moviendo la palanca.');
pon('P0710 P0713', 'g4la_caja', 'ntc', 'señal', 'a', 'El computador lee el aceite muy frío. ' + ab); pon('P0712', 'g4la_caja', 'ntc', 'señal', 'x', 'El computador lee el aceite muy caliente. ' + co); pon('P0711', 'g4la_caja', 'ntc', 'señal', '', 'La temperatura del aceite no cambia como debe. Revisa primero el nivel.');
pon('P0715 P0717', 'g4la_selector', 'ent', 'señal', 'a', 'No llega la velocidad de entrada de la caja. ' + ab); pon('P0716', 'g4la_selector', 'ent', 'señal', '', 'La velocidad de entrada llega con errores. Revisa el conector y que no haya limadura en la punta del sensor.');
pon('P0720 P0722', 'g4la_selector', 'sal', 'señal', 'a', 'No llega la velocidad de salida de la caja. ' + ab); pon('P0721', 'g4la_selector', 'sal', 'señal', '', 'La velocidad de salida llega con errores. Revisa el conector y que no haya limadura en la punta del sensor.');
pon('P0740 P0743', 'g4la_caja', 'sd', '+', 'a', 'El solenoide D, del embrague del convertidor, no responde. ' + ab); pon('P0741 P0742', 'g4la_caja', 'sd', '+', '', 'El embrague del convertidor no engancha o no suelta. Revisa primero el aceite y después el solenoide D.');
pon('P0745 P0748', 'g4la_caja', 'lin', '+', 'a', 'El solenoide de presión de línea no responde. ' + ab);
pon('P0750 P0753 P0755 P0758 P0760 P0763 P0765 P0768', 'g4la_caja', 'tcm', '54', '', 'Falla un solenoide de cambio. La letra del código puede no ser la del esquema: mide las bobinas de los cuatro, A, B, C y D, y busca la que sea distinta.');
pon('P0700 P0701 P0702', 'g4la_caja', 'tcm', '54', '', 'La caja guardó un código propio. Léelo con un escáner que entre a la caja automática y parte por ese.');
pon('P0731 P0732 P0733 P0734 P0736', 'g4la_caja', 'tcm', '54', '', 'La caja patina en una marcha. Revisa nivel y estado del aceite, después los solenoides y al final los embragues.');
// prueba con que se parte, por su lugar en el diagnóstico del circuito: 0, aceite y códigos; 3, bobinas
for (const [paso, cods] of [[3, 'P0750 P0753 P0755 P0758 P0760 P0763 P0765 P0768'], [0, 'P0700 P0701 P0702 P0731 P0732 P0733 P0734 P0736']]) cods.split(' ').forEach(c => { CODIGOS[c].paso = paso; });
// ABS: tres códigos por rueda (Hyundai): cable o sensor cortado, señal que salta, sin señal
[['di', 'delantera izquierda', 1200], ['dd', 'delantera derecha', 1203], ['ti', 'trasera izquierda', 1206], ['td', 'trasera derecha', 1209]].forEach(([k, r, n]) => [['+', 'a', 'cable cortado o en corto', 'El módulo ABS no recibe corriente de ese sensor. ' + ab], ['señal', '', 'señal que salta', 'La señal se corta o salta. Revisa el conector y el cable donde se dobla, y después la pista del rodamiento.'], ['señal', '', 'sin señal', 'La señal no llega al rodar. Revisa que el sensor esté bien asentado y limpio, y que la pista del rodamiento no esté al revés.']].forEach(([p, f, t, txt], i) => {
  const c = 'C' + (n + i); pon(c, 'g4la_abs', k, p, f, txt); CODIGOS[c].titulo = `Sensor de la rueda ${r}: ${t}`;
}));

// segunda tanda: el resto de los códigos generales que este auto puede dar
const ir = ' La falla va y viene: mueve el conector y el cable con el motor andando y mira cuándo salta el dato.';
[
  ['P0460 P0461 P0464', 'bencina', 'flo', 'a', '', 'El nivel de bencina no calza o salta. Compara el marcador con lo que tiene el estanque y mide el flotador.'],
  ['P0462', 'bencina', 'flo', 'a', 'x', 'La señal del nivel de bencina se queda abajo. ' + co], ['P0463', 'bencina', 'flo', 'a', 'a', 'La señal del nivel de bencina se queda arriba. ' + ab],
  ['P0313', 'bencina', 'flo', 'a', '', 'El motor falló con poca bencina. Llena el estanque, borra el código y prueba de nuevo. Si el estanque estaba lleno, mide el flotador.'],
  ['P0621', 'carga', 'alt', 'D+', 'a', 'Falla el cable del testigo de batería. ' + ab], ['P0620 P0622 P0625 P0626 P2502', 'carga', 'alt', 'D+', '', 'El computador y el alternador no se entienden. Mide primero el voltaje de carga y después los cables delgados del enchufe del alternador.'],
  ['P2503', 'carga', 'alt', 'B+', '', 'El voltaje de carga es bajo. Revisa la correa, el fusible del alternador y los bornes antes que el alternador.'], ['P2504', 'carga', 'alt', 'B+', '', 'El voltaje de carga es alto. Mide en la batería con el motor andando: sobre 15 V, falla el regulador del alternador.'],
  ['P0068', 'map', 'map', 'señal', '', 'La presión del múltiple no calza con la mariposa. Busca entradas de aire después de la mariposa y límpiala antes de cambiar un sensor.'], ['P0109', 'map', 'map', 'señal', '', 'La señal de presión se corta por momentos.' + ir], ['P0129', 'map', 'map', 'señal', '', 'La presión que lee el sensor es muy baja. Con contacto y motor detenido debe calzar con la presión del aire del lugar.'],
  ['P0124', 'mariposa', 'mar', 'señal 1', '', 'La señal 1 de la mariposa se corta por momentos.' + ir], ['P0224', 'mariposa', 'mar', 'señal 2', '', 'La señal 2 de la mariposa se corta por momentos.' + ir],
  ['P2104 P2105', 'mariposa', 'mar', 'motor +', '', 'El computador limitó el motor para protegerlo. Este código acompaña a otro de la mariposa o del pedal: parte por ese.'], ['P2107 P2108', 'mariposa', 'mar', 'motor +', '', 'Falla el mando de la mariposa dentro del computador. Antes de condenarlo, mide el motor de la mariposa y sus dos cables.'], ['P2109 P2113 P2176', 'mariposa', 'mar', 'señal 1', '', 'El computador no encuentra la posición cerrada de la mariposa. Límpiala y haz la adaptación con el escáner.'],
  ['P2124', 'pedal', 'ped', 'señal 1', '', 'La señal 1 del pedal se corta por momentos.' + ir], ['P2129', 'pedal', 'ped', 'señal 2', '', 'La señal 2 del pedal se corta por momentos.' + ir],
  ['P0170 P2177 P2178 P2191 P2192', 'sondas', 'sup', 'señal', '', 'La mezcla está corrida según este sensor. Casi nunca es el sensor: busca entradas de aire, presión de bencina e inyectores.'],
  ['P2231', 'sondas', 'sup', 'señal', '', 'La señal del sensor superior se mezcla con la corriente de su calefactor. Busca cables pelados o agua en su conector.'], ['P2232', 'sondas', 'inf', 'señal', '', 'La señal del sensor inferior se mezcla con la corriente de su calefactor. Busca cables pelados o agua en su conector.'],
  ['P0053', 'sondas', 'sup', 'calef -', '', 'El calefactor del sensor superior tiene una resistencia fuera de lo normal. Mídelo con el conector suelto y el motor frío.'], ['P0054', 'sondas', 'inf', 'calef -', '', 'El calefactor del sensor inferior tiene una resistencia fuera de lo normal. Mídelo con el conector suelto y el motor frío.'],
  ['P2096 P2097', 'sondas', 'inf', 'señal', '', 'La mezcla está corrida después del catalizador. Busca primero fugas de escape cerca de los sensores.'], ['P2270 P2271', 'sondas', 'inf', 'señal', '', 'La señal del sensor inferior se queda pegada. Descarta fugas de escape, mide su señal y después cambia el sensor.'],
  ['P0440 P0497', 'valvulas', 'pur', '-', '', 'Los vapores del estanque no pasan como deben. Revisa la tapa del estanque, las mangueras y que la válvula de purga abra.'],
  ['P0200', 'inyectores', 'iny1', '-', '', 'Falla un inyector y el código no dice cuál. Mídelos todos y busca el que sea distinto.'],
  ['P0324', 'picado', 'ks', 'señal', '', 'El computador no confía en el sensor de detonación. Revisa su apriete, su conector y su cable.'], ['P0329', 'picado', 'ks', 'señal', '', 'La señal del sensor de detonación se corta por momentos.' + ir],
  ['P0344', 'levas', 'adm', 'señal', '', 'La señal de levas de admisión se corta por momentos.' + ir], ['P0369', 'levas', 'esc', 'señal', '', 'La señal de levas de escape se corta por momentos.' + ir],
  ['P0217', 'ventilador', 'ven', '+', '', 'El motor se recalentó. Deja enfriar, revisa el nivel de refrigerante y comprueba que el ventilador parta en baja y en alta.'], ['P0483 P0484 P0485', 'ventilador', 'ven', '+', '', 'El ventilador no trabaja como se le pide. Mide su fusible, sus relés y su masa, y mira que las aspas giren libres.'],
  ['P2181', 'temperatura', 'ntc', 'señal', '', 'El motor no toma temperatura como debe. Lo más común es el termostato pegado abierto; después, este sensor.'],
  ['P060A P060B P060C P060D P060E P061A P061B P061C P062F', 'alimentacion', 'ecu', '18', '', 'El computador informa una falla propia. Antes de condenarlo, comprueba estas alimentaciones y masas.'], ['P0610 P0630', 'alimentacion', 'ecu', '18', '', 'El computador no tiene bien grabados los datos del auto. Es común con un computador usado: se corrige con el escáner, no con cables.'],
  ['P0703 P0719 P0724', 'frenos', 'int2', 'salida', '', 'El segundo contacto del interruptor de freno no calza con el primero. Mira los dos en el escáner al pisar y soltar el pedal.'],
  ['P0709', 'selector', 'sel', 'C', '', 'La posición de la palanca se pierde por momentos.' + ir], ['P0850 P0851 P0852', 'selector', 'sel', 'C', '', 'El computador no ve bien P y N. Mira en el escáner la posición de la palanca y revisa el ajuste de su cable.'],
  ['P0714', 'caja', 'ntc', 'señal', '', 'La temperatura del aceite se pierde por momentos.' + ir], ['P0218', 'caja', 'ntc', 'señal', '', 'El aceite de la caja se recalentó. Revisa nivel y estado del aceite antes que el sensor.'],
  ['P0718', 'selector', 'ent', 'señal', '', 'La velocidad de entrada de la caja se corta por momentos.' + ir], ['P0723', 'selector', 'sal', 'señal', '', 'La velocidad de salida de la caja se corta por momentos.' + ir],
  ['P0744', 'caja', 'sd', '+', '', 'El solenoide D, del embrague del convertidor, se corta por momentos.' + ir], ['P0746 P0747 P0749', 'caja', 'lin', '+', '', 'La presión de la caja no sigue la orden. Revisa primero el aceite, después el solenoide de presión de línea y su cable.'],
  ['P0751 P0752 P0754 P0756 P0757 P0759 P0761 P0762 P0764 P0766 P0767 P0769 P0973 P0974 P0976 P0977 P0979 P0980 P0982 P0983', 'caja', 'tcm', '54', '', 'Falla un solenoide de cambio. La letra del código puede no ser la del esquema: mide las bobinas de los cuatro, A, B, C y D, y busca la que sea distinta.', 3],
  ['P0730', 'caja', 'tcm', '54', '', 'La caja patina en una marcha. Revisa nivel y estado del aceite, después los solenoides y al final los embragues.', 0],
  ['P0880 P0881 P0882 P0883 P0885 P0888 P0889 P0890 P0891', 'caja', 'tcm', '54', '', 'La caja no recibe bien su corriente. Mide sus positivos, el relé de control del motor y la masa.', 1],
  ['P0534', 'presion_ac', 'apt', 'señal', '', 'El aire acondicionado perdió gas. Compara la presión del escáner con los manómetros y busca la fuga antes que una falla eléctrica.'],
  ['U0002', 'red_can', 'ecu', '57', '', 'La red trabaja con errores. Mide la resistencia entre sus dos cables con la batería desconectada y después desenchufa los módulos de a uno.'],
  ['U0401', 'red_modulos', 'ecu', '57', '', 'El computador del motor manda datos malos porque tiene sus propias fallas. Lee y arregla primero los códigos del motor.'], ['U0415', 'red_modulos', 'abs', '23', '', 'El módulo del ABS manda datos malos porque tiene sus propias fallas. Lee y arregla primero los códigos del ABS.'],
  ['U0420', 'red_modulos', 'dir', 'M29-7', '', 'La dirección eléctrica manda datos malos porque tiene sus propias fallas. Lee y arregla primero sus códigos.'], ['U0423', 'red_modulos', 'tab', 'A32', '', 'El tablero manda datos malos. Lee primero sus códigos y mide su alimentación y su masa.'], ['U0452', 'red_modulos', 'air', 'M03-18', '', 'El módulo del airbag manda datos malos porque tiene sus propias fallas. Lee primero sus códigos y no midas sus enchufes con tester.'],
  ['U0167', 'inmovilizador', 'imm', '4', 'a', 'El computador no recibe al módulo del inmovilizador. ' + ab], ['U0426', 'inmovilizador', 'imm', '4', '', 'El dato del inmovilizador llega malo. Prueba con la otra llave y mide la alimentación del módulo.'],
].forEach(([c, circ, comp, ref, f, t, paso]) => { pon(c, 'g4la_' + circ, comp, ref, f, t); if (paso !== undefined) c.split(' ').forEach(x => { CODIGOS[x].paso = paso; }); });
[['P0263', 1], ['P0266', 2], ['P0269', 3], ['P0272', 4]].forEach(([c, n]) => pon(c, 'g4la_inyectores', 'iny' + n, '-', '', `El cilindro ${n} aporta menos o más que los otros. Compara su inyector con los demás y revisa su bujía y la compresión.`));
pon('P0314 P0316', 'g4la_encendido', 'bob', '+', '', 'El motor falla y el código no dice el cilindro. Mira en el escáner qué cilindro cuenta fallas y revisa bujías, cables y bobina.');

// Códigos propios de Hyundai (listado general de la marca): airbag, ABS e inmovilizador
const propio = (c, circ, comp, ref, f, titulo, txt, paso) => { pon(c, 'g4la_' + circ, comp, ref, f, txt); CODIGOS[c].titulo = titulo; if (paso !== undefined) CODIGOS[c].paso = paso; };
const sinTester = ' Desconecta la batería, espera unos minutos y revisa el enchufe a la vista. Nunca lo midas con tester.';
[['Bolsa del conductor', 'bco', '2', 1346, ' En esta pieza lo más común es la cinta del volante.'], ['Bolsa del copiloto', 'bac', '2', 1352, ''], ['Pretensor del conductor', 'pco', '1', 1361, ''], ['Pretensor del copiloto', 'pac', '1', 1367, '']].forEach(([n, k, p, c, mas]) =>
  [['resistencia alta', 'a', 'El módulo ve el circuito abierto: enchufe suelto, cable cortado o pieza abierta.'], ['resistencia baja', '', 'El módulo ve sus dos cables juntos: enchufe mal cerrado o cables pelados.'], ['cable a masa', 'x', 'Uno de sus cables toca masa.'], ['cable a positivo', '', 'Uno de sus cables toca un positivo.']].forEach(([t, f, x], i) =>
    propio('B' + (c + i), 'airbag_bolsas', k, p, f, `${n}: ${t}`, x + mas + sinTester, 2)));
[['izquierdo', 'sco', 1326], ['derecho', 'sac', 1331]].forEach(([l, k, c]) => [['cable a masa', 'x', 'Uno de sus cables toca masa.'], ['cable a positivo', '', 'Uno de sus cables toca un positivo.'], ['pieza mala', '', 'El módulo da el sensor por malo. Mira antes su enchufe y su apriete.'], ['no comunica', 'a', 'El módulo no recibe al sensor: enchufe suelto o cable cortado.'], ['pieza que no corresponde', '', 'El sensor montado no es el que espera el módulo. Compara el número de la pieza.']].forEach(([t, f, x], i) =>
  propio('B' + (c + i), 'airbag_bolsas', k, '2', f, `Sensor de choque ${l}: ${t}`, x + ' Va detrás del parachoques delantero.' + sinTester, 3)));
propio('B1101', 'airbag_bolsas', 'mod', 'M03-1', '', 'Airbag: voltaje de batería alto', 'Mide la carga del alternador. El airbag solo lo avisa.', 1); propio('B1102', 'airbag_bolsas', 'mod', 'M03-1', '', 'Airbag: voltaje de batería bajo', 'Revisa batería y carga, y después el fusible AIRBAG de 10 A.', 1);
propio('B1620', 'airbag_bolsas', 'mod', 'M03-1', '', 'Módulo del airbag: falla interna', 'El módulo se da por malo. Después de un choque queda bloqueado. Revisa antes su fusible, su masa y la carga de la batería.', 0); propio('B2500', 'airbag_bolsas', 'mod', 'M03-1', '', 'Testigo del airbag: falla en su circuito', 'El módulo no puede manejar la luz del tablero. Mira si prende al dar contacto.', 0);
propio('C1101', 'abs', 'abs', '1', '', 'ABS: voltaje de batería alto', 'Mide la carga del alternador. El ABS solo lo avisa.', 1); propio('C1102', 'abs', 'abs', '1', '', 'ABS: voltaje de batería bajo', 'Revisa batería y carga, después los dos positivos y la masa del módulo.', 1);
propio('C1513', 'frenos', 'int', 'salida', '', 'ABS: falla en el interruptor de freno', 'El ABS no ve bien el pedal de freno. Comprueba que las luces de freno prendan y apaguen con el pedal.');
propio('C1604', 'abs', 'abs', '26', '', 'Módulo del ABS: falla interna', 'El módulo se da por malo. Antes de cambiarlo mide sus dos positivos y su masa.', 1); propio('C1605', 'abs', 'abs', '23', '', 'ABS: falla de la red en el módulo', 'El módulo no maneja bien la red de datos. Mide sus dos cables hasta la toma.', 6);
propio('C1611', 'abs', 'abs', '23', '', 'ABS: no recibe al computador del motor', 'Lee si el computador del motor responde. Si responde, revisa los dos cables de red del ABS.', 6); propio('C1616', 'abs', 'abs', '23', '', 'ABS: red de datos caída', 'El módulo se salió de la red. Mide sus dos cables y mira si otros módulos responden.', 6);
propio('C2112', 'abs', 'abs', '20', '', 'ABS: relé de las válvulas', 'Ese relé va dentro del módulo. Mide los dos positivos y la masa: si están bien, falla el módulo.', 1); propio('C2402', 'abs', 'abs', '1', '', 'ABS: motor de la bomba', 'La bomba no gira o no recibe corriente. Mide el fusible de 40 A, su cable grueso y la masa del módulo.', 1);
propio('P1690', 'inmovilizador', 'imm', '4', '', 'Inmovilizador: el módulo no responde', 'El computador no recibe al módulo de la llave. Mide su positivo, su masa y su cable al computador.', 1); propio('P1691', 'inmovilizador', 'ant', '+', '', 'Inmovilizador: falla en la antena', 'La antena rodea la chapa de contacto. Mide su bobina y mira que el enchufe esté bien puesto.', 3); propio('P1694', 'inmovilizador', 'imm', '4', '', 'Inmovilizador: señal del computador', 'El módulo de la llave y el computador no se entienden. Mide el cable que los une y después programa con el escáner.', 4);

export default {
  slug: 'hyundai-grand-i10', id: '1.2', etiqueta: '1.2, cuatro cilindros', niveles: NIVELES, tabla: 'hyundai-BA-cl', nombre: 'Grand i10 BA, motor 1.2 (G4LA)', motor: '1.2 (G4LA)', conector: 'E100-K', enchufes: ENCHUFES,
  aviso: 'Corresponde al motor 1.2 de cuatro cilindros. Si el tuyo es el 1.0 de tres cilindros, cámbialo arriba.', fuente: 'Esquema de Hyundai 2019, G 1.2 MPI', pines: PINES, circuitos: CIRCUITOS_AUTO, cables: CABLES, codigos: CODIGOS,
  cualTengo: 'Si hay una sola bobina con cables hacia las bujías, es el 1.2. Si cada bujía tiene su propia bobina encima, es el 1.0.',
  // circuitos generales que quedan reemplazados por los de este auto
  reemplaza: { alimentacion_ecu: 'g4la_alimentacion', inyectores: 'g4la_inyectores', encendido: 'g4la_encendido', sonda_oxigeno: 'g4la_sondas', sensor_5v: 'g4la_5v', sensor_temperatura: 'g4la_temperatura', bomba_combustible: 'g4la_bomba', ...REEMPLAZA, ...REEMPLAZA_LUCES, ...REEMPLAZA_MAS, ...REEMPLAZA_PUERTAS },
};
