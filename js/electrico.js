// Lógica eléctrica de un circuito (sin pantalla): hacia dónde va cada cable, qué función
// cumple y la revisión del diseño. La revisión compara el dibujo con reglas generales
// (positivo, masa, fusible, cortocircuito); no sabe cómo es el auto real.
import { pinesDe, revisar } from './levantados.js';

export const CARGAS = { ampolleta: ['+', '-'], led: ['+', '-'], motor: ['+', '-'], bocina: ['+', '-'], solenoide: ['+', '-'] };
// por dónde pasa la corriente dentro de un componente, sin contar los de dos posiciones
const PASO = { fusible: ['entrada', 'salida'], interruptor: ['entrada', 'salida'], empalme: ['entradas', 'salidas'], diodo: ['ánodo', 'cátodo'] };
// dos posiciones: en cada una, el común se une a un solo contacto
const POSICIONES = { conmutador: [['C', '1'], ['C', '2']], rele: [['30', '87a'], ['30', '87']] };
// para intercalar un componente en un cable
export const EN_LINEA = { fusible: ['entrada', 'salida'], interruptor: ['entrada', 'salida'], rele: ['30', '87'], empalme: ['entradas', 'salidas'] };

const SALE = new Set(['salida', '87', '87a', '1', '2', 'salidas', 'cátodo', 'señal', '-', '85', 'B+', 'masa']);
const ENTRA = new Set(['entrada', '30', '86', 'C', '+', 'ánodo', 'entradas', 'alimentación', '50']);
const DE_MANDO = new Set(['86', '85', '50', 'D+', 'entradas', 'señal', 'red']);
const idDe = e => String(e).split('.')[0], pinDe = e => String(e).split('.')[1];

function mapa(c) {
  const comp = Object.fromEntries(c.componentes.map(k => [k.id, k]));
  const esMasa = n => comp[idDe(n)]?.tipo === 'masa' || (comp[idDe(n)]?.tipo === 'bateria' && pinDe(n) === '-');
  const esPos = n => comp[idDe(n)]?.tipo === 'bateria' && pinDe(n) === '+';
  const cab = new Map(); // nodo -> [[vecino, n° de cable]]
  c.conexiones.forEach((x, k) => {
    for (const [a, b] of [[x.desde, x.hasta], [x.hasta, x.desde]]) (cab.get(a) || cab.set(a, []).get(a)).push([b, k]);
  });
  const dobles = c.componentes.filter(k => POSICIONES[k.tipo]);
  const estados = []; // cada estado: posición de cada conmutador y relé
  const n = Math.min(dobles.length, 7);
  for (let m = 0; m < 1 << n; m++) estados.push(Object.fromEntries(dobles.map((k, i) => [k.id, i < n ? (m >> i) & 1 : m & 1])));
  return { c, comp, cab, estados, esMasa, esPos };
}
const extremo = (M, t) => M.c.componentes.filter(k => k.tipo === t);
const inicioPos = M => extremo(M, 'bateria').map(k => k.id + '.+');
const inicioMasa = M => [...extremo(M, 'bateria').map(k => k.id + '.-'), ...extremo(M, 'masa').map(k => k.id + '.masa')];

// Recorre desde `ini` con los interruptores cerrados. op: estado, modulo ('+' o '-': los módulos
// entregan esa polaridad por sus salidas), cargas (pasa a través de los consumos), sinFusible.
function recorrer(M, ini, op = {}) {
  const prev = new Map(ini.map(n => [n, null])), cola = [...ini];
  while (cola.length) {
    const u = cola.shift();
    if (prev.get(u) && (M.esMasa(u) || M.esPos(u))) continue;
    const ir = (v, k) => { if (!prev.has(v)) { prev.set(v, [u, k]); cola.push(v); } };
    for (const [v, k] of M.cab.get(u) || []) ir(v, k);
    const k = M.comp[idDe(u)]; if (!k) continue;
    const p = pinDe(u), pares = [];
    if (PASO[k.tipo] && !(op.sinFusible && k.tipo === 'fusible')) pares.push(PASO[k.tipo]);
    if (POSICIONES[k.tipo]) pares.push(POSICIONES[k.tipo][op.estado?.[k.id] ?? 1]);
    if (op.cargas && CARGAS[k.tipo] && k.id !== op.menos) pares.push(CARGAS[k.tipo]);
    if (k.tipo === 'modulo' && op.modulo === '+' && p === 'alimentación') ir(k.id + '.salidas');
    if (k.tipo === 'modulo' && op.modulo === '-' && p === 'masa') ir(k.id + '.salidas');
    if (k.tipo === 'alternador' && op.modulo === '-' && p === 'masa') ir(k.id + '.D+');
    for (const [a, b] of pares) { if (p === a) ir(k.id + '.' + b); else if (p === b) ir(k.id + '.' + a); }
  }
  return prev;
}

// Sentido del cable entre dos pines tocados: { desde, hasta } o { error }.
export function orientar(c, p, q) {
  const M = mapa(c);
  const masa = c.componentes.find(k => k.tipo === 'masa');
  // el negativo de la batería se une a la masa; lo demás va a la masa, no directo al borne
  if (masa && M.esMasa(p) && !M.esMasa(q)) p = masa.id + '.masa';
  if (masa && M.esMasa(q) && !M.esMasa(p)) q = masa.id + '.masa';
  if (p === q) return { error: 'Es el mismo punto. Toca otro para terminar el cable.' };
  if ((M.esPos(p) && M.esMasa(q)) || (M.esPos(q) && M.esMasa(p))) return { error: 'Eso une el positivo directo con la masa: es un cortocircuito. Pon un consumo entre medio.' };
  if (c.conexiones.some(x => (x.desde === p && x.hasta === q) || (x.desde === q && x.hasta === p))) return { error: 'Ya hay un cable entre esos dos puntos.' };
  if (M.esMasa(p) && M.esMasa(q)) return pinDe(p) === '-' ? { desde: q, hasta: p } : { desde: p, hasta: q };
  if (M.esMasa(p)) return { desde: q, hasta: p };
  if (M.esMasa(q)) return { desde: p, hasta: q };
  const alt = n => M.comp[idDe(n)]?.tipo === 'alternador' && pinDe(n) === 'B+';
  if (alt(p)) return { desde: p, hasta: q };
  if (alt(q)) return { desde: q, hasta: p };
  // un módulo que corta la masa: la corriente va del consumo (− o 85) hacia su salida
  const corta = (u, v) => M.comp[idDe(u)]?.tipo === 'modulo' && pinDe(u) === 'salidas' && ['-', '85'].includes(pinDe(v));
  if (corta(p, q)) return { desde: q, hasta: p };
  if (corta(q, p)) return { desde: p, hasta: q };
  if (M.esPos(p)) return { desde: p, hasta: q };
  if (M.esPos(q)) return { desde: q, hasta: p };
  const sp = SALE.has(pinDe(p)) - ENTRA.has(pinDe(p)), sq = SALE.has(pinDe(q)) - ENTRA.has(pinDe(q));
  if (sp > sq) return { desde: p, hasta: q };
  if (sq > sp) return { desde: q, hasta: p };
  const viva = M.estados.map(e => recorrer(M, inicioPos(M), { estado: e, modulo: '+' }));
  const con = n => viva.some(v => v.has(n));
  return con(q) && !con(p) ? { desde: q, hasta: p } : { desde: p, hasta: q };
}

// Función (potencia, mando o masa) de los cables marcados como automáticos.
export function rolesAuto(c) {
  const M = mapa(c);
  const seguir = (ini, adelante) => { // sigue la corriente por los cables en su sentido
    const vistos = new Set([ini]), cola = [ini];
    while (cola.length) {
      const u = cola.shift(), k = M.comp[idDe(u)], p = pinDe(u);
      if (!k || M.esMasa(u) || M.esPos(u)) continue;
      const sig = c.conexiones.filter(x => (adelante ? x.desde : x.hasta) === u).map(x => adelante ? x.hasta : x.desde);
      const pares = [...(PASO[k.tipo] ? [PASO[k.tipo]] : []), ...(POSICIONES[k.tipo] || [])];
      for (const [a, b] of pares) { if (p === a) sig.push(k.id + '.' + b); else if (p === b) sig.push(k.id + '.' + a); }
      for (const v of sig) if (!vistos.has(v)) { vistos.add(v); cola.push(v); }
    }
    return [...vistos];
  };
  const trabajo = n => M.esPos(n) || (CARGAS[M.comp[idDe(n)]?.tipo] && pinDe(n) === '+') || pinDe(n) === 'alimentación' || (M.comp[idDe(n)]?.tipo === 'motor_partida' && pinDe(n) === '30');
  const mando = n => DE_MANDO.has(pinDe(n)) && M.comp[idDe(n)]?.tipo !== 'empalme';
  for (const x of c.conexiones) {
    if (!x.rolAuto) continue;
    if (M.esMasa(x.desde) || M.esMasa(x.hasta)) { x.rol = 'masa'; continue; }
    const ab = seguir(x.hasta, true);
    if (ab.some(trabajo)) x.rol = 'potencia';
    else if (ab.some(mando)) x.rol = 'mando';
    else {
      const ar = seguir(x.desde, false);
      x.rol = ar.some(mando) ? 'mando' : ab.some(M.esMasa) && ar.some(n => pinDe(n) === '-') ? 'masa' : 'potencia';
    }
  }
}

// Conecta dos pines ya orientados y recalcula las funciones. Devuelve el índice del cable.
export function unir(c, { desde, hasta }) {
  c.conexiones.push({ desde, hasta, rol: 'potencia', rolAuto: true });
  rolesAuto(c);
  return c.conexiones.length - 1;
}

// Revisión del diseño. Cada aviso: { nivel: 'error' | 'duda' | 'dato', titulo, porque, comp?, cable?, arreglo? }
//   arreglo: { texto, hacer: 'cable' (desde, hasta) | 'desde' (pin) | 'insertar' (cable, tipo) | 'comp' (id) }
export function revisarDiseno(c) {
  const base = revisar(c);
  if (base.errores.length) return base.errores.map(t => ({ nivel: 'error', titulo: t, porque: 'Sin esto no se puede dibujar el esquema.' }));
  const M = mapa(c), out = [];
  const nom = k => (k.codigo ? k.codigo + ' ' : '') + k.nombre;
  const libre = n => !(M.cab.get(n) || []).length;
  const masa = c.componentes.find(k => k.tipo === 'masa');
  const aMasa = (n, texto) => masa && libre(n) ? { texto: texto || 'Conectar a masa', hacer: 'cable', desde: n, hasta: masa.id + '.masa' } : null;
  const desde = (n, texto) => libre(n) ? { texto, hacer: 'desde', pin: n } : null;
  const usados = new Set(c.conexiones.flatMap(x => [idDe(x.desde), idDe(x.hasta)]));
  const sueltos = new Set();
  for (const k of c.componentes) if (!usados.has(k.id) && k.tipo !== 'bateria' && k.tipo !== 'masa') {
    sueltos.add(k.id);
    const p = k.id + '.' + pinesDe(k.tipo)[0];
    out.push({ nivel: 'error', titulo: `Falta conectar: ${nom(k)}`, porque: 'No tiene ningún cable, así que no hace nada en el circuito.', comp: k.id, arreglo: { texto: 'Empezar un cable', hacer: 'desde', pin: p } });
  }

  const porEstado = M.estados.map(e => {
    const s = o => recorrer(M, o.modulo === '+' ? inicioPos(M) : inicioMasa(M), { estado: e, ...o });
    return { e, pos: s({ modulo: '+' }), neg: s({ modulo: '-' }) };
  });
  const enPos = n => porEstado.some(s => s.pos.has(n)), enNeg = n => porEstado.some(s => s.neg.has(n));

  // masa unida a la batería
  for (const k of extremo(M, 'masa')) {
    const bat = extremo(M, 'bateria')[0];
    if (!(recorrer(M, [k.id + '.masa'], {}).has(bat.id + '.-')) && !(M.cab.get(k.id + '.masa') || []).some(([v]) => v === bat.id + '.-'))
      out.push({ nivel: 'error', titulo: `${nom(k)}: no llega al negativo de la batería`, porque: 'La corriente tiene que volver a la batería por la masa; sin esa unión nada funciona.', arreglo: { texto: 'Unir al negativo', hacer: 'cable', desde: k.id + '.masa', hasta: bat.id + '.-' } });
  }

  // cortocircuito: del positivo a la masa sin pasar por un consumo
  for (const s of M.estados) {
    const v = recorrer(M, inicioPos(M), { estado: s });
    const fin = [...v.keys()].find(n => M.esMasa(n));
    if (!fin) continue;
    const camino = []; let cable = null;
    for (let n = fin; n; n = v.get(n)?.[0]) { const k = M.comp[idDe(n)]; if (!['bateria', 'masa'].includes(k.tipo) && camino[0] !== nom(k)) camino.unshift(nom(k)); if (cable === null && v.get(n)?.[1] !== undefined) cable = v.get(n)[1]; }
    out.push({ nivel: 'error', titulo: 'Cortocircuito: el positivo llega directo a la masa', porque: `${camino.length ? 'Pasa por ' + camino.join(', ') + ' sin ningún consumo entre medio. ' : ''}Se quemaría el fusible o el cable. Quita el cable que va a masa o pon el consumo en el camino.`, cable });
    break;
  }

  for (const k of c.componentes) {
    if (sueltos.has(k.id)) continue;
    const P = p => k.id + '.' + p, N = nom(k);
    if (CARGAS[k.tipo]) {
      const bien = porEstado.some(s => s.pos.has(P('+')) && s.neg.has(P('-')));
      const alReves = porEstado.some(s => s.pos.has(P('-')) && s.neg.has(P('+')));
      if (bien) continue;
      if (alReves) {
        if (k.tipo === 'led') out.push({ nivel: 'error', titulo: `${N}: la polaridad está al revés`, porque: 'Un LED solo enciende con el positivo en + y la masa en −.', comp: k.id });
        continue;
      }
      // ¿le llega a través de otro consumo?
      const serie = M.estados.some(e => {
        const o = { estado: e, cargas: true, menos: k.id };
        return recorrer(M, inicioPos(M), { ...o, modulo: '+' }).has(P('+')) && recorrer(M, inicioMasa(M), { ...o, modulo: '-' }).has(P('-'));
      });
      if (serie) { out.push({ nivel: 'duda', titulo: `${N}: está en serie con otro consumo`, porque: 'Los dos se reparten los 12 V y funcionan débiles. Es normal solo en algunos testigos; si no, conecta cada uno a masa por separado.', comp: k.id }); continue; }
      if (!enPos(P('+'))) out.push({ nivel: 'error', titulo: `${N}: no le llega positivo`, porque: libre(P('+')) ? 'Su pin + no tiene cable.' : 'Su pin + tiene cable, pero el camino se corta antes de llegar a la batería.', comp: k.id, arreglo: desde(P('+'), 'Conectar el +') });
      if (!enNeg(P('-'))) out.push({ nivel: 'error', titulo: `${N}: no tiene masa`, porque: libre(P('-')) ? 'Su pin − no tiene cable: la corriente entra, pero no puede volver.' : 'Su pin − tiene cable, pero el camino no llega a la masa.', comp: k.id, arreglo: aMasa(P('-')) });
      if (enPos(P('+')) && enNeg(P('-'))) out.push({ nivel: 'duda', titulo: `${N}: nunca recibe positivo y masa a la vez`, porque: 'Revisa las posiciones de los relés o conmutadores que lo alimentan.', comp: k.id });
    } else if (PASO[k.tipo]) {
      for (const p of PASO[k.tipo]) if (libre(P(p))) out.push({ nivel: 'error', titulo: `${N}: falta el cable de ${p}`, porque: 'La corriente tiene que entrar por un lado y salir por el otro.', comp: k.id, arreglo: desde(P(p), 'Conectar ese lado') });
    } else if (k.tipo === 'conmutador') {
      if (libre(P('C'))) out.push({ nivel: 'error', titulo: `${N}: falta el cable del común (C)`, porque: 'El común es el que se une con la salida 1 o con la 2.', comp: k.id, arreglo: desde(P('C'), 'Conectar el común') });
      else if (libre(P('1')) && libre(P('2'))) out.push({ nivel: 'error', titulo: `${N}: faltan las salidas 1 y 2`, porque: 'Con solo el común conectado no lleva corriente a ninguna parte.', comp: k.id, arreglo: desde(P('1'), 'Conectar la salida 1') });
      else for (const p of ['1', '2']) if (libre(P(p))) out.push({ nivel: 'dato', titulo: `${N}: la salida ${p} no tiene cable`, porque: 'Si en el auto no se usa, déjala así.', comp: k.id, arreglo: desde(P(p), `Conectar la salida ${p}`) });
    } else if (k.tipo === 'rele') {
      const [a, b] = [P('86'), P('85')];
      const ok = porEstado.some(s => (s.pos.has(a) && s.neg.has(b)) || (s.pos.has(b) && s.neg.has(a)));
      const suelto = [a, b].find(libre);
      if (!ok && suelto && !libre(suelto === a ? b : a)) {
        const p = suelto.split('.')[1];
        out.push({ nivel: 'error', titulo: `${N}: falta el cable del ${p}`, porque: 'La bobina del relé necesita positivo por un lado y masa por el otro: revisa cuál de los dos falta.', comp: k.id, arreglo: (enPos(suelto === a ? b : a) && !enNeg(suelto === a ? b : a) && aMasa(suelto, `Conectar el ${p} a masa`)) || desde(suelto, `Conectar el ${p}`) });
      } else if (!ok) {
        if (!enPos(a) && !enPos(b)) out.push({ nivel: 'error', titulo: `${N}: la bobina no recibe positivo`, porque: 'El relé solo se activa si entre 86 y 85 hay positivo por un lado y masa por el otro.', comp: k.id, arreglo: desde(a, 'Conectar el 86') || desde(b, 'Conectar el 85') });
        if (!enNeg(a) && !enNeg(b)) out.push({ nivel: 'error', titulo: `${N}: la bobina no tiene masa`, porque: 'Le falta el retorno: sin masa en la bobina el relé no se activa.', comp: k.id, arreglo: aMasa(b, 'Conectar el 85 a masa') || aMasa(a, 'Conectar el 86 a masa') });
      }
      if (libre(P('30'))) out.push({ nivel: 'error', titulo: `${N}: falta el cable del 30`, porque: 'Por el 30 entra la corriente que el relé deja pasar.', comp: k.id, arreglo: desde(P('30'), 'Conectar el 30') });
      if (libre(P('87')) && libre(P('87a'))) out.push({ nivel: 'error', titulo: `${N}: falta el cable del 87`, porque: 'Por el 87 sale la corriente hacia el consumo cuando el relé se activa.', comp: k.id, arreglo: desde(P('87'), 'Conectar el 87') });
    } else if (k.tipo === 'motor_partida' || k.tipo === 'alternador' || k.tipo === 'modulo') {
      const pin = { motor_partida: '30', alternador: 'B+', modulo: 'alimentación' }[k.tipo];
      const grave = k.tipo === 'modulo' ? 'duda' : 'error';
      if (!enPos(P(pin))) out.push({ nivel: grave, titulo: `${N}: el pin ${pin} no llega al positivo de la batería`, porque: k.tipo === 'modulo' ? 'Un módulo necesita alimentación para funcionar. Si no la mediste, puedes dejarlo así.' : 'Sin ese cable no puede trabajar.', comp: k.id, arreglo: desde(P(pin), 'Conectar ese pin') });
      if (!enNeg(P('masa'))) out.push({ nivel: grave, titulo: `${N}: no tiene masa`, porque: k.tipo === 'modulo' ? 'Un módulo necesita su masa. Si no la mediste, puedes dejarlo así.' : 'Normalmente la toma por la carcasa, atornillada al motor: se dibuja como un cable a masa.', comp: k.id, arreglo: aMasa(P('masa')) });
      if (k.tipo === 'motor_partida' && !enPos(P('50'))) out.push({ nivel: 'error', titulo: `${N}: no llega señal al 50`, porque: 'El 50 es la orden de girar que viene del contacto o del relé de partida.', comp: k.id, arreglo: desde(P('50'), 'Conectar el 50') });
    }
  }

  // consumos que salen de la batería sin fusible
  c.conexiones.forEach((x, i) => {
    const otro = M.esPos(x.desde) ? x.hasta : M.esPos(x.hasta) ? x.desde : null;
    const k = otro && M.comp[idDe(otro)];
    if (!k || ['fusible', 'motor_partida', 'alternador', 'masa'].includes(k.tipo)) return;
    const llega = new Set();
    for (const e of M.estados) for (const n of recorrer(M, [otro], { estado: e, sinFusible: true }).keys()) {
      const d = M.comp[idDe(n)];
      if ((CARGAS[d.tipo] && pinDe(n) === '+') || (d.tipo === 'rele' && ['86', '85'].includes(pinDe(n))) || (d.tipo === 'modulo' && pinDe(n) === 'alimentación')) llega.add(nom(d));
    }
    if (llega.size) out.push({ nivel: 'duda', titulo: `Falta un fusible entre la batería y ${nom(k)}`, porque: `Alimenta a ${[...llega].slice(0, 3).join(', ')} sin protección: si un cable toca la carrocería, se quema el cable. Si en el auto hay un fusible antes, agrégalo.`, cable: i, arreglo: { texto: 'Poner un fusible ahí', hacer: 'insertar', cable: i, tipo: 'fusible' } });
  });

  // cable muy delgado para su fusible. No es una tabla de amperes por sección (depende del largo, la
  // temperatura y el mazo): solo avisa cuando la proporción es tan alta que conviene volver a mirar.
  const vistos = new Set();
  for (const f of c.componentes) {
    if (f.tipo !== 'fusible' || !f.amperes) continue;
    const arriba = M.estados.map(e => recorrer(M, inicioPos(M), { estado: e, sinFusible: true }));
    const sal = ['salida', 'entrada'].map(p => f.id + '.' + p).find(n => !arriba.some(v => v.has(n)));
    if (!sal) continue;
    for (const e of M.estados) for (const [n, pr] of recorrer(M, [sal], { estado: e, sinFusible: true })) {
      const i = pr?.[1]; if (i === undefined || M.esMasa(n) || vistos.has(i)) continue;
      const s = c.conexiones[i].seccion;
      if (s && f.amperes / s > 20) { vistos.add(i); out.push({ nivel: 'duda', titulo: `El cable ${i + 1} parece delgado para un fusible de ${String(f.amperes).replace('.', ',')} A`, porque: `Está anotado de ${String(s).replace('.', ',')} mm². El fusible tiene que quemarse antes que el cable: comprueba la sección y el amperaje en el auto.`, cable: i }); }
    }
  }

  for (const k of c.componentes) if (k.tipo === 'fusible' && !k.amperes) out.push({ nivel: 'dato', titulo: `${nom(k)}: falta el amperaje`, porque: 'Está escrito en el fusible y en la tapa de la caja.', comp: k.id, arreglo: { texto: 'Anotarlo', hacer: 'comp', id: k.id } });
  const sinColor = c.conexiones.filter(x => !x.color && !(M.esMasa(x.desde) && M.esMasa(x.hasta))).length;
  if (sinColor) out.push({ nivel: 'dato', titulo: `${sinColor} ${sinColor === 1 ? 'cable sin color' : 'cables sin color'}`, porque: 'Toca cada cable en el dibujo y elige el color que ves en el auto. Si no lo sabes, déjalo sin anotar.' });
  const orden = { error: 0, duda: 1, dato: 2 };
  return out.sort((a, b) => orden[a.nivel] - orden[b.nivel]);
}

// Intercala un componente en el cable k. Devuelve el componente nuevo.
export function insertar(c, k, comp) {
  const x = c.conexiones[k], [ent, sal] = EN_LINEA[comp.tipo];
  c.componentes.push(comp);
  const { pinDesde, pinHasta, rol, ...resto } = x;
  c.conexiones.splice(k, 1,
    { ...resto, rol, rolAuto: true, hasta: comp.id + '.' + ent, ...(pinDesde ? { pinDesde } : {}) },
    { ...resto, rol, rolAuto: true, desde: comp.id + '.' + sal, ...(pinHasta ? { pinHasta } : {}) });
  rolesAuto(c);
  return comp;
}
