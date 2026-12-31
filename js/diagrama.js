// Visor de esquemas eléctricos: dibuja uno o varios circuitos tipo en una hoja
// con el formato de los manuales de taller:
//   - marco con cuadrícula (columnas 1..n, filas A..F) y cajetín de título;
//   - barra de positivo de batería (B+, borne 30) arriba y masa de carrocería
//     (borne 31) abajo; la batería a la izquierda;
//   - la corriente baja por cada circuito, en columnas lado a lado;
//   - símbolos compactos sobre el cable con su código (F1, S1, K1, E1, M1…);
//   - cables coloreados por función (potencia, mando, masa): los circuitos tipo
//     no tienen colores de cable reales, que cambian en cada modelo.
// Interacción: pestañas por circuito (se resalta en amarillo), tocar un cable
// ilumina el recorrido de la corriente y tocar un componente muestra sus
// conexiones (lo tocado queda en rosado); lista Mando / Potencia con
// coordenadas; buscador; zoom con botones, rueda, pellizco y arrastre.

import { COMPONENTES } from '../conocimiento/componentes.js';
import { COLORES_CABLE } from '../conocimiento/normas.js';

const COLOR = Object.fromEntries(COLORES_CABLE.map(c => [c.id, c]));
const numCL = n => String(n).replace('.', ',');
// Rótulo corto de un cable levantado: "RD/WH 0,5" (abreviatura IEC, o el nombre si no tiene).
export function rotuloCable(d) {
  if (!d) return '';
  const ab = id => id ? (COLOR[id]?.iec || id) : '';
  const col = [ab(d.color), ab(d.franja)].filter(Boolean).join('/');
  return [col, d.seccion ? numCL(d.seccion) : ''].filter(Boolean).join(' ');
}
export function textoCable(d) {
  if (!d) return '';
  const col = d.color ? d.color + (d.franja ? ' con franja ' + d.franja : '') : '';
  return [col, d.seccion ? numCL(d.seccion) + ' mm²' : ''].filter(Boolean).join(', ');
}

const NS = 'http://www.w3.org/2000/svg';
const H = 72;            // alto de un componente (de su pin de arriba al de abajo)
const SLOT = 152;        // ancho reservado para un componente en línea (símbolo + rótulo)
const COL = 56;          // separación de pines en relés y componentes de caja
const PIST = 11;         // separación entre pistas de cables
const M = 46;            // margen interior del marco

const MEDIDAS = { H, SLOT, COL, PIST, M, TEXTO: 118 };
const DEVUELVE = new Set(['sensor_5v', 'sensor_temperatura', 'sensor_rueda', 'sensor_map', 'mariposa', 'pedal']); // su señal vuelve al módulo que los alimenta

const LETRA = { fusible: 'F', interruptor: 'S', conmutador: 'S', empalme: 'X', rele: 'K', ampolleta: 'E', led: 'E', motor: 'M', motor_partida: 'M', alternador: 'G', bocina: 'H', modulo: 'A', solenoide: 'Y', diodo: 'V', computador: 'A', bobina: 'T', resistencia: 'R', terminador: 'R', motor_limpia: 'M', toma: 'X', sonda_o2: 'B', sensor_5v: 'B', sensor_temperatura: 'B', sensor_rueda: 'B', modulo_abs: 'A', nodo_can: 'A', obd: 'X', sensor_map: 'B', mariposa: 'M', pedal: 'B', sensor_hall: 'B', sensor_inductivo: 'B', sensor_picado: 'B', bobina_doble: 'T' };
const CAJA = new Set(['rele', 'motor_partida', 'alternador', 'modulo', 'conmutador', 'computador', 'motor_limpia', 'sonda_o2', 'sensor_5v', 'modulo_abs', 'nodo_can', 'obd', 'sensor_map', 'mariposa', 'pedal', 'sensor_hall', 'sensor_inductivo', 'sensor_picado', 'bobina_doble']);
const INTERNO = {
  fusible: [['entrada', 'salida']], interruptor: [['entrada', 'salida']], conmutador: [['C', '1'], ['C', '2'], ['C', '3'], ['C', '4'], ['P', '1']], empalme: [['entradas', 'salidas']], diodo: [['ánodo', 'cátodo']],
  ampolleta: [['+', '-']], led: [['+', '-']], motor: [['+', '-']], bocina: [['+', '-']], solenoide: [['+', '-']],
  rele: [['30', '87'], ['86', '85']],
  motor_partida: [['30', 'masa'], ['50', 'masa']],
  alternador: [['D+', 'masa']],
  computador: [['alimentación', 'masa'], ['contacto', 'masa'], ['S1', 'masa'], ['S2', 'masa'], ['S3', 'masa'], ['S4', 'masa'], ['alimentación', '5V'], ['masa sensor', 'masa']],
  bobina: [['+', '-']], resistencia: [['+', '-']], toma: [['+', '-']], terminador: [['a', 'b']], motor_limpia: [['baja', 'masa'], ['alta', 'masa']], sonda_o2: [['calef +', 'calef -']], sensor_5v: [['5V', 'señal'], ['5V', 'masa']], sensor_temperatura: [['señal', 'masa']],
  modulo_abs: [['bomba', 'masa'], ['válvulas', 'masa'], ['contacto', 'masa'], ['testigo', 'masa']], nodo_can: [['alimentación', 'masa']], obd: [['16', '4']],
  modulo: [['alimentación', 'masa'], ['entradas', 'masa'], ['salidas', 'masa']],
};
const PIN_RELE = { '86': ['arriba', 0], '30': ['arriba', 1], '85': ['abajo', 0], '87': ['abajo', 1], '87a': ['abajo', 2] };
// al editar se muestran también los pines sin cable; estos van abajo
const PIN_ABAJO = new Set(['salida', 'salidas', '1', '2', '3', '4', '-', 'masa', 'red', 'cátodo']);
const ROL = { potencia: 'Potencia', mando: 'Mando', masa: 'Masa' };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// ===================================================================
// 1. Modelo y disposición
// ===================================================================
// op.vivo: disposición del dibujo en vivo (js/vivo.js): cada masa se dibuja en su lugar en vez de bajar
// a una barra común, y lo que cuelga directo de la batería se acerca a lo que alimenta.
export function armar(circuitos, pinesDe, op = {}) {
  const { H, SLOT, COL, PIST, M, TEXTO } = { ...MEDIDAS, ...op.medidas };
  const comps = [];            // {gid, ci, id, tipo, nombre, codigo, rango, x, y, pines:{pin:{lado,col}} }
  const porGid = {};
  const cables = [];           // {n, a, pa, b, pb, rol, refs:[{ci,k}], pts}
  const contador = {};
  const BAT = 'BAT', MASA = 'MASA';

  circuitos.forEach((c, ci) => {
    const tipoDe = Object.fromEntries(c.componentes.map(k => [k.id, k.tipo]));
    const gidDe = id => tipoDe[id] === 'bateria' ? BAT : tipoDe[id] === 'masa' ? MASA : ci + ':' + id;
    for (const k of c.componentes) {
      if (k.tipo === 'bateria' || k.tipo === 'masa') continue;
      const L = LETRA[k.tipo] || 'X';
      contador[L] = (contador[L] || 0) + 1;
      const o = { gid: gidDe(k.id), ci, id: k.id, tipo: k.tipo, nombre: k.nombre, codigo: k.codigo || k.conector || L + contador[L], conector: k.conector, pin: k.pin, volt: k.volt, corto: k.corto, amperes: k.amperes, ubicacion: k.ubicacion, tapa: k.tapa, puesto: k.puesto, sitio: k.sitio, placa: k.placa, reales: k.reales, pines: {} };
      comps.push(o); porGid[o.gid] = o;
    }
    c.conexiones.forEach((x, k) => {
      const [a, pa] = x.desde.split('.'), [b, pb] = x.hasta.split('.');
      const ga = gidDe(a), gb = gidDe(b);
      // el cable masa -> negativo de batería se repite en cada circuito: uno solo
      if ((ga === MASA && gb === BAT) || (ga === BAT && gb === MASA)) {
        let neg = cables.find(w => w.neg);
        if (!neg) { neg = { n: cables.length, a: MASA, pa: 'masa', b: BAT, pb: '-', rol: 'masa', refs: [], neg: true }; cables.push(neg); }
        neg.refs.push({ ci, k });
        return;
      }
      const datos = ['color', 'franja', 'seccion', 'pinDesde', 'pinHasta', 'nota'].some(k => x[k]) ? { color: x.color, franja: x.franja, seccion: x.seccion, pinDesde: x.pinDesde, pinHasta: x.pinHasta, nota: x.nota, cod: x.cod, resp: x.resp } : null;
      cables.push({ n: cables.length, a: ga, pa, b: gb, pb, rol: x.rol, refs: [{ ci, k }], datos, tierraEn: x.tierra || x.cuerpo });
    });
  });

  // ---- filas: camino más largo desde la batería (sin la rama que carga hacia ella) ----
  const rango = { [BAT]: 0 };
  const todas = cables.filter(w => w.a !== MASA && w.b !== MASA && !(w.a !== BAT && DEVUELVE.has(porGid[w.a].tipo)));
  // un sensor que cuelga del computador y le devuelve la señal no lo empuja hacia abajo: sin esto la vuelta lo mandaba al fondo de la hoja
  const CEREBRO = new Set(['computador', 'modulo']);
  const alcanza = (de, a) => { const v = new Set([de]), q = [de]; while (q.length) { const g = q.pop(); for (const w of todas) if (w.a === g && w.b !== BAT && !v.has(w.b)) { if (w.b === a) return true; v.add(w.b); q.push(w.b); } } return false; };
  const dir = todas.filter(w => !(w.a !== BAT && w.a !== w.b && CEREBRO.has(porGid[w.b]?.tipo) && (!CEREBRO.has(porGid[w.a].tipo) || todas.every(z => z.b !== w.a || z.a === w.b)) && alcanza(w.b, w.a)));
  const haciaBat = new Set();
  for (let it = 0, cambio = true; cambio && it <= comps.length; it++) {
    cambio = false;
    for (const w of dir) if ((w.b === BAT || haciaBat.has(w.b)) && w.a !== BAT && !haciaBat.has(w.a)) { haciaBat.add(w.a); cambio = true; }
  }
  for (let it = 0, cambio = true; cambio && it <= comps.length; it++) {
    cambio = false;
    for (const w of dir) {
      if (rango[w.a] === undefined || w.b === BAT || haciaBat.has(w.b)) continue;
      const n = rango[w.a] + 1;
      if (n <= comps.length && (rango[w.b] === undefined || n > rango[w.b])) { rango[w.b] = n; cambio = true; }
    }
  }
  for (let it = 0, cambio = true; cambio && it <= comps.length; it++) {
    cambio = false;
    for (const w of dir) for (const [u, v] of [[w.a, w.b], [w.b, w.a]]) {
      if (rango[u] !== undefined && rango[v] === undefined && v !== BAT) { rango[v] = rango[u] + 1; cambio = true; }
    }
  }
  // lo que todavía no llega a la batería (a medio dibujar) se ordena desde su propio comienzo
  const solos = new Set(comps.filter(c => rango[c.gid] === undefined).map(c => c.gid));
  if (solos.size) {
    const ds = dir.filter(w => solos.has(w.a) && solos.has(w.b) && w.a !== w.b);
    solos.forEach(g => { rango[g] = 1; });
    for (let it = 0, cambio = true; cambio && it < solos.size; it++) {
      cambio = false;
      for (const w of ds) if (rango[w.a] + 1 > rango[w.b] && rango[w.a] < comps.length) { rango[w.b] = rango[w.a] + 1; cambio = true; }
    }
  }
  if (op.vivo) for (let it = 0; it < 4; it++) for (const c of comps) {
    const antes = dir.filter(w => w.b === c.gid), despues = dir.filter(w => w.a === c.gid && w.b !== BAT);
    if (antes.length && antes.every(w => w.a === BAT) && despues.length) rango[c.gid] = Math.max(1, Math.min(...despues.map(w => rango[w.b])) - 1);
  }
  comps.forEach(c => { c.rango = Math.max(1, rango[c.gid] ?? 1); });
  // op.baja {id: filas}: piezas que bajan de fila para que el dibujo quepa a lo ancho; arrastran lo que cuelga de ellas
  if (op.baja) {
    const antes = new Map(comps.map(c => [c.gid, c.rango])), cuelga = dir.filter(w => antes.get(w.b) > antes.get(w.a));
    comps.forEach(c => { c.rango += op.baja[c.id] || 0; });
    for (let it = 0, cambio = true; cambio && it <= comps.length; it++) { cambio = false; for (const w of cuelga) if (porGid[w.b].rango <= porGid[w.a].rango) { porGid[w.b].rango = porGid[w.a].rango + 1; cambio = true; } }
  }
  const maxR = Math.max(1, ...comps.map(c => c.rango));
  const rangoDe = g => g === BAT ? 0 : g === MASA ? maxR + 1 : porGid[g].rango;

  // relé que recibe la corriente por el 87 y la entrega por el 30 (inversor de dos relés): en vivo se dibuja dado vuelta
  if (op.vivo) for (const w of cables) if (w.pb === '87' && porGid[w.b]?.tipo === 'rele') { porGid[w.b].vuelta = true; if (cables.some(z => z.b === w.b && z.pb === '87a')) porGid[w.b].llega = true; } // llega: la corriente también entra por el 87a
  const pinRele = (c, p) => c.vuelta ? { ...PIN_RELE, 30: ['abajo', 1], 87: ['arriba', 1], ...(c.llega ? { '87a': ['arriba', 2] } : {}) }[p] : PIN_RELE[p];

  // ---- lado de cada pin ----
  for (const w of cables) for (const [g, p, otro] of [[w.a, w.pa, w.b], [w.b, w.pb, w.a]]) {
    const c = porGid[g];
    if (!c || c.pines[p]) continue;
    if (c.tipo === 'rele' && PIN_RELE[p]) { c.pines[p] = { lado: pinRele(c, p)[0], col: pinRele(c, p)[1] }; continue; }
    const lado = otro === MASA ? 'abajo' : rangoDe(otro) < c.rango ? 'arriba' : 'abajo';
    c.pines[p] = { lado };
    (c.orden ||= []).push(p); // un objeto ordena solo sus claves numéricas: aquí queda el orden de los cables
  }
  if (pinesDe) for (const c of comps) {
    const todos = pinesDe(c.tipo), puestos = { ...c.pines };
    c.pines = {};
    for (const p of todos) {
      const otro = todos.length === 2 && !CAJA.has(c.tipo) && puestos[todos.find(x => x !== p)];
      c.pines[p] = puestos[p] || (c.tipo === 'rele' ? { lado: pinRele(c, p)[0], col: pinRele(c, p)[1] }
        : { lado: otro ? (otro.lado === 'arriba' ? 'abajo' : 'arriba') : PIN_ABAJO.has(p) ? 'abajo' : 'arriba' });
    }
  }
  for (const c of comps) {
    c.caja = CAJA.has(c.tipo);
    if (c.tipo === 'rele') { c.cols = c.pines['87a'] ? 3 : 2; continue; }
    const arr = Object.entries(c.pines).filter(([, v]) => v.lado === 'arriba').map(([p]) => p);
    const ab = Object.entries(c.pines).filter(([, v]) => v.lado === 'abajo').map(([p]) => p);
    const deBat = p => cables.some(w => (w.a === c.gid && w.pa === p && w.b === BAT) || (w.b === c.gid && w.pb === p && w.a === BAT));
    if (c.tipo === 'computador' && c.orden) for (const l of [arr, ab]) l.sort((p, q) => c.orden.indexOf(p) - c.orden.indexOf(q));
    arr.sort((p, q) => deBat(p) - deBat(q));
    arr.forEach((p, i) => { c.pines[p].col = i; });
    ab.forEach((p, i) => { c.pines[p].col = i; });
    c.cols = Math.max(1, arr.length, ab.length);
    if (!c.caja && c.cols > 1) c.caja = true;
  }

  // ---- redes (cables agrupados por su extremo de arriba) y pistas ----
  const fin = w => {
    if (w.b === MASA) return { de: [w.a, w.pa], a: [w.b, w.pb], masa: true };
    if (w.a === MASA) return { de: [w.b, w.pb], a: [w.a, w.pa], masa: true };
    return rangoDe(w.a) <= rangoDe(w.b) ? { de: [w.a, w.pa], a: [w.b, w.pb] } : { de: [w.b, w.pb], a: [w.a, w.pa] };
  };
  const redes = new Map();
  for (const w of cables) {
    w.f = fin(w);
    if (w.neg) continue;
    const k = w.f.de.join('.');
    if (!redes.has(k)) redes.set(k, []);
    redes.get(k).push(w);
  }
  const pistasCirc = {}; // ci -> [cantidad por hueco]
  const pistaDe = new Map();
  for (const [k] of redes) {
    const g = k.split('.')[0];
    if (g === BAT) continue;
    const c = porGid[g];
    const arr = pistasCirc[c.ci] || (pistasCirc[c.ci] = []);
    pistaDe.set(k, arr[c.rango] = (arr[c.rango] || 0) + 1);
  }
  // aire bajo cada fila: en vivo cabe ahí el símbolo de masa, y solo donde hay uno
  const conMasa = new Set(cables.filter(w => w.f.masa && !w.neg).map(w => porGid[w.f.de[0]]?.rango));
  const aire = op.aire || 0; // op.aire: lugar para el color de cada cable, sobre la pieza a la que llega
  const baseDe = r => op.vivo ? (conMasa.has(r) ? (aire ? 50 : 38) + (op.pieMasa || 0) : aire ? 20 : 14) : 16;
  const pistas = r => Math.max(0, ...Object.values(pistasCirc).map(a => a[r] || 0));

  // ---- alturas de fila (compartidas por todos los circuitos) ----
  const yBus = M + 34;
  const yFila = [];
  let y = yBus + 46;
  for (let r = 1; r <= maxR; r++) { y += (op.llega?.[r] || 0) * 11; yFila[r] = y; y += H + (op.vivo ? baseDe(r) + 4 : 34) + pistas(r) * PIST + 16 + aire; }
  const yMasa = y + 6;
  comps.forEach(c => { c.y = yFila[c.rango]; });

  // ---- columnas: cada circuito en su bloque; cada componente bajo su "padre" ----
  const xBat = M + 34;
  const yBat = op.vivo ? yFila[1] + H / 2 : (yBus + yMasa) / 2;
  const llegan = {}; // cables que entran a cada fila por el costado
  let cursor = xBat + (op.inicio ?? 140);
  const EJE = op.vivo ? 28 : 22; // eje de una pieza en línea: en vivo queda a plomo con el primer pin de las cajas
  const pinX = (c, p) => c.x + (c.caja ? 28 + (c.pines[p]?.col ?? 0) * COL : EJE);
  const pinPos = (g, p) => {
    if (g === BAT) return { x: xBat, y: p === '-' ? yBat + 26 : yBat - 26, lado: p === '-' ? 'abajo' : 'arriba' };
    const c = porGid[g];
    const l = c.pines[p]?.lado || 'abajo';
    return { x: pinX(c, p), y: l === 'arriba' ? c.y : c.y + H, lado: l };
  };
  // en la última fila, si hay varias piezas y por abajo solo sale la masa, el rótulo va debajo de cada una
  if (op.ancho) for (const c of comps) c.bajo = c.rango === maxR && comps.filter(o => o.ci === c.ci && o.rango === maxR).length > 2
    && Object.entries(c.pines).every(([p, v]) => v.lado === 'arriba' || cables.some(w => w.f?.masa && w.f.de[0] === c.gid && w.f.de[1] === p));
  // op.ancho: en pantallas angostas cada pieza ocupa solo lo que mide su rótulo
  const ancho = c => op.ancho ? op.ancho(c) : c.caja ? 28 + (c.cols - 1) * COL + 28 + TEXTO - (op.vivo && c.tipo === 'conmutador' ? 34 : 0) : Math.max(SLOT, op.holgura?.(c) || 0);

  circuitos.forEach((circ, ci) => {
    const delC = comps.filter(c => c.ci === ci);
    const inicio = cursor;
    const pinesOrden = c => Object.entries(c.pines).sort((u, v) => (u[1].col ?? 0) - (v[1].col ?? 0));
    const colocar = clave => {
      for (let r = 1; r <= maxR; r++) {
        const fila = delC.filter(c => c.rango === r);
        const deseo = c => {
          for (const [p, v] of pinesOrden(c)) {
            if (v.lado !== 'arriba') continue;
            const xs = cables.filter(w => (w.a === c.gid && w.pa === p) || (w.b === c.gid && w.pb === p))
              .map(w => w.a === c.gid ? [w.b, w.pb] : [w.a, w.pa])
              .filter(([g]) => g !== BAT && g !== MASA && porGid[g].x !== undefined && porGid[g].rango < r)
              .map(([g, q]) => pinX(porGid[g], q));
            if (xs.length) return xs.reduce((s, x) => s + x, 0) / xs.length - pinX({ ...c, x: 0 }, p);
          }
          return null;
        };
        const ds = fila.map(c => [c, deseo(c), clave ? clave(c) : 0]);
        ds.sort((u, v) => (u[1] ?? 1e9) - (v[1] ?? 1e9) || u[2] - v[2]);
        let borde = inicio;
        for (const [c, d] of ds) { c.x = Math.max(d ?? borde, borde); borde = c.x + ancho(c) + 8; }
        // la fila se pasa del ancho disponible: se corre a la izquierda, también bajo la batería, que solo ocupa la primera
        if (op.cabe && borde > op.cabe) {
          let tope = op.cabe - 14, piso = r === 1 ? inicio : 8;
          for (const [c] of [...ds].reverse()) { c.x = Math.min(c.x, tope - ancho(c)); tope = c.x - 8; }
          for (const [c] of ds) { c.x = Math.max(c.x, piso); piso = c.x + ancho(c) + 8; }
        }
      }
    };
    colocar(null);
    // segunda pasada: lo que va a la izquierda abajo (p. ej. la bobina del relé) va a la izquierda arriba
    const clave = (c, prof = 0) => {
      if (prof > 6) return c.x;
      const w = cables.find(w => (w.a === c.gid || w.b === c.gid) && w.a !== MASA && w.b !== MASA && rangoDe(w.a === c.gid ? w.b : w.a) > c.rango);
      if (!w) return c.x;
      const [g, p] = w.a === c.gid ? [w.b, w.pb] : [w.a, w.pa];
      const t = porGid[g];
      return t.caja ? pinX(t, p) : clave(t, prof + 1);
    };
    const claves = new Map(delC.map(c => [c.gid, clave(c)]));
    colocar(c => claves.get(c.gid));
    // el conector OBD2 queda bajo los módulos: corrido, sus cables no bajan por la misma línea que los de ellos
    if (op.vivo) for (const c of delC) if (c.tipo === 'obd') {
      c.x += 24;
      if (op.ancho) { let borde = c.x + ancho(c) + 8; for (const o of delC.filter(o => o.rango === c.rango && o.x > c.x - 24).sort((u, v) => u.x - v.x)) { o.x = Math.max(o.x, borde); borde = o.x + ancho(o) + 8; } }
    }
    // dos cables que se cruzan entre los mismos dos pares de pines quedarían uno sobre otro: la pieza se corre media columna
    if (op.vivo) for (const c of delC) {
      const pares = cables.filter(w => w.f.a[0] === c.gid && porGid[w.f.de[0]] && porGid[w.f.de[0]] !== c).map(w => [pinX(porGid[w.f.de[0]], w.f.de[1]), pinX(c, w.f.a[1])]), cerca = (a, b) => Math.abs(a - b) < 8;
      if (!pares.some(([s, t], i) => !cerca(s, t) && pares.some(([s2, t2], j) => j > i && cerca(t, s2) && cerca(t2, s)))) continue;
      c.x += COL / 2; let borde = c.x + ancho(c) + 8;
      for (const o of delC.filter(o => o !== c && o.rango === c.rango && o.x > c.x - COL / 2).sort((u, v) => u.x - v.x)) { o.x = Math.max(o.x, borde); borde = o.x + ancho(o) + 8; }
    }
    // pistas en vivo: si un cable baja justo donde otro sale, el que sale dobla antes, para que no se pisen
    if (op.vivo) for (let f = 1; f <= maxR; f++) {
      const ks = [...redes.keys()].filter(k => !k.startsWith('BAT.') && porGid[k.split('.')[0]].ci === ci && porGid[k.split('.')[0]].rango === f && redes.get(k).some(w => !w.f.masa));
      const sale = Object.fromEntries(ks.map(k => { const i = k.indexOf('.'); return [k, pinX(porGid[k.slice(0, i)], k.slice(i + 1))]; }));
      const llega = Object.fromEntries(ks.map(k => [k, redes.get(k).filter(w => !w.f.masa).map(w => pinPos(...w.f.a).x)]));
      const falta = [...ks], orden = [];
      while (falta.length) {
        const i = falta.findIndex(k => !falta.some(o => o !== k && llega[k].some(x => Math.abs(x - sale[o]) < 12 && Math.abs(x - sale[k]) > 1)));
        orden.push(...falta.splice(Math.max(0, i), 1));
      }
      orden.forEach((k, i) => pistaDe.set(k, i + 1));
    }
    // rectángulos para detectar choques
    const rects = delC.map(c => op.ancho ? { x1: c.x + (c.caja ? (aire ? -6 : 6) : EJE - 16), x2: c.x + op.ancho(c) - 4, y1: c.y + 4, y2: c.y + H - 4 } : c.caja
      ? { x1: c.x + (aire ? -6 : 6), x2: c.x + 28 + (c.cols - 1) * COL + 22 + (op.vivo ? TEXTO - 24 : 0), y1: c.y + 4, y2: c.y + H - 4 }
      : { x1: c.x + EJE - 16, x2: c.x + (op.vivo ? ancho(c) - 14 : EJE + 16), y1: c.y + 4, y2: c.y + H - 4 });
    if (op.cabe) rects.push({ x1: xBat - 26, x2: xBat + 42, y1: yBat - 34, y2: yBat + 54 }); // la batería: ningún cable le pasa por encima
    const derecha = Math.max(inicio, ...delC.map(c => c.x + ancho(c)));
    let nCarril = 0;
    const xCarril = () => derecha + 4 + (nCarril++) * PIST;
    const choca = (x, y1, y2) => rects.some(R => x > R.x1 && x < R.x2 && Math.max(y1, y2) > R.y1 && Math.min(y1, y2) < R.y2);
    const llegadas = {};

    for (const [k, ws] of redes) {
      const [g, p] = k.split('.');
      const delCirc = g === BAT ? ws.filter(w => w.refs[0].ci === ci) : (porGid[g].ci === ci ? ws : []);
      if (!delCirc.length) continue;
      const s = pinPos(g, p);
      const yP = g === BAT ? yBus : porGid[g].y + H + baseDe(porGid[g].rango) + (pistaDe.get(k) - 1) * PIST;
      for (const w of delCirc) {
        const [tg, tp] = w.f.a;
        if (w.f.masa && op.vivo) { w.pts = [[s.x, s.y], [s.x, s.y + 12]]; w.tierra = true; continue; }
        if (w.f.masa) {
          w.pts = !choca(s.x, s.y + 1, yMasa) ? [[s.x, s.y], [s.x, yMasa]]
            : (xl => [[s.x, s.y], [s.x, yP], [xl, yP], [xl, yMasa]])(xCarril());
          continue;
        }
        const t = pinPos(tg, tp);
        const rT = rangoDe(tg);
        const pre = g === BAT ? [[s.x, s.y], [s.x, yBus]] : [[s.x, s.y]];
        const x0 = pre[pre.length - 1][0];
        if (t.lado === 'abajo' || !choca(t.x, yP + 1, t.y - 1)) {
          w.pts = [...pre, [x0, yP], [t.x, yP], [t.x, t.y]];
        } else {
          const xl = xCarril();
          const yL = t.y - 14 - aire - (llegan[rT] = llegadas[rT] = (llegadas[rT] || 0) + 1) * (op.vivo ? 11 : 4);
          w.pts = [...pre, [x0, yP], [xl, yP], [xl, yL], [t.x, yL], [t.x, t.y]];
        }
        // quitar puntos repetidos
        w.pts = w.pts.filter((q, i, a) => i === 0 || q[0] !== a[i - 1][0] || q[1] !== a[i - 1][1]);
      }
    }
    cursor = derecha + 18 + nCarril * PIST + 40;
  });
  // varios cables entrando por el costado de una fila: se vuelve a armar con lugar para ellos, así no pasan sobre las piezas de arriba
  if (op.vivo && !op.llega && Object.values(llegan).some(n => n > 1)) return armar(circuitos, pinesDe, { ...op, llega: llegan });
  // negativo de batería
  const neg = cables.find(w => w.neg);
  if (neg) neg.pts = [[xBat, yBat + 26], [xBat, yMasa]];
  cables.forEach(w => { if (!w.pts) w.pts = []; });

  const anchoHoja = Math.max(cursor + 120, 700);
  return { comps, porGid, cables, rangoDe, yBus, yMasa, yBat, xBat, anchoHoja, altoHoja: yMasa + 100 };
}

// ===================================================================
// 2. Dibujo
// ===================================================================
function el(n, attrs = {}, padre) {
  const e = document.createElementNS(NS, n);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (padre) padre.append(e);
  return e;
}
function texto(padre, s, x, y, cls) { const t = el('text', { x, y, class: cls }, padre); t.textContent = s; return t; }
function lineas(s, max) {
  const out = []; let ln = '';
  for (const p of String(s).split(/\s+/)) { if ((ln + ' ' + p).trim().length > max && ln) { out.push(ln); ln = p; } else ln = (ln + ' ' + p).trim(); }
  if (ln) out.push(ln);
  return out.length > 3 ? [...out.slice(0, 2), out.slice(2).join(' ').slice(0, max - 1) + '…'] : out;
}

// símbolo vertical en línea, centrado en (0,0), de -H/2 a H/2
function simboloLinea(g, tipo) {
  const L = (x1, y1, x2, y2, cls) => el('line', { x1, y1, x2, y2, class: cls || '' }, g);
  const h = H / 2;
  switch (tipo) {
    case 'fusible':
      L(0, -h, 0, -11); L(0, 11, 0, h);
      el('rect', { x: -6, y: -11, width: 12, height: 22, rx: 1.5 }, g); L(0, -11, 0, 11, 'centro');
      break;
    case 'interruptor':
      L(0, -h, 0, -11); el('circle', { cx: 0, cy: -11, r: 2.4, class: 'lleno' }, g);
      L(0, 11, -10, -8); el('circle', { cx: 0, cy: 11, r: 2.4, class: 'lleno' }, g); L(0, 11, 0, h);
      break;
    case 'ampolleta': case 'led':
      L(0, -h, 0, -11); L(0, 11, 0, h);
      el('circle', { cx: 0, cy: 0, r: 11 }, g); L(-7.8, -7.8, 7.8, 7.8); L(-7.8, 7.8, 7.8, -7.8);
      break;
    case 'motor':
      L(0, -h, 0, -12); L(0, 12, 0, h); el('circle', { cx: 0, cy: 0, r: 12 }, g); texto(g, 'M', 0, 5, 'simb-txt');
      break;
    case 'bocina':
      L(0, -h, 0, -11); L(0, 11, 0, h);
      el('rect', { x: -11, y: -11, width: 22, height: 22, rx: 2 }, g);
      el('path', { d: 'M-6,-4 L-2,-4 L4,-8 L4,8 L-2,4 L-6,4 Z', class: 'lleno' }, g);
      break;
    default:
      L(0, -h, 0, -10); L(0, 10, 0, h); el('rect', { x: -8, y: -10, width: 16, height: 20 }, g);
  }
}

// componente de caja (relé, motor de partida, alternador, módulo)
function simboloCaja(g, c) {
  const w = 28 + (c.cols - 1) * COL + 28;
  el('rect', { x: 0, y: 6, width: w, height: H - 12, rx: 4, class: c.tipo === 'rele' ? 'caja-rele' : 'caja' }, g);
  const px = col => 28 + col * COL;
  for (const [p, v] of Object.entries(c.pines)) {
    const x = px(v.col ?? 0);
    if (v.lado === 'arriba') el('line', { x1: x, y1: 0, x2: x, y2: 6 }, g); else el('line', { x1: x, y1: H - 6, x2: x, y2: H }, g);
    const corto = { masa: '31', alimentación: '+', salidas: 'OUT', entradas: 'IN', red: 'CAN' }[p] ?? p;
    texto(g, corto, x + 4, v.lado === 'arriba' ? 17 : H - 10, 'etq-pin');
  }
  if (c.tipo === 'rele') {
    const x0 = px(0), x1 = px(1);
    el('line', { x1: x0, y1: 6, x2: x0, y2: 22 }, g); el('rect', { x: x0 - 6, y: 22, width: 12, height: 26, class: 'bobina' }, g); el('line', { x1: x0, y1: 48, x2: x0, y2: H - 6 }, g);
    el('line', { x1: x1, y1: 6, x2: x1, y2: 24 }, g); el('line', { x1: x1, y1: 46, x2: x1, y2: H - 6 }, g);
    if (c.pines['87a']) { // en reposo el 30 queda unido al 87a
      el('path', { d: `M${px(2)},${H - 6} V53 H${x1 + 13} V46` }, g);
      el('line', { x1, y1: 24, x2: x1 + 12, y2: 46 }, g);
    } else el('line', { x1: x1, y1: 46, x2: x1 - 9, y2: 26 }, g);
    el('line', { x1: x0 + 6, y1: 35, x2: x1 - 5, y2: 35, class: 'fino' }, g);
  } else if (c.tipo === 'conmutador') {
    const cx = w / 2, cy = H / 2;
    el('circle', { cx: cx - 12, cy, r: 2.6, class: 'lleno' }, g);
    el('circle', { cx: cx + 12, cy: cy - 9, r: 2.6, class: 'lleno' }, g);
    el('circle', { cx: cx + 12, cy: cy + 9, r: 2.6, class: 'lleno' }, g);
    el('line', { x1: cx - 12, y1: cy, x2: cx + 10, y2: cy - 8 }, g);
  } else {
    const cx = w / 2;
    el('circle', { cx, cy: H / 2, r: 13 }, g);
    texto(g, c.tipo === 'alternador' ? 'G' : c.tipo === 'modulo' ? 'ECU' : 'M', cx, H / 2 + 5, c.tipo === 'modulo' ? 'simb-txt chico' : 'simb-txt');
    if (c.tipo === 'alternador') el('path', { d: `M${cx - 5},${H / 2 + 9} q2.5,-3 5,0 t5,0`, class: 'fino-solido' }, g);
  }
  return w;
}

// Símbolo suelto, para botones y listas.
export function icono(tipo) {
  const svg = el('svg', { viewBox: '-38 -38 76 76', class: 'ico-simb', 'aria-hidden': 'true' });
  if (CAJA.has(tipo)) {
    const pines = tipo === 'rele' ? { 86: { lado: 'arriba', col: 0 }, 30: { lado: 'arriba', col: 1 }, 85: { lado: 'abajo', col: 0 }, 87: { lado: 'abajo', col: 1 } } : {};
    const cols = tipo === 'rele' ? 2 : 1, an = 28 + (cols - 1) * COL + 28, k = 64 / Math.max(an, H);
    simboloCaja(el('g', { transform: `scale(${k}) translate(${-an / 2},${-H / 2})` }, svg), { tipo, pines, cols });
  } else if (tipo === 'masa') for (const [x, y] of [[16, -4], [10, 4], [4, 12]]) el('line', { x1: -x, x2: x, y1: y, y2: y }, svg) && (x === 16 && el('line', { x1: 0, x2: 0, y1: -26, y2: -4 }, svg));
  else simboloLinea(svg, tipo);
  return svg.outerHTML;
}

function dibujar(mod, titulo, cajetin, editando) {
  const { comps, cables, yBus, yMasa, yBat, xBat, anchoHoja, altoHoja } = mod;
  const svg = el('svg', { viewBox: `0 0 ${anchoHoja} ${altoHoja}`, class: 'esquema-svg', role: 'img', 'aria-label': 'Esquema eléctrico' });
  const raiz = el('g', { class: 'raiz' }, svg);

  // ---- marco y cuadrícula ----
  const marco = el('g', { class: 'marco' }, raiz);
  const fx1 = 14, fy1 = 14, fx2 = anchoHoja - 14, fy2 = altoHoja - 14, b = 18;
  el('rect', { x: fx1, y: fy1, width: fx2 - fx1, height: fy2 - fy1, class: 'marco-ext' }, marco);
  el('rect', { x: fx1 + b, y: fy1 + b, width: fx2 - fx1 - 2 * b, height: fy2 - fy1 - 2 * b, class: 'marco-int' }, marco);
  const nCol = Math.max(4, Math.round((fx2 - fx1 - 2 * b) / 170));
  const nFil = Math.max(4, Math.min(8, Math.round((fy2 - fy1 - 2 * b) / 105)));
  const anchoCol = (fx2 - fx1 - 2 * b) / nCol, altoFil = (fy2 - fy1 - 2 * b) / nFil;
  for (let i = 0; i <= nCol; i++) {
    const x = fx1 + b + i * anchoCol;
    el('line', { x1: x, y1: fy1, x2: x, y2: fy1 + b }, marco); el('line', { x1: x, y1: fy2 - b, x2: x, y2: fy2 }, marco);
    if (i < nCol) { texto(marco, i + 1, x + anchoCol / 2, fy1 + 13, 'marco-txt'); texto(marco, i + 1, x + anchoCol / 2, fy2 - 5, 'marco-txt'); }
  }
  for (let j = 0; j <= nFil; j++) {
    const y = fy1 + b + j * altoFil;
    el('line', { x1: fx1, y1: y, x2: fx1 + b, y2: y }, marco); el('line', { x1: fx2 - b, y1: y, x2: fx2, y2: y }, marco);
    if (j < nFil) { const L = String.fromCharCode(65 + j); texto(marco, L, fx1 + 9, y + altoFil / 2 + 4, 'marco-txt'); texto(marco, L, fx2 - 9, y + altoFil / 2 + 4, 'marco-txt'); }
  }
  const coord = (x, y) => String.fromCharCode(65 + Math.max(0, Math.min(nFil - 1, Math.floor((y - fy1 - b) / altoFil)))) + Math.max(1, Math.min(nCol, Math.floor((x - fx1 - b) / anchoCol) + 1));
  // cajetín
  const cw = 230, ch = 66, cx0 = fx2 - b - cw - 6, cy0 = fy2 - b - ch - 6;
  el('rect', { x: cx0, y: cy0, width: cw, height: ch, class: 'cajetin' }, marco);
  el('line', { x1: cx0, y1: cy0 + 26, x2: cx0 + cw, y2: cy0 + 26 }, marco);
  texto(marco, titulo, cx0 + 8, cy0 + 18, 'cajetin-tit');
  const [c1, c2] = cajetin || ['Circuitos tipo · Hoja 1 de 1', 'Genérico: no corresponde a un vehículo real'];
  texto(marco, String(c1).slice(0, 46), cx0 + 8, cy0 + 42, 'cajetin-txt');
  texto(marco, String(c2).slice(0, 46), cx0 + 8, cy0 + 57, 'cajetin-txt');

  // ---- barras ----
  const xsBus = cables.filter(w => w.f.de[0] === 'BAT' && w.pts.length > 2).map(w => w.pts[2][0]);
  const xsMasa = cables.filter(w => w.f.masa && w.pts.length).map(w => w.pts[w.pts.length - 1][0]);
  const capaHalo = el('g', { class: 'halos' }, raiz);
  const capaCables = el('g', { class: 'cables' }, raiz);
  const capaComp = el('g', { class: 'componentes' }, raiz);
  if (editando) { xsBus.push(cx0 - 14); xsMasa.push(cx0 - 14); }
  texto(capaComp, 'Barra B+ de batería, 12 V (30)', xBat + 6, yBus - 8, 'etq-barra');
  el('line', { x1: xBat, y1: yBus, x2: Math.max(xBat, ...xsBus), y2: yBus, class: 'barra barra-pos' }, capaCables);
  el('line', { x1: xBat, y1: yMasa, x2: Math.max(xBat, ...xsMasa), y2: yMasa, class: 'barra barra-masa' }, capaCables);
  const gm = el('g', { class: 'masa-simb', transform: `translate(${xBat},${yMasa})` }, capaComp);
  el('line', { x1: 0, y1: 0, x2: 0, y2: 7 }, gm); el('line', { x1: -12, y1: 7, x2: 12, y2: 7 }, gm); el('line', { x1: -7, y1: 12, x2: 7, y2: 12 }, gm); el('line', { x1: -3, y1: 17, x2: 3, y2: 17 }, gm);
  texto(capaComp, 'Masa de carrocería (31)', xBat + 18, yMasa + 18, 'etq-barra');

  // ---- cables ----
  const nodosCable = cables.map(w => {
    if (!w.pts.length) return null;
    const d = 'M' + w.pts.map(p => p.map(v => Math.round(v * 10) / 10).join(',')).join(' L');
    const halo = el('path', { d, class: 'halo' }, capaHalo);
    const g = el('g', { class: 'cable rol-' + w.rol, 'data-n': w.n }, capaCables);
    const real = w.datos?.color && COLOR[w.datos.color];
    if (real) { g.classList.add('real'); el('path', { d, class: 'borde-real' }, g); }
    const tr = el('path', { d, class: 'trazo' }, g);
    if (real) tr.style.stroke = real.hex;
    if (w.f.de[0] !== w.a) tr.classList.add('inverso');
    if (real && COLOR[w.datos.franja]) { const fr = el('path', { d, class: 'franja' }, g); fr.style.stroke = COLOR[w.datos.franja].hex; }
    const rot = rotuloCable(w.datos);
    if (rot && w.pts.length > 1) {
      // en el tramo más largo
      let mejor = 0, i0 = 0;
      for (let i = 1; i < w.pts.length; i++) { const l = Math.abs(w.pts[i][0] - w.pts[i - 1][0]) + Math.abs(w.pts[i][1] - w.pts[i - 1][1]); if (l > mejor) { mejor = l; i0 = i; } }
      const [x1, y1] = w.pts[i0 - 1], [x2, y2] = w.pts[i0];
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      const t = x1 === x2 ? el('text', { x: mx - 5, y: my, class: 'etq-cable', transform: `rotate(-90 ${mx - 5} ${my})` }, g) : el('text', { x: mx, y: my - 5, class: 'etq-cable' }, g);
      t.textContent = rot;
    }
    el('path', { d, class: 'toque' }, g);
    return { g, halo };
  });
  // uniones: donde una misma red se reparte hacia varios destinos
  const redes = new Map();
  for (const w of cables) { if (w.neg || !w.pts.length) continue; const k = w.f.de.join('.'); (redes.get(k) || redes.set(k, []).get(k)).push(w); }
  for (const ws of redes.values()) {
    if (ws.length < 2) continue;
    const puntos = new Map();
    for (const w of ws) for (const p of w.pts.slice(1)) { const k = p.join(','); puntos.set(k, (puntos.get(k) || 0) + 1); }
    for (const w of ws) {
      // primer punto donde este cable deja de compartir camino con los demás
      for (let i = 1; i < w.pts.length; i++) {
        const k = w.pts[i].join(',');
        if (puntos.get(k) < ws.length) { const [x, y] = w.pts[i - 1]; if (i > 1) el('circle', { cx: x, cy: y, r: 3.4, class: 'union' }, capaCables); break; }
      }
    }
  }
  if (editando) { xsBus.pop(); xsMasa.pop(); }
  for (const x of xsMasa) if (x !== xBat) el('circle', { cx: x, cy: yMasa, r: 3.4, class: 'union' }, capaCables);
  for (const x of xsBus) if (x !== xBat) el('circle', { cx: x, cy: yBus, r: 3.4, class: 'union' }, capaCables);

  // ---- batería ----
  const gb = el('g', { class: 'comp bateria', 'data-gid': 'BAT', transform: `translate(${xBat},${yBat})`, tabindex: 0 }, capaComp);
  el('rect', { x: -20, y: -28, width: 120, height: 56, class: 'hit' }, gb);
  const sb = el('g', { class: 'simbolo' }, gb);
  el('line', { x1: 0, y1: -26, x2: 0, y2: -9 }, sb); el('line', { x1: 0, y1: 9, x2: 0, y2: 26 }, sb);
  [[-9, 15], [-3, 8], [3, 15], [9, 8]].forEach(([yy, w]) => el('line', { x1: -w, y1: yy, x2: w, y2: yy, class: w > 10 ? 'grueso' : '' }, sb));
  texto(gb, '+', 9, -15, 'etq-pin'); texto(gb, '−', 9, 23, 'etq-pin');
  texto(gb, 'BAT', 24, -2, 'codigo'); texto(gb, 'Batería 12 V', 24, 12, 'nombre');
  const nodosComp = { BAT: gb };
  const coordDe = { BAT: coord(xBat, yBat) };

  // ---- componentes ----
  for (const c of comps) {
    const g = el('g', { class: 'comp', 'data-gid': c.gid, transform: `translate(${c.x},${c.y})`, tabindex: 0 }, capaComp);
    let xr;
    if (c.caja) {
      const w = simboloCaja(el('g', { class: 'simbolo' }, g), c);
      el('rect', { x: 0, y: 0, width: w + 110, height: H, class: 'hit' }, g);
      xr = w + 8;
    } else {
      const s = el('g', { class: 'simbolo', transform: `translate(22,${H / 2})` }, g);
      simboloLinea(s, c.tipo);
      el('rect', { x: 4, y: 4, width: SLOT - 12, height: H - 8, class: 'hit' }, g);
      xr = 40;
    }
    const lns = lineas(c.nombre, 17);
    const y0 = H / 2 - (lns.length * 12) / 2 + 2;
    texto(g, c.codigo + (c.amperes ? '  ' + numCL(c.amperes) + ' A' : ''), xr, y0, 'codigo');
    lns.forEach((ln, i) => texto(g, ln, xr, y0 + 13 + i * 12, 'nombre'));
    nodosComp[c.gid] = g;
    coordDe[c.gid] = coord(c.x + 22, c.y + H / 2);
  }
  // ---- al editar: cada pin y las dos barras se pueden tocar ----
  if (editando) {
    const capaPin = el('g', { class: 'pines' }, raiz);
    const largo = Math.max(cx0 - 14, ...xsBus, ...xsMasa);
    for (const [pin, yy, nm] of [['BAT.+', yBus, 'Barra de positivo'], ['MASA.masa', yMasa, 'Barra de masa']]) {
      const b = el('g', { class: 'pin barra-toque', 'data-pin': pin, tabindex: 0, role: 'button', 'aria-label': nm }, capaPin);
      el('line', { x1: xBat, x2: largo, y1: yy, y2: yy, class: 'pin-hit' }, b); el('line', { x1: xBat, x2: largo, y1: yy, y2: yy, class: 'pin-linea' }, b);
    }
    const punto = (pin, x, y, nm) => {
      const usado = cables.some(w => w.a + '.' + w.pa === pin || w.b + '.' + w.pb === pin);
      const g = el('g', { class: 'pin' + (usado ? ' usado' : ''), 'data-pin': pin, tabindex: 0, role: 'button', 'aria-label': nm }, capaPin);
      el('circle', { cx: x, cy: y, r: 20, class: 'pin-hit' }, g); el('circle', { cx: x, cy: y, r: 6.5, class: 'pin-punto' }, g);
    };
    punto('BAT.+', xBat, yBat - 26, 'Batería, positivo'); punto('BAT.-', xBat, yBat + 26, 'Batería, negativo');
    for (const c of comps) for (const [p, v] of Object.entries(c.pines))
      punto(c.gid + '.' + p, c.x + (c.caja ? 28 + (v.col ?? 0) * COL : 22), v.lado === 'arriba' ? c.y : c.y + H, `${c.codigo} ${c.nombre}, pin ${p}`);
  }
  return { svg, raiz, nodosCable, nodosComp, coordDe };
}

// ===================================================================
// 3. Visor: hoja + panel + interacción
// ===================================================================
export function crearVisor(cont, circuitos, opciones = {}) {
  const ed = opciones.edicion; // { pinesDe, tocar({pin|comp|cable}), vista }: dibujar tocando (js/editor.js)
  const mod = armar(circuitos, ed?.pinesDe);
  const titulo = opciones.titulo || (circuitos.length === 1 ? circuitos[0].nombre : 'Circuitos tipo');
  const { svg, raiz, nodosCable, nodosComp, coordDe } = dibujar(mod, titulo, opciones.cajetin, !!ed);
  const { comps, porGid, cables, rangoDe } = mod;
  const varios = circuitos.length > 1;

  cont.classList.add('visor');
  cont.classList.toggle('editando', !!ed);
  cont.innerHTML = `
    <div class="visor-hoja"><div class="visor-zoom">
      <button type="button" data-z="+" aria-label="Acercar">+</button>
      <button type="button" data-z="-" aria-label="Alejar">−</button>
      <button type="button" data-z="0" aria-label="Ajustar a la pantalla" title="Ajustar">⤢</button></div></div>
    <aside class="visor-panel">
      <input class="buscador" type="search" placeholder="Buscar componente" aria-label="Buscar componente">
      ${varios ? `<div class="pestanas" role="tablist">
        <button type="button" role="tab" data-ci="">Todo el esquema</button>
        ${circuitos.map((c, i) => `<button type="button" role="tab" data-ci="${i}">${esc(c.nombre)}</button>`).join('')}</div>` : ''}
      <div class="visor-info"></div>
    </aside>`;
  const hoja = cont.querySelector('.visor-hoja');
  hoja.prepend(svg);
  const panel = cont.querySelector('.visor-info');
  const buscador = cont.querySelector('.buscador');

  // ---------- grafo de la corriente ----------
  const sig = new Map(), ant = new Map();
  const arista = (u, v, n) => { (sig.get(u) || sig.set(u, []).get(u)).push([v, n]); (ant.get(v) || ant.set(v, []).get(v)).push([u, n]); };
  for (const w of cables) arista(w.a + '.' + w.pa, w.b + '.' + w.pb, w.n);
  for (const c of comps) for (const [p, q] of (INTERNO[c.tipo] || [])) arista(c.gid + '.' + p, c.gid + '.' + q, null);
  const alcanzar = (ini, mapa) => {
    const vistos = new Set([ini]), cola = [ini], ns = new Set();
    while (cola.length) { const u = cola.shift(); if ((u !== ini && /^(BAT|MASA)\./.test(u)) || (mapa === ant && /^BAT\./.test(u))) continue; for (const [v, n] of (mapa.get(u) || [])) { if (n !== null) ns.add(n); if (!vistos.has(v)) { vistos.add(v); cola.push(v); } } }
    return { nodos: vistos, ns };
  };

  // ---------- estado ----------
  const st = { ci: varios ? (opciones.circuito ?? null) : 0, sel: null, q: '' };
  const nombreDe = g => g === 'BAT' ? 'BAT Batería' : g === 'MASA' ? 'Masa de carrocería' : porGid[g].codigo + ' ' + porGid[g].nombre;
  const pinTxt = (g, p) => g === 'MASA' || ['entrada', 'salida'].includes(p) ? '' : ` <span class="chip">${esc(p)}</span>`;

  function grupos(ci) {
    // Mando y Potencia: cada componente con los pines que usa en ese grupo, en el orden de la corriente.
    // Un cable de masa cuenta como mando si sale de un componente que solo está en el mando.
    const deCirc = cables.filter(w => w.refs.some(r => r.ci === ci));
    const enRol = (g, rol) => deCirc.some(w => w.rol === rol && (w.a === g || w.b === g));
    const out = {};
    for (const rol of ['mando', 'potencia']) {
      const vistos = new Map();
      for (const w of deCirc) {
        const r = w.rol === 'masa' ? (enRol(w.f.de[0], 'potencia') ? 'potencia' : 'mando') : w.rol;
        if (r !== rol) continue;
        for (const [g, p] of [[w.a, w.pa], [w.b, w.pb]]) {
          if (g === 'MASA' || g === 'BAT') continue;
          if (!vistos.has(g)) vistos.set(g, []);
          if (!vistos.get(g).includes(p)) vistos.get(g).push(p);
        }
      }
      const ORDEN = ['86', '85', '30', '87', '87a', '50', 'B+', 'D+'];
      const pos = p => (ORDEN.indexOf(p) + 1) || 99;
      out[rol] = [...vistos.entries()].map(([g, ps]) => ({ c: porGid[g], pines: [...ps].sort((p, q) => pos(p) - pos(q)) }))
        .sort((u, v) => rangoDe(u.c.gid) - rangoDe(v.c.gid) || u.c.x - v.c.x);
    }
    return out;
  }

  function pintar() {
    // ---- resaltado ----
    const amarillos = new Set(), rosados = new Set(), compsAm = new Set(), compsRo = new Set();
    let resumen = null;
    if (st.ci !== null) {
      cables.forEach(w => { if (w.refs.some(r => r.ci === st.ci)) amarillos.add(w.n); });
      comps.forEach(c => { if (c.ci === st.ci) compsAm.add(c.gid); }); compsAm.add('BAT');
    }
    if (st.sel?.tipo === 'cable') {
      const w = cables[st.sel.n];
      const arriba = alcanzar(w.a + '.' + w.pa, ant), abajo = alcanzar(w.b + '.' + w.pb, sig);
      amarillos.clear(); compsAm.clear();
      [w.n, ...arriba.ns, ...abajo.ns].forEach(n => amarillos.add(n)); rosados.add(w.n);
      const enCamino = new Set([...arriba.nodos, ...abajo.nodos].map(x => x.split('.')[0]));
      enCamino.forEach(g => compsAm.add(g));
      resumen = { w, recorrido: [...enCamino].filter(g => g !== 'MASA').sort((u, v) => rangoDe(u) - rangoDe(v) || (porGid[u]?.x ?? 0) - (porGid[v]?.x ?? 0)) };
    } else if (st.sel?.tipo === 'comp') {
      const g = st.sel.gid;
      amarillos.clear(); compsAm.clear();
      compsRo.add(g);
      cables.forEach(w => { if (w.a === g || w.b === g) { amarillos.add(w.n); compsAm.add(w.a); compsAm.add(w.b); } });
    }
    const hay = amarillos.size || compsAm.size || compsRo.size;
    svg.classList.toggle('con-seleccion', !!hay);
    nodosCable.forEach((nc, n) => {
      if (!nc) return;
      nc.g.classList.toggle('activo', amarillos.has(n));
      nc.halo.classList.toggle('amarillo', amarillos.has(n) && !rosados.has(n));
      nc.halo.classList.toggle('rosado', rosados.has(n));
    });
    for (const [g, nodo] of Object.entries(nodosComp)) {
      nodo.classList.toggle('activo', compsAm.has(g) || compsRo.has(g));
      nodo.classList.toggle('elegido', compsRo.has(g));
    }

    // ---- panel ----
    cont.querySelectorAll('.pestanas button').forEach(b => b.classList.toggle('si', String(st.ci ?? '') === b.dataset.ci));
    let html = '';
    const q = norm(st.q.trim());
    if (q) {
      const res = [{ gid: 'BAT', codigo: 'BAT', nombre: 'Batería', tipo: 'bateria' }, ...comps].filter(c => norm(c.codigo + ' ' + c.nombre + ' ' + c.tipo).includes(q));
      html += `<h3>Resultados</h3>${res.length ? res.map(c => filaComp(c, null)).join('') : '<p class="vacio">Ningún componente coincide.</p>'}`;
    }
    if (st.sel?.tipo === 'cable' && resumen) {
      const w = resumen.w;
      html += `<div class="sel-caja"><h3><span class="linea-mini rol-${esc(w.rol)}"></span> Cable de ${esc(ROL[w.rol].toLowerCase())}</h3>
        <p>${esc(nombreDe(w.a))}${pinTxt(w.a, w.pa)}${w.datos?.pinDesde ? ` <span class="chip">pin ${esc(w.datos.pinDesde)}</span>` : ''} → ${esc(nombreDe(w.b))}${pinTxt(w.b, w.pb)}${w.datos?.pinHasta ? ` <span class="chip">pin ${esc(w.datos.pinHasta)}</span>` : ''}</p>
        ${w.datos && (w.datos.color || w.datos.seccion) ? `<p>${w.datos.color && COLOR[w.datos.color] ? `<span class="muestra-cable" style="background:${COLOR[w.datos.color].hex}${COLOR[w.datos.franja] ? `;box-shadow:inset 0 -4px 0 ${COLOR[w.datos.franja].hex}` : ''}"></span> ` : ''}<b>${esc(textoCable(w.datos))}</b></p>` : ''}
        ${w.datos?.nota ? `<p class="fuente">${esc(w.datos.nota)}</p>` : ''}
        <p><b>Recorrido de la corriente</b></p><ol class="recorrido">${resumen.recorrido.map(g => `<li>${esc(nombreDe(g))} <span class="coord">${esc(coordDe[g] || '')}</span></li>`).join('')}<li>Masa de carrocería</li></ol>
        <p class="fuente">Para revisar este tramo con el circuito funcionando: caída de voltaje entre sus dos extremos (casi 0 V si está bien).</p></div>`;
    } else if (st.sel?.tipo === 'comp') {
      const g = st.sel.gid, c = porGid[g];
      const ficha = COMPONENTES.find(t => t.id === (c ? c.tipo : 'bateria'));
      const propios = cables.filter(w => w.a === g || w.b === g);
      html += `<div class="sel-caja"><h3>${esc(nombreDe(g))} <span class="coord">${esc(coordDe[g] || '')}</span></h3>
        ${c?.amperes || c?.ubicacion ? `<p>${c.amperes ? `<b>${numCL(c.amperes)} A</b>` : ''}${c.amperes && c.ubicacion ? ' · ' : ''}${c.ubicacion ? esc(c.ubicacion) : ''}</p>` : ''}
        ${ficha ? `<p>${esc(ficha.desc)}</p><p><b>Cómo probarlo</b></p><ul class="limpia">${ficha.comoProbar.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
        <p><b>Conexiones</b></p>${propios.map(w => `<div class="cx"><span class="linea rol-${esc(w.rol)}"></span>${esc(nombreDe(w.a))}${pinTxt(w.a, w.pa)} → ${esc(nombreDe(w.b))}${pinTxt(w.b, w.pb)}</div>`).join('')}</div>`;
    }
    if (st.ci === null) {
      if (!html) html = `<h3>${esc(titulo)}</h3><p>Elige un circuito arriba, o toca un cable o un componente en el esquema. El circuito queda resaltado en ámbar y la selección, en azul.</p>`;
    } else {
      const c = circuitos[st.ci], gr = grupos(st.ci);
      html += `<h3>${esc(c.nombre)}</h3><p>${esc(c.desc)}</p>
        ${gr.mando.length ? `<h4>Mando</h4><p class="fuente">Corriente pequeña que activa el circuito.</p>${gr.mando.map((x, i) => filaComp(x.c, x.pines, i + 1)).join('')}` : ''}
        ${gr.potencia.length ? `<h4>Potencia</h4><p class="fuente">Corriente grande hacia el consumo.</p>${gr.potencia.map((x, i) => filaComp(x.c, x.pines, i + 1)).join('')}` : ''}`;
    }
    html += leyenda();
    panel.innerHTML = html;
  }
  function filaComp(c, pines, n) {
    const det = pines ? pines.filter(p => !['entrada', 'salida', '+', '-'].includes(p)).join(' → ') : '';
    return `<button type="button" class="fila-comp ${st.sel?.gid === c.gid ? 'si' : ''}" data-gid="${esc(c.gid)}">
      ${n ? `<span class="num">${n}</span>` : ''}<span class="txt"><b>${esc(c.codigo)}</b> ${esc(c.nombre)}${det ? `<small>Pines ${esc(det)}</small>` : ''}</span><span class="coord">${esc(coordDe[c.gid] || '')}</span></button>`;
  }
  function leyenda() {
    return `<h4>Colores de cable y símbolos</h4><div class="leyenda">${Object.entries(ROL).map(([r, nm]) => `<span><i class="rol-${r}"></i>${nm}</span>`).join('')}</div>
      <p class="fuente">${cables.some(w => w.datos?.color) ? 'Los cables con rótulo (ej. RD/WH 0,5) van en su color real, con la sección en mm²; los demás, en el color de su función.' : 'En los circuitos tipo el color indica la función del cable, no su color real: ese cambia en cada modelo.'} Códigos: F fusible, S interruptor o conmutador, K relé, E ampolleta, M motor, G alternador, H bocina, A módulo.</p>`;
  }

  // ---------- eventos del panel ----------
  cont.querySelector('.visor-panel').addEventListener('click', ev => {
    const pt = ev.target.closest('.pestanas button');
    if (pt) { st.ci = pt.dataset.ci === '' ? null : +pt.dataset.ci; st.sel = null; pintar(); irACircuito(st.ci); return; }
    const fc = ev.target.closest('.fila-comp');
    if (fc) { st.sel = st.sel?.gid === fc.dataset.gid ? null : { tipo: 'comp', gid: fc.dataset.gid }; pintar(); centrarEn(fc.dataset.gid); }
  });
  buscador.addEventListener('input', () => { st.q = buscador.value; pintar(); });

  // ---------- zoom y arrastre: se mueve la ventana de vista (viewBox) sobre la hoja ----------
  const vb0 = svg.viewBox.baseVal, W0 = vb0.width, H0 = vb0.height;
  const v = { x: 0, y: 0, w: W0, h: H0 };
  // una hoja angosta (un solo circuito) toma su propio alto en vez de uno fijo
  if (!ed && W0 / H0 <= 1.6) { svg.style.height = 'auto'; svg.style.aspectRatio = `${W0} / ${H0}`; svg.style.maxHeight = '80vh'; }
  const aspecto = () => { const r = svg.getBoundingClientRect(); return r.width && r.height ? r.width / r.height : W0 / H0; };
  const limitar = () => {
    const A = aspecto(), maxW = A > W0 / H0 ? H0 * A : W0; // nunca más grande que "ver todo"
    if (v.w > maxW) { v.w = maxW; v.h = maxW / A; }
    v.x = v.w >= W0 ? (W0 - v.w) / 2 : Math.max(0, Math.min(W0 - v.w, v.x));
    v.y = v.h >= H0 ? (H0 - v.h) / 2 : Math.max(0, Math.min(H0 - v.h, v.y));
  };
  const aplicar = () => { svg.setAttribute('viewBox', `${v.x} ${v.y} ${v.w} ${v.h}`); svg.classList.toggle('con-zoom', v.w < W0 - 1 || v.h < H0 - 1); };
  const verTodo = () => {
    const A = aspecto();
    if (A > W0 / H0) { v.h = H0; v.w = H0 * A; } else { v.w = W0; v.h = W0 / A; }
    v.x = (W0 - v.w) / 2; v.y = (H0 - v.h) / 2; aplicar();
  };
  const llenarAlto = () => { const A = aspecto(); v.h = H0; v.w = H0 * A; v.x = 0; v.y = 0; limitar(); aplicar(); };
  const escalar = (f, cx = v.x + v.w / 2, cy = v.y + v.h / 2) => {
    const A = aspecto();
    const w2 = Math.max(W0 / 8, Math.min(Math.max(W0, H0 * A), v.w / f));
    const h2 = w2 / A;
    v.x = cx - (cx - v.x) * (w2 / v.w); v.y = cy - (cy - v.y) * (h2 / v.h);
    v.w = w2; v.h = h2; limitar(); aplicar();
  };
  const aSvg = (px, py) => { const r = svg.getBoundingClientRect(); return [v.x + (px - r.left) / r.width * v.w, v.y + (py - r.top) / r.height * v.h]; };
  function centrarEn(gid) {
    const n = nodosComp[gid]; if (!n) return;
    const t = n.getAttribute('transform').match(/[-\d.]+/g).map(Number);
    if (v.w > W0 / 2.2) escalar(v.w / (W0 / 2.2));
    v.x = t[0] + 40 - v.w / 2; v.y = t[1] + H / 2 - v.h / 2; limitar(); aplicar();
  }
  // en pantallas angostas la hoja se abre llenando el alto (se desliza a los lados)
  const irACircuito = ci => {
    if (ci === null || v.w >= W0 - 1) return;
    const xs = comps.filter(c => c.ci === ci).map(c => c.x);
    if (!xs.length) return;
    const x1 = Math.min(...xs), x2 = Math.max(...xs) + SLOT;
    v.x = (x1 + x2) / 2 - v.w / 2; limitar(); aplicar();
  };
  const inicial = () => {
    if (ed) { // al editar los pines tienen que quedar de un tamaño que se pueda tocar
      const r = svg.getBoundingClientRect(); if (!r.width) return;
      v.w = ed.vista?.w || Math.min(r.width / Math.min(1.25, Math.max(.85, Math.min(r.width / W0, r.height / H0))), Math.max(W0, H0 * aspecto()));
      v.h = v.w / aspecto(); v.x = ed.vista?.x ?? 0; v.y = ed.vista?.y ?? 0; ed.vista = null; limitar(); aplicar();
      return;
    }
    (aspecto() < 1.3 && W0 / H0 > 1.6 ? llenarAlto() : verTodo()); irACircuito(st.ci); };
  if (ed) inicial(); else requestAnimationFrame(inicial);
  const alCambiar = () => {
    if (!svg.isConnected) { window.removeEventListener('resize', alCambiar); return; }
    if (ed) { v.h = v.w / aspecto(); limitar(); aplicar(); } else inicial();
  };
  window.addEventListener('resize', alCambiar);
  cont.querySelector('.visor-zoom').addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.z === '+') escalar(1.4); else if (b.dataset.z === '-') escalar(1 / 1.4); else verTodo();
  });
  svg.addEventListener('wheel', ev => {
    ev.preventDefault(); const [x, y] = aSvg(ev.clientX, ev.clientY); escalar(ev.deltaY < 0 ? 1.15 : 1 / 1.15, x, y);
  }, { passive: false });
  const punteros = new Map();
  let arrastre = null, movido = false;
  svg.addEventListener('pointerdown', ev => {
    punteros.set(ev.pointerId, [ev.clientX, ev.clientY]);
    if (punteros.size === 1) { movido = false; arrastre = { x: ev.clientX, y: ev.clientY, vx: v.x, vy: v.y }; }
    else if (punteros.size === 2) { const [p, q] = [...punteros.values()]; arrastre = { pinch: Math.hypot(p[0] - q[0], p[1] - q[1]), w: v.w }; movido = true; }
  });
  svg.addEventListener('pointermove', ev => {
    if (!punteros.has(ev.pointerId) || !arrastre) return;
    punteros.set(ev.pointerId, [ev.clientX, ev.clientY]);
    const r = svg.getBoundingClientRect(), k = v.w / r.width;
    if (punteros.size === 2 && arrastre.pinch) {
      const [p, q] = [...punteros.values()];
      const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
      const [cx, cy] = aSvg((p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
      escalar(v.w / (arrastre.w * arrastre.pinch / d), cx, cy);
    } else if (punteros.size === 1 && !arrastre.pinch) {
      const dx = ev.clientX - arrastre.x, dy = ev.clientY - arrastre.y;
      if (Math.hypot(dx, dy) > 6) movido = true;
      if (movido) { v.x = arrastre.vx - dx * k; v.y = arrastre.vy - dy * k; limitar(); aplicar(); }
    }
  });
  const soltar = ev => { punteros.delete(ev.pointerId); if (punteros.size === 0) arrastre = null; };
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => svg.addEventListener(t, soltar));

  // ---------- tocar en la hoja ----------
  const refLocal = g => { // 'BAT.+', 'MASA.masa' o '0:fus1.entrada' -> pin del circuito
    const [id, p] = g.split('.');
    const t = id === 'BAT' ? 'bateria' : id === 'MASA' ? 'masa' : null;
    const k = t ? circuitos[0].componentes.find(x => x.tipo === t)?.id : id.replace(/^\d+:/, '');
    return k ? (p ? k + '.' + p : k) : null;
  };
  const tocado = t => {
    const p = t.closest('.pin'), k = t.closest('.comp'), w = t.closest('.cable');
    if (p) return { pin: refLocal(p.dataset.pin), masa: p.dataset.pin === 'MASA.masa' };
    if (k) return { comp: refLocal(k.dataset.gid) };
    if (w) return { cable: cables[+w.dataset.n].refs[0].k };
    return {};
  };
  svg.addEventListener('click', ev => {
    if (movido) { movido = false; return; }
    const gc = ev.target.closest('.cable'), gk = ev.target.closest('.comp');
    if (ed) { ed.tocar(tocado(ev.target)); return; }
    if (gk) st.sel = st.sel?.gid === gk.dataset.gid ? null : { tipo: 'comp', gid: gk.dataset.gid };
    else if (gc) st.sel = st.sel?.tipo === 'cable' && st.sel.n === +gc.dataset.n ? null : { tipo: 'cable', n: +gc.dataset.n };
    else st.sel = null;
    if (st.sel && varios && st.ci !== null) {
      // si lo tocado es de otro circuito, se pasa a esa pestaña
      const cis = st.sel.tipo === 'comp' ? (porGid[st.sel.gid] ? [porGid[st.sel.gid].ci] : []) : cables[st.sel.n].refs.map(r => r.ci);
      if (cis.length && !cis.includes(st.ci)) st.ci = cis[0];
    }
    pintar();
  });
  svg.addEventListener('keydown', ev => {
    if (ed) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); ed.tocar(tocado(ev.target)); } return; }
    const gk = ev.target.closest?.('.comp');
    if (gk && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); st.sel = { tipo: 'comp', gid: gk.dataset.gid }; pintar(); }
  });

  if (ed) return {
    vista: () => ({ x: v.x, y: v.y, w: v.w }),
    // resalta lo elegido: { pin, comp, cable }
    marcar(s = {}) {
      svg.classList.toggle('uniendo', !!s.pin);
      svg.querySelectorAll('.pin').forEach(p => p.classList.toggle('desde', !!s.pin && refLocal(p.dataset.pin) === s.pin));
      nodosCable.forEach((nc, n) => { const si = s.cable !== undefined && cables[n].refs.some(r => r.k === s.cable); nc?.halo.classList.toggle('rosado', si); });
      for (const [g, nodo] of Object.entries(nodosComp)) nodo.classList.toggle('elegido', !!s.comp && refLocal(g) === s.comp);
    },
    centrar(id) { // solo mueve la hoja si no se ve
      const gid = Object.keys(nodosComp).find(g => refLocal(g) === id), n = nodosComp[gid]; if (!n) return;
      const [x, y] = n.getAttribute('transform').match(/[-\d.]+/g).map(Number);
      if (x > v.x + 10 && x + 110 < v.x + v.w && y > v.y && y + H < v.y + v.h) return;
      v.x = x + 60 - v.w / 2; v.y = y + H / 2 - v.h / 2; limitar(); aplicar();
    },
  };
  pintar();
  return { elegirCircuito(ci) { st.ci = ci; st.sel = null; pintar(); } };
}
