// Circuito en vivo: el mismo circuito tipo, dibujado para trabajar con él. Se mueven los mandos y se ve por
// dónde pasa la corriente; se toca un punto y el tester marca lo que debería haber ahí; se simula una falla,
// o se anota lo medido en el auto y la app propone el punto siguiente hasta dejar pocas sospechas.
// Los voltajes salen de conocimiento/simular.js. Nunca se muestran amperajes calculados: el único amperaje
// que aparece es el del fusible, y solo si lo da el manual del vehículo.
import { armar } from './diagrama.js';
import { COMPONENTES } from '../conocimiento/componentes.js';
import { FUSIBLES_CUCHILLA } from '../conocimiento/normas.js';
import { dibujoPieza } from './piezas.js';
import { lugarMasa } from '../conocimiento/autos/grand-i10-masas.js';
import { tablaPines, nombreColor, muestra, HEX } from './conector.js';
import { cfgDe, baseDe, estadoInicial, resolver, fallasDe, sospechosas, siguientePunto, nivel, escala, cortosDe, recorrido, mismoTramo, continuidad, lampara, sinLampara, noMedir } from '../conocimiento/simular.js';

// En el teléfono el dibujo se arma más junto para que el circuito entero quepa a lo ancho.
const AMPLIO = { H: 96, SLOT: 192, COL: 62, PIST: 15, M: 0, TEXTO: 150 }, JUNTO = { ...AMPLIO, COL: 46, PIST: 12 };
const recuerda = k => { try { return !!localStorage.getItem('taller_dibujo_' + k); } catch { return false; } };
let MED = AMPLIO; // medidas del dibujo que se está armando (se usan solo mientras se arma)
const H = AMPLIO.H, NS = 'http://www.w3.org/2000/svg';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => (Math.abs(v) < 0.05 ? 0 : v).toFixed(1).replace('.', ',');
const el = (n, at = {}, padre) => { const e = document.createElementNS(NS, n); for (const [k, v] of Object.entries(at)) e.setAttribute(k, v); padre?.append(e); return e; };
const txt = (g, s, x, y, cls) => { const t = el('text', { x, y, class: cls }, g); t.textContent = s; return t; };
const PIN = { entrada: 'entrada', salida: 'salida', '+': 'positivo', '-': 'negativo', masa: 'masa', C: 'entrada', alimentación: 'alimentación', salidas: 'salida', entradas: 'entrada', S1: 'salida 1', S2: 'salida 2', S3: 'salida 3', S4: 'salida 4', '5V': 'cable de 5 V', señal: 'cable de señal', '5V 1': 'alimentación, pista 1', '5V 2': 'alimentación, pista 2', 'señal 1': 'señal, pista 1', 'señal 2': 'señal, pista 2', 'masa 1': 'masa, pista 1', 'masa 2': 'masa, pista 2' };
const CORTO = { masa: '31', alimentación: '+30', contacto: '+15', salidas: 'OUT', entradas: 'IN', 'masa sensor': 'GND', señal: 'SIG', 'calef +': 'CAL+', 'calef -': 'CAL−', 'masa señal': 'GND', bomba: 'BOMBA', válvulas: 'VÁLV', testigo: 'TEST', 'sensor +': 'S+', 'sensor señal': 'SIG', 'CAN alto': 'CAN H', 'CAN bajo': 'CAN L', temp: 'TEMP', 'señal 1': 'SEÑ1', 'señal 2': 'SEÑ2', '5V 1': '5V', '5V 2': '5V', 'masa 1': 'GND', 'masa 2': 'GND', 'motor +': 'M+', 'motor -': 'M−' };
// en las piezas con pines conocidos la masa es la del computador, no la carrocería
const corto = (k, p) => k.corto?.[p] ? k.corto[p] : k.volt && p.startsWith('5V') ? k.volt : (k.pin || k.conector) && p === 'masa' ? 'GND' : CORTO[p] ?? p;

// "Relé del ventilador: borne 87"
function nombrePunto(c, ref) {
  const i = ref.indexOf('.'), k = c.componentes.find(x => x.id === ref.slice(0, i)), p = ref.slice(i + 1);
  const pin = ['rele', 'motor_partida', 'alternador'].includes(k.tipo) && p !== 'masa' ? 'borne ' + p : k.tipo === 'obd' ? 'pin ' + p : k.tipo === 'conmutador' && p === 'P' ? 'cable de retorno' : k.tipo === 'conmutador' && p !== 'C' ? 'salida ' + p : k.pin?.[p] ? `pin ${k.pin[p]}` : /^[A-D]?\d+$/.test(p) ? 'pin ' + p : PIN[p] || p;
  return `${k.nombre}: ${pin}`;
}
function renglones(s, max, tope = 3) {
  const out = []; let ln = '';
  for (const p of String(s).split(/ +/)) { if ((ln + ' ' + p).trim().length > max && ln) { out.push(ln); ln = p; } else ln = (ln + ' ' + p).trim(); }
  if (ln) out.push(ln);
  return out.length > tope ? [...out.slice(0, tope - 1), out.slice(tope - 1).join(' ').slice(0, max - 1) + '…'] : out;
}
// Rótulo de una pieza: código, nombre y caja del fusible. En angosto se parte en renglones cortos y el nombre
// de un módulo va dentro de su caja. `ancho` es lo que ocupa la pieza con su rótulo.
const MODULOS = ['modulo', 'computador', 'modulo_abs', 'nodo_can', 'obd'];
const largo = (s, n) => [...String(s)].reduce((t, c) => t + (/[mwMW]/.test(c) ? .92 : /[ilj.,·: ()]/.test(c) ? .34 : /[A-Z0-9Ñ]/.test(c) ? .66 : /[frt]/.test(c) ? .42 : .6), 0) * n;
function rotulo(k, angosto) {
  const real = k.tipo === 'fusible' && k.codigo && (k.reales?.length || !/^F\d+$/.test(k.codigo)), sinDato = /no lo identifica/.test(k.ubicacion || '');
  const rs = k.reales?.length > 1 ? k.reales.slice(0, 4).map(f => `${/^\d+$/.test(f.pos) ? 'N.º ' : ''}${f.pos}`.slice(0, 13) + (f.amp ? ` · ${String(f.amp).replace('.', ',')} A` : '')) : null;
  const amp = String(k.amperes).replace('.', ','), corto = angosto && k.puesto && !rs; // en el teléfono el puesto y los amperes van en su propia línea
  const cods = corto ? [`${k.puesto.n} · ${amp} A`, ...(k.puesto.mismo ? [] : renglones(k.codigo, 16, 2))] : rs || renglones(k.puesto && !k.puesto.mismo ? `${k.puesto.n} · ${k.codigo}` : k.codigo, 18, 2);
  if (!rs && !corto && k.amperes) cods[cods.length - 1] += ` · ${amp} A`;
  const w = 56 + (k.cols - 1) * MED.COL, dentro = angosto && MODULOS.includes(k.tipo) && k.cols > 1, bajo = angosto && !dentro && k.bajo;
  const max = angosto ? (dentro ? Math.floor((w - 12) / 6.6) : 11) : k.tipo === 'conmutador' ? 14 : k.caja ? 19 : 17;
  const ls = renglones(angosto ? String(k.nombre).replace(/cilindro (?=\d)/, 'cil.\u00a0') : k.nombre, max, dentro ? 3 : angosto ? 4 : 3);
  const lugar = k.ubicacion?.length > 27 ? k.ubicacion.replace(/ *\(.*\)/, '') : k.ubicacion; // el lugar completo se lee al tocar el fusible
  const ub = rs ? [] : k.puesto ? renglones(`${k.puesto.caja}: ${k.puesto.tapa}`, angosto ? 17 : max + 4, 2) : k.sitio ? k.sitio.map(t => angosto ? t.replace('Caja del', 'Caja') : t) : sinDato ? (angosto ? ['Ver la tapa', 'de la caja'] : ['Ver la tapa de la caja']) : k.tapa ? renglones('Tapa: ' + k.tapa, angosto ? 15 : max + 4, 3) : real && lugar ? renglones(lugar, angosto ? 14 : max + 6, 2) : [];
  const xr = k.caja ? w + 10 : k.tipo === 'bocina' || k.tipo === 'solenoide' ? 64 : 54;
  const tw = Math.max(...cods.map(t => largo(t, 14.5)), ...ls.map(t => largo(t, 13)), ...ub.map(t => largo(t, 12)));
  return { real, rs, cods, ls, ub, dentro, bajo, xr, ancho: dentro ? w + 4 : bajo ? Math.ceil(k.caja ? Math.max(w + 2, w / 2 + tw / 2 + 4) : 28 + Math.max(tw / 2, 24) + (tw > 68 ? 9 : 2)) : Math.ceil(xr + 6 + tw) };
}
// camino con esquinas redondeadas
function camino(pts, r = 9) {
  let d = `M${pts[0]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i - 1], [x, y] = pts[i], [x2, y2] = pts[i + 1], a = Math.hypot(x - x0, y - y0), b = Math.hypot(x2 - x, y2 - y), q = Math.min(r, a / 2, b / 2);
    if (!q) continue;
    d += ` L${x - (x - x0) / a * q},${y - (y - y0) / a * q} Q${x},${y} ${x + (x2 - x) / b * q},${y + (y2 - y) / b * q}`;
  }
  return d + ` L${pts[pts.length - 1]}`;
}

// ---------- símbolos ----------
const L = (g, x1, y1, x2, y2, cls = '') => el('line', { x1, y1, x2, y2, class: cls }, g);
// color de la luz encendida, el que tiene en el auto
const tonoLuz = (cid, k) => cid === 'luces_freno' || cid === 'toma_remolque' || /^t[id]$/.test(k.id) ? 'roja' : cid === 'intermitentes' || k.id === 'tes' ? 'ambar' : cid === 'retroceso' ? 'blanca' : '';
// pata: tramo de cable dentro de la pieza; toma el color de su pin
const pata = (g, k, p, x1, y1, x2, y2) => { (k.patas ||= []).push([p, L(g, x1, y1, x2, y2, 'v-pata')]); };
function simbolo(g, k, cid) {
  const h = H / 2, pin = lado => Object.keys(k.pines).find(p => k.pines[p].lado === lado);
  const patas = r => { if (k.caja) return; pata(g, k, pin('arriba'), 0, -h, 0, -r); pata(g, k, pin('abajo'), 0, r, 0, h); };
  switch (k.tipo) {
    case 'fusible': {
      patas(15);
      const a = parseFloat(String(k.amperes ?? '').replace(',', '.')), f = a <= 40 && FUSIBLES_CUCHILLA.find(x => x.amperes === a), hex = f?.hex || (a ? '#4a5560' : '#e9e9e5');
      const claro = [1, 3, 5].reduce((n, i, j) => n + parseInt(hex.slice(i, i + 2), 16) * [.299, .587, .114][j], 0) > 140;
      el('path', { d: 'M-17,-15 H17 V7 H10 V15 H4 V7 H-4 V15 H-10 V7 H-17 Z', class: 'fusible', style: `fill:${hex}` }, g);
      txt(g, a ? String(k.amperes).split(' ')[0] : 'F', 0, 2, 'v-amp').style.fill = claro ? '#161614' : '#fff';
      L(g, -21, 19, 21, -19, 'v-roto');
      break;
    }
    case 'interruptor':
      patas(14); el('circle', { cx: 0, cy: -14, r: 3.4, class: 'lleno' }, g); el('circle', { cx: 0, cy: 14, r: 3.4, class: 'lleno' }, g);
      L(g, 0, 14, 0, -13, 'v-palanca'); break;
    case 'ampolleta': case 'led':
      patas(16);
      if (k.tipo === 'ampolleta' && (cid === 'faros' || cid === 'neblineros')) { // haz de luz: bajo o recto
        const alta = /^a/.test(k.id);
        el('path', { d: alta ? 'M-15,-13 L-58,-20 V20 L-15,13 Z' : 'M-15,-13 L-56,-4 V34 L-15,13 Z', class: 'v-brillo haz' }, g);
      } else el('circle', { cx: 0, cy: 0, r: 25, class: 'v-brillo ' + tonoLuz(cid, k) }, g);
      el('circle', { cx: 0, cy: 0, r: 16, class: 'v-cuerpo ' + tonoLuz(cid, k) }, g); L(g, -11, -11, 11, 11); L(g, -11, 11, 11, -11); break;
    case 'motor': case 'motor_partida': case 'motor_limpia':
      if (k.tipo === 'motor') patas(18);
      el('circle', { cx: 0, cy: 0, r: 18, class: 'v-cuerpo' }, g);
      if (cid === 'electroventilador') { const a = el('g', { class: 'v-gira' }, g); for (let i = 0; i < 4; i++) el('path', { d: 'M0,0 C3,-7 10,-12 4,-15 C-3,-16 -4,-8 0,0', class: 'v-aspa', transform: `rotate(${i * 90})` }, a); el('circle', { cx: 0, cy: 0, r: 2.6, class: 'lleno' }, a); }
      else {
        txt(g, 'M', 0, 5.500, 'v-letra');
        const a = el('g', { class: 'v-gira' }, g); el('path', { d: 'M-12.500,-6 A14,14 0 0 1 6,-12.500 M12.500,6 A14,14 0 0 1 -6,12.500', class: 'v-giro' }, a);
        if (/^bom/.test(k.id)) el('path', { d: 'M-20,-9 l-12,9 12,9 z', class: 'v-flujo-b' }, g); // bomba: sentido del líquido
        if (k.tipo === 'motor_partida') { el('rect', { x: -47, y: -8, width: 20, height: 26, rx: 2, class: 'v-cuerpo' }, g); el('path', { d: 'M-37,-8 q7,3 0,6.500 q7,3 0,6.500 q7,3 0,6.500 q7,3 0,6.500', class: 'v-fina' }, g); }
      }
      break;
    case 'bocina':
      patas(15); el('rect', { x: -15, y: -15, width: 30, height: 30, rx: 4, class: 'v-cuerpo' }, g); el('path', { d: 'M-9,-4 h5 l7,-6 v20 l-7,-6 h-5 z', class: 'lleno' }, g);
      { const o = el('g', { class: 'v-onda' }, g); el('path', { d: 'M8,-6 q5,6 0,12 M20,-12 q10,12 0,24 M27,-16 q13,16 0,32' }, o); } break;
    case 'resistencia': case 'terminador':
      patas(20); el('path', { d: 'M0,-20 l8,4 -16,7 16,6 -16,6 16,6 -8,4 V20', class: 'v-res' }, g); break;
    case 'toma': patas(16); el('circle', { cx: 0, cy: 0, r: 16, class: 'v-cuerpo' }, g); el('circle', { cx: 0, cy: 0, r: 5, class: 'lleno' }, g); break;
    case 'sensor_rueda': patas(16); el('circle', { cx: 0, cy: 0, r: 16, class: 'v-cuerpo' }, g); el('path', { d: 'M-10,5 v-10 h5 v10 h5 v-10 h5 v10 h5', class: 'v-fina' }, g); break;
    case 'sensor_temperatura': patas(16); el('circle', { cx: 0, cy: 0, r: 16, class: 'v-cuerpo' }, g); el('path', { d: 'M-3,-10 a3,3 0 0 1 6,0 V3 a6,6 0 1 1 -6,0 z', class: 'v-fina' }, g); break;
    case 'solenoide': case 'bobina':
      patas(20); el('rect', { x: -14, y: -20, width: 28, height: 40, rx: 4, class: 'v-cuerpo' }, g); el('path', { d: 'M0,-20 V-15 q9,3 0,7.500 q9,3 0,7.500 q9,3 0,7.500 q9,3 0,7.500 V20', class: 'v-fina' }, g);
      if (k.tipo === 'bobina') el('path', { d: 'M22,-12 l-6,11 h7 l-5,12', class: 'v-chispa' }, g); else el('path', { d: 'M20,-8 v16 M25,-5 v10', class: 'v-onda' }, g); break;
    case 'sensor_map': el('path', { d: 'M-17,8 A17,17 0 0 1 17,8', class: 'v-fina' }, g); { const a = L(g, 0, 8, 0, -7, 'v-aguja'); k.mueve = e => a.setAttribute('transform', `rotate(${((e.giro ?? .5) - .5) * 150} 0 8)`); } break;
    case 'mariposa': el('path', { d: 'M-26,-15 H26 M-26,15 H26', class: 'v-fina' }, g); { const a = L(g, 0, -14, 0, 14, 'v-aguja'); k.mueve = e => a.setAttribute('transform', `rotate(${(e.giro ?? .1) * 85})`); } el('circle', { cx: 0, cy: 0, r: 3.4, class: 'lleno' }, g); break;
    case 'pedal': el('path', { d: 'M-24,16 H24', class: 'v-fina' }, g); { const a = L(g, -16, 15, 12, -14, 'v-aguja'); k.mueve = e => a.setAttribute('transform', `rotate(${(e.giro ?? 0) * 38} -16 15)`); } break;
    case 'sensor_hall': case 'sensor_inductivo': { el('rect', { x: -26, y: -7, width: 20, height: 14, rx: 2, class: 'v-cuerpo' }, g); const a = el('g', { transform: 'translate(12,0)' }, g), r = el('g', { class: 'v-rueda' }, a); el('path', { d: Array.from({ length: 8 }, (_, i) => { const t = i * Math.PI / 4, q = (r, d) => `${(Math.cos(t + d) * r).toFixed(1)},${(Math.sin(t + d) * r).toFixed(1)}`; return `${i ? 'L' : 'M'}${q(10, -.36)} L${q(14, -.2)} L${q(14, .2)} L${q(10, .36)}`; }).join(' ') + ' Z', class: 'v-fina' }, r); k.mueve = e => { r.classList.toggle('gira', !!e.gira); if (e.diente !== undefined) r.setAttribute('transform', `rotate(${e.diente ? 0 : 22.5})`); }; break; }
    case 'sensor_picado': el('circle', { cx: 0, cy: 0, r: 13, class: 'v-cuerpo' }, g); el('circle', { cx: 0, cy: 0, r: 5, class: 'v-fina' }, g); { const o = el('path', { d: 'M17,-9 l5,5 -5,4 5,5 M-17,-9 l-5,5 5,4 -5,5', class: 'v-golpe' }, g); k.mueve = e => { o.style.opacity = e.golpe ? 1 : 0; }; } break;
    case 'bobina_doble': for (const x of [-16, 16]) { el('rect', { x: x - 10, y: -16, width: 20, height: 26, rx: 3, class: 'v-cuerpo' }, g); el('path', { d: `M${x},-16 q8,3 0,6.500 q8,3 0,6.500 q8,3 0,6.500 q8,3 0,6.500`, class: 'v-fina' }, g); } el('path', { d: 'M0,-14 l-4,9 h6 l-4,9', class: 'v-chispa' }, g); break;
    case 'alternador': el('circle', { cx: 0, cy: 0, r: 20, class: 'v-cuerpo' }, g); txt(g, 'G', 0, 1, 'v-letra'); el('path', { d: 'M-7,10 q3.500,-5 7,0 t7,0', class: 'v-fina' }, g); break;
    default: patas(14); el('rect', { x: -14, y: -14, width: 28, height: 28, rx: 4, class: 'v-cuerpo' }, g);
  }
}
const px = col => 28 + col * MED.COL;
function caja(g, k, cid, dentro) {
  const w = 56 + (k.cols - 1) * MED.COL, mod = MODULOS.includes(k.tipo);
  el('rect', { x: 0, y: 8, width: w, height: H - 16, rx: 6, class: mod ? 'v-modulo' : 'v-caja' }, g);
  for (const [p, v] of Object.entries(k.pines)) {
    const x = px(v.col ?? 0), arriba = v.lado === 'arriba';
    pata(g, k, p, x, arriba ? 0 : H - 8, x, arriba ? 8 : H);
    if (k.pin?.[p] && k.tipo === 'conmutador') txt(g, k.pin[p], x + 7, arriba ? 24 : H - 15, 'v-pin num');
    else if (k.pin?.[p] && k.tipo === 'rele') { txt(g, k.pin[p], x + 7, arriba ? 1 : H + 5, 'v-pin num'); txt(g, p, x + 6, arriba ? 22 : H - 14, 'v-pin'); } // el pin de la base afuera, el borne adentro
    else if (k.pin?.[p]) { const cl = mod ? ' claro' : ''; txt(g, k.pin[p], x, arriba ? 24 : H - 13, 'v-pin medio num' + cl + (k.pin[p].length > 4 && k.cols > 1 ? ' largo' : '')); if (!dentro && corto(k, p) !== k.pin[p]) txt(g, corto(k, p), x, arriba ? 36 : H - 26, 'v-pin medio' + cl); } else if (k.tipo === 'conmutador' && k.conector && Object.values(k.pin || {}).length && /^[12]$/.test(p)) ; // contacto interno sin pin: un 1 suelto se leería como pin 1
    else if (!(k.tipo === 'motor_limpia' || k.tipo === 'motor_partida') || p !== 'masa') txt(g, corto(k, p), k.tipo === 'rele' || k.tipo === 'conmutador' ? x + 6 : x, arriba ? 22 : H - 14, `v-pin${mod ? ' claro' : ''}${mod && k.cols > 1 && corto(k, p).length > 5 ? ' largo' : ''}${k.tipo === 'rele' || k.tipo === 'conmutador' ? '' : ' medio'}`);
  }
  if (k.tipo === 'rele') {
    const a = px(0), b = px(1);
    pata(g, k, '86', a, 8, a, 32); el('rect', { x: a - 9, y: 32, width: 18, height: 32, rx: 2, class: 'v-bobina' }, g); L(g, a - 9, 58, a + 9, 38); pata(g, k, '85', a, 64, a, H - 8);
    const v = k.pines['30']?.lado === 'abajo'; pata(g, k, v ? '87' : '30', b, 8, b, 34); pata(g, k, v ? '30' : '87', b, 62, b, H - 8); el('circle', { cx: b, cy: 34, r: 3.200, class: 'lleno' }, g); el('circle', { cx: b, cy: 62, r: 3.200, class: 'lleno' }, g);
    const pal = L(g, b, 62, b, 36, v ? 'v-selector' : 'v-palanca'); L(g, a + 11, 48, b - 10, 48, 'v-punteada');
    if (v && k.pines['87a']) { // en reposo el 30 queda unido al 87a
      const c = px(2); pata(g, k, '87a', c, k.pines['87a'].lado === 'arriba' ? 8 : H - 8, c, 38); pata(g, k, '87a', c, 38, b + 25, 38); el('circle', { cx: b + 23, cy: 38, r: 3.200, class: 'lleno' }, g);
      pal.setAttribute('style', 'stroke:#1d1d1b'); k.selector = on => { pal.setAttribute('x2', on ? b : b + 21); pal.setAttribute('y2', on ? 36 : 40); };
    }
  } else if (k.tipo === 'conmutador') {
    const y0 = k.pines.C?.lado === 'abajo' ? H - 8 : 8, y1 = H - y0, s = y0 < y1 ? 1 : -1, xc = px(k.pines.C?.col ?? 0);
    pata(g, k, 'C', xc, y0, xc, y0 + 20 * s); el('circle', { cx: xc, cy: y0 + 22 * s, r: 3.200, class: 'lleno' }, g);
    const fin = {};
    for (const p of ['1', '2', '3', '4', 'P']) if (k.pines[p]) { const x = px(k.pines[p].col ?? 0), y = k.pines[p].lado === 'arriba' ? 8 : H - 8, t = y === 8 ? 1 : -1; pata(g, k, p, x, y, x, y + 20 * t); el('circle', { cx: x, cy: y + 22 * t, r: 3.200, class: 'lleno' }, g); fin[p] = [x, y + 22 * t]; }
    const pal = L(g, xc, y0 + 22 * s, xc, y1 - 22 * s, 'v-selector');
    k.selector = v => { const r = !v && fin.P, [x, y] = r || fin[v] || [(xc + w) / 2 + 8, H / 2]; pal.setAttribute('x2', x); pal.setAttribute('y2', y); const [a, b] = r ? fin['1'] : [xc, y0 + 22 * s]; pal.setAttribute('x1', a); pal.setAttribute('y1', b); };
  } else if (mod) {
    if (dentro || k.cols === 1 && Object.keys(k.pines).length > 1) return w; // en su lugar va el nombre, o no cabe entre los pines
    const cx = w / 2; el('path', { d: k.tipo === 'obd' ? `M${cx - 20},${H / 2 - 9} h40 l-4,18 h-32 z` : `M${cx - 10},${H / 2 - 10} h20 v20 h-20 z M${cx - 5},${H / 2 - 10} v-4 M${cx + 5},${H / 2 - 10} v-4 M${cx - 5},${H / 2 + 10} v4 M${cx + 5},${H / 2 + 10} v4`, class: 'v-chip' }, g);
  } else if (['sonda_o2', 'sensor_5v'].includes(k.tipo)) el('path', { d: `M${(k.pin && k.tipo === 'sonda_o2' ? w - 40 : w / 2) - 16},${k.pin && k.tipo === 'sonda_o2' ? 34 : H / 2 + (k.pin ? 19 : 5)} q8,-18 16,-4 t16,-4`, class: 'v-fina' }, g);
  else { const ab = Object.values(k.pines).some(v => v.lado === 'abajo'), ar = Object.values(k.pines).some(v => v.lado === 'arriba'); simbolo(el('g', { transform: `translate(${w / 2},${H / 2 + (!k.pin || ab === ar ? 0 : ab ? -14 : 16)})` }, g), k, cid); }
  return w;
}

// Camino de una falla: la pieza del código, de dónde le llega el positivo, por dónde vuelve a masa y el módulo que la
// maneja con su propia alimentación. Nada si es casi todo el circuito.
function caminoFalla(c, culpa) {
  const X = c.conexiones, com = r => r.slice(0, r.indexOf('.')), tipo = id => c.componentes.find(k => k.id === id)?.tipo, mod = cfgDe(c).mod || {}, xs = new Set(), ks = new Set(c.componentes.filter(k => ['bateria', 'masa'].includes(k.tipo)).map(k => k.id));
  const esMod = id => ['modulo', 'computador', 'modulo_abs'].includes(tipo(id)), pone = (i, otro) => { xs.add(i); sube(otro); };
  const vive = id => { const m = mod[id], pines = m ? [m.alim, m.masa].flat().map(String) : ['alimentación', 'contacto', 'masa']; X.forEach((x, i) => { for (const [a, b] of [[x.desde, x.hasta], [x.hasta, x.desde]]) if (com(a) === id && pines.includes(a.slice(id.length + 1))) pone(i, com(b)); }); };
  function sube(id) {
    if (ks.has(id)) return; ks.add(id);
    if (esMod(id)) { vive(id); return; }
    X.forEach((x, i) => { const d = com(x.desde), h = com(x.hasta); if (h === id) pone(i, d); else if (d === id && tipo(id) !== 'fusible' && (tipo(h) === 'masa' || esMod(h))) pone(i, h); });
  }
  ks.add(culpa.comp);
  X.forEach((x, i) => { for (const [a, b] of [[x.desde, x.hasta], [x.hasta, x.desde]]) if (esMod(culpa.comp) ? a === culpa.ref : com(a) === culpa.comp) pone(i, com(b)); });
  if (esMod(culpa.comp)) vive(culpa.comp);
  if (culpa.f?.cable !== undefined) { const x = X[culpa.f.cable]; xs.add(culpa.f.cable); sube(com(x.desde)); sube(com(x.hasta)); }
  X.forEach((x, i) => { if (['bateria', 'masa'].includes(tipo(com(x.desde))) && ['bateria', 'masa'].includes(tipo(com(x.hasta)))) xs.add(i); });
  return ks.size > c.componentes.length - 2 ? null : { xs: [...xs].sort((a, b) => a - b), ks };
}

// hasta dónde llega el dibujo a la derecha
const orilla = (mod, angosto) => Math.max(...mod.comps.map(k => k.x + (angosto ? rotulo(k, true).ancho : k.caja ? 56 + (k.cols - 1) * MED.COL + MED.TEXTO + 14 : Math.max(MED.SLOT, k.tipo === 'fusible' ? rotulo(k, false).ancho : 0) + 4)), ...mod.cables.flatMap(w => w.pts.map(p => p[0] + 14)));
// Si el circuito es más ancho que la pantalla, baja piezas de fila hasta que quepa: hacia abajo se desliza con el dedo sin perder el hilo.
// Prueba de a una pieza, de las filas que se pasan, y se queda con la que más angosta el dibujo.
const YA = new Map();
function acomodar(c, op, angosto, cabe) {
  const arma = baja => { const m = armar([c], null, { ...op, baja, cabe }); m.W = orilla(m, angosto); m.filas = Math.max(...m.comps.map(k => k.rango)); m.nota = Math.max(m.W, cabe) + m.comps.reduce((t, k) => t + Math.max(0, k.x + 60 - cabe), 0) * .06; return m; };
  const clave = `${c.id}|${c.componentes.length}|${angosto}|${Math.round(cabe / 40)}`;
  if (YA.has(clave)) return arma(YA.get(clave));
  let baja = {}, m = arma(baja), salto = 1; const fin = performance.now() + 500;
  for (let n = 0; n < 14 && m.W > cabe && performance.now() < fin; n++) {
    const orden = [...m.comps].sort((a, b) => b.x - a.x), tope = m.filas; let mejor = null;
    // cada pieza sola, y la mitad derecha de cada fila
    const pruebas = orden.map(k => [k]);
    for (let r = 1; r <= tope; r++) { const f = orden.filter(k => k.rango === r); if (f.length > 2) for (const d of [2, 3]) pruebas.push(f.slice(0, Math.ceil(f.length / d))); }
    for (const p of pruebas) {
      if (performance.now() > fin) break;
      const b = { ...baja }; for (const k of p) b[k.id] = (b[k.id] || 0) + salto;
      const q = arma(b), nota = q.nota + (q.filas - m.filas) * 26 + p.length;
      if (!mejor || nota < mejor.nota) mejor = { nota, b, q };
    }
    if (!mejor || mejor.q.nota >= m.nota - 4) { if (salto === 2) break; salto = 2; continue; } // de a una fila ya no mejora: prueba de a dos
    salto = 1; baja = mejor.b; m = mejor.q;
  }
  YA.set(clave, baja); return m;
}

export function crearVivo(cont, c, op = {}) {
  const angosto = op.angosto ?? (cont.clientWidth > 0 && cont.clientWidth < 620);
  MED = angosto ? JUNTO : AMPLIO;
  const cfg = cfgDe(c), base = baseDe(c), conColor = c.conexiones.some(x => x.cod), culpa = op.culpa, bat = c.componentes.find(k => k.tipo === 'bateria').id, idMasa = c.componentes.find(k => k.tipo === 'masa').id;
  const parte = culpa && caminoFalla(c, culpa), solo = !op.completo && op.modo !== 'guia' && parte; // al abrir un código se dibuja solo su camino
  const conTierra = c.conexiones.some(x => x.tierra || x.cuerpo), pieMasa = conTierra ? 14 : 0;
  const mod = acomodar(solo ? { ...c, componentes: c.componentes.filter(k => solo.ks.has(k.id)), conexiones: solo.xs.map(i => c.conexiones[i]) } : c, { vivo: true, medidas: MED, aire: conColor ? 24 : 0, pieMasa, ...(angosto ? { inicio: 58, ancho: k => rotulo(k, true).ancho } : { holgura: k => k.tipo === 'fusible' ? rotulo(k, false).ancho : 0 }) }, angosto, (op.cabe || cont.clientWidth || 900) / .74 - 6), { comps, cables, xBat, yBat, yBus } = mod;
  if (solo) for (const w of cables) for (const r of w.refs) r.k = solo.xs[r.k];
  const refDe = (gid, p) => (gid === 'BAT' ? bat : gid === 'MASA' ? idMasa : gid.slice(2)) + '.' + p;
  const FALLAS = fallasDe(c), PULSO = new Set(cfg.pulso || []);
  const st = { e: { ...estadoInicial(c), ...culpa?.estado }, falla: culpa?.f || null, punto: culpa?.ref || null, colores: recuerda('color'), negra: null, poneNegra: false, modo: 'medir', util: 'volt', pinza: '-', guia: null, voltios: false, paso: 0 };
  let sol = null, lee = null, ruta = [], CORTOS = null, aMasa = new Set(); // aMasa: puntos unidos a la masa por cables y contactos cerrados

  // ---------- hoja ----------
  const x0 = angosto ? 6 : -6, y0 = 12, derecha = orilla(mod, angosto);
  const abajo = Math.max(...comps.map(k => k.y + H + 44 + pieMasa + (k.bajo && angosto ? (c.real ? 25 : 14) + rotulo(k, true).ls.length * 14 : 0))), W = derecha - x0, A = abajo - y0;
  const svg = el('svg', { viewBox: `${x0} ${y0} ${W} ${A}`, class: 'vivo-svg', role: 'group', 'aria-label': 'Circuito en vivo: ' + c.nombre });
  const capaC = el('g', {}, svg), capaT = el('g', {}, svg), capaK = el('g', {}, svg), capaV = el('g', { class: 'v-voltios' }, svg);
  const puntaN = el('g', { class: 'v-punta negra', style: 'display:none' }, svg);
  el('circle', { cx: 0, cy: 0, r: 12, class: 'anillo' }, puntaN); el('path', { d: 'M-3,-3 L-20,-20 l-9,-4 4,9 17,17 z', class: 'mango' }, puntaN); el('circle', { cx: 0, cy: 0, r: 4.500, class: 'pto' }, puntaN);
  const punta = el('g', { class: 'v-punta', style: 'display:none' }, svg);
  el('circle', { cx: 0, cy: 0, r: 15, class: 'anillo' }, punta); el('path', { d: 'M3,-3 L20,-20 l9,-4 -4,9 -17,17 z', class: 'mango' }, punta); el('circle', { cx: 0, cy: 0, r: 4.500, class: 'pto' }, punta);
  const lec = el('g', { class: 'v-lec' }, punta), lecR = el('rect', { x: 0, y: -13, width: 58, height: 26, rx: 4 }, lec); const lecT = txt(lec, '', 29, 5.500, ''); // la lectura, junto a la punta
  const lectura = (ref, v) => { lec.style.display = v === null ? 'none' : ''; if (v === null) return; const s = typeof v === 'string' ? v : num(v) + ' V', an = Math.max(58, s.length * 8 + 14); lecT.textContent = s; lecT.setAttribute('x', an / 2); lecR.setAttribute('width', an); const x = puntos[ref][0]; lec.setAttribute('transform', `translate(${x + an + 22 > derecha ? -an - 18 : 18},14)`); };

  // barra de positivo
  const xs = cables.filter(w => w.f.de[0] === 'BAT' && w.pts.length > 2).map(w => w.pts[2][0]);
  const barra = el('path', { d: `M${xBat},${yBat - 30} V${yBus} H${Math.max(xBat, ...xs)}`, class: 'v-barra' }, capaC);
  txt(capaC, '+12 V', xBat + 8, yBus - 9, 'v-riel');
  const tierra = (g, x, y) => { const t = el('g', { class: 'v-tierra', transform: `translate(${x},${y})` }, g); L(t, -13, 0, 13, 0); L(t, -8, 5, 8, 5); L(t, -3, 10, 3, 10); return t; };

  const hilos = cables.map(w => {
    if (!w.pts.length || w.neg) return null;
    const g = el('g', { class: 'v-hilo', 'data-rol': w.rol, 'data-ref': w.f.masa ? refDe(...w.f.de) : refDe(w.a, w.pa), 'data-i': w.refs[0].k }, capaC);
    // desde la batería: el tramo común ya lo dibuja la barra
    const pts = w.f.de[0] === 'BAT' && w.pts.length > 2 ? w.pts.slice(2) : w.pts, d = camino(pts);
    el('path', { d, class: 'v-borde' }, g); el('path', { d, class: 'v-linea' }, g);
    if (w.datos?.color) { const c1 = HEX[w.datos.color], clara = [1, 3, 5].reduce((t, i) => t + parseInt(c1.slice(i, i + 2), 16), 0) > 430; g.style.setProperty('--cable', c1); g.style.setProperty('--franja', HEX[w.datos.franja] || c1); g.style.setProperty('--corre', clara ? '#161614' : '#fff'); g.dataset.color = 1; el('path', { d, class: 'v-real-c' }, g); if (w.datos.franja) el('path', { d, class: 'v-real-f' }, g); }
    const fl = el('path', { d, class: 'v-flujo' }, g); el('path', { d, class: 'v-toque' }, g);
    if (w.tierra) { tierra(g, ...w.pts[1]); if (w.tierraEn) txt(g, w.tierraEn, w.pts[1][0], w.pts[1][1] + (w.datos?.cod ? 44 : 24), 'v-gnd'); }
    if (w.f.de[0] === 'BAT' && w.pts.length > 2) {
      el('circle', { cx: pts[0][0], cy: yBus, r: 4.500, class: 'v-nodo' }, g);
      if (cfg.contacto?.includes(w.b.slice(2))) { const t = el('g', { class: 'v-llave', transform: `translate(${pts[0][0]},${yBus + 21})` }, capaC); el('rect', { x: -14, y: -9, width: 28, height: 18, rx: 3 }, t); txt(t, '15', 0, 4.500, 'v-15'); }
    }
    if (culpa && [w.a, w.b].includes('0:' + culpa.comp)) g.classList.add('de-culpa');
    if (culpa && (refDe(w.a, w.pa) === culpa.ref || refDe(w.b, w.pb) === culpa.ref)) g.classList.add('culpa');
    return { g, w, fl, inverso: w.f.de[0] !== w.a, fijas: ['de-culpa', 'culpa'].filter(x => g.classList.contains(x)).join(' ') };
  });
  // empalmes: donde una red se reparte
  const redes = new Map();
  for (const h of hilos) if (h && !h.w.tierra && h.w.f.de[0] !== 'BAT') { const k = h.w.f.de.join('.'); (redes.get(k) || redes.set(k, []).get(k)).push(h.w); }
  for (const ws of redes.values()) if (ws.length > 1) {
    const ys = [...new Set(ws.flatMap(w => w.pts.slice(1).map(p => p[0])))].sort((a, b) => a - b), yy = ws[0].pts[1]?.[1], sx = ws[0].pts[0][0];
    const min = Math.min(sx, ...ys), max = Math.max(sx, ...ys);
    for (const w of ws) { const x = w.pts[2]?.[0] ?? sx; if ((x > min && x < max) || x === sx) el('circle', { cx: x, cy: yy, r: 4.500, class: 'v-nodo' }, capaC); }
    if (sx > min && sx < max) el('circle', { cx: sx, cy: yy, r: 4.500, class: 'v-nodo' }, capaC);
  }

  // batería
  const gb = el('g', { class: 'v-comp', 'data-comp': bat, tabindex: 0, role: 'button', 'aria-label': 'Batería' }, capaK);
  el('rect', { x: xBat - 22, y: yBat - 24, width: 60, height: 48, rx: 5, class: 'v-bateria' }, gb); el('rect', { x: xBat - 7, y: yBat - 31, width: 14, height: 8, class: 'v-borne-mas' }, gb); el('rect', { x: xBat + 16, y: yBat - 31, width: 14, height: 8, class: 'v-borne-menos' }, gb);
  txt(gb, '+', xBat, yBat - 6, 'v-sig mas'); txt(gb, '−', xBat + 23, yBat - 6, 'v-sig'); txt(gb, '12 V', xBat + 8, yBat + 15, 'v-sig medio');
  const xN = xBat + 23; el('path', { d: `M${xN},${yBat + 24} V${yBat + 38}`, class: 'v-neg' }, gb); tierra(gb, xN, yBat + 38);

  // componentes
  // el color de cada cable, donde llega a la pieza. Si dos llegan al mismo pin, el segundo lo lleva donde sale.
  const etiquetaColor = (cod, color, franja, x, y, duda) => { const g = el('g', { class: 'v-tag' + (duda ? ' duda' : ''), transform: `translate(${x},${y})` }, capaT), an = cod.length > 5 ? 54 : cod.length > 4 ? 45 : cod.length > 3 ? 42 : cod.length > 1 ? 37 : 28; el('rect', { x: -an / 2, y: -8, width: an, height: 16, rx: 3, class: 'fondo' }, g); el('rect', { x: -an / 2 + 1, y: -7, width: 9, height: 14, style: `fill:${HEX[color]}` }, g); if (franja) el('rect', { x: -an / 2 + 4, y: -7, width: 3, height: 14, style: `fill:${HEX[franja]}` }, g); const t = txt(g, cod, 5, 4, ''); if (cod.length > 4) { t.setAttribute('textLength', cod.length > 5 ? 38 : 31); t.setAttribute('lengthAdjust', 'spacingAndGlyphs'); } };
  if (conColor) { const ya = new Set(); for (const h of hilos) { const w = h?.w, q = w?.datos; if (!q?.cod) continue; const f = w.pts[w.pts.length - 1], k = f.join(), i = w.pts[0], sube = w.pts.length > 1 && f[1] < w.pts[w.pts.length - 2][1]; const en = w.tierra ? [i[0], i[1] + 34] : ya.has(k) ? [i[0], i[1] + 11] : [f[0], f[1] + (sube ? 13 : comps.some(k => k.tipo === 'rele' && k.pin && k.id === w.f.a[0].slice(2)) ? -21 : -12)]; ya.add(k); etiquetaColor(q.cod, q.color, q.franja, ...en, q.resp === 'no'); } }
  const nodos = { [bat]: { g: gb } }, puntos = { [bat + '.+']: [xBat, yBat - 31], [bat + '.-']: [xN, yBat + 30] };
  for (const k of comps) {
    const g = el('g', { class: `v-comp t-${k.tipo}${PULSO.has(k.id) ? ' pulsa' : ''}`, 'data-comp': k.id, transform: `translate(${k.x},${k.y})`, tabindex: 0, role: 'button', 'aria-label': k.nombre }, capaK);
    const r = rotulo(k, angosto), { xr } = r, s = el('g', { class: 'v-simb' }, g);
    if (k.caja) { const w = caja(s, k, base, r.dentro); el('rect', { x: 0, y: 0, width: r.dentro ? w : w + 8, height: H, class: 'v-hit' }, g); }
    else { s.setAttribute('transform', `translate(28,${H / 2})`); simbolo(s, k, base); el('rect', { x: -2, y: 6, width: angosto ? r.ancho : Math.max(MED.SLOT, k.tipo === 'fusible' ? r.ancho : 0) - 14, height: H - 12, class: 'v-hit' }, g); }
    // el manual puede dar un fusible por lado o por versión: se escribe cada uno en su línea
    if (r.dentro) { const x = (56 + (k.cols - 1) * MED.COL) / 2; r.ls.forEach((t, i) => txt(g, t, x, H / 2 + 4.500 + (i - (r.ls.length - 1) / 2) * 14, 'v-nom dentro')); }
    else if (r.bajo) {
      const x = k.caja ? (56 + (k.cols - 1) * MED.COL) / 2 : 28; let y = H + (Object.values(k.pines).some(v => v.lado === 'abajo') ? (c.real ? 51 : 40) + pieMasa : 10);
      r.cods.forEach(t => txt(g, t, x, y += 14, (r.real ? 'v-cod real' : 'v-cod') + ' centro')); r.ls.forEach(t => txt(g, t, x, y += 14, 'v-nom centro'));
    } else {
      let y = H / 2 - (r.cods.length * 14.500 + r.ls.length * 14 + r.ub.length * 12) / 2 + 11;
      r.cods.forEach((t, i) => txt(g, t, xr, y += i ? 14.500 : 0, r.real ? 'v-cod real' : 'v-cod'));
      if (r.rs && k.tipo === 'fusible') el('path', { d: 'M46,31 h4 v34 h-4', class: 'v-llaveta' }, g);
      r.ls.forEach(t => txt(g, t, xr, y += 14, 'v-nom')); r.ub.forEach((t, i) => txt(g, t, xr, y += i ? 12 : 13.500, 'v-ub'));
    }
    if (k.pin && !k.caja) for (const [p, v] of Object.entries(k.pines)) if (k.pin[p]) txt(g, k.pin[p], 35, v.lado === 'arriba' ? 16 : H - 8, 'v-pin num');
    if (culpa?.comp === k.id) { const w = k.caja ? 56 + (k.cols - 1) * MED.COL : 56, an = culpa.cod.length * 9 + 12, q = el('g', { class: 'v-sello', transform: `translate(${k.caja ? `${Math.max(an / 2, Math.min(200, w - an / 2 + 14, x0 + W - an / 2 - 3 - k.x))},${H - 8}` : r.bajo ? `${an / 2 + 40},${H / 2}` : `${Math.min(an / 2 + 50, x0 + W - an / 2 - 3 - k.x)},${H / 2 - 38}`})` }, g); g.classList.add('culpa'); s.prepend(el('rect', { x: k.caja ? -7 : -28, y: k.caja ? 1 : -H / 2 + 8, width: k.caja ? w + 14 : 56, height: H - (k.caja ? 2 : 16), rx: 10, class: 'v-halo' })); el('rect', { x: -an / 2, y: -11, width: an, height: 22, rx: 4 }, q); txt(q, culpa.cod, 0, 5, ''); }
    nodos[k.id] = { g, k };
    for (const [p, v] of Object.entries(k.pines)) puntos[k.id + '.' + p] = [k.x + (k.caja ? px(v.col ?? 0) : 28), v.lado === 'arriba' ? k.y : k.y + H];
  }
  const etqs = Object.entries(puntos).filter(([r]) => r !== bat + '.-').map(([ref, [x, y]]) => { const g = el('g', { transform: `translate(${x},${y})` }, capaV); el('rect', { x: -17, y: -8.500, width: 34, height: 17, rx: 3 }, g); return { ref, g, t: txt(g, '', 0, 4.500, 'v-volt') }; });

  // ---------- interfaz ----------
  const ctl = k => k.pos
    ? `<div class="v-seg" role="group">${k.pos.map(([v, t]) => `<button type="button" data-ctl="${esc(k.id)}" data-v="${esc(v)}">${esc(t)}</button>`).join('')}</div>`
    : `<button type="button" class="v-sw" role="switch" data-ctl="${esc(k.id)}"><i></i>${esc(k.txt)}</button>`;
  cont.className = W > 780 ? 'vivo ancho' : 'vivo'; // un circuito largo ocupa toda la fila, con el tester debajo
  cont.innerHTML = `${culpa?.f ? `<div class="v-culpa" role="group" aria-label="Ver el circuito"><button type="button" data-culpa="mal">Con la falla</button><button type="button" data-culpa="bien">Como debe estar</button></div>` : ''}${cfg.controles.length ? `<div class="v-mandos" aria-label="Mandos del circuito">${cfg.controles.map(ctl).join('')}</div>` : ''}
    <div class="v-hoja">${parte ? `<p class="v-solo"><span>${solo ? '<b>Camino de la falla</b>' : '<b>Circuito completo</b>'}${solo ? parte.ks.size - 2 : c.componentes.length - 2} de ${c.componentes.length - 2} piezas</span><button type="button" class="boton chico" data-solo>${solo ? 'Ver completo' : 'Ver solo la falla'}</button></p>` : ''}<div class="v-scroll"></div><div class="v-mapa" aria-hidden="true" hidden></div>
      <div class="v-pie"><p class="v-ley"><span><i class="pos"></i>Con 12 V</span>${cfg.cincoV || cfg.senal || c.id === 'red_can' || c.id === 'sonda_oxigeno' || c.id === 'abs' ? '<span><i class="sen"></i>Señal</span>' : baseDe(c) === 'ventilador_interior' || c.id.endsWith('_ventilador') ? '<span><i class="sen"></i>Voltaje reducido</span>' : ''}<span><i class="mas"></i>Masa</span><span><i class="sin"></i>Sin corriente</span>${conTierra ? `<span class="v-masas">${esc(c.componentes.find(k => k.tipo === 'masa').nombre)}</span>` : ''}</p>
      <div class="v-herr">${conColor ? '<button type="button" class="ancho-b" data-z="c" aria-pressed="false" title="Pintar cada cable con su color real">Color real</button>' : ''}<button type="button" data-z="v" aria-pressed="false" title="Mostrar los voltajes">V</button><button type="button" data-z="-" aria-label="Alejar">−</button><button type="button" data-z="+" aria-label="Acercar">+</button><button type="button" data-z="t" aria-label="Pantalla completa" title="Pantalla completa">⛶</button></div></div></div>
    <div class="v-panel"><div class="v-tabs" role="tablist">${[['medir', 'Tester'], ['ruta', 'Recorrido'], ['guia', 'Buscar falla'], ['fallas', 'Simular falla']].map(([k, t]) => `<button type="button" role="tab" data-modo="${k}">${t}</button>`).join('')}</div><div class="v-cuerpo" aria-live="polite"></div></div>`;
  const sc = cont.querySelector('.v-scroll'), cuerpo = cont.querySelector('.v-cuerpo'); sc.append(svg);
  // el circuito completo en chico, cuando no cabe: muestra qué trabaja fuera de la vista y lleva ahí al tocarlo
  const mapa = cont.querySelector('.v-mapa'), mm = el('svg', { viewBox: `${x0} ${y0} ${W} ${A}` }, mapa);
  el('path', { d: barra.getAttribute('d'), class: 'pos' }, mm); const mHilos = hilos.map(h => h && el('path', { d: h.fl.getAttribute('d') }, mm));
  el('rect', { x: xBat - 22, y: yBat - 24, width: 60, height: 48, rx: 6 }, mm); const mPiezas = comps.map(k => [k.id, k.caja ? el('rect', { x: k.x, y: k.y + 8, width: 56 + (k.cols - 1) * MED.COL, height: H - 16, rx: 8 }, mm) : el('circle', { cx: k.x + 28, cy: k.y + H / 2, r: 21 }, mm)]);
  const marco = el('rect', { class: 'marco', rx: 8 }, mm);
  const enMapa = () => { const cabe = W * esc1 <= sc.clientWidth + 12; if (mapa.hidden !== cabe) mapa.hidden = cabe; if (cabe) return; marco.setAttribute('x', x0 + sc.scrollLeft / esc1 + 5); marco.setAttribute('width', Math.min(W, sc.clientWidth / esc1) - 10); marco.setAttribute('y', y0 + sc.scrollTop / esc1 + 5); marco.setAttribute('height', Math.min(A, sc.clientHeight / esc1) - 10); };
  const irMapa = ev => { const r = mm.getBoundingClientRect(); sc.scrollLeft = (ev.clientX - r.left) / r.width * W * esc1 - sc.clientWidth / 2; sc.scrollTop = (ev.clientY - r.top) / r.height * A * esc1 - sc.clientHeight / 2; };
  mapa.addEventListener('pointerdown', ev => { mapa.setPointerCapture(ev.pointerId); irMapa(ev); }); mapa.addEventListener('pointermove', ev => { if (ev.buttons) irMapa(ev); }); sc.addEventListener('scroll', enMapa, { passive: true });

  let esc1 = 1;
  // ---------- pintar ----------
  function resolverYPintar() {
    sol = resolver(c, st.e, st.falla);
    // continuidad: la batería está desconectada, y el dibujo también
    const quemados = [...sol.quemados], apagada = st.modo === 'medir' && st.util === 'cont';
    if (apagada) sol = resolver(c, { ...st.e, alt: 0 }, st.falla, { apagada: true, quemados });
    lee = st.punto && st.modo === 'medir' ? herramienta(quemados) : null; cont.classList.toggle('sin-bat', apagada);
    aMasa = new Set([bat + '.-']); for (let n = -1; n !== aMasa.size;) { n = aMasa.size; for (const [a, b, o] of sol.R) if (o <= .06 && aMasa.has(a) !== aMasa.has(b)) { aMasa.add(a); aMasa.add(b); } }
    const { V, I, activo } = sol, tono = {}; // tono: color de cada pin, el del cable que llega a él
    for (const h of hilos) {
      if (!h) continue;
      const i = h.w.refs[0].k, x = c.conexiones[i], corta = st.falla?.cable === i && st.falla.tipo === 'abierta';
      const v = corta ? V[x.desde] : Math.max(V[x.desde], V[x.hasta]), fluye = Math.abs(I[i]) > 0.02;
      const t = color(x.desde, v, V, h.w.f.masa || fluye || /masa/.test(x.desde + x.hasta));
      if (!corta) tono[x.desde] = tono[x.hasta] = t + (h.w.rol === 'mando' ? (fluye ? '' : ' fina') : fluye ? (h.w.rol === 'potencia' ? ' gruesa' : ' media') : '');
      h.g.setAttribute('class', `v-hilo ${h.fijas} ${t}${fluye ? ' fluye' : ''}${corta ? ' cortado' : ''}${st.falla?.cable === i && st.falla.tipo !== 'abierta' ? ' malo' : ''}`);
      h.g.dataset.cx = i;
      h.fl.classList.toggle('inv', (I[i] < 0) !== h.inverso);
    }
    for (const [id, n] of Object.entries(nodos)) {
      const a = activo[id] || 0, k = n.k; if (!k) { n.g.classList.toggle('mal', st.falla?.tipo === 'descargada'); continue; }
      n.g.classList.toggle('on', k.tipo === 'conmutador' ? !!a : a > 0.55); n.g.classList.toggle('debil', a > 0.08 && a <= 0.55); n.g.classList.toggle('mal', st.falla?.comp === id || sol.quemados.has(id));
      if (a > .08) n.g.style.setProperty('--vuelta', (.62 / Math.min(1, a) ** 1.6).toFixed(2) + 's'); // el motor gira según el voltaje que recibe
      k.selector?.(a);
      for (const [p, l] of k.patas || []) { const r = id + '.' + p; if (r in V) l.setAttribute('class', 'v-pata ' + (tono[r] || color(r, V[r], V, /masa/.test(p)))); }
    }
    hilos.forEach((h, i) => h && mHilos[i].setAttribute('class', ['pos', 'sen', 'mas', 'cortado'].filter(x => h.g.classList.contains(x)).join(' ') + (h.g.classList.contains('fluye') ? ' fluye' : '')));
    for (const [id, m] of mPiezas) m.setAttribute('class', nodos[id].g.classList.contains('mal') ? 'mal' : nodos[id].g.classList.contains('on') && !/^(fusible|interruptor|conmutador|rele)$/.test(nodos[id].k.tipo) ? 'on' : '');
    for (const q of etqs) { const v = V[q.ref]; q.t.textContent = num(v); q.g.setAttribute('class', v > 7 ? 'pos' : v > 1 ? 'sen' : ''); }
    svg.classList.toggle('con-color', st.colores); cont.querySelector('[data-z="c"]')?.setAttribute('aria-pressed', st.colores); for (const k of comps) k.mueve?.(st.e);
    cont.querySelectorAll('[data-culpa]').forEach(b => { const si = !!st.falla === (b.dataset.culpa === 'mal'); b.classList.toggle('si', si); b.setAttribute('aria-pressed', si); });
    svg.classList.toggle('con-voltios', st.voltios); cont.querySelector('[data-z="v"]').setAttribute('aria-pressed', st.voltios);
    cont.querySelectorAll('[data-ctl]').forEach(b => { const v = st.e[b.dataset.ctl]; if (b.dataset.v !== undefined) { b.classList.toggle('si', String(v) === b.dataset.v); b.setAttribute('aria-pressed', String(v) === b.dataset.v); } else b.setAttribute('aria-checked', !!v); });
    cont.querySelectorAll('[data-modo]').forEach(b => { b.classList.toggle('si', b.dataset.modo === st.modo); b.setAttribute('aria-selected', b.dataset.modo === st.modo); });
    const p = st.punto && puntos[st.punto]; punta.style.display = p ? '' : 'none'; if (p) { punta.setAttribute('transform', `translate(${p})`); lectura(st.punto, st.modo === 'guia' ? null : lee ? lee.corto : sol.V[st.punto] - (st.negra && st.modo === 'medir' ? sol.V[st.negra] : 0)); }
    const q = st.negra && st.modo === 'medir' && st.util !== 'lamp' && puntos[st.negra]; puntaN.style.display = q ? '' : 'none'; if (q) puntaN.setAttribute('transform', `translate(${q})`);
    svg.classList.toggle('en-ruta', st.modo === 'ruta'); cont.classList.toggle('pone-negra', st.poneNegra); cont.classList.toggle('corta', st.modo === 'ruta' || st.modo === 'guia');
    if (st.modo === 'ruta') { ruta = recorrido(c, st.e); st.paso = Math.min(st.paso, Math.max(0, ruta.length - 1)); marcarRuta(); }
    panel();
  }
  // recorrido: lo ya contado de esta parte queda a la vista, el paso actual resalta y el resto se apaga
  function marcarRuta() {
    const act = ruta[st.paso], antes = act ? ruta.slice(0, st.paso + 1).filter(p => p.parte === act.parte) : [], cab = new Set(antes.flatMap(p => p.cables)), pz = new Set(antes.flatMap(p => p.comps));
    for (const h of hilos) if (h) { const i = h.w.refs[0].k; h.g.classList.toggle('visto', cab.has(i)); h.g.classList.toggle('ahora', !!act?.cables.includes(i)); }
    for (const [id, n] of Object.entries(nodos)) { n.g.classList.toggle('visto', pz.has(id) || id === bat); n.g.classList.toggle('ahora', !!act?.comps.includes(id)); }
    const p = act && puntos[act.ref]; punta.style.display = p ? '' : 'none'; if (p) { punta.setAttribute('transform', `translate(${p})`); lectura(act.ref, sol.V[act.ref]); }
  }
  // color de un punto: 12 V, señal (menos de 7 V), masa o suelto. Sin voltaje es masa solo si está unido a ella.
  const color = (ref, v, V, masa) => v > (cfg.cincoV ? 6 : 7) ? 'pos' : v > 1 || ((c.id === 'sonda_oxigeno' || cfg.mod) && v > .05 && /señal( \d)?$/.test(ref) && !/masa/.test(ref)) ? 'sen' : masa || conMasa(ref, V) ? 'mas' : 'sin';
  // salida de un módulo que alimenta una pieza y está cortada: no tiene voltaje, pero tampoco es masa
  const apagadas = new Set(Object.entries(cfg.mod || {}).flatMap(([id, m]) => Object.entries(cfg.orden?.[id] || {}).filter(([, o]) => o[0] === '+').map(([p]) => id + '.' + p)));
  function conMasa(ref, V) { return aMasa.has(ref) && Math.abs(V[ref]) < 1 || c.conexiones.some(x => (x.desde === ref || x.hasta === ref) && /masa\.masa/.test(x.hasta)) || Math.abs(V[ref]) < 1 && c.componentes.some(k => ref.startsWith(k.id + '.') && ['modulo', 'computador', 'modulo_abs'].includes(k.tipo) && !apagadas.has(ref)); }
  const con = () => { const t = cfg.controles.map(k => k.pos ? k.pos.find(([v]) => String(v) === String(st.e[k.id]))?.[1] : `${k.txt}: ${st.e[k.id] ? 'sí' : 'no'}`); return t.length ? t.join(' · ') : ''; };
  const pantalla = (v, sub) => `<div class="v-tester"><b>${v}<small>V</small></b><span>${sub}</span></div>`;
  const NIV = () => { const [a, b] = escala(c), n = x => String(x).replace('.', ','); return [`Nada (menos de ${n(a)} V)`, `Bajo (${n(a)} a ${n(b)} V)`, `Bueno (más de ${n(b)} V)`]; };
  const linkPunto = ref => `<button type="button" class="enlace" data-ir="${esc(ref)}">${esc(nombrePunto(c, ref))}</button>`;
  function consejo(f) {
    const k = c.componentes.find(x => x.id === f.comp);
    if (f.tipo === 'descargada') return 'Cárgala y pruébala antes de seguir: con la batería baja todas las mediciones engañan.';
    if (f.tipo === 'corto') return 'No pongas otro fusible para probar. Saca el quemado y conecta una lámpara de prueba entre sus dos contactos: mientras haya corto, enciende. Desconecta piezas de a una y mueve el arnés; cuando se apaga, encontraste el tramo.';
    if (f.cable !== undefined) return /^Masa/.test(f.txt) ? 'Limpia y aprieta el punto de masa. Con el circuito funcionando, la caída a negativo de batería debe ser casi 0 V.' : 'Mide continuidad del cable con la batería desconectada y revisa conectores, empalmes y zonas donde el arnés roza o se dobla.';
    if (k?.tipo === 'fusible') return `${k.codigo ? `Es el ${/^\d|^N/.test(k.codigo) ? 'fusible ' : ''}${k.puesto && !k.puesto.mismo ? k.puesto.n + ', ' : ''}${k.codigo}${k.amperes ? ` de ${String(k.amperes).replace('.', ',')} A` : ''}${k.ubicacion ? ` (${k.ubicacion})` : ''}. ` : ''}Si se vuelve a cortar, hay un corto o un consumo que buscar: no pongas uno de más amperaje.`;
    if (k?.placa) return 'Este relé va fijo en la placa de su caja: no se saca ni se cambia por otro. Mide que le lleguen la orden y la alimentación. Si están bien y no entrega voltaje, se repara o se cambia la caja.';
    if (k?.tipo === 'rele') return 'Cámbialo por otro igual de la misma caja para confirmar.';
    return COMPONENTES.find(t => t.id === k?.tipo)?.comoProbar[0] || '';
  }
  // lo que dicen las otras dos herramientas en el punto elegido: { corto, txt, sub, exp, ok }
  function herramienta(quemados) {
    const r = st.punto, nom = id => c.componentes.find(k => k.id === id)?.nombre;
    if (noMedir(c, r) || (st.negra && noMedir(c, st.negra))) return { corto: 'No medir', txt: 'No medir', sub: 'Airbag', exp: 'No toques este cable con tester ni con lámpara: puede activar el airbag. Desconecta la batería, espera unos minutos y revisa el enchufe a la vista. La falla se busca con el escáner.', no: true };
    // cables de señal sin valor en el esquema: no se inventa un número
    if (st.util !== 'cont' && cfgDe(c).datos?.includes(r)) return { corto: 'Señal', txt: 'Señal', sub: 'No se lee con tester', exp: 'Por este cable va una señal que cambia todo el tiempo. Con el contacto cortado y los enchufes sueltos, prueba en Continuidad que no esté cortado. El dato se mira con el escáner.', no: true };
    if (st.util === 'cont') {
      if (base === 'airbag') return { corto: 'No medir', txt: 'No medir', sub: 'Airbag', exp: 'El tester en continuidad mete corriente en el circuito y puede activar un airbag. Usa solo el escáner.', no: true };
      const b = st.negra || bat + '.-', q = continuidad(c, st.e, st.falla, r, b, quemados);
      if (r === b) return { corto: 'Suena', txt: 'Suena', sub: 'Mismo punto', exp: 'Las dos puntas están en el mismo punto: así se comprueba que el tester y sus cables están buenos.' };
      if (!q) return { corto: 'No suena', txt: 'No suena', sub: 'Abierto', exp: 'No hay unión entre las dos puntas. Es lo normal si hay un contacto o un relé abierto en medio; si es un solo cable, un fusible o un contacto cerrado, está cortado.' };
      if (q.malo !== undefined) return { corto: 'Débil', txt: 'Débil', sub: 'Con resistencia', exp: 'Pasa, pero con resistencia: conexión sulfatada o cable a medio cortar. Muchos testers suenan igual; por eso una masa se prueba mejor con caída de voltaje y el circuito trabajando.' };
      if (q.piezas.length) return { corto: 'Por pieza', txt: 'Por pieza', sub: 'No es unión directa', exp: `Las puntas se unen a través de: ${q.piezas.map(nom).filter(Boolean).join(', ')}. El tester puede sonar igual. Desconecta esa pieza para medir solo el cable.` };
      return { corto: 'Suena', txt: 'Suena', sub: 'Unión directa', exp: 'El tramo está entero: cables, fusibles y contactos entre las dos puntas dejan pasar.' };
    }
    if (st.util === 'lamp') {
      if (sinLampara(c, r)) return { corto: 'No usar', txt: 'No usar', sub: 'Cable de módulo o sensor', exp: 'La lámpara consume mucho más que un tester y puede dañar un módulo, un sensor o activar un airbag. Aquí mide solo con tester.', no: true };
      const q = lampara(c, st.e, st.falla, r, bat + '.' + st.pinza), n = q.v > 9 ? 2 : q.v > 3 ? 1 : 0, neg = st.pinza === '-';
      const exp = n === 2 ? (neg ? 'Llega positivo, y con fuerza para mover un consumo.' : 'El punto tiene buena masa.') : n === 1 ? 'Enciende a medias: la corriente pasa por una bobina, por otro consumo o por una conexión mala.' : neg ? 'No llega positivo a este punto.' : 'El punto no tiene masa, o ya tiene positivo: pasa la pinza al negativo para saberlo.';
      return { corto: ['No enciende', 'Débil', 'Enciende'][n], txt: ['No enciende', 'Débil', 'Enciende'][n], sub: neg ? 'Pinza en el negativo' : 'Pinza en el positivo', exp: exp + (q.pega.length ? ` Al ponerla ahí puede pegar solo: ${q.pega.map(nom).join(', ')}. Es normal: la lámpara le cierra el circuito a la bobina.` : ''), luz: n };
    }
    return null;
  }
  const utiles = () => `<div class="v-util" role="group" aria-label="Herramienta">${[['volt', 'Voltaje'], ['cont', 'Continuidad'], ['lamp', 'Lámpara']].map(([k, t]) => `<button type="button" data-util="${k}" class="${st.util === k ? 'si' : ''}" aria-pressed="${st.util === k}">${t}</button>`).join('')}</div>`;
  const PIDE = { volt: 'Mueve los mandos de arriba y mira por dónde pasa la corriente. El tester marca lo que debería haber en cada punto.', cont: 'Se mide con la batería desconectada, y sirve para saber si un cable, un fusible o un contacto está entero.', lamp: 'La lámpara de prueba consume corriente: muestra si el positivo o la masa llegan con fuerza, no solo si hay voltaje.' };
  // botones de la punta negra (voltaje y continuidad) o de la pinza (lámpara)
  const apoyo = () => st.util === 'lamp' ? `<p class="v-negra"><button type="button" class="boton chico" data-pinza>Pasar la pinza al ${st.pinza === '-' ? 'positivo, para buscar masa' : 'negativo, para buscar positivo'}</button></p>`
    : `<p class="v-negra">${st.poneNegra ? '<b>Toca en el dibujo dónde va la punta negra</b> <button type="button" class="enlace" data-negra="no">Cancelar</button>' : `<button type="button" class="boton chico" data-negra="si">Mover la punta negra</button>${st.negra ? ' <button type="button" class="enlace" data-negra="bat">Volver al negativo</button>' : ''}`}</p>`;
  // el cable del punto elegido: su color y de qué pin a qué pin va
  const punta1 = ref => { const i = ref.indexOf('.'), k = c.componentes.find(x => x.id === ref.slice(0, i)), n = k.pin?.[ref.slice(i + 1)] || (k.tipo !== 'conmutador' && /^(?:[A-D]|[A-Z]\d+-)?\d+$/.test(ref.slice(i + 1)) ? ref.slice(i + 1) : ''); return `${k.nombre}${n ? ', pin ' + n : ''}`; };
  function cableDe(r) {
    const cu = c.conexiones.find(x => x.cuerpo && x.desde === r); if (cu?.cuerpo === 'borne') return '<div class="v-cable"><p><span><b>Sin cable de masa</b>Va apretado en el borne negativo de la batería. Si falla, limpia y aprieta esa abrazadera.</span></p></div>'; if (cu) return `<div class="v-cable"><p><span><b>Sin cable de masa</b>Hace masa por su propio apoyo en ${{ motor: 'el motor', compresor: 'el compresor' }[cu.cuerpo] || 'la carrocería'}. Si falla, limpia y aprieta ese apoyo.</span></p></div>`;
    const xs = c.conexiones.filter(x => x.color && (x.desde === r || x.hasta === r)); if (!xs.length) { const va = c.conexiones.find(x => x.tierra && x.nota && x.desde === r); return va ? `<div class="v-cable"><p><span><b>Masa ${esc(va.tierra)}, ${esc(lugarMasa(va.tierra, c))}</b>${esc(va.nota)}.</span></p></div>` : ''; }
    const cortado = st.falla?.tipo === 'abierta' && c.conexiones[st.falla.cable], otro = cortado && xs.includes(cortado) ? (cortado.desde === r ? cortado.hasta : cortado.desde) : null;
    return `${otro && !lee ? `<p class="v-caida">Al otro lado del corte, en ${esc(punta1(otro))}, marca <b>${num(sol.V[otro])} V</b>.</p>` : ''}<div class="v-cable">${xs.map(x => `<p>${muestra(x.color, x.franja)}<span><b>Cable ${esc(nombreColor(x.color, x.franja))}</b>${esc(punta1(x.desde))} → ${esc(x.tierra ? `Masa ${x.tierra}${lugarMasa(x.tierra, c) ? ', ' + lugarMasa(x.tierra, c) : ''}` : punta1(x.hasta))}${x.otro ? `. En ${esc(punta1(x.otro.ref))} es ${esc(nombreColor(x.otro.color, x.otro.franja))}` : ''}${x.nota ? '. ' + esc(x.nota) : ''}${x.respTxt ? `<small class="v-resp${x.resp === 'no' ? ' no' : ''}">${esc(x.respTxt)}</small>` : ''}</span></p>`).join('')}</div>`;
  }
  function panel() {
    if (st.modo === 'medir') {
      const r = st.punto, k = r && c.componentes.find(x => x.id === r.slice(0, r.indexOf('.'))), t = k && COMPONENTES.find(x => x.id === k.tipo);
      cuerpo.innerHTML = utiles() + (st.falla ? `<p class="v-paso">Falla simulada: ${esc(st.falla.txt)} <button type="button" class="enlace" data-quitar>Quitar</button></p>` : '') + (r ? `${lee ? `<div class="v-tester dice${lee.luz === undefined ? '' : ' luz' + lee.luz}">${lee.luz === undefined ? '' : '<i class="v-foco" aria-hidden="true"></i>'}<b>${lee.txt}</b><span>${lee.sub}</span></div>` : pantalla(num(sol.V[r] - (st.negra ? sol.V[st.negra] : 0)), st.falla ? 'Con la falla simulada' : 'Lo que debería marcar')}
          <p class="v-donde"><b>${esc(nombrePunto(c, r))}</b>${st.util === 'lamp' ? `Punta de la lámpara en ese punto y pinza en el ${st.pinza === '-' ? 'negativo' : 'positivo'} de la batería.` : `${st.util === 'cont' ? 'Batería desconectada. ' : ''}Punta roja en ese punto y negra en ${st.negra ? `<strong>${esc(nombrePunto(c, st.negra))}</strong>` : 'el negativo de la batería'}.`}${con() ? ` <span>${esc(con())}</span>` : ''}</p>
          ${lee ? `<p class="v-caida${lee.no ? ' alto' : ''}">${esc(lee.exp)}</p>` : st.negra ? `<p class="v-caida">${esc(caida(r))}</p>` : ''}
          ${apoyo()}
          ${k.ubicacion || k.amperes ? `<p class="v-real">${esc([k.codigo, k.amperes ? String(k.amperes).replace('.', ',') + ' A' : '', k.ubicacion].filter(Boolean).join(' · '))}</p>` : ''}
          ${op.en3d ? `<p><a class="boton" href="${esc(op.en3d(r))}">Verlo en el auto en 3D</a></p>` : ''}${cableDe(r)}${k.puesto?.viene ? `<div class="v-cable"><p><span><b>De dónde le llega</b>${esc(k.puesto.viene)}</span></p></div>` : ''}${tablaPines(c, k, r.slice(r.indexOf('.') + 1)) || dibujoPieza(base, k, r.slice(r.indexOf('.') + 1), Object.keys(nodos[k.id]?.k?.pines || {}))}
          ${t && !noMedir(c, r) ? `<details><summary>Cómo probar: ${esc(t.nombre.toLowerCase())}</summary><ul class="limpia">${t.comoProbar.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>` : ''}`
        : `${pantalla('--,-', 'Toca un cable o una pieza del dibujo')}<p class="v-donde">${PIDE[st.util]}</p>`);
    } else if (st.modo === 'ruta') {
      const p = ruta[st.paso], partes = [...new Set(ruta.map(x => x.parte))];
      cuerpo.innerHTML = !p ? '<p class="v-donde"><b>Con los mandos así no pasa corriente</b>Enciende el circuito con los mandos de arriba para ver el recorrido.</p>'
        : `<p class="v-paso">Paso ${st.paso + 1} de ${ruta.length}${partes.length > 1 ? ` · parte ${partes.indexOf(p.parte) + 1} de ${partes.length}` : ''}</p>
          <p class="v-ruta"><b>${esc(p.parte)}</b>${esc(p.txt)}</p>
          <p class="v-aqui">Aquí el tester marca <b>${num(sol.V[p.ref])} V</b></p>
          <div class="v-nav"><button type="button" class="boton" data-paso="-1" ${st.paso ? '' : 'disabled'}>Anterior</button><button type="button" class="boton acento" data-paso="1">${st.paso < ruta.length - 1 ? 'Siguiente' : 'Ver de nuevo'}</button></div>`;
    } else if (st.modo === 'fallas') {
      CORTOS ||= cortosDe(c);
      const f = st.falla, sano = f && resolver(c, st.e).V, dif = f ? Object.keys(puntos).filter(r => nivel(c, sano[r]) !== nivel(c, sol.V[r])).slice(0, 6) : [];
      cuerpo.innerHTML = `<label class="campo">Falla que quieres ver<select data-falla><option value="">Ninguna: circuito bueno</option>${FALLAS.map(x => `<option value="${esc(x.id)}" ${f?.id === x.id ? 'selected' : ''}>${esc(x.txt)}</option>`).join('')}${CORTOS.length ? `<optgroup label="Cortocircuitos: queman el fusible">${CORTOS.map(x => `<option value="${esc(x.id)}" ${f?.id === x.id ? 'selected' : ''}>${esc(x.txt)}</option>`).join('')}</optgroup>` : ''}</select></label>
        ${f?.tipo === 'corto' ? `<p class="v-real">${sol.quemados.size ? `Se quema: ${esc([...sol.quemados].map(id => { const k = nodos[id].k; return k.nombre + (k.codigo && k.reales?.length ? ` (${k.codigo})` : ''); }).join(', '))}` : 'Con los mandos así el corto no recibe corriente: el fusible aguanta. Se quema al encender el circuito.'}</p>` : ''}
        ${!f ? '<p class="v-donde">Elige una falla y el dibujo se comporta como el auto con esa falla.</p>' : dif.length ? `<table class="tabla v-comp-t"><tr><th>Dónde medir</th><th>Bueno</th><th>Con falla</th></tr>${dif.map(r => `<tr><td>${linkPunto(r)}</td><td>${num(sano[r])} V</td><td><b>${num(sol.V[r])} V</b></td></tr>`).join('')}</table><p class="fuente">${esc(consejo(f))}</p>`
          : `<p class="v-donde">Con los mandos así, esta falla no cambia ningún voltaje: ${f.comp ? 'llegan bien el positivo y la masa, y la pieza no trabaja.' : 'prueba moviendo los mandos.'}</p><p class="fuente">${esc(consejo(f))}</p>`}`;
    } else guia();
  }
  // qué significa lo que marca el tester entre dos puntos que no son la masa de la batería
  function caida(r) {
    const signo = sol.V[r] - sol.V[st.negra] < -.05 ? 'Marca negativo porque la punta negra está en el lado con más voltaje. ' : '';
    return signo + explica(r);
  }
  function explica(r) {
    const d = Math.abs(sol.V[r] - sol.V[st.negra]), pasa = c.conexiones.some((x, i) => [x.desde, x.hasta].some(q => q === r || q === st.negra) && Math.abs(sol.I[i]) > .3);
    if (r === st.negra) return 'Las dos puntas están en el mismo punto.';
    if (mismoTramo(c, st.e, r, st.negra)) return !pasa ? 'Sin corriente no hay caída que medir: para probar un cable, un contacto o una masa el circuito tiene que estar trabajando.' : d <= .2 ? 'Bien: entre estos dos puntos casi no se pierde voltaje. Hasta 0,2 V es aceptable.' : `Se pierden ${num(d)} V en un tramo que no debería perder más de 0,2 V: hay un corte o una conexión sulfatada entre las dos puntas.`;
    return r.slice(0, r.indexOf('.')) === st.negra.slice(0, st.negra.indexOf('.')) ? 'Es el voltaje que recibe la pieza entre sus dos contactos.' : 'Entre las dos puntas hay una pieza que consume o un contacto abierto: por eso aparece voltaje.';
  }
  // ---------- buscar la falla ----------
  function guia() {
    const G = st.guia;
    if (!G) { cuerpo.innerHTML = `<p class="v-donde"><b>Mide en el auto y la app descarta</b>Te dice dónde poner el tester. Anotas lo que marca y en pocas mediciones queda la causa.</p><div class="botones"><button type="button" class="boton acento" data-g="empezar">Empezar</button></div>`; return; }
    const quedan = sospechosas(c, G.m, FALLAS), sig = quedan.length > 1 ? G.sig ?? (G.sig = siguientePunto(c, st.e, quedan, G.m.map(m => m.ref))) : null;
    const hechas = G.m.length ? `<ol class="v-hechas">${G.m.map(m => `<li>${esc(nombrePunto(c, m.ref))}: <b>${esc(NIV()[m.nivel].split(' (')[0].toLowerCase())}</b></li>`).join('')}</ol>` : '';
    const pie = `<div class="diag-pie">${G.m.length ? '<button type="button" class="enlace" data-g="atras">Corregir la última</button>' : ''}<button type="button" class="enlace" data-g="empezar">Empezar de nuevo</button></div>`;
    if (sig) {
      if (st.punto !== sig.ref) { st.punto = sig.ref; const p = puntos[sig.ref]; punta.style.display = ''; punta.setAttribute('transform', `translate(${p})`); lectura(sig.ref, null); centrar(sig.ref); }
      const bueno = nivel(c, sig.sano);
      cuerpo.innerHTML = `<p class="v-paso">Medición ${G.m.length + 1} · quedan ${quedan.length} causas posibles</p><p class="v-donde"><b>${esc(nombrePunto(c, sig.ref))}</b>Punta roja ahí y negra en el negativo de la batería.${con() ? ` <span>Con: ${esc(con())}</span>` : ''}</p>
        <p class="v-pide">¿Qué marca el tester?</p><div class="v-resp">${NIV().map((t, i) => { const [a, b] = t.split(' ('); return `<button type="button" data-nivel="${i}"><b>${a}</b><small>${b.replace(')', '')}${i === bueno ? '. Es lo normal' : ''}</small></button>`; }).reverse().join('')}</div>${hechas}${pie}`;
    } else {
      const orden = [...quedan].sort((a, b) => b.peso - a.peso), sanas = G.m.every(m => nivel(c, resolver(c, m.estado).V[m.ref]) === m.nivel);
      cuerpo.innerHTML = orden.length ? `<p class="v-paso">${G.m.length} mediciones</p><p class="v-donde"><b>${orden.length === 1 ? 'La causa es esta' : sanas ? 'Los voltajes están bien: revisa la pieza' : 'Quedan estas causas'}</b></p>
          <ol class="v-causas">${orden.slice(0, 5).map(f => `<li><button type="button" class="enlace" data-ver-falla="${esc(f.id)}">${esc(f.txt)}</button><small>${esc(consejo(f))}</small></li>`).join('')}</ol>${hechas}${pie}`
        : `<p class="v-donde"><b>Ninguna falla simple explica esas mediciones</b>Puede haber dos fallas, o una medición tomada con los mandos en otra posición. Repite la última o revisa la batería y las masas.</p>${hechas}${pie}`;
    }
  }

  // ---------- acciones ----------
  const poner = (ref, modo) => { st.punto = ref; if (modo) st.modo = modo; resolverYPintar(); };
  const escalar = (n, cx = sc.clientWidth / 2) => { const v = Math.max(.4, Math.min(2.6, n)), k = v / esc1, x = (sc.scrollLeft + cx) * k - cx; esc1 = v; svg.style.width = W * v + 'px'; sc.scrollLeft = x; enMapa(); };
  const ajustar = () => { if (!sc.clientWidth) return; const f = (sc.clientWidth - 2) / W, total = cont.classList.contains('total'); esc1 = 1; escalar(total ? Math.max(.62, Math.min(f, (sc.clientHeight - 8) / A, 1.7)) : angosto && f >= .66 ? Math.min(f, 1.15) : Math.max(.74, Math.min(f, 1.15))); };
  function centrar(ref) { const p = puntos[ref]; if (!p) return; sc.scrollTo({ left: (p[0] - x0) * esc1 - sc.clientWidth / 2, top: (p[1] - y0) * esc1 - sc.clientHeight / 2, behavior: 'smooth' }); }
  // cambia entre el camino de la falla y el circuito completo, en un contenedor nuevo y con los mandos como estaban
  let otro = null, vuelve = 0;
  const redibujar = (completo, modo) => { ro.disconnect(); const n = cont.cloneNode(false); cont.replaceWith(n); otro = crearVivo(n, c, { ...op, completo, modo, estado: st.e, falla: st.falla }); return otro; };
  cont.addEventListener('click', ev => {
    const q = s => ev.target.closest(s); let b;
    if (q('[data-solo]')) { const n = redibujar(!!solo); n.foco(); return; }
    if (solo && (b = q('[data-modo]')) && b.dataset.modo !== 'medir') { redibujar(true, b.dataset.modo).encuadrar(); return; } // recorrido, guía y fallas usan todo el circuito
    if ((b = q('[data-ctl]'))) { const k = cfg.controles.find(x => x.id === b.dataset.ctl); st.e = { ...st.e, [k.id]: k.pos ? k.pos.find(([v]) => String(v) === b.dataset.v)[0] : st.e[k.id] ? 0 : 1 }; if (st.guia) st.guia.sig = undefined; const r = cfg.controles.find(x => x.sigue === k.id); // un contacto que se mueve con el motor: al apagar sigue un momento y vuelve solo
      if (r) { clearTimeout(vuelve); if (st.e[k.id]) st.e[r.id] = 1; else if (st.e[r.id]) vuelve = setTimeout(() => { if (!cont.isConnected) return; st.e = { ...st.e, [r.id]: 0 }; resolverYPintar(); }, 2600); } resolverYPintar(); }
    else if ((b = q('[data-modo]'))) { st.modo = b.dataset.modo; st.poneNegra = false; if (st.modo === 'ruta') { st.paso = 0; st.punto = null; } if (st.modo !== 'fallas' && st.falla) st.falla = null; resolverYPintar(); if (st.modo === 'ruta') { encuadrar(); if (ruta[0]) centrar(ruta[0].ref); } }
    else if ((b = q('[data-paso]'))) { st.paso = +b.dataset.paso > 0 && st.paso >= ruta.length - 1 ? 0 : st.paso + +b.dataset.paso; resolverYPintar(); encuadrar(); if (ruta[st.paso]) centrar(ruta[st.paso].ref); cuerpo.querySelector(`[data-paso="${b.dataset.paso}"]:not(:disabled)`)?.focus({ preventScroll: true }); }
    else if ((b = q('[data-util]'))) { st.util = b.dataset.util; st.poneNegra = false; resolverYPintar(); cuerpo.querySelector('.v-util .si')?.focus({ preventScroll: true }); }
    else if (q('[data-pinza]')) { st.pinza = st.pinza === '-' ? '+' : '-'; resolverYPintar(); }
    else if ((b = q('[data-negra]'))) { st.poneNegra = b.dataset.negra === 'si'; if (b.dataset.negra === 'bat') st.negra = null; resolverYPintar(); if (st.poneNegra) hoja(); }
    else if ((b = q('[data-z]'))) { const z = b.dataset.z; if (z === 'c') { st.colores = !st.colores; try { localStorage.setItem('taller_dibujo_color', st.colores ? '1' : ''); } catch { /* sin memoria */ } resolverYPintar(); } else if (z === 'v') { st.voltios = !st.voltios; resolverYPintar(); } else if (z === 't') { cont.classList.toggle('total'); ajustar(); } else escalar(esc1 * (z === '+' ? 1.3 : 1 / 1.3)); }
    else if ((b = q('[data-culpa]'))) { st.falla = b.dataset.culpa === 'mal' ? culpa.f : null; st.modo = 'medir'; st.punto = culpa.ref; st.negra = null; st.util = 'volt'; resolverYPintar(); centrar(culpa.ref); }
    else if ((b = q('[data-ir]'))) { st.punto = b.dataset.ir; resolverYPintar(); centrar(st.punto); }
    else if ((b = q('[data-g]'))) { if (b.dataset.g === 'empezar') { st.guia = { m: [] }; st.falla = null; st.negra = null; } else { st.guia.m.pop(); st.guia.sig = undefined; } st.punto = null; resolverYPintar(); encuadrar(); }
    else if ((b = q('[data-nivel]'))) { st.guia.m.push({ ref: st.guia.sig.ref, estado: st.e, nivel: +b.dataset.nivel }); st.guia.sig = undefined; resolverYPintar(); }
    else if ((b = q('[data-ver-falla]'))) { st.falla = FALLAS.find(f => f.id === b.dataset.verFalla); st.modo = 'fallas'; st.punto = null; resolverYPintar(); hoja(); }
    else if (q('[data-quitar]')) { st.falla = null; resolverYPintar(); }
    else if (q('.vivo-svg')) tocar(ev);
  });
  cont.addEventListener('change', ev => { if (!ev.target.matches('[data-falla]')) return; st.falla = [...FALLAS, ...(CORTOS || [])].find(f => f.id === ev.target.value) || null; st.punto = null; resolverYPintar(); });
  function tocar(ev) {
    const m = svg.getScreenCTM(), x = (ev.clientX - m.e) / m.a, y = (ev.clientY - m.f) / m.d, k = ev.target.closest('.v-comp'), w = ev.target.closest('.v-hilo');
    if (!k && !w) return;
    const refs = k ? Object.keys(puntos).filter(r => r.startsWith(k.dataset.comp + '.')) : [w.dataset.ref];
    // el pin más cercano a donde se tocó
    const ref = refs.map(r => [r, Math.hypot(puntos[r]?.[0] - x, puntos[r]?.[1] - y)]).sort((a, b) => a[1] - b[1])[0]?.[0];
    if (!ref) return;
    if (st.poneNegra) { st.negra = ref; st.poneNegra = false; resolverYPintar(); } else { poner(ref, 'medir'); op.alTocar?.(ref); }
  }
  // en el teléfono, el dibujo queda justo bajo la cabecera y los botones a la vista
  const encuadrar = () => { if (innerWidth < 1000 && !cont.classList.contains('total')) scrollTo({ top: cont.querySelector('.v-hoja').getBoundingClientRect().top + scrollY - 64 }); };
  const hoja = () => { const r = cont.querySelector('.v-hoja').getBoundingClientRect(); if (r.top < 60 || r.top > innerHeight * .6) cont.scrollIntoView({ block: 'start', behavior: 'smooth' }); };
  svg.addEventListener('keydown', ev => { const k = ev.target.closest?.('.v-comp'); if (k && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); poner(Object.keys(puntos).find(r => r.startsWith(k.dataset.comp + '.')), 'medir'); } });
  cont.addEventListener('keydown', ev => { if (ev.key === 'Escape' && cont.classList.contains('total')) { cont.classList.remove('total'); ajustar(); } });
  // acercar con dos dedos (con uno se desliza la hoja)
  const dedos = new Map(); let pz = null;
  sc.addEventListener('pointerdown', ev => { dedos.set(ev.pointerId, ev); if (dedos.size === 2) { const [a, b] = [...dedos.values()]; pz = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), e: esc1 }; } });
  sc.addEventListener('pointermove', ev => { if (!dedos.has(ev.pointerId)) return; dedos.set(ev.pointerId, ev); if (pz && dedos.size === 2) { const [a, b] = [...dedos.values()]; escalar(pz.e * Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / pz.d, (a.clientX + b.clientX) / 2 - sc.getBoundingClientRect().left); } });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) sc.addEventListener(t, ev => { dedos.delete(ev.pointerId); pz = null; });
  let ancho = 0;
  const ro = new ResizeObserver(() => { if (sc.clientWidth !== ancho) { const primera = !ancho; ancho = sc.clientWidth; ajustar(); const p = primera && puntos[culpa?.ref || op.ver]; if (p) sc.scrollLeft = (p[0] - x0) * esc1 - sc.clientWidth / 2; const q = primera && svg.querySelector('.v-sello')?.getBoundingClientRect(), z = q && sc.getBoundingClientRect(); if (q) sc.scrollLeft += Math.min(0, q.left - z.left - 8) || Math.max(0, q.right - z.right + 8); } }); ro.observe(sc);

  if (op.estado) { st.e = { ...op.estado }; st.falla = op.falla; }
  if (op.ver && puntos[op.ver]) st.punto = op.ver;
  if (op.modo) { if (op.modo !== 'medir') st.falla = null; if (op.modo === 'ruta' || op.modo === 'fallas') st.punto = null; st.modo = op.modo; if (op.modo === 'guia') st.guia = { m: [] }; }
  resolverYPintar();
  return {
    // lo usa el viaje en 3D: marca el mismo punto sin mover la página. lee: mostrar o no el voltaje
    sigue(ref, { falla = null, lee = true } = {}) { st.falla = falla && FALLAS.find(f => f.id === falla.id) || falla; st.modo = 'medir'; st.negra = null; st.punto = ref && puntos[ref] ? ref : null; resolverYPintar(); if (st.punto) { if (!lee) lectura(ref, null); centrar(ref); } }, soltar() { ro.disconnect(); },
    foco() { cont.querySelector('[data-solo]')?.focus({ preventScroll: true }); }, encuadrar,
    // masa@GE104: el pin de donde sale el cable a esa masa
    pieza(id) { if (otro) return otro.pieza(id); if (id.includes('@')) { const x = c.conexiones.find(x => x.tierra === id.split('@')[1]) || c.conexiones.find(x => x.hasta.startsWith(id.split('@')[0] + '.')); if (!x) return; if (solo && !solo.ks.has(x.desde.split('.')[0])) return redibujar(true).pieza(id); if (puntos[x.desde]) { poner(x.desde, 'medir'); centrar(x.desde); hoja(); } return; } if (solo && !solo.ks.has(id)) return redibujar(true).pieza(id); const r = Object.keys(puntos).find(r => r.startsWith(id + '.')); if (r) { poner(r, 'medir'); centrar(r); hoja(); return; }
      const k = c.componentes.find(k => k.id === id); if (!k) return; // la masa no es un punto del dibujo: cada pieza lleva la suya
      st.punto = null; st.modo = 'medir'; resolverYPintar(); cuerpo.innerHTML = `<h3>${esc(k.nombre)}</h3>${dibujoPieza(base, k, '')}`; cont.querySelector('.v-panel').scrollIntoView({ block: 'center', behavior: 'smooth' }); },
    ir(ref) { if (otro) return otro.ir(ref); if (solo && !puntos[ref]) return redibujar(true).ir(ref); if (!puntos[ref]) return; poner(ref, 'medir'); centrar(ref); hoja(); },
    buscar() { if (otro) return otro.buscar(); if (solo) return redibujar(true, 'guia').encuadrar(); st.modo = 'guia'; st.guia = { m: [] }; st.falla = null; resolverYPintar(); hoja(); },
  };
}
