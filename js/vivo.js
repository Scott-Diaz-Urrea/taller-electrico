// Circuito en vivo: el mismo circuito tipo, dibujado para trabajar con él. Se mueven los mandos y se ve por
// dónde pasa la corriente; se toca un punto y el tester marca lo que debería haber ahí; se simula una falla,
// o se anota lo medido en el auto y la app propone el punto siguiente hasta dejar pocas sospechas.
// Los voltajes salen de conocimiento/simular.js. Nunca se muestran amperajes calculados: el único amperaje
// que aparece es el del fusible, y solo si lo da el manual del vehículo.
import { armar } from './diagrama.js';
import { COMPONENTES } from '../conocimiento/componentes.js';
import { FUSIBLES_CUCHILLA } from '../conocimiento/normas.js';
import { dibujoPieza } from './piezas.js';
import { VIVO, estadoInicial, resolver, fallasDe, sospechosas, siguientePunto, nivel, escala } from '../conocimiento/simular.js';

const MED = { H: 96, SLOT: 192, COL: 62, PIST: 15, M: 0, TEXTO: 150 };
const H = MED.H, NS = 'http://www.w3.org/2000/svg';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => (Math.abs(v) < 0.05 ? 0 : v).toFixed(1).replace('.', ',');
const el = (n, at = {}, padre) => { const e = document.createElementNS(NS, n); for (const [k, v] of Object.entries(at)) e.setAttribute(k, v); padre?.append(e); return e; };
const txt = (g, s, x, y, cls) => { const t = el('text', { x, y, class: cls }, g); t.textContent = s; return t; };
const PIN = { entrada: 'entrada', salida: 'salida', '+': 'positivo', '-': 'negativo', masa: 'masa', C: 'entrada', alimentación: 'alimentación', salidas: 'salida', entradas: 'entrada', S1: 'salida 1', S2: 'salida 2', S3: 'salida 3', S4: 'salida 4', '5V': 'cable de 5 V', señal: 'cable de señal' };
const CORTO = { masa: '31', alimentación: '+30', contacto: '+15', salidas: 'OUT', entradas: 'IN', 'masa sensor': 'GND', señal: 'SIG', 'calef +': 'CAL+', 'calef -': 'CAL−', 'masa señal': 'GND', bomba: 'BOMBA', válvulas: 'VÁLV', testigo: 'TEST', 'sensor +': 'S+', 'sensor señal': 'SIG', 'CAN alto': 'CAN H', 'CAN bajo': 'CAN L' };

// "Relé del ventilador: borne 87"
function nombrePunto(c, ref) {
  const i = ref.indexOf('.'), k = c.componentes.find(x => x.id === ref.slice(0, i)), p = ref.slice(i + 1);
  const pin = ['rele', 'motor_partida', 'alternador'].includes(k.tipo) && p !== 'masa' ? 'borne ' + p : k.tipo === 'obd' ? 'pin ' + p : k.tipo === 'conmutador' && p !== 'C' ? 'salida ' + p : PIN[p] || p;
  return `${k.nombre}: ${pin}`;
}
function renglones(s, max, tope = 3) {
  const out = []; let ln = '';
  for (const p of String(s).split(/\s+/)) { if ((ln + ' ' + p).trim().length > max && ln) { out.push(ln); ln = p; } else ln = (ln + ' ' + p).trim(); }
  if (ln) out.push(ln);
  return out.length > tope ? [...out.slice(0, tope - 1), out.slice(tope - 1).join(' ').slice(0, max - 1) + '…'] : out;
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
const tonoLuz = (cid, k) => cid === 'luces_freno' || /^t[id]$/.test(k.id) ? 'roja' : cid === 'intermitentes' || k.id === 'tes' ? 'ambar' : cid === 'retroceso' ? 'blanca' : '';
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
    case 'alternador': el('circle', { cx: 0, cy: 0, r: 20, class: 'v-cuerpo' }, g); txt(g, 'G', 0, 1, 'v-letra'); el('path', { d: 'M-7,10 q3.500,-5 7,0 t7,0', class: 'v-fina' }, g); break;
    default: patas(14); el('rect', { x: -14, y: -14, width: 28, height: 28, rx: 4, class: 'v-cuerpo' }, g);
  }
}
const px = col => 28 + col * MED.COL;
function caja(g, k, cid) {
  const w = 56 + (k.cols - 1) * MED.COL, mod = ['modulo', 'computador', 'modulo_abs', 'nodo_can', 'obd'].includes(k.tipo);
  el('rect', { x: 0, y: 8, width: w, height: H - 16, rx: 6, class: mod ? 'v-modulo' : 'v-caja' }, g);
  for (const [p, v] of Object.entries(k.pines)) {
    const x = px(v.col ?? 0), arriba = v.lado === 'arriba';
    pata(g, k, p, x, arriba ? 0 : H - 8, x, arriba ? 8 : H);
    if (!(k.tipo === 'motor_limpia' || k.tipo === 'motor_partida') || p !== 'masa') txt(g, CORTO[p] ?? p, k.tipo === 'rele' || k.tipo === 'conmutador' ? x + 6 : x, arriba ? 22 : H - 14, `v-pin${mod ? ' claro' : ''}${k.tipo === 'rele' || k.tipo === 'conmutador' ? '' : ' medio'}`);
  }
  if (k.tipo === 'rele') {
    const a = px(0), b = px(1);
    pata(g, k, '86', a, 8, a, 32); el('rect', { x: a - 9, y: 32, width: 18, height: 32, rx: 2, class: 'v-bobina' }, g); L(g, a - 9, 58, a + 9, 38); pata(g, k, '85', a, 64, a, H - 8);
    pata(g, k, '30', b, 8, b, 34); pata(g, k, '87', b, 62, b, H - 8); el('circle', { cx: b, cy: 34, r: 3.200, class: 'lleno' }, g); el('circle', { cx: b, cy: 62, r: 3.200, class: 'lleno' }, g);
    L(g, b, 62, b, 36, 'v-palanca'); L(g, a + 11, 48, b - 10, 48, 'v-punteada');
  } else if (k.tipo === 'conmutador') {
    const y0 = k.pines.C?.lado === 'abajo' ? H - 8 : 8, y1 = H - y0, s = y0 < y1 ? 1 : -1, xc = px(k.pines.C?.col ?? 0);
    pata(g, k, 'C', xc, y0, xc, y0 + 20 * s); el('circle', { cx: xc, cy: y0 + 22 * s, r: 3.200, class: 'lleno' }, g);
    const fin = {};
    for (const p of ['1', '2']) if (k.pines[p]) { const x = px(k.pines[p].col ?? 0), y = k.pines[p].lado === 'arriba' ? 8 : H - 8, t = y === 8 ? 1 : -1; pata(g, k, p, x, y, x, y + 20 * t); el('circle', { cx: x, cy: y + 22 * t, r: 3.200, class: 'lleno' }, g); fin[p] = [x, y + 22 * t]; }
    const pal = L(g, xc, y0 + 22 * s, xc, y1 - 22 * s, 'v-selector');
    k.selector = v => { const [x, y] = fin[v] || [(xc + w) / 2 + 8, H / 2]; pal.setAttribute('x2', x); pal.setAttribute('y2', y); };
  } else if (mod) {
    const cx = w / 2; el('path', { d: k.tipo === 'obd' ? `M${cx - 20},${H / 2 - 9} h40 l-4,18 h-32 z` : `M${cx - 10},${H / 2 - 10} h20 v20 h-20 z M${cx - 5},${H / 2 - 10} v-4 M${cx + 5},${H / 2 - 10} v-4 M${cx - 5},${H / 2 + 10} v4 M${cx + 5},${H / 2 + 10} v4`, class: 'v-chip' }, g);
  } else if (['sonda_o2', 'sensor_5v'].includes(k.tipo)) el('path', { d: `M${w / 2 - 16},${H / 2 + 5} q8,-18 16,-4 t16,-4`, class: 'v-fina' }, g);
  else simbolo(el('g', { transform: `translate(${w / 2},${H / 2})` }, g), k, cid);
  return w;
}

export function crearVivo(cont, c, op = {}) {
  const cfg = VIVO[c.id], bat = c.componentes.find(k => k.tipo === 'bateria').id, idMasa = c.componentes.find(k => k.tipo === 'masa').id;
  const mod = armar([c], null, { vivo: true, medidas: MED }), { comps, cables, xBat, yBat, yBus } = mod;
  const refDe = (gid, p) => (gid === 'BAT' ? bat : gid === 'MASA' ? idMasa : gid.slice(2)) + '.' + p;
  const FALLAS = fallasDe(c), PULSO = new Set(cfg.pulso || []);
  const st = { e: estadoInicial(c.id), falla: null, punto: null, modo: 'medir', guia: null, voltios: false };
  let sol = null;

  // ---------- hoja ----------
  const x0 = -6, y0 = 12, derecha = Math.max(...comps.map(k => k.x + (k.caja ? 56 + (k.cols - 1) * MED.COL + MED.TEXTO + 14 : MED.SLOT + 4)), ...cables.flatMap(w => w.pts.map(p => p[0] + 14)));
  const abajo = Math.max(...comps.map(k => k.y + H + 44)), W = derecha - x0, A = abajo - y0;
  const svg = el('svg', { viewBox: `${x0} ${y0} ${W} ${A}`, class: 'vivo-svg', role: 'group', 'aria-label': 'Circuito en vivo: ' + c.nombre });
  const capaC = el('g', {}, svg), capaK = el('g', {}, svg), capaV = el('g', { class: 'v-voltios' }, svg);
  const punta = el('g', { class: 'v-punta', style: 'display:none' }, svg);
  el('circle', { cx: 0, cy: 0, r: 15, class: 'anillo' }, punta); el('path', { d: 'M3,-3 L20,-20 l9,-4 -4,9 -17,17 z', class: 'mango' }, punta); el('circle', { cx: 0, cy: 0, r: 4.500, class: 'pto' }, punta);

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
    const fl = el('path', { d, class: 'v-flujo' }, g); el('path', { d, class: 'v-toque' }, g);
    if (w.tierra) tierra(g, ...w.pts[1]);
    if (w.f.de[0] === 'BAT' && w.pts.length > 2) {
      el('circle', { cx: pts[0][0], cy: yBus, r: 4.500, class: 'v-nodo' }, g);
      if (cfg.contacto?.includes(w.b.slice(2))) { const t = el('g', { class: 'v-llave', transform: `translate(${pts[0][0]},${yBus + 21})` }, capaC); el('rect', { x: -14, y: -9, width: 28, height: 18, rx: 3 }, t); txt(t, '15', 0, 4.500, 'v-15'); }
    }
    return { g, w, fl, inverso: w.f.de[0] !== w.a };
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
  const nodos = { [bat]: { g: gb } }, puntos = { [bat + '.+']: [xBat, yBat - 31], [bat + '.-']: [xN, yBat + 30] };
  for (const k of comps) {
    const g = el('g', { class: `v-comp t-${k.tipo}${PULSO.has(k.id) ? ' pulsa' : ''}`, 'data-comp': k.id, transform: `translate(${k.x},${k.y})`, tabindex: 0, role: 'button', 'aria-label': k.nombre }, capaK);
    let xr;
    const s = el('g', { class: 'v-simb' }, g);
    if (k.caja) { const w = caja(s, k, c.id); xr = w + 10; el('rect', { x: 0, y: 0, width: w + 8, height: H, class: 'v-hit' }, g); }
    else { s.setAttribute('transform', `translate(28,${H / 2})`); simbolo(s, k, c.id); xr = k.tipo === 'bocina' || k.tipo === 'solenoide' ? 64 : 54; el('rect', { x: -2, y: 6, width: MED.SLOT - 14, height: H - 12, class: 'v-hit' }, g); }
    const real = k.tipo === 'fusible' && k.codigo && (k.reales?.length || !/^F\d+$/.test(k.codigo)), sinDato = /no lo identifica/.test(k.ubicacion || ''), max = k.caja ? 19 : 17;
    const ls = renglones(k.nombre, max, real && !sinDato ? 2 : 3), ub = sinDato ? ['Ver la tapa de la caja'] : real && k.ubicacion ? renglones(k.ubicacion, max + 4, 2) : [];
    // el manual puede dar un fusible por lado o por versión: se escribe cada uno en su línea
    const rs = k.reales?.length > 1 ? k.reales.slice(0, 4) : null, cod = f => `${/^\d+$/.test(f.pos) ? 'N.º ' : ''}${f.pos}`.slice(0, 13) + (f.amp ? ` · ${String(f.amp).replace('.', ',')} A` : '');
    if (rs) ub.length = 0;
    let y = H / 2 - ((rs?.length || 1) * 14.500 + ls.length * 14 + ub.length * 12) / 2 + 11;
    if (rs) { rs.forEach((f, i) => txt(g, cod(f), xr, y += i ? 14.500 : 0, 'v-cod real')); if (k.tipo === 'fusible') el('path', { d: 'M46,31 h4 v34 h-4', class: 'v-llaveta' }, g); }
    else txt(g, String(k.codigo).slice(0, 18) + (k.amperes ? ` · ${String(k.amperes).replace('.', ',')} A` : ''), xr, y, real ? 'v-cod real' : 'v-cod');
    ls.forEach(t => txt(g, t, xr, y += 14, 'v-nom')); ub.forEach((t, i) => txt(g, t, xr, y += i ? 12 : 13.500, 'v-ub'));
    nodos[k.id] = { g, k };
    for (const [p, v] of Object.entries(k.pines)) puntos[k.id + '.' + p] = [k.x + (k.caja ? px(v.col ?? 0) : 28), v.lado === 'arriba' ? k.y : k.y + H];
  }
  const etqs = Object.entries(puntos).filter(([r]) => r !== bat + '.-').map(([ref, [x, y]]) => { const g = el('g', { transform: `translate(${x},${y})` }, capaV); el('rect', { x: -17, y: -8.500, width: 34, height: 17, rx: 3 }, g); return { ref, g, t: txt(g, '', 0, 4.500, 'v-volt') }; });

  // ---------- interfaz ----------
  const ctl = k => k.pos
    ? `<div class="v-seg" role="group">${k.pos.map(([v, t]) => `<button type="button" data-ctl="${esc(k.id)}" data-v="${esc(v)}">${esc(t)}</button>`).join('')}</div>`
    : `<button type="button" class="v-sw" role="switch" data-ctl="${esc(k.id)}"><i></i>${esc(k.txt)}</button>`;
  cont.className = W > 780 ? 'vivo ancho' : 'vivo'; // un circuito largo ocupa toda la fila, con el tester debajo
  cont.innerHTML = `${cfg.controles.length ? `<div class="v-mandos" aria-label="Mandos del circuito">${cfg.controles.map(ctl).join('')}</div>` : ''}
    <div class="v-hoja"><div class="v-scroll"></div>
      <div class="v-pie"><p class="v-ley"><span><i class="pos"></i>Con 12 V</span>${cfg.cincoV || c.id === 'red_can' || c.id === 'sonda_oxigeno' || c.id === 'abs' ? '<span><i class="sen"></i>Señal</span>' : ''}<span><i class="mas"></i>Masa</span><span><i class="sin"></i>Sin corriente</span></p>
      <div class="v-herr"><button type="button" data-z="v" aria-pressed="false" title="Mostrar los voltajes">V</button><button type="button" data-z="-" aria-label="Alejar">−</button><button type="button" data-z="+" aria-label="Acercar">+</button><button type="button" data-z="t" aria-label="Pantalla completa" title="Pantalla completa">⛶</button></div></div></div>
    <div class="v-panel"><div class="v-tabs" role="tablist">${[['medir', 'Tester'], ['guia', 'Buscar la falla'], ['fallas', 'Simular falla']].map(([k, t]) => `<button type="button" role="tab" data-modo="${k}">${t}</button>`).join('')}</div><div class="v-cuerpo" aria-live="polite"></div></div>`;
  const sc = cont.querySelector('.v-scroll'), cuerpo = cont.querySelector('.v-cuerpo'); sc.append(svg);

  // ---------- pintar ----------
  function resolverYPintar() {
    sol = resolver(c, st.e, st.falla);
    const { V, I, activo } = sol, tono = {}; // tono: color de cada pin, el del cable que llega a él
    for (const h of hilos) {
      if (!h) continue;
      const i = h.w.refs[0].k, x = c.conexiones[i], corta = st.falla?.cable === i && st.falla.tipo === 'abierta';
      const v = corta ? V[x.desde] : Math.max(V[x.desde], V[x.hasta]), fluye = Math.abs(I[i]) > 0.02;
      const t = color(x.desde, v, V, h.w.f.masa || fluye || /masa/.test(x.desde + x.hasta));
      if (!corta) tono[x.desde] = tono[x.hasta] = t + (h.w.rol === 'mando' ? (fluye ? '' : ' fina') : fluye ? (h.w.rol === 'potencia' ? ' gruesa' : ' media') : '');
      h.g.setAttribute('class', `v-hilo ${t}${fluye ? ' fluye' : ''}${corta ? ' cortado' : ''}${st.falla?.cable === i && st.falla.tipo === 'mala' ? ' malo' : ''}`);
      h.fl.classList.toggle('inv', (I[i] < 0) !== h.inverso);
    }
    for (const [id, n] of Object.entries(nodos)) {
      const a = activo[id] || 0, k = n.k; if (!k) { n.g.classList.toggle('mal', st.falla?.tipo === 'descargada'); continue; }
      n.g.classList.toggle('on', k.tipo === 'conmutador' ? !!a : a > 0.55); n.g.classList.toggle('debil', a > 0.08 && a <= 0.55); n.g.classList.toggle('mal', st.falla?.comp === id);
      k.selector?.(a);
      for (const [p, l] of k.patas || []) { const r = id + '.' + p; if (r in V) l.setAttribute('class', 'v-pata ' + (tono[r] || color(r, V[r], V, /masa/.test(p)))); }
    }
    for (const q of etqs) { const v = V[q.ref]; q.t.textContent = num(v); q.g.setAttribute('class', v > 7 ? 'pos' : v > 1 ? 'sen' : ''); }
    svg.classList.toggle('con-voltios', st.voltios); cont.querySelector('[data-z="v"]').setAttribute('aria-pressed', st.voltios);
    cont.querySelectorAll('[data-ctl]').forEach(b => { const v = st.e[b.dataset.ctl]; if (b.dataset.v !== undefined) { b.classList.toggle('si', String(v) === b.dataset.v); b.setAttribute('aria-pressed', String(v) === b.dataset.v); } else b.setAttribute('aria-checked', !!v); });
    cont.querySelectorAll('[data-modo]').forEach(b => { b.classList.toggle('si', b.dataset.modo === st.modo); b.setAttribute('aria-selected', b.dataset.modo === st.modo); });
    const p = st.punto && puntos[st.punto]; punta.style.display = p ? '' : 'none'; if (p) punta.setAttribute('transform', `translate(${p})`);
    panel();
  }
  // color de un punto: 12 V, señal (menos de 7 V), masa o suelto. Sin voltaje es masa solo si está unido a ella.
  const color = (ref, v, V, masa) => v > (cfg.cincoV ? 6 : 7) ? 'pos' : v > 1 || (c.id === 'sonda_oxigeno' && v > .05 && /señal$/.test(ref) && !/masa/.test(ref)) ? 'sen' : masa || conMasa(ref, V) ? 'mas' : 'sin';
  function conMasa(ref, V) { return c.conexiones.some(x => (x.desde === ref || x.hasta === ref) && /masa\.masa/.test(x.hasta)) || Math.abs(V[ref]) < 1 && c.componentes.some(k => ref.startsWith(k.id + '.') && ['modulo', 'computador', 'modulo_abs'].includes(k.tipo)); }
  const con = () => { const t = cfg.controles.map(k => k.pos ? k.pos.find(([v]) => String(v) === String(st.e[k.id]))?.[1] : `${k.txt}: ${st.e[k.id] ? 'sí' : 'no'}`); return t.length ? t.join(' · ') : ''; };
  const pantalla = (v, sub) => `<div class="v-tester"><b>${v}<small>V</small></b><span>${sub}</span></div>`;
  const NIV = () => { const [a, b] = escala(c), n = x => String(x).replace('.', ','); return [`Nada (menos de ${n(a)} V)`, `Bajo (${n(a)} a ${n(b)} V)`, `Bueno (más de ${n(b)} V)`]; };
  const linkPunto = ref => `<button type="button" class="enlace" data-ir="${esc(ref)}">${esc(nombrePunto(c, ref))}</button>`;
  function consejo(f) {
    const k = c.componentes.find(x => x.id === f.comp);
    if (f.tipo === 'descargada') return 'Cárgala y pruébala antes de seguir: con la batería baja todas las mediciones engañan.';
    if (f.cable !== undefined) return /^Masa/.test(f.txt) ? 'Limpia y aprieta el punto de masa. Con el circuito funcionando, la caída a negativo de batería debe ser casi 0 V.' : 'Mide continuidad del cable con la batería desconectada y revisa conectores, empalmes y zonas donde el arnés roza o se dobla.';
    if (k?.tipo === 'fusible') return `${k.codigo ? `Es el ${/^\d|^N/.test(k.codigo) ? 'fusible ' : ''}${k.codigo}${k.amperes ? ` de ${k.amperes} A` : ''}${k.ubicacion ? ` (${k.ubicacion})` : ''}. ` : ''}Si se vuelve a cortar, hay un corto o un consumo que buscar: no pongas uno de más amperaje.`;
    if (k?.tipo === 'rele') return 'Cámbialo por otro igual de la misma caja para confirmar.';
    return COMPONENTES.find(t => t.id === k?.tipo)?.comoProbar[0] || '';
  }
  function panel() {
    if (st.modo === 'medir') {
      const r = st.punto, k = r && c.componentes.find(x => x.id === r.slice(0, r.indexOf('.'))), t = k && COMPONENTES.find(x => x.id === k.tipo);
      cuerpo.innerHTML = (st.falla ? `<p class="v-paso">Falla simulada: ${esc(st.falla.txt)} <button type="button" class="enlace" data-quitar>Quitar</button></p>` : '') + (r ? `${pantalla(num(sol.V[r]), st.falla ? 'Con la falla simulada' : 'Lo que debería marcar')}
          <p class="v-donde"><b>${esc(nombrePunto(c, r))}</b>Punta roja en ese punto y negra en el negativo de la batería.${con() ? ` <span>${esc(con())}</span>` : ''}</p>
          ${k.ubicacion || k.amperes ? `<p class="v-real">${esc([k.codigo, k.amperes ? String(k.amperes).replace('.', ',') + ' A' : '', k.ubicacion].filter(Boolean).join(' · '))}</p>` : ''}
          ${dibujoPieza(c.id, k, r.slice(r.indexOf('.') + 1), Object.keys(nodos[k.id]?.k?.pines || {}))}
          ${t ? `<details><summary>Cómo probar: ${esc(t.nombre.toLowerCase())}</summary><ul class="limpia">${t.comoProbar.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>` : ''}`
        : `${pantalla('--,-', 'Toca un cable o una pieza del dibujo')}<p class="v-donde">Mueve los mandos de arriba y mira por dónde pasa la corriente. El tester marca lo que debería haber en cada punto.</p>`);
    } else if (st.modo === 'fallas') {
      const f = st.falla, sano = f && resolver(c, st.e).V, dif = f ? Object.keys(puntos).filter(r => nivel(c, sano[r]) !== nivel(c, sol.V[r])).slice(0, 6) : [];
      cuerpo.innerHTML = `<label class="campo">Falla que quieres ver<select data-falla><option value="">Ninguna: circuito bueno</option>${FALLAS.map(x => `<option value="${esc(x.id)}" ${f?.id === x.id ? 'selected' : ''}>${esc(x.txt)}</option>`).join('')}</select></label>
        ${!f ? '<p class="v-donde">Elige una falla y el dibujo se comporta como el auto con esa falla.</p>' : dif.length ? `<table class="tabla v-comp-t"><tr><th>Dónde medir</th><th>Bueno</th><th>Con falla</th></tr>${dif.map(r => `<tr><td>${linkPunto(r)}</td><td>${num(sano[r])} V</td><td><b>${num(sol.V[r])} V</b></td></tr>`).join('')}</table><p class="fuente">${esc(consejo(f))}</p>`
          : `<p class="v-donde">Con los mandos así, esta falla no cambia ningún voltaje: ${f.comp ? 'llegan bien el positivo y la masa, y la pieza no trabaja.' : 'prueba moviendo los mandos.'}</p><p class="fuente">${esc(consejo(f))}</p>`}`;
    } else guia();
  }
  // ---------- buscar la falla ----------
  function guia() {
    const G = st.guia;
    if (!G) { cuerpo.innerHTML = `<p class="v-donde"><b>Mide en el auto y la app descarta</b>Te dice dónde poner el tester. Anotas lo que marca y en pocas mediciones queda la causa.</p><div class="botones"><button type="button" class="boton acento" data-g="empezar">Empezar</button></div>`; return; }
    const quedan = sospechosas(c, G.m, FALLAS), sig = quedan.length > 1 ? G.sig ?? (G.sig = siguientePunto(c, st.e, quedan, G.m.map(m => m.ref))) : null;
    const hechas = G.m.length ? `<ol class="v-hechas">${G.m.map(m => `<li>${esc(nombrePunto(c, m.ref))}: <b>${esc(NIV()[m.nivel].split(' (')[0].toLowerCase())}</b></li>`).join('')}</ol>` : '';
    const pie = `<div class="diag-pie">${G.m.length ? '<button type="button" class="enlace" data-g="atras">Corregir la última</button>' : ''}<button type="button" class="enlace" data-g="empezar">Empezar de nuevo</button></div>`;
    if (sig) {
      if (st.punto !== sig.ref) { st.punto = sig.ref; const p = puntos[sig.ref]; punta.style.display = ''; punta.setAttribute('transform', `translate(${p})`); centrar(sig.ref); }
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
  let esc1 = 1;
  const escalar = (n, cx = sc.clientWidth / 2) => { const v = Math.max(.4, Math.min(2.6, n)), k = v / esc1, x = (sc.scrollLeft + cx) * k - cx; esc1 = v; svg.style.width = W * v + 'px'; sc.scrollLeft = x; };
  const ajustar = () => { if (!sc.clientWidth) return; const f = (sc.clientWidth - 2) / W, total = cont.classList.contains('total'); esc1 = 1; escalar(total ? Math.max(.62, Math.min(f, (sc.clientHeight - 8) / A, 1.7)) : Math.max(.74, Math.min(f, 1.15))); };
  function centrar(ref) { const p = puntos[ref]; if (!p) return; sc.scrollTo({ left: (p[0] - x0) * esc1 - sc.clientWidth / 2, top: (p[1] - y0) * esc1 - sc.clientHeight / 2, behavior: 'smooth' }); }
  cont.addEventListener('click', ev => {
    const q = s => ev.target.closest(s); let b;
    if ((b = q('[data-ctl]'))) { const k = cfg.controles.find(x => x.id === b.dataset.ctl); st.e = { ...st.e, [k.id]: k.pos ? k.pos.find(([v]) => String(v) === b.dataset.v)[0] : st.e[k.id] ? 0 : 1 }; if (st.guia) st.guia.sig = undefined; resolverYPintar(); }
    else if ((b = q('[data-modo]'))) { st.modo = b.dataset.modo; if (st.modo !== 'fallas' && st.falla) st.falla = null; resolverYPintar(); }
    else if ((b = q('[data-z]'))) { const z = b.dataset.z; if (z === 'v') { st.voltios = !st.voltios; resolverYPintar(); } else if (z === 't') { cont.classList.toggle('total'); ajustar(); } else escalar(esc1 * (z === '+' ? 1.3 : 1 / 1.3)); }
    else if ((b = q('[data-ir]'))) { st.punto = b.dataset.ir; resolverYPintar(); centrar(st.punto); }
    else if ((b = q('[data-g]'))) { if (b.dataset.g === 'empezar') { st.guia = { m: [] }; st.falla = null; } else { st.guia.m.pop(); st.guia.sig = undefined; } st.punto = null; resolverYPintar(); }
    else if ((b = q('[data-nivel]'))) { st.guia.m.push({ ref: st.guia.sig.ref, estado: st.e, nivel: +b.dataset.nivel }); st.guia.sig = undefined; resolverYPintar(); }
    else if ((b = q('[data-ver-falla]'))) { st.falla = FALLAS.find(f => f.id === b.dataset.verFalla); st.modo = 'fallas'; st.punto = null; resolverYPintar(); hoja(); }
    else if (q('[data-quitar]')) { st.falla = null; resolverYPintar(); }
    else if (q('.vivo-svg')) tocar(ev);
  });
  cont.addEventListener('change', ev => { if (!ev.target.matches('[data-falla]')) return; st.falla = FALLAS.find(f => f.id === ev.target.value) || null; st.punto = null; resolverYPintar(); });
  function tocar(ev) {
    const m = svg.getScreenCTM(), x = (ev.clientX - m.e) / m.a, y = (ev.clientY - m.f) / m.d, k = ev.target.closest('.v-comp'), w = ev.target.closest('.v-hilo');
    if (!k && !w) return;
    const refs = k ? Object.keys(puntos).filter(r => r.startsWith(k.dataset.comp + '.')) : [w.dataset.ref];
    // el pin más cercano a donde se tocó
    const ref = refs.map(r => [r, Math.hypot(puntos[r]?.[0] - x, puntos[r]?.[1] - y)]).sort((a, b) => a[1] - b[1])[0]?.[0];
    if (ref) poner(ref, 'medir');
  }
  const hoja = () => { const r = cont.querySelector('.v-hoja').getBoundingClientRect(); if (r.top < 60 || r.top > innerHeight * .6) cont.scrollIntoView({ block: 'start', behavior: 'smooth' }); };
  svg.addEventListener('keydown', ev => { const k = ev.target.closest?.('.v-comp'); if (k && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); poner(Object.keys(puntos).find(r => r.startsWith(k.dataset.comp + '.')), 'medir'); } });
  cont.addEventListener('keydown', ev => { if (ev.key === 'Escape' && cont.classList.contains('total')) { cont.classList.remove('total'); ajustar(); } });
  // acercar con dos dedos (con uno se desliza la hoja)
  const dedos = new Map(); let pz = null;
  sc.addEventListener('pointerdown', ev => { dedos.set(ev.pointerId, ev); if (dedos.size === 2) { const [a, b] = [...dedos.values()]; pz = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), e: esc1 }; } });
  sc.addEventListener('pointermove', ev => { if (!dedos.has(ev.pointerId)) return; dedos.set(ev.pointerId, ev); if (pz && dedos.size === 2) { const [a, b] = [...dedos.values()]; escalar(pz.e * Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / pz.d, (a.clientX + b.clientX) / 2 - sc.getBoundingClientRect().left); } });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) sc.addEventListener(t, ev => { dedos.delete(ev.pointerId); pz = null; });
  let ancho = 0;
  const ro = new ResizeObserver(() => { if (sc.clientWidth !== ancho) { ancho = sc.clientWidth; ajustar(); } }); ro.observe(sc);

  if (op.modo) { st.modo = op.modo; if (op.modo === 'guia') st.guia = { m: [] }; }
  resolverYPintar();
  return {
    pieza(id) { const r = Object.keys(puntos).find(r => r.startsWith(id + '.')); if (r) { poner(r, 'medir'); centrar(r); hoja(); return; }
      const k = c.componentes.find(k => k.id === id); if (!k) return; // la masa no es un punto del dibujo: cada pieza lleva la suya
      st.punto = null; st.modo = 'medir'; resolverYPintar(); cuerpo.innerHTML = `<h3>${esc(k.nombre)}</h3>${dibujoPieza(c.id, k, '')}`; cont.querySelector('.v-panel').scrollIntoView({ block: 'center', behavior: 'smooth' }); },
    ir(ref) { if (!puntos[ref]) return; poner(ref, 'medir'); centrar(ref); hoja(); },
    buscar() { st.modo = 'guia'; st.guia = { m: [] }; st.falla = null; resolverYPintar(); hoja(); },
  };
}
