// Hyundai Grand i10 (BA) con motor 1.0 Kappa G3LA, tres cilindros. Parte de los circuitos del 1.2 y cambia lo que es distinto.
// Pines, colores y conectores: esquema Hyundai del i10 con este motor (IA 2014, G 1.0 MPI: SD313 y CV20-2, conector E100-K).
// Control: la tabla del 1.2 de ese mismo juego de esquemas es igual a la del BA 2017 en número, color y función, y los pines del
// 1.0 calzan con la tabla "GSL 1,0 MPI" del manual de taller del Kia Picanto. La tabla de fusibles de Hyundai Chile (BA) separa
// los motores igual: G3LA, bobinas 1/2/3 e inyectores 1/2/3; G4LA, una bobina e inyectores 1/2/3/4, con los mismos fusibles.
import BASE, { circuito, piezas } from './grand-i10.js';
import { carroceria } from './grand-i10-carroceria.js';

const { BAT, F26, F16, F32, REL, ECU, NUCLEO, RELE, D30, MASA_ECU, V, R, CORTADO, SUELTO, fus, tierra, nucleo } = piezas;
const GIRA = [{ id: 'orden', txt: 'Motor girando: el computador da los pulsos' }], MASA = tierra('Masas GE102 y GE101');

// ---------- los dos circuitos que cambian ----------
const PROPIOS = [
  circuito({
    id: 'g3la_inyectores', base: 'inyectores', nombre: 'Inyectores', desc: 'Los tres inyectores reciben 12 V por el cable gris. El computador pone a masa cada uno por su propio cable, y ahí abre.',
    comps: [BAT, F26, F16, REL, F32, ...[1, 2, 3].map(n => ({ id: 'iny' + n, tipo: 'solenoide', nombre: 'Inyector cilindro ' + n, conector: 'E124-' + n, pin: { '+': '1', '-': '2' } })), ECU, MASA],
    cx: [...NUCLEO, ...RELE, ['rel.87', 'f32.entrada', 'potencia'], ...[['1', '9', 'L'], ['2', '51', 'W'], ['3', '74', 'G']].flatMap(([n, p, c]) => [['f32.salida', `iny${n}.+`, 'potencia', 'Gr'], [`iny${n}.-`, 'ecu.' + p, 'mando', c]])],
    vivo: { ...nucleo({}, { ...D30, 9: ['masa', 'orden'], 51: ['masa', 'orden'], 74: ['masa', 'orden'] }), controles: GIRA, pulso: ['iny1', 'iny2', 'iny3'] }, donde: { iny1: 'motor', iny2: 'motor', iny3: 'motor' },
    diag: [['Positivo de los inyectores.', V, 'Pin 1 (gris) de cada inyector', SUELTO, '12 V', 'Falta en los tres: fusible INYECTOR de 10 A o relé de control del motor. Falta en uno: cable gris cortado.', 'iny1.+'],
      ['Bobina del inyector.', R, 'Entre los pines 1 y 2 del inyector', CORTADO, 'El mismo valor en los tres', 'Si uno marca abierto o muy distinto de los demás, ese inyector está malo.', 'iny1.+'],
      ['Pulso del computador.', V, 'Pin 2 del inyector, con lámpara de LED o noid', 'Motor girando', 'Parpadea', 'Sin pulso en uno: mide continuidad de su cable hasta el computador (1: azul al pin 9; 2: blanco al pin 51; 3: verde al pin 74).', 'iny1.-'], MASA_ECU],
  }),
  circuito({
    id: 'g3la_encendido', base: 'encendido', nombre: 'Bobinas de encendido', desc: 'Cada cilindro tiene su propia bobina. Las tres reciben 12 V por el mismo fusible y el computador las maneja por separado: una bobina mala bota un solo cilindro.',
    comps: [BAT, F26, F16, REL, fus('f33', 'BOBINA ENCENDIDO', 15, 'Fusible de las bobinas'), ...[1, 2, 3].map(n => ({ id: 'b' + n, tipo: 'bobina', nombre: 'Bobina cilindro ' + n, conector: 'E118-' + n, pin: { '+': '2', '-': '1' } })), ECU, MASA],
    cx: [...NUCLEO, ...RELE, ['rel.87', 'f33.entrada', 'potencia'], ...[['1', '28', 'Br'], ['2', '27', 'G'], ['3', '50', 'R']].flatMap(([n, p, c]) => [['f33.salida', `b${n}.+`, 'potencia', 'P'], [`b${n}.-`, 'ecu.' + p, 'mando', c]])],
    vivo: { ...nucleo({}, { ...D30, 28: ['masa', 'orden'], 27: ['masa', 'orden'], 50: ['masa', 'orden'] }), controles: GIRA, pulso: ['b1', 'b2', 'b3'] }, donde: { b1: 'motor', b2: 'motor', b3: 'motor' },
    notas: ['Prueba rápida: pasa la bobina del cilindro que falla a otro cilindro. Si la falla se va con ella, es la bobina. Si se queda, sigue con la bujía, el cable y el inyector.'],
    diag: [['Positivo de las bobinas.', V, 'Pin 2 (rosado) de cada bobina', SUELTO, '12 V', 'Falta en las tres: fusible BOBINA ENCENDIDO de 15 A o relé de control del motor. Falta en una: su cable rosado cortado.', 'b1.+'],
      ['Bobina.', R, 'Entre los pines 1 y 2 de la bobina', CORTADO, 'El mismo valor en las tres', 'Si una marca abierto o muy distinto, cámbiala.', 'b1.-'],
      ['Pulso del computador.', V, 'Pin 1 de la bobina, con lámpara de LED', 'Motor girando', 'Parpadea', 'Sin pulso en una: mide continuidad hasta el computador (1: café al pin 28; 2: verde al pin 27; 3: rojo al pin 50).', 'b1.-'], MASA_ECU],
  }),
];
const id10 = t => t.replace('g4la', 'g3la'), CAMBIA = [['E114-2', 'E114-1'], ['alimenta sensores, inyectores y bobina.', 'alimenta sensores, inyectores y bobinas.']], txt = t => CAMBIA.reduce((s, [a, b]) => s.replaceAll(a, b), t);
const NOTAS = { g4la_ciguenal: ['Con sistema de parada automática (ISG) el sensor es otro, de tres cables (E117) y con 5 V del pin 42: ahí este dibujo no corresponde.'] };
// cables del 1.2 que en este motor son de otro color
const COLOR = { 'ecu.48': ['Gr/B', 'gris', 'negro', 'verde'] };
const colorea = x => { const c = COLOR[x.desde] || COLOR[x.hasta]; return c ? { ...x, cod: c[0], color: c[1], franja: c[2] } : x; };
const adapta = c => ({
  ...c, id: id10(c.id), desc: txt(c.desc), variantes: [...c.variantes, ...(NOTAS[c.id] || [])], componentes: c.componentes.map(k => k.conector ? { ...k, conector: txt(k.conector) } : k), conexiones: c.conexiones.map(colorea),
  diagnostico: c.diagnostico.map(p => ({ ...p, medir: { ...p.medir, punto: txt(p.medir.punto) }, siNo: txt(p.siNo) })),
});
const DE_CARROCERIA = carroceria({ circuito, piezas, tres: true }), propio = id => [...PROPIOS, ...DE_CARROCERIA].find(p => p.id === id10(id));
const CIRCUITOS_10 = BASE.circuitos.map(c => propio(c.id) || adapta(c));

// ---------- pines del computador ----------
const PINES_10 = Object.fromEntries(Object.entries(BASE.pines).filter(([n]) => n !== '8').map(([n, [col, f, va, circ, id]]) => [n, [col, f, txt(va), circ && id10(circ), id]]));
Object.assign(PINES_10, {
  9: ['L', 'Inyector 1', 'E124-1 pin 2', 'g3la_inyectores', 'iny1'], 51: ['W', 'Inyector 2', 'E124-2 pin 2', 'g3la_inyectores', 'iny2'], 74: ['G', 'Inyector 3', 'E124-3 pin 2', 'g3la_inyectores', 'iny3'],
  28: ['Br', 'Bobina del cilindro 1', 'E118-1 pin 1', 'g3la_encendido', 'b1'], 27: ['G', 'Bobina del cilindro 2', 'E118-2 pin 1', 'g3la_encendido', 'b2'], 50: ['R', 'Bobina del cilindro 3', 'E118-3 pin 1', 'g3la_encendido', 'b3'],
});
PINES_10[48][0] = 'Gr/B';

// ---------- códigos ----------
const CODIGOS_10 = Object.fromEntries(Object.entries(BASE.codigos).filter(([, q]) => q.circ !== 'g4la_encendido' && q.comp !== 'iny4').map(([c, q]) => [c, { ...q, circ: id10(q.circ), txt: txt(q.txt) }]));
const pon = (cods, comp, ref, falla, txt) => cods.split(' ').forEach(c => { CODIGOS_10[c] = { circ: 'g3la_encendido', comp, ref: comp + '.' + ref, falla, txt }; });
[['P0351 P2300 P2301', 1], ['P0352 P2303 P2304', 2], ['P0353 P2306 P2307', 3]].forEach(([c, n]) => pon(c, 'b' + n, '-', 'a', `Falla el mando de la bobina del cilindro ${n}. El cable está cortado, el conector suelto o la bobina abierta.`));
[1, 2, 3].forEach(n => pon('P030' + n, 'b' + n, '-', '', `Falla el cilindro ${n}. Pasa su bobina a otro cilindro: si el código cambia de número, es la bobina. Si no, revisa la bujía, el inyector ${n} y la compresión.`));
pon('P0350', 'b1', '+', 'a', 'Una bobina no recibe positivo o no responde. Mide primero el fusible, que es el mismo para las tres.'); pon('P0300', 'b1', '+', '', 'Fallan varios cilindros. Empieza por lo que comparten: positivo de las bobinas, bujías, presión de bencina y entradas de aire.');

export default {
  ...BASE, id: '1.0', etiqueta: '1.0, tres cilindros', nombre: 'Grand i10 BA, motor 1.0 (G3LA)', motor: '1.0 (G3LA)',
  aviso: 'Corresponde al motor 1.0 de tres cilindros. Si el tuyo es el 1.2 de cuatro cilindros, cámbialo arriba.', fuente: 'Esquema de Hyundai i10 2014 (IA), G 1.0 MPI', pines: PINES_10, circuitos: CIRCUITOS_10, codigos: CODIGOS_10,
  reemplaza: Object.fromEntries(Object.entries(BASE.reemplaza).map(([k, v]) => [k, id10(v)])),
};
