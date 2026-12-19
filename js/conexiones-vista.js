// Componentes y cables de un diagrama, leídos automáticamente de su PDF
// (herramientas/conexiones_pdf.py → campo `conexiones` del diagrama). Sirve para buscar
// "dónde está tal componente" o "qué cable llega al pin 32" sin recorrer la hoja, y como
// base para levantar los circuitos propios del taller. Siempre se confirma en la hoja.
import { traducirColor, hexColor } from './colores.js';
import { traducir } from './ingles-taller.js';

const norm = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const MAX = 120;

export function textoExtremo(e) {
  if (e.t === 'c') return [e.n, e.x && 'conector ' + e.x, e.i && 'pin ' + e.i, e.f && `(${e.f})`].filter(Boolean).join(' · ');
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
  const comps = cx.componentes, cables = cx.cables.filter(c => (c.e || []).some(e => e.t === 'c') || c.c);
  const idxComp = comps.map(c => norm([c.n, c.u, traducir(c.n), traducir(c.u)].join(' ')));
  const idxCab = cables.map(buscableCable);
  cont.innerHTML = `<details class="tarjeta conexiones"><summary>Componentes y cables de este diagrama · ${comps.length} componentes, ${cables.length} cables</summary>
    <p class="aviso">Leído automáticamente del dibujo. Úsalo para ubicarte y buscar rápido, pero confirma color, conector y pin en la hoja antes de medir o cortar.</p>
    <input class="buscador" data-qcx type="search" placeholder="Buscar: módulo, pin 32, BRN/WHT, café, D401…" autocomplete="off" aria-label="Buscar componente o cable">
    <div class="segmentos" role="tablist"><a href="#" data-vcx="cables" class="si">Cables</a><a href="#" data-vcx="componentes">Componentes y ubicación</a></div>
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
      const xs = cables.filter((c, i) => ok(idxCab[i]));
      lista.innerHTML = !xs.length ? '<p class="sub">Ningún cable con esas palabras.</p>' : `<div class="lista">${xs.slice(0, MAX).map(c => `<div class="item cx-item"><div class="txt">
        <div class="tit">${colorCable(c.c, esc)}${c.k ? ` <span class="chip">${esc(c.k)}</span>` : ''}</div>
        ${(c.e || []).map(e => `<div class="det">${e.t === 'c' ? '◆' : e.t === 'm' ? '⏚' : e.t === 'e' ? '●' : '→'} ${esc(textoExtremo(e))}${e.t === 'c' && traducir(e.n) ? ` <span class="suave">≈ ${esc(traducir(e.n))}</span>` : ''}</div>`).join('')}
        <div class="det">Página ${c.p}</div></div></div>`).join('')}</div>${xs.length > MAX ? `<p class="fuente">Se muestran ${MAX} de ${xs.length}: escribe algo para acotar.</p>` : ''}`;
    }
  };
  let espera;
  q.addEventListener('input', () => { clearTimeout(espera); espera = setTimeout(pintar, 150); });
  cont.addEventListener('click', ev => { const b = ev.target.closest('[data-vcx]'); if (!b) return; ev.preventDefault(); vista = b.dataset.vcx; cont.querySelectorAll('[data-vcx]').forEach(x => x.classList.toggle('si', x === b)); pintar(); });
  cont.querySelector('details').addEventListener('toggle', pintar, { once: true });
}
