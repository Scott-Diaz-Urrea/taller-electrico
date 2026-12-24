// Cara de los enchufes del Grand i10: dónde va cada pin. Sale de las láminas de conectores de Hyundai (i10 2014).
// Solo van los enchufes cuyo número y color de cable calzan con los circuitos del BA. No calzan, y por eso no se
// dibujan: faros E126 y E127, bocina E150, módulo del ABS E117, M02-L, M02-W, M04, M07, F11, F16 y F35.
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
  ['D03L', baja(9, 1) + '/' + baja(18, 10)], ['D07 D17', ocho], ['D08 D18 D38 D48', baja(6, 1), 'r'],
];
export const ENCHUFES = Object.fromEntries(T.flatMap(([cods, filas, forma = '']) => cods.split(' ').map(c => [c, { filas: filas.split('/').map(f => f.split(' ')), redondo: forma === 'r', macho: forma === 'm' }])));
