// Diagrama interactivo sobre la hoja PDF real: el mecánico toca un cable (o un componente)
// y se ilumina su circuito en la misma hoja, con su color real, y abajo aparece la ficha:
// color, código de circuito, a qué componente, conector y pin llega cada punta, y qué tan
// confiable es lo leído (js/revision-cables.js), con botones para confirmarlo o marcarlo para
// corregir. La geometría se lee en el navegador desde el mismo PDF (js/pdf-geometria.js) y
// se cruza con lo que leyó herramientas/conexiones_pdf.py (campo `conexiones`).
import { geometria, emparejar } from './pdf-geometria.js';
import { traducirColor, hexColor } from './colores.js';
import { textoExtremo, colorCable } from './conexiones-vista.js';
import { revisarCable, resumenHoja, idCable, marcaDe, marcar, quitarMarca, nivel } from './revision-cables.js';
import { traducir } from './ingles-taller.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const NS = 'http://www.w3.org/2000/svg';
const colorDe = (c, red) => {
  const t = traducirColor(String(c?.c || '').replace(/\s*\(OR .*\)$/, '').split(' / ')[0]);
  return t ? { base: hexColor(t.base), linea: t.lineas[0] ? hexColor(t.lineas[0]) : null } : { base: red?.trazo || '#e53935', linea: null };
};
const caminoDe = segs => segs.map(s => `M${s[0].toFixed(1)} ${s[1].toFixed(1)}L${s[2].toFixed(1)} ${s[3].toFixed(1)}`).join('');

export function crearInteractivo({ lib, doc, diag, listo, barra, ficha, esc, irPagina }) {
  const paginas = new Map(); // n → promesa de { geo, emp, cx }
  let actual = null;          // { n, svg, caja, datos }
  let sel = null;             // { tipo: 'red'|'caja'|'cable', id, n }
  let verTodos = false;

  const preparar = n => {
    if (!paginas.has(n)) paginas.set(n, (async () => {
      await listo;
      const cx = diag?.conexiones?.cables ? diag.conexiones : { cables: [], componentes: [] };
      const geo = await geometria(lib, await doc.getPage(n));
      return { geo, emp: emparejar(geo, cx.cables, n), cx };
    })());
    return paginas.get(n);
  };

  // Circuito completo: la red tocada + las de la misma hoja unidas por empalme o con el mismo código de circuito.
  function grupo(datos, red0) {
    const { cx, emp, geo } = datos, ids = new Set([red0]), cola = [red0];
    const llave = i => { const c = cx.cables[i]; return c ? [...(c.e || []).filter(e => e.t === 'e').map(e => 'e:' + e.id), ...String(c.k || '').split(', ').filter(Boolean).map(k => 'k:' + k)] : []; };
    while (cola.length && ids.size < 40) {
      const r = cola.shift(), i = emp.porRed.get(r); if (i == null) continue;
      const ll = new Set(llave(i)); if (!ll.size) continue;
      for (const red of geo.redes) {
        const j = emp.porRed.get(red.id);
        if (!ids.has(red.id) && j != null && llave(j).some(x => ll.has(x))) { ids.add(red.id); cola.push(red.id); }
      }
    }
    return [...ids];
  }
  const redesDeCaja = (geo, r) => geo.redes.filter(red => red.extremos.some(([x, y]) => Math.max(r[0] - x, 0, x - r[2]) < 12 * geo.k && Math.max(r[1] - y, 0, y - r[3]) < 12 * geo.k)).map(red => red.id);

  function dibujar() {
    if (!actual?.datos) return;
    const { svg, datos: { geo, emp, cx } } = actual, k = geo.k;
    svg.replaceChildren();
    const add = (tag, at) => { const el = document.createElementNS(NS, tag); for (const [a, v] of Object.entries(at)) el.setAttribute(a, v); svg.append(el); return el; };
    if (verTodos && !sel) for (const red of geo.redes) add('path', { d: caminoDe(red.segs), stroke: emp.porRed.has(red.id) ? '#1e88e5' : '#fb8c00', 'stroke-width': 4 * k, 'stroke-opacity': 0.35, fill: 'none', 'stroke-linecap': 'round' });
    // Lo que el taller ya revisó en el auto real queda a la vista: verde = confirmado, morado = corregido.
    if (!sel) for (const [rid, ci] of emp.porRed) {
      const c = cx.cables[ci], mk = c && marcaDe(idCable(diag?.id || '', c)); if (!mk) continue;
      add('path', { d: caminoDe(geo.redes[rid].segs), stroke: mk.estado === 'confirmado' ? '#2e7d32' : '#7b1fa2', 'stroke-width': 5 * k, 'stroke-opacity': 0.55, fill: 'none', 'stroke-linecap': 'round' });
    }
    if (!sel || sel.n !== actual.n) return;
    const ids = sel.tipo === 'caja' ? redesDeCaja(geo, geo.cajas[sel.id]) : grupo(actual.datos, sel.id);
    add('rect', { x: 0, y: 0, width: geo.ancho, height: geo.alto, fill: '#fff', 'fill-opacity': 0.55 });
    if (sel.tipo === 'caja') { const r = geo.cajas[sel.id]; add('rect', { x: r[0] - 2 * k, y: r[1] - 2 * k, width: r[2] - r[0] + 4 * k, height: r[3] - r[1] + 4 * k, fill: 'none', stroke: '#9f0102', 'stroke-width': 2.5 * k, rx: 2 * k }); }
    for (const id of ids) {
      const red = geo.redes[id], c = cx.cables[emp.porRed.get(id)], col = colorDe(c, red), d = caminoDe(red.segs), principal = sel.tipo !== 'caja' && id === sel.id;
      add('path', { d, stroke: principal ? '#ffd600' : '#ffe082', 'stroke-width': (principal ? 9 : 7) * k, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      add('path', { d, stroke: '#111', 'stroke-width': 4.2 * k, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      add('path', { d, stroke: col.base, 'stroke-width': 3 * k, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      if (col.linea) add('path', { d, stroke: col.linea, 'stroke-width': 1.3 * k, fill: 'none', 'stroke-dasharray': `${4 * k} ${4 * k}` });
      for (const [x, y] of red.extremos) add('circle', { cx: x, cy: y, r: 2.6 * k, fill: '#9f0102', stroke: '#fff', 'stroke-width': 0.8 * k });
      // dónde se leyó: los rótulos de color, circuito y pin que se usaron
      for (const r of red.rotulos || []) add('rect', { x: r[0] - k, y: r[1] - k, width: r[2] - r[0] + 2 * k, height: r[3] - r[1] + 2 * k, fill: 'none', stroke: '#1565c0', 'stroke-width': 1.1 * k, rx: k });
    }
  }

  function tarjetaCable(i, red, datos) {
    const { cx } = datos, c = cx.cables[i];
    if (!c) {
      const col = red.colores.join(' / ');
      return `<div class="item cx-item cx-ficha"><div class="txt"><div class="tit">${colorCable(col, esc)}${red.circuitos.length ? ` <span class="chip">${esc(red.circuitos.join(', '))}</span>` : ''}</div>
        <div class="det"><span class="nivel duda">Sin datos leídos</span> Este trazo no está en la lista leída del PDF: síguelo en la hoja.</div></div></div>`;
    }
    const rev = revisarCable(c, red != null), id = idCable(diag?.id || '', c), m = marcaDe(id), nv = nivel(rev, m);
    return `<div class="item cx-item cx-ficha" data-cable="${i}"><div class="txt">
      <div class="tit">${colorCable(c.c, esc)}${c.k ? ` <span class="chip">${esc(c.k)}</span>` : ''}</div>
      ${(c.e || []).map(e => `<div class="det">${e.t === 'c' ? '◆' : e.t === 'm' ? '⏚' : e.t === 'e' ? '●' : '→'} ${esc(textoExtremo(e))}${e.t === 'c' && traducir(e.n) ? ` <span class="suave">≈ ${esc(traducir(e.n))}</span>` : ''}</div>`).join('')}
      <div class="det"><span class="nivel ${nv.clase}">${esc(nv.texto)}</span>${m?.nota ? ` Nota: ${esc(m.nota)}` : ''}</div>
      ${rev.motivos.length && m?.estado !== 'confirmado' ? `<ul class="motivos">${rev.motivos.map(x => `<li>${esc(x.t)}</li>`).join('')}</ul>` : ''}
      <div class="botones chicos">
        <button type="button" class="boton claro" data-marcar="confirmado" data-id="${id}" data-i="${i}">Confirmado en la hoja</button>
        <button type="button" class="boton claro" data-corregir="${id}" data-i="${i}">Corregir</button>
        ${m ? `<button type="button" class="enlace" data-quitar="${id}">Quitar marca</button>` : ''}</div>
      <div data-form="${id}" hidden><textarea rows="2" maxlength="300" placeholder="Qué está mal: color, pin, a dónde llega…" aria-label="Qué hay que corregir"></textarea>
        <div class="botones chicos"><button type="button" class="boton acento" data-marcar="corregir" data-id="${id}" data-i="${i}">Guardar</button></div></div>
      </div></div>`;
  }

  function pintarFicha() {
    if (!actual?.datos || !sel || sel.n !== actual.n) { ficha.innerHTML = ''; return; }
    const datos = actual.datos, { geo, emp } = datos;
    let ids, titulo;
    if (sel.tipo === 'caja') {
      ids = redesDeCaja(geo, geo.cajas[sel.id]);
      const nombres = ids.flatMap(r => (datos.cx.cables[emp.porRed.get(r)]?.e || []).filter(e => e.t === 'c').map(e => e.n));
      const cuenta = nombres.reduce((m, n) => m.set(n, (m.get(n) || 0) + 1), new Map());
      const nombre = [...cuenta].sort((a, b) => b[1] - a[1])[0]?.[0];
      const comp = datos.cx.componentes.find(c => c.n === nombre && c.p === actual.n);
      titulo = `<h3>${esc(nombre || 'Componente')}</h3>${nombre && traducir(nombre) ? `<p class="det">≈ ${esc(traducir(nombre))}</p>` : ''}${comp?.u ? `<p class="det"><b>Ubicación:</b> ${esc(comp.u)}${traducir(comp.u) ? ` · ≈ ${esc(traducir(comp.u))}` : ''}</p>` : ''}<p class="sub">${ids.length} ${ids.length === 1 ? 'cable llega' : 'cables llegan'} a este componente en esta hoja.</p>`;
    } else {
      ids = grupo(datos, sel.id);
      titulo = `<h3>Circuito iluminado</h3><p class="sub">${ids.length === 1 ? 'Un cable' : `${ids.length} cables unidos por empalme o por el mismo código de circuito`}.</p><details class="como"><summary>¿Cómo se leyó?</summary><p class="fuente">Los recuadros azules en la hoja son los rótulos (color, circuito y pin) de donde la app leyó este cable. Confírmalo con el PDF antes de medir.</p></details>`;
    }
    const orden = sel.tipo === 'caja' ? ids : [sel.id, ...ids.filter(x => x !== sel.id)];
    ficha.innerHTML = `<div class="tarjeta ficha-cable">${titulo}<div class="lista">${orden.map(r => tarjetaCable(emp.porRed.get(r), geo.redes[r], datos)).join('')}</div>
      <div class="botones chicos"><button type="button" class="enlace" data-limpiar>Quitar iluminado</button></div></div>`;
    document.dispatchEvent(new CustomEvent('taller:cables-elegidos', { detail: { diag: diag?.id, idxs: orden.map(r => emp.porRed.get(r)).filter(x => x != null) } }));
  }

  function pintarBarra() {
    if (!actual?.datos) return;
    const { cx, emp, geo } = actual.datos, n = actual.n;
    const r = resumenHoja(cx, n, new Set(emp.porCable.keys()));
    barra.hidden = !r.cables && !geo.redes.length; // hoja sin cables de color (foto, portada…): nada que tocar
    if (barra.hidden) return;
    barra.innerHTML = `<p class="sub">Toca un cable o una pieza para iluminar su circuito.</p>
      <label class="check"><input type="checkbox" data-todos ${verTodos ? 'checked' : ''}> Marcar los cables que se pueden tocar</label>
      ${(() => { let v = 0, c = 0; for (const ci of emp.porRed.values()) { const k = cx.cables[ci], mk = k && marcaDe(idCable(diag?.id || '', k)); if (mk) mk.estado === 'confirmado' ? v++ : c++; } return v || c ? `<p class="fuente"><span style="color:#2e7d32">■</span> ${v} confirmados por el taller · <span style="color:#7b1fa2">■</span> ${c} corregidos</p>` : ''; })()}
      ${r.cables ? `<p class="fuente"><span class="sem ${r.puntaje >= 85 ? 'sem-verde' : r.puntaje >= 70 ? 'sem-ambar' : 'sem-rojo'}">Lectura ${r.puntaje}/100</span> ${r.cables} cables, ${emp.porCable.size} calzan${r.dudosos ? ` · <b>${r.dudosos} dudosos</b>` : ''}</p><details class="como"><summary>¿Qué significa?</summary><p class="fuente">Lectura de esta hoja: la app leyó ${r.cables} cables del PDF y ${emp.porCable.size} calzan al releer el dibujo. Los dudosos conviene confirmarlos con el PDF${r.sinCables.length ? `; ${r.sinCables.length} componente${r.sinCables.length > 1 ? 's' : ''} quedaron sin cables leídos` : ''}. El PDF original siempre manda.</p></details>`
        : `<p class="fuente">${geo.redes.length ? 'Esta hoja no tiene cables leídos: se puede iluminar el trazo, pero sin datos.' : 'No se encontraron cables de color en esta hoja.'}</p>`}`;
  }

  function tocar(ev) {
    if (!actual?.datos) return;
    const { svg, datos: { geo } } = actual, m = svg.getScreenCTM(); if (!m) return;
    const pt = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse()), k = geo.k;
    const escala = Math.hypot(m.a, m.b) || 1, tol = Math.max(5 * k, 14 / escala);
    let mejor = null, dm = Infinity;
    for (const red of geo.redes) {
      if (pt.x < red.caja[0] - tol || pt.x > red.caja[2] + tol || pt.y < red.caja[1] - tol || pt.y > red.caja[3] + tol) continue;
      for (const s of red.segs) {
        const dx = s[2] - s[0], dy = s[3] - s[1], l2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((pt.x - s[0]) * dx + (pt.y - s[1]) * dy) / l2));
        const d = Math.hypot(pt.x - s[0] - t * dx, pt.y - s[1] - t * dy); if (d < dm) { dm = d; mejor = red.id; }
      }
    }
    if (mejor != null && dm <= tol) sel = { tipo: 'red', id: mejor, n: actual.n };
    else {
      const i = geo.cajas.findIndex(r => pt.x >= r[0] && pt.x <= r[2] && pt.y >= r[1] && pt.y <= r[3]);
      sel = i >= 0 ? { tipo: 'caja', id: i, n: actual.n } : null;
    }
    dibujar(); pintarFicha();
  }

  // eventos de la ficha y la barra
  ficha.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    if ('limpiar' in b.dataset) { sel = null; dibujar(); pintarFicha(); return; }
    const c = actual?.datos?.cx.cables[+b.dataset.i];
    if (b.dataset.corregir) { const f = ficha.querySelector(`[data-form="${b.dataset.corregir}"]`); f.hidden = !f.hidden; if (!f.hidden) f.querySelector('textarea').focus(); return; }
    if (b.dataset.quitar) { quitarMarca(b.dataset.quitar); pintarFicha(); return; }
    if (b.dataset.marcar && c) {
      const nota = b.dataset.marcar === 'corregir' ? ficha.querySelector(`[data-form="${b.dataset.id}"] textarea`)?.value || '' : '';
      marcar(b.dataset.id, { diag: diag?.id, estado: b.dataset.marcar, nota, resumen: [c.c, c.k, ...(c.e || []).map(textoExtremo)].filter(Boolean).join(' · ') });
      pintarFicha(); pintarBarra();
      document.dispatchEvent(new CustomEvent('taller:revision', { detail: { diag: diag?.id } }));
    }
  });
  barra.addEventListener('change', ev => { if (ev.target.matches('[data-todos]')) { verTodos = ev.target.checked; dibujar(); } });
  // desde la lista de cables: "Ver en la hoja"
  const verCable = async ev => {
    if (ev.detail?.diag !== diag?.id) return;
    const i = ev.detail.idx, c = diag.conexiones?.cables?.[i]; if (!c) return;
    if (!actual || actual.n !== c.p) await irPagina(c.p);
    const datos = await preparar(c.p), r = datos.emp.porCable.get(i);
    if (r == null) {
      const sigue = (c.e || []).find(e => e.t && !['c', 'e', 'm'].includes(e.t));
      const motivo = sigue ? `Este cable sigue en <b>${esc(sigue.a || 'otro sistema')}</b>: en la hoja ${c.p} solo aparece un tramo. Búscalo por su color y el pin indicado, o abre ese sistema.`
        : `No se encontró el trazo de este cable al releer la hoja ${c.p}: búscalo a mano por su color y los pines indicados.`;
      ficha.innerHTML = `<div class="tarjeta ficha-cable"><p class="aviso">${motivo}</p><div class="lista">${tarjetaCable(i, null, datos)}</div></div>`; return; }
    sel = { tipo: 'red', id: r, n: c.p }; dibujar(); pintarFicha();
    barra.closest('.visor-pdf')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };
  document.addEventListener('taller:ver-cable', verCable);

  return {
    // Se llama cada vez que el visor muestra una página.
    async pagina(n, svg, caja) {
      actual = { n, svg, caja, datos: null };
      let abajo = null;
      caja.addEventListener('pointerdown', e => { abajo = e.target.closest('button') ? null : [e.clientX, e.clientY, e.pointerId]; });
      caja.addEventListener('pointerup', e => { if (abajo && abajo[2] === e.pointerId && Math.hypot(e.clientX - abajo[0], e.clientY - abajo[1]) < 8) tocar(e); abajo = null; });
      try {
        const datos = await preparar(n);
        if (actual?.n !== n || actual.svg !== svg) return;
        actual.datos = datos;
        svg.setAttribute('viewBox', `0 0 ${datos.geo.ancho} ${datos.geo.alto}`);
        pintarBarra(); dibujar(); pintarFicha();
      } catch { barra.hidden = true; }
    },
    cerrar() { document.removeEventListener('taller:ver-cable', verCable); },
  };
}
