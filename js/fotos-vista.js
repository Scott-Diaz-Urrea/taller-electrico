// Pantalla "Fotos del auto": el mecánico sube fotos y la app saca de ellas la forma y los colores de cada enchufe, y el lugar de las piezas.
// Todo se calcula en el teléfono. Nada se da por bueno hasta que la persona lo mira y lo guarda.
import * as L from './ver-enchufe.js';
import { fotoEnchufe, fotoZona, guardarFoto, borrarFoto, idEnchufe, idZona, fotosDe, urlFoto, exportarFotos, importarFotos } from './fotos-auto.js';
import { ZONAS, calce, MARGEN, pinEnFoto } from './foto-lugar.js';
import { usos, muestra, nombreColor } from './conector.js';
import { cargando, aviso } from './avisos.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CODIGO = /^[A-Z]\d{2,3}[A-Z]?(-[A-Z0-9]{1,3})?$/, pausa = () => new Promise(r => setTimeout(r, 20)), plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;

// Enchufes del auto con cables conocidos: qué falta de cada uno y en cuántos sistemas está.
export function enchufesDe(a) {
  const u = usos(a), r = Object.entries(u).filter(([k]) => CODIGO.test(k) && k !== 'E100-K').map(([cod, pines]) => {
    const base = cod.replace(/-[A-D]$/, ''), en = a.circuitos.map(c => ({ c, k: c.componentes.find(k => k.conector && k.conector.split(/ y |, /).some(x => x === cod || x === base)) })).filter(x => x.k), dudas = new Set(a.circuitos.flatMap(c => c.conexiones.flatMap(x => x.resp === 'no' ? (x.dudas || []).filter(([p]) => p.startsWith(cod + ':')).map(([p]) => p) : [])));
    const veces = {}; en.forEach(x => { veces[x.k.nombre] = (veces[x.k.nombre] || 0) + 1; }); const nombres = Object.keys(veces).sort((x, y) => veces[y] - veces[x]); return { cod, pines, nombre: nombres[0] || cod, nombres, circuitos: en.map(x => x.c), forma: !!a.enchufes[cod], foto: fotoEnchufe(a, cod), dudas: dudas.size, peso: dudas.size * 3 + (a.enchufes[cod] ? 0 : 4) + en.length };
  });
  return r.sort((x, y) => y.peso - x.peso);
}
const entrada = (dato, txt, cl = '', mas = '') => `<label class="boton ${cl}">${txt}<input type="file" accept="image/*" ${dato} ${mas}></label>`;

// ---- imágenes ----
async function abrirFoto(archivo, lado = 1600) {
  let im; try { im = await createImageBitmap(archivo, { imageOrientation: 'from-image' }); } catch { throw new Error('No se pudo abrir esa imagen. Prueba con una foto JPG o PNG.'); }
  if (Math.min(im.width, im.height) < 120) throw new Error('La foto es muy chica. Toma una más cerca.');
  const k = Math.min(1, lado / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height); im.close?.(); return c;
}
const puntos = c => c.getContext('2d').getImageData(0, 0, c.width, c.height);
const chica = (c, ancho) => { const k = Math.min(1, ancho / Math.max(c.width, c.height)), d = document.createElement('canvas'); d.width = Math.round(c.width * k); d.height = Math.round(c.height * k); const g = d.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, d.width, d.height); return d; };
const jpeg = c => new Promise((ok, mal) => c.toBlob(b => b ? ok(b) : mal(new Error('No se pudo guardar la foto.')), 'image/jpeg', .86));
const largo = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const medida = esq => [(largo(esq[0], esq[1]) + largo(esq[3], esq[2])) / 2, (largo(esq[0], esq[3]) + largo(esq[1], esq[2])) / 2];

// arrastrar puntos sobre la foto. alMover(i, [x, y] de 0 a 1), alSoltar()
function arrastrar(caja, alMover, alSoltar) {
  let i = null; const donde = ev => { const r = caja.getBoundingClientRect(); return [Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (ev.clientY - r.top) / r.height))]; };
  caja.addEventListener('pointerdown', ev => { const b = ev.target.closest('[data-esq]'); if (!b) return; ev.preventDefault(); i = +b.dataset.esq; b.setPointerCapture?.(ev.pointerId); });
  caja.addEventListener('pointermove', ev => { if (i !== null) alMover(i, donde(ev)); }); const fin = () => { if (i !== null) { i = null; alSoltar(); } }; caja.addEventListener('pointerup', fin); caja.addEventListener('pointercancel', fin);
  caja.addEventListener('keydown', ev => { const b = ev.target.closest('[data-esq]'), d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key]; if (!b || !d) return; ev.preventDefault(); const r = caja.getBoundingClientRect(), q = b.getBoundingClientRect(); alMover(+b.dataset.esq, [Math.max(0, Math.min(1, (q.left + q.width / 2 - r.left + d[0] * 4) / r.width)), Math.max(0, Math.min(1, (q.top + q.height / 2 - r.top + d[1] * 4) / r.height))]); clearTimeout(b._t); b._t = setTimeout(alSoltar, 500); });
}

let tanda = null; // fotos ya miradas que faltan por guardar
let llevada = null; // foto ya elegida que pasa de una pantalla a otra
export function vistaFotos(partes, { app, a, m, cabeza, modelo, noEncontrado, descargar, volver }) {
  const [, , , que, cual] = partes, raiz = `#/fotos/${a.slug}`;
  if (que === 'e') { const e = enchufesDe(a).find(x => x.cod === cual); return e ? pantallaEnchufe(e) : noEncontrado(); }
  if (que === 'z') return ZONAS[cual] ? pantallaZona(cual) : noEncontrado();
  if (que) return noEncontrado();
  lista();

  // ---------- lista ----------
  function lista() {
    const E = enchufesDe(a), faltan = E.filter(e => !e.foto && (!e.forma || e.dudas)), con = E.filter(e => e.foto), formas = E.filter(e => e.forma).length, cx = a.circuitos.flatMap(c => c.conexiones).filter(x => x.resp), bien = cx.filter(x => x.resp !== 'no').length, pc = (x, t) => Math.floor(x / (t || 1) * 100);
    const fila = e => `<a class="item" href="${raiz}/e/${esc(e.cod)}"><div class="txt"><div class="tit">${esc(e.nombre)}</div><div class="det">${esc(e.cod)} · ${plural(Object.keys(e.pines).length, 'cable', 'cables')}${e.dudas ? ` · ${plural(e.dudas, 'por confirmar', 'por confirmar')}` : ''}${e.forma ? '' : ' · falta su forma'}${e.foto ? ' · con foto' : ''}</div></div></a>`;
    app.innerHTML = `${cabeza('Fotos del auto')}
      <p>Toma las fotos y la app hace el resto: reconoce el enchufe por sus colores, dibuja su forma, ubica cada pin y confirma los cables. Todo se hace en este equipo: las fotos no se envían.</p>
      <dl class="ft-av"><div><dt>Enchufes con su forma</dt><dd>${pc(formas, E.length)} %</dd><meter min="0" max="${E.length}" value="${formas}">${formas} de ${E.length}</meter></div>${cx.length ? `<div><dt>Cables confirmados</dt><dd>${pc(bien, cx.length)} %</dd><meter min="0" max="${cx.length}" value="${bien}">${bien} de ${cx.length}</meter></div>` : ''}</dl>
      <section class="tarjeta"><h2 class="sin-margen">Fotos de enchufes</h2><p>Desenchúfalo y tómala por <b>el lado de los cables</b>, de frente, con el seguro arriba y buena luz. Aparta los cables para que se vea el color de cada uno.</p><p class="sub">Los enchufes amarillos son del airbag: no los toques.</p>
        <div class="botones">${entrada('data-varias', 'Subir fotos de enchufes', 'acento', 'multiple')}</div><p class="fuente">Puedes subir varias a la vez. La app propone de qué enchufe es cada una.</p><div id="ft-varias" aria-live="polite"></div></section>
      <h2>Fotos del auto</h2><div class="lista">${Object.entries(ZONAS).map(([z, Z]) => { const r = fotoZona(a, z); return `<a class="item" href="${raiz}/z/${z}"><div class="txt"><div class="tit">${esc(Z.nombre)}</div><div class="det">${r?.foto ? `Lista, con ${plural(Object.keys(r.refs).length, 'marca', 'marcas')}` : r?.pintura ? 'Con el color del auto' : 'Falta'}</div></div></a>`; }).join('')}</div>
      <h2>Enchufes que faltan</h2>${faltan.length ? `<p class="sub">Primero los que más ayudan.</p><div class="lista dos">${faltan.slice(0, 12).map(fila).join('')}</div>${faltan.length > 12 ? `<details class="tarjeta"><summary>Ver los otros ${faltan.length - 12}</summary><div class="lista dos">${faltan.slice(12).map(fila).join('')}</div></details>` : ''}` : '<p>No falta ninguno.</p>'}
      ${con.length ? `<h2>Enchufes con foto</h2><div class="lista dos">${con.map(fila).join('')}</div>` : ''}
      <section class="tarjeta"><h2 class="sin-margen">Pasar a otro equipo</h2><p>Descarga un archivo con las fotos y lo aprendido, y ábrelo aquí mismo en el otro equipo. La foto del frente no va incluida.</p><div class="botones"><button type="button" class="boton claro" data-baja ${fotosDe(a).length ? '' : 'disabled'}>Descargar archivo</button><label class="boton claro">Abrir archivo<input type="file" accept=".json,application/json" data-sube></label></div></section>`;
    app.querySelector('[data-baja]').onclick = async () => descargar(`fotos-${a.slug}-${a.anio?.id || ''}.json`, await exportarFotos(a));
    app.querySelector('[data-sube]').onchange = async ev => { const f = ev.target.files[0]; ev.target.value = ''; if (!f) return; try { let d; try { d = JSON.parse(await f.text()); } catch { throw new Error('No es un archivo de fotos de esta app.'); } const r = await importarFotos(d); if (!r.n) throw new Error(r.malas ? 'No se pudo leer ninguna foto de ese archivo.' : 'Este equipo ya tiene esas fotos.'); aviso(`Listo: ${plural(r.n, 'foto agregada', 'fotos agregadas')}${r.malas ? `, ${r.malas} no se pudieron leer` : ''}.`); lista(); } catch (e) { aviso(e.message, 'mal'); } };
    app.querySelector('[data-varias]').onchange = ev => { const fs = [...ev.target.files]; ev.target.value = ''; if (fs.length) varias(fs, E); };
    if (tanda?.a === a && tanda.R.length) pintaTanda(E);
  }
  // reconoce de qué enchufe es cada foto
  async function varias(fs, E) {
    const caja = app.querySelector('#ft-varias'), espera = cargando('Mirando las fotos', 'Buscando los colores…'), R = [], cand = E.filter(e => Object.keys(e.pines).length > 1);
    try { for (const [i, f] of fs.entries()) {
      espera.texto('Mirando las fotos', `Foto ${i + 1} de ${fs.length}`); await pausa(); let c; try { c = await abrirFoto(f); } catch (e) { R.push({ f, error: e.message }); continue; }
      const p = L.preparar(puntos(chica(c, 170))), hay = L.presentes(p), l = [];
      for (const e of cand) { const cs = Object.values(e.pines).map(x => x[0]), ve = cs.filter(x => hay.has(x)).length / cs.length; if (ve < .6) continue; const r = L.leerEnchufe(p, e.pines, { rapido: true }); l.push({ e, v: L.explica(p, r, e.pines) }); await pausa(); if (!caja.isConnected) return; }
      R.push({ f, l: l.sort((x, y) => y.v - x.v).slice(0, 3) });
    } } finally { espera.fin(); }
    if (!caja.isConnected) return; tanda = { a, R }; pintaTanda(E);
  }
  function pintaTanda(E) {
    const caja = app.querySelector('#ft-varias'), { R } = tanda, todos = [...E].sort((x, y) => x.cod.localeCompare(y.cod, 'es', { numeric: true }));
    caja.innerHTML = R.map((r, i) => { const u = r.u ||= URL.createObjectURL(r.f), g = r.l?.[0], dudoso = g && r.l[1] && g.v - r.l[1].v < 1.2; return `<article class="ft-una"><img src="${u}" alt="Foto ${i + 1}">${r.error ? `<p class="aviso rojo">${esc(r.error)}</p>` : `<div><p><b>${g ? (dudoso ? `Puede ser ${esc(g.e.cod)}, ${esc(g.e.nombre)}` : `Parece ${esc(g.e.cod)}, ${esc(g.e.nombre)}`) : 'No la reconozco. Elige cuál es'}</b></p>${dudoso ? `<p class="sub">También se parece a ${r.l.slice(1).map(x => `${esc(x.e.cod)} (${esc(x.e.nombre)})`).join(' y ')}.</p>` : ''}<label class="campo">Enchufe<select data-sel="${i}">${g ? '' : '<option value="">Elige uno</option>'}${todos.map(e => `<option value="${esc(e.cod)}" ${g?.e.cod === e.cod ? 'selected' : ''}>${esc(e.cod)}: ${esc(e.nombre)}</option>`).join('')}</select></label><button type="button" class="boton" data-abre="${i}">Revisar y guardar</button></div>`}</article>`; }).join('');
    caja.onclick = ev => { const b = ev.target.closest('[data-abre]'); if (!b) return; const s = caja.querySelector(`[data-sel="${b.dataset.abre}"]`); if (!s.value) { s.focus(); return aviso('Falta elegir el enchufe.'); } llevada = R[b.dataset.abre]; location.hash = `${raiz}/e/${s.value}`; };
    caja.querySelector('.ft-una')?.scrollIntoView({ block: 'nearest' });
  }

  // ---------- un enchufe ----------
  function pantallaEnchufe(e) {
    const st = { c: null, esq: null, filas: null, giro: 0, vista: 'cables', pines: [], seguro: 0, fija: false, giroFijo: false };
    const guardada = e.foto; app.innerHTML = `${cabeza(`${esc(e.nombre)}`, raiz)}<p class="sub">Enchufe ${esc(e.cod)}${e.nombres.length > 1 ? `. Lo usan también: ${e.nombres.slice(1, 5).map(esc).join(', ')}` : ''}</p><div id="ft-cuerpo"></div>`; const cuerpo = app.querySelector('#ft-cuerpo');
    const pedir = () => { cuerpo.innerHTML = `${guardada ? `${pinEnFoto(a, e.cod)}<table class="tabla"><tr><th>Pin</th><th>Lámina</th><th>En tu foto</th></tr>${Object.entries(e.pines).map(([n, [c, g]]) => { const v = guardada.pines[n]; return `<tr><td><b>${n}</b></td><td>${muestra(c, g)}${esc(nombreColor(c, g))}</td><td>${!v ? 'Sin revisar' : v.calza === 'si' ? 'Calza' : v.calza === 'no' ? `<b class="ft-mal">Se ve ${esc(v.visto)}</b>` : 'No se distingue'}</td></tr>`; }).join('')}</table>` : `<div class="tarjeta"><h2 class="sin-margen">Cómo tomarla</h2><ol class="ft-pasos"><li>Corta el contacto y desenchúfalo.</li><li>Mira el lado por donde entran los cables, con el seguro hacia arriba.</li><li>Aparta los cables, acércate y que el enchufe llene la foto.</li></ol><p>Colores que la app va a buscar: ${Object.entries(e.pines).slice(0, 14).map(([n, [c, g]]) => `<span class="chip">${n} ${muestra(c, g)}${esc(nombreColor(c, g))}</span>`).join(' ')}</p></div>`}
      <div class="botones">${entrada('data-foto', guardada ? 'Tomar otra foto' : 'Tomar o elegir la foto', guardada ? 'claro' : 'acento')}${guardada ? '<button type="button" class="boton claro" data-quita>Quitar esta foto</button>' : ''}</div>`;
      cuerpo.querySelector('[data-foto]').onchange = ev => { const f = ev.target.files[0]; if (f) abre(f); }; const q = cuerpo.querySelector('[data-quita]'); if (q) q.onclick = () => aviso('¿Quitar la foto y lo que se aprendió de ella?', '', ['Quitar', async () => { await borrarFoto(e.foto.id); volver(raiz); }]); };
    // busca el enchufe en toda la foto; con las filas ya confirmadas acierta mucho más
    function busca() { const [W, H] = st.tam, r = L.leerEnchufe(st.p, e.pines, { filas: st.fija ? st.filas : undefined, giro: st.giroFijo ? st.giro : undefined }), [x, y, w, h] = r.caja, lim = v => Math.max(0, Math.min(1, v)); toma(r); st.esq = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(([a, b]) => [lim(a / W), lim(b / H)]); }
    async function abre(f) {
      const espera = cargando('Leyendo el enchufe', 'Buscando los colores de cada cable…'); try { st.c = await abrirFoto(f); st.todo = null; await pausa(); const d = chica(st.c, 300); st.p = L.preparar(puntos(d)); st.tam = [d.width, d.height]; st.fija = st.giroFijo = st.movido = false; st.vista = 'cables'; busca(); }
      catch (er) { aviso(er.message, 'mal'); return; } finally { espera.fin(); } if (cuerpo.isConnected) editor();
    }
    const toma = r => { st.filas = r.filas; st.giro = r.giro; st.pines = r.pines; st.seguro = r.seguro; };
    const enPuntos = () => st.esq.map(([x, y]) => [x * st.c.width, y * st.c.height]);
    function relee() { if (!st.movido && st.vista === 'cables') return busca(); // con el marco puesto por la persona, y las filas o la numeración si ya las fijó
      const q = enPuntos(), [w, h] = medida(q), W = 280, H = Math.max(24, Math.min(400, Math.round(W * h / Math.max(1, w)))), im = L.enderezar(st.todo ||= puntos(st.c), q, W, H); if (!im) return aviso('Falta separar las cuatro esquinas del marco.');
      if (st.vista === 'frente') { st.pines = []; st.seguro = 0; st.filas ||= L.formas(maximo())[0]; return; }
      toma(L.leerEnchufe(L.preparar(im), e.pines, { caja: [0, 0, W, H], filas: st.fija ? st.filas : undefined, giro: st.giroFijo ? st.giro : undefined }));
    }
    const maximo = () => Math.max(1, ...Object.keys(e.pines).map(Number)), total = () => st.filas.reduce((x, y) => x + y, 0);
    function marco() {
      const g = L.homografia([[0, 0], [1, 0], [1, 1], [0, 1]], st.esq), W = 1000, H = Math.round(1000 * st.c.height / st.c.width), P = p => p.map((v, i) => (v * (i ? H : W)).toFixed(1)).join(','), N = L.numerar(st.filas, st.giro), act = Object.fromEntries(st.pines.map(q => [q.n, q.calza])); if (!g) return '';
      const [an, al] = medida(st.esq.map(([x, y]) => [x * W, y * H])), letra = Math.max(15, Math.min(64, .42 * Math.min(an / Math.max(...st.filas), al / st.filas.length)));
      return `<polygon class="ft-m" points="${st.esq.map(P).join(' ')}"/>${L.casillas(st.filas).map((l, i) => l.map(([x, y, w, h], j) => { const n = N[i][j], [cx, cy] = g([x + w / 2, y + h / 2]); return `<polygon class="ft-c ${e.pines[n] ? act[n] || 'duda' : ''}" points="${[[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(z => P(g(z))).join(' ')}"/><text x="${(cx * W).toFixed(1)}" y="${(cy * H + letra * .36).toFixed(1)}" style="font-size:${letra.toFixed(1)}px">${n}</text>`; }).join('')).join('')}`;
    }
    function editor() {
      const H = Math.round(1000 * st.c.height / st.c.width);
      cuerpo.innerHTML = `<div class="ft-foto"><canvas></canvas><svg viewBox="0 0 1000 ${H}" aria-hidden="true"></svg>${st.esq.map((_, i) => `<button type="button" data-esq="${i}" aria-label="Esquina ${['de arriba a la izquierda', 'de arriba a la derecha', 'de abajo a la derecha', 'de abajo a la izquierda'][i]} del marco. Muévela con las flechas"></button>`).join('')}</div><div id="ft-panel"></div>`;
      const cv = cuerpo.querySelector('canvas'); cv.width = st.c.width; cv.height = st.c.height; cv.getContext('2d').drawImage(st.c, 0, 0);
      const caja = cuerpo.querySelector('.ft-foto'), dibuja = () => { caja.querySelector('svg').innerHTML = marco(); caja.querySelectorAll('[data-esq]').forEach((b, i) => { b.style.left = st.esq[i][0] * 100 + '%'; b.style.top = st.esq[i][1] * 100 + '%'; }); };
      const todo = () => { dibuja(); panel(); }; arrastrar(caja, (i, p) => { st.esq[i] = p; dibuja(); }, () => { st.movido = true; relee(); todo(); });
      function panel() {
        const f = st.filas, ok = st.pines.filter(q => q.calza === 'si').length, con = st.pines.length, mal = st.pines.filter(q => q.calza === 'no').length, pan = cuerpo.querySelector('#ft-panel');
        pan.innerHTML = `<div class="${st.vista === 'frente' || st.seguro > .55 ? 'vj-ok' : 'aviso'}">${st.vista === 'frente' ? '<b>Visto de frente</b>De frente no se ven los colores: solo se guarda la forma. Compara los números con los grabados.' : `<b>Calzan ${ok} de ${con} colores</b>${st.seguro > .55 ? ' La numeración coincide con los colores de la lámina.' : ' No alcanza para estar seguro. Ajusta el marco al borde de las cavidades y compara los números con los grabados en el enchufe.'}${st.pines.some(q => q.calza === 'duda') ? ' Un cable del mismo color que la carcasa no se distingue: confírmalo tú abajo.' : ''}`}</div>
          <h2>¿Tiene estas cavidades?</h2><p class="sub">Cuenta también las que no llevan cable.</p><div class="ft-filas">${f.map((n, i) => `<div><span>${f.length === 1 ? 'Cavidades' : `Fila ${i + 1}`}</span><button type="button" data-menos="${i}" aria-label="Una menos en la fila ${i + 1}">−</button><b>${n}</b><button type="button" data-mas="${i}" aria-label="Una más en la fila ${i + 1}">+</button></div>`).join('')}</div>
          <div class="botones"><button type="button" class="boton claro" data-otra>${f.length > 1 ? 'Usar una fila' : 'Usar dos filas'}</button>${f.length > 1 && f.length < 6 ? '<button type="button" class="boton claro" data-suma>Otra fila más</button>' : ''}<button type="button" class="boton claro" data-giro>Cambiar dónde parte el 1</button></div>
          <label class="ft-op"><input type="checkbox" data-frente ${st.vista === 'frente' ? 'checked' : ''}> La foto es del frente del enchufe, no del lado de los cables</label>
          ${con ? `<h2>Colores</h2><table class="tabla ft-t"><tr><th>Pin</th><th>Lámina</th><th>En la foto</th></tr>${st.pines.map(q => `<tr><td><b>${q.n}</b></td><td>${muestra(...q.esperado)}${esc(nombreColor(...q.esperado))}</td><td><select data-pin="${q.n}" aria-label="Pin ${q.n} en la foto">${[['si', 'Calza'], ['no', q.visto === q.esperado[0] ? 'Es otro color' : `Se ve ${q.visto}`], ['duda', 'No se ve']].map(([v, t]) => `<option value="${v}" ${q.calza === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></td></tr>`).join('')}</table>${mal ? '<p class="aviso">Si un color no calza, mira el cable en el auto. Se guarda como aviso en el circuito y no cambia la lámina.</p>' : ''}` : ''}
          <p>Antes de guardar, busca el <b>1</b> grabado en el enchufe y comprueba que esté donde lo muestra la foto.</p>${total() < maximo() ? `<p class="aviso">Este enchufe usa el pin ${maximo()}: faltan cavidades.</p>` : ''}
          <div class="vj-resp"><button type="button" class="boton" data-repite>Otra foto</button><button type="button" class="boton acento" data-guarda ${total() < maximo() ? 'disabled' : ''}>Está bien, guardar</button></div>`;
        const cambia = fs => { st.filas = fs; st.fija = true; relee(); todo(); };
        pan.onclick = async ev => { const b = ev.target.closest('button'); if (!b) return; const d = b.dataset, i = +(d.mas ?? d.menos);
          if ('mas' in d) { if (f[i] < 40) cambia(f.map((n, j) => j === i ? n + 1 : n)); } else if ('menos' in d) { if (f[i] > 1) cambia(f.map((n, j) => j === i ? n - 1 : n)); } else if ('otra' in d) { const t = Math.max(maximo(), total()); cambia(f.length > 1 ? [t] : [Math.ceil(t / 2), Math.max(1, Math.floor(t / 2))]); } else if ('suma' in d) cambia([...f, f[f.length - 1]]);
          else if ('giro' in d) { st.giro = (st.giro + 1) % 4; st.giroFijo = true; relee(); todo(); } else if ('repite' in d) pedir(); else if ('guarda' in d) { b.disabled = true; try { await guarda(); } catch (er) { b.disabled = false; aviso('No se pudo guardar: ' + er.message, 'mal'); } } else return;
          const sel = Object.entries(d).map(([k, v]) => `[data-${k}${v ? `="${v}"` : ''}]`)[0]; pan.querySelector(sel)?.focus({ preventScroll: true }); };
        pan.onchange = ev => { const t = ev.target; if ('frente' in t.dataset) { st.vista = t.checked ? 'frente' : 'cables'; if (t.checked) { st.giro = 1; st.giroFijo = true; } else st.giroFijo = false; relee(); todo(); } else if (t.dataset.pin) { st.pines.find(q => q.n === +t.dataset.pin).calza = t.value; dibuja(); } };
      }
      todo(); cuerpo.scrollIntoView({ block: 'start' });
    }
    async function guarda() {
      const g = L.homografia([[0, 0], [1, 0], [1, 1], [0, 1]], enPuntos()), k = MARGEN, q = [[-k, -k], [1 + k, -k], [1 + k, 1 + k], [-k, 1 + k]].map(g), [w, h] = medida(q), W = Math.round(Math.min(900, Math.max(240, w))), H = Math.round(Math.min(900, Math.max(80, W * h / w))), im = L.enderezar(st.todo ||= puntos(st.c), q, W, H), c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').putImageData(new ImageData(im.data, W, H), 0, 0);
      await guardarFoto({ id: idEnchufe(a, e.cod), tipo: 'enchufe', cod: e.cod, filas: L.numerar(st.filas, st.giro), vista: st.vista, pines: Object.fromEntries(st.pines.map(p => [p.n, { visto: p.visto, calza: p.calza }])), foto: await jpeg(c) });
      if (st.de && tanda) URL.revokeObjectURL(st.de.u); if (st.de && tanda) tanda.R = tanda.R.filter(r => r !== st.de);
      aviso(`Listo: ${e.cod} guardado.`, 'bien', [e.circuitos[0] ? 'Verlo en 3D' : 'Cerrar', () => { if (e.circuitos[0]) { const c = e.circuitos[0], r = c.conexiones.flatMap(x => [x.desde, x.hasta]).find(r => c.componentes.find(z => z.id === r.slice(0, r.indexOf('.')))?.conector?.includes(e.cod.replace(/-[A-D]$/, ''))); location.hash = `#/viaje/${c.id}${r ? '?ver=' + encodeURIComponent(r) : ''}`; } }]); volver(raiz);
    }
    pedir(); if (llevada) { st.de = llevada; llevada = null; abre(st.de.f); }
  }

  // ---------- una foto del auto ----------
  function pantallaZona(z) {
    const Z = ZONAS[z], rec = structuredClone(fotoZona(a, z) || { id: idZona(a, z), tipo: 'zona', zona: z, refs: {}, fijos: {} }), refs = (modelo.refs?.[z] || Z.refs).filter(([k]) => modelo.SITIO.has(k)); let pide = null, busca = '', noVe = new Set(), mal = false;
    // piezas de los circuitos que caen en esta foto: enchufe -> nombre
    const piezas = new Map(); for (const c of a.circuitos) for (const k of c.componentes) { const s = modelo.sitioDe(c, k); if (s.exacto && Z.cubre(s) && !/^(fusible|rele)$/.test(k.tipo)) piezas.set(s.cod, { s, nombre: k.nombre }); }
    app.innerHTML = `${cabeza(esc(Z.nombre), raiz)}<div id="ft-cuerpo"></div>`; const cuerpo = app.querySelector('#ft-cuerpo');
    const siguiente = () => refs.find(([k]) => !rec.refs[k] && !noVe.has(k))?.[0] || null, guarda = async () => { try { await guardarFoto(rec); } catch (e) { aviso('No se pudo guardar: ' + e.message, 'mal'); } };
    async function abre(f) { const espera = cargando('Abriendo la foto'); try { const c = await abrirFoto(f); rec.foto = await jpeg(c); rec.ancho = c.width; rec.alto = c.height; rec.refs = {}; rec.fijos = {}; noVe = new Set(); busca = ''; pide = siguiente(); await guarda(); } catch (e) { aviso(e.message, 'mal'); return; } finally { espera.fin(); } if (cuerpo.isConnected) pinta(); }
    // el color del auto sale del capó, entre los dos faros
    async function color() { const g = calce(modelo, z, rec); if (z !== 'frente' || !g || rec.pintura) return; try { const im = await createImageBitmap(rec.foto), c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); const l = []; for (const u of [-.34, -.2, .2, .34]) for (const y of [.80, .84]) { const [px, py] = g.ubica({ p: [1.6, y, u] }); if (px > .02 && px < .98 && py > .02 && py < .98) { const d = x.getImageData(px * c.width - 4, py * c.height - 4, 8, 8).data; for (let i = 0; i < d.length; i += 4) l.push([d[i], d[i + 1], d[i + 2]]); } } if (l.length < 64) return; rec.pintura = '#' + [0, 1, 2].map(i => l.map(p => p[i]).sort((p, q) => p - q)[l.length * .55 | 0].toString(16).padStart(2, '0')).join(''); await guarda(); } catch { /* sin color: se puede elegir a mano */ } }
    function pinta() {
      if (!rec.foto) { cuerpo.innerHTML = `<div class="tarjeta"><h2 class="sin-margen">Cómo tomarla</h2><p>${esc(Z.como)}</p><p>Después marcas ${Z.min === 5 ? 'cinco' : 'cuatro'} o más piezas que reconozcas y la app ubica las demás.</p></div><div class="botones">${entrada('data-foto', 'Tomar o elegir la foto', 'acento')}</div>`; cuerpo.querySelector('[data-foto]').onchange = ev => ev.target.files[0] && abre(ev.target.files[0]); return; }
      const n = Object.keys(rec.refs).length, g = n >= Z.min ? calce(modelo, z, rec) : null, l = busca && piezas.get(busca), nom = Object.fromEntries(refs); mal = !!g && g.error > .05 && n > Z.min;
      const lp = l && (rec.fijos[busca] || rec.refs[busca] || g?.ubica(l.s)), dentro = lp && lp.every(v => v > 0 && v < 1), pt = (p, cl, t) => `<i class="${cl}" style="left:${p[0] * 100}%;top:${p[1] * 100}%">${t ? `<span>${esc(t)}</span>` : ''}</i>`;
      const otras = g ? [...piezas].filter(([k]) => k !== busca && !rec.refs[k]).map(([k, q]) => rec.fijos[k] || g.ubica(q.s)).filter(p => p.every(v => v > 0 && v < 1)) : [];
      cuerpo.innerHTML = `<p class="ft-pide" role="status">${pide ? `Toca en la foto: <b>${esc(piezas.get(pide)?.nombre && !nom[pide] ? piezas.get(pide).nombre : nom[pide])}</b>` : n < Z.min ? `Faltan marcas: se necesitan al menos ${Z.min === 5 ? 'cinco' : 'cuatro'}.` : mal ? `Una marca no calza: revisa <b>${esc(nom[g.peor] || g.peor)}</b>.` : 'Lista. Elige una pieza para ver dónde está.'}</p>
        <div class="ft-foto ${pide ? 'apunta' : ''}"><img src="${urlFoto(rec)}" alt="${esc(Z.nombre)}">${otras.map(p => pt(p, 'pto')).join('')}${Object.entries(rec.refs).filter(([k]) => k !== busca).map(([k, p]) => pt(p, 'ref' + (k === g?.peor && mal ? ' mal' : ''), nom[k]?.split(',')[0])).join('')}${dentro ? pt(lp, 'aqui', l.nombre) : ''}</div>
        ${pide ? `<div class="botones"><button type="button" class="boton claro" data-nove>${nom[pide] ? 'No se ve' : 'Cancelar'}</button></div>` : ''}
        ${g ? `<label class="campo">Buscar una pieza en la foto<select data-busca><option value="">Elige una</option>${[...piezas].sort((x, y) => x[1].nombre.localeCompare(y[1].nombre, 'es')).map(([k, q]) => `<option value="${esc(k)}" ${k === busca ? 'selected' : ''}>${esc(q.nombre)}, ${esc(k)}</option>`).join('')}</select></label>${l && !dentro ? '<p class="aviso">Esa pieza queda fuera de esta foto.</p>' : ''}${l && !pide ? `<div class="botones"><button type="button" class="boton claro" data-fija>${rec.fijos[busca] ? 'Marcarla de nuevo' : 'No está ahí: la marco yo'}</button></div>` : ''}<p class="fuente">El lugar se calcula con tus marcas y es aproximado. Cada pieza que corriges mejora las demás.</p>` : ''}
        ${z === 'frente' && (rec.pintura || g) ? `<label class="campo ft-color">Color del auto en 3D<input type="color" data-color value="${rec.pintura || '#c9ced3'}"></label>` : ''}
        <details class="tarjeta"><summary>Marcas puestas: ${n}</summary><div class="lista">${refs.map(([k, t]) => `<button type="button" class="item" data-ref="${k}"><div class="txt"><div class="tit">${esc(t)}</div><div class="det">${rec.refs[k] ? 'Marcada. Toca para cambiarla' : 'Toca para marcarla'}</div></div></button>`).join('')}</div></details>
        <div class="botones">${entrada('data-foto', 'Cambiar la foto', 'claro')}<button type="button" class="boton claro" data-quita>Quitar esta foto</button><a class="boton acento" href="${raiz}">Terminar</a></div>`;
      const foto = cuerpo.querySelector('.ft-foto'); cuerpo.querySelector('[data-foto]').onchange = ev => ev.target.files[0] && abre(ev.target.files[0]);
      foto.onclick = async ev => { if (!pide) return; const r = foto.getBoundingClientRect(), p = [(ev.clientX - r.left) / r.width, (ev.clientY - r.top) / r.height]; if (nom[pide]) { rec.refs[pide] = p; noVe.delete(pide); } else rec.fijos[pide] = p; const eraRef = !!nom[pide]; pide = eraRef ? siguiente() : null; await guarda(); await color(); const y = scrollY; pinta(); scrollTo(0, y); };
      cuerpo.onclick = ev => { const b = ev.target.closest('button'); if (!b) return; const d = b.dataset, y = scrollY; if ('nove' in d) { if (nom[pide]) { noVe.add(pide); pide = siguiente(); } else pide = null; } else if ('fija' in d) pide = busca; else if (d.ref) { pide = d.ref; } else if ('quita' in d) return aviso('¿Quitar esta foto y sus marcas?', '', ['Quitar', async () => { await borrarFoto(rec.id); volver(raiz); }]); else return; pinta(); if (d.ref || 'fija' in d) cuerpo.scrollIntoView({ block: 'start' }); else scrollTo(0, y); };
      cuerpo.onchange = async ev => { const t = ev.target; if ('busca' in t.dataset) { busca = t.value; const y = scrollY; pinta(); scrollTo(0, y); cuerpo.querySelector('[data-busca]')?.focus({ preventScroll: true }); } else if ('color' in t.dataset) { rec.pintura = t.value; await guarda(); } };
    }
    if (rec.foto && Object.keys(rec.refs).length < Z.min) pide = siguiente(); pinta();
  }
}
