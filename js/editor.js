// Herramienta para levantar un circuito en el auto: se anotan los componentes
// (con su código y amperaje) y cada cable (de qué pin a qué pin, color, sección
// y pin del conector). Cada cambio se guarda en el equipo y el esquema se
// vuelve a dibujar abajo con el mismo formato de hoja que los circuitos tipo.
import { COMPONENTES, CATEGORIAS } from '../conocimiento/componentes.js';
import { COLORES_CABLE, SECCIONES_METRICAS } from '../conocimiento/normas.js';
import { MODELOS_TOP } from '../conocimiento/modelos.js';
import { crearVisor, textoCable } from './diagrama.js';
import { guardar, revisar, idLibre, pinesDe, TIPOS_EDITOR } from './levantados.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const numCL = n => String(n).replace('.', ',');
const NOMBRE_TIPO = Object.fromEntries(COMPONENTES.map(c => [c.id, c.nombre]));
const ROLES = { potencia: 'Potencia (corriente de trabajo)', mando: 'Mando (señal o bobina de relé)', masa: 'Masa' };
const AMPERAJES = [2, 3, 4, 5, 7.5, 10, 15, 20, 25, 30, 35, 40, 50, 60, 70, 80, 100, 120, 125, 150];
const PIN_TXT = { entrada: 'entrada', salida: 'salida', '+': '+', '-': '−', masa: 'masa' };

export const cajetinDe = c => {
  const v = c.vehiculo || {};
  const auto = [v.marca, v.modelo, v.anio].filter(Boolean).join(' ') || 'Vehículo sin indicar';
  return [auto, (c.diagrama ? 'Armado desde un diagrama · ' : 'Levantado en el taller · ') + (c.modificado || c.creado || '').slice(0, 10)];
};

export function montarEditor(cont, c) {
  const st = { comp: null, cable: null }; // índice en edición (o 'nuevo')
  const nombreComp = id => { const k = c.componentes.find(x => x.id === id); return k ? (k.codigo ? k.codigo + ' ' : '') + k.nombre : id; };
  const ext = s => { const [id, p] = String(s).split('.'); return `${esc(nombreComp(id))} <span class="chip">${esc(PIN_TXT[p] ?? p)}</span>`; };
  const opcionesModelo = () => {
    const v = c.vehiculo || {};
    const actual = MODELOS_TOP.find(m => m.marca === v.marca && m.modelo === v.modelo);
    return `<option value="">Sin indicar</option>${[...MODELOS_TOP].sort((a, b) => (a.marca + a.modelo).localeCompare(b.marca + b.modelo))
      .map(m => `<option value="${esc(m.marca + '|' + m.modelo)}" ${m === actual ? 'selected' : ''}>${esc(m.marca + ' ' + m.modelo)}</option>`).join('')}
      <option value="otro" ${v.marca && !actual ? 'selected' : ''}>Otro vehículo…</option>`;
  };
  const opcionesColor = (sel, vacio) => `<option value="">${vacio}</option>${COLORES_CABLE.map(k => `<option value="${esc(k.id)}" ${k.id === sel ? 'selected' : ''}>${esc(k.id)}${k.iec ? ' (' + k.iec + ')' : ''}</option>`).join('')}`;

  function pintar() {
    const v = c.vehiculo || (c.vehiculo = {});
    const enLista = MODELOS_TOP.some(m => m.marca === v.marca && m.modelo === v.modelo);
    const { errores, avisos } = revisar(c);
    cont.innerHTML = `
      <section class="tarjeta">
        <h2 class="sin-margen">Datos</h2>
        <label class="campo">Nombre del circuito<input id="ed-nombre" value="${esc(c.nombre)}" maxlength="80"></label>
        <div class="campos-2">
          <label class="campo">Vehículo<select id="ed-modelo">${opcionesModelo()}</select></label>
          <label class="campo">Año<input id="ed-anio" inputmode="numeric" maxlength="4" value="${esc(v.anio)}"></label>
        </div>
        <div class="campos-2" id="ed-otro" ${v.marca && !enLista ? '' : 'hidden'}>
          <label class="campo">Marca<input id="ed-marca" value="${esc(v.marca)}" maxlength="30"></label>
          <label class="campo">Modelo<input id="ed-modelo-txt" value="${esc(v.modelo)}" maxlength="40"></label>
        </div>
        <label class="campo">VIN (opcional)<input id="ed-vin" value="${esc(v.vin)}" maxlength="17" autocapitalize="characters" spellcheck="false"></label>
        <label class="campo">Descripción<textarea id="ed-desc" rows="2" maxlength="400">${esc(c.desc)}</textarea></label>
      </section>

      <h2>Componentes <small class="fuente">${c.componentes.length}</small></h2>
      <div class="lista-ed">${c.componentes.map((k, i) => st.comp === i ? formComp(k, i) : `
        <div class="fila-ed"><div class="txt"><b>${esc(k.codigo || '')}</b> ${esc(k.nombre)}
          <small>${esc(NOMBRE_TIPO[k.tipo] || k.tipo)}${k.amperes ? ' · ' + numCL(k.amperes) + ' A' : ''}${k.ubicacion ? ' · ' + esc(k.ubicacion) : ''}</small></div>
          <button type="button" class="boton claro chico" data-acc="ed-comp" data-i="${i}">Editar</button></div>`).join('')}
        ${st.comp === 'nuevo' ? formComp({ tipo: 'fusible', nombre: '' }, 'nuevo') : `<button type="button" class="boton" data-acc="nuevo-comp">+ Agregar componente</button>`}
      </div>

      <h2>Cables <small class="fuente">${c.conexiones.length}</small></h2>
      <p class="fuente">Anota cada cable de un pin a otro, en el sentido de la corriente (desde la batería hacia la masa).</p>
      <div class="lista-ed">${c.conexiones.map((x, i) => st.cable === i ? formCable(x, i) : `
        <div class="fila-ed"><span class="num">${i + 1}</span><div class="txt">${ext(x.desde)} → ${ext(x.hasta)}
          <small><span class="linea rol-${esc(x.rol)}"></span> ${esc((ROLES[x.rol] || x.rol).split(' (')[0])}${textoCable(x) ? ' · ' + esc(textoCable(x)) : ''}${x.pinDesde || x.pinHasta ? ' · pines ' + esc([x.pinDesde || '?', x.pinHasta || '?'].join(' → ')) : ''}</small></div>
          <button type="button" class="boton claro chico" data-acc="ed-cable" data-i="${i}">Editar</button></div>`).join('')}
        ${st.cable === 'nuevo' ? formCable(cableNuevo(), 'nuevo') : `<button type="button" class="boton" data-acc="nuevo-cable" ${c.componentes.length < 2 ? 'disabled' : ''}>+ Agregar cable</button>`}
      </div>

      <h2>Revisión</h2>
      ${errores.length ? `<div class="aviso rojo"><b>Por corregir:</b><ul class="limpia">${errores.map(e => `<li>${esc(e)}</li>`).join('')}</ul></div>` : ''}
      ${avisos.length ? `<div class="aviso"><b>Datos que faltan:</b><ul class="limpia">${avisos.map(e => `<li>${esc(e)}</li>`).join('')}</ul></div>` : ''}
      ${!errores.length && !avisos.length ? '<p class="ok-txt">✓ Circuito completo.</p>' : ''}
      <p class="fuente">Se guarda solo en este equipo a cada cambio.</p>

      <h2>Vista previa</h2>
      <div id="ed-prev"></div>`;
    const prev = cont.querySelector('#ed-prev');
    const conCables = c.componentes.some(k => !['bateria', 'masa'].includes(k.tipo)) && c.conexiones.length;
    if (errores.length || !conCables) prev.innerHTML = `<p class="vacio">${errores.length ? 'Corrige lo de arriba para ver el esquema.' : 'Agrega componentes y cables para ver el esquema.'}</p>`;
    else try { crearVisor(prev, [c], { titulo: c.nombre, cajetin: cajetinDe(c) }); } catch (e) { prev.innerHTML = `<p class="aviso rojo">No se pudo dibujar: ${esc(e.message)}</p>`; }
  }

  function formComp(k, i) {
    const grupos = Object.entries(CATEGORIAS).map(([cat, nom]) => {
      const ts = TIPOS_EDITOR.filter(t => t.categoria === cat);
      return ts.length ? `<optgroup label="${esc(nom)}">${ts.map(t => `<option value="${t.id}" ${t.id === k.tipo ? 'selected' : ''}>${esc(t.nombre)}</option>`).join('')}</optgroup>` : '';
    }).join('');
    const fija = k.tipo === 'bateria';
    return `<form class="form-ed" data-form="comp" data-i="${i}">
      <div class="campos-2">
        <label class="campo">Tipo<select name="tipo" ${fija ? 'disabled' : ''}>${grupos}</select></label>
        <label class="campo">Código <small>(como en el auto: F12, K3)</small><input name="codigo" value="${esc(k.codigo)}" maxlength="12"></label>
      </div>
      <label class="campo">Nombre<input name="nombre" value="${esc(k.nombre)}" maxlength="60" placeholder="${esc(NOMBRE_TIPO[k.tipo] || '')}" required></label>
      <div class="campos-2">
        <label class="campo" data-solo="fusible" ${k.tipo === 'fusible' ? '' : 'hidden'}>Amperaje (A)<input name="amperes" type="number" min="0.5" max="400" step="0.5" list="ed-amps" value="${esc(k.amperes)}"></label>
        <label class="campo">Ubicación<input name="ubicacion" value="${esc(k.ubicacion)}" maxlength="80" placeholder="Ej: caja del motor, bajo el tablero"></label>
      </div>
      <datalist id="ed-amps">${AMPERAJES.map(a => `<option value="${a}">`).join('')}</datalist>
      <div class="botones"><button class="boton">${i === 'nuevo' ? 'Agregar' : 'Guardar'}</button>
        <button type="button" class="boton claro" data-acc="cancelar">Cancelar</button>
        ${i !== 'nuevo' && !fija ? `<button type="button" class="boton mal" data-acc="quitar-comp" data-i="${i}">Quitar</button>` : ''}</div>
    </form>`;
  }

  function cableNuevo() {
    const ult = c.conexiones[c.conexiones.length - 1];
    return { desde: ult ? ult.hasta.split('.')[0] + '.' : '', hasta: '', rol: 'potencia' };
  }
  function selPin(nombre, valor) {
    const [id, pin] = String(valor || '').split('.');
    const k = c.componentes.find(x => x.id === id);
    return `<select name="${nombre}-comp" data-pines="${nombre}"><option value="">Elige…</option>${c.componentes.map(x => `<option value="${esc(x.id)}" ${x.id === id ? 'selected' : ''}>${esc((x.codigo ? x.codigo + ' ' : '') + x.nombre)}</option>`).join('')}</select>
      <select name="${nombre}-pin" aria-label="Pin">${(k ? pinesDe(k.tipo) : []).map(p => `<option value="${esc(p)}" ${p === pin ? 'selected' : ''}>${esc(PIN_TXT[p] ?? p)}</option>`).join('')}</select>`;
  }
  function formCable(x, i) {
    return `<form class="form-ed" data-form="cable" data-i="${i}">
      <div class="campo">Desde<div class="par">${selPin('desde', x.desde)}</div></div>
      <div class="campo">Hasta<div class="par">${selPin('hasta', x.hasta)}</div></div>
      <label class="campo">Función<select name="rol">${Object.entries(ROLES).map(([r, n]) => `<option value="${r}" ${r === x.rol ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
      <div class="campos-3">
        <label class="campo">Color<select name="color">${opcionesColor(x.color, 'Sin anotar')}</select></label>
        <label class="campo">Franja<select name="franja">${opcionesColor(x.franja, 'Sin franja')}</select></label>
        <label class="campo">Sección<select name="seccion"><option value="">Sin anotar</option>${SECCIONES_METRICAS.valores.map(s => `<option value="${s}" ${+x.seccion === s ? 'selected' : ''}>${numCL(s)} mm²</option>`).join('')}</select></label>
      </div>
      <div class="campos-2">
        <label class="campo">Pin del conector (desde)<input name="pinDesde" value="${esc(x.pinDesde)}" maxlength="20" placeholder="Ej: C12-4"></label>
        <label class="campo">Pin del conector (hasta)<input name="pinHasta" value="${esc(x.pinHasta)}" maxlength="20"></label>
      </div>
      <label class="campo">Nota<input name="nota" value="${esc(x.nota)}" maxlength="140" placeholder="Ej: pasa por el empalme bajo la alfombra"></label>
      <div class="botones"><button class="boton">${i === 'nuevo' ? 'Agregar' : 'Guardar'}</button>
        <button type="button" class="boton claro" data-acc="cancelar">Cancelar</button>
        ${i !== 'nuevo' ? `<button type="button" class="boton mal" data-acc="quitar-cable" data-i="${i}">Quitar</button>` : ''}</div>
    </form>`;
  }

  const cambio = () => { guardar(c); pintar(); };

  cont.addEventListener('click', ev => {
    const b = ev.target.closest('[data-acc]'); if (!b) return;
    const a = b.dataset.acc, i = +b.dataset.i;
    if (a === 'nuevo-comp') { st.comp = 'nuevo'; st.cable = null; }
    else if (a === 'ed-comp') { st.comp = i; st.cable = null; }
    else if (a === 'nuevo-cable') { st.cable = 'nuevo'; st.comp = null; }
    else if (a === 'ed-cable') { st.cable = i; st.comp = null; }
    else if (a === 'cancelar') { st.comp = st.cable = null; }
    else if (a === 'quitar-cable') { c.conexiones.splice(i, 1); st.cable = null; return cambio(); }
    else if (a === 'quitar-comp') {
      const k = c.componentes[i];
      const suyos = c.conexiones.filter(x => [x.desde, x.hasta].some(e => e.split('.')[0] === k.id)).length;
      if (suyos && !confirm(`Se quitará ${k.nombre} y sus ${suyos} ${suyos === 1 ? 'cable' : 'cables'}.`)) return;
      c.conexiones = c.conexiones.filter(x => ![x.desde, x.hasta].some(e => e.split('.')[0] === k.id));
      c.componentes.splice(i, 1); st.comp = null; return cambio();
    } else return;
    pintar();
    const f = cont.querySelector('.form-ed'); if (f) { f.scrollIntoView({ block: 'nearest' }); f.querySelector('select:not([disabled]),input')?.focus(); }
  });

  cont.addEventListener('change', ev => {
    const t = ev.target;
    // datos generales
    const v = c.vehiculo;
    if (t.id === 'ed-modelo') {
      const otro = t.value === 'otro';
      cont.querySelector('#ed-otro').hidden = !otro;
      if (!otro) { const [marca, modelo] = t.value ? t.value.split('|') : ['', '']; v.marca = marca; v.modelo = modelo; }
      return cambio();
    }
    const campos = { 'ed-nombre': () => { c.nombre = t.value.trim() || 'Circuito sin nombre'; }, 'ed-anio': () => { v.anio = t.value.replace(/\D/g, '').slice(0, 4); },
      'ed-marca': () => { v.marca = t.value.trim(); }, 'ed-modelo-txt': () => { v.modelo = t.value.trim(); }, 'ed-vin': () => { v.vin = t.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 17); }, 'ed-desc': () => { c.desc = t.value.trim(); } };
    if (campos[t.id]) { campos[t.id](); return cambio(); }
    // tipo del componente: muestra el amperaje solo en fusibles y sugiere el nombre
    const f = t.closest('form');
    if (f?.dataset.form === 'comp' && t.name === 'tipo') {
      f.querySelector('[data-solo="fusible"]').hidden = t.value !== 'fusible';
      f.elements.nombre.placeholder = NOMBRE_TIPO[t.value] || '';
    }
    // al elegir el componente se cargan sus pines; la función se sugiere sola
    if (t.dataset.pines) {
      const k = c.componentes.find(x => x.id === t.value);
      f.elements[t.dataset.pines + '-pin'].innerHTML = (k ? pinesDe(k.tipo) : []).map(p => `<option value="${esc(p)}">${esc(PIN_TXT[p] ?? p)}</option>`).join('');
      if (t.dataset.pines === 'hasta' && k && ['masa', 'bateria'].includes(k.tipo) && f.dataset.i === 'nuevo') f.elements.rol.value = 'masa';
    }
  });

  cont.addEventListener('submit', ev => {
    ev.preventDefault();
    const f = ev.target, E = f.elements, i = f.dataset.i;
    if (f.dataset.form === 'comp') {
      const tipo = E.tipo.disabled ? 'bateria' : E.tipo.value;
      if (!NOMBRE_TIPO[tipo]) { alert('Elige el tipo de componente.'); return; }
      const prev = i === 'nuevo' ? null : c.componentes[+i];
      const k = { id: prev ? prev.id : idLibre(c, tipo), tipo, nombre: E.nombre.value.trim() || NOMBRE_TIPO[tipo] };
      if (E.codigo.value.trim()) k.codigo = E.codigo.value.trim().toUpperCase();
      if (tipo === 'fusible' && +E.amperes.value > 0) k.amperes = +E.amperes.value;
      if (E.ubicacion.value.trim()) k.ubicacion = E.ubicacion.value.trim();
      if (prev && prev.tipo !== tipo) {
        // si cambió el tipo, los cables con pines que ya no existen se quitan
        const ok = new Set(pinesDe(tipo));
        const malos = c.conexiones.filter(x => [x.desde, x.hasta].some(e => e.split('.')[0] === prev.id && !ok.has(e.split('.')[1])));
        if (malos.length && !confirm(`Al cambiar el tipo se quitarán ${malos.length} ${malos.length === 1 ? 'cable' : 'cables'} con pines que el nuevo tipo no tiene.`)) return;
        c.conexiones = c.conexiones.filter(x => !malos.includes(x));
      }
      if (prev) c.componentes[+i] = k; else c.componentes.push(k);
      st.comp = null;
    } else {
      const desde = E['desde-comp'].value && E['desde-pin'].value ? E['desde-comp'].value + '.' + E['desde-pin'].value : '';
      const hasta = E['hasta-comp'].value && E['hasta-pin'].value ? E['hasta-comp'].value + '.' + E['hasta-pin'].value : '';
      if (!desde || !hasta) { alert('Elige el componente y el pin de ambos extremos.'); return; }
      if (desde === hasta) { alert('El cable empieza y termina en el mismo pin.'); return; }
      const x = { desde, hasta, rol: E.rol.value };
      for (const k of ['color', 'franja', 'pinDesde', 'pinHasta', 'nota']) if (E[k].value.trim()) x[k] = E[k].value.trim();
      if (E.seccion.value) x.seccion = +E.seccion.value;
      if (x.franja && !x.color) delete x.franja;
      if (i === 'nuevo') c.conexiones.push(x); else c.conexiones[+i] = x;
      st.cable = null;
    }
    cambio();
  });

  pintar();
}
