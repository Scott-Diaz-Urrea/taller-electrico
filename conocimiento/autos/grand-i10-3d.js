// Dónde va cada enchufe del Grand i10 en el auto 3D. Metros: x hacia el frente (0 = entre los dos ejes), y hacia arriba desde el
// suelo, z hacia el lado del acompañante. Sale de las vistas de arnés de Hyundai (i10 2014, que usa los mismos códigos de enchufe):
// son posiciones aproximadas, buenas para saber dónde mirar, no para taladrar.
// zona: desde dónde se mira (motor, conductor, acompanante, techo, puertas, abajo, atras, frente, rueda).
const T = {
  motor: `bat 1.40 .80 -.36;cajam 1.46 .79 -.56;E100 1.20 .82 -.38;E101 1.30 .62 -.14;E104 1.38 .66 -.24;E102 1.42 .58 -.28;E103 1.50 .46 .06;E106 1.52 .56 .30;
    E128 1.56 .36 .36;E166 1.52 .56 .30;E146 1.12 .82 .58;E124-1 1.45 .84 .25;E124-2 1.45 .84 .14;E124-3 1.45 .84 .03;E115 1.52 .50 .14;E123 1.53 .60 .10;E125 1.56 .76 -.02;E122 1.58 .74 -.12;E114 1.50 .44 -.06;E138-1 1.45 .84 .28;E138-2 1.45 .84 .18;E138-3 1.45 .84 .08;E138-4 1.45 .84 -.02;
    E138 1.45 .84 .13;E113-1 1.42 .86 -.06;E113-2 1.28 .86 -.06;E112-1 1.42 .86 -.06;E112-2 1.28 .86 -.06;E111 1.38 .76 -.08;E105-1 1.42 .84 .34;E105-2 1.28 .84 .34;E148 1.34 .92 -.10;E118-1 1.35 .92 .26;E118-2 1.35 .92 .15;E118-3 1.35 .92 .04;
    E121 1.22 .80 -.12;E137 1.22 .58 -.16;E159 1.18 .54 -.06;E117 1.12 .74 .42;E140 1.12 .74 .42;E145 1.08 .92 -.30;E107 1.04 .94 -.30;GE101 1.12 .72 -.24;GE102 1.12 .70 -.20;GE106 1.12 .70 .30`,
  abajo: `E116-1 1.18 .52 .08;E116-2 .90 .30 .04;F09 -.72 .40 .05;GF06 -1.20 .40 -.55`,
  frente: `E126 1.62 .68 -.60;E127 1.62 .68 .60;E132 1.60 .74 -.56;E133 1.60 .74 .56;E142 1.76 .40 -.60;E143 1.76 .40 .60;E150 1.82 .52 .22;E129 1.72 .60 .34;E154 1.78 .46 -.56;E155 1.78 .46 .56;E151 1.70 .78 .10;E141 1.66 .60 -.14;E156 1.78 .56 -.40;E157 1.78 .56 .40;
    E158 1.60 .36 .62;E161 1.55 .40 -.66;GE103 1.64 .60 -.48;GE104 1.60 .58 -.46;GE105 1.62 .60 .50`,
  rueda: 'E135 1.21 .34 -.62;E134 1.21 .34 .62;F23 -1.21 .34 -.60;F24 -1.21 .34 .60;E152 1.02 .74 -.80;E153 1.02 .74 .80',
  conductor: `cajap .74 .62 -.60;M01 .67 .905 -.38;M18 .74 .88 -.52;M10 .78 .86 -.44;M46 .72 .98 .00;M23 .66 .74 -.62;M19 .66 .48 -.58;M29 .70 .72 -.38;E149 .72 .62 -.38;M02-L .50 .84 -.46;M02-W .50 .84 -.30;M02-R .46 .86 -.38;M02-D .42 .86 -.38;M14 .56 .74 -.28;M15 .56 .76 -.28;M11 .66 .80 -.22;
    M05 .63 .845 .00;M07 .62 .69 .00;M16 .62 .69 .07;M22 .66 .77 .00;M42 .74 .80 .06;M39 .58 .55 -.03;M25 .58 .52 .05;M13 .52 .46 .02;M03 .40 .36 .00;F01 .40 .36 -.04;GF05 .36 .32 .04;F12 .02 .42 .02;F35 -.12 .42 .00;F34 -.70 .34 .20;
    E139 .84 .62 -.40;E136 .86 .62 -.50;E144 .84 .52 -.26;E109 .86 .74 -.64;E108 .86 .74 -.60;GE107 .84 .56 -.70;GM04 .74 .84 -.58;GM03 .74 .82 -.54;GM01 .74 .60 .14;GM02 .76 .72 .16;GF03 .70 .30 -.70;F19 .02 .40 -.18;F38 .02 .40 .18;F37 .16 .46 .36`,
  acompanante: 'M17 .78 .62 .30;M20 .76 .66 .20;M26 .62 .70 .40;M27 .60 .72 .50;M40 .66 .88 .38;M09 .74 .74 .44;M04 .74 .76 .54;M41 .64 .80 .70;M32 .66 .92 .02;GM05 .74 .86 .70;GF04 .70 .30 .70',
  techo: 'F17 .24 1.40 .00;F29 .30 1.32 .00;F26 .26 1.40 -.10;F18 -1.20 1.47 .00',
  pilares: 'F05 -.22 .70 -.76;F06 -.22 .70 .76;F07 -1.02 .72 -.76;F08 -1.02 .72 .76;F39 -.22 .36 -.74;F40 -.22 .36 .74',
  puertas: `D03L .36 .74 -.70;D06 .46 .76 -.70;D05 .28 .52 -.74;D07 .74 .98 -.86;D08 -.16 .66 -.74;D12 -.16 .64 -.74;D09 .56 .42 -.74;D10 -.12 .80 -.80;D11 .36 .74 .70;D15 .28 .52 .74;D17 .74 .98 .86;D18 -.16 .66 .74;D19 .56 .42 .74;D20 -.12 .80 .80;
    D31 -.52 .74 -.70;D35 -.60 .52 -.74;D38 -.96 .66 -.74;D39 -.46 .42 -.74;D41 -.52 .74 .70;D45 -.60 .52 .74;D48 -.96 .66 .74;D49 -.46 .42 .74`,
  atras: `F14 -1.58 .88 -.66;F15 -1.58 .88 .66;F13 -1.42 .66 -.62;F11 -1.76 .36 -.40;R01 -1.70 .68 .00;R04 -1.70 .72 -.04;R03 -1.68 .92 .00;R05 -1.44 1.36 .00;R06 -1.56 1.12 -.58;R07 -1.56 1.12 .58;R08 -1.74 .84 .06;R15 -1.76 .48 .00;R11-L -1.74 .50 -.50;R11-CL -1.79 .50 -.18;R11-CR -1.79 .50 .18;R11-R -1.74 .50 .50;F16 -1.74 .82 -.10;GF01 -1.50 .62 -.66;GF02 -1.50 .62 .66;GR01 -1.68 .74 -.06`,
};
export const SITIO = new Map(Object.entries(T).flatMap(([zona, t]) => t.split(';').map(x => { const [k, ...p] = x.trim().split(/\s+/); return [k, { p: p.map(Number), zona }]; })));
// piezas sin enchufe propio
const SIN = [[/relé de (accesorios|contacto)/i, 'M10'], [/relé (de los alzavidrios|del desempañador|de neblineros|del neblinero|de las tomas|de luces de posición)|caja del panel|IG2/i, 'cajap'], [/^relé|fusible/i, 'cajam'], [/antena interior 1/i, 'M13'], [/embrague del compresor/i, 'E128'], [/caja de cambios/i, 'E101']];
const ZONA = { motor: 'GE102', tablero: 'M01', consola: 'M07', volante: 'M02-R', maletero: 'GF01', frente: 'GE103', estanque: 'F09', patente: 'F16', luneta: 'R06', guantera: 'M17', techo: 'F17', cajas: 'cajap', pedales: 'E139', caja: 'E101', ecu: 'E100', pilares: 'F05', asiento: 'F19', di: 'E126', dd: 'E127', ti: 'F14', td: 'F15', radiador: 'E141', escape: 'E116-1' };
const busca = cod => SITIO.has(cod) ? cod : [cod.replace(/-[A-Z]$/, ''), cod.replace(/-.*$/, ''), cod.replace(/[A-Z]$/, '')].find(x => SITIO.has(x));
// sitio de una pieza: { p, zona, cod }. texto: el punto que nombra la prueba, para saber cuál masa es
export function sitioDe(c, k, texto = '') {
  let cod;
  if (k.tipo === 'bateria') cod = 'bat';
  else if (k.tipo === 'fusible') cod = /panel/i.test(k.ubicacion || '') ? 'cajap' : 'cajam';
  else if (k.tipo === 'masa') { const de = t => (t.match(/G[EFMR]\d\d/g) || []).map(busca).find(Boolean); cod = de(texto) || de(k.nombre) || busca(ZONA[c.donde?.masa] || 'GE102'); }
  else if (k.conector) cod = (k.conector.match(/[A-Z]\d{2,3}[A-Z]?(-[A-Z0-9]+)?/g) || []).map(busca).find(Boolean);
  cod ||= SIN.find(([r]) => r.test(k.nombre))?.[1] || busca(ZONA[c.donde?.[k.id]] || 'M01');
  return { ...SITIO.get(cod), cod };
}
// por dónde pasa el arnés: nudos y tramos entre ellos
export const NUDOS = { mi: [1.12, .84, -.44], mc: [1.36, .90, -.12], md: [1.10, .86, .50], fi: [1.62, .74, -.46], fd: [1.62, .74, .48], paso: [.94, .76, -.46], panel: [.78, .74, -.60], t1: [.78, .84, -.36], t2: [.78, .84, .02], t3: [.78, .82, .46], con: [.58, .46, 0], pi: [.72, .30, -.70], pd: [.72, .30, .70],
  si: [-.10, .27, -.70], sd: [-.10, .27, .70], ci: [-.95, .38, -.64], cd: [-.95, .38, .64], ai: [-1.45, .72, -.64], ad: [-1.45, .72, .64], ti: [-1.32, 1.38, -.52], tg: [-1.60, 1.04, -.52], pc: [-1.68, .84, -.10], alto: [.55, 1.24, .62], tc: [.28, 1.42, .05], est: [-.72, .36, -.2], bajo: [.95, .42, .02], vi: [.72, .70, -.76], vd: [.72, .70, .76], zi: [-.42, .60, -.75], zd: [-.42, .60, .75], par: [-1.72, .50, -.40] };
export const TRAMOS = 'mi-mc mi-md mi-fi md-fd mc-bajo mi-paso paso-panel panel-t1 t1-t2 t2-t3 t2-con panel-pi t3-pd pi-si pd-sd si-ci sd-cd ci-ai cd-ad ai-ti ti-tg tg-pc sd-alto alto-tc ci-est pi-vi pd-vd si-zi sd-zd ai-par si-con mi-fi'.split(' ').map(x => x.split('-'));
// desde dónde se mira cada zona: [corrimiento de la cámara, punto de paso por fuera, qué se abre, transparente]
export const MIRA = {
  motor: { d: [.42, .62, 0], fuera: [3.1, 1.75, 0], abre: ['capo'] }, frente: { d: [.95, .35, 0], fuera: [3.3, 1.3, 0], ver: .35 }, abajo: { d: [.35, .75, -.9], fuera: [.6, 1.4, -3.1], ver: .12 }, rueda: { d: [.35, .32, 1.05], fuera: [0, 1.1, 3.1], lado: 1, ver: .3 },
  conductor: { d: [-.62, .30, -.06], fuera: [-.1, 1.35, -2.5], abre: ['puerta'], dentro: 1 }, acompanante: { d: [-.74, .34, -.34], fuera: [-.1, 1.35, -2.5], abre: ['puerta'], dentro: 1 }, techo: { d: [-.55, -.18, -.18], fuera: [-.1, 1.35, -2.5], abre: ['puerta'], dentro: 1 }, pilares: { d: [.25, .3, 1.15], fuera: [0, 1.3, 3.1], lado: 1, ver: .14 },
  puertas: { d: [.18, .28, 1.05], fuera: [0, 1.3, 3.1], lado: 1, ver: .14 }, atras: { d: [-1.0, .32, 0], fuera: [-3.2, 1.5, 0], ver: .3 },
};
