// Hyundai Grand i10 (BA) con motor 1.0 Kappa G3LA, tres cilindros. Parte de los circuitos del 1.2 y cambia lo que es distinto.
// De dónde salen los pines: tabla de bornes y esquema "GSL 1,0 MPI" del computador de este mismo motor en el manual de
// taller del Kia Picanto (conector EKG-K, 94 pines). Control: la tabla "GSL 1,25 MPI" de ese manual coincide con el esquema
// Hyundai del Grand i10 1.2 en los pines del control de motor, incluidos los cuatro inyectores (9, 8, 51 y 74).
// Además la tabla de fusibles de Hyundai Chile (BA) separa los motores igual que ese esquema: G3LA, bobinas 1/2/3 con condensador
// e inyectores 1/2/3; G4LA, una bobina e inyectores 1/2/3/4, con los mismos fusibles.
// Lo que esa fuente no da NO se escribe: color de cables, código de conectores y puntos de masa, ni el pin propio de las
// piezas que dependen de la carrocería (pedal, sensor de rueda, bomba, embrague) o de la versión (sensor de cigüeñal).
import BASE, { circuito, piezas } from './grand-i10.js';

const { BAT, F26, F16, F32, REL, ECU, NUCLEO, RELE, D30, MASA_ECU, V, R, DADO, CORTADO, SUELTO, fus, tierra, nucleo } = piezas;
const SIN_PIN = new Set(['ped', 'pd1', 'pd2', 'ckp', 'rue', 'bom', 'emb']);
const MASAS = { g4la_bomba: 'Masas del computador y de la bomba', g4la_embrague: 'Masas del computador y del interruptor' };
const GIRA = [{ id: 'orden', txt: 'Motor girando: el computador da los pulsos' }];

// ---------- los dos circuitos que cambian ----------
const PROPIOS = [
  circuito({
    id: 'g4la_inyectores', base: 'inyectores', nombre: 'Inyectores', desc: 'Los tres inyectores reciben 12 V por el fusible INYECTOR. El computador pone a masa cada uno por su propio cable, y ahí abre.',
    comps: [BAT, F26, F16, REL, F32, ...[1, 2, 3].map(n => ({ id: 'iny' + n, tipo: 'solenoide', nombre: 'Inyector cilindro ' + n, pin: { '+': '1', '-': '2' } })), ECU, tierra('')],
    cx: [...NUCLEO, ...RELE, ['rel.87', 'f32.entrada', 'potencia'], ...[['1', '9'], ['2', '51'], ['3', '74']].flatMap(([n, p]) => [['f32.salida', `iny${n}.+`, 'potencia'], [`iny${n}.-`, 'ecu.' + p, 'mando']])],
    vivo: { ...nucleo({}, { ...D30, 9: ['masa', 'orden'], 51: ['masa', 'orden'], 74: ['masa', 'orden'] }), controles: GIRA, pulso: ['iny1', 'iny2', 'iny3'] }, donde: { iny1: 'motor', iny2: 'motor', iny3: 'motor' },
    diag: [['Positivo de los inyectores.', V, 'Pin 1 de cada inyector', SUELTO, '12 V', 'Falta en los tres: fusible INYECTOR de 10 A o relé de control del motor. Falta en uno: su cable de positivo cortado.', 'iny1.+'],
      ['Bobina del inyector.', R, 'Entre los pines 1 y 2 del inyector', CORTADO, 'El mismo valor en los tres', 'Si uno marca abierto o muy distinto de los demás, ese inyector está malo.', 'iny1.+'],
      ['Pulso del computador.', V, 'Pin 2 del inyector, con lámpara de LED o noid', 'Motor girando', 'Parpadea', 'Sin pulso en uno: mide continuidad de su cable hasta el computador (1: pin 9; 2: pin 51; 3: pin 74).', 'iny1.-'], MASA_ECU],
  }),
  circuito({
    id: 'g4la_encendido', base: 'encendido', nombre: 'Bobinas de encendido', desc: 'Cada cilindro tiene su propia bobina. Las tres reciben 12 V por el mismo fusible y el computador las maneja por separado: una bobina mala bota un solo cilindro.',
    comps: [BAT, F26, F16, REL, fus('f33', 'BOBINA ENCENDIDO', 15, 'Fusible de las bobinas'), ...[1, 2, 3].map(n => ({ id: 'b' + n, tipo: 'bobina', nombre: 'Bobina cilindro ' + n, pin: { '+': '2', '-': '1' } })), ECU, tierra('')],
    cx: [...NUCLEO, ...RELE, ['rel.87', 'f33.entrada', 'potencia'], ...[['1', '28'], ['2', '27'], ['3', '50']].flatMap(([n, p]) => [['f33.salida', `b${n}.+`, 'potencia'], [`b${n}.-`, 'ecu.' + p, 'mando']])],
    vivo: { ...nucleo({}, { ...D30, 28: ['masa', 'orden'], 27: ['masa', 'orden'], 50: ['masa', 'orden'] }), controles: GIRA, pulso: ['b1', 'b2', 'b3'] }, donde: { b1: 'motor', b2: 'motor', b3: 'motor' },
    notas: ['Prueba rápida: pasa la bobina del cilindro que falla a otro cilindro. Si la falla se va con ella, es la bobina. Si se queda, sigue con la bujía, el cable y el inyector.'],
    diag: [['Positivo de las bobinas.', V, 'Pin 2 de cada bobina', SUELTO, '12 V', 'Falta en las tres: fusible BOBINA ENCENDIDO de 15 A o relé de control del motor. Falta en una: su cable cortado.', 'b1.+'],
      ['Bobina.', R, 'Entre los pines 1 y 2 de la bobina', CORTADO, 'El mismo valor en las tres', 'Si una marca abierto o muy distinto, cámbiala.', 'b1.-'],
      ['Pulso del computador.', V, 'Pin 1 de la bobina, con lámpara de LED', 'Motor girando', 'Parpadea', 'Sin pulso en una: mide continuidad hasta el computador (1: pin 28; 2: pin 27; 3: pin 50).', 'b1.-'], MASA_ECU],
  }),
];

// ---------- textos: sin colores, conectores ni nombres de masas del 1.2 ----------
const COL = 'negr[oa]|blanc[oa]|roj[oa]|verde|azul|amarill[oa]|café|gris|naranj[oa]|rosad[oa]', UNO = `(?:${COL})(?: con línea (?:${COL}))?`;
const TEXTOS = [
  ['alimenta sensores, inyectores y bobina.', 'alimenta sensores, inyectores y bobinas.'],
  ['Limpia y aprieta la masa GE102.', 'Limpia y aprieta la masa del computador.'], ['Limpia y aprieta la masa GF06.', 'Limpia y aprieta la masa de la bomba.'], ['Masa GE104.', 'Limpia y aprieta la masa del interruptor.'],
  ['(admisión: azul al pin 17; escape: naranjo al pin 16)', '(admisión: pin 17; escape: pin 16)'], ['unida a la masa GE101', 'unida a masa'], ['a la masa GE101', 'a masa'], ['los cables café y rosado a los pines 1 y 2', 'los dos cables hasta los pines 1 y 2'],
  ['pin 75, cable azul', 'pin 75'], ['Su cable es gris y sale', 'Su cable sale'], ['Su cable es azul y sale del pin 75 (con llave Smart: pin 52, amarillo con línea naranja)', 'Su cable sale del pin 75 (con llave Smart: pin 52)'], ['Su cable es negro con línea naranja y sale', 'Su cable sale'], [', cable café.', '.'], ['revisa el cable café del pin 39', 'revisa el cable del pin 39'], ['Cable café con línea naranja (VVT: pin 2; purga: pin 1)', 'VVT: pin 2. Purga: pin 1'],
];
export const limpia = t => TEXTOS.reduce((s, [a, b]) => s.replaceAll(a, b), t).replace(new RegExp(` \\(${UNO}\\)`, 'g'), '').replace(new RegExp(` \\(${UNO}, `, 'g'), ' (')
  .replace(/ del(?: conector)? [EF]\d+(?:-\d)?/g, '').replace(/ \([EF]\d+(?:-\d)?\)/g, '').replace(new RegExp(`([Cc]able) ${UNO}`, 'g'), '$1');

// Pasos que nombraban pines que en este motor no se conocen: se mide en el computador o se dice qué buscar.
const PASOS = {
  g4la_ciguenal: { 0: ['Entre los dos cables de la bobina del sensor'], 2: ['De los dos cables del sensor a los pines 78 y 56 del computador'], 3: ['Pines 56 y 78 del computador, tester en voltaje alterno'] },
  g4la_pedal: { 0: ['Pines 43 y 19 del computador', 'Falta uno: desenchufa el pedal. Si vuelve, el corto está en el pedal; si no, en su cable.'], 1: ['Pines 41 y 65 del computador a negativo de batería', 'Masa del computador. Si aquí está bien y falta en el pedal: cable cortado.'], 2: ['Pines 67 y 69 del computador', 'Salto en una: cambia el pedal. Si una no llega, busca el corte entre el pedal y su pin.'] },
  g4la_bomba: { 0: ['Positivo de la bomba, en su conector'], 1: ['Negativo de la bomba a negativo de batería'], 2: [null, 'Quemado: antes de cambiarlo mide si la bomba está trabada o su cable está a masa.'] },
  g4la_embrague: { 0: ['Pin 33 del computador', 'No cambia: interruptor desajustado o malo, o cable cortado.'], 1: ['Lado de masa del interruptor a negativo de batería'] },
  g4la_velocidad: { 1: ['Entre los dos pines del sensor'], 2: ['De los dos cables del sensor a los pines 82 y 60 del computador'] },
};
const NOTAS = { g4la_ciguenal: ['Con sistema de parada automática (ISG) el sensor es de tres cables y recibe 5 V del pin 42: ahí este dibujo no corresponde.'] };

function adapta(c) {
  const con = r => { const i = r.indexOf('.'), k = r.slice(0, i); return SIN_PIN.has(k); };
  return {
    ...c, id: c.id.replace('g4la', 'g3la'), desc: limpia(c.desc), variantes: [...c.variantes.map(limpia), ...(NOTAS[c.id] || [])],
    componentes: c.componentes.map(({ conector, pin, ...k }) => ({ ...k, ...(pin && !SIN_PIN.has(k.id) ? { pin } : {}), ...(k.tipo === 'masa' ? { nombre: MASAS[c.id] || 'Masa del computador' } : {}) })),
    conexiones: c.conexiones.map(({ cod, color, franja, ...x }) => ({ ...x, pinDesde: con(x.desde) ? undefined : x.pinDesde, pinHasta: con(x.hasta) ? undefined : x.pinHasta })),
    diagnostico: c.diagnostico.map((p, i) => { const [punto, siNo] = PASOS[c.id]?.[i] || []; return { ...p, medir: { ...p.medir, punto: punto || limpia(p.medir.punto) }, esperado: c.id === 'g4la_mariposa' ? p.esperado : limpia(p.esperado), siNo: siNo || limpia(p.siNo) }; }),
  };
}
const CIRCUITOS_10 = BASE.circuitos.map(c => adapta(PROPIOS.find(p => p.id === c.id) || c));

// ---------- pines del computador ----------
const pieza = (circ, id) => BASE.circuitos.find(c => c.id === circ)?.componentes.find(k => k.id === id);
const aca = p => limpia(p.replace(/ \([A-Z/]+ en [^)]*\)/, '')), PINES_10 = {};
for (const [n, [, funcion, destino, circ, id]] of Object.entries(BASE.pines)) {
  if (['8', '53', '54'].includes(n)) continue; // el 8 era del cuarto inyector; el 53 y el 54 no figuran en la tabla del 1.0
  const k = circ && pieza(circ, id), pin = [...destino.matchAll(/pin (\d+)/g)].map(x => x[1]);
  const va = !/^[EFGM]\d|^GE/.test(destino) ? destino : /^GE/.test(destino) ? 'Masa' : !k ? 'Otro módulo' : k.nombre + (pin.length && !SIN_PIN.has(id) ? ', pin ' + pin[0] : '');
  PINES_10[n] = ['', n === '10' ? 'Señal de RPM' : aca(funcion), va, circ?.replace('g4la', 'g3la'), id];
}
Object.assign(PINES_10, {
  9: ['', 'Inyector 1', 'Inyector cilindro 1, pin 2', 'g3la_inyectores', 'iny1'], 51: ['', 'Inyector 2', 'Inyector cilindro 2, pin 2', 'g3la_inyectores', 'iny2'], 74: ['', 'Inyector 3', 'Inyector cilindro 3, pin 2', 'g3la_inyectores', 'iny3'],
  28: ['', 'Bobina del cilindro 1', 'Bobina cilindro 1, pin 1', 'g3la_encendido', 'b1'], 27: ['', 'Bobina del cilindro 2', 'Bobina cilindro 2, pin 1', 'g3la_encendido', 'b2'], 50: ['', 'Bobina del cilindro 3', 'Bobina cilindro 3, pin 1', 'g3la_encendido', 'b3'],
  42: ['', '5 V del MAP y de la presión del A/C', 'Sensor MAP, pin 2, y sensor de presión del A/C, pin 3', 'g3la_map', 'map'], 86: ['', 'Masa de los sensores de oxígeno', 'Pin 2 de los dos sensores de oxígeno', 'g3la_sondas', 'sup'],
});

// ---------- códigos ----------
const CODIGOS_10 = Object.fromEntries(Object.entries(BASE.codigos).filter(([c, q]) => q.circ !== 'g4la_encendido' && q.comp !== 'iny4').map(([c, q]) => [c, { ...q, circ: q.circ.replace('g4la', 'g3la'), txt: limpia(q.txt) }]));
const pon = (cods, comp, ref, falla, txt) => cods.split(' ').forEach(c => { CODIGOS_10[c] = { circ: 'g3la_encendido', comp, ref: comp + '.' + ref, falla, txt }; });
[['P0351 P2300 P2301', 1], ['P0352 P2303 P2304', 2], ['P0353 P2306 P2307', 3]].forEach(([c, n]) => pon(c, 'b' + n, '-', 'a', `Falla el mando de la bobina del cilindro ${n}. El cable está cortado, el conector suelto o la bobina abierta.`));
[1, 2, 3].forEach(n => pon('P030' + n, 'b' + n, '-', '', `Falla el cilindro ${n}. Pasa su bobina a otro cilindro: si el código cambia de número, es la bobina. Si no, revisa la bujía, el inyector ${n} y la compresión.`));
pon('P0350', 'b1', '+', 'a', 'Una bobina no recibe positivo o no responde. Mide primero el fusible, que es el mismo para las tres.'); pon('P0300', 'b1', '+', '', 'Fallan varios cilindros. Empieza por lo que comparten: positivo de las bobinas, bujías, presión de bencina y entradas de aire.');

export default {
  ...BASE, id: '1.0', etiqueta: '1.0, tres cilindros', nombre: 'Grand i10 BA, motor 1.0 (G3LA)', motor: '1.0 (G3LA)', conector: '', sinColor: true,
  aviso: 'Los números de pin son los del computador de este mismo motor en el Kia Picanto, que en el 1.2 coinciden con los del Grand i10. Los colores de cable no se conocen: antes de medir, confirma el cable con continuidad hasta su pin.',
  fuente: 'Tabla del computador G 1.0 MPI (Kia Picanto)', pines: PINES_10, circuitos: CIRCUITOS_10, codigos: CODIGOS_10,
  cables: { electroventilador: { 'rel.85>mando.salidas': ['', 'pin 31 del computador'] }, aire_acondicionado: { 'rel.85>ecu.salidas': ['', 'pin 75 del computador (con llave Smart: pin 52)'] }, red_can: { 'ecu.CAN alto>obd.6': ['', 'pin 57 del computador'], 'ecu.CAN bajo>obd.14': ['', 'pin 79 del computador'] } },
  reemplaza: Object.fromEntries(Object.entries(BASE.reemplaza).map(([k, v]) => [k, v.replace('g4la', 'g3la')])),
};
