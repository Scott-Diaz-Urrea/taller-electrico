// Pantalla de trabajo para dibujar un circuito tocándolo: se toca un punto y después otro, y
// queda el cable. El dibujo ocupa la pantalla y abajo hay siempre los mismos cuatro botones;
// todo lo demás aparece en una sola hoja, de a una cosa. Cada cambio se guarda solo y se puede
// deshacer. La app ordena el dibujo: nadie tiene que mover piezas.
import { COMPONENTES } from '../conocimiento/componentes.js';
import { COLORES_CABLE, SECCIONES_METRICAS } from '../conocimiento/normas.js';
import { MODELOS_TOP } from '../conocimiento/modelos.js';
import { crearVisor, textoCable, icono } from './diagrama.js';
import { guardar, idLibre, pinesDe, TIPOS_EDITOR } from './levantados.js';
import { orientar, unir, rolesAuto, revisarDiseno, insertar, EN_LINEA } from './electrico.js';

const svg = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const I = { deshacer: svg('M8 5 4 9l4 4M4 9h10a5 5 0 0 1 0 10H9'), rehacer: svg('m16 5 4 4-4 4M20 9H10a5 5 0 0 0 0 10h5'), mas: svg('M12 5v14M5 12h14'), menu: svg('M5 12h.01M12 12h.01M19 12h.01'), cerrar: svg('m6 6 12 12M18 6 6 18') };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const numCL = n => String(n).replace('.', ',');
const NOMBRE_TIPO = Object.fromEntries(COMPONENTES.map(c => [c.id, c.nombre]));
const CORTO = { modulo: 'Módulo', sensor_temperatura: 'Sensor temp.', motor: 'Motor', motor_partida: 'M. de partida', led: 'LED', masa: 'Otra masa' };
const FRECUENTES = ['fusible', 'interruptor', 'rele', 'ampolleta', 'motor', 'bocina'];
const ROLES = { potencia: 'Potencia', mando: 'Mando', masa: 'Masa' };
const AMPERAJES = [2, 3, 4, 5, 7.5, 10, 15, 20, 25, 30, 35, 40, 50, 60, 70, 80, 100, 120, 125, 150];
const PIN_TXT = { '-': '−', masa: 'masa' };

export const cajetinDe = c => {
  const v = c.vehiculo || {};
  const auto = [v.marca, v.modelo, v.anio].filter(Boolean).join(' ') || 'Vehículo sin indicar';
  return [auto, (c.diagrama ? 'Armado desde un diagrama · ' : 'Levantado en el taller · ') + (c.modificado || c.creado || '').slice(0, 10)];
};

export function montarEditor(cont, c) {
  c.vehiculo ||= {};
  // qué hay en la hoja: null | { t: 'desde', pin } | { t: 'comp', id } | { t: 'cable', k } | { t: 'agregar' | 'revisar' | 'mas' | 'datos' | 'lista' | 'manual' }
  let sel = null, aviso = '', visor = null, vista = null;
  const foto = () => JSON.stringify({ nombre: c.nombre, desc: c.desc, vehiculo: c.vehiculo, componentes: c.componentes, conexiones: c.conexiones });
  let ultima = foto(); const atras = [], adelante = [];

  const comp = id => c.componentes.find(x => x.id === id);
  const nombreComp = id => { const k = comp(id); return k ? (k.codigo ? k.codigo + ' ' : '') + k.nombre : id; };
  const ext = e => { const [id, p] = String(e).split('.'); const k = comp(id); return `${esc(nombreComp(id))}${k?.tipo === 'masa' ? '' : ` <span class="chip">${esc(PIN_TXT[p] ?? p)}</span>`}`; };

  cont.innerHTML = `<div class="editor">
    <div class="ed-arriba"><a class="boton claro chico" href="#/mis/${esc(c.id)}">‹ Listo</a><b class="ed-nombre"></b>
      <button type="button" class="ed-ico" data-acc="deshacer" aria-label="Deshacer">${I.deshacer}</button><button type="button" class="ed-ico" data-acc="rehacer" aria-label="Rehacer">${I.rehacer}</button></div>
    <p class="ed-ayuda" role="status"></p>
    <div class="ed-dibujo"></div>
    <section class="ed-hoja" hidden></section>
    <div class="ed-barra">
      <button type="button" data-acc="agregar">${I.mas}Agregar</button>
      <button type="button" data-acc="revisar">Revisar<span data-cuenta></span></button>
      <button type="button" data-acc="mas">${I.menu}Más</button></div></div>`;
  const $ = s => cont.querySelector(s);
  const hoja = $('.ed-hoja'), dibujo = $('.ed-dibujo'), ayuda = $('.ed-ayuda');

  // ---------- dibujo ----------
  function pintarDibujo() {
    vista = visor?.vista() || vista;
    const caja = document.createElement('div');
    dibujo.replaceChildren(caja);
    try {
      visor = crearVisor(caja, [c], { titulo: c.nombre, cajetin: cajetinDe(c), edicion: { pinesDe, vista, tocar } });
    } catch (e) { visor = null; caja.innerHTML = `<p class="aviso rojo">No se pudo dibujar: ${esc(e.message)}</p>`; }
  }
  function marcar() {
    visor?.marcar({ pin: sel?.t === 'desde' ? sel.pin : null, comp: sel?.t === 'comp' ? sel.id : null, cable: sel?.t === 'cable' ? sel.k : undefined });
    if (sel?.t === 'comp') visor?.centrar(sel.id);
    if (sel?.t === 'cable') visor?.centrar(c.conexiones[sel.k].hasta.split('.')[0]);
  }
  function tocar({ pin, masa, comp: id, cable }) {
    aviso = '';
    if (masa && !pin) { c.componentes.push({ id: idLibre(c, 'masa'), tipo: 'masa', nombre: 'Masa' }); pin = c.componentes.at(-1).id + '.masa'; }
    if (pin) return tocarPin(pin);
    if (id) sel = { t: 'comp', id };
    else if (cable !== undefined) sel = { t: 'cable', k: cable };
    else sel = null;
    pintar(false);
  }
  function tocarPin(pin) {
    if (sel?.t !== 'desde') { sel = { t: 'desde', pin }; return pintar(false); }
    if (sel.pin === pin) { sel = null; return pintar(false); }
    const o = orientar(c, sel.pin, pin);
    if (o.error) { aviso = '⚠ ' + o.error; return pintar(false); }
    const k = unir(c, o);
    sel = { t: 'cable', k }; aviso = 'Cable agregado. Indica su color o selecciona otro punto para continuar.';
    cambio();
  }

  // ---------- cambios ----------
  function cambio(rehacerDibujo = true) {
    rolesAuto(c);
    const f = foto();
    if (f !== ultima) { atras.push(ultima); if (atras.length > 80) atras.shift(); adelante.length = 0; ultima = f; }
    guardar(c);
    pintar(rehacerDibujo);
  }
  function mover(de, a) {
    if (!de.length) return;
    a.push(ultima); ultima = de.pop(); Object.assign(c, JSON.parse(ultima));
    sel = null; aviso = ''; guardar(c); pintar(true);
  }

  // ---------- pantalla ----------
  function pintar(dib = true) {
    if (dib) c.conexiones.length || c.componentes.length ? pintarDibujo() : 0;
    const avisos = revisarDiseno(c), malos = avisos.filter(a => a.nivel !== 'dato').length;
    $('.ed-nombre').textContent = c.nombre;
    $('[data-acc="deshacer"]').disabled = !atras.length; $('[data-acc="rehacer"]').disabled = !adelante.length;
    const cu = $('[data-cuenta]'); cu.textContent = c.componentes.length <= 2 ? '' : malos || 'OK'; cu.className = malos ? (avisos.some(a => a.nivel === 'error') ? 'mal' : 'duda') : 'bien';
    ayuda.innerHTML = aviso ? esc(aviso.replace('⚠ ', ''))
      : sel?.t === 'desde' ? `Desde ${ext(sel.pin)}: selecciona dónde termina el cable. <button type="button" class="ed-link" data-acc="cerrar">Cancelar</button>`
      : c.componentes.length <= 2 ? 'Usa <b>Agregar</b> para poner el primer componente.'
      : 'Toca un punto <i class="pto"></i> y luego otro para conectarlos.';
    ayuda.classList.toggle('activa', !!aviso || sel?.t === 'desde'); ayuda.classList.toggle('error', aviso.startsWith('⚠'));
    const html = !sel || sel.t === 'desde' ? '' : HOJAS[sel.t](avisos);
    const estaba = hoja.hidden;
    hoja.hidden = !html; hoja.innerHTML = html;
    hoja.scrollTop = 0;
    if (estaba !== hoja.hidden) window.dispatchEvent(new Event('resize')); // el dibujo cambia de alto
    cont.querySelectorAll('.ed-barra button').forEach(b => b.classList.toggle('si', b.dataset.acc === sel?.t));
    marcar();
  }
  const cabeza = t => `<header><h2>${t}</h2><button type="button" class="ed-ico" data-acc="cerrar" aria-label="Cerrar">${I.cerrar}</button></header>`;

  const botonTipo = t => `<button type="button" class="pieza" data-acc="poner" data-tipo="${t}">${icono(t)}<span>${esc(CORTO[t] || NOMBRE_TIPO[t])}</span></button>`;
  const HOJAS = {
    agregar: () => `${cabeza('Agregar componente')}<div class="piezas">${FRECUENTES.map(botonTipo).join('')}</div>
      <details><summary>Otros componentes</summary><div class="piezas">${TIPOS_EDITOR.filter(t => !FRECUENTES.includes(t.id) && t.id !== 'bateria').map(t => botonTipo(t.id)).join('')}</div></details>`,

    comp: () => {
      const k = comp(sel.id); if (!k) return '';
      const fija = k.tipo === 'bateria';
      return `${cabeza(esc(NOMBRE_TIPO[k.tipo]))}
        <label class="campo">Nombre<input data-comp="nombre" value="${esc(k.nombre)}" maxlength="60"></label>
        ${k.tipo === 'fusible' ? `<label class="campo">Amperaje<input data-comp="amperes" type="number" inputmode="decimal" min="0.5" max="400" step="0.5" list="ed-amps" value="${esc(k.amperes)}" placeholder="Lo dice el fusible"></label><datalist id="ed-amps">${AMPERAJES.map(a => `<option value="${a}">`).join('')}</datalist>` : ''}
        <div class="campos-2"><label class="campo">Código en el vehículo<input data-comp="codigo" value="${esc(k.codigo)}" maxlength="12" placeholder="F12, K3" autocapitalize="characters"></label>
        <label class="campo">Dónde está<input data-comp="ubicacion" value="${esc(k.ubicacion)}" maxlength="80" placeholder="Caja del motor"></label></div>
        ${fija ? '' : '<div class="botones"><button type="button" class="boton mal" data-acc="quitar-comp">Quitar</button></div>'}`;
    },

    cable: () => {
      const x = c.conexiones[sel.k]; if (!x) return '';
      const bolita = (id, hex) => `<button type="button" class="color ${(x.color || '') === id ? 'si' : ''}" data-acc="color" data-v="${esc(id)}" style="--c:${hex}" aria-label="${esc(id || 'sin anotar')}" aria-pressed="${(x.color || '') === id}"></button>`;
      return `${cabeza('Cable')}<p class="ed-tramo">${ext(x.desde)} → ${ext(x.hasta)}</p>
        <p class="campo">Color: <b>${esc(x.color || 'sin anotar')}</b></p>
        <div class="colores">${COLORES_CABLE.map(k => bolita(k.id, k.hex)).join('')}${bolita('', 'transparent')}</div>
        <div class="botones"><button type="button" class="boton mal" data-acc="quitar-cable">Quitar</button></div>
        <details><summary>Insertar un componente en el cable</summary><div class="piezas">${Object.keys(EN_LINEA).map(t => `<button type="button" class="pieza" data-acc="en-medio" data-tipo="${t}">${icono(t)}<span>${esc(NOMBRE_TIPO[t])}</span></button>`).join('')}</div></details>
        <details><summary>Franja, sección y pines</summary>
          <div class="campos-2"><label class="campo">Franja<select data-cable="franja"><option value="">Sin franja</option>${COLORES_CABLE.map(k => `<option ${k.id === x.franja ? 'selected' : ''}>${esc(k.id)}</option>`).join('')}</select></label>
          <label class="campo">Sección<select data-cable="seccion"><option value="">Sin anotar</option>${SECCIONES_METRICAS.valores.map(s => `<option value="${s}" ${+x.seccion === s ? 'selected' : ''}>${numCL(s)} mm²</option>`).join('')}</select></label>
          <label class="campo">Pin al salir<input data-cable="pinDesde" value="${esc(x.pinDesde)}" maxlength="20" placeholder="C12-4"></label>
          <label class="campo">Pin al llegar<input data-cable="pinHasta" value="${esc(x.pinHasta)}" maxlength="20"></label></div>
          <label class="campo">Función<select data-cable="rol"><option value="auto" ${x.rolAuto ? 'selected' : ''}>Automática (${esc(ROLES[x.rol])})</option>${Object.entries(ROLES).map(([r, n]) => `<option value="${r}" ${!x.rolAuto && r === x.rol ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
          <label class="campo">Nota<input data-cable="nota" value="${esc(x.nota)}" maxlength="140"></label></details>`;
    },

    revisar: avisos => {
      const TIT = { error: 'Error', duda: 'Advertencia', dato: 'Dato pendiente' };
      const graves = avisos.filter(a => a.nivel !== 'dato');
      return `${cabeza(graves.length ? 'Revisión del circuito' : 'Revisión: sin errores')}
        ${avisos.map((a, i) => `<article class="hallazgo ${a.nivel}"><p class="etq">${TIT[a.nivel]}</p><h3>${esc(a.titulo)}</h3><p>${esc(a.porque)}</p>
          <div class="botones">${a.arreglo ? `<button type="button" class="boton chico" data-acc="arreglar" data-i="${i}">${esc(a.arreglo.texto)}</button>` : ''}${a.comp || Number.isInteger(a.cable) ? `<button type="button" class="boton claro chico" data-acc="ver" data-i="${i}">Ver</button>` : ''}</div></article>`).join('')}
        <p class="fuente">Revisa el dibujo con reglas generales. Los colores y pines del vehículo se comprueban con el tester.</p>`;
    },

    mas: () => `${cabeza('Más opciones')}<div class="grandes">
      <button type="button" class="grande" data-acc="datos"><span><b>Datos del circuito</b><small>${esc(cajetinDe(c)[0])}</small></span></button>
      <button type="button" class="grande" data-acc="lista"><span><b>Lista de partes</b><small>${c.componentes.length} componentes y ${c.conexiones.length} cables</small></span></button>
      <button type="button" class="grande" data-acc="manual"><span><b>Conectar desde una lista</b><small>Sin usar el dibujo</small></span></button></div>`,

    datos: () => {
      const v = c.vehiculo, actual = MODELOS_TOP.find(m => m.marca === v.marca && m.modelo === v.modelo);
      return `${cabeza('Datos del circuito')}
        <label class="campo">Nombre del circuito<input data-dato="nombre" value="${esc(c.nombre)}" maxlength="80"></label>
        <label class="campo">Vehículo<select data-dato="modelo"><option value="">Sin indicar</option>${[...MODELOS_TOP].sort((a, b) => (a.marca + a.modelo).localeCompare(b.marca + b.modelo)).map(m => `<option value="${esc(m.marca + '|' + m.modelo)}" ${m === actual ? 'selected' : ''}>${esc(m.marca + ' ' + m.modelo)}</option>`).join('')}
          <option value="otro" ${v.marca && !actual ? 'selected' : ''}>Otro vehículo…</option></select></label>
        <div class="campos-2" id="ed-otro" ${v.marca && !actual ? '' : 'hidden'}><label class="campo">Marca<input data-veh="marca" value="${esc(v.marca)}" maxlength="30"></label><label class="campo">Modelo<input data-veh="modelo" value="${esc(v.modelo)}" maxlength="40"></label></div>
        <div class="campos-2"><label class="campo">Año<input data-veh="anio" inputmode="numeric" maxlength="4" value="${esc(v.anio)}"></label>
        <label class="campo">VIN<input data-veh="vin" value="${esc(v.vin)}" maxlength="17" autocapitalize="characters" spellcheck="false"></label></div>
        <label class="campo">Descripción<textarea data-dato="desc" rows="2" maxlength="400">${esc(c.desc)}</textarea></label>`;
    },

    lista: () => `${cabeza('Lista de partes')}<h3>Componentes</h3>
      ${c.componentes.map(k => `<button type="button" class="parte" data-acc="ir-comp" data-id="${esc(k.id)}"><b>${esc(nombreComp(k.id))}</b>${k.amperes ? ` ${numCL(k.amperes)} A` : ''}</button>`).join('')}
      <h3>Cables</h3>${c.conexiones.map((x, k) => `<button type="button" class="parte" data-acc="ir-cable" data-k="${k}"><span class="num">${k + 1}</span><span>${ext(x.desde)} → ${ext(x.hasta)}${textoCable(x) ? ` <small>${esc(textoCable(x))}</small>` : ''}</span></button>`).join('')}`,

    manual: () => {
      const ops = c.componentes.map(k => `<optgroup label="${esc(nombreComp(k.id))}">${pinesDe(k.tipo).map(p => `<option value="${esc(k.id + '.' + p)}">${esc(nombreComp(k.id))}: ${esc(PIN_TXT[p] ?? p)}</option>`).join('')}</optgroup>`).join('');
      return `${cabeza('Conectar dos puntos')}<form><label class="campo">Desde<select name="a">${ops}</select></label><label class="campo">Hasta<select name="b">${ops}</select></label>
        <div class="botones"><button class="boton">Conectar</button></div></form>`;
    },
  };

  // ---------- acciones ----------
  function nuevo(tipo) {
    const base = tipo === 'masa' ? 'Masa' : CORTO[tipo] && tipo !== 'masa' ? NOMBRE_TIPO[tipo].split(' (')[0] : NOMBRE_TIPO[tipo];
    let nombre = base;
    for (let n = 2; c.componentes.some(k => k.nombre === nombre); n++) nombre = `${base} ${n}`;
    return { id: idLibre(c, tipo), tipo, nombre };
  }
  const ACC = {
    agregar: () => { sel = sel?.t === 'agregar' ? null : { t: 'agregar' }; },
    revisar: () => { sel = sel?.t === 'revisar' ? null : { t: 'revisar' }; },
    mas: () => { sel = sel?.t === 'mas' ? null : { t: 'mas' }; },
    datos: () => { sel = { t: 'datos' }; }, lista: () => { sel = { t: 'lista' }; }, manual: () => { sel = { t: 'manual' }; },
    cerrar: () => { sel = null; },
    deshacer: () => { mover(atras, adelante); return true; }, rehacer: () => { mover(adelante, atras); return true; },
    poner: b => {
      const k = nuevo(b.dataset.tipo); c.componentes.push(k);
      aviso = `Se agregó ${k.nombre}. Toca uno de sus puntos para hacer la conexión.`;
      sel = null; cambio(); visor?.marcar({ comp: k.id }); visor?.centrar(k.id); return true;
    },
    'en-medio': b => { const k = insertar(c, sel.k, nuevo(b.dataset.tipo)); sel = { t: 'comp', id: k.id }; aviso = `Se insertó ${k.nombre} en el cable.`; cambio(); return true; },
    color: b => {
      const x = c.conexiones[sel.k];
      if (b.dataset.v) x.color = b.dataset.v; else { delete x.color; delete x.franja; }
      const y = hoja.scrollTop; cambio(); hoja.scrollTop = y; return true;
    },
    'quitar-cable': () => { c.conexiones.splice(sel.k, 1); sel = null; aviso = 'Se quitó el cable. Se puede deshacer.'; cambio(); return true; },
    'quitar-comp': () => {
      const k = comp(sel.id), suyo = x => [x.desde, x.hasta].some(e => e.split('.')[0] === k.id), n = c.conexiones.filter(suyo).length;
      c.conexiones = c.conexiones.filter(x => !suyo(x)); c.componentes = c.componentes.filter(x => x !== k);
      sel = null; aviso = `Se quitó ${k.nombre}${n ? ` y ${n} ${n === 1 ? 'cable' : 'cables'}` : ''}. Se puede deshacer.`; cambio(); return true;
    },
    'ir-comp': b => { sel = { t: 'comp', id: b.dataset.id }; }, 'ir-cable': b => { sel = { t: 'cable', k: +b.dataset.k }; },
    ver: b => { const a = revisarDiseno(c)[+b.dataset.i]; sel = a.comp ? { t: 'comp', id: a.comp } : { t: 'cable', k: a.cable }; },
    arreglar: b => {
      const a = revisarDiseno(c)[+b.dataset.i].arreglo;
      if (a.hacer === 'comp') sel = { t: 'comp', id: a.id };
      else if (a.hacer === 'desde') { sel = { t: 'desde', pin: a.pin }; pintar(false); visor?.centrar(a.pin.split('.')[0]); return true; }
      else if (a.hacer === 'cable') { unir(c, { desde: a.desde, hasta: a.hasta }); aviso = 'Corrección aplicada.'; cambio(); return true; }
      else if (a.hacer === 'insertar') { insertar(c, a.cable, nuevo(a.tipo)); aviso = 'Corrección aplicada.'; cambio(); return true; }
    },
  };
  cont.addEventListener('click', ev => {
    const b = ev.target.closest('[data-acc]'); if (!b || b.disabled) return;
    aviso = '';
    if (!ACC[b.dataset.acc](b)) pintar(false);
  });
  cont.addEventListener('change', ev => {
    const t = ev.target, D = t.dataset, val = t.value.trim();
    if (D.comp) {
      const k = comp(sel.id);
      if (D.comp === 'nombre') k.nombre = val || NOMBRE_TIPO[k.tipo];
      else if (D.comp === 'amperes') { if (+val > 0) k.amperes = +val; else delete k.amperes; }
      else if (val) k[D.comp] = D.comp === 'codigo' ? val.toUpperCase() : val; else delete k[D.comp];
    } else if (D.cable) {
      const x = c.conexiones[sel.k];
      if (D.cable === 'rol') { if (val === 'auto') x.rolAuto = true; else { x.rol = val; delete x.rolAuto; } }
      else if (!val) delete x[D.cable]; else x[D.cable] = D.cable === 'seccion' ? +val : val;
    } else if (D.dato === 'modelo') {
      cont.querySelector('#ed-otro').hidden = val !== 'otro';
      if (val !== 'otro') [c.vehiculo.marca, c.vehiculo.modelo] = val ? val.split('|') : ['', ''];
    } else if (D.dato) c[D.dato] = D.dato === 'nombre' ? val || 'Circuito sin nombre' : val;
    else if (D.veh) c.vehiculo[D.veh] = D.veh === 'anio' ? val.replace(/\D/g, '').slice(0, 4) : D.veh === 'vin' ? val.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 17) : val;
    else return;
    // se guarda y se redibuja sin rehacer la hoja, para no perder el campo siguiente
    const f = foto();
    if (f === ultima) return;
    rolesAuto(c); atras.push(ultima); adelante.length = 0; ultima = foto(); guardar(c);
    $('.ed-nombre').textContent = c.nombre; $('[data-acc="deshacer"]').disabled = false; $('[data-acc="rehacer"]').disabled = true;
    pintarDibujo(); marcar();
  });
  cont.addEventListener('submit', ev => {
    ev.preventDefault();
    const o = orientar(c, ev.target.elements.a.value, ev.target.elements.b.value);
    if (o.error) { aviso = '⚠ ' + o.error; ayuda.textContent = o.error; ayuda.classList.add('activa', 'error'); return; }
    sel = { t: 'cable', k: unir(c, o) }; aviso = 'Cable agregado.'; cambio();
  });
  cont.addEventListener('keydown', ev => {
    if (ev.key === 'Escape' && sel) { sel = null; aviso = ''; pintar(false); }
    if ((ev.ctrlKey || ev.metaKey) && !/^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName)) {
      const z = ev.key.toLowerCase();
      if (z === 'z' && !ev.shiftKey) { ev.preventDefault(); mover(atras, adelante); } else if (z === 'y' || z === 'z') { ev.preventDefault(); mover(adelante, atras); }
    }
  });
  pintar();
}
