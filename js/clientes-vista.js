// Pantallas de clientes: buscador, ficha con sus vehículos y servicios, y formularios.
// Nunca se ponen nombres, teléfonos ni patentes en la dirección: solo ids.
import { aviso, esperar } from './avisos.js';
import { leerVin, limpiarPatente, formatoPatente, mostrarPatente } from '../conocimiento/vin.js';
import { hayClave, consultarPatente, modeloDePatente } from './patentes.js';
import * as B from './clientes.js';
import { leerCodigos } from '../conocimiento/codigos.js';
import { botonFoto, activarFotoCodigos } from './foto-codigos.js';
import { hayNube, conSesion, nube } from './nube.js';
import { vistaIngreso, vistaCuenta, textoEstado } from './cuenta-vista.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dos = n => String(n).padStart(2, '0');
const aTexto = d => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
const hoy = () => aTexto(new Date()); // fecha del equipo, no la de UTC
const fechaCL = f => f ? f.split('-').reverse().join('-') : '';
const miles = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.');
const cuenta = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
const nombreAuto = a => [a.marca, a.modelo, a.anio].filter(Boolean).join(' ');
const placa = p => p ? `<span class="patente">${esc(mostrarPatente(p))}</span>` : '';
function garantiaHasta(s) {
  if (!+s.garantia) return '';
  const [a, m, d] = s.fecha.split('-').map(Number), fin = new Date(a, m - 1 + +s.garantia, 1);
  fin.setDate(Math.min(d, new Date(fin.getFullYear(), fin.getMonth() + 1, 0).getDate()));
  return aTexto(fin);
}
export function itemCliente(c, ic) {
  const as = B.autosDe(c.id), v = B.ultimaVisita(c.id);
  return `<a class="item" href="#/clientes/${esc(c.id)}">${ic('cliente')}<div class="txt"><div class="tit">${esc(c.nombre)}</div>
    <div class="det">${as.length ? as.map(a => `${esc(nombreAuto(a))} ${placa(a.patente)}`).join(' · ') : 'Sin vehículos'}</div>
    <div class="det">${v ? 'Última visita ' + fechaCL(v) : 'Sin servicios'}</div></div></a>`;
}

// Llega algo de otro equipo o cambia la conexión: se actualiza lo que se ve sin tocar un formulario a medio llenar.
let refrescar = null, visto = '';
export function cambioNube() {
  const firma = conSesion() + nube.estado.replace(/^(?!sin-acceso|sin-sesion|error).*$/, 'ok') + nube.correo;
  const otra = firma !== visto; visto = firma;
  refrescar?.(otra);
}
let busqueda = '';
// ctx: { app, banda, ic, modelos, slug, inicial, llevar, noEncontrado, descargar }
export function vistaClientes(partes, ctx) {
  const [, , id, sub, x, y] = partes;
  refrescar = null;
  const repetir = () => vistaClientes(partes, ctx);
  if (hayNube && (!conSesion() || nube.estado === 'sin-acceso')) {
    const dentro = conSesion(); // en el ingreso no se vuelve a pintar mientras alguien escribe
    refrescar = otra => { if (conSesion() !== dentro || (otra && (dentro || (nube.estado === 'error' && !ctx.app.querySelector('[name=correo]')?.value)))) repetir(); };
    if (dentro) { vistaCuenta(ctx); return; }
    return vistaIngreso(ctx);
  }
  // en un formulario solo importa si se cerró la sesión o se perdió el acceso
  refrescar = () => { if (!conSesion() || nube.estado === 'sin-acceso') repetir(); };
  if (hayNube && id === 'cuenta') {
    let dueno = nube.dueno; vistaCuenta(ctx);
    refrescar = () => {
      if (!conSesion() || nube.estado === 'sin-acceso' || nube.dueno !== dueno) { repetir(); return; }
      textoEstado().then(t => { const e = document.getElementById('estado-c'); if (e) e.textContent = t; });
    };
    return;
  }
  if (!id) return lista(ctx);
  if (id === 'nuevo') return formulario(ctx, { nuevo: true });
  const c = B.cliente(id);
  if (!c) return ctx.noEncontrado('Ese cliente no está en este equipo.');
  if (!sub) {
    ficha(ctx, c);
    let antes = B.exportarClientes().replace(/"exportado":"[^"]*"/, '');
    refrescar = () => {
      const ahora = B.exportarClientes().replace(/"exportado":"[^"]*"/, '');
      if (conSesion() && nube.estado !== 'sin-acceso' && ahora === antes) return;
      const y = scrollY; repetir(); scrollTo(0, y);
    };
    return;
  }
  if (sub === 'editar') return formulario(ctx, { c });
  const a = x ? B.auto(x) : null;
  if (x && a?.cliente !== c.id) return ctx.noEncontrado('Ese vehículo no está en este equipo.');
  if (sub === 'auto') return formulario(ctx, { c, a, conAuto: true });
  if (sub === 'servicio' && a) {
    const s = y ? B.servicio(y) : null;
    if (y && s?.auto !== a.id) return ctx.noEncontrado('Ese servicio no está en este equipo.');
    return formServicio(ctx, c, a, s);
  }
  ctx.noEncontrado();
}

function lista(ctx) {
  const { app, banda, ic } = ctx, n = B.listarClientes().length, e = B.estadoRespaldo(), rep = B.patentesRepetidas();
  app.innerHTML = `
    ${banda({ titulo: 'Clientes', abajo: `<div class="buscar"><div class="fila-busqueda">${ic('buscar')}
        <input class="buscador" id="qc" type="search" placeholder="Nombre, teléfono o patente" value="${esc(busqueda)}" autocomplete="off" spellcheck="false" aria-label="Buscar cliente por nombre, teléfono o patente"></div>
      <a class="boton amarillo" href="#/clientes/nuevo">Nuevo cliente</a></div>` })}
    ${B.clientesError ? '<div class="aviso rojo">Este navegador no permite guardar clientes (puede ser una ventana privada).</div>' : ''}
    ${hayNube ? '<p class="estado-nube"><span id="estado-nube" role="status"></span><a href="#/clientes/cuenta">Cuenta y equipo</a></p>' : ''}
    ${rep.length ? `<p class="aviso">Una patente está en más de una ficha: ${rep.map(p => esc(mostrarPatente(p))).join(', ')}. Búscala y deja solo una.</p>` : ''}
    ${e.avisar && !hayNube ? `<p class="aviso">Hay ${cuenta(e.pendientes, 'registro', 'registros')} sin respaldar. Descarga el respaldo al final de esta página.</p>` : ''}
    <div id="res-c" aria-live="polite"></div>
    <details class="tarjeta" id="respaldo-c"><summary>Respaldo</summary>
      <p>${hayNube ? 'Los clientes se comparten entre los equipos del taller. Aun así, descarga un respaldo cada cierto tiempo' : 'Los clientes se guardan únicamente en este equipo. Descarga un respaldo con frecuencia'} y guárdalo en un lugar seguro: contiene datos personales.</p>
      <p class="fuente">${e.ultimo ? 'Último respaldo: ' + new Date(e.ultimo).toLocaleString('es-CL', { dateStyle: 'short', timeStyle: 'short' }) : 'Sin respaldos todavía'}. Para recuperarlo: Guardados, Respaldo, Importar archivo.</p>
      <div class="botones"><button type="button" class="boton claro" id="exp-c" ${n ? '' : 'disabled'}>Descargar respaldo</button></div></details>`;
  const q = document.getElementById('qc'), res = document.getElementById('res-c');
  const pintar = () => {
    busqueda = q.value;
    const crudo = q.value.trim();
    if (!crudo) {
      const ult = B.listarClientes().map(c => [B.ultimaVisita(c.id) || c.modificado.slice(0, 10), c]).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 15).map(p => p[1]);
      res.innerHTML = ult.length ? `<h2 class="sin-margen">${B.listarClientes().length > 15 ? 'Últimos atendidos' : cuenta(ult.length, 'cliente', 'clientes')}</h2><div class="lista">${ult.map(c => itemCliente(c, ic)).join('')}</div>` : '<p class="ninguno">Todavía no hay clientes registrados.</p>';
      return;
    }
    const l = B.buscarClientes(crudo);
    res.innerHTML = l.length ? `<h2 class="sin-margen">${cuenta(l.length, 'cliente', 'clientes')}</h2><div class="lista">${l.slice(0, 40).map(c => itemCliente(c, ic)).join('')}</div>${l.length > 40 ? '<p class="fuente">Se muestran los primeros 40. Escribe algo más para acotar.</p>' : ''}`
      : `<p class="ninguno">No hay un cliente que coincida con "${esc(crudo)}".</p><div class="botones"><a class="boton acento" href="#/clientes/nuevo" id="crear-c">Registrar cliente</a></div>`;
  };
  q.addEventListener('input', pintar);
  res.addEventListener('click', ev => { if (ev.target.closest('#crear-c')) ctx.llevar(datosDeBusqueda(q.value)); });
  document.getElementById('exp-c').addEventListener('click', () => { ctx.descargar(`clientes-taller-${hoy()}.json`, B.exportarClientes()); B.marcarRespaldo(); lista(ctx); document.getElementById('respaldo-c').open = true; });
  pintar();
  const estado = () => textoEstado().then(t => { const x = document.getElementById('estado-nube'); if (x) x.textContent = t; });
  if (hayNube) estado();
  refrescar = () => { if (!conSesion() || nube.estado === 'sin-acceso') { vistaClientes(['', 'clientes'], ctx); return; } if (q.isConnected) { pintar(); estado(); document.getElementById('exp-c').disabled = !B.listarClientes().length; } };
}
// Lo que se buscó sirve para empezar el registro.
export function datosDeBusqueda(q) {
  const t = q.trim();
  if (formatoPatente(limpiarPatente(t))) return { patente: limpiarPatente(t) };
  if (/^[\d\s+()-]+$/.test(t)) return { telefono: t };
  return { nombre: t };
}

// Resumen del servicio para el cliente, listo para mandar por WhatsApp (el mecánico lo revisa antes de enviar).
function enlaceWhatsapp(c, a, s, g) {
  const lineas = [`Hola ${c.nombre.split(' ')[0]}, este es el resumen del servicio de tu ${nombreAuto(a)}${a.patente ? ' (' + mostrarPatente(a.patente) + ')' : ''}:`,
    `Fecha: ${fechaCL(s.fecha)}${s.km ? ` · ${miles(s.km)} km` : ''}`,
    s.tipo && `Servicio: ${s.tipo}`, s.falla && `Falla: ${s.falla}`, s.trabajo && `Trabajo realizado: ${s.trabajo}`, s.repuestos && `Repuestos: ${s.repuestos}`,
    g && `Garantía hasta el ${fechaCL(g)}`, '\nGracias por tu confianza.'].filter(Boolean);
  let n = String(c.telefono || '').replace(/\D/g, '');
  if (n.length === 9 && n.startsWith('9')) n = '56' + n; else if (n.length === 8) n = '569' + n;
  return `https://wa.me/${n}?text=${encodeURIComponent(lineas.join('\n'))}`;
}
function ficha(ctx, c) {
  const { app, banda, ic, slug } = ctx, as = B.autosDe(c.id), base = '#/clientes/' + esc(c.id);
  const fila = (a, s) => {
    const g = garantiaHasta(s), enlaces = leerCodigos(s.codigos).map(x => `<a href="#/codigos/${x}?auto=${slug(a)}">${x}</a>`).join(' ');
    const datos = [['Falla', s.falla], ['Códigos', enlaces, true], ['Trabajo', s.trabajo], ['Repuestos', s.repuestos], ['Garantía', g && (g >= hoy() ? 'Vigente hasta el ' : 'Venció el ') + fechaCL(g)]];
    return `<li class="servicio"><div class="serv-cab"><b>${esc(s.tipo || 'Servicio')}</b><span>${fechaCL(s.fecha)}${s.km ? ` · ${miles(s.km)} km` : ''}</span></div>
      <dl>${datos.filter(p => p[1]).map(([k, v, html]) => `<dt>${k}</dt><dd${html ? ' class="codigos-serv"' : ''}>${html ? v : esc(v)}</dd>`).join('')}</dl>
      <a class="serv-editar" href="${base}/servicio/${esc(a.id)}/${esc(s.id)}" aria-label="Editar servicio del ${fechaCL(s.fecha)}">Editar</a>
      <a class="serv-whatsapp" href="${esc(enlaceWhatsapp(c, a, s, g))}" target="_blank" rel="noopener">Enviar resumen por WhatsApp</a></li>`;
  };
  const seccion = a => {
    const ss = B.serviciosDe(a.id);
    return `<section class="tarjeta auto-cliente">
      <div class="auto-cab"><div><h2>${esc(nombreAuto(a))}</h2><p class="fuente">${[placa(a.patente), esc(a.motor), a.vin ? `VIN <span class="vin-txt">${esc(a.vin)}</span>` : ''].filter(Boolean).join(' · ')}</p></div><a class="serv-editar" href="${base}/auto/${esc(a.id)}" aria-label="Editar ${esc(nombreAuto(a))}">Editar</a></div>
      <a class="boton acento" href="${base}/servicio/${esc(a.id)}">Registrar servicio</a>
      <h3>${ss.length ? cuenta(ss.length, 'servicio realizado', 'servicios realizados') : 'Sin servicios registrados'}</h3>
      ${ss.length ? `<ul class="servicios">${ss.slice(0, 5).map(x => fila(a, x)).join('')}</ul>` : ''}
      ${ss.length > 5 ? `<details class="desplegable"><summary>Ver ${cuenta(ss.length - 5, 'servicio anterior', 'servicios anteriores')}</summary><ul class="servicios">${ss.slice(5).map(x => fila(a, x)).join('')}</ul></details>` : ''}
      <nav class="auto-ir" aria-label="Información técnica de ${esc(nombreAuto(a))}">${[['ficha', 'Ficha'], ['fusibles', 'Fusibles'], ['falla', 'Diagnóstico'], ['diagramas', 'Diagramas']].map(([k, t]) => `<a href="#/m/${slug(a)}/${k}">${t}</a>`).join('')}</nav></section>`;
  };
  app.innerHTML = `
    ${banda({ volver: ['#/clientes', 'Clientes'], titulo: esc(c.nombre), abajo: `<div class="botones">${c.telefono ? `<a class="boton claro" href="tel:${esc(c.telefono.replace(/[^\d+]/g, ''))}">Llamar al ${esc(c.telefono)}</a>` : ''}<a class="boton claro" href="${base}/editar">Editar cliente</a></div>` })}
    ${c.notas ? `<p>${esc(c.notas)}</p>` : ''}
    ${as.map(seccion).join('') || '<p class="ninguno">Este cliente no tiene vehículos registrados.</p>'}
    <div class="botones"><a class="boton claro" href="${base}/auto">${ic('auto')} Agregar vehículo</a></div>`;
}

const camposAuto = (a, modelos, slug) => {
  const deLista = a.modelo ? modelos.find(m => slug(m) === slug(a)) : null;
  return `<label class="campo">Vehículo *<select name="vehiculo"><option value="">Otro (escribir marca y modelo)</option>
      ${[...modelos].sort((p, q) => (p.marca + p.modelo).localeCompare(q.marca + q.modelo)).map(m => `<option value="${esc(slug(m))}" ${m === deLista ? 'selected' : ''}>${esc(m.marca + ' ' + m.modelo)}</option>`).join('')}</select></label>
    <div class="campos-2" data-nuevo ${deLista ? 'hidden' : ''}>
      <label class="campo">Marca<input name="marca" maxlength="30" list="marcas-c" value="${esc(a.marca)}" autocomplete="off"></label>
      <label class="campo">Modelo<input name="modelo" maxlength="40" value="${esc(a.modelo)}" autocomplete="off"></label></div>
    <datalist id="marcas-c">${[...new Set(modelos.map(m => m.marca))].sort().map(m => `<option value="${esc(m)}">`).join('')}</datalist>
    <div class="campos-2"><label class="campo">Patente<input name="patente" maxlength="10" value="${esc(a.patente)}" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="Ej: BBCC12"></label>
      <label class="campo">Año<input name="anio" maxlength="4" inputmode="numeric" value="${esc(a.anio)}" autocomplete="off" placeholder="Ej: 2018"></label></div>
    ${hayClave() ? '<div class="botones"><button type="button" class="boton claro" data-por-patente>Completar con la patente</button></div><div class="aviso" data-patente role="status" hidden></div>' : ''}
    <label class="campo">Motor o versión<input name="motor" maxlength="40" value="${esc(a.motor)}" autocomplete="off" placeholder="Ej: 1.2 bencina"></label>
    <label class="campo">VIN<input name="vin" maxlength="20" value="${esc(a.vin)}" autocapitalize="characters" autocomplete="off" spellcheck="false"></label>`;
};
const falla = (texto, html) => Object.assign(new Error(texto), { html });
// Enlaza el formulario: los errores van en un solo aviso y no se guarda dos veces.
function enviar(app, alGuardar) {
  const f = app.querySelector('form'), error = f.querySelector('[data-error]');
  f.addEventListener('change', ev => { if (ev.target.name === 'vehiculo') f.querySelector('[data-nuevo]').hidden = !!ev.target.value; });
  f.addEventListener('submit', async ev => {
    ev.preventDefault();
    const b = f.querySelector('button.acento'), v = Object.fromEntries([...new FormData(f)].map(([k, x]) => [k, x.trim()]));
    error.hidden = true; b.disabled = true;
    try { location.replace(await alGuardar(v)); }
    catch (e) {
      error.innerHTML = e.html || esc(e.name === 'QuotaExceededError' ? 'No queda espacio en este equipo.' : e.message);
      error.hidden = false; error.scrollIntoView({ block: 'center' }); b.disabled = false;
    }
  });
}
// Completa el vehículo con el registro y lo cruza con el VIN: si no coinciden, lo dice y no elige por el mecánico.
function porPatente(f, ctx) {
  const b = f.querySelector('[data-por-patente]'); if (!b) return;
  const e = f.elements, caja = f.querySelector('[data-patente]');
  const decir = (t, rojo) => { caja.hidden = false; caja.className = 'aviso' + (rojo ? ' rojo' : ''); caja.textContent = t; };
  b.addEventListener('click', async () => {
    const p = limpiarPatente(e.patente.value);
    if (!formatoPatente(p)) { decir('Escribe primero la patente completa.', true); e.patente.focus(); return; }
    b.disabled = true; decir('Buscando…');
    const r = await esperar(consultarPatente(p), 'Buscando la patente');
    if (!f.isConnected) return;
    b.disabled = false;
    if (limpiarPatente(e.patente.value) !== p) { caja.hidden = true; return; }
    if (!r.ok) { decir(r.error, true); return; }
    if (!r.encontrada) { decir('La patente no aparece en el Registro Civil. Completa los datos con el padrón.', true); return; }
    const m = modeloDePatente(r, ctx.modelos);
    e.vehiculo.value = m ? ctx.slug(m) : ''; f.querySelector('[data-nuevo]').hidden = !!m;
    e.marca.value = m?.marca || r.marca; e.modelo.value = (m?.modelo || r.modelo).slice(0, 40);
    if (r.anio) e.anio.value = r.anio;
    if (!e.motor.value.trim()) e.motor.value = r.modelo.slice(0, 40);
    decir(`${r.marca} ${r.modelo}${r.anio ? ', ' + r.anio : ''}. ${cruceVin(e.vin.value, m?.marca || r.marca, r.anio)}`);
  });
}
const soloLetras = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
export function cruceVin(vin, marca, anio) {
  const l = limpiarPatente(vin); if (!l) return 'Compara con el padrón antes de guardar.';
  const r = leerVin(l); if (!r.valido) return 'El VIN tiene un error: revísalo con el padrón.';
  const marcas = r.fabricante ? r.fabricante.marca.split('/').map(soloLetras) : [], mia = soloLetras(marca);
  if (marcas.length && !marcas.includes(mia)) return `El VIN es de ${r.fabricante.marca}: no coincide con la patente. Revisa ambos con el padrón.`;
  // el año modelo del VIN puede ir uno adelante o atrás del año de fabricación
  if (anio && r.anios.length && !r.anios.some(x => Math.abs(x - anio) <= 1)) return `El VIN indica el año ${r.anios.join(' o ')}: no coincide con la patente. Revisa ambos con el padrón.`;
  return marcas.length ? `El VIN coincide en la marca${anio && r.anios.length ? ' y el año' : ''}.` : 'La marca del VIN no está en la tabla: compara con el padrón.';
}
function revisarAuto(v, a, ctx) {
  const m = v.vehiculo ? ctx.modelos.find(x => ctx.slug(x) === v.vehiculo) : null;
  const o = { id: a?.id, marca: m?.marca || v.marca, modelo: m?.modelo || v.modelo, patente: limpiarPatente(v.patente), anio: v.anio, motor: v.motor, vin: limpiarPatente(v.vin) };
  if (!o.marca || !o.modelo) throw falla('Elige el vehículo, o escribe su marca y modelo.');
  if (o.patente && !/^[A-Z0-9]{4,8}$/.test(o.patente)) throw falla('La patente no es válida: lleva solo letras y números.');
  if (o.anio && !(+o.anio >= 1930 && +o.anio <= new Date().getFullYear() + 1)) throw falla('El año no es válido.');
  if (o.vin) { const r = leerVin(o.vin); if (!r.valido) throw falla('El VIN tiene un error: ' + r.errores.join(' ')); }
  const otro = B.autoConPatente(o.patente);
  if (otro && otro.id !== a?.id) throw falla('', `La patente ${esc(mostrarPatente(o.patente))} ya está registrada a nombre de <a href="#/clientes/${esc(otro.cliente)}">${esc(B.cliente(otro.cliente)?.nombre)}</a>. Si cambió de dueño, edita el vehículo en esa ficha y elige al nuevo cliente.`);
  return o;
}

function formulario(ctx, { nuevo, c, a, conAuto }) {
  const { app, banda, modelos, slug } = ctx;
  const volver = c ? ['#/clientes/' + esc(c.id), esc(c.nombre)] : ['#/clientes', 'Clientes'];
  const titulo = nuevo ? 'Nuevo cliente' : !conAuto ? 'Editar cliente' : a ? 'Editar vehículo' : 'Agregar vehículo';
  const v = { marca: '', modelo: '', anio: '', motor: '', patente: '', vin: '', nombre: '', telefono: '', notas: '', ...(conAuto ? a : c), ...(nuevo ? ctx.inicial : {}) };
  const n = a ? B.serviciosDe(a.id).length : c ? B.autosDe(c.id).length : 0;
  app.innerHTML = `${banda({ volver, titulo })}<form class="subida" novalidate>
    ${!conAuto ? `<section class="tarjeta">${nuevo ? '<h2 class="sin-margen">Cliente</h2>' : ''}
      <label class="campo">Nombre *<input name="nombre" maxlength="80" value="${esc(v.nombre)}" autocomplete="off" autocapitalize="words"></label>
      <label class="campo">Teléfono<input name="telefono" type="tel" maxlength="20" value="${esc(v.telefono)}" autocomplete="off" placeholder="Ej: 9 1234 5678"></label>
      <label class="campo">Notas<textarea name="notas" rows="2" maxlength="400">${esc(v.notas)}</textarea></label></section>` : ''}
    ${nuevo || conAuto ? `<section class="tarjeta">${nuevo ? '<h2 class="sin-margen">Vehículo</h2>' : ''}${camposAuto(v, modelos, slug)}
      ${a ? `<label class="campo">Cliente<select name="cliente">${B.listarClientes().map(x => `<option value="${esc(x.id)}" ${x.id === c.id ? 'selected' : ''}>${esc(x.nombre)}</option>`).join('')}</select></label><p class="fuente">Si cambió de dueño, elige al nuevo cliente. El historial de servicios se mantiene con el vehículo.</p>` : ''}</section>` : ''}
    <div class="aviso rojo" data-error role="alert" hidden></div>
    <div class="botones"><button class="boton acento">Guardar</button><a class="boton claro" href="${volver[0]}">Cancelar</a>${nuevo || (conAuto && !a) ? '' : `<button type="button" class="boton mal" data-borrar>${a ? 'Borrar vehículo' : 'Borrar cliente'}</button>`}</div></form>`;
  enviar(app, async d => {
    const regs = [];
    if (!conAuto) {
      if (!d.nombre) throw falla('Escribe el nombre del cliente.');
      if (d.telefono && d.telefono.replace(/\D/g, '').length < 8) throw falla('El teléfono está incompleto.');
      const igual = B.clienteConTelefono(d.telefono);
      if (igual && igual.id !== c?.id) throw falla('', `Ese teléfono ya es de <a href="#/clientes/${esc(igual.id)}">${esc(igual.nombre)}</a>. Abre su ficha para agregar el vehículo.`);
      regs.push({ clase: 'clientes', datos: { id: c?.id, nombre: d.nombre, telefono: d.telefono, notas: d.notas } });
    }
    if (nuevo || conAuto) regs.push({ clase: 'autos', datos: { ...revisarAuto(d, a, ctx), cliente: d.cliente || c?.id || '' } });
    const [r] = await B.guardar(...regs);
    return '#/clientes/' + (conAuto ? r.cliente : r.id);
  });
  porPatente(app.querySelector('form'), ctx);
  app.querySelector('[data-borrar]')?.addEventListener('click', async () => {
    const que = a ? `el ${nombreAuto(a)}${n ? ` y ${cuenta(n, 'servicio', 'servicios')}` : ''}` : `a ${c.nombre}${n ? `, ${cuenta(n, 'vehículo', 'vehículos')} y todo su historial` : ''}`;
    if (!confirm(`¿Borrar ${que}? No se puede deshacer.`)) return;
    try { await (a ? B.borrarAuto(a.id) : B.borrarCliente(c.id)); location.replace(a ? volver[0] : '#/clientes'); } catch (e) { aviso('No se pudo borrar: ' + e.message); }
  });
}

function formServicio(ctx, c, a, s) {
  const { app, banda, ic } = ctx, volver = ['#/clientes/' + esc(c.id), esc(c.nombre)];
  const v = s || { fecha: hoy(), km: '', tipo: '', falla: '', codigos: '', trabajo: '', repuestos: '', garantia: '' };
  const anteriores = B.serviciosDe(a.id).filter(x => x.id !== s?.id && x.km);
  app.innerHTML = `${banda({ volver, titulo: s ? 'Editar servicio' : 'Registrar servicio', sub: esc([nombreAuto(a), mostrarPatente(a.patente)].filter(Boolean).join(' · ')) })}<form class="subida" novalidate><section class="tarjeta">
      <label class="campo">Tipo de servicio *<select name="tipo"><option value="">Elige…</option>${B.TIPOS_SERVICIO.map(t => `<option ${t === v.tipo ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
      <div class="campos-2"><label class="campo">Fecha *<input type="date" name="fecha" value="${esc(v.fecha)}" max="${hoy()}"></label>
        <label class="campo">Kilometraje<input name="km" inputmode="numeric" maxlength="9" value="${v.km ? miles(v.km) : ''}" autocomplete="off"></label></div>
      <label class="campo">Falla que presenta<textarea name="falla" rows="2" maxlength="600" placeholder="Ej: no da partida en la mañana">${esc(v.falla)}</textarea></label>
      <label class="campo">Códigos del escáner<input name="codigos" maxlength="200" value="${esc(v.codigos)}" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="Ej: P0562 U0100"></label>
      <div id="boton-foto">${botonFoto(ic('camara'), 'claro')}</div><div id="foto-c"></div>
      <label class="campo">Trabajo realizado *<textarea name="trabajo" rows="3" maxlength="1200" placeholder="Ej: cambio de batería, carga medida en 14,1 V">${esc(v.trabajo)}</textarea></label>
      <label class="campo">Repuestos instalados<input name="repuestos" maxlength="400" value="${esc(v.repuestos)}" autocomplete="off" placeholder="Ej: batería 55 Ah, marca y modelo"></label>
      <label class="campo">Garantía en meses<input name="garantia" inputmode="numeric" maxlength="2" value="${esc(v.garantia)}" autocomplete="off"></label></section>
    <div class="aviso rojo" data-error role="alert" hidden></div>
    <div class="botones"><button class="boton acento">Guardar servicio</button><a class="boton claro" href="${volver[0]}">Cancelar</a>${s ? '<button type="button" class="boton mal" data-borrar>Borrar servicio</button>' : ''}</div></form>`;
  const campoC = app.querySelector('[name=codigos]');
  activarFotoCodigos(document.getElementById('boton-foto'), document.getElementById('foto-c'), cs => { campoC.value = [...new Set([...leerCodigos(campoC.value), ...cs])].join(' '); campoC.scrollIntoView({ block: 'center' }); });
  enviar(app, async d => {
    if (document.querySelector('#foto-c [data-ok]')) throw falla('Confirma o descarta los códigos de la foto antes de guardar.');
    if (d.codigos.split(/[\s,;]+/).some(t => t && !leerCodigos(t).length)) throw falla('Revisa los códigos: llevan una letra (P, B, C o U) y cuatro caracteres, por ejemplo P0562.');
    d.codigos = leerCodigos(d.codigos).join(' ');
    if (!d.tipo) throw falla('Elige el tipo de servicio.');
    if (!d.fecha || d.fecha > hoy()) throw falla('Revisa la fecha: no puede estar vacía ni ser futura.');
    if (!d.trabajo) throw falla('Escribe el trabajo realizado.');
    if (/[^\d.\s]/.test(d.km)) throw falla('El kilometraje lleva solo números.');
    if (/\D/.test(d.garantia)) throw falla('La garantía va en meses, solo con números.');
    const km = d.km.replace(/\D/g, ''), previo = anteriores.find(x => x.fecha <= d.fecha);
    if (km && previo && +km < +previo.km && !confirm(`El kilometraje es menor que el del ${fechaCL(previo.fecha)} (${miles(previo.km)} km). ¿Guardar igual?`)) throw falla('Corrige el kilometraje.');
    await B.guardar({ clase: 'servicios', datos: { ...d, km, id: s?.id, auto: a.id } });
    return volver[0];
  });
  app.querySelector('[data-borrar]')?.addEventListener('click', async () => {
    if (!confirm(`¿Borrar el servicio del ${fechaCL(s.fecha)}? No se puede deshacer.`)) return;
    try { await B.borrarServicio(s.id); location.replace(volver[0]); } catch (e) { aviso('No se pudo borrar: ' + e.message); }
  });
}
