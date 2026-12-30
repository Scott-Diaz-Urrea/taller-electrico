import { modelo3d } from '../molde-3d.js';

// Dónde va cada enchufe del Accent RB en el auto 3D. Metros, sobre el molde sin estirar: x hacia el frente (0 = entre los ejes),
// y hacia arriba, z hacia el acompañante. Sale de las vistas de ubicación del manual de taller del RB (vano motor, airbag, frenos,
// luces, cierre, tablero y cajas). Son aproximadas: dicen dónde mirar.
// Sin vista propia, puestas junto a la pieza que mueven: E124, E127, E143, M25, M26, M43, M46, M48, M50, M68, E139 y E140 (como en el i10), F11, F34, F35, M31, M32, M35, M37, M38, M39, M56, M62, M19, M41, M58, R04, R05, F20, E146, E153, E154, R25 y los sensores R21 y R22. De las masas solo se sabe el arnés.
const T = {
  motor: `bat 1.235 .80 -.35;cajam 1.28 .79 -.575;E100 1.13 .87 -.425;E101 1.30 .67 -.18;E155 1.30 .67 -.18;E102 1.52 .50 .02;E103 1.47 .50 -.26;E149 1.47 .50 -.26;E142 1.36 .66 -.30;E142-A 1.38 .66 -.26;E142-B 1.26 .60 -.31;
    E104 1.43 .80 .37;E105 1.52 .56 .30;E108 1.30 .80 -.12;E109 1.28 .88 -.07;E110 1.49 .43 -.05;E112 1.19 .76 .10;E115 1.42 .87 -.02;E116 1.58 .74 -.13;E117 1.47 .60 .21;E119 1.56 .79 .01;E120 1.56 .36 .36;E121 1.18 .80 .34;E124 1.22 .66 .42;E127 1.22 .65 -.24;
    E118-1 1.42 .81 .275;E118-2 1.42 .81 .175;E118-3 1.42 .81 .075;E118-4 1.42 .81 -.025;E159-1 1.34 .92 .275;E159-2 1.34 .92 .175;E159-3 1.34 .92 .075;E159-4 1.34 .92 -.025;E106 1.04 .94 -.26;E130 1.12 .74 .42;E134 1.09 .92 -.26;GE104 1.12 .72 -.56;GE105 1.12 .70 -.48;GE106 1.12 .70 .54`,
  abajo: 'E113 .90 .30 .05;F09 -.72 .40 .05;GF06 -.90 .38 -.40',
  frente: 'E122 1.62 .68 -.60;E123 1.62 .68 .60;E131 1.64 .60 -.10;E132 1.74 .31 -.62;E137 1.74 .31 .62;E150 1.75 .42 -.62;E151 1.75 .42 .62;E136 1.64 .42 -.42;E143 1.76 .46 .20;E158 1.60 .36 .62;E141 1.60 .36 .62;E144 1.62 .52 -.56;E145 1.62 .52 .56;E146 1.55 .40 -.66;E153 1.58 .66 -.62;E154 1.58 .66 .62;GE101 1.60 .60 -.50;GE102 1.60 .58 -.42;GE103 1.60 .60 .52',
  rueda: 'E139 1.02 .74 -.80;E140 1.02 .74 .80;E138 1.21 .34 -.62;E125 1.21 .34 .62;F24 -1.21 .34 -.60;F25 -1.21 .34 .60',
  conductor: `cajap .74 .62 -.60;M01 .67 .905 -.38;M02-L .50 .84 -.46;M02-R .46 .86 -.38;M02-W .50 .84 -.30;M18 .63 .765 .00;M25 .72 .62 -.50;M68 .72 .62 -.50;M43 .72 .50 -.64;M29 .44 .86 -.38;M03 .42 .52 .00;M13 .44 .50 .04;M04 .76 .78 -.50;M05 .56 .775 -.29;M17 .58 .775 -.31;M07 .62 .69 .00;M33 .62 .69 .00;M08 .61 .69 -.075;M09 .60 .74 -.33;M10 .69 .50 -.60;M11 .63 .845 .00;M31 .74 .72 -.42;M23 .63 .765 .05;M35 .58 .55 -.03;M37 .66 .80 -.22;M56 .60 .78 -.34;M62 .78 .86 -.44;M38 .52 .46 .02;F34 -.30 .36 .00;F20 -.16 .44 -.18;M19 .67 .76 -.62;M41 .67 .80 -.60;M58 .74 .68 .24;GM06 .74 .60 .26;
    M12 .48 .30 .00;M21 .58 .52 -.05;M22 .58 .52 .05;M44 .78 .62 .16;M46 .74 .66 -.14;M48 .74 .58 -.14;M50 .84 .93 .00;E107 .84 .62 -.50;E126 .86 .62 -.50;E128 .84 .62 -.40;E133 .84 .52 -.26;BAP .66 .74 -.56;
    F12 .02 .42 .02;F26 -.22 .42 -.72;F28 -.26 .70 -.56;F42 .02 .40 -.30;GM01 .74 .60 .10;GM02 .76 .70 .14;GM03 .74 .82 -.54;GM04 .74 .84 -.58;GF05 .36 .32 .04;GF03 .70 .30 -.70`,
  acompanante: 'M14 .74 .62 .32;M49 .74 .60 .36;M16 .74 .54 .42;M26 .76 .70 .44;M30 .66 .88 .38;F43 .02 .40 .30;M32 .74 .74 .44;M39 .76 .80 .70;GF04 .70 .30 .70',
  techo: 'R02 .24 1.43 .00;R03 .26 1.425 -.10;R04 .27 1.43 .04;R05 .12 1.44 .00;F02 .10 1.34 -.58;F03 .10 1.34 .58',
  pilares: 'F27 -.22 .42 .72;F29 -.26 .70 .56;F30 -.24 .34 -.74;F31 -.24 .34 .74;PDI -.22 .70 -.76;F05 -.22 .70 -.76;F06 -.22 .70 .76;F07 -1.02 .72 -.76;F08 -1.02 .72 .76;PDD -.22 .70 .76;PTI -1.02 .72 -.76',
  puertas: 'D01 .36 .74 -.70;D02 .36 .74 -.70;D03 .28 .46 -.74;D23 .28 .46 .74;D43 -.48 .46 -.74;D53 -.48 .46 .74;D05 .46 .76 -.70;D06 .56 .42 -.74;D07 .70 .90 -.76;D13 -.12 .80 -.80;D26 .56 .42 .74;D27 .70 .90 .76;D33 -.12 .80 .80;D46 -.46 .42 -.74;D56 -.46 .42 .74;D04 .74 .98 -.86;D09 .28 .52 -.74;D21 .36 .74 .70;D24 .74 .98 .86;D28 .28 .52 .74;D41 -.52 .74 -.70;D48 -.60 .52 -.74;D51 -.52 .74 .70;D58 -.60 .52 .74',
};
const COLA = 'GF01 -1.40 .42 -.50;GF02 -1.40 .42 .50;GF07 -1.40 .42 .40;';
const SEDAN = COLA + 'F13 -1.40 .92 -.30;R21-L -1.74 .50 -.50;R21-CL -1.79 .50 -.18;R21-CR -1.79 .50 .18;R21-R -1.74 .50 .50;R25 -1.78 .46 .00;F35 -1.30 .60 .00;F11 -1.30 .99 .00;F15 -1.62 .80 -.70;F17 -1.62 .80 .70;F16 -1.66 .78 -.66;F18 -1.66 .78 .66;F21 -1.70 .776 -.10;F22 -1.70 .776 .10;R23 -1.70 .776 -.10;R24 -1.70 .776 .10;F14 -1.40 .92 -.30;F39 -1.64 .70 .00;R18 -1.64 .70 .00;R14 -1.48 1.01 -.60;R15 -1.48 1.01 .60;GR01 -1.42 .96 .50;GR02 -1.42 .96 -.50';
const PUERTAS5 = COLA + 'R22-L -1.74 .50 -.50;R22-CL -1.79 .50 -.18;R22-CR -1.79 .50 .18;R22-R -1.74 .50 .50;R25 -1.76 .48 .00;F35 -1.30 .60 .00;R16 -1.44 1.36 .00;R13 -1.68 .92 .00;F15 -1.58 .88 -.66;F17 -1.58 .88 .66;F16 -1.58 .88 -.66;F18 -1.58 .88 .66;F21 -1.79 .49 -.10;F22 -1.79 .49 .10;R23 -1.79 .49 -.10;R24 -1.79 .49 .10;F14 -1.42 .66 -.62;F39 -1.70 .68 .00;R18 -1.70 .68 .00;R14 -1.56 1.12 -.58;R15 -1.56 1.12 .58;GR01 -1.68 .74 -.06;GR02 -1.60 1.02 .50';
const SIN = [[/relé .*caja del panel|unión y resistencia|consumos de cada fusible/i, 'cajap'], [/^relé|fusible/i, 'cajam'], [/palanca/i, 'M02-L'], [/volante/i, 'M02-R'], [/botón de cierre/i, 'D01'], [/botón de apertura/i, 'BAP'], [/puerta del conductor/i, 'PDI'], [/puerta del copiloto/i, 'PDD'], [/puertas traseras/i, 'PTI'], [/maleta/i, 'F39']];
const ZONA = { motor: 'GE104', tablero: 'M01', consola: 'M07', volante: 'M02-R', maletero: 'GF01', frente: 'GE101', estanque: 'F09', patente: 'F21', luneta: 'R14', guantera: 'M16', techo: 'R02', cajas: 'cajap', pedales: 'E128', caja: 'E101', ecu: 'E100', pilares: 'PDI', asiento: 'F42', di: 'E122', dd: 'E123', ti: 'F15', td: 'F17', radiador: 'E131', escape: 'E112' };
// Largo, ancho, alto y distancia entre ejes: ficha del fabricante. volDel (del eje a la punta) es estimado.
const M = { ancho: 1.70, alto: 1.45, ejes: 2.57, volDel: .82 };
// Vano motor del RB: la batería y la caja van contra el parabrisas y el filtro de aire delante de ellas. Corrimiento respecto del i10.
const vano = { bateria: [-.165, .01], caja: [-.18, -.015], torre: -.12, ecu: [-.07, .10, -.045], filtro: [.27, -.02, -.29] };
const NUDOS = { mi: [1.10, .84, -.42], cf: [1.10, .765, -.62] };
// Marcas para calzar una foto del auto (js/foto-lugar.js)
const refs = {
  motor: [['bat', 'Batería'], ['cajam', 'Caja de fusibles'], ['E100', 'Computador del motor'], ['E122', 'Faro del conductor'], ['E123', 'Faro del acompañante'], ['E134', 'Depósito del líquido de frenos'], ['E116', 'Cuerpo de aceleración'], ['E130', 'Módulo del ABS']],
  tablero: [['M01', 'Tablero de instrumentos, al centro'], ['M11', 'Radio, al centro'], ['M07', 'Mando del aire, al centro'], ['M17', 'Chapa de contacto'], ['M10', 'Toma de diagnóstico'], ['M03', 'Consola, bajo la palanca de cambios'], ['cajap', 'Caja de fusibles del tablero']],
  frente: [['E122', 'Faro del conductor'], ['E123', 'Faro del acompañante'], ['E132', 'Neblinero del conductor, o su tapa'], ['E137', 'Neblinero del acompañante, o su tapa'], ['E143', 'Parrilla, al centro']],
};
// Nombre del lugar cuando la zona sola no alcanza
const propio = { E130: 'Vano motor, al fondo, lado del acompañante', E134: 'Vano motor, sobre el depósito de frenos', E100: 'Vano motor, al fondo, detrás de la batería', E136: 'Detrás del parachoques, lado del conductor', E144: 'Frente, detrás del faro izquierdo', E145: 'Frente, detrás del faro derecho', M10: 'Bajo la caja de fusibles del tablero', M12: 'Bajo la consola central, adelante', M04: 'Detrás del tablero, lado del conductor', M09: 'Junto a la chapa de contacto', F02: 'Borde del techo, lado del conductor', F03: 'Borde del techo, lado del acompañante', F30: 'Base del pilar central izquierdo', F31: 'Base del pilar central derecho', F39: 'Tapa de la maleta, en la chapa', R18: 'Portón, en la chapa' };
const comun = { sin: SIN, zonas: ZONA, enMolde: true, vano, refs, propio, rotulo: 'ACCENT', fuente: 'sale de las vistas del manual de taller; de las masas solo se conoce el arnés, no el punto exacto' };
const sedan = modelo3d({ ...comun, sitios: { ...T, atras: SEDAN }, cuerpo: 'sedan', medidas: { ...M, largo: 4.37 }, nudos: { ...NUDOS, ti: [-1.44, .92, -.64], tg: [-1.52, .93, -.46], pc: [-1.62, .90, -.10] } });
const cinco = modelo3d({ ...comun, sitios: { ...T, atras: PUERTAS5 }, medidas: { ...M, largo: 4.115 }, nudos: NUDOS });
export default { ...sedan, para: c => /_(posicion5|neblinero_tras|porton|luneta|sensores5|luz_maleta5)$/.test(c?.id || '') ? cinco : sedan };
