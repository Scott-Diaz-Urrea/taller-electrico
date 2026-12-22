// Simulación de los circuitos tipo: resuelve los voltajes de cada punto y la corriente de cada cable
// (ley de Ohm y nodos) según los mandos y una falla. Los consumos son valores típicos solo para que
// el dibujo se comporte como el circuito real: la app muestra voltajes y nunca amperajes calculados.
const V_BAT = 12.6, V_CARGA = 14.4, FUGA = 1e7; // FUGA: el tester a masa (10 MΩ)
const OHM = { ampolleta: 7, led: 700, motor: 1.4, bocina: 2.5, solenoide: 13, bobina: 1, resistencia: 0.9, toma: 2, terminador: 120 };

// controles: lo que mueve el mecánico. pos = opciones de un conmutador o de un sensor.
// contacto: fusibles que solo reciben corriente con la llave. trabajo: mandos con el circuito funcionando.
// orden: qué salidas maneja cada módulo ('masa' o '+') y con qué condición (un mando, o voltaje en un pin).
// pasos: punto del dibujo para cada paso del diagnóstico (los circuitos nuevos lo traen en `ver`).
const si = (id, txt, comp) => ({ id, txt, comp });
export const VIVO = {
  luces_freno: { controles: [si('int', 'Pisar el freno', 'int')], pasos: [null, 'fus.salida', 'int.entrada', 'int.salida', 'izq.+', 'izq.-'] },
  partida: { controles: [si('seg', 'Neutro o embrague pisado', 'seg'), si('llave', 'Girar la llave a partida', 'llave')], pasos: ['bat.+', null, 'mp.50', 'mp.30', 'mp.30', 'mp.masa', null] },
  carga: { controles: [si('llave', 'Contacto', 'llave'), si('alt', 'Motor en marcha')], pasos: ['bat.+', 'tes.-', 'bat.+', 'bat.+', 'alt.B+'] },
  electroventilador: { contacto: ['fusm'], controles: [si('contacto', 'Contacto'), si('orden', 'Motor caliente: el computador da la orden')], orden: { mando: { salidas: ['masa', 'orden'] } }, pasos: ['ven.+', 'rel.30', 'rel.86', 'rel.85', 'rel.87', 'ven.-'] },
  bocina: { controles: [si('pul', 'Apretar la bocina', 'pul')], pasos: ['boc.+', 'fus.salida', 'rel.85', 'rel.87', 'boc.+'] },
  faros: { controles: [si('int', 'Luces encendidas', 'int'), { id: 'pal', comp: 'pal', pos: [[1, 'Bajas'], [2, 'Altas']] }], pasos: [null, 'fusb.salida', 'relb.86', 'relb.87', 'bi.+', 'bi.-'] },
  alzavidrios: { reposo: 1, controles: [{ id: 'mover', pos: [['', 'Quieto'], ['sub', 'Subir'], ['baj', 'Bajar']], exclusivo: ['sub', 'baj'], ini: 'sub' }], pasos: [null, 'fus.salida', 'mot.+', null, 'baj.1'] },
  cierre_central: { reposo: 1, controles: [{ id: 'mover', pos: [['', 'Quieto'], ['cer', 'Cerrar'], ['abr', 'Abrir']], exclusivo: ['cer', 'abr'], ini: 'cer' }] },
  bomba_combustible: { contacto: ['fusm'], controles: [si('contacto', 'Contacto'), si('orden', 'Primeros segundos, o motor en marcha')], orden: { ecu: { salidas: ['masa', 'orden'] } }, pasos: ['bom.+', 'fusp.salida', 'rel.85', 'rel.87', 'bom.+', null] },
  intermitentes: { contacto: ['fus'], controles: [si('contacto', 'Contacto'), { id: 'pal', comp: 'pal', pos: [[1, 'Izquierda'], [0, 'Centro'], [2, 'Derecha']] }], orden: { des: { salidas: ['+', 'siempre'] } }, pasos: [null, null, 'fus.salida', 'des.salidas', 'pal.1', 'izd.-'], pulso: ['izd', 'izt', 'ded', 'det'] },
  aire_acondicionado: { contacto: ['fusm'], controles: [si('contacto', 'Motor en marcha'), si('boton', 'Botón A/C', 'boton'), si('pres', 'Presión de gas normal', 'pres')], orden: { ecu: { salidas: ['masa', 'pin:entradas'] } }, pasos: ['emb.+', 'emb.+', 'rel.87', 'pres.salida', 'boton.salida'] },
  retroceso: { controles: [si('llave', 'Contacto', 'llave'), si('int', 'Marcha atrás puesta', 'int')], pasos: ['fus.salida', 'int.entrada', 'int.salida', 'izq.-'] },
  inyectores: { controles: [si('llave', 'Contacto', 'llave'), si('orden', 'Motor girando: el computador da los pulsos')], orden: { ecu: { S1: ['masa', 'orden'], S2: ['masa', 'orden'], S3: ['masa', 'orden'], S4: ['masa', 'orden'] } }, pasos: ['iny1.+', null, 'iny1.-', 'ecu.masa'], pulso: ['iny1', 'iny2', 'iny3', 'iny4'] },
  luces_posicion: { controles: [si('int', 'Luces de posición', 'int')] },
  neblineros: { controles: [si('int', 'Neblineros encendidos', 'int')] },
  limpiaparabrisas: { contacto: ['fus'], controles: [si('contacto', 'Contacto'), { id: 'pal', comp: 'pal', pos: [[0, 'Apagado'], [1, 'Baja'], [2, 'Alta']], ini: 1 }, si('agua', 'Lavador', 'agua')] },
  desempanador: { contacto: ['fusm'], controles: [si('contacto', 'Contacto'), si('int', 'Desempañador encendido', 'int')] },
  toma_12v: { contacto: ['fus'], controles: [si('contacto', 'Contacto en accesorios')] },
  alimentacion_ecu: { controles: [si('llave', 'Contacto', 'llave')], orden: { ecu: { S1: ['masa', 'pin:contacto'] } } },
  encendido: { controles: [si('llave', 'Contacto', 'llave'), si('orden', 'Motor girando: el computador da los pulsos')], orden: { ecu: { S1: ['masa', 'orden'], S2: ['masa', 'orden'], S3: ['masa', 'orden'], S4: ['masa', 'orden'] } }, pulso: ['b1', 'b2', 'b3', 'b4'] },
  sonda_oxigeno: { contacto: ['fus'], controles: [si('contacto', 'Motor en marcha'), { id: 'mezcla', pos: [[0.1, 'Mezcla pobre'], [0.9, 'Mezcla rica']] }], orden: { ecu: { S1: ['masa', 'contacto'] } } },
  sensor_5v: { contacto: ['fus'], cincoV: true, controles: [si('contacto', 'Contacto'), { id: 'giro', pos: [[0.1, 'Mínimo'], [0.5, 'A la mitad'], [0.9, 'Máximo']], ini: 0.5 }] },
  sensor_temperatura: { contacto: ['fus'], cincoV: true, controles: [si('contacto', 'Contacto'), { id: 'temp', pos: [[2500, 'Motor frío'], [1000, 'Tibio'], [280, 'Caliente']], ini: 1000 }] },
  red_can: { controles: [] },
  abs: { contacto: ['fusc'], controles: [si('contacto', 'Contacto'), { id: 'prueba', pos: [[1, 'Testigo encendido'], [0, 'Testigo apagado']], ini: 0 }], orden: { abs: { testigo: ['masa', 'prueba'] } } },
  precalentamiento: { contacto: ['fusm'], controles: [si('contacto', 'Contacto'), si('orden', 'Motor frío: el computador da la orden')], orden: { ecu: { S1: ['masa', 'orden'] } } },
  ventilador_interior: { contacto: ['fusm'], controles: [si('contacto', 'Contacto'), { id: 'vel', comp: 'vel', pos: [[0, 'Apagado'], [1, 'Baja'], [2, 'Alta']], ini: 1 }] },
  direccion_electrica: { contacto: ['fusc'], controles: [si('contacto', 'Contacto'), si('orden', 'Motor en marcha y volante girando')], orden: { mod: { S1: ['+', 'pin:contacto&orden'], S2: ['masa', 'pin:contacto&orden'] } } },
  asiento_calefaccionado: { contacto: ['fus'], controles: [si('contacto', 'Contacto'), si('int', 'Botón encendido', 'int')], orden: { mod: { salidas: ['+', 'pin:entradas'] } } },
  radio: { contacto: ['fusc'], controles: [si('contacto', 'Contacto en accesorios')], orden: { rad: { S1: ['+', 'pin:contacto'] } } },
  limpialuneta: { contacto: ['fus'], controles: [si('contacto', 'Contacto'), si('int', 'Limpialuneta', 'int'), si('agua', 'Lavador', 'agua')] },
  espejos_calefaccionados: { contacto: ['fusm'], controles: [si('contacto', 'Contacto'), si('int', 'Desempañador encendido', 'int')] },
  techo_corredizo: { contacto: ['fusc'], controles: [si('contacto', 'Contacto'), si('int', 'Botón apretado', 'int')], orden: { mod: { S1: ['+', 'pin:contacto&pin:señal'], S2: ['masa', 'pin:contacto&pin:señal'] } } },
  bomba_agua: { contacto: ['fusm'], controles: [si('contacto', 'Contacto'), si('orden', 'Motor caliente: el computador da la orden')], orden: { ecu: { S1: ['masa', 'orden'] } } },
  luces_diurnas: { contacto: ['fusc'], controles: [si('contacto', 'Contacto'), si('orden', 'Faros apagados')], orden: { mod: { salidas: ['+', 'pin:entradas&orden'] } } },
  freno_mano_electrico: { contacto: ['fusc'], controles: [si('contacto', 'Contacto'), si('int', 'Botón accionado', 'int')], orden: { mod: { S1: ['+', 'pin:señal'], S2: ['masa', 'pin:señal'], S3: ['+', 'pin:señal'], S4: ['masa', 'pin:señal'] } } },
  neblinero_trasero: { controles: [si('int', 'Neblinero trasero encendido', 'int')] },
  camara_retroceso: { contacto: ['fusc'], controles: [si('contacto', 'Contacto'), si('int', 'Marcha atrás puesta', 'int')], orden: { pan: { salidas: ['+', 'pin:entradas'] } } },
  sensores_estacionamiento: { contacto: ['fus', 'fusc'], controles: [si('contacto', 'Contacto'), si('int', 'Marcha atrás puesta', 'int'), si('orden', 'Objeto cerca')], orden: { mod: { salidas: ['+', 'pin:entradas&orden'] } }, pulso: ['zum'] },
  tablero_instrumentos: { controles: [si('llave', 'Contacto', 'llave')], orden: { tab: { S1: ['+', 'pin:contacto'] } } },
  asiento_electrico: { reposo: 1, controles: [{ id: 'mover', pos: [['', 'Quieto'], ['ade', 'Adelante'], ['atr', 'Atrás']], exclusivo: ['ade', 'atr'], ini: 'ade' }] },
  lavaparabrisas: { contacto: ['fus'], controles: [si('contacto', 'Contacto'), si('agua', 'Tirar la palanca del lavador', 'agua')] },
  lavafaros: { contacto: ['fusm'], controles: [si('contacto', 'Contacto'), si('agua', 'Lavador con luces encendidas', 'agua')] },
  alarma: { controles: [si('orden', 'Alarma disparada')], orden: { mod: { S1: ['+', 'orden'], S2: ['+', 'siempre'] } }, pulso: ['sir', 'tes'] },
  caja_automatica: { controles: [si('llave', 'Contacto', 'llave'), si('sa', 'Orden al solenoide A'), { ...si('sb', 'Orden al solenoide B'), ini: 0 }], orden: { tcu: { S1: ['+', 'pin:contacto&sa'], S2: ['+', 'pin:contacto&sb'] } } },
  toma_remolque: { controles: [si('int', 'Pisar el freno', 'int')], orden: { mod: { salidas: ['+', 'pin:entradas'] } } },
  bomba_vacio: { contacto: ['fusm'], controles: [si('contacto', 'Contacto'), si('orden', 'Falta vacío: el computador da la orden')], orden: { ecu: { S1: ['masa', 'orden'] } } },
  calefactor_ptc: { contacto: ['fusm'], controles: [si('contacto', 'Motor en marcha'), si('orden', 'Hace frío: el computador da la orden')], orden: { ecu: { S1: ['masa', 'orden'] } } },
  portalon_electrico: { controles: [si('int', 'Botón apretado', 'int')], orden: { mod: { S1: ['+', 'pin:señal'], S2: ['masa', 'pin:señal'] } } },
  espejos_electricos: { reposo: 1, contacto: ['fus'], controles: [si('contacto', 'Contacto en accesorios'), { id: 'mover', pos: [['', 'Quieto'], ['sub', 'Arriba'], ['baj', 'Abajo']], exclusivo: ['sub', 'baj'], ini: 'sub' }] },
  luz_interior: { controles: [si('pta', 'Puerta abierta', 'pta'), { ...si('man', 'Interruptor de la luz', 'man'), ini: 0 }] },
  airbag: { controles: [si('llave', 'Contacto', 'llave'), si('orden', 'Primeros segundos: testigo encendido')], orden: { mod: { salidas: ['masa', 'orden'] } } },
};

export const estadoInicial = id => Object.fromEntries((VIVO[id]?.controles || []).map(c => [c.id, c.pos ? c.ini ?? c.pos[0][0] : c.ini ?? 1]));
export const pasoEnDibujo = (c, i) => c.diagnostico[i]?.ver || VIVO[c.id]?.pasos?.[i] || null;
const partir = ref => { const i = ref.indexOf('.'); return [ref.slice(0, i), ref.slice(i + 1)]; };

// Resistencias de una falla: 'abierta' corta; 'mala' deja pasar poco (masa sulfatada); 'corto' une el cable
// con la carrocería, y el fusible por el que pasa esa corriente se quema.
const MALA = 6, CORTO = 0.02, QUEMA = 120;

// op.apagada: batería desconectada · op.quemados: fusibles ya cortados · op.extra: resistencias puestas por el mecánico
export function resolver(c, estado = {}, falla = null, op = {}) {
  const cfg = VIVO[c.id] || { controles: [] }, comp = Object.fromEntries(c.componentes.map(k => [k.id, k]));
  const bat = c.componentes.find(k => k.tipo === 'bateria').id, masa = c.componentes.find(k => k.tipo === 'masa')?.id;
  const N = new Map(), nodo = r => { if (!N.has(r)) N.set(r, N.size); return N.get(r); };
  c.conexiones.forEach(x => { nodo(x.desde); nodo(x.hasta); });
  nodo(bat + '.+'); nodo(bat + '.-');
  const hay = r => N.has(r), exclusivo = cfg.controles.find(k => k.exclusivo);
  const cerrado = k => { const ct = cfg.controles.find(x => x.comp === k); return ct ? estado[ct.id] : exclusivo?.exclusivo.includes(k) ? (estado[exclusivo.id] === k ? 2 : cfg.reposo) : 1; };
  const rota = id => falla?.comp === id && falla.tipo;
  let reles = {}, V = {}, I = [], arranca = {}, R = [], S = [];
  const quemados = new Set(op.quemados);
  for (let vuelta = 0; vuelta < 12; vuelta++) {
    R = []; S = []; // R: [a, b, ohms] · S: [mas, menos, volts, ohms internos]
    const res = (a, b, o) => { if (hay(a) && hay(b)) R.push([a, b, o, undefined, pieza]); };
    let pieza = null;
    if (op.extra) R.push(...op.extra);
    if (!op.apagada) S.push([bat + '.+', bat + '.-', falla?.tipo === 'descargada' ? 10.4 : V_BAT, falla?.tipo === 'descargada' ? 0.06 : 0.012]);
    c.conexiones.forEach((x, i) => {
      const [de] = partir(x.desde), [a] = partir(x.hasta);
      if (falla?.cable === i && falla.tipo !== 'corto') { if (falla.tipo === 'mala') R.push([x.desde, x.hasta, MALA, i]); return; }
      if (falla?.cable === i) R.push([x.hasta, bat + '.-', CORTO]);
      if (de === bat && cfg.contacto?.includes(a) && !estado.contacto) return;
      R.push([x.desde, x.hasta, 0.002, i]);
    });
    for (const k of c.componentes) {
      const p = n => k.id + '.' + n, mal = rota(k.id); pieza = k.id;
      switch (k.tipo) {
        case 'fusible': if (!mal && !quemados.has(k.id)) res(p('entrada'), p('salida'), 0.004); break;
        case 'interruptor': if (!mal && cerrado(k.id)) res(p('entrada'), p('salida'), 0.01); break;
        case 'conmutador': { const s = cerrado(k.id); if (!mal && s) res(p('C'), p(String(s)), 0.01); break; }
        case 'rele':
          if (mal !== 'bobina') res(p('86'), p('85'), 85);
          if (mal !== 'contacto') { if (reles[k.id]) res(p('30'), p('87'), 0.006); else res(p('30'), p('87a'), 0.006); }
          break;
        case 'motor_partida': if (!mal) { res(p('50'), p('masa'), 1.4); if (arranca[k.id]) res(p('30'), p('masa'), 0.07); } break;
        case 'alternador':
          if (estado.alt && !mal) { S.push([p('B+'), p('masa'), V_CARGA, 0.004]); if (hay(p('D+'))) S.push([p('D+'), p('masa'), V_CARGA, 1]); }
          else if (hay(p('D+'))) res(p('D+'), p('masa'), 1);
          break;
        case 'motor_limpia': if (!mal) { res(p('baja'), p('masa'), 2.4); res(p('alta'), p('masa'), 1.4); } break;
        case 'terminador': res(p('a'), p('b'), 120); break;
        case 'sonda_o2':
          if (mal !== 'calefactor') res(p('calef +'), p('calef -'), 6);
          if (!mal || mal === 'calefactor') S.push([p('señal'), p('masa señal'), estado.contacto && !mal ? estado.mezcla ?? 0.45 : 0.45, 1000]);
          break;
        case 'sensor_5v': if (!mal) { const g = estado.giro ?? 0.5; res(p('5V'), p('señal'), 5000 * (1 - g)); res(p('señal'), p('masa'), 5000 * g); } break;
        case 'sensor_temperatura': if (!mal) res(p('señal'), p('masa'), estado.temp ?? 1000); break;
        case 'sensor_rueda': if (!mal) res(p('+'), p('señal'), 1200); break;
        case 'nodo_can': case 'obd': case 'modulo': case 'computador': case 'modulo_abs': {
          const m = p('masa'), positivos = ['alimentación', 'contacto', 'bomba', 'válvulas'].filter(n => hay(p(n)));
          positivos.forEach(n => res(p(n), m, 80));
          if (hay(p('entradas'))) res(p('entradas'), m, 10000);
          const vivo = !mal && (!positivos.length || positivos.some(n => ['alimentación', 'contacto'].includes(n) && (V[p(n)] ?? 0) - (V[m] ?? 0) > 6));
          for (const [pin, [a, cond]] of Object.entries(cfg.orden?.[k.id] || {})) {
            const manda = cond.split('&').every(q => q === 'siempre' ? true : q.startsWith('pin:') ? (V[p(q.slice(4))] ?? 0) - (V[m] ?? 0) > 6 : !!estado[q]);
            if (vivo && manda) a === 'masa' ? res(p(pin), m, 0.05) : res(p('alimentación'), p(pin), 0.02);
          }
          if (hay(p('masa sensor'))) res(p('masa sensor'), m, 0.05);
          if (vivo && hay(p('5V'))) S.push([p('5V'), m, 5, 10]);
          if (hay(p('señal'))) { if (vivo && c.componentes.some(x => x.tipo === 'sensor_temperatura')) S.push([p('señal'), m, 5, 1000]); else if (cfg.cincoV) res(p('señal'), m, 2e5); else res(p('señal'), m, 1e6); }
          if (hay(p('sensor señal'))) res(p('sensor señal'), m, 120);
          if (vivo && hay(p('sensor +'))) S.push([p('sensor +'), m, 11.8, 20]);
          if (vivo && hay(p('CAN alto'))) { S.push([p('CAN alto'), m, 2.75, 40]); S.push([p('CAN bajo'), m, 2.25, 40]); }
          break;
        }
        default: if (OHM[k.tipo] && !mal) res(p('+'), p('-'), OHM[k.tipo]);
      }
    }
    // ---- sistema de nodos: la referencia es el negativo de la batería ----
    const n = N.size, ref = N.get(bat + '.-'), G = Array.from({ length: n }, () => new Float64Array(n + 1));
    for (let i = 0; i < n; i++) G[i][i] += 1 / FUGA;
    for (const [a, b, o] of R) { const i = N.get(a), j = N.get(b), g = 1 / o; G[i][i] += g; G[j][j] += g; G[i][j] -= g; G[j][i] -= g; }
    for (const [a, b, v, o] of S) { if (!hay(a) || !hay(b)) continue; const i = N.get(a), j = N.get(b), g = 1 / o; G[i][i] += g; G[j][j] += g; G[i][j] -= g; G[j][i] -= g; G[i][n] += v * g; G[j][n] -= v * g; }
    G[ref].fill(0); G[ref][ref] = 1;
    for (let i = 0; i < n; i++) {
      let mx = i; for (let r = i + 1; r < n; r++) if (Math.abs(G[r][i]) > Math.abs(G[mx][i])) mx = r;
      [G[i], G[mx]] = [G[mx], G[i]];
      for (let r = i + 1; r < n; r++) { const f = G[r][i] / G[i][i]; if (f) for (let q = i; q <= n; q++) G[r][q] -= f * G[i][q]; }
    }
    const x = new Float64Array(n);
    for (let i = n - 1; i >= 0; i--) { let s = G[i][n]; for (let q = i + 1; q < n; q++) s -= G[i][q] * x[q]; x[i] = s / G[i][i]; }
    const antes = JSON.stringify(V, (k, v) => typeof v === 'number' ? Math.round(v * 100) : v);
    V = {}; for (const [r, i] of N) V[r] = x[i];
    I = c.conexiones.map((_, i) => { const e = R.find(q => q[3] === i); return e ? (V[e[0]] - V[e[1]]) / e[2] : 0; });
    const r2 = {}, a2 = {};
    for (const k of c.componentes) {
      if (k.tipo === 'rele' && rota(k.id) !== 'bobina' && Math.abs((V[k.id + '.86'] ?? 0) - (V[k.id + '.85'] ?? 0)) > (reles[k.id] ? 4 : 7)) r2[k.id] = true;
      if (k.tipo === 'motor_partida' && (V[k.id + '.50'] ?? 0) - (V[k.id + '.masa'] ?? 0) > (arranca[k.id] ? 5 : 7)) a2[k.id] = true;
    }
    let salto = false;
    if (falla?.tipo === 'corto') for (const k of c.componentes) if (k.tipo === 'fusible' && !quemados.has(k.id) && Math.abs((V[k.id + '.entrada'] ?? 0) - (V[k.id + '.salida'] ?? 0)) / 0.004 > QUEMA) { quemados.add(k.id); salto = true; }
    const igual = !salto && JSON.stringify([r2, a2]) === JSON.stringify([reles, arranca]) && antes === JSON.stringify(V, (k, v) => typeof v === 'number' ? Math.round(v * 100) : v);
    reles = r2; arranca = a2; if (igual) break;
  }
  // qué está trabajando, para animar el dibujo
  const activo = {}, dif = (k, a, b) => Math.abs((V[k + '.' + a] ?? 0) - (V[k + '.' + b] ?? 0));
  for (const k of c.componentes) {
    if (['ampolleta', 'led', 'motor', 'bocina', 'solenoide', 'bobina', 'resistencia', 'toma'].includes(k.tipo)) activo[k.id] = rota(k.id) ? 0 : dif(k.id, '+', '-') / V_BAT;
    else if (k.tipo === 'motor_limpia') activo[k.id] = rota(k.id) ? 0 : Math.max(dif(k.id, 'baja', 'masa'), dif(k.id, 'alta', 'masa')) / V_BAT;
    else if (k.tipo === 'sonda_o2') activo[k.id] = rota(k.id) === 'calefactor' ? 0 : dif(k.id, 'calef +', 'calef -') / V_BAT;
    else if (k.tipo === 'rele') activo[k.id] = reles[k.id] ? 1 : 0;
    else if (k.tipo === 'motor_partida') activo[k.id] = arranca[k.id] && !rota(k.id) ? 1 : 0;
    else if (k.tipo === 'alternador') activo[k.id] = estado.alt && !rota(k.id) ? 1 : 0;
    else if (k.tipo === 'interruptor' || k.tipo === 'conmutador') activo[k.id] = rota(k.id) ? 0 : cerrado(k.id);
  }
  return { V, I, activo, quemados, R, S };
}

// Fallas simples que se pueden simular en un circuito. peso: qué tan común es (orden para buscarla).
export function fallasDe(c) {
  const nombre = Object.fromEntries(c.componentes.map(k => [k.id, k.nombre])), tipo = Object.fromEntries(c.componentes.map(k => [k.id, k.tipo])), L = [];
  const f = (id, txt, peso, x, donde) => L.push({ id, txt, peso, donde, ...x });
  const EN = ['ampolleta', 'led', 'motor', 'bocina', 'solenoide', 'bobina', 'resistencia', 'motor_partida', 'motor_limpia', 'sensor_5v', 'sensor_temperatura', 'sensor_rueda', 'alternador'];
  for (const k of c.componentes) {
    const a = (id, txt, peso, t = 'abierta') => f(`${k.id}:${id}`, txt, peso, { comp: k.id, tipo: t }, k.id);
    if (k.tipo === 'bateria') f('bat:descargada', 'Batería descargada', 3, { tipo: 'descargada' }, k.id);
    else if (k.tipo === 'fusible') a('q', `${k.nombre}: quemado`, 5);
    else if (k.tipo === 'interruptor' || k.tipo === 'conmutador') a('q', `${k.nombre}: no hace contacto`, 3);
    else if (k.tipo === 'rele') { a('b', `${k.nombre}: bobina cortada`, 2, 'bobina'); a('c', `${k.nombre}: contacto quemado`, 4, 'contacto'); }
    else if (k.tipo === 'sonda_o2') a('h', `${k.nombre}: calefactor quemado`, 4, 'calefactor');
    else if (['modulo', 'computador', 'modulo_abs'].includes(k.tipo)) a('o', `${k.nombre}: no trabaja o no da la orden`, 1);
    else if (EN.includes(k.tipo)) a('q', `${k.nombre}: ${k.tipo === 'ampolleta' ? 'quemada' : 'dañado o cortado'}`, 4);
  }
  const POT = ['ampolleta', 'motor', 'bocina', 'solenoide', 'resistencia', 'motor_partida', 'motor_limpia', 'toma'];
  c.conexiones.forEach((x, i) => {
    const [a] = partir(x.desde), [b] = partir(x.hasta);
    if (tipo[b] === 'bateria' && tipo[a] === 'masa') return;
    if (tipo[b] === 'masa') f('m' + i, `Masa ${POT.includes(tipo[a]) ? 'sulfatada' : 'cortada'}: ${nombre[a]}`, POT.includes(tipo[a]) ? 4 : 2, { cable: i, tipo: POT.includes(tipo[a]) ? 'mala' : 'abierta' }, a);
    else f('c' + i, `Cable cortado: ${nombre[a]} → ${nombre[b]}`, 2, { cable: i, tipo: 'abierta' }, b);
  });
  return L;
}

// Cables en corto a la carrocería que queman un fusible con los mandos puestos así. No entran en la búsqueda
// guiada: con el fusible ya quemado se miden igual que un fusible cortado.
export function cortosDe(c, estado = estadoInicial(c.id)) {
  const n = Object.fromEntries(c.componentes.map(k => [k.id, k])), L = [], visto = new Set();
  c.conexiones.forEach((x, i) => {
    const [a] = partir(x.desde), [b] = partir(x.hasta);
    if (n[b].tipo === 'masa' || n[a].tipo === 'bateria') return;
    const f = { id: 'x' + i, txt: `Cable a masa (corto): ${n[a].nombre} → ${n[b].nombre}`, cable: i, tipo: 'corto', peso: 3 }, q = [...resolver(c, estado, f).quemados];
    if (q.length && !visto.has(x.desde + x.hasta)) { visto.add(x.desde + x.hasta); L.push({ ...f, quema: q }); }
  });
  return L;
}

// Por dónde va la corriente, contado en orden: primero el mando de cada relé y después la potencia.
// Sale de la misma simulación. Cada paso: { parte, txt, cables: [índices], comps: [ids], ref }
export function recorrido(c, estado = estadoInicial(c.id)) {
  const sol = resolver(c, estado), { V, activo, R, S } = sol, comp = Object.fromEntries(c.componentes.map(k => [k.id, k]));
  const bat = c.componentes.find(k => k.tipo === 'bateria').id, POS = bat + '.+', NEG = bat + '.-', T = k => comp[k]?.tipo, MOD = ['modulo', 'computador', 'modulo_abs', 'nodo_can', 'obd'];
  const vec = new Map(), une = (a, b, cable, pieza) => { for (const [x, y] of [[a, b], [b, a]]) (vec.get(x) || vec.set(x, []).get(x)).push({ a: y, cable, pieza }); };
  for (const [a, b, o, cable, pieza] of R) if (cable !== undefined || o <= 0.06 || (T(pieza) === 'resistencia' && c.id === 'ventilador_interior') || (MOD.includes(T(pieza)) && o === 120)) une(a, b, cable, pieza);
  const fuentes = new Set([POS, ...S.map(s => s[0])]);
  // camino más corto sin que el voltaje suba (dir 1: hacia la masa) o baje (dir -1: hacia el positivo)
  function camino(ini, fin, dir, veto) {
    const de = new Map([[ini, null]]), cola = [ini];
    while (cola.length) {
      const x = cola.shift(); if (fin(x) && x !== ini) { const L = []; for (let q = x; de.get(q); q = de.get(q).x) L.push({ ...de.get(q), y: q }); return L.reverse(); }
      for (const e of vec.get(x) || []) if (!de.has(e.a) && !(veto && e.pieza === veto) && (dir > 0 ? V[e.a] <= V[x] + 1e-6 : V[e.a] >= V[x] - 1e-6)) { de.set(e.a, { x, ...e }); cola.push(e.a); }
    }
    return null;
  }
  const FEM = /^(luz|c[aá]mara|pantalla|bocina|bomba|resistencia|bobina|buj|sonda|toma|delantera|trasera|tercera|v[aá]lvula|palanca|bater)/i;
  const min = s => /^[A-ZÁÉÍÓÚ]{2}/.test(s) ? s : s[0].toLowerCase() + s.slice(1), el = id => { const s = comp[id].nombre; return /^otro/i.test(s) ? min(s) : (FEM.test(s) ? 'la ' : /^luces\b/i.test(s) ? 'las ' : /^\S+(es|os)\b/.test(s) ? 'los ' : 'el ') + min(s); };
  const de = (p, s) => (p + ' ' + s).replace(/^(a|de) el /, '$1l ').replace(/^(a|de)l /, m => m.trim() + ' ');
  const nombre = id => comp[id].nombre, fus = k => { const a = k.amperes ? ` de ${String(k.amperes).replace('.', ',')} A` : ''; return k.codigo && !/\?/.test(k.codigo) ? ` (${k.codigo}${a})` : ''; };
  const lista = l => l.length < 2 ? l[0] : l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1];
  // destinos: cada consumo o bobina con corriente
  const PAR = { rele: ['86', '85'], motor_partida: ['50', 'masa'], motor_limpia: [estado.pal === 2 ? 'alta' : 'baja', 'masa'], sonda_o2: ['calef +', 'calef -'], sensor_5v: ['5V', 'masa'], sensor_temperatura: ['señal', 'masa'], sensor_rueda: ['+', 'señal'] };
  const dest = [];
  for (const k of c.componentes) {
    if (MOD.includes(k.tipo)) { for (const p of ['alimentación', 'contacto', 'bomba', 'válvulas', '16']) if (V[`${k.id}.${p}`] > 6) dest.push({ k, i: `${k.id}.${p}`, o: `${k.id}.${k.tipo === 'obd' ? '4' : 'masa'}`, modulo: true }); continue; }
    if (k.tipo === 'alternador' || (['sensor_5v', 'sensor_temperatura', 'sensor_rueda'].includes(k.tipo) ? !(V[`${k.id}.${PAR[k.tipo][0]}`] > .05) : !(activo[k.id] > 0.2))) continue;
    let [i, o] = PAR[k.tipo] || ['+', '-']; i = `${k.id}.${i}`; o = `${k.id}.${o}`;
    if (!(i in V) || !(o in V) || ['fusible', 'interruptor', 'conmutador', 'terminador'].includes(k.tipo)) continue;
    if (V[o] > V[i]) [i, o] = [o, i];
    dest.push({ k, i, o });
    if (k.tipo === 'motor_partida') dest.push({ k, i: k.id + '.30', o: k.id + '.masa', potencia: true });
  }
  const rutas = dest.map(d => { const sube = camino(d.i, x => fuentes.has(x), -1, d.k.id), baja = camino(d.o, x => x === NEG, 1, d.k.id); return sube && { ...d, sube: sube.reverse().map(e => ({ ...e, x: e.y, y: e.x })), baja: baja || [], fin: !!baja }; }).filter(Boolean);
  const pasos = [], pon = (parte, txt, tramo, comps, ref) => pasos.push({ parte, txt, cables: [...new Set(tramo.map(e => e.cable).filter(x => x !== undefined))], comps: [...new Set(comps)], ref });
  // el alternador: con el motor en marcha es la fuente
  for (const k of c.componentes) if (k.tipo === 'alternador' && activo[k.id]) {
    const l = camino(k.id + '.B+', x => x === POS, 1) || [], ps = l.map(e => e.pieza).filter(Boolean);
    pon('Carga', `${nombre(k.id)}: con el motor en marcha entrega corriente por el borne B+.`, l.slice(0, 1), [k.id], k.id + '.B+');
    pon('Carga', `${ps.length ? `Pasa por ${lista(ps.map(p => el(p) + fus(comp[p])))} y llega` : 'Llega'} al positivo de la batería: ahí se miden cerca de 14 V.`, l, [...ps, bat], POS);
  }
  // rutas iguales hasta la última pieza de paso se cuentan juntas
  const tronco = r => r.sube.map(e => e.pieza).filter(Boolean).join('>') + '|' + (r.modulo ? r.k.id : '') + '|' + r.baja.map(e => e.pieza).filter(Boolean).join('>') + (r.k.tipo === 'rele' ? r.k.id : ''), grupos = new Map();
  for (const r of rutas) (grupos.get(tronco(r)) || grupos.set(tronco(r), []).get(tronco(r))).push(r);
  const cruza = r => [...r.sube, ...r.baja].filter(e => T(e.pieza) === 'rele').map(e => e.pieza), rango = g => { const r = g[0], w = cruza(r).length; return (r.k.tipo === 'rele' ? 0 : r.modulo ? 1 : r.potencia ? 6 : 3) + w * 2; };
  const orden = [...grupos.values()].sort((a, b) => rango(a) - rango(b) || (a[0].k.id < b[0].k.id ? -1 : a[0].k.id > b[0].k.id ? 1 : 0)), misma = (a, b) => a && b && (a.modulo || a.k.tipo === 'motor_partida') && a.k.id === b.k.id && !a.modulo === !b.modulo;
  orden.forEach((g, gi) => {
    const r = g[0], sigue = misma(orden[gi - 1]?.[0], r), falta = misma(r, orden[gi + 1]?.[0]), ks = [...new Set(g.map(x => x.k))], mando = r.k.tipo === 'rele', parte = mando ? `Mando: ${nombre(r.k.id)}` : r.modulo ? `Alimentación: ${nombre(r.k.id)}` : ks.length > 2 ? `Potencia: ${ks.length} piezas a la vez` : lista(ks.map((k, i) => i ? min(k.nombre) : k.nombre)), ini = r.sube[0]?.x ?? r.i;
    let tramo = [];
    const cruzar = (l, haciaCarga) => { for (const e of l) {
      if (e.pieza === undefined || e.pieza === null) { tramo.push(e); continue; }
      const k = comp[e.pieza], p = e.y.slice(k.id.length + 1);
      const t = k.tipo === 'fusible' ? `Pasa por ${el(k.id)}${fus(k)}. Si está bueno, marca lo mismo en los dos lados.`
        : k.tipo === 'interruptor' ? `${nombre(k.id)}: está cerrado y deja pasar la corriente.`
        : k.tipo === 'conmutador' ? `${nombre(k.id)}: une ${p === 'C' ? `la salida ${e.x.slice(k.id.length + 1)} con C` : `C con la salida ${p}`}.`
        : k.tipo === 'rele' ? `${nombre(k.id)}: el contacto está cerrado. Entra por el ${e.x.slice(k.id.length + 1)} y sale por el ${p}.`
        : k.tipo === 'resistencia' ? `${nombre(k.id)}: parte del voltaje se queda aquí, por eso gira más lento.`
        : MOD.includes(k.tipo) ? (/señal$/.test(e.x) && !/masa/.test(e.x) && T(r.k.id) === 'sensor_rueda' ? `${nombre(k.id)}: lee la señal de la rueda por este cable.` : p === 'masa' ? `${nombre(k.id)}: cierra el paso a masa por dentro.` : `${nombre(k.id)}: da la orden y entrega positivo por su salida.`) : nombre(k.id);
      pon(parte, t, tramo, [k.id], haciaCarga ? e.y : e.x); tramo = [];
    } };
    if (!(sigue && r.modulo)) pon(parte, ini === POS ? 'La corriente sale del positivo de la batería.' : `${nombre(ini.slice(0, ini.indexOf('.')))} entrega ${V[ini] < 6 ? '5 V' : 'el voltaje'} para esta pieza.`, [], [ini.slice(0, ini.indexOf('.'))], ini);
    cruzar(r.sube, true);
    const ult = [...tramo, ...g.slice(1).flatMap(x => { let i = x.sube.length; while (i && !x.sube[i - 1].pieza) i--; return x.sube.slice(i); })]; tramo = [];
    const n = lista(ks.map((k, i) => (i ? '' : 'a ') + el(k.id))).replace(/^a el /, 'al '), varias = ks.length > 1;
    pon(parte, mando ? `Entra por el ${r.i.split('.')[1]} ${de('de', el(r.k.id))}. La bobina se magnetiza y cierra el contacto entre 30 y 87.` : r.modulo ? `Llega ${n} por ${{ alimentación: 'la alimentación', contacto: 'el contacto', bomba: 'la entrada de la bomba', válvulas: 'la entrada de las válvulas', 16: 'el pin 16' }[r.i.slice(r.i.indexOf('.') + 1)]}.` : /^sensor|^sonda/.test(r.k.tipo) ? `Llega ${n}.` : r.k.tipo === 'motor_partida' && !r.potencia ? 'Llega al borne 50: el automático se mueve y une el 30 con el motor de partida.' : r.k.tipo === 'motor_partida' ? 'Entra directo por el borne 30, con el cable más grueso del auto, y el motor de partida gira.' : `Llega ${n}: ${varias ? 'trabajan' : 'trabaja'}.`, ult, ks.map(k => k.id), r.i);
    cruzar(r.baja, false);
    const vuelta = [...tramo, ...g.slice(1).flatMap(x => x.baja)], sal = r.baja.filter(e => e.pieza).pop()?.y ?? r.o;
    if (!falta) pon(parte, r.fin ? 'Vuelve al negativo de la batería por la masa. Aquí debe haber casi 0 V.' : 'La señal vuelve al computador por este cable.', r.fin ? vuelta : c.conexiones.map((x, i) => ({ cable: i, x })).filter(q => q.x.desde === r.o || q.x.hasta === r.o), [], r.fin ? sal : r.o);
    const sen = r.k.id + '.señal'; if (['sensor_5v', 'sonda_o2'].includes(r.k.tipo) && sen in V) pon(parte, `Por el cable de señal ${de('', el(r.k.id)).trim()} le responde al computador. Con los mandos así marca ${V[sen].toFixed(1).replace('.', ',')} V.`, c.conexiones.map((x, i) => ({ cable: i, x })).filter(q => q.x.desde === sen), [r.k.id], sen);
  });
  if (c.id === 'red_can') pon('Red CAN', 'Todos comparten los mismos dos cables, con una resistencia de 120 ohms en cada punta de la red.', c.conexiones.map((x, i) => ({ cable: i, x })).filter(q => /CAN/.test(q.x.desde)), c.componentes.filter(k => ['nodo_can', 'obd', 'terminador'].includes(k.tipo)).map(k => k.id), 'obd.6');
  return pasos;
}
// ¿Dos puntos unidos por el mismo tramo de cable, fusibles y contactos? Ahí no debería perderse voltaje.
export function mismoTramo(c, estado, a, b) {
  const { R } = resolver(c, estado), vec = new Map(), n = new Set([a]), cola = [a];
  for (const [x, y, o] of R) if (o <= 0.06) { (vec.get(x) || vec.set(x, []).get(x)).push(y); (vec.get(y) || vec.set(y, []).get(y)).push(x); }
  while (cola.length) for (const y of vec.get(cola.shift()) || []) if (!n.has(y)) { n.add(y); cola.push(y); }
  return n.has(b);
}

// Continuidad entre dos puntos con la batería desconectada. Devuelve null si está abierto, o
// { ohms, piezas: [ids de los consumos que hay en medio], malo: índice del cable sulfatado }.
export function continuidad(c, estado, falla, a, b, quemados = []) {
  if (a === b) return { ohms: 0, piezas: [] };
  const { R } = resolver(c, { ...estado, alt: 0 }, falla, { apagada: true, quemados }), vec = new Map(), mejor = new Map([[a, { d: 0 }]]), vistos = new Set();
  for (const r of R) for (const [x, y] of [[r[0], r[1]], [r[1], r[0]]]) (vec.get(x) || vec.set(x, []).get(x)).push([y, r]);
  for (;;) {
    const x = [...mejor.keys()].filter(q => !vistos.has(q)).sort((p, q) => mejor.get(p).d - mejor.get(q).d)[0];
    if (x === undefined) return null;
    if (x === b) break;
    vistos.add(x);
    for (const [y, r] of vec.get(x) || []) { const d = mejor.get(x).d + r[2]; if (r[2] < 1e4 && d < (mejor.get(y)?.d ?? Infinity)) mejor.set(y, { d, x, r }); }
  }
  const piezas = []; let malo;
  for (let q = mejor.get(b); q.r; q = mejor.get(q.x)) { if (q.r[2] <= 0.06) continue; if (q.r[3] !== undefined) malo = q.r[3]; else if (!piezas.includes(q.r[4])) piezas.unshift(q.r[4]); }
  return { ohms: mejor.get(b).d, piezas, malo };
}

// Lámpara de prueba (12 V, 5 W) entre un punto y la pinza: { v, pega: relés que se activan solo por ponerla }.
export function lampara(c, estado, falla, ref, pinza) {
  const r = resolver(c, estado, falla, { extra: [[ref, pinza, 29]] }), antes = resolver(c, estado, falla).activo;
  return { v: Math.abs((r.V[ref] ?? 0) - (r.V[pinza] ?? 0)), pega: c.componentes.filter(k => k.tipo === 'rele' && r.activo[k.id] && !antes[k.id]).map(k => k.id) };
}
// Puntos donde la lámpara puede dañar algo: señales, salidas y entradas de un módulo, red de datos, airbag.
export function sinLampara(c, ref) {
  if (['sensor_5v', 'sensor_temperatura', 'red_can', 'sonda_oxigeno', 'airbag', 'abs'].includes(c.id)) return true;
  const tipo = Object.fromEntries(c.componentes.map(k => [k.id, k.tipo])), delicado = r => { const [k, p] = partir(r); return ['modulo', 'computador', 'modulo_abs', 'nodo_can', 'obd'].includes(tipo[k]) && !['alimentación', 'contacto', 'masa'].includes(p); };
  return delicado(ref) || c.conexiones.some(x => (x.desde === ref && delicado(x.hasta)) || (x.hasta === ref && delicado(x.desde)));
}

// Lectura del tester en tres niveles, como la anota el mecánico.
const ESCALA = { carga: [1, 13.2], partida: [1, 9], sensor_5v: [0.3, 4.7], sensor_temperatura: [0.3, 4.7], red_can: [1, 4] };
export const escala = c => ESCALA[c.id] || [1, 11];
export const nivel = (c, v) => { const [a, b] = escala(c); return v < a ? 0 : v < b ? 1 : 2; };

// Fallas que explican todas las mediciones: [{ ref, estado, nivel }]
export function sospechosas(c, mediciones, fallas = fallasDe(c)) {
  return fallas.filter(f => mediciones.every(m => nivel(c, resolver(c, m.estado, f).V[m.ref] ?? 0) === m.nivel));
}
// El punto que más separa a las sospechosas que quedan (una falla sana también cuenta).
export function siguientePunto(c, estado, fallas, vistos = []) {
  const Vs = fallas.map(f => [f.peso, resolver(c, estado, f).V]), sano = resolver(c, estado).V;
  const masa = c.componentes.find(k => k.tipo === 'masa')?.id, bat = c.componentes.find(k => k.tipo === 'bateria').id;
  let mejor = null;
  for (const ref of Object.keys(sano)) {
    const [k] = partir(ref); if (k === masa || ref === bat + '.-' || vistos.includes(ref)) continue;
    const g = [0, 0, 0]; let t = 0; for (const [p, V] of Vs) { g[nivel(c, V[ref])] += p; t += p; }
    const info = g.reduce((s, x) => x ? s - x / t * Math.log2(x / t) : s, 0) + (/^\d|^[+]|salida/.test(partir(ref)[1]) ? 0.02 : 0);
    if (!mejor || info > mejor.info + 1e-9) mejor = { ref, info };
  }
  return mejor && mejor.info > 0.05 ? { ref: mejor.ref, sano: sano[mejor.ref] } : null;
}
