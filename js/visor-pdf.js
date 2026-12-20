// Visor de diagramas en PDF dentro de la app (también en el teléfono, donde el navegador
// manda el PDF a otra app y el mecánico pierde dónde estaba). Cada página se dibuja como
// imagen y se muestra con el mismo visor de las fotos (acercar con dos dedos, mover,
// girar). Arriba, un buscador en el texto del PDF: "FUSE 86", "IMPACT", "C2"… dice en
// qué página está y lleva a ella. pdf.js se carga recién al abrir el primer PDF.
// Con `opciones.diag` (un diagrama con `conexiones`), la hoja es interactiva: tocar un cable
// ilumina su circuito (js/pdf-interactivo.js). `opciones.listo`: promesa que resuelve cuando
// el diagrama ya tiene sus `conexiones` (en la carpeta del equipo se leen al abrir).
import { crearHoja } from './hoja.js';
import { crearInteractivo } from './pdf-interactivo.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let pdfjs = null;
async function cargarPdfjs() {
  if (!pdfjs) {
    pdfjs = await import('../vendor/pdfjs/pdf.min.mjs');
    pdfjs.GlobalWorkerOptions.workerSrc = new URL('../vendor/pdfjs/pdf.worker.min.mjs', import.meta.url).href;
  }
  return pdfjs;
}
const LADO_MAX = 3200; // px del lado mayor de cada página: se lee la letra chica al acercar

export async function crearVisorPdf(cont, blob, titulo, opciones = {}) {
  cont.innerHTML = '<p class="cargando">Abriendo el PDF…</p>';
  let doc;
  try {
    const lib = await cargarPdfjs();
    doc = await lib.getDocument({ data: new Uint8Array(await blob.arrayBuffer()), isEvalSupported: false }).promise;
  } catch (e) {
    cont.innerHTML = '<p class="aviso">No se pudo mostrar el PDF aquí. Usa "Abrir en otra pestaña".</p>';
    return () => {};
  }
  if (!cont.isConnected) { doc.destroy(); return () => {}; }
  const urls = [], textos = [];
  let pag = 1;
  cont.innerHTML = `<div class="visor-pdf">
    <div class="pdf-barra">${doc.numPages > 1 ? `<div class="pestanas" data-pags>${Array.from({ length: doc.numPages }, (_, i) => `<button type="button" data-p="${i + 1}">Página ${i + 1}</button>`).join('')}</div>` : ''}
      <input class="buscador" data-buscar type="search" placeholder="Buscar en el diagrama (en inglés): FUSE, RELAY, C2…" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Buscar texto en el diagrama"></div>
    <div class="pdf-res" data-res aria-live="polite"></div>
    <div class="pdf-inter" data-inter hidden></div>
    <div data-pagina><p class="cargando">Dibujando la página…</p></div>
    <div data-ficha-cable aria-live="polite"></div></div>`;
  const zona = cont.querySelector('[data-pagina]'), res = cont.querySelector('[data-res]'), q = cont.querySelector('[data-buscar]');
  const inter = opciones.diag ? crearInteractivo({ lib: pdfjs, doc, diag: opciones.diag, listo: opciones.listo || Promise.resolve(), barra: cont.querySelector('[data-inter]'), ficha: cont.querySelector('[data-ficha-cable]'), esc, irPagina: n => mostrar(n) }) : null;

  async function imagen(n) {
    if (urls[n]) return urls[n];
    const page = await doc.getPage(n), v1 = page.getViewport({ scale: 1 });
    const scale = Math.min(6, LADO_MAX / Math.max(v1.width, v1.height)), v = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(v.width); canvas.height = Math.round(v.height);
    const ctx = canvas.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport: v }).promise;
    const b = await new Promise(r => canvas.toBlob(r, 'image/png'));
    return (urls[n] = URL.createObjectURL(b));
  }
  async function mostrar(n) {
    pag = n;
    cont.querySelectorAll('[data-p]').forEach(b => b.classList.toggle('si', +b.dataset.p === n));
    zona.innerHTML = '<p class="cargando">Dibujando la página…</p>';
    try {
      const u = await imagen(n);
      if (pag === n && cont.isConnected) {
        const capa = inter ? document.createElementNS('http://www.w3.org/2000/svg', 'svg') : null;
        crearHoja(zona, u, `${titulo}, página ${n} de ${doc.numPages}`, capa);
        if (inter) inter.pagina(n, capa, zona.querySelector('.hoja-foto'));
      }
    } catch { zona.innerHTML = '<p class="aviso">No se pudo dibujar esta página.</p>'; }
  }
  async function texto(n) {
    if (textos[n] == null) {
      const t = await (await doc.getPage(n)).getTextContent();
      textos[n] = t.items.map(i => i.str).join(' ').replace(/\s+/g, ' ');
    }
    return textos[n];
  }
  let turno = 0;
  async function buscar() {
    const mio = ++turno, termino = q.value.trim();
    if (termino.length < 2) { res.innerHTML = ''; return; }
    const re = new RegExp(termino.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+'), 'gi');
    const hallados = [];
    for (let n = 1; n <= doc.numPages; n++) {
      const t = await texto(n); if (mio !== turno) return;
      for (const m of t.matchAll(re)) {
        hallados.push({ n, antes: t.slice(Math.max(0, m.index - 40), m.index), hit: m[0], despues: t.slice(m.index + m[0].length, m.index + m[0].length + 40) });
        if (hallados.length >= 40) break;
      }
    }
    if (mio !== turno) return;
    res.innerHTML = !hallados.length ? '<p class="sub">No aparece en el texto de este PDF. Algunos rótulos son dibujo y no texto: búscalo mirando la hoja.</p>'
      : `<p class="fuente">${hallados.length >= 40 ? 'Más de 40' : hallados.length} ${hallados.length === 1 ? 'vez' : 'veces'}${doc.numPages > 1 ? '. Toca uno para ir a su página' : ''}.</p>
        <div class="lista">${hallados.map(h => `<button type="button" class="item" data-ir="${h.n}"><div class="txt">${doc.numPages > 1 ? `<div class="det">Página ${h.n}</div>` : ''}<div>…${esc(h.antes)}<mark>${esc(h.hit)}</mark>${esc(h.despues)}…</div></div></button>`).join('')}</div>`;
  }
  let espera;
  q.addEventListener('input', () => { clearTimeout(espera); espera = setTimeout(buscar, 250); });
  cont.addEventListener('click', ev => {
    const p = ev.target.closest('[data-p]'); if (p) return mostrar(+p.dataset.p);
    const ir = ev.target.closest('[data-ir]'); if (ir) { mostrar(+ir.dataset.ir); zona.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
  });
  await mostrar(1);
  return () => { inter?.cerrar(); urls.forEach(u => u && URL.revokeObjectURL(u)); doc.destroy(); };
}
