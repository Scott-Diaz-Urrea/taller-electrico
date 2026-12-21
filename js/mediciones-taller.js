// Mediciones que el taller toma en autos reales, guardadas por marca, modelo, año y versión.
// Así se arma, con el tiempo, una base propia de valores por modelo (lo que LEMON y los
// manuales gratis no traen). Se guardan en este equipo (localStorage
// `taller_mediciones_v1`), con id único y fecha de modificación para sincronizarlas
// después con la nube. Junto al diagrama se muestran también los rangos TÍPICOS de
// conocimiento/mediciones.js, marcados como generales y no del modelo.
import { VALORES_REFERENCIA, VALORES_POR_SISTEMA, CARGA_BATERIA } from '../conocimiento/mediciones.js';
import { exportarRevisiones, importarRevisiones, hayRevisiones } from './revision-cables.js';

const CLAVE = 'taller_mediciones_v1';
export const UNIDADES = ['V', 'mV', 'Ω', 'kΩ', 'A', 'mA', 'Hz', 'ms', '%'];
// Unidad más probable para lo que se midió: temperatura (NTC) en kΩ, resistencias en Ω, consumos en mA, frecuencia en Hz.
export function unidadSugerida(punto, condicion) {
  const t = String(punto || '').toLowerCase() + ' ' + String(condicion || '').toLowerCase();
  if (/temperatura|\bect\b|\biat\b|\bntc\b/.test(t) && /resist|desconect|frío|frio/.test(t)) return 'kΩ';
  if (/resist|ohm|bobina|inyector|ckp|cmp|can alto|terminaci|desconectado/.test(t)) return 'Ω';
  if (/consumo|parásit|parasit|fuga|corriente.*apag/.test(t)) return 'mA';
  if (/corriente|amper/.test(t)) return 'A';
  if (/frecuencia|hz\b|pulsos/.test(t)) return 'Hz';
  if (/ancho de pulso|tiempo de inyec/.test(t)) return 'ms';
  if (/ciclo|duty|%/.test(t)) return '%';
  if (/volt|batería|bateria|carga|caída|caida|referencia|señal|senal|alimentaci|tps|map|lambda|sonda/.test(t)) return 'V';
  return '';
}
export const CONDICIONES = ['Contacto puesto, motor apagado', 'Motor en ralentí', 'Motor acelerado', 'Dando partida', 'Todo apagado (batería conectada)', 'Desconectado (medir resistencia)'];
const LIM = { punto: 120, valor: 20, unidad: 6, condicion: 60, nota: 300, sistema: 60, marca: 30, modelo: 40, anios: 20, version: 80 };

const norm = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const azar = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
function leer() { try { const v = JSON.parse(localStorage.getItem(CLAVE) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } }
function escribir(xs) { localStorage.setItem(CLAVE, JSON.stringify(xs)); }

export const listarMediciones = () => leer().filter(x => !x.borrado);
export function guardarMedicion(m) {
  const xs = leer(), ahora = new Date().toISOString();
  const limpio = Object.fromEntries(Object.entries(LIM).map(([k, n]) => [k, String(m[k] ?? '').trim().slice(0, n)]));
  const x = { id: m.id || 'm-' + azar(), ...limpio, bueno: !!m.bueno, creado: m.creado || ahora, modificado: ahora };
  const i = xs.findIndex(y => y.id === x.id);
  if (i >= 0) xs[i] = x; else xs.push(x);
  escribir(xs);
  return x;
}
// Se marca como borrada (no se quita) para que el borrado también se sincronice después.
export function borrarMedicion(id) {
  const xs = leer(), x = xs.find(y => y.id === id);
  if (x) { x.borrado = true; x.modificado = new Date().toISOString(); escribir(xs); }
}

// ---------- respaldo (Guardados → Respaldo) ----------
// Incluye las borradas (marca `borrado`) para que el borrado también llegue al otro equipo.
// En el mismo archivo van las revisiones de cables (confirmado / corregir) de js/revision-cables.js.
export const hayMediciones = () => leer().length > 0 || hayRevisiones();
export function exportarMediciones() {
  return JSON.stringify({ app: 'taller-electrico', tipo: 'mediciones', version: 1, exportado: new Date().toISOString(), mediciones: leer(), revisiones: exportarRevisiones() });
}
// Suma lo del archivo a lo que ya hay: por id, gana la modificada más tarde. No borra nada.
export function importarMediciones(d) {
  if (d?.app !== 'taller-electrico' || !Array.isArray(d.mediciones)) throw new Error('no es un respaldo de mediciones de esta app.');
  const iso = v => /^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(v), xs = leer(), r = { nuevos: 0, actualizados: 0, malos: 0 };
  for (const m of d.mediciones) {
    if (!m || !/^m-[a-z0-9]+$/.test(m.id) || !iso(m.creado) || !iso(m.modificado) || (!m.borrado && !(m.punto && m.valor && m.marca))) { r.malos++; continue; }
    const x = { id: m.id, ...Object.fromEntries(Object.entries(LIM).map(([k, n]) => [k, String(m[k] ?? '').trim().slice(0, n)])), bueno: !!m.bueno, creado: m.creado, modificado: m.modificado, ...(m.borrado ? { borrado: true } : {}) };
    const i = xs.findIndex(y => y.id === x.id);
    if (i >= 0 && xs[i].modificado >= x.modificado) continue;
    if (i >= 0) { xs[i] = x; r.actualizados++; } else { xs.push(x); r.nuevos++; }
  }
  escribir(xs);
  if (Array.isArray(d.revisiones)) { const rv = importarRevisiones(d.revisiones); r.revisiones = rv.nuevas + rv.actualizadas; r.malos += rv.malas; }
  return r;
}

// Rangos típicos que corresponden a un sistema del diagrama ("Partida y carga" → carga, partida…).
// Nunca queda vacío: si el sistema trae pocos, se completa con los valores base generales ('*').
export function valoresTipicos(sistema) {
  const s = norm(sistema);
  const especificos = VALORES_REFERENCIA.filter(v => (VALORES_POR_SISTEMA[v.id] || []).some(p => p !== '*' && s.includes(p)));
  const base = VALORES_REFERENCIA.filter(v => (VALORES_POR_SISTEMA[v.id] || []).includes('*') && !especificos.includes(v));
  return especificos.length >= 3 ? especificos : [...especificos, ...base.slice(0, 3 - especificos.length + (especificos.length ? 0 : 1))];
}

// ---------- qué medir en este auto ----------
// Puntos clave para empezar la base propia del taller cuando todavía no hay nada medido.
// Cada uno usa un rango típico de conocimiento/mediciones.js (valor base general, no del modelo).
const tip = id => VALORES_REFERENCIA.find(v => v.id === id) || {};
const PUNTOS = [
  { id: 'reposo', rango: [12.4, 12.8], punto: 'Batería en reposo (bornes)', unidad: 'V', condicion: 'Todo apagado (batería conectada)', ref: 'bateria_reposo', s: ['*'] },
  { id: 'carga', rango: [13.5, 14.8], punto: 'Voltaje de carga en bornes de batería', unidad: 'V', condicion: 'Motor en ralentí', ref: 'voltaje_carga', s: ['*'] },
  { id: 'partida', rango: [9.6, 13], punto: 'Batería durante la partida (lo más bajo)', unidad: 'V', condicion: 'Dando partida', ref: 'voltaje_partida', s: ['*'] },
  { id: 'masa', rango: [0, 0.2], punto: 'Caída en masa: borne negativo a block del motor', unidad: 'V', condicion: 'Dando partida', ref: 'caida_masa', s: ['*'] },
  { id: 'positivo', rango: [0, 0.5], punto: 'Caída en positivo: borne + a borne 30 del motor de partida', unidad: 'V', condicion: 'Dando partida', ref: 'caida_cables_partida', s: ['partida', 'arranque', 'carga'] },
  { id: 'parasito', rango: [0, 50], punto: 'Consumo con todo apagado (módulos dormidos)', unidad: 'mA', condicion: 'Todo apagado (batería conectada)', ref: 'parasito', s: ['bateria', 'carga', 'carroceria', 'bcm', 'audio', 'radio'] },
  { id: 'ref5', rango: [4.8, 5.2], punto: 'Referencia 5 V en un sensor (TPS, MAP o APS)', unidad: 'V', condicion: 'Contacto puesto, motor apagado', ref: 'referencia_5v', s: ['motor', 'ecu', 'computador', 'acelerador', 'inyeccion', 'sensor', '*'] },
  { id: 'ckp', rango: [200, 1000], punto: 'Resistencia del sensor CKP/CMP inductivo (2 cables)', unidad: 'Ω', condicion: 'Desconectado (medir resistencia)', ref: 'ckp_inductivo', s: ['motor', 'ecu', 'computador', 'inyeccion', 'sensor', 'encendido'] },
  { id: 'tps', rango: [0.2, 1], punto: 'Señal TPS con mariposa cerrada', unidad: 'V', condicion: 'Contacto puesto, motor apagado', ref: 'tps', s: ['motor', 'ecu', 'computador', 'acelerador', 'inyeccion', '*'] },
  { id: 'ect', punto: 'Sensor de temperatura (ECT o IAT) en frío', unidad: 'kΩ', condicion: 'Desconectado (medir resistencia)', ref: 'ntc_temperatura', s: ['motor', 'inyeccion', 'refrigera', 'ventilador', 'temperatura'] },
  { id: 'bobina', rango: [0.4, 2], punto: 'Primario de la bobina de encendido', unidad: 'Ω', condicion: 'Desconectado (medir resistencia)', ref: 'bobina_primario', s: ['encendido', 'motor'] },
  { id: 'consumidor', rango: [11.5, 14.8], punto: 'Alimentación en el conector de la ampolleta o motor (funcionando)', unidad: 'V', condicion: 'Contacto puesto, motor apagado', ref: 'alimentacion_consumidor', s: ['luz', 'luces', 'ilumina', 'faro', 'foco', 'limpia', 'alzavidrio', 'cierre', 'seguro', 'espejo', 'ventilador', 'bocina', 'carroceria', 'climatiz', 'a/c', 'aire'] },
  { id: 'can', rango: [55, 65], punto: 'Resistencia CAN alto–bajo en el OBD (pines 6 y 14)', unidad: 'Ω', condicion: 'Desconectado (medir resistencia)', ref: 'can_terminacion', s: ['can', 'redes', 'red de datos', 'comunicacion', 'abs', 'airbag', 'srs', 'instrumento'] },
];
// Semáforo de una medición contra el rango típico del punto (mismo punto y misma unidad).
// verde: dentro · ámbar: hasta 10 % fuera del rango (o de su ancho) · rojo: más lejos. null si no hay rango.
export function semaforo(punto, valor, unidad) {
  const p = PUNTOS.find(x => norm(x.punto) === norm(punto) && x.unidad === unidad && x.rango); if (!p) return null;
  const v = parseFloat(String(valor).replace(',', '.')); if (!Number.isFinite(v)) return null;
  const [a, b] = p.rango, holgura = Math.max((b - a) * 0.1, Math.abs(b) * 0.05);
  const rango = `${String(a).replace('.', ',')}–${String(b).replace('.', ',')} ${unidad}`;
  if (v >= a && v <= b) return { clase: 'verde', texto: 'En rango', rango };
  if (v >= a - holgura && v <= b + holgura) return { clase: 'ambar', texto: 'Al límite', rango };
  return { clase: 'rojo', texto: 'Fuera de rango', rango };
}
const chipSemaforo = (x, esc) => { const r = semaforo(x.punto, x.valor, x.unidad); return r ? ` <span class="sem sem-${r.clase}" title="Típico ${esc(r.rango)}">${r.texto}</span>` : ''; };
// 5-6 puntos según el sistema (sin sistema: los generales). `hechos`: textos ya medidos, se saltan.
export function puntosSugeridos(sistema, hechos = []) {
  const n = norm(sistema), ya = hechos.map(norm);
  const propios = PUNTOS.filter(p => p.s.some(x => x !== '*' && n.includes(norm(x))));
  const base = PUNTOS.filter(p => p.s.includes('*'));
  const xs = [...new Set([...base.slice(0, 3), ...propios, ...base.slice(3)])];
  return xs.filter(p => !ya.includes(norm(p.punto))).slice(0, 6).map(p => ({ ...p, tipico: tip(p.ref).valor || '' })).filter(p => p.tipico);
}
const listaSugeridos = (xs, esc, conBoton) => `<div class="lista">${xs.map(p => `<div class="item sugerido"><div class="txt"><div class="tit">${esc(p.punto)}</div>
  <div class="det">${esc(p.condicion)} · <span class="valor-tipico">Típico: ${esc(p.tipico)}</span></div></div>
  ${conBoton ? `<button type="button" class="boton chico" data-sugerido="${esc(p.id)}">Anotar</button>` : ''}</div>`).join('')}</div>`;

// Resumen para la ficha del vehículo: lo que el taller ya midió en este modelo, o la invitación a medir.
export function montarResumenMediciones(cont, m, { esc, mismoAuto, diagramas = '' }) {
  if (!cont) return;
  const xs = listarMediciones().filter(mismoAuto).sort((a, b) => b.modificado.localeCompare(a.modificado));
  cont.innerHTML = `<section class="tarjeta resumen-mediciones"><h3>Valores del taller para este auto</h3>
    ${xs.length ? `<div class="lista">${xs.slice(0, 12).map(x => `<div class="item medicion"><div class="txt"><div class="tit">${esc(x.punto)}: <b>${esc(x.valor)} ${esc(x.unidad)}</b>${chipSemaforo(x, esc)}${x.bueno ? ' <span class="chip">auto sano</span>' : ''}</div>
      <div class="det">${esc([x.condicion, x.anios, x.version, x.sistema, x.creado.slice(0, 10)].filter(Boolean).join(' · '))}</div></div></div>`).join('')}</div>
      ${xs.length > 12 ? `<p class="fuente">Se muestran 12 de ${xs.length}. Las demás están en cada diagrama.</p>` : ''}<p class="fuente">Medidos en el taller (${xs.length}). Se anotan en la tarjeta "Valores para medir" de cada diagrama.</p>`
    : `<p class="sub">Todavía no hay valores medidos en este auto. Cuando llegue uno sano, mide estos puntos y anótalos en la tarjeta "Valores para medir" de cualquier diagrama${diagramas ? ` (<a href="${esc(diagramas)}">ver diagramas</a>)` : ''}: así el taller arma sus propios valores por modelo.</p>
      ${listaSugeridos(puntosSugeridos(''), esc, false)}<p class="fuente">Típico: lo que debería tener la mayoría de los autos (valor base general, no de este modelo).</p>`}
  </section>`;
}

// Tarjeta para la ficha de un diagrama: rangos típicos + mediciones del taller en este auto.
// d: el diagrama (marca, modelo, anios, version, sistema); mismoAuto(x): si una medición es de este modelo.
export function montarMediciones(cont, d, { esc, mismoAuto }) {
  const sistema = d.sistema || d.titulo;
  const pintar = () => {
    const todas = listarMediciones().filter(mismoAuto);
    const esta = x => x.anios === (d.anios || '') && x.version === (d.version || '');
    const orden = [...todas].sort((a, b) => (esta(b) - esta(a)) || ((norm(b.sistema) === norm(sistema)) - (norm(a.sistema) === norm(sistema))) || b.modificado.localeCompare(a.modificado));
    const tipicos = valoresTipicos(sistema);
    cont.innerHTML = `<details class="tarjeta mediciones" ${todas.length ? 'open' : ''}><summary>Valores para medir${todas.length ? ` · ${todas.length} del taller` : ''}</summary>
      <h3>Medidos por el taller en este modelo</h3>
      ${orden.length ? `<div class="lista">${orden.map(x => `<div class="item medicion"><div class="txt"><div class="tit">${esc(x.punto)}: <b>${esc(x.valor)} ${esc(x.unidad)}</b>${chipSemaforo(x, esc)}${x.bueno ? ' <span class="chip">auto sano</span>' : ''}</div>
        <div class="det">${esc([x.condicion, x.anios, x.version, x.sistema !== sistema ? x.sistema : '', x.nota, x.creado.slice(0, 10)].filter(Boolean).join(' · '))}</div></div>
        <button type="button" class="enlace" data-borrar-m="${esc(x.id)}" aria-label="Borrar medición">Borrar</button></div>`).join('')}</div>`
        : '<p class="sub">Todavía no hay mediciones guardadas de este modelo. Anota lo que midas en un auto que funciona bien: así el taller arma sus propios valores por modelo.</p>'}
      ${(() => { const sug = puntosSugeridos(sistema, todas.map(x => x.punto)); return !sug.length ? '' : `<h3>${todas.length ? 'Otros puntos clave para medir' : 'Qué medir en este auto'}</h3>
        <p class="fuente">${todas.length ? 'Puntos que todavía no tienen medición del taller.' : 'Sin mediciones del taller para este auto: empieza por estos puntos.'} Típico = lo que debería tener la mayoría de los autos (valor base general, no de este modelo). "Anotar" llena el formulario de abajo.</p>
        ${listaSugeridos(sug, esc, true)}`; })()}
      <form class="nueva-medicion" novalidate>
        <label class="campo">Qué se midió<input name="punto" maxlength="120" placeholder="Ej: TPS pin 3 (señal) o voltaje de carga" required></label>
        <div class="campos-2"><label class="campo">Valor<input name="valor" maxlength="20" inputmode="decimal" placeholder="Ej: 0,62" required><span class="sem-vivo" data-sem aria-live="polite"></span></label>
          <label class="campo">Unidad<select name="unidad">${UNIDADES.map(u => `<option>${u}</option>`).join('')}</select></label></div>
        <label class="campo">Condición<select name="condicion"><option value="">—</option>${CONDICIONES.map(c => `<option>${esc(c)}</option>`).join('')}</select></label>
        <label class="campo">Nota (opcional)<input name="nota" maxlength="300" placeholder="Ej: con A/C encendido, 20 °C"></label>
        <label class="check"><input type="checkbox" name="bueno" checked> El auto funciona bien (sirve como valor de referencia)</label>
        <p class="aviso rojo" data-err hidden></p>
        <div class="botones"><button class="boton acento" type="submit">Guardar medición</button></div>
        <p class="fuente">Queda para ${esc([d.marca, d.modelo, d.anios, d.version].filter(Boolean).join(' · '))}, en este equipo.</p>
      </form>
      <h3>Rangos típicos (generales, no de este modelo)</h3>
      <details class="como"><summary>¿De dónde salen?</summary><p class="fuente">Lo que debería tener la mayoría de los autos (valor base), por cómo están diseñados. Si el fabricante o una medición del taller en este modelo dicen otra cosa, eso manda.</p></details>
      ${tipicos.map(v => `<div class="tipico"><b>${esc(v.nombre)}</b><br><span class="valor-tipico">Típico: ${esc(v.valor)}</span>${v.nota ? `<p class="fuente">${esc(v.nota)}</p>` : ''}${(v.refs || []).length ? `<p class="fuente">Fuentes: ${v.refs.map((r, i) => `<a href="${esc(r)}" target="_blank" rel="noopener">${i + 1}</a>`).join(' · ')}</p>` : ''}</div>`).join('')}
    </details>`;
    const f = cont.querySelector('form');
    // Unidad sugerida según lo que se escribe o la condición elegida (el mecánico puede cambiarla).
    let unidadTocada = false;
    f.elements.unidad.addEventListener('change', () => { unidadTocada = true; });
    const sugerir = () => { if (unidadTocada) return; const u = unidadSugerida(f.elements.punto.value, f.elements.condicion.value); if (u) f.elements.unidad.value = u; };
    f.elements.punto.addEventListener('input', sugerir); f.elements.condicion.addEventListener('change', sugerir);
    const vivo = () => { const r = semaforo(f.elements.punto.value, f.elements.valor.value, f.elements.unidad.value), el = f.querySelector('[data-sem]');
      el.className = 'sem-vivo' + (r ? ' sem sem-' + r.clase : ''); el.textContent = r ? `${r.texto} · típico ${r.rango}` : ''; };
    ['input', 'change'].forEach(t => f.addEventListener(t, vivo));
    f.addEventListener('submit', ev => {
      ev.preventDefault();
      const E = f.elements, err = f.querySelector('[data-err]');
      if (!E.punto.value.trim() || !E.valor.value.trim()) { err.textContent = 'Escribe qué se midió y el valor.'; err.hidden = false; return; }
      try {
        guardarMedicion({ marca: d.marca, modelo: d.modelo, anios: d.anios, version: d.version, sistema, punto: E.punto.value, valor: E.valor.value.replace('.', ','), unidad: E.unidad.value, condicion: E.condicion.value, nota: E.nota.value, bueno: E.bueno.checked });
        pintar();
      } catch { err.textContent = 'No se pudo guardar: el navegador no tiene espacio o no permite guardar.'; err.hidden = false; }
    });
  };
  cont.addEventListener('click', ev => {
    const sg = ev.target.closest('[data-sugerido]');
    if (sg) {
      const p = PUNTOS.find(x => x.id === sg.dataset.sugerido), f = cont.querySelector('form');
      if (p && f) { f.elements.punto.value = p.punto; f.elements.unidad.value = p.unidad; f.elements.condicion.value = p.condicion; f.elements.bueno.checked = true; f.elements.valor.value = ''; f.scrollIntoView({ block: 'center' }); f.elements.valor.focus(); }
      return;
    }
    const b = ev.target.closest('[data-borrar-m]');
    if (b && confirm('¿Borrar esta medición?')) { borrarMedicion(b.dataset.borrarM); pintar(); }
  });
  pintar();
}
