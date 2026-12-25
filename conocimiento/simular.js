// Simulación de los circuitos tipo: resuelve los voltajes de cada punto y la corriente de cada cable
// (ley de Ohm y nodos) según los mandos y una falla. Los consumos son valores típicos solo para que
// el dibujo se comporte como el circuito real: la app muestra voltajes y nunca amperajes calculados.
const V_BAT = 12.6, V_CARGA = 14.4, FUGA = 1e7; // FUGA: el tester a masa (10 MΩ)
const OHM = { ampolleta: 7, led: 700, motor: 1.4, bocina: 2.5, solenoide: 13, bobina: 1, resistencia: 0.9, toma: 2, terminador: 120 };

// controles: lo que mueve el mecánico. pos = opciones de un conmutador o de un sensor.
// contacto: fusibles que solo reciben corriente con la llave. trabajo: mandos con el circuito funcionando.
// orden: qué salidas maneja cada módulo ('masa' o '+') y con qué condición: un mando, voltaje en un pin (pin:) o un pin puesto a masa (bajo:; con punto, el de otro módulo que se lo avisa por la red). & exige todas, | basta una.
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

// Un circuito de un auto en particular (conocimiento/autos/) trae su propia configuración en `vivo` y usa la de su circuito general (`base`) para lo demás.
export const cfgDe = c => c?.vivo || VIVO[c?.id ?? c] || { controles: [] };
export const baseDe = c => c.base || c.id;
export const estadoInicial = c => Object.fromEntries(cfgDe(c).controles.map(c => [c.id, c.pos ? c.ini ?? c.pos[0][0] : c.ini ?? 1]));
export const pasoEnDibujo = (c, i) => c.diagnostico[i]?.ver || cfgDe(c).pasos?.[i] || null;
const partir = ref => { const i = ref.indexOf('.'); return [ref.slice(0, i), ref.slice(i + 1)]; };

// Resistencias de una falla: 'abierta' corta; 'mala' deja pasar poco (masa sulfatada); 'corto' une el cable
// con la carrocería, y el fusible por el que pasa esa corriente se quema.
const MALA = 6, CORTO = 0.02, QUEMA = 120;

// op.apagada: batería desconectada · op.quemados: fusibles ya cortados · op.extra: resistencias puestas por el mecánico
export function resolver(c, estado = {}, falla = null, op = {}) {
  const cfg = cfgDe(c), comp = Object.fromEntries(c.componentes.map(k => [k.id, k]));
  const bat = c.componentes.find(k => k.tipo === 'bateria').id, masa = c.componentes.find(k => k.tipo === 'masa')?.id;
  const N = new Map(), nodo = r => { if (!N.has(r)) N.set(r, N.size); return N.get(r); };
  c.conexiones.forEach(x => { nodo(x.desde); nodo(x.hasta); });
  nodo(bat + '.+'); nodo(bat + '.-');
  const hay = r => N.has(r), exclusivo = cfg.controles.find(k => k.exclusivo);
  // abre: contacto que se abre al accionar el mando · con: otro mando que debe estar puesto
  // junto: contactos que se cierran con una posición de otro mando
  const cerrado = k => { const j = cfg.controles.find(x => x.junto?.[k] !== undefined); if (j) return String(estado[j.id]) === String(j.junto[k]) ? 1 : 0; const inv = cfg.controles.find(x => x.abre === k); if (inv) return estado[inv.id] ? 0 : 1; const ct = cfg.controles.find(x => x.comp === k); return ct ? (ct.con && !estado[ct.con] ? 0 : estado[ct.id]) : exclusivo?.exclusivo.includes(k) ? (estado[exclusivo.id] === k ? 2 : cfg.reposo) : 1; };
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
        case 'interruptor': if (!mal && cerrado(k.id)) res(p('entrada'), p('salida'), 0.01); else if (!mal && k.aMasa) res(p('salida'), bat + '.-', 0.02); break; // aMasa: abierto, deja la salida a masa
        case 'conmutador': { const s = cerrado(k.id); if (!mal) s ? res(p('C'), p(String(s)), 0.01) : res(p('P'), p('1'), 0.01); break; } // P: en apagado queda unido a la salida 1 (vuelta del limpiaparabrisas a su lugar)
        case 'rele':
          if (mal !== 'bobina') res(p('86'), p('85'), 85);
          if (mal !== 'contacto') { if (reles[k.id]) res(p('30'), p('87'), 0.006); else res(p('30'), p('87a'), 0.006); }
          break;
        case 'motor_partida': if (!mal) { res(p('50'), p('masa'), 1.4); if (arranca[k.id]) res(p('30'), p('masa'), 0.07); } break;
        case 'alternador':
          if (estado.alt && !mal) { S.push([p('B+'), p('masa'), V_CARGA, 0.004]); if (hay(p('D+'))) S.push([p('D+'), p('masa'), V_CARGA, 1]); }
          else if (hay(p('D+'))) res(p('D+'), p('masa'), 1);
          if (hay(p('IG')) && !mal) res(p('IG'), p('masa'), 80);
          break;
        case 'motor_limpia': if (!mal) { res(p('baja'), p('masa'), 2.4); res(p('alta'), p('masa'), 1.4); } break;
        case 'terminador': res(p('a'), p('b'), 120); break;
        case 'sonda_o2':
          if (mal !== 'calefactor') res(p('calef +'), p('calef -'), 6);
          if (!mal || mal === 'calefactor') S.push([p('señal'), p('masa señal'), estado.contacto && !mal ? estado.mezcla ?? 0.45 : 0.45, 1000]);
          break;
        case 'sensor_5v': if (!mal) { const g = estado.giro ?? 0.5; if (!hay(p('señal'))) { res(p('5V'), p('masa'), 5000); break; } res(p('5V'), p('señal'), 5000 * (1 - g)); res(p('señal'), p('masa'), 5000 * g); } break;
        case 'sensor_temperatura': if (!mal) res(p('señal'), p('masa'), estado.temp ?? 1000); break;
        case 'sensor_map': if (!mal) { const g = estado.giro ?? 0.5; res(p('5V'), p('señal'), 5000 * (1 - g)); res(p('señal'), p('masa'), 5000 * g); res(p('temp'), p('masa'), 2000); } break;
        case 'mariposa': if (!mal) { const g = estado.giro ?? 0.5, q = 0.16 + 0.38 * g; res(p('5V'), p('señal 1'), 5000 * (1 - q)); res(p('señal 1'), p('masa'), 5000 * q); res(p('5V'), p('señal 2'), 2e4); if ((V[p('5V')] ?? 0) - (V[p('masa')] ?? 0) > 2) S.push([p('señal 2'), p('masa'), 4.65 - 1.1 * g, 500]); res(p('motor +'), p('motor -'), 3); } break;
        case 'pedal': if (!mal) { const g = estado.giro ?? 0.5; for (const [n, q] of [[1, g], [2, g]]) { res(p('5V ' + n), p('señal ' + n), 5000 * (1 - q)); res(p('señal ' + n), p('masa ' + n), 5000 * q); } } break;
        case 'sensor_hall': if (!mal) { res(p('+'), p('masa'), 1500); if (estado.diente && (V[p('+')] ?? 0) - (V[p('masa')] ?? 0) > 6) res(p('señal'), p('masa'), 20); } break;
        case 'sensor_inductivo': if (!mal) S.push([p('señal'), p('masa'), estado.gira ? 0.6 : 0, 800]); break;
        case 'sensor_picado': if (!mal) S.push([p('señal'), p('masa'), estado.golpe ? 0.3 : 0, 5e4]); break;
        case 'bobina_doble': if (!mal) { res(p('+'), p('1-4'), 1); res(p('+'), p('2-3'), 1); } break;
        case 'sensor_rueda': if (!mal) res(p('+'), p('señal'), 1200); break;
        case 'nodo_can': case 'obd': case 'modulo': case 'computador': case 'modulo_abs': {
          // q: módulo con los pines numerados de un auto; pines dice qué hace cada uno por dentro
          const q = cfg.mod?.[k.id], m = p(q ? q.masa : 'masa'), manda1 = q ? q.alim : ['alimentación', 'contacto'], positivos = q ? q.alim : ['alimentación', 'contacto', 'bomba', 'válvulas'].filter(n => hay(p(n)));
          positivos.forEach(n => res(p(n), m, 80));
          if (hay(p('entradas'))) res(p('entradas'), m, 10000);
          const vivo = !mal && (!positivos.length || positivos.some(n => manda1.includes(n) && (V[p(n)] ?? 0) - (V[m] ?? 0) > 6));
          for (const [pin, [a, cond, desde]] of Object.entries(cfg.orden?.[k.id] || {}).flatMap(([n, o]) => Array.isArray(o[0]) ? o.map(x => [n, x]) : [[n, o]])) { // una salida puede tener dos órdenes: + o masa
            const manda = cond.split('|').some(g => g.split('&').every(o => o === 'siempre' ? true : o.startsWith('bajo:') ? (V[o.includes('.') ? o.slice(5) : p(o.slice(5))] ?? 9) - (V[m] ?? 0) < 3 : o.startsWith('pin:') ? (V[p(o.slice(4))] ?? 0) - (V[m] ?? 0) > 6 : o.includes('=') ? String(estado[o.split('=')[0]]) === o.split('=')[1] : !!estado[o]));
            if (vivo && manda) a === 'masa' ? res(p(pin), m, 0.05) : res(p(desde || (q ? q.alim[0] : 'alimentación')), p(pin), 0.02); // desde: la entrada que alimenta esa salida, cuando el módulo tiene varias
          }
          if (q) {
            for (const [pin, f] of Object.entries(q.pines)) {
              if (f === 'gnd') res(p(pin), m, 0.05); else if (f === 'lee') res(p(pin), m, 120); else if (f === 'alta') res(p(pin), m, 2e5); else if (f === 'carga') res(p(pin), m, 10000); else if (f === 'canA' || f === 'canB') { if (vivo) S.push([p(pin), m, f === 'canA' ? 2.75 : 2.25, 40]); }
              else if (vivo) S.push([p(pin), m, f === 'tira12' ? 11.8 : f === '3V3' ? 3.3 : 5, f === '5V' || f === '3V3' ? 10 : 1000]);
            }
            break;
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
    else if (k.tipo === 'bobina_doble') activo[k.id] = rota(k.id) ? 0 : Math.max(dif(k.id, '+', '1-4'), dif(k.id, '+', '2-3')) / V_BAT;
    else if (k.tipo === 'mariposa') activo[k.id] = rota(k.id) ? 0 : dif(k.id, 'motor +', 'motor -') / V_BAT;
    else if (k.tipo === 'rele') activo[k.id] = reles[k.id] ? 1 : 0;
    else if (k.tipo === 'motor_partida') activo[k.id] = arranca[k.id] && !rota(k.id) ? 1 : 0;
    else if (k.tipo === 'alternador') activo[k.id] = estado.alt && !rota(k.id) ? 1 : 0;
    else if (k.tipo === 'interruptor' || k.tipo === 'conmutador') activo[k.id] = rota(k.id) ? 0 : cerrado(k.id);
  }
  return { V, I, activo, quemados, R, S };
}

const SENSOR = ['sensor_map', 'mariposa', 'pedal', 'sensor_hall', 'sensor_inductivo', 'sensor_picado'];
// "cable café, pin 3 a pin 1": solo en los circuitos con pines y colores del auto
const cual = x => x.cod ? ` (cable ${x.color}${x.franja ? ' con ' + x.franja : ''}${x.pinDesde && x.pinHasta ? `, pin ${x.pinDesde} a pin ${x.pinHasta}` : ''})` : '';
// Fallas simples que se pueden simular en un circuito. peso: qué tan común es (orden para buscarla).
export function fallasDe(c) {
  const nombre = Object.fromEntries(c.componentes.map(k => [k.id, k.nombre])), tipo = Object.fromEntries(c.componentes.map(k => [k.id, k.tipo])), L = [];
  const f = (id, txt, peso, x, donde) => L.push({ id, txt, peso, donde, ...x });
  const EN = ['ampolleta', 'led', 'motor', 'bocina', 'solenoide', 'bobina', 'resistencia', 'motor_partida', 'motor_limpia', 'sensor_5v', 'sensor_temperatura', 'sensor_rueda', 'alternador', ...SENSOR, 'bobina_doble'];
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
  const POT = ['ampolleta', 'motor', 'bocina', 'solenoide', 'resistencia', 'motor_partida', 'motor_limpia', 'toma', 'bobina_doble'];
  c.conexiones.forEach((x, i) => {
    const [a] = partir(x.desde), [b] = partir(x.hasta);
    if (tipo[b] === 'bateria' && tipo[a] === 'masa') return;
    if (tipo[b] === 'masa') f('m' + i, `Masa ${POT.includes(tipo[a]) ? 'sulfatada' : 'cortada'}: ${nombre[a]}`, POT.includes(tipo[a]) ? 4 : 2, { cable: i, tipo: POT.includes(tipo[a]) ? 'mala' : 'abierta' }, a);
    else f('c' + i, `Cable cortado: ${nombre[a]} → ${nombre[b]}${cual(x)}`, 2, { cable: i, tipo: 'abierta' }, b);
  });
  const no = new Set(c.componentes.filter(k => k.noMedir).map(k => k.id)); // bolsas y pretensores: no se buscan con tester
  return no.size ? L.filter(x => !no.has(x.donde) && !no.has(x.comp)) : L;
}

// Cables en corto a la carrocería que queman un fusible con los mandos puestos así. No entran en la búsqueda
// guiada: con el fusible ya quemado se miden igual que un fusible cortado.
export function cortosDe(c, estado = estadoInicial(c)) {
  const n = Object.fromEntries(c.componentes.map(k => [k.id, k])), L = [], visto = new Set();
  c.conexiones.forEach((x, i) => {
    const [a] = partir(x.desde), [b] = partir(x.hasta);
    if (n[b].tipo === 'masa' || n[a].tipo === 'bateria') return;
    const f = { id: 'x' + i, txt: `Cable a masa (corto): ${n[a].nombre} → ${n[b].nombre}${cual(x)}`, cable: i, tipo: 'corto', peso: 3 }, q = [...resolver(c, estado, f).quemados];
    if (q.length && !visto.has(x.desde + x.hasta)) { visto.add(x.desde + x.hasta); L.push({ ...f, quema: q }); }
  });
  return L;
}

// Por dónde va la corriente, contado en orden: primero el mando de cada relé y después la potencia.
// Sale de la misma simulación. Cada paso: { parte, txt, cables: [índices], comps: [ids], ref }
export function recorrido(c, estado = estadoInicial(c)) {
  const mod = cfgDe(c).mod || {}, pinMasa = id => mod[id]?.masa || 'masa';
  const sol = resolver(c, estado), { V, activo, R, S } = sol, comp = Object.fromEntries(c.componentes.map(k => [k.id, k]));
  const bat = c.componentes.find(k => k.tipo === 'bateria').id, POS = bat + '.+', NEG = bat + '.-', T = k => comp[k]?.tipo, MOD = ['modulo', 'computador', 'modulo_abs', 'nodo_can', 'obd'];
  const serie = ['ventilador_interior', 'electroventilador'].includes(baseDe(c)); // resistencia que solo baja la velocidad
  const vec = new Map(), une = (a, b, cable, pieza) => { for (const [x, y] of [[a, b], [b, a]]) (vec.get(x) || vec.set(x, []).get(x)).push({ a: y, cable, pieza }); };
  for (const [a, b, o, cable, pieza] of R) if (cable !== undefined || o <= 0.06 || (T(pieza) === 'resistencia' && serie) || (MOD.includes(T(pieza)) && o === 120)) une(a, b, cable, pieza);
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
  const FEM = /^(luz|c[aá]mara|pantalla|bocina|bomba|resistencia|bobina|buj|sonda|toma|delantera|trasera|tercera|v[aá]lvula|palanca|luneta|bater)/i;
  const min = s => /^[A-ZÁÉÍÓÚ]{2}/.test(s) ? s : s[0].toLowerCase() + s.slice(1), el = id => { const s = comp[id].nombre; return /^otro/i.test(s) ? min(s) : (FEM.test(s) ? 'la ' : /^luces\b/i.test(s) ? 'las ' : /^\S+(es|os)\b/.test(s) ? 'los ' : 'el ') + min(s); };
  const de = (p, s) => (p + ' ' + s).replace(/^(a|de) el /, '$1l ').replace(/^(a|de)l /, m => m.trim() + ' ');
  const nombre = id => comp[id].nombre, fus = k => { const a = k.amperes ? ` de ${String(k.amperes).replace('.', ',')} A` : ''; return k.codigo && !/\?/.test(k.codigo) ? ` (${k.codigo}${a})` : ''; };
  const lista = l => l.length < 2 ? l[0] : l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1];
  // destinos: cada consumo o bobina con corriente
  const PAR = { rele: ['86', '85'], motor_partida: ['50', 'masa'], motor_limpia: [estado.pal === 2 ? 'alta' : 'baja', 'masa'], sonda_o2: ['calef +', 'calef -'], sensor_5v: ['5V', 'masa'], sensor_temperatura: ['señal', 'masa'], sensor_rueda: ['+', 'señal'], sensor_map: ['5V', 'masa'], sensor_hall: ['+', 'masa'] };
  const VARIOS = { pedal: [['5V 1', 'masa 1'], ['5V 2', 'masa 2']], mariposa: [['5V', 'masa'], ['motor +', 'motor -']], bobina_doble: [['+', '1-4'], ['+', '2-3']] };
  const dest = [], sueltos = [];
  for (const k of c.componentes) {
    if (MOD.includes(k.tipo)) { for (const p of mod[k.id] ? [...mod[k.id].alim, ...Object.keys(mod[k.id].pines).filter(p => mod[k.id].pines[p] === 'carga')] : ['alimentación', 'contacto', 'bomba', 'válvulas', '16']) if (V[`${k.id}.${p}`] > 6) dest.push({ k, i: `${k.id}.${p}`, o: `${k.id}.${k.tipo === 'obd' ? '4' : pinMasa(k.id)}`, modulo: true }); continue; }
    if (VARIOS[k.tipo]) { for (const [a, b] of VARIOS[k.tipo]) { const i = `${k.id}.${a}`, o = `${k.id}.${b}`; if (V[i] - V[o] > 1) dest.push({ k, i, o }); } continue; }
    if (k.tipo === 'sensor_inductivo' || k.tipo === 'sensor_picado') { // no recibe corriente: la genera
      const suyos = c.conexiones.map((x, i) => ({ cable: i, x })).filter(q => q.x.desde.startsWith(k.id + '.')), sen = suyos.filter(q => /señal/.test(q.x.desde));
      sueltos.push([k, sen, suyos]); continue;
    }
    if (k.tipo === 'alternador' || (['sensor_map', 'sensor_hall', 'sensor_5v', 'sensor_temperatura', 'sensor_rueda'].includes(k.tipo) ? !(V[`${k.id}.${PAR[k.tipo][0]}`] > .05) : !(activo[k.id] > 0.2))) continue;
    let [i, o] = PAR[k.tipo] || ['+', '-']; i = `${k.id}.${i}`; o = `${k.id}.${o}`;
    if (!(i in V) || !(o in V) || ['fusible', 'interruptor', 'conmutador', 'terminador'].includes(k.tipo) || (serie && k.tipo === 'resistencia')) continue;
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
        : k.tipo === 'interruptor' ? `${nombre(k.id)}: está ${/^(palanca|chapa)/i.test(nombre(k.id)) ? 'cerrada' : 'cerrado'} y deja pasar la corriente.`
        : k.tipo === 'conmutador' && (p === 'P' || e.x.endsWith('.P')) ? `${nombre(k.id)}: en apagado une el cable de retorno con el del motor, hasta que las plumillas llegan a su lugar.`
        : k.tipo === 'conmutador' ? `${nombre(k.id)}: une ${p === 'C' ? `la salida ${e.x.slice(k.id.length + 1)} con C` : `C con la salida ${p}`}.`
        : k.tipo === 'rele' ? `${nombre(k.id)}: el contacto está cerrado. Entra por el ${e.x.slice(k.id.length + 1)} y sale por el ${p}.`
        : k.tipo === 'resistencia' ? `${nombre(k.id)}: parte del voltaje se queda aquí, por eso gira más lento.`
        : MOD.includes(k.tipo) ? (/señal$/.test(e.x) && !/masa/.test(e.x) && T(r.k.id) === 'sensor_rueda' ? `${nombre(k.id)}: lee la señal de la rueda por este cable.` : p === pinMasa(k.id) ? `${nombre(k.id)}: cierra el paso a masa por dentro.` : `${nombre(k.id)}: da la orden y entrega positivo por su salida.`) : nombre(k.id);
      pon(parte, t, tramo, [k.id], haciaCarga ? e.y : e.x); tramo = [];
    } };
    if (!(sigue && r.modulo)) pon(parte, ini === POS ? 'La corriente sale del positivo de la batería.' : `${nombre(ini.slice(0, ini.indexOf('.')))} entrega ${cfgDe(c).mod?.[ini.slice(0, ini.indexOf('.'))]?.pines[ini.slice(ini.indexOf('.') + 1)] === '3V3' ? '3,3 V' : V[ini] < 6 ? '5 V' : 'el voltaje'} para esta pieza.`, [], [ini.slice(0, ini.indexOf('.'))], ini);
    cruzar(r.sube, true);
    const ult = [...tramo, ...g.slice(1).flatMap(x => { let i = x.sube.length; while (i && !x.sube[i - 1].pieza) i--; return x.sube.slice(i); })]; tramo = [];
    const n = lista(ks.map((k, i) => (i ? '' : 'a ') + el(k.id))).replace(/^a el /, 'al '), varias = ks.length > 1;
    pon(parte, mando ? `Entra por el ${r.i.split('.')[1]} ${de('de', el(r.k.id))}. La bobina se magnetiza y cierra el contacto entre 30 y 87.` : r.modulo ? `Llega ${n} por ${{ alimentación: 'la alimentación', contacto: 'el contacto', bomba: 'la entrada de la bomba', válvulas: 'la entrada de las válvulas', 16: 'el pin 16' }[r.i.slice(r.i.indexOf('.') + 1)] || 'el pin ' + r.i.slice(r.i.indexOf('.') + 1)}.` : /^sensor|^sonda|^pedal/.test(r.k.tipo) || r.i.includes('.5V') ? `Llega ${n}.` : r.k.tipo === 'motor_partida' && !r.potencia ? 'Llega al borne 50: el automático se mueve y une el 30 con el motor de partida.' : r.k.tipo === 'motor_partida' ? 'Entra directo por el borne 30, con el cable más grueso del auto, y el motor de partida gira.' : `Llega ${n}: ${varias ? 'trabajan' : 'trabaja'}.`, ult, ks.map(k => k.id), r.i);
    cruzar(r.baja, false);
    const vuelta = [...tramo, ...g.slice(1).flatMap(x => x.baja)], sal = r.baja.filter(e => e.pieza).pop()?.y ?? r.o;
    if (!falta) pon(parte, r.fin ? 'Vuelve al negativo de la batería por la masa. Aquí debe haber casi 0 V.' : 'La señal vuelve al computador por este cable.', r.fin ? vuelta : c.conexiones.map((x, i) => ({ cable: i, x })).filter(q => q.x.desde === r.o || q.x.hasta === r.o), [], r.fin ? sal : r.o);
    const ss = r.k.tipo === 'pedal' ? ['señal ' + r.i.slice(-1)] : r.k.tipo === 'mariposa' ? (r.i.endsWith('.5V') ? ['señal 1', 'señal 2'] : []) : ['señal', 'temp']; for (const s1 of ss) { const sen = r.k.id + '.' + s1; if (['sensor_5v', 'sonda_o2', 'sensor_map', 'sensor_hall', 'pedal', 'mariposa'].includes(r.k.tipo) && sen in V) pon(parte, `Por el cable de ${s1 === 'temp' ? 'temperatura' : s1} ${de('', el(r.k.id)).trim()} le responde al computador. Con los mandos así marca ${V[sen].toFixed(1).replace('.', ',')} V.`, c.conexiones.map((x, i) => ({ cable: i, x })).filter(q => q.x.desde === sen), [r.k.id], sen); }
  });
  for (const [k, sen, todos] of sueltos) {
    pon(nombre(k.id), k.tipo === 'sensor_picado' ? 'El sensor no recibe corriente: con cada golpe del motor genera una señal muy pequeña.' : 'El sensor no recibe corriente: al pasar los dientes frente a él, la genera. Su voltaje es alterno.', sen, [k.id], k.id + '.señal');
    pon(nombre(k.id), 'La señal llega al computador por un cable y vuelve por el otro.', todos, todos.map(q => q.x.hasta.split('.')[0]), sen[0]?.x.hasta);
  }
  if (baseDe(c) === 'red_can') pon('Red CAN', 'Todos comparten los mismos dos cables, con una resistencia de 120 ohms en cada punta de la red.', c.conexiones.map((x, i) => ({ cable: i, x })).filter(q => /CAN/.test(q.x.desde) || /^r\d\./.test(q.x.desde) || /^r\d\./.test(q.x.hasta)), c.componentes.filter(k => ['nodo_can', 'obd', 'terminador'].includes(k.tipo)).map(k => k.id), 'obd.6');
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
// puntos que nunca se tocan con el tester: las piezas del airbag y sus cables
export function noMedir(c, ref) {
  const no = new Set(c.componentes.filter(k => k.noMedir).map(k => k.id)), de = r => no.has(partir(r)[0]);
  return no.size > 0 && (de(ref) || c.conexiones.some(x => (x.desde === ref && de(x.hasta)) || (x.hasta === ref && de(x.desde))));
}
export function sinLampara(c, ref) {
  if (['sensor_5v', 'sensor_temperatura', 'red_can', 'sonda_oxigeno', 'airbag', 'abs'].includes(baseDe(c))) return true;
  const tipo = Object.fromEntries(c.componentes.map(k => [k.id, k.tipo])), delicado = r => { const [k, p] = partir(r), mod = cfgDe(c).mod?.[k]; return ['modulo', 'computador', 'modulo_abs', 'nodo_can', 'obd'].includes(tipo[k]) && !(mod ? [...mod.alim, mod.masa] : ['alimentación', 'contacto', 'masa']).includes(p); };
  return delicado(ref) || c.conexiones.some(x => (x.desde === ref && delicado(x.hasta)) || (x.hasta === ref && delicado(x.desde)));
}

// Lectura del tester en tres niveles, como la anota el mecánico.
const ESCALA = { carga: [1, 13.2], partida: [1, 9], sensor_5v: [0.3, 4.7], sensor_temperatura: [0.3, 4.7], red_can: [1, 4] };
export const escala = c => ESCALA[baseDe(c)] || [1, 11];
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
