// En qué puesto va cada fusible y relé del Grand i10. Son tres versiones de caja:
//   s: 2013 a 2017 sin módulo de carrocería. Etiqueta de la tapa en el manual del propietario de Hyundai Chile (p. 7-57 y 7-61). Contando los
//      puestos de izquierda a derecha, los números calzan con los que citan las láminas «Sin TACU & BCM» del manual de taller 2013-2017.
//   c: 2013 a 2017 con módulo. Lámina SD100 del i10 de 2014, que usa la misma caja: sus números son los de las láminas «Con TACU/BCM».
//   n: 2018 a 2019. Lámina SD100 del esquema Hyundai de 2019 (BA).
// El manual del propietario muestra además un panel de 7 columnas y 6 filas («Tipo B») sin su etiqueta: ese no está aquí.
// Cada puesto: número, amperes, lo que dice la tapa = nombre de la tabla de Hyundai Chile (el que usan los circuitos).
import { FACIL } from './grand-i10-fusibles.js';

const PANEL = {
  s: `1 25 SAFETY POWER WINDOW=ELEVALUNAS DE SEGURIDAD;2 25 P/WDW RH=ELEVALUNAS ELÉCTRICO DCH;3 25 P/WDW LH=ELEVALUNAS ELÉCTRICO IZQ;4 10 HTD MIRR=RETROVISOR EXTERIOR;5 30 RR HTD=RR HTD;6 10 FOG LAMP RR=PILOTO ANTINIEBLA;
10 10 FOG LAMP FRT=FARO ANTINIEBLA;11 7.5 A/CON 1=AIRE ACONDICIONADO 1;13 15 STOP LAMP=LUZ DE FRENO;14 10 ACC=ACC;15 7.5 START=START (INICIO);16 20 DR LOCK=BLOQUEO DE PUERTAS;17 20 POWER OUTLET 1=TOMA DE CORRIENTE DELANTERA;18 10 SENSOR=SENSOR;
20 15 HAZARD=EMERGENCIA;21 20 POWER OUTLET 2=TOMA DE CORRIENTE TRAS;22 15 TCU=TCU;23 10 TAIL LAMP LH=PILOTO TRAS. IZQ;25 10 MODULE 2=MÓDULO 2;26 10 ECU=MOT;27 10 TAIL LAMP RH=PILOTO TRAS. DCH;28 10 BRAKE SWITCH=INTERRUPTOR FRENO;29 10 A/CON 2=AIRE ACONDICIONADO 2;30 10 CLUSTER=TABLERO DE INSTRUMENTOS;31 10 MODULE 3=MÓDULO 3;32 10 A/BAG=AIRBAG;
33 7.5 BLOWER=VENTILADOR;34 15 WIPER RR=LIMPIAPARABRISAS TRASERO;35 25 WIPER=LIMPIAPARABRISAS;36 7.5 ABS=ABS;38 7.5 MDPS=MDPS;42 10 MODULE 5=MÓDULO 5;43 10 A/BAG IND=TESTIGO DEL AIRBAG;44 10 T/SIG=VIRAJE (FLECHAS);45 20 AUDIO=AUDIO;46 10 ROOM LAMP=LUZ INTERIOR`,
  c: `1 30 RR HTD=RR HTD;2 15 S/HEATER=ASIENTOS CALEFACCIONADOS;3 7.5 A/CON 1=AIRE ACONDICIONADO 1;4 25 SAFETY=ELEVALUNAS DE SEGURIDAD;5 15 STOP LAMP=LUZ DE FRENO;7 25 P/WDW LH=ELEVALUNAS ELÉCTRICO IZQ;8 25 P/WDW RH=ELEVALUNAS ELÉCTRICO DCH;9 10 PDM 2=PDM 2;10 15 SUNROOF=TECHO CORREDIZO;11 10 SENSOR=SENSOR;12 7.5 START=START (INICIO);
13 25 PDM 1=PDM 1;14 10 BRAKE SWITCH=INTERRUPTOR FRENO;15 15 TCU=TCU;16 7.5 BLOWER=VENTILADOR;17 20 DR LOCK=BLOQUEO DE PUERTAS;18 10 HTD MIRR=RETROVISOR EXTERIOR;19 10 MODULE 2=MÓDULO 2;21 25 WIPER=LIMPIAPARABRISAS;23 10 MEMORY=MEMORIA;24 10 INTERIOR LAMP=LUZ INTERIOR;25 10 MODULE 3=MÓDULO 3;26 10 ECU=MOT;
27 10 A/CON 2=AIRE ACONDICIONADO 2;29 20 MULTI MEDIA=AUDIO;30 20 POWER OUTLET 2=TOMA DE CORRIENTE TRAS;31 10 CLUSTER=TABLERO DE INSTRUMENTOS;32 7.5 ABS=ABS;33 10 MODULE 5=MÓDULO 5;34 15 WIPER RR=LIMPIAPARABRISAS TRASERO;35 15 HTD STRG=VOLANTE CALEFACCIONADO;36 20 POWER OUTLET 1=TOMA DE CORRIENTE DELANTERA;37 10 A/BAG=AIRBAG;38 7.5 MDPS=MDPS;40 10 MODULE 4=MÓDULO 4;42 10 ACC=ACC;43 10 A/BAG IND=TESTIGO DEL AIRBAG;44 10 MODULE 1=MÓDULO 1`,
  n: `1 25 SAFETY P/WDW=ELEVALUNAS DE SEGURIDAD;2 25 P/WDW RH=ELEVALUNAS ELÉCTRICO DCH;5 10 HTD MIRR=RETROVISOR EXTERIOR;6 10 FOG LAMP RR=PILOTO ANTINIEBLA;7 20 DR LOCK=BLOQUEO DE PUERTAS;8 25 P/WDW LH=ELEVALUNAS ELÉCTRICO IZQ;9 10 DRL=LUZ DE COND. DIURNA;10 10 FOG LAMP FRT=FARO ANTINIEBLA;11 25 PDM 1=PDM 1;12 15 HAZARD=EMERGENCIA;13 15 STOP LAMP=LUZ DE FRENO;14 10 ACC=ACC;
15 7.5 START=START (INICIO);16 10 PDM 2=PDM 2;17 20 POWER OUTLET 2=TOMA DE CORRIENTE TRAS;18 20 POWER OUTLET 1=TOMA DE CORRIENTE DELANTERA;19 7.5 A/CON 1=AIRE ACONDICIONADO 1;21 10 SENSOR=SENSOR;22 10 MODULE 3=MÓDULO 3;23 10 TAIL LAMP LH=PILOTO TRAS. IZQ;25 10 MODULE 2=MÓDULO 2;26 15 TCU=TCU;27 10 TAIL LAMP RH=PILOTO TRAS. DCH;28 10 BRAKE SWITCH=INTERRUPTOR FRENO;
29 15 WIPER RR=LIMPIAPARABRISAS TRASERO;30 10 CLUSTER=TABLERO DE INSTRUMENTOS;31 10 A/BAG=AIRBAG;32 10 ECU=MOT;33 7.5 BLOWER=VENTILADOR;34 10 MODULE 5=MÓDULO 5;36 7.5 ABS=ABS;37 7.5 MDPS=MDPS;38 10 MODULE 1=MÓDULO 1;39 10 MODULE 4=MÓDULO 4;40 10 A/CON 2=AIRE ACONDICIONADO 2;41 25 WIPER=LIMPIAPARABRISAS;43 10 A/BAG IND=TESTIGO DEL AIRBAG;44 10 T/SIG=VIRAJE (FLECHAS);45 20 AUDIO=AUDIO;46 10 ROOM LAMP=LUZ INTERIOR`,
};
// La del motor: los puestos son los mismos; cambia qué lleva cada uno. solo: versiones que traen ese fusible.
const MOTOR = `1 80 MDPS=MDPS;2 125 ALT=ALT;3 40 RR HTD=RR HTD@n;3 50 B+4=B+4@sc;4 30 ESP 2=ESP 2;6 40 ABS (ESP 1)=ABS (ESP1);7 50 B+1=B+1;8 40 B+3=B+3;9 50 B+2=B+2;10 40 POWER OUTLET=TOMA DE CORRIENTE@n;11 40 IG1=IG1;13 7.5 WIPER=LIMPIAPARABRISAS DELANTERO@nc;
15 40 BLOWER=VENTILADOR;16 30 ECU 1=ECU1;17 15 F/PUMP=BOMBA DE COMBUSTIBLE;18 10 HORN=BOCINA;19 10 A/CON=A/CON;20 20 VACUUM PUMP=BOMBA DE VACÍO@nc;21 15 H/LAMP HI=FARO DE LA LUZ DE CAR-@ns;22 20 H/LAMP LO=FARO DE LUCES DE CRUCE@ns;23 40 C/FAN=VENTILADOR DEL RADIADOR;24 40 IG2=IG2;
25 10 ECU 3=ECU3;26 10 ECU 2=ECU2@sc;27 10 SENSOR 1=SENSOR1;28 10 SENSOR 2=SENSOR2;29 10 H/LAMP RH=FAROS DE LUCES DE CRUCE DCH@ns;30 10 H/LAMP LH=FAROS DE LUCES DE CRUCE IZQ@ns;31 20 ECU 4=ECU4;32 10 INJECTOR=INYECTOR;33 15 IGN COIL=BOBINA ENCENDIDO;34 7.5 B/UP LAMP=PILOTO DE MARCHA ATRÁS;35 7.5 H/LAMP HI IND=INDICADOR LUCES DE@ns`;
// dibujo de la tapa del motor, medido sobre la etiqueta: x, y, ancho y alto. El borde de abajo mira al frente del auto y la izquierda, a la batería.
const FILA = (n, x, y, paso, w, h) => n.map((k, i) => [k, x + i * paso, y, w, h]), COL = (n, x, y, w, h) => n.map((k, i) => [k, x, y + i * h, w, h]);
const LUGAR_M = Object.fromEntries([...COL([6, 5, 4, 3], 90, 121, 122, 62), ...COL([11, 10, 9, 8, 7], 224, 96, 123, 62), [14, 162, 7, 110, 40], [13, 162, 47, 110, 40], [12, 272, 47, 110, 40], [2, 113, 414, 172, 69], [1, 113, 483, 172, 69],
  ...FILA([15, 16], 403, 322, 72, 71, 115), ...FILA([17, 18, 19, 20, 21, 22], 558, 322, 49.6, 49, 115), ...FILA([23, 24], 868, 322, 73, 72, 115), ...FILA([25, 26, 27, 28, 29, 30], 558, 195, 49.6, 49, 115), ...FILA([31, 32, 33, 34, 35], 558, 67, 49.6, 49, 115)].map(([n, ...r]) => [n, r]));
const ORD = ['', 'primero', 'segundo', 'tercero', 'cuarto', 'quinto', 'sexto'], dicho = (n, grupo, desde) => `${ORD[grupo.indexOf(n) + 1]} ${desde}`;
const DONDE_M = n => { for (const [g, t, d] of [[[6, 5, 4, 3], 'primera columna', 'desde arriba'], [[11, 10, 9, 8, 7], 'segunda columna', 'desde arriba'], [[15, 16, 17, 18, 19, 20, 21, 22, 23, 24], 'fila de abajo', ''], [[25, 26, 27, 28, 29, 30], 'fila del medio', 'desde la izquierda'], [[31, 32, 33, 34, 35], 'fila de arriba', 'desde la izquierda']]) if (g.includes(n)) return n === 15 || n === 16 ? `${t}, ${n === 15 ? 'el primero' : 'el segundo'} de los dos grandes de la izquierda` : n === 23 || n === 24 ? `${t}, ${n === 23 ? 'el primero' : 'el segundo'} de los dos grandes de la derecha` : n > 16 && n < 23 ? `${t}, ${ORD[n - 16]} de los seis chicos` : `${t}, ${dicho(n, g, d)}`; return n === 2 ? 'atornillado, el de arriba junto a la batería' : n === 1 ? 'atornillado, el de abajo junto a la batería' : 'arriba, al lado del conector de prueba'; };

const lee = s => s.split(';').map(x => { const [, n, amp, tapa, nombre, solo] = /^\s*(\d+) ([\d.]+) ([^=]+)=([^@]+)(?:@(\w+))?$/.exec(x); return { num: +n, n: 'F' + n, amp: +amp, tapa, nombre, solo }; });
// posición en la caja del panel: seis columnas por nueve filas, y los dos de memoria al centro. En la caja con módulo, las cinco primeras filas tienen cuatro.
function casilla(v, num) {
  if (num > 44) return { col: 0, fila: 0, x: num === 45 ? 292 : 398, y: 190, w: 86, h: 170, donde: `al centro, ${num === 45 ? 'el de la izquierda' : 'el de la derecha'}` };
  let col, fila;
  if (v === 'c') { const i = num - 1; if (i < 20) { fila = i / 4 | 0; col = [0, 1, 4, 5][i % 4]; } else { fila = 5 + ((i - 20) / 6 | 0); col = (i - 20) % 6; } }
  else if (num < 7) { fila = 0; col = num - 1; } else if (num < 27) { const i = num - 7; fila = 1 + (i / 4 | 0); col = [0, 1, 4, 5][i % 4]; } else { const i = num - 27; fila = 6 + (i / 6 | 0); col = i % 6; }
  return { col: col + 1, fila: fila + 1, x: 8 + col * 129, y: 8 + fila * 62, w: 123, h: 56, donde: `fila ${fila + 1} desde arriba, columna ${col + 1}` };
}
const usados = v => new Map(lee(PANEL[v]).map(s => [s.num, s]));
// Los puestos de una caja, con los vacíos incluidos.
export const PLANOS = Object.fromEntries(['s', 'c', 'n'].map(v => { const u = usados(v), m = new Map(lee(MOTOR).filter(s => !s.solo || s.solo.includes(v)).map(s => [s.num, s]));
  return [v, {
    panel: { ancho: 782, alto: 566, interruptor: v === 'c', puestos: Array.from({ length: v === 'c' ? 44 : 46 }, (_, i) => ({ ...(u.get(i + 1) || { num: i + 1, n: 'F' + (i + 1), vacio: true }), ...casilla(v, i + 1), caja: 'panel' })) },
    motor: { ancho: 1037, alto: 560, puestos: Object.entries(LUGAR_M).map(([n, [x, y, w, h]]) => ({ ...(m.get(+n) || { num: +n, n: 'F' + n, vacio: true }), x, y, w, h, donde: DONDE_M(+n), caja: 'motor' })) },
  }]; }));
export const VERSION = { s: '2013 a 2017, sin módulo de carrocería', c: '2013 a 2017, con módulo de carrocería', n: '2018 a 2019' };

// Relés. Los del motor son los de la placa SD100-5; los del panel van en su cara trasera. Todos son de placa (PCB): no se sacan como un relé de enchufe.
const RELE_M = [[/ventilador$|ventilador de la calef/i, 1, 432, 236], [/control del motor/i, 2, 450, 64], [/bomba$|bomba de comb/i, 3, 500, 236], [/luz alta/i, 4, 867, 117], [/luz baja/i, 5, 959, 117], [/alarma/i, 7], [/compresor/i, 8], [/bocina/i, 9], [/relé de baja/i, 10], [/relé de alta/i, 11], [/partida/i, 12]];
const RELE_P = /tomas|desempañador|neblinero|alzavidrios|posición|diurnas|abrir|cerrar|relé del portón/i;
export const releDe = nombre => { if (RELE_P.test(nombre)) return { caja: 'panel', atras: true }; const r = RELE_M.find(([re]) => re.test(nombre)); return r ? { caja: 'motor', n: 'RLY' + r[1], num: r[1], ...(r[2] ? { x: r[2] - 32, y: r[3] - 40, w: 64, h: 80 } : { atras: true }) } : null; };

// Qué versión de caja le toca a un circuito. El botón de partida solo sale en las láminas con módulo.
export const versionDe = (a, c, modulo) => a?.anio?.id === '2018' ? 'n' : c?.modulo ? 'c' : c?.pareja ? 's' : modulo || /_(boton|llave_int|contacto_boton)$/.test(c?.id || '') ? 'c' : 's';
export function puestoDe(a, c, k, modulo) {
  if (k.tipo === 'rele') { const r = releDe(k.nombre); return r && !/accesorios|contacto [12]/i.test(k.nombre) ? { ...r, rele: true } : null; }
  if (k.tipo !== 'fusible' || !k.reales?.[0]) return null;
  const v = versionDe(a, c, modulo), { pos, usa } = k.reales[0], caja = /^Panel/.test(k.ubicacion || '') ? 'panel' : 'motor';
  const nombre = caja === 'motor' && pos === 'VENTILADOR' && /radiador/i.test(k.nombre) ? 'VENTILADOR DEL RADIADOR' : pos === 'FAROS DE LUCES DE CRUCE' ? `${pos} ${usa}` : v === 'c' && pos === 'LUZ INTERIOR' && !/luz_interior/.test(c.id) ? 'MEMORIA' : pos;
  const p = PLANOS[v][caja].puestos.find(s => s.nombre === nombre); return p ? { ...p, version: v } : null;
}

// Qué alimenta un puesto. El texto fácil es el de la tabla de Hyundai Chile; en 2013 a 2017 algunos fusibles llevan otra cosa.
const OTRO = { 'B+1': 'Caja del panel', 'B+2': 'Caja del panel', 'B+3': 'Caja del panel', 'B+4': 'Caja del panel: ahí está el fusible del desempañador', ACC: 'Radio y reloj, con la llave en accesorios', 'RR HTD': 'Relé del desempañador trasero', MEMORIA: 'Memoria del tablero, la radio y los módulos', 'LUZ INTERIOR': 'Luces interiores', 'ASIENTOS CALEFACCIONADOS': 'Asientos calefaccionados, si los trae', 'TECHO CORREDIZO': 'Techo corredizo, si lo trae', 'VOLANTE CALEFACCIONADO': 'Volante calefaccionado, si lo trae' };
const LUZ_INTERIOR = 'Memoria del tablero, la radio y los módulos, y luces interiores', ALIAS = { 'FAROS DE LUCES DE CRUCE IZQ': 'Luz baja izquierda', 'FAROS DE LUCES DE CRUCE DCH': 'Luz baja derecha', 'VENTILADOR DEL RADIADOR': 'Relés del ventilador del radiador, velocidad baja y alta' };
export const alimenta = (p, v) => ALIAS[p.nombre] || (v !== 'n' && !(v === 's' && p.nombre === 'LUZ INTERIOR') && OTRO[p.nombre]) || (p.nombre === 'LUZ INTERIOR' ? LUZ_INTERIOR : p.nombre === 'AUDIO' ? 'Radio' : FACIL.cajas[p.caja === 'panel' ? 0 : 1].find(([n]) => n === p.nombre)?.[1] || '');

// De dónde le llega la corriente a cada fusible en 2018 a 2019: hojas de distribución de energía SD110-1 a 8 del esquema de Hyundai 2019.
// padre=hijos|por dónde pasa|color del cable que llega a la caja del panel. Lo que no está aquí sale directo de la batería o no figura.
const CUELGA = { n: `motor 9=panel 7 11 12 16||azul;motor 7=panel 6 9 10 13 28 45 46||amarillo;motor 8=panel 1||rojo;motor 8=panel 2 8|el relé de los alzavidrios|rojo;motor 8=panel 23 27|el relé de luces de posición|rojo;motor 3=panel 5|el relé del desempañador|blanco;motor 10=panel 17 18|el relé de las tomas|negro;
motor 11=panel 14|la chapa de contacto en accesorios|;motor 11=panel 21 22 25 26 30 31 32 36 37 38 43 44|la chapa de contacto|;motor 24=panel 29 34 39 40 41|la chapa de contacto|;motor 24=panel 15|la chapa de contacto al dar partida|;motor 15=panel 19|el relé del ventilador de la calefacción|verde;
motor 16=motor 25||;motor 16=motor 27 28 32 33|el relé de control del motor|;motor 22=motor 29 30|el relé de luz baja|;motor 21=motor 35|el relé de luz alta|;panel 26=motor 34||` };
const RAMAS = Object.fromEntries(Object.entries(CUELGA).map(([v, t]) => [v, t.split(';').map(x => { const [a, por, color] = x.trim().split('|'), [de, hijos] = a.split('='), [caja, num] = de.split(' '), [cajaH, ...ns] = hijos.split(' '); return { caja, num: +num, por, color, cajaH, hijos: ns.map(Number) }; })]));
const puestoN = (v, caja, num) => PLANOS[v][caja].puestos.find(p => p.num === num);
// El fusible de más arriba, por dónde pasa y qué otros cuelgan de él. Con botón de partida, la chapa son los relés de la caja M10.
export function vieneDe(p, v) {
  const r = p && !p.rele && RAMAS[v]?.find(x => x.cajaH === p.caja && x.hijos.includes(p.num)); if (!r) return null;
  return { padre: { ...puestoN(v, r.caja, r.num), caja: r.caja }, por: r.por, color: r.color, juntos: r.hijos.filter(n => n !== p.num).map(n => puestoN(v, r.cajaH, n)) };
}
export const cuelganDe = (p, v) => (p && RAMAS[v] || []).filter(x => x.caja === p.caja && x.num === p.num).flatMap(x => x.hijos.map(n => ({ ...puestoN(v, x.cajaH, n), caja: x.cajaH })));
