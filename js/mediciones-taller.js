// Mediciones que el taller toma en autos reales, guardadas por marca, modelo, año y versión.
// Así se arma, con el tiempo, una base propia de valores por modelo (lo que LEMON y los
// manuales gratis no traen). Se guardan en este equipo (localStorage
// `taller_mediciones_v1`), con id único y fecha de modificación para sincronizarlas
// después con la nube. Junto al diagrama se muestran también los rangos TÍPICOS de
// conocimiento/mediciones.js, marcados como generales y no del modelo.
import { VALORES_REFERENCIA, VALORES_POR_SISTEMA } from '../conocimiento/mediciones.js';
import { exportarRevisiones, importarRevisiones, hayRevisiones } from './revision-cables.js';

const CLAVE = 'taller_mediciones_v1';
export const UNIDADES = ['V', 'mV', 'Ω', 'kΩ', 'A', 'mA', 'Hz', 'ms', '%'];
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
export function valoresTipicos(sistema) {
  const s = norm(sistema);
  const especificos = VALORES_REFERENCIA.filter(v => (VALORES_POR_SISTEMA[v.id] || []).some(p => p !== '*' && s.includes(p)));
  return especificos.length ? especificos : VALORES_REFERENCIA.filter(v => (VALORES_POR_SISTEMA[v.id] || []).includes('*'));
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
      ${orden.length ? `<div class="lista">${orden.map(x => `<div class="item medicion"><div class="txt"><div class="tit">${esc(x.punto)}: <b>${esc(x.valor)} ${esc(x.unidad)}</b>${x.bueno ? ' <span class="chip">auto sano</span>' : ''}</div>
        <div class="det">${esc([x.condicion, x.anios, x.version, x.sistema !== sistema ? x.sistema : '', x.nota, x.creado.slice(0, 10)].filter(Boolean).join(' · '))}</div></div>
        <button type="button" class="enlace" data-borrar-m="${esc(x.id)}" aria-label="Borrar medición">Borrar</button></div>`).join('')}</div>`
        : '<p class="sub">Todavía no hay mediciones guardadas de este modelo. Anota lo que midas en un auto que funciona bien: así el taller arma sus propios valores por modelo.</p>'}
      <form class="nueva-medicion" novalidate>
        <label class="campo">Qué se midió<input name="punto" maxlength="120" placeholder="Ej: TPS pin 3 (señal) o voltaje de carga" required></label>
        <div class="campos-2"><label class="campo">Valor<input name="valor" maxlength="20" inputmode="decimal" placeholder="Ej: 0,62" required></label>
          <label class="campo">Unidad<select name="unidad">${UNIDADES.map(u => `<option>${u}</option>`).join('')}</select></label></div>
        <label class="campo">Condición<select name="condicion"><option value="">—</option>${CONDICIONES.map(c => `<option>${esc(c)}</option>`).join('')}</select></label>
        <label class="campo">Nota (opcional)<input name="nota" maxlength="300" placeholder="Ej: con A/C encendido, 20 °C"></label>
        <label class="check"><input type="checkbox" name="bueno" checked> El auto funciona bien (sirve como valor de referencia)</label>
        <p class="aviso rojo" data-err hidden></p>
        <div class="botones"><button class="boton acento" type="submit">Guardar medición</button></div>
        <p class="fuente">Queda para ${esc([d.marca, d.modelo, d.anios, d.version].filter(Boolean).join(' · '))}, en este equipo.</p>
      </form>
      <h3>Rangos típicos (generales, no de este modelo)</h3>
      <p class="fuente">Valores que se repiten en la mayoría de los autos por cómo están diseñados. Si el fabricante o una medición del taller en este modelo dicen otra cosa, eso manda.</p>
      ${tipicos.map(v => `<div class="tipico"><b>${esc(v.nombre)}</b><br><span class="valor-tipico">Típico: ${esc(v.valor)}</span>${v.nota ? `<p class="fuente">${esc(v.nota)}</p>` : ''}${(v.refs || []).length ? `<p class="fuente">Fuentes: ${v.refs.map((r, i) => `<a href="${esc(r)}" target="_blank" rel="noopener">${i + 1}</a>`).join(' · ')}</p>` : ''}</div>`).join('')}
    </details>`;
    const f = cont.querySelector('form');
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
    const b = ev.target.closest('[data-borrar-m]');
    if (b && confirm('¿Borrar esta medición?')) { borrarMedicion(b.dataset.borrarM); pintar(); }
  });
  pintar();
}
