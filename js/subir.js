// Pantallas para subir un diagrama (PDF o fotos) de un vehículo de la lista o nuevo,
// y para verlo. Los archivos quedan en el equipo (js/diagramas.js).
import { aviso, esperar } from './avisos.js';
import { CIRCUITOS } from '../conocimiento/circuitos.js';
import { leerVin } from '../conocimiento/vin.js';
import { crearHoja } from './hoja.js';
import { tarjetaColores, activarColores } from './colores.js';
import { crearVisorPdf } from './visor-pdf.js';
import { montarMediciones } from './mediciones-taller.js';
import { montarConexiones } from './conexiones-vista.js';
import { completarDiagrama } from './carpeta.js';
import { MAX_ARCHIVO, ORIGENES, textoVersion, blobDe, guardarDiagrama, borrarDiagrama, exportarDiagramas, nuevoIdArchivo, tipoReal } from './diagramas.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SISTEMAS = ['Diagrama completo del vehículo', 'Caja de fusibles y relés', ...CIRCUITOS.map(c => c.nombre), 'Motor y computador (ECU)', 'Airbag', 'ABS', 'Radio y audio', 'Tablero de instrumentos', 'Cierre centralizado', 'Conectores y masas'];
const tamano = n => n < 1048576 ? Math.max(1, Math.round(n / 1024)) + ' KB' : (n / 1048576).toFixed(1).replace('.', ',') + ' MB';
const esPdf = t => t === 'application/pdf';
const textoError = e => e?.name === 'QuotaExceededError' ? 'No queda espacio en este equipo para guardar los archivos.' : 'No se pudo guardar en este equipo' + (e?.message ? ': ' + e.message : '.');

// Las direcciones temporales de los archivos se liberan al cambiar de pantalla.
let urls = [];
const urlDe = blob => { const u = URL.createObjectURL(blob); urls.push(u); return u; };
export function soltarArchivos() { urls.forEach(u => URL.revokeObjectURL(u)); urls = []; }

function seVe(url) { return new Promise(ok => { const i = new Image(); i.onload = () => ok(true); i.onerror = () => ok(false); i.src = url; }); }

// ---------- formulario ----------
// ctx: { modelos, slug, inicial:{marca, modelo, vin}, d (al editar) }
export async function montarSubida(cont, ctx) {
  const { modelos, slug, d } = ctx;
  const v = d || { marca: '', modelo: '', anios: '', version: '', motor: '', traccion: '', carroceria: '', transmision: '', vin: '', titulo: '', sistema: '', origen: '', notas: '', ...ctx.inicial };
  const deLista = v.modelo ? modelos.find(m => slug(m) === slug(v)) : null;
  const hojas = [];
  let perdidas = 0;
  for (const a of d?.archivos || []) {
    const blob = await blobDe(a.id).catch(() => null);
    if (blob) hojas.push({ id: a.id, nombre: a.nombre, blob, url: urlDe(blob) }); else perdidas++;
  }
  if (!cont.isConnected) return;
  const marcas = [...new Set(modelos.map(m => m.marca))].sort();
  cont.innerHTML = `<form class="subida" novalidate>
    <section class="tarjeta"><h2 class="sin-margen">1. Vehículo</h2>
      <label class="campo">Vehículo<select name="vehiculo"><option value="">Vehículo nuevo (no está en la lista)</option>
        ${[...modelos].sort((a, b) => (a.marca + a.modelo).localeCompare(b.marca + b.modelo)).map(m => `<option value="${esc(slug(m))}" ${m === deLista ? 'selected' : ''}>${esc(m.marca + ' ' + m.modelo)}</option>`).join('')}</select></label>
      <div class="campos-2" data-nuevo ${deLista ? 'hidden' : ''}>
        <label class="campo">Marca *<input name="marca" maxlength="30" list="marcas" value="${esc(v.marca)}" autocomplete="off"></label>
        <label class="campo">Modelo *<input name="modelo" maxlength="40" value="${esc(v.modelo)}" autocomplete="off"></label></div>
      <datalist id="marcas">${marcas.map(m => `<option value="${esc(m)}">`).join('')}</datalist>
      <div class="campos-2">
        <label class="campo">Año o años<input name="anios" maxlength="20" value="${esc(v.anios)}" placeholder="Ej: 2017 o 2014-2019"></label>
        <label class="campo">Motor<input name="motor" maxlength="40" value="${esc(v.motor)}" placeholder="Ej: 1.2 bencina o 5.7L (VIN T)"></label></div>
      <label class="campo">Versión<input name="version" maxlength="80" value="${esc(v.version)}" placeholder="Ej: GLS, Pursuit o Limited"></label>
      <div class="campos-2">
        <label class="campo">Tracción<input name="traccion" maxlength="20" value="${esc(v.traccion)}" placeholder="Ej: 4WD, AWD o 4x2"></label>
        <label class="campo">Carrocería<input name="carroceria" maxlength="40" value="${esc(v.carroceria)}" placeholder="Ej: 4P Sedan"></label></div>
      <label class="campo">Transmisión<input name="transmision" maxlength="20" value="${esc(v.transmision)}" placeholder="Ej: Manual o Automática"></label>
      <label class="campo">VIN (opcional)<input name="vin" maxlength="17" value="${esc(v.vin)}" autocapitalize="characters" spellcheck="false" autocomplete="off"></label>
      <p class="fuente" data-vin></p>
    </section>
    <section class="tarjeta"><h2 class="sin-margen">2. Diagrama</h2>
      <label class="campo">¿De qué sistema es?<input name="sistema" maxlength="60" list="sistemas" value="${esc(v.sistema)}" placeholder="Ej: Luces de freno" autocomplete="off"></label>
      <datalist id="sistemas">${SISTEMAS.map(s => `<option value="${esc(s)}">`).join('')}</datalist>
      <div class="botones"><label class="boton">Elegir PDF o fotos<input type="file" data-archivos accept="application/pdf,image/jpeg,image/png,image/webp,image/gif" multiple></label>
        <label class="boton claro solo-tactil">Tomar foto<input type="file" data-archivos accept="image/*" capture="environment"></label></div>
      <p class="fuente">Fotos de frente, con buena luz y la hoja completa. Agrega también las páginas de colores, símbolos y conectores.</p>
      <div data-hojas aria-live="polite"></div>
    </section>
    <section class="tarjeta"><h2 class="sin-margen">3. Origen</h2>
      <label class="campo">¿De dónde salió? *<select name="origen"><option value="">Elige…</option>${Object.entries(ORIGENES).map(([k, t]) => `<option value="${k}" ${k === v.origen ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
      <label class="campo">Notas<textarea name="notas" rows="2" maxlength="600" placeholder="Ej: falta la página de conectores">${esc(v.notas)}</textarea></label>
      <p class="fuente">El diagrama queda guardado solo en este equipo. No se publica.</p>
    </section>
    <div class="aviso rojo" data-error role="alert" hidden></div>
    <div class="botones"><button class="boton acento">Guardar diagrama</button><a class="boton claro" href="${d ? '#/diag/' + esc(d.id) : '#/mis'}">Cancelar</a></div>
  </form>`;
  const f = cont.firstElementChild, E = f.elements, caja = f.querySelector('[data-hojas]'), error = f.querySelector('[data-error]');
  const avisar = t => { error.hidden = !t; error.textContent = t || ''; if (t) error.scrollIntoView({ block: 'center' }); };
  const pintar = () => {
    caja.innerHTML = hojas.map((h, i) => `<div class="fila-ed">${esPdf(h.blob.type) ? '<span class="mini pdf">PDF</span>' : `<img class="mini" src="${h.url}" alt="">`}
      <div class="txt"><b>${i + 1}.</b> ${esc(h.nombre)}<small>${tamano(h.blob.size)}</small></div>
      ${i ? `<button type="button" class="boton claro chico" data-subir="${i}" aria-label="Mover antes ${esc(h.nombre)}">↑</button>` : ''}
      <button type="button" class="boton claro chico" data-quitar="${i}" aria-label="Quitar ${esc(h.nombre)}">✕</button></div>`).join('');
  };
  const mirarVin = () => {
    const t = E.vin.value.trim(), p = f.querySelector('[data-vin]'); if (!t) { p.textContent = ''; return; }
    const r = leerVin(t);
    if (!r.valido) { p.textContent = 'VIN incompleto o con errores: ' + r.errores.join(' '); return; }
    const marca = r.fabricante?.marca;
    // un código de varias marcas (p. ej. "Jeep / Dodge / Chrysler / RAM") no dice cuál: no se rellena
    if (marca && !r.fabricante.grupo && !E.vehiculo.value && !E.marca.value.trim()) E.marca.value = marca;
    if (r.anios[0] && !E.anios.value.trim()) E.anios.value = r.anios[0];
    p.textContent = 'Según el VIN: ' + [marca || 'marca no identificada', r.anios[0]].filter(Boolean).join(' · ') + '.';
  };
  E.vin.addEventListener('change', mirarVin); if (!d && v.vin) mirarVin();
  E.vehiculo.addEventListener('change', () => { f.querySelector('[data-nuevo]').hidden = !!E.vehiculo.value; });
  f.addEventListener('change', async ev => {
    const inp = ev.target; if (!('archivos' in inp.dataset)) return;
    const malos = [], elegidos = [...inp.files]; inp.value = ''; avisar('');
    for (const a of elegidos) {
      if (a.size > MAX_ARCHIVO) { malos.push(`${a.name} pesa más de ${tamano(MAX_ARCHIVO)}.`); continue; }
      const tipo = await tipoReal(a).catch(() => null);
      if (!tipo) { malos.push(`${a.name} no es un PDF ni una foto JPG, PNG, WebP o GIF.`); continue; }
      const blob = a.slice(0, a.size, tipo), url = urlDe(blob);
      if (!esPdf(tipo) && !await seVe(url)) { malos.push(`${a.name} está dañada y no se puede abrir.`); continue; }
      hojas.push({ id: nuevoIdArchivo(), nombre: a.name, blob, url });
    }
    pintar(); if (malos.length) avisar(malos.join(' '));
  });
  caja.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.quitar) hojas.splice(+b.dataset.quitar, 1);
    else { const i = +b.dataset.subir; [hojas[i - 1], hojas[i]] = [hojas[i], hojas[i - 1]]; }
    pintar();
  });
  f.addEventListener('submit', async ev => {
    ev.preventDefault();
    let marca = E.marca.value.trim().replace(/\s+/g, ' '), modelo = E.modelo.value.trim().replace(/\s+/g, ' ');
    const m = modelos.find(x => slug(x) === (E.vehiculo.value || slug({ marca, modelo }))); // "kia morning" es el Kia Morning de la lista
    if (m) ({ marca, modelo } = m);
    if (!marca || !modelo) { avisar('Falta la marca o el modelo del vehículo.'); (marca ? E.modelo : E.marca).focus(); return; }
    if (!slug({ marca: '', modelo })) { avisar('Escribe el modelo con letras o números.'); return; }
    if (!hojas.length) { avisar('Agrega al menos un PDF o una foto del diagrama.'); return; }
    if (!E.origen.value) { avisar('Elige de dónde salió el diagrama.'); E.origen.focus(); return; }
    const boton = f.querySelector('button.acento'); boton.disabled = true; boton.textContent = 'Guardando…'; avisar('');
    try {
      const sistema = E.sistema.value.trim();
      const r = await guardarDiagrama({ id: d?.id, marca, modelo, sistema, titulo: sistema || 'Diagrama eléctrico', anios: E.anios.value, motor: E.motor.value,
        version: E.version.value, traccion: E.traccion.value, carroceria: E.carroceria.value, transmision: E.transmision.value,
        vin: E.vin.value.toUpperCase().replace(/[^A-Z0-9]/g, ''), origen: E.origen.value, notas: E.notas.value }, hojas);
      location.hash = '#/diag/' + r.id;
    } catch (e) { avisar(textoError(e)); boton.disabled = false; boton.textContent = 'Guardar diagrama'; }
  });
  pintar();
  if (perdidas) avisar('Faltan archivos de este diagrama en el equipo. Si guardas, se quitarán de la lista.');
}

// ---------- archivos de un diagrama (se usa en la ficha y al lado del editor) ----------
export async function montarArchivos(cont, d) {
  const hojas = await Promise.all(d.archivos.map(async a => ({ ...a, blob: await blobDe(a.id).catch(() => null) })));
  if (!cont.isConnected) return hojas;
  let n = 0, cerrarPdf = () => {};
  hojas.forEach(h => { if (h.blob) h.url = urlDe(h.blob); });
  const pintar = () => {
    const h = hojas[n];
    cont.innerHTML = `${hojas.length > 1 ? `<div class="pestanas">${hojas.map((x, i) => `<button type="button" data-n="${i}" class="${i === n ? 'si' : ''}">${esPdf(x.tipo) ? 'PDF' : 'Hoja'} ${i + 1}</button>`).join('')}</div>` : ''}<div data-hoja></div>
      ${h.url ? `<p class="fuente">${esc(h.nombre)} · ${tamano(h.tam)} · <a href="${h.url}" target="_blank" rel="noopener">Abrir en otra pestaña ↗</a> </p><div class="botones"><a class="boton claro" href="${h.url}" download="${esc(h.nombre)}">Descargar este diagrama (PDF original)</a></div>` : ''}`;
    const c = cont.querySelector('[data-hoja]');
    if (!h.url) c.innerHTML = '<p class="aviso rojo">Falta este archivo en el equipo.</p>';
    else if (!esPdf(h.tipo)) crearHoja(c, h.url, `${d.titulo}, hoja ${n + 1}`);
    // Las páginas de `conexiones` son las del primer PDF del diagrama: solo ahí la hoja es interactiva.
    else { cerrarPdf(); crearVisorPdf(c, h.blob, `${d.titulo}`, n === 0 && d.id ? { diag: d, listo: completarDiagrama(d).catch(() => {}) } : {}).then(f => { cerrarPdf = f; }); }
  };
  cont.onclick = ev => { const b = ev.target.closest('[data-n]'); if (b) { n = +b.dataset.n; pintar(); } };
  pintar();
  return hojas;
}

// ---------- ficha de un diagrama ----------
// ctx: { slug, itemLevantado, circuitos, descargar }
export async function montarDiagrama(cont, d, ctx) {
  const auto = `${d.marca} ${d.modelo}`;
  cont.innerHTML = `
    ${ctx.cab}
    <p class="sub">${esc([d.anios, textoVersion(d), ORIGENES[d.origen]].filter(Boolean).join(' · '))}</p>
    <div id="archivos"><p class="cargando">Cargando…</p></div>
    <div data-conexiones></div>
    ${tarjetaColores(esc)}
    <div data-mediciones></div>
    ${d.notas ? `<div class="tarjeta">${esc(d.notas)}</div>` : ''}
    ${d.vin ? `<p class="fuente">VIN <span class="vin-txt">${esc(d.vin)}</span></p>` : ''}
    <h2>${ctx.circuitos.length > 1 ? `${ctx.circuitos.length} circuitos interactivos` : 'Circuito interactivo'}</h2>
    <p class="sub">${ctx.circuitos.length ? 'Abre uno y toca un cable para ver su recorrido.' : 'Dibuja el circuito con este diagrama a la vista. Después, al tocar un cable se ve su recorrido.'}</p>
    ${ctx.circuitos.length ? `<div class="lista">${ctx.circuitos.map(ctx.itemLevantado).join('')}</div>` : ''}
    <div class="botones"><a class="boton acento" href="#/mis/nuevo?diagrama=${esc(d.id)}">${ctx.circuitos.length ? 'Dibujar otro circuito' : 'Dibujar circuito'}</a></div>
    <h2>Opciones</h2>
    <div class="botones"><a class="boton claro" href="#/diag/${esc(d.id)}/editar">Editar datos o páginas</a>
      <button type="button" class="boton claro" data-exp>Exportar</button>
      <button type="button" class="boton claro" data-comp hidden>Compartir</button>
      <button type="button" class="boton mal" data-borrar>Borrar</button></div>
    <p class="fuente">Está solo en este equipo. "Exportar" crea un archivo con los datos y las páginas, para importarlo en otro equipo desde Guardados.</p>`;
  const raiz = cont.querySelector('#archivos');
  const comp = cont.querySelector('[data-comp]');
  activarColores(cont, esc);
  // De la carpeta del equipo, los cables vienen en el archivo del año: se leen al abrir.
  completarDiagrama(d).then(() => { const c = cont.querySelector('[data-conexiones]'); if (c) montarConexiones(c, d, { esc }); });
  montarMediciones(cont.querySelector('[data-mediciones]'), d, { esc, mismoAuto: x => ctx.slug(x) === ctx.slug(d) });
  cont.querySelector('[data-exp]').addEventListener('click', async ev => {
    const b = ev.currentTarget; b.disabled = true;
    try { ctx.descargar(`diagrama-${ctx.slug(d)}-${d.id}.json`, await exportarDiagramas([d.id])); } catch (e) { aviso('No se pudo crear el archivo: ' + e.message); }
    b.disabled = false;
  });
  cont.querySelector('[data-borrar]').addEventListener('click', async () => {
    if (!confirm(`¿Borrar "${d.titulo}" de ${auto} de este equipo? No se puede deshacer.`)) return;
    try { await borrarDiagrama(d.id); location.hash = '#/mis'; } catch (e) { aviso('No se pudo borrar: ' + e.message); }
  });
  const hojas = await montarArchivos(raiz, d);
  const files = hojas.filter(h => h.blob).map(h => new File([h.blob], h.nombre, { type: h.tipo }));
  if (comp.isConnected && files.length && navigator.canShare?.({ files })) {
    comp.hidden = false;
    comp.addEventListener('click', () => navigator.share({ files, title: `${auto}: ${d.titulo}` }).catch(() => {}));
  }
}
