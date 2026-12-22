// Ingreso a los clientes compartidos, cuenta de este equipo y personas con acceso.
import { aviso, esperar } from './avisos.js';
import { nube, entrar, olvide, salir, verEquipo, agregarPersona, cambiarAcceso, enviar, guardarClavePatentes } from './nube.js';
import { hayClave, claveValida, consultarPatente } from './patentes.js';
import { cuantosPendientes } from './clientes.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export async function textoEstado() {
  const n = await cuantosPendientes(), p = n ? ` ${n} ${n === 1 ? 'cambio' : 'cambios'} por enviar.` : '';
  return ({ iniciando: 'Conectando…', enviando: 'Sincronizando…', 'al-dia': 'Sincronizado con los demás equipos.', 'sin-conexion': 'Sin conexión. Puedes seguir trabajando.' + p,
    'sin-acceso': 'Esta cuenta no tiene acceso a los clientes.', error: nube.detalle + p })[nube.estado] || '';
}
// Formulario con su aviso de error y sin doble envío.
function enlazar(f, accion) {
  const error = f.querySelector('[data-error]');
  const decir = (t, bien) => { error.hidden = !t; error.className = 'aviso' + (bien ? '' : ' rojo'); error.textContent = t || ''; };
  f.addEventListener('submit', async ev => {
    ev.preventDefault();
    const b = f.querySelector('button.acento'); b.disabled = true; decir('');
    try { await accion(Object.fromEntries([...new FormData(f)].map(([k, v]) => [k, k === 'clave' ? v : v.trim()])), decir); } catch (e) { decir(e.message); }
    b.disabled = false;
  });
  return decir;
}

export function vistaIngreso({ app, banda }) {
  app.innerHTML = `${banda({ titulo: 'Clientes', sub: 'Ingresa con tu cuenta del taller. Se pide una sola vez en este equipo.' })}
    ${nube.estado === 'error' ? `<p class="aviso rojo">${esc(nube.detalle)}</p>` : ''}
    <form class="subida" novalidate><section class="tarjeta">
      <label class="campo">Correo<input name="correo" type="email" autocomplete="username" autocapitalize="none" spellcheck="false"></label>
      <label class="campo">Clave<input name="clave" type="password" autocomplete="current-password"></label>
      <div class="aviso rojo" data-error role="alert" hidden></div>
      <div class="botones"><button class="boton acento">Ingresar</button></div>
      <button type="button" class="enlace" data-olvide>Olvidé mi clave</button></section></form>
    <p class="fuente">El resto de la app funciona sin cuenta.</p>`;
  const f = app.querySelector('form');
  const decir = enlazar(f, async v => {
    if (!v.correo || !v.clave) throw new Error('Escribe el correo y la clave.');
    await esperar(entrar(v.correo, v.clave), 'Entrando a tu cuenta'); // al entrar, el aviso de cambio de estado vuelve a pintar la pantalla
  });
  f.querySelector('[data-olvide]').addEventListener('click', async () => {
    const c = f.elements.correo.value.trim();
    if (!c) { decir('Escribe primero tu correo.'); f.elements.correo.focus(); return; }
    try { await olvide(c); decir('Si ese correo tiene cuenta, llegará un mensaje para crear una clave nueva. Revisa también el correo no deseado.', true); } catch (e) { decir(e.message); }
  });
}

export async function vistaCuenta({ app, banda }) {
  app.innerHTML = `${banda({ volver: ['#/clientes', 'Clientes'], titulo: 'Cuenta y equipo' })}
    <section class="tarjeta"><h2 class="sin-margen">Este equipo</h2><p>${esc(nube.correo || 'Cuenta del taller')}</p><p class="fuente" id="estado-c" role="status"></p>
      <div class="botones"><button type="button" class="boton claro" id="reintentar">Sincronizar ahora</button><button type="button" class="boton mal" id="salir">Cerrar sesión</button></div>
      <p class="fuente">Al cerrar sesión se quitan los clientes de este equipo. Siguen guardados en la cuenta del taller.</p></section>
    <div id="patentes"></div><div id="equipo"></div>`;
  const aviso = document.getElementById('estado-c');
  textoEstado().then(t => { aviso.textContent = t; });
  document.getElementById('reintentar').addEventListener('click', () => enviar());
  document.getElementById('salir').addEventListener('click', async () => {
    const n = await cuantosPendientes();
    if (!confirm(n ? `Hay ${n} ${n === 1 ? 'cambio' : 'cambios'} sin enviar que se perderán. ¿Cerrar sesión igual?` : '¿Cerrar sesión en este equipo?')) return;
    try { await salir(); location.hash = '#/clientes'; } catch (e) { aviso(e.message); }
  });
  if (nube.dueno) { pintarPatentes(document.getElementById('patentes')); pintarEquipo(document.getElementById('equipo')); }
}

// La clave se prueba con la patente de ejemplo (no gasta consultas) antes de guardarla.
function pintarPatentes(caja, aviso = '') {
  const hay = hayClave();
  caja.innerHTML = `<form class="subida" novalidate><section class="tarjeta"><h2 class="sin-margen">Búsqueda por patente</h2>
      <p>${hay ? 'Activa para todo el equipo. Entrega la marca, el modelo y el año.' : 'Entrega la marca, el modelo y el año de un vehículo. Necesita una clave gratuita.'}</p>
      ${hay ? '' : '<ol class="pasos-clave"><li>Abre <a href="https://patenteschile.cl/api-patentes/" target="_blank" rel="noopener">patenteschile.cl</a> y toca Crear mi clave gratis.</li><li>Copia la clave, que empieza con pch_, y pégala aquí.</li></ol>'}
      <label class="campo">${hay ? 'Cambiar la clave' : 'Clave'}<input name="clave" type="password" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="pch_"></label>
      <div class="aviso${aviso ? '' : ' rojo'}" data-error role="alert" ${aviso ? '' : 'hidden'}>${esc(aviso)}</div>
      <div class="botones"><button class="boton acento">Probar y guardar</button>${hay ? '<button type="button" class="boton mal" data-quitar>Quitar clave</button>' : ''}</div></section></form>`;
  enlazar(caja.querySelector('form'), async v => {
    const c = v.clave.trim();
    if (!claveValida(c)) throw new Error('La clave empieza con pch_. Cópiala completa desde tu panel.');
    const r = await esperar(consultarPatente('ZZZZ00', c), 'Probando la clave');
    if (!r.ok) throw new Error(r.error);
    await esperar(guardarClavePatentes(c), 'Guardando la clave');
    pintarPatentes(caja, 'Clave guardada. La búsqueda por patente ya funciona.');
  });
  caja.querySelector('[data-quitar]')?.addEventListener('click', async () => {
    if (!confirm('¿Quitar la clave? El equipo dejará de buscar por patente.')) return;
    try { await guardarClavePatentes(''); pintarPatentes(caja); } catch (e) { aviso(e.message); }
  });
}

async function pintarEquipo(caja) {
  let l; try { l = await verEquipo(); } catch (e) { caja.innerHTML = `<p class="aviso rojo">${esc(e.message)}</p>`; return; }
  if (!caja.isConnected) return;
  caja.innerHTML = `<section class="tarjeta"><h2 class="sin-margen">Personas con acceso</h2>
      ${l.length ? l.map((p, i) => `<div class="fila-ed"><div class="txt"><b>${esc(p.nombre)}</b><small>${esc(p.correo)}${p.activo ? '' : ' · Sin acceso'}</small></div><button type="button" class="boton claro chico" data-i="${i}">${p.activo ? 'Quitar acceso' : 'Devolver acceso'}</button></div>`).join('') : '<p>Por ahora solo entra la cuenta del taller.</p>'}
      <p class="fuente">Al quitar el acceso, los clientes se borran de los equipos de esa persona apenas abra la app con internet.</p></section>
    <form class="subida" novalidate><section class="tarjeta"><h2 class="sin-margen">Agregar persona</h2>
      <label class="campo">Nombre<input name="nombre" maxlength="60" autocomplete="off" autocapitalize="words"></label>
      <label class="campo">Correo<input name="correo" type="email" autocomplete="off" autocapitalize="none" spellcheck="false"></label>
      <label class="campo">Clave inicial, de 8 caracteres o más<input name="clave" type="text" autocomplete="off" autocapitalize="none" spellcheck="false"></label>
      <p class="fuente">Entrégale la clave en persona. Puede cambiarla con "Olvidé mi clave".</p>
      <div class="aviso rojo" data-error role="alert" hidden></div>
      <div class="botones"><button class="boton acento">Agregar</button></div></section></form>`;
  caja.querySelectorAll('[data-i]').forEach(b => b.addEventListener('click', async () => {
    const p = l[+b.dataset.i];
    if (p.activo && !confirm(`¿Quitar el acceso a ${p.nombre}?`)) return;
    b.disabled = true;
    try { await cambiarAcceso(p, !p.activo); pintarEquipo(caja); } catch (e) { aviso(e.message); b.disabled = false; }
  }));
  enlazar(caja.querySelector('form'), async v => {
    if (!v.nombre || !v.correo) throw new Error('Escribe el nombre y el correo.');
    if (v.clave.length < 8) throw new Error('La clave debe tener 8 caracteres o más.');
    if (l.some(p => p.correo === v.correo.toLowerCase())) throw new Error('Esa persona ya está en la lista.');
    if (v.correo.toLowerCase() === nube.correo) throw new Error('Esa es la cuenta del taller: ya tiene acceso.');
    await esperar(agregarPersona(v.nombre, v.correo, v.clave), 'Agregando a la persona');
    pintarEquipo(caja);
  });
}
