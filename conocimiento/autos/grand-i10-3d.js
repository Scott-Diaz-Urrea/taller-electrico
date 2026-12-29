import { modelo3d } from '../molde-3d.js';

// Dónde va cada enchufe del Grand i10 en el auto 3D. Metros: x hacia el frente (0 = entre los dos ejes), y hacia arriba desde el
// suelo, z hacia el lado del acompañante. Sale de las vistas de arnés de Hyundai (i10 2014, que usa los mismos códigos de enchufe):
// son posiciones aproximadas, buenas para saber dónde mirar, no para taladrar.
// zona: desde dónde se mira (motor, conductor, acompanante, techo, puertas, abajo, atras, frente, rueda).
const T = {
  motor: `bat 1.40 .80 -.36;E13 1.335 .85 -.28;E03 1.335 .85 -.28;AMS 1.335 .87 -.44;cajam 1.46 .79 -.56;E100 1.20 .82 -.38;E101 1.30 .62 -.14;E104 1.38 .66 -.24;E102 1.42 .58 -.28;E103 1.50 .46 .06;E106 1.52 .56 .30;
    E128 1.56 .36 .36;E166 1.52 .56 .30;E146 1.05 .84 .60;E124-1 1.45 .84 .25;E124-2 1.45 .84 .14;E124-3 1.45 .84 .03;E115 1.52 .50 .14;E123 1.53 .60 .10;E125 1.56 .76 -.02;E122 1.58 .74 -.12;E114 1.50 .44 -.06;E138-1 1.45 .84 .28;E138-2 1.45 .84 .18;E138-3 1.45 .84 .08;E138-4 1.45 .84 -.02;
    E138 1.45 .84 .13;E113-1 1.42 .86 -.06;E113-2 1.28 .86 -.06;E112-1 1.42 .86 -.06;E112-2 1.28 .86 -.06;E111 1.38 .76 -.08;E105-1 1.42 .84 .34;E105-2 1.28 .84 .34;E148 1.34 .92 -.10;E118-1 1.35 .92 .26;E118-2 1.35 .92 .15;E118-3 1.35 .92 .04;
    E121 1.22 .80 -.12;E137 1.22 .58 -.16;E159 1.18 .54 -.06;E117 1.12 .74 .42;E140 1.12 .74 .42;E145 1.08 .92 -.30;E107 1.04 .94 -.30;E163 1.06 .72 -.52;GE101 1.12 .72 -.24;GE102 1.12 .70 -.20;GE106 1.12 .70 .30`,
  abajo: `E116-1 1.18 .52 .08;E116-2 .90 .30 .04;F09 -.72 .40 .05;GF06 -1.20 .40 -.55`,
  frente: `E126 1.62 .68 -.60;E127 1.62 .68 .60;E132 1.60 .74 -.56;E133 1.60 .74 .56;E142 1.74 .31 -.62;E143 1.74 .31 .62;E150 1.82 .52 .22;E129 1.72 .60 .34;E154 1.80 .26 -.54;E155 1.80 .26 .54;E151 1.70 .78 .10;E141 1.66 .60 -.14;E156 1.78 .56 -.40;E157 1.78 .56 .40;
    E158 1.60 .36 .62;E161 1.55 .40 -.66;GE103 1.64 .60 -.48;GE104 1.60 .58 -.46;GE105 1.62 .60 .50`,
  rueda: 'E135 1.21 .34 -.62;E134 1.21 .34 .62;F23 -1.21 .34 -.60;F24 -1.21 .34 .60;E152 1.02 .74 -.80;E153 1.02 .74 .80',
  conductor: `cajap .74 .62 -.60;M01 .67 .905 -.38;M18 .74 .88 -.52;M10 .78 .86 -.44;M46 .72 .98 .00;M23 .66 .74 -.62;M19 .66 .48 -.58;M29 .70 .72 -.38;E149 .72 .62 -.38;M02-L .50 .84 -.46;M02-W .50 .84 -.30;M02-R .46 .86 -.38;M02-D .42 .86 -.38;M12 .60 .78 -.34;M14 .56 .74 -.28;M15 .56 .76 -.28;M11 .66 .80 -.22;
    M05 .63 .845 .00;M07 .62 .69 .00;M16 .62 .69 .07;M22 .632 .750 .00;M21 .632 .750 .00;M42 .74 .80 .06;M39 .58 .55 -.03;M25 .58 .52 .05;M13 .52 .46 .02;M03 .40 .36 .00;F01 .40 .36 -.04;GF05 .36 .32 .04;F12 .02 .42 .02;F35 -.12 .42 .00;F34 -.70 .34 .20;
    E139 .84 .62 -.40;E136 .86 .62 -.50;E144 .84 .52 -.26;E109 .86 .74 -.64;E130 .84 .62 -.40;M08 .66 .74 -.55;M06 .62 .69 .00;M45 .63 .845 .00;M44 .54 .56 .00;M73 .46 .86 -.38;E108 .86 .74 -.60;GE107 .84 .56 -.70;GM04 .74 .84 -.58;GM03 .74 .82 -.54;GM01 .74 .60 .14;GM02 .76 .72 .16;GF03 .70 .30 -.70;F19 .02 .40 -.18;F38 .02 .40 .18;F37 .16 .46 .36`,
  acompanante: 'M17 .78 .62 .30;M20 .76 .66 .20;M26 .62 .70 .40;M27 .60 .72 .50;M40 .66 .88 .38;M09 .74 .74 .44;M04 .74 .76 .54;M41 .64 .80 .70;M32 .66 .92 .02;GM05 .74 .86 .70;GF04 .70 .30 .70',
  techo: 'F17 .24 1.43 .00;F29 .30 1.32 .00;F26 .26 1.425 -.10;F18 -1.20 1.47 .00',
  pilares: 'F05 -.22 .70 -.76;F06 -.22 .70 .76;F07 -1.02 .72 -.76;F08 -1.02 .72 .76;F39 -.22 .36 -.74;F40 -.22 .36 .74',
  puertas: `D03L .36 .74 -.70;D06 .46 .76 -.70;D05 .28 .52 -.74;D07 .74 .98 -.86;D08 -.16 .66 -.74;D12 -.16 .64 -.74;D09 .56 .42 -.74;D10 -.12 .80 -.80;D11 .36 .74 .70;D15 .28 .52 .74;D17 .74 .98 .86;D18 -.16 .66 .74;D19 .56 .42 .74;D20 -.12 .80 .80;
    D31 -.52 .74 -.70;D35 -.60 .52 -.74;D38 -.96 .66 -.74;D39 -.46 .42 -.74;D41 -.52 .74 .70;D45 -.60 .52 .74;D48 -.96 .66 .74;D49 -.46 .42 .74`,
  atras: `F36-OL -1.58 .88 -.66;F36-OR -1.58 .88 .66;F36-IL -1.70 .88 -.42;F36-IR -1.70 .88 .42;F03 -1.76 .56 -.14;F10 -1.76 .56 .14;F14 -1.58 .88 -.66;F15 -1.58 .88 .66;F13 -1.42 .66 -.62;F11 -1.76 .36 -.40;R01 -1.70 .68 .00;R04 -1.70 .72 -.04;R03 -1.68 .92 .00;R05 -1.44 1.36 .00;R06 -1.56 1.12 -.58;R07 -1.56 1.12 .58;R08 -1.74 .84 .06;R15 -1.76 .48 .00;R11-L -1.74 .50 -.50;R11-CL -1.79 .50 -.18;R11-CR -1.79 .50 .18;R11-R -1.74 .50 .50;F16 -1.76 .50 -.10;GF01 -1.50 .62 -.66;GF02 -1.50 .62 .66;GR01 -1.68 .74 -.06`,
};
// piezas sin enchufe propio
const SIN = [[/relé de (accesorios|contacto)/i, 'M10'], [/relé (de los alzavidrios|del desempañador|de neblineros|del neblinero|de las tomas|de luces de posición|de luces diurnas|de abrir|de cerrar|del portón|del maletero)|caja del panel|IG2/i, 'cajap'], [/^relé|fusible/i, 'cajam'], [/puerta delantera izquierda/i, 'F05'], [/puerta delantera derecha/i, 'F06'], [/puerta trasera izquierda/i, 'F07'], [/puerta trasera derecha/i, 'F08'], [/puerta del acompañante/i, 'F06'], [/puerta del conductor/i, 'F05'], [/antena interior 1/i, 'M13'], [/embrague del compresor/i, 'E128'], [/caja de cambios/i, 'E101']];
const ZONA = { motor: 'GE102', tablero: 'M01', consola: 'M07', volante: 'M02-R', maletero: 'GF01', frente: 'GE103', estanque: 'F09', patente: 'F16', luneta: 'R06', guantera: 'M17', techo: 'F17', cajas: 'cajap', pedales: 'E139', caja: 'E101', ecu: 'E100', pilares: 'F05', asiento: 'F19', di: 'E126', dd: 'E127', ti: 'F14', td: 'F15', radiador: 'E141', escape: 'E116-1' };
// medidas del auto, en metros. volDel: del eje delantero a la punta. enMolde: las posiciones de arriba están en las medidas del molde.
const MEDIDAS = { largo: 3.765, ancho: 1.66, alto: 1.52, ejes: 2.425, volDel: .735 }, auto = modelo3d({ sitios: T, sin: SIN, zonas: ZONA, enMolde: true, medidas: MEDIDAS });
// Sedán 2018 a 2019: mismo auto hasta el eje trasero, 23 cm más de cola (3,995 m, ficha del estreno en Chile). La forma sale de fotos.
const SEDAN = 'F36-OL -1.62 .80 -.70;F36-OR -1.62 .80 .70;F36-IL -1.67 .83 -.48;F36-IR -1.67 .83 .48;F03 -1.70 .776 -.10;F10 -1.70 .776 .10;F31 -1.64 .70 .00;F33 -1.71 .790 .04;F02 -1.42 .985 .00;F22 -1.48 1.01 -.60;F21 -1.48 1.01 .60;F20 -1.40 .90 -.30;F41 -1.74 .40 .00';
const sedan = modelo3d({ sitios: { ...T, atras: T.atras.replace(/F36-OL.*?F14/, SEDAN + ';F14') }, sin: SIN, zonas: { ...ZONA, patente: 'F03', luneta: 'F22', ti: 'F36-OL', td: 'F36-OR' }, enMolde: true, cuerpo: 'sedan', medidas: { ...MEDIDAS, largo: 3.995 }, nudos: { ti: [-1.44, .92, -.64], tg: [-1.52, .93, -.46], pc: [-1.62, .90, -.10] } });
export default { ...auto, para: c => /_sedan(_sb)?$/.test(c?.id || '') ? sedan : auto };
