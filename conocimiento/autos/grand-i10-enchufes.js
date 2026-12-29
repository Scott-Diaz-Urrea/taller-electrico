// Cara de los enchufes del Grand i10: dónde va cada pin. Sale de las láminas de conectores de Hyundai (i10 2014).
// Solo van los enchufes cuyo número y color de cable calzan con los circuitos del BA, o en que cada pin hace el mismo trabajo
// (E03, E13, E106, E108, F19, F34 y R15 cambian un color). No calzan, y por eso no se dibujan: faros E126 y E127, bocina E150,
// módulo del ABS E117, M02-L, M02-W, M07, M42, D12, F11, F16 y F35. Llevan otro número en 2014: F37, F38, E163 y E166.
// Cada fila se lee de izquierda a derecha; "_" es un hueco. r: pines redondos. m: enchufe macho.
const baja = (a, b) => Array.from({ length: a - b + 1 }, (_, i) => a - i).join(' ');
const dos = '2 1', tres = '3 2 1', ocho = '4 3 2 1/8 7 6 5', seis = '3 2 1/6 5 4', macho6 = '1 _ _ 2/3 4 5 6';
const T = [
  ['E100-A', [baja(60, 46), baja(45, 31), baja(30, 16), baja(15, 1)].join('/')], ['E101 E104', '6 5 4 3 2 1/10 9 8 7', 'r'],
  ['E102-A E102-B E111 E112-1 E112-2 E113-1 E113-2 E129', tres, 'r'], ['E105-1 E105-2 E124-1 E124-2 E124-3 E137 E138-1 E138-2 E138-3 E138-4 E142 E143 E152 E153', dos, 'r'],
  ['E114-1 E114-2', dos, 'r'], ['E121 E123', dos], ['E107', baja(5, 1), 'r'], ['E109', ocho], ['E116-1 E116-2', '2 1/4 3', 'r'], ['E118-1 E118-2 E118-3', '1/2', 'r'], ['E122', '3 2 1 _/_ 6 5 4', 'r'],
  ['E125', '4 3 2 1', 'r'], ['E134 E135', '1 2', 'm'], ['E136 E149 M17', '1/2'], ['E139 R03', '4 3 2 1'], ['E141', tres], ['E144', baja(6, 1), 'r'], ['E148 E158', '2 1/3', 'r'],
  ['F09', '3 2 1/5 4', 'r'], ['F14 F15 M15', macho6, 'm'], ['F23 F24', '1 2', 'm'], ['M01-A', baja(20, 1) + '/' + baja(40, 21)], ['M02-R', baja(6, 1) + '/' + baja(12, 7)], ['M05-B', baja(12, 1) + '/' + baja(24, 13)],
  ['M14 M16', seis], ['M18', baja(5, 1) + '/' + baja(10, 6)], ['M19', baja(8, 1) + '/' + baja(16, 9)], ['M20', '2 1/4 3'], ['M22', baja(6, 1)], ['M25 R05', dos], ['M29', ocho],
  ['D06', baja(6, 1) + '/' + baja(12, 7)], ['D11 D31 D41', '3 2 _ _ 1/8 7 6 5 4'], ['D05 D15 D35 D45', dos, 'r'], ['D09 D19 D39 D49', '1/2'], ['R11-L R11-CL R11-CR R11-R', baja(6, 1)], ['M05-A', baja(9, 1) + '/' + baja(18, 10)], ['M01-B', baja(12, 1) + '/' + baja(24, 13)],
  ['M03', [baja(9, 1), baja(18, 10), baja(27, 19)].join('/'), 'r'], ['F01', [baja(13, 1), baja(26, 14), baja(39, 27)].join('/')], ['E140', [baja(13, 1), baja(24, 14), baja(38, 25)].join('/'), 'r'],
  ['M06', baja(20, 1) + '/' + baja(40, 21)], ['M09-A', baja(13, 1) + '/' + baja(26, 14)], ['M09-B', baja(8, 1) + '/' + baja(16, 9)], ['M09-C', baja(11, 1) + '/' + baja(22, 12)],
  ['M11', baja(6, 1) + '/' + baja(12, 7)], ['M12', '2 _ _ 1/6 5 4 3'], ['M13 F34 M02-D', '4 3 2 1'], ['M23', '_ _ _ 1/5 4 3 2'], ['M26 F19 F38', dos], ['M27', '2 _ 1'], ['M39', '7 6 5 _ _ 4 3 2 1/' + baja(16, 8)], ['M46', '4 3 2 1/8 7 6 5'],
  ['D10 D20', '1 2/3 4', 'rm'], ['F13 F17', tres], ['F26', '1 2 3 4', 'm'], ['F12 F18 E103 R06 R07', '1'], ['E115 E128', '1', 'r'], ['E108', '1/2'], ['E132 E133 E166', tres, 'r'], ['R01', '4 3 2 1', 'r'],
  ['E03 E13 E145 E146 E151 E156 E157 E161 F37 F39 F40 M40 R15', dos, 'r'], ['E163', baja(5, 1), 'r'],
  ['D03L', baja(9, 1) + '/' + baja(18, 10)], ['D07 D17', ocho], ['D08 D18 D38 D48', baja(6, 1), 'r'],
];
// solo de 2013 a 2017: módulo de carrocería, contactos de puerta, alternador sin control y botón de emergencia (en 2014 es el M22)
const T13 = [['M04-A', baja(11, 6) + ' _ _ ' + baja(5, 1) + '/' + baja(24, 12)], ['M04-B', baja(9, 5) + ' _ _ ' + baja(4, 1) + '/' + baja(20, 10)], ['M04-C', baja(6, 1) + '/' + baja(12, 7)], ['M21', baja(6, 1)], ['F05 F06 F07 F08', dos], ['E106', dos, 'r']];
const arma = t => Object.fromEntries(t.flatMap(([cods, filas, forma = '']) => cods.split(' ').map(c => [c, { filas: filas.split('/').map(f => f.split(' ')), redondo: forma.includes('r'), macho: forma.includes('m') }])));
export const ENCHUFES = arma(T), ENCHUFES_13 = arma(T13);
