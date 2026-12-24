// Diagrama de distribución de una caja de fusibles, armado con la tabla del
// manual del propietario: de la alimentación de la caja sale cada fusible
// (posición y amperaje) hacia los circuitos que protege, y abajo los relés.
// El manual no dice si cada fusible recibe B+ directo, contacto o un relé, así
// que la barra se rotula como "alimentación de la caja", sin inventar ese dato.
const NS = 'http://www.w3.org/2000/svg';
const W = 420;          // ancho de la hoja (unidades del dibujo)
const XB = 30;          // barra de alimentación
const XT = 128;         // inicio del texto de cada fila
const LIN = 12;         // alto de una línea de texto
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const numCL = n => String(n).replace('.', ',');

function el(n, attrs = {}, padre) {
  const e = document.createElementNS(NS, n);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (padre) padre.append(e);
  return e;
}
function texto(padre, s, x, y, cls) { const t = el('text', { x, y, class: cls }, padre); t.textContent = s; return t; }
function lineas(s, max) {
  const out = []; let ln = '';
  for (const p of String(s).split(/\s+/)) { if ((ln + ' ' + p).trim().length > max && ln) { out.push(ln); ln = p; } else ln = (ln + ' ' + p).trim(); }
  if (ln) out.push(ln);
  return out.length ? out : [''];
}

function hoja(caja, n, total, titulo, fuente) {
  const filas = [
    ...caja.fusibles.map((f, i) => ({ k: 'f' + i, f, cab: lineas([f.pos, f.rotulo].filter(Boolean).join(' · '), 44), txt: lineas(f.facil || f.circ || 'Sin uso o sin descripción en el manual', 50) })),
    ...(caja.reles || []).map((r, i) => ({ k: 'r' + i, r, cab: lineas(r.pos, 44), txt: lineas(r.circ || 'Sin descripción en el manual', 50) })),
  ];
  const tit = lineas(caja.nombre, 46);
  const dy = (tit.length - 1) * 17; // títulos largos ocupan más líneas
  let y = 84 + dy;
  const nFus = caja.fusibles.length;
  filas.forEach((x, i) => {
    if (i === nFus && x.r) y += 30; // título de relés
    x.y = y; x.h = Math.max(34, 12 + (x.cab.length + x.txt.length) * LIN);
    y += x.h;
  });
  const alto = y + 92;
  const svg = el('svg', { viewBox: `0 0 ${W} ${alto}`, class: 'dist-svg', role: 'img', 'aria-label': 'Distribución de ' + caja.nombre });
  el('rect', { x: 6, y: 6, width: W - 12, height: alto - 12, class: 'marco-ext' }, svg);
  tit.forEach((l, j) => texto(svg, l, 16, 28 + j * 17, 'd-tit'));
  texto(svg, `${nFus} fusibles${caja.reles?.length ? ' · ' + caja.reles.length + ' relés' : ''}`, 16, 43 + dy, 'd-sub');

  // alimentación de la caja
  const yFinBarra = nFus ? filas[nFus - 1].y + 17 : 70 + dy;
  el('line', { x1: XB, y1: 58 + dy, x2: XB, y2: yFinBarra, class: 'd-barra' }, svg);
  el('circle', { cx: XB, cy: 58 + dy, r: 4, class: 'd-union' }, svg);
  texto(svg, 'Alimentación de la caja', XB + 9, 62 + dy, 'd-barra-txt');
  texto(svg, '(B+, contacto o relé: el manual no lo detalla)', XB + 9, 73 + dy, 'd-nota');

  const nodos = [];
  filas.forEach(x => {
    const g = el('g', { class: 'd-fila', 'data-k': x.k, tabindex: 0 }, svg);
    el('rect', { x: 10, y: x.y - 2, width: W - 20, height: x.h, class: 'd-hit' }, g);
    const yc = x.y + 15;
    if (x.f) {
      const f = x.f;
      el('line', { x1: XB, y1: yc, x2: 48, y2: yc, class: 'd-cable' }, g);
      el('circle', { cx: XB, cy: yc, r: 2.6, class: 'd-union' }, g);
      el('rect', { x: 48, y: yc - 6, width: 26, height: 12, rx: 2, class: 'd-fus' }, g);
      el('line', { x1: 48, y1: yc, x2: 74, y2: yc, class: 'd-fus-c' }, g);
      el('line', { x1: 74, y1: yc, x2: XT - 10, y2: yc, class: 'd-cable' }, g);
      el('path', { d: `M${XT - 10},${yc - 4} L${XT - 4},${yc} L${XT - 10},${yc + 4} Z`, class: 'd-flecha' }, g);
      texto(g, f.amp !== undefined ? numCL(f.amp) + ' A' : (f.ampTxt || '? A'), 61, yc + 18, 'd-amp');
    } else {
      el('rect', { x: 44, y: yc - 9, width: 34, height: 18, rx: 2, class: 'd-rele' }, g);
      texto(g, 'K', 61, yc + 4, 'd-amp');
      el('line', { x1: 78, y1: yc, x2: XT - 10, y2: yc, class: 'd-cable fino' }, g);
    }
    x.cab.forEach((l, j) => texto(g, l, XT, x.y + 11 + j * LIN, 'd-pos'));
    x.txt.forEach((l, j) => texto(g, l, XT, x.y + 11 + (x.cab.length + j) * LIN, x.f?.circ || x.r?.circ ? 'd-circ' : 'd-circ vacio'));
    nodos.push({ g, x });
  });
  if (caja.reles?.length) texto(svg, 'Relés', 16, (filas[nFus]?.y || 84 + dy) - 12, 'd-sec');

  // cajetín
  const cy0 = alto - 70;
  el('rect', { x: 16, y: cy0, width: W - 32, height: 54, class: 'cajetin' }, svg);
  el('line', { x1: 16, y1: cy0 + 22, x2: W - 16, y2: cy0 + 22 }, svg).setAttribute('class', 'd-cajetin-linea');
  texto(svg, titulo.slice(0, 60), 24, cy0 + 16, 'd-caj-tit');
  texto(svg, `Distribución de fusibles · Hoja ${n} de ${total}`, 24, cy0 + 35, 'd-caj-txt');
  texto(svg, ('Fuente: ' + fuente).slice(0, 72), 24, cy0 + 48, 'd-caj-txt');
  return { svg, nodos };
}

// tabla: {id, marca, modelo, etiqueta, fuente, cajas:[{nombre, fusibles:[{pos, amp, ampTxt, circ, rotulo, variante, nota, tipo}], reles}]}
export function crearDistribucion(cont, tabla, { terminos } = {}) {
  const titulo = `${tabla.marca} ${tabla.modelo} · ${tabla.etiqueta.split(' · ')[0]}`;
  const fuente = (tabla.fuente?.tercero ? tabla.fuente.tercero : 'manual del propietario') + (tabla.fuente?.edicion ? ', ' + tabla.fuente.edicion : '');
  cont.innerHTML = `<input class="buscador" type="search" placeholder="Buscar: radio, freno, F12, 15A…" aria-label="Buscar en el diagrama" autocomplete="off">
    <div class="dist-hojas"></div>`;
  const cajaHojas = cont.querySelector('.dist-hojas');
  const todos = [];
  tabla.cajas.forEach((caja, i) => {
    const { svg, nodos } = hoja(caja, i + 1, tabla.cajas.length, titulo, fuente);
    const fig = document.createElement('figure'); fig.className = 'dist-hoja';
    fig.append(svg);
    const info = document.createElement('div'); info.className = 'dist-info'; info.hidden = true;
    fig.append(info);
    cajaHojas.append(fig);
    nodos.forEach(n => todos.push({ ...n, info, caja }));
  });

  const mostrar = (n) => {
    const { info } = n, f = n.x.f, r = n.x.r;
    todos.forEach(m => m.g.classList.toggle('elegido', m === n));
    info.hidden = false;
    info.innerHTML = f ? `<b>${esc(f.pos)}</b>${f.rotulo ? ` <span class="fuente">${esc(f.rotulo)}</span>` : ''} · <b>${f.amp !== undefined ? numCL(f.amp) + ' A' : esc(f.ampTxt || 'amperaje en la tapa')}</b>${f.ampAlt !== undefined ? ' o ' + numCL(f.ampAlt) + ' A' : ''}
      <div>${esc(f.facil || f.circ || 'Sin uso o sin descripción en el manual')}</div>
      ${f.variante ? `<div class="fuente">${esc(f.variante)}</div>` : ''}${f.nota ? `<div class="fuente">${esc(f.nota)}</div>` : ''}${f.tipo ? `<div class="fuente">${esc(f.tipo)}</div>` : ''}`
      : `<b>Relé ${esc(r.pos)}</b><div>${esc(r.circ || 'Sin descripción en el manual')}</div>`;
  };
  cajaHojas.addEventListener('click', ev => {
    const g = ev.target.closest('.d-fila'); if (!g) return;
    const n = todos.find(m => m.g === g); if (n) mostrar(n);
  });
  cajaHojas.addEventListener('keydown', ev => {
    const g = ev.target.closest?.('.d-fila');
    if (g && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); const n = todos.find(m => m.g === g); if (n) mostrar(n); }
  });

  const buscador = cont.querySelector('.buscador');
  buscador.addEventListener('input', () => {
    const q = norm(buscador.value.trim());
    const qAmp = q.match(/^(\d+(?:[.,]\d+)?)\s*a$/);
    const ts = q ? (terminos ? terminos(q) : [q]) : [];
    let primero = null, hay = 0;
    for (const n of todos) {
      const f = n.x.f, r = n.x.r;
      const ok = !q ? false : qAmp ? (f && f.amp === Number(qAmp[1].replace(',', '.')))
        : ts.some(t => norm([f?.pos, f?.rotulo, f?.facil, f?.circ, f?.variante, f?.nota, r?.pos, r?.circ].join(' ')).includes(t));
      n.g.classList.toggle('activo', ok);
      if (ok) { hay++; primero = primero || n; }
    }
    cajaHojas.classList.toggle('con-busqueda', !!q);
    cont.querySelector('.dist-cuenta')?.remove();
    if (q) buscador.insertAdjacentHTML('afterend', `<p class="dist-cuenta fuente">${hay ? hay + (hay === 1 ? ' coincidencia' : ' coincidencias') : 'Nada coincide'}</p>`);
    if (primero) { primero.g.scrollIntoView({ block: 'center', behavior: 'smooth' }); mostrar(primero); }
  });
}
