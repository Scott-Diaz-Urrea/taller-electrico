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
  airbag: { controles: [si('llave', 'Contacto', 'llave'), si('orden', 'Primeros segundos: testigo encendido')], orden: { mod: { salidas: ['masa', 'orden'] } } },
};

export const estadoInicial = id => Object.fromEntries((VIVO[id]?.controles || []).map(c => [c.id, c.pos ? c.ini ?? c.pos[0][0] : 1]));
export const pasoEnDibujo = (c, i) => c.diagnostico[i]?.ver || VIVO[c.id]?.pasos?.[i] || null;
const partir = ref => { const i = ref.indexOf('.'); return [ref.slice(0, i), ref.slice(i + 1)]; };

// Resistencias de una falla: 'abierta' corta; 'mala' deja pasar poco (masa sulfatada)
const MALA = 6;

export function resolver(c, estado = {}, falla = null) {
  const cfg = VIVO[c.id] || { controles: [] }, comp = Object.fromEntries(c.componentes.map(k => [k.id, k]));
  const bat = c.componentes.find(k => k.tipo === 'bateria').id, masa = c.componentes.find(k => k.tipo === 'masa')?.id;
  const N = new Map(), nodo = r => { if (!N.has(r)) N.set(r, N.size); return N.get(r); };
  c.conexiones.forEach(x => { nodo(x.desde); nodo(x.hasta); });
  nodo(bat + '.+'); nodo(bat + '.-');
  const hay = r => N.has(r), exclusivo = cfg.controles.find(k => k.exclusivo);
  const cerrado = k => { const ct = cfg.controles.find(x => x.comp === k); return ct ? estado[ct.id] : exclusivo?.exclusivo.includes(k) ? (estado[exclusivo.id] === k ? 2 : cfg.reposo) : 1; };
  const rota = id => falla?.comp === id && falla.tipo;
  let reles = {}, V = {}, I = [], arranca = {};
  for (let vuelta = 0; vuelta < 8; vuelta++) {
    const R = [], S = []; // R: [a, b, ohms] · S: [mas, menos, volts, ohms internos]
    const res = (a, b, o) => { if (hay(a) && hay(b)) R.push([a, b, o]); };
    S.push([bat + '.+', bat + '.-', falla?.tipo === 'descargada' ? 10.4 : V_BAT, falla?.tipo === 'descargada' ? 0.06 : 0.012]);
    c.conexiones.forEach((x, i) => {
      const [de] = partir(x.desde), [a] = partir(x.hasta);
      if (falla?.cable === i) { if (falla.tipo === 'mala') R.push([x.desde, x.hasta, MALA, i]); return; }
      if (de === bat && cfg.contacto?.includes(a) && !estado.contacto) return;
      R.push([x.desde, x.hasta, 0.002, i]);
    });
    for (const k of c.componentes) {
      const p = n => k.id + '.' + n, mal = rota(k.id);
      switch (k.tipo) {
        case 'fusible': if (!mal) res(p('entrada'), p('salida'), 0.004); break;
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
            const manda = cond === 'siempre' ? true : cond.startsWith('pin:') ? (V[p(cond.slice(4))] ?? 0) - (V[m] ?? 0) > 6 : !!estado[cond];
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
    const igual = JSON.stringify([r2, a2]) === JSON.stringify([reles, arranca]) && antes === JSON.stringify(V, (k, v) => typeof v === 'number' ? Math.round(v * 100) : v);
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
  return { V, I, activo };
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
