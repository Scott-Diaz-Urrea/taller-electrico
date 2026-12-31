// En qué puesto va cada fusible y relé del Sail 1.4 de 2010 a 2014: las dos tapas del manual del propietario de 2012 (p. 101 y 102).
// Los puestos se midieron sobre el dibujo de la tapa. Los amperes son los de esa tabla. El manual no dice hacia qué lado del auto
// queda cada borde: el dibujo se muestra como se lee la tapa, y en el auto 3D los fusibles no se ponen en su puesto.
// num: el de la tapa; a los JEF se les suma 100 para no chocar con los EF.
const O = ['', 'primero', 'segundo', 'tercero', 'cuarto', 'quinto', 'sexto', 'séptimo', 'octavo', 'noveno', 'décimo', 'undécimo', 'duodécimo'];
const lee = (t, letra) => new Map(t.split(';').map(x => { const [, n, amp, tapa, usa] = /^\s*(J?\d+) ([\d.]+) ([^=]+)=(.+)$/.exec(x), j = n[0] === 'J', num = +n.replace('J', '') + (j ? 100 : 0); return [num, { num, n: (j ? 'JEF' : letra) + n.replace('J', ''), amp: +amp, tapa, nombre: tapa, usa }]; }));
const CABINA = lee(`1 15 Encendedor=Encendedor;2 10 Espejos (OSRV)=Espejos eléctricos y radio con la llave en accesorios;3 15 Cierre centralizado=Destellador de los virajes y cierre centralizado;4 10 Tablero=Tablero, relojes y testigos;5 10 Retroceso (Reserva LP)=Luces de retroceso;6 10 ECM IGN=Contacto del computador del motor;7 10 ECM ACC=Accesorios del computador del motor;8 10 SDM=Módulo del airbag;9 10 ABS IGN=Contacto del ABS, o sensor de rueda si no tiene ABS;
11 15 Audio=Memoria de la radio;12 15 Luz de freno=Luces de freno;13 15 Luz de emergencia=Luces de emergencia y memoria del tablero;15 7.5 Desempañador=Relé del neblinero trasero, según el esquema;16 20 Limpiaparabrisas=Limpiaparabrisas y lavador;17 20 Ventilador=Perilla del ventilador interior;18 15 Luz del habitáculo=Luz interior, techo y enchufe del escáner;30 25 Cierre centralizado=Módulo del cierre centralizado;31 10 Techo (SUNROOF)=Relés de los faros y de los vidrios, y mando del aire`, 'F');
const VANO = lee(`1 15 Neblineros (FRT FOG)=Neblineros delanteros;2 15 Bomba de combustible=Bomba de combustible;3 10 Bocina=Bocina;4 10 Luz trasera izquierda=Luces de posición del lado izquierdo;5 10 Luz trasera derecha=Luces de posición del lado derecho;6 10 A/C Comp=Compresor del aire acondicionado;7 20 Luz de posición=Relé de las luces de posición;8 30 Desempañador (RR DEFOG)=Desempañador de la luneta;9 15 ABS=ABS;10 25 Faros (HEAD LP)=Relés de luz baja y alta;
12 15 FRT O2 SNSR=Sensor de oxígeno delantero, válvulas y sensor de velocidad;13 15 RR O2 SNSR=Sensor de oxígeno trasero, EGR y relés del ventilador y del compresor;14 30 Relé principal=Relé principal del motor;15 10 ECU=Memoria del computador del motor;16 15 Inyector=Inyectores y bobinas;17 15 ECU2=Alimentación principal del computador del motor;20 15 TCM=Caja automatizada, si la trae;21 30 Relé bomba=El manual solo dice «relé bomba»;
25 10 H LP LO LH=Luz baja izquierda;26 10 H LP HI LH=Luz alta izquierda;27 10 H LP LO RH=Luz baja derecha;28 10 H LP HI RH=Luz alta derecha;J1 30 Vidrios (PWR)=Vidrios eléctricos;J2 40 Soplador=Ventilador interior;J3 40 Ventilador de refrigeración=Ventilador del radiador;J4 40 ABS=ABS;J5 30 ACC/IGN 1=Chapa de contacto: accesorios y contacto 1;J6 30 IGN 2/START=Chapa de contacto: contacto 2 y partida;J7 30 BATT TO IP=Caja de la cabina`, 'EF');
const poner = (mapa, caja, l) => l.map(([num, x, y, w, h, donde, gira = true]) => ({ ...(mapa.get(num) || { num, n: '', vacio: true }), x, y, w, h, donde, gira, caja }));

// caja del motor: medida sobre la tapa, de 640 a 1260 y de 373 a 792
const X = x => Math.round((x - 645) * 1.68), Y = y => Math.round((y - 371) * 1.68), alza = (nums, xs, y0, y1, w, dice, gira) => nums.map((n, i) => [n, X(xs[i] - w / 2), Y(y0), Math.round(w * 1.68), Y(y1) - Y(y0), dice(i), gira]);
const R = (x0, y0, x1, y1, t, num, re, donde) => ({ x: X(x0), y: Y(y0), w: X(x1) - X(x0), h: Y(y1) - Y(y0), t, num, re, donde });
const RELES_M = [
  R(706, 535, 783, 620, 'Relé|partida', 1, /de partida/i, 'fila del medio, el primero desde la izquierda'), R(798, 535, 876, 620, 'Ventilador|baja', 2, /de baja del ventilador/i, 'fila del medio, el segundo desde la izquierda'), R(890, 535, 968, 620, 'Ventilador|alta', 3, /de alta del ventilador/i, 'fila del medio, el tercero desde la izquierda'),
  R(983, 535, 1062, 620, 'Relé|principal', 4, /principal/i, 'fila del medio, el cuarto desde la izquierda'), R(1076, 535, 1153, 620, 'TCM', 5, /\bTCM\b/, 'fila del medio, el quinto desde la izquierda'), R(647, 667, 710, 774, 'Relé|compresor', 6, /compresor/i, 'abajo a la izquierda'),
  R(793, 667, 856, 774, 'Luz alta', 7, /luz alta/i, 'fila de abajo, el segundo desde la izquierda'), R(919, 667, 983, 774, 'Luz baja', 8, /luz baja/i, 'fila de abajo, el tercero desde la izquierda'), R(1045, 667, 1109, 774, 'Luz de|posición', 9, /luces de posición/i, 'fila de abajo, el cuarto desde la izquierda'),
  R(1194, 383, 1258, 492, 'Relé', 10, null, ''), R(1194, 509, 1258, 618, 'Luces|delanteras', 11, null, ''), R(1194, 634, 1258, 741, 'Bomba', 12, /de la bomba/i, 'columna de la derecha, el de abajo'),
];
const REPUESTO = [R(728, 469, 787, 491, 'SP1'), R(1103, 469, 1162, 491, 'SP2'), R(721, 684, 778, 706, 'SP3'), R(721, 718, 778, 762, 'Extractor')];

// caja de la cabina
const PX = x => Math.round((x - 302) * 1.58), PY = y => Math.round((y - 182) * 1.75), FX = [439, 468, 506, 536, 585, 614, 651, 680, 725, 754, 788];
const P = (x0, y0, x1, y1, t, num, re, donde) => ({ x: PX(x0), y: PY(y0), w: PX(x1) - PX(x0), h: PY(y1) - PY(y0), t, num, re, donde });
const RELES_P = [P(302, 182, 411, 292, 'Relé|ventilador', 21, /velocidad alta/i, 'arriba, el primero desde la izquierda'), P(438, 182, 547, 292, 'Relé|estacionamiento', 22, null, ''), P(573, 182, 682, 292, 'Relé|vidrios', 23, /de los vidrios/i, 'arriba, el tercero desde la izquierda'), P(709, 182, 817, 292, 'Desempañador|trasero', 24, /desempañador/i, 'arriba, el cuarto desde la izquierda'), P(844, 182, 953, 292, 'Limpia-|parabrisas', 25, /intermitente/i, 'arriba, el quinto desde la izquierda'), P(302, 312, 411, 422, 'ACC', 26, null, ''), P(844, 312, 953, 422, 'RR def', 27, null, '')];
const DIODOS = [P(809, 310, 829, 358, 'D'), P(809, 377, 829, 424, 'D')];
const fila = (nums, y0, y1, dice) => nums.map((n, i) => [n, PX(FX[i]) - 21, PY(y0), 42, PY(y1) - PY(y0), n < 0 ? '' : `${dice}, ${O[i + 1]} desde la izquierda contando los vacíos`]);

export const PLANOS_SAIL = { sail: {
  panel: { ancho: PX(953), alto: PY(424), ancha: true, fijos: [...RELES_P, ...DIODOS], puestos: poner(CABINA, 'panel', [...fila([-1, -2, 31, 17, 16, 8, 9, 6, 5, 4, 3], 310, 358, 'fila de arriba'), ...fila([-3, -4, 30, 18, 13, 12, 11, 15, 7, 2, 1], 377, 424, 'fila de abajo')]) },
  motor: { ancho: X(1258), alto: Y(792), ancha: true, fijos: [...RELES_M, ...REPUESTO], puestos: poner(VANO, 'motor', [
    ...alza([106, 102, 103, 104, 105, 107, 101], [820, 864, 907, 951, 995, 1039, 1125], 373, 429, 38, i => i === 6 ? 'arriba, el grande que queda solo a la derecha' : `arriba, ${O[i + 1]} de los seis grandes`, false),
    ...alza([6, 20, 10, 9, 8, 15, 7, 14, 21, 3, 2, 1], [806, 831, 856, 881, 906, 931, 957, 982, 1007, 1032, 1057, 1082], 445, 512, 24, i => `fila larga de chicos, ${O[i + 1]} desde la izquierda`),
    ...alza([26, 28], [875, 900], 649, 715, 24, i => `entre los relés de luz alta y baja, arriba a la ${i ? 'derecha' : 'izquierda'}`), ...alza([25, 27], [875, 900], 725, 791, 24, i => `entre los relés de luz alta y baja, abajo a la ${i ? 'derecha' : 'izquierda'}`),
    ...alza([12, 13], [1002, 1027], 649, 715, 24, i => `entre los relés de luz baja y de posición, arriba a la ${i ? 'derecha' : 'izquierda'}`), ...alza([16, 17], [1002, 1027], 725, 791, 24, i => `entre los relés de luz baja y de posición, abajo a la ${i ? 'derecha' : 'izquierda'}`),
    ...alza([4, 5], [1127, 1152], 649, 715, 24, i => `a la derecha del relé de posición, ${i ? 'segundo' : 'primero'}`),
  ]) },
} };
export const VERSION_SAIL = { sail: '2010 a 2014, motor 1.4' };
// El manual no rotula el relé de la bocina ni el de los neblineros, y llama «desempañador» a dos: esos no se afirman.
export function puestoSail(k) {
  if (k.tipo === 'rele') { for (const [caja, l] of [['panel', RELES_P], ['motor', RELES_M]]) { const r = l.find(x => x.re?.test(k.nombre)); if (r) return { ...r, n: 'Relé', caja, rele: true, texto: `Relé: ${r.donde}` }; } return null; }
  const f = /^(J?E?F)(\d+)$/.exec(k.tipo === 'fusible' && k.codigo || ''); if (!f) return null;
  return PLANOS_SAIL.sail[f[1] === 'F' ? 'panel' : 'motor'].puestos.find(p => p.n === k.codigo) || null;
}
// De dónde le llega la corriente, según las láminas: [caja y número del padre, caja de los hijos, hijos, por dónde pasa]
export const RAMAS_SAIL = [['motor', 107, 'panel', [11, 12, 13, 15, 18, 30], ''], ['motor', 14, 'motor', [12, 13, 16, 17], 'el relé principal'], ['motor', 10, 'motor', [25, 27], 'el relé de luz baja'], ['motor', 10, 'motor', [26, 28], 'el relé de luz alta'], ['motor', 7, 'motor', [4, 5], 'el relé de las luces de posición']].map(([caja, num, cajaH, hijos, por]) => ({ caja, num, cajaH, hijos, por, color: '' }));
