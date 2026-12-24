// Conectores de un auto con pines conocidos: la cara del enchufe del computador y la lista de pines de cada pieza.
import { COLORES_CABLE } from '../conocimiento/normas.js';
import { autoDeCircuito, colorDe } from '../conocimiento/autos.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const HEX = Object.fromEntries(COLORES_CABLE.map(c => [c.id, c.hex]));
export const nombreColor = (color, franja) => color ? color + (franja ? ' con línea ' + ({ negro: 'negra', blanco: 'blanca', rojo: 'roja', amarillo: 'amarilla', naranjo: 'naranja', rosado: 'rosada' }[franja] || franja) : '') : '';
export const muestra = (color, franja) => `<i class="cable-m" style="--c:${HEX[color] || '#999'};--f:${HEX[franja] || HEX[color] || '#999'}" aria-hidden="true"></i>`;
export const cable = cod => { const [c, f] = colorDe(cod); return `${muestra(c, f)}${esc(nombreColor(c, f))}`; };

// Orden del conector E100-K visto en el esquema: cuatro filas de 22 y un bloque de seis pines gruesos.
const FILAS = [[94, 73], [72, 51], [50, 29], [28, 7]], GRUESOS = [[6, 5], [4, 3], [2, 1]];
export function caraConector(auto, activos = []) {
  const act = new Set(activos.map(String)), casilla = (n, x, y, w, h) => {
    const p = auto.pines[n], [c, f] = p ? colorDe(p[0]) : [];
    return `<g class="cn-p${p ? c ? '' : ' liso' : ' vacio'}${act.has(String(n)) ? ' si' : ''}" ${p ? `data-pin="${n}" role="button" tabindex="0" aria-label="Pin ${n}: ${esc(p[1])}"` : ''}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" ${c ? `style="fill:${HEX[c]}"` : ''}/>${f ? `<rect class="fr" x="${x + 2}" y="${y + h - 7}" width="${w - 4}" height="5" style="fill:${HEX[f]}"/>` : ''}<text x="${x + w / 2}" y="${y + h / 2 + (f ? 1 : 4)}" ${c ? `style="fill:${claro(HEX[c]) ? '#161614' : '#fff'}"` : ''}>${n}</text></g>`;
  };
  const cs = FILAS.map(([a], r) => Array.from({ length: 22 }, (_, i) => casilla(a - i, 12 + i * 30, 12 + r * 40, 27, 36)).join('')).join('') + GRUESOS.map((l, r) => l.map((n, i) => casilla(n, 686 + i * 42, 12 + r * 53.300, 38, 48)).join('')).join('');
  return `<svg class="cn-svg" viewBox="0 0 780 184" role="group" aria-label="${esc(('Conector ' + auto.conector).trim())} del computador"><rect class="cn-c" x="3" y="3" width="774" height="178" rx="10"/>${cs}</svg>`;
}
const claro = h => [1, 3, 5].reduce((n, i, j) => n + parseInt(h.slice(i, i + 2), 16) * [.299, .587, .114][j], 0) > 140;

export function detallePin(auto, n, slug, t) {
  const p = auto.pines[n]; if (!p) return '';
  return `<p class="cn-d"><b>Pin ${n}</b>${p[0] ? `<span>${cable(p[0])}</span>` : ''}</p>${auto.otroColor?.[n] ? `<p class="cn-n"><strong>En autos 2013 a 2017</strong> ${cable(auto.otroColor[n])}.</p>` : ''}${auto.sinUsoAntes?.includes(+n) ? '<p class="cn-n"><strong>En autos 2013 a 2017</strong> este pin viene vacío.</p>' : ''}<p class="cn-f"><strong>${esc(p[1])}</strong> Va a: ${esc(p[2])}.</p>${auto.niveles?.[n] ? `<p class="cn-n"><strong>Debe marcar</strong> ${esc(auto.niveles[n])}.</p>` : ''}${p[3] ? `<p><a class="boton" href="#/c/${esc(p[3])}?auto=${esc(slug)}&t=${esc(t)}${p[4] ? '&ver=' + esc(p[4]) : ''}">Ver su circuito</a></p>` : ''}`;
}
// Lista de los pines de una pieza dentro del circuito: número, color y a dónde va cada uno.
export function tablaPines(c, k, pin) {
  const auto = autoDeCircuito(c.id), nom = id => c.componentes.find(x => x.id === id), filas = [];
  if (k.tipo === 'computador') return auto ? `<div class="cn-mini">${caraConector(auto, c.conexiones.flatMap(x => [x.desde, x.hasta]).filter(r => r.startsWith(k.id + '.')).map(r => r.slice(k.id.length + 1)).filter(n => !pin || n === pin))}</div>${pin && auto.niveles?.[pin] ? `<p class="cn-n"><strong>El pin ${esc(pin)} debe marcar</strong> ${esc(auto.niveles[pin])}.</p>` : ''}<p class="fuente">${auto.conector ? `Conector ${esc(auto.conector)}. ` : ''}Cuenta los pines por el número marcado en el enchufe.</p>` : '';
  const num = c.vivo?.mod?.[k.id] && [...new Set(c.conexiones.flatMap(x => [x.desde, x.hasta]).filter(r => r.startsWith(k.id + '.')).map(r => r.slice(k.id.length + 1)))];
  if (!k.pin && !num) return '';
  // módulo con pines numerados: la letra es el enchufe (C17 = M04-C, pin 17)
  for (const [p, n] of num ? num.map(p => [p, p.replace(/^([A-C])/, `${k.conector}-$1 · `)]) : Object.entries(k.pin)) {
    const x = c.conexiones.filter(w => w.desde === k.id + '.' + p || w.hasta === k.id + '.' + p)[0]; if (!x) continue;
    const otro = x.desde === k.id + '.' + p ? x.hasta : x.desde, i = otro.indexOf('.'), o = nom(otro.slice(0, i)), op = o.tipo === 'computador' ? `${o.nombre}, pin ${otro.slice(i + 1)}` : o.nombre;
    filas.push([n, `<tr class="${p === pin ? 'si' : ''}"><td><b>${esc(n)}</b></td>${auto?.sinColor ? '' : `<td>${muestra(x.color, x.franja)}${esc(nombreColor(x.color, x.franja))}</td>`}<td>${esc(op)}</td></tr>`]);
  }
  return `<table class="tabla cn-t"><caption>${k.conector ? 'Conector ' + esc(k.conector) : esc(k.nombre)}</caption><tr><th>Pin</th>${auto?.sinColor ? '' : '<th>Cable</th>'}<th>Va a</th></tr>${filas.sort((a, b) => a[0].localeCompare(b[0], 'es', { numeric: true })).map(f => f[1]).join('')}</table>`;
}
