// Componentes y cables de un diagrama, leídos automáticamente de su PDF
// (herramientas/conexiones_pdf.py → campo `conexiones` del diagrama). Sirve para buscar
// "dónde está tal componente" o "qué cable llega al pin 32" sin recorrer la hoja, y como
// base para levantar los circuitos propios del taller. Siempre se confirma en la hoja.
import { traducirColor, hexColor } from './colores.js';
import { traducir } from './ingles-taller.js';
import { revisarCable, idCable, marcaDe, nivel, esRotulo, textoRotulo, amperaje } from './revision-cables.js';

const norm = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const MAX = 120;

export function textoExtremo(e) {
  if (e.t === 'c' && esRotulo(e.n)) return [textoRotulo(e.n), e.i && 'pin ' + e.i].filter(Boolean).join(' · ');
  if (e.t === 'c') { const a = amperaje(e); return [e.n, e.x && 'conector ' + e.x, a ? `fusible ${a} A` : e.i && 'pin ' + e.i, e.f && `(${e.f})`].filter(Boolean).join(' · '); }
  if (e.t === 'e') return 'empalme ' + e.id;
  if (e.t === 'm') return 'masa ' + e.id;
  return 'sigue en ' + (e.a || 'otro sistema');
}
export function colorCable(c, esc) {
  const base = String(c || '').replace(/\s*\(OR .*\)$/, '').split(' / ')[0];
  const t = traducirColor(base);
  return t ? `<span class="muestra-cable" style="--c:${hexColor(t.base)};--f:${hexColor(t.lineas[0] || t.base)}"></span> <b>${esc(c)}</b> <span class="det">${esc(t.texto)}${/\(OR /.test(c) ? ' (o ' + esc((traducirColor(c.match(/\(OR (.*)\)/)[1]) || {}).texto || c.match(/\(OR (.*)\)/)[1]) + ')' : ''}</span>`
    : `<b>${esc(c || 'sin color en el dibujo')}</b>`;
}
export const buscableCable = c => norm([c.c, c.k, ...(c.e || []).map(textoExtremo), traducir((c.e || []).map(e => e.n || '').join(', ')), (traducirColor(String(c.c || '').split(' / ')[0]) || {}).texto].join(' '));

export function montarConexiones(cont, d, { esc }) {
  const cx = d.conexiones;
  if (!cx || !(cx.componentes?.length || cx.cables?.length)) { cont.innerHTML = ''; return; }
  const comps = cx.componentes.filter(c => !esRotulo(c.n)), cables = cx.cables.map((c, i) => ({ ...c, i })).filter(c => (c.e || []).some(e => e.t === 'c') || c.c);
  const idxComp = comps.map(c => norm([c.n, c.u, traducir(c.n), traducir(c.u)].join(' ')));
  const idxCab = cables.map(buscableCable);
  let elegidos = new Set();
  const nivelDe = c => nivel(revisarCable(c), marcaDe(idCable(d.id || '', c)));
  cont.innerHTML = `<details class="tarjeta conexiones"><summary>Componentes y cables de este diagrama · ${comps.length} componentes, ${cables.length} cables</summary>
    <p class="aviso">Leído automáticamente del dibujo. Úsalo para ubicarte y buscar rápido, pero confirma color, conector y pin en la hoja antes de medir o cortar. "Ver en la hoja" ilumina el cable en el PDF de arriba; ahí puedes marcarlo como confirmado o para corregir.</p>
    <input class="buscador" data-qcx type="search" placeholder="Buscar: módulo, pin 32, BRN/WHT, café, D401…" autocomplete="off" aria-label="Buscar componente o cable">
    <div class="segmentos" role="tablist"><a href="#" data-vcx="cables" class="si">Cables</a><a href="#" data-vcx="dudosos">Dudosos</a><a href="#" data-vcx="componentes">Componentes y ubicación</a></div>
    <div data-lcx></div></details>`;
  const lista = cont.querySelector('[data-lcx]'), q = cont.querySelector('[data-qcx]');
  let vista = 'cables';
  const pintar = () => {
    const t = norm(q.value).trim().split(/\s+/).filter(Boolean);
    const ok = s => t.every(x => s.includes(x));
    if (vista === 'componentes') {
      const xs = comps.filter((c, i) => ok(idxComp[i]));
      lista.innerHTML = !xs.length ? '<p class="sub">Nada con esas palabras.</p>' : `<div class="lista">${xs.slice(0, MAX).map(c => { const tn = traducir(c.n), tu = traducir(c.u);
        return `<div class="item cx-item"><div class="txt"><div class="tit">${esc(c.n)}</div>${tn ? `<div class="det">≈ ${esc(tn)}</div>` : ''}
        ${c.u ? `<div class="det"><b>Ubicación:</b> ${esc(c.u)}${tu ? ` · ≈ ${esc(tu)}` : ''}</div>` : ''}<div class="det">Página ${c.p}</div></div></div>`; }).join('')}</div>${xs.length > MAX ? `<p class="fuente">Se muestran ${MAX} de ${xs.length}: escribe algo para acotar.</p>` : ''}`;
    } else {
      const xs = cables.filter((c, i) => ok(idxCab[i]) && (vista !== 'dudosos' || ['duda', 'mal'].includes(nivelDe(c).clase)));
      lista.innerHTML = !xs.length ? `<p class="sub">${vista === 'dudosos' ? 'No hay cables dudosos con esas palabras.' : 'Ningún cable con esas palabras.'}</p>` : `<div class="lista">${xs.slice(0, MAX).map(c => { const nv = nivelDe(c); return `<div class="item cx-item${elegidos.has(c.i) ? ' elegido' : ''}" data-cxi="${c.i}"><div class="txt">
        <div class="tit">${colorCable(c.c, esc)}${c.k ? ` <span class="chip">${esc(c.k)}</span>` : ''}</div>
        ${(c.e || []).map(e => `<div class="det">${e.t === 'c' ? '◆' : e.t === 'm' ? '⏚' : e.t === 'e' ? '●' : '→'} ${esc(textoExtremo(e))}${e.t === 'c' && !esRotulo(e.n) && traducir(e.n) ? ` <span class="suave">≈ ${esc(traducir(e.n))}</span>` : ''}</div>`).join('')}
        ${vista === 'dudosos' ? revisarCable(c).motivos.filter(x => x.g === 2).map(x => `<div class="det suave">⚠ ${esc(x.t)}</div>`).join('') : ''}
        <div class="det"><span class="nivel ${nv.clase}">${esc(nv.texto)}</span> Página ${c.p} · <button type="button" class="enlace" data-cx-ver="${c.i}">Ver en la hoja</button></div></div></div>`; }).join('')}</div>${xs.length > MAX ? `<p class="fuente">Se muestran ${MAX} de ${xs.length}: escribe algo para acotar.</p>` : ''}`;
    }
  };
  let espera;
  q.addEventListener('input', () => { clearTimeout(espera); espera = setTimeout(pintar, 150); });
  cont.addEventListener('click', ev => {
    const v = ev.target.closest('[data-cx-ver]');
    if (v) { document.dispatchEvent(new CustomEvent('taller:ver-cable', { detail: { diag: d.id, idx: +v.dataset.cxVer } })); return; }
    const b = ev.target.closest('[data-vcx]'); if (!b) return; ev.preventDefault(); vista = b.dataset.vcx; cont.querySelectorAll('[data-vcx]').forEach(x => x.classList.toggle('si', x === b)); pintar();
  });
  // lo que se ilumina en la hoja se marca en la lista, y lo que se confirma cambia su nivel
  const alElegir = ev => { if (!cont.isConnected) return quitar(); if (ev.detail?.diag !== d.id) return; elegidos = new Set(ev.detail.idxs); if (cont.querySelector('details').open) pintar(); };
  const alRevisar = ev => { if (!cont.isConnected) return quitar(); if (ev.detail?.diag === d.id && cont.querySelector('details').open) pintar(); };
  const quitar = () => { document.removeEventListener('taller:cables-elegidos', alElegir); document.removeEventListener('taller:revision', alRevisar); };
  document.addEventListener('taller:cables-elegidos', alElegir);
  document.addEventListener('taller:revision', alRevisar);
  cont.querySelector('details').addEventListener('toggle', pintar, { once: true });
}
