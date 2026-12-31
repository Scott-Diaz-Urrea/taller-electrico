// Conectores de un auto con pines conocidos: la cara del enchufe del computador y la lista de pines de cada pieza.
import { COLORES_CABLE } from '../conocimiento/normas.js';
import { autoDeCircuito, colorDe } from '../conocimiento/autos.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const HEX = { ...Object.fromEntries(COLORES_CABLE.map(c => [c.id, c.hex])), morado: '#6a1b9a', 'verde oscuro': '#1b5e20', 'azul claro': '#64b5f6', 'azul oscuro': '#0d2c6b' }; // los cuatro últimos, de Chevrolet
// color de un cable en uno de sus extremos: algunos cambian en el camino (x.otro)
export const colorEn = (x, r) => x.otro && x.otro.ref === r ? [x.otro.color, x.otro.franja] : [x.color, x.franja];
export const nombreColor = (color, franja) => color ? color + (franja ? ' con línea ' + ({ negro: 'negra', blanco: 'blanca', rojo: 'roja', amarillo: 'amarilla', naranjo: 'naranja', rosado: 'rosada', morado: 'morada' }[franja] || franja) : '') : '';
export const muestra = (color, franja) => `<i class="cable-m" style="--c:${HEX[color] || '#999'};--f:${HEX[franja] || HEX[color] || '#999'}" aria-hidden="true"></i>`;
export const cable = cod => { const [c, f] = colorDe(cod); return `${muestra(c, f)}${esc(nombreColor(c, f))}`; };

// Orden del conector E100-K visto en el esquema: cuatro filas de 22 y un bloque de seis pines gruesos.
const FILAS = [[94, 73], [72, 51], [50, 29], [28, 7]], GRUESOS = [[6, 5], [4, 3], [2, 1]];
export function caraConector(auto, activos = []) {
  if (auto.sinCara) return ''; // no se conoce la forma del enchufe: queda la lista de pines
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
  return `<p class="cn-d"><b>Pin ${n}</b>${p[0] ? `<span>${cable(p[0])}</span>` : ''}</p><p class="cn-f"><strong>${esc(p[1])}</strong> Va a: ${esc(p[2])}.</p>${auto.niveles?.[n] ? `<p class="cn-n"><strong>Debe marcar</strong> ${esc(auto.niveles[n])}.</p>` : ''}${p[3] ? `<p><a class="boton" href="#/c/${esc(p[3])}?auto=${esc(slug)}&t=${esc(t)}${p[4] ? '&ver=' + esc(p[4]) : ''}">Ver su circuito</a></p>` : ''}`;
}
// Enchufe y número de un pin: "C17" del M04 es el 17 del M04-C, y "M29-1" es el 1 del M29.
const enchufeDe = (k, n) => { let r = /^([A-D])(\d+)$/.exec(n); if (r) return [`${k.conector}-${r[1]}`, r[2]]; r = /^([A-Z]\d+)-(\d+)$/.exec(n); return r ? [r[1], r[2]] : [k.conector, n]; };
// en un conmutador sin pines conocidos, 1 y 2 son posiciones y no números de pin
const vistoEn = new Map(); // por auto: enchufe -> pin -> color del cable, sumando todos sus circuitos
export function usos(auto) {
  if (vistoEn.has(auto)) return vistoEn.get(auto);
  const u = {};
  for (const c of auto.circuitos) for (const x of c.conexiones) for (const r of [x.desde, x.hasta]) {
    const i = r.indexOf('.'), k = c.componentes.find(z => z.id === r.slice(0, i)), p = r.slice(i + 1), n = k?.pin?.[p] || (k?.tipo !== 'conmutador' && /^(?:[A-D]|[A-Z]\d+-)?\d+$/.test(p) ? p : '');
    if (!k?.conector || !n || !x.color) continue;
    const [e, m] = enchufeDe(k, n); (u[e] ||= {})[m] = colorEn(x, r);
  }
  vistoEn.set(auto, u); return u;
}
// La cara del enchufe de una pieza, con el pin que se mide marcado. Nada si no se conoce la forma.
export function caraPieza(c, k, pin) {
  const auto = autoDeCircuito(c.id); if (!auto?.enchufes || !k?.conector || k.tipo === 'computador') return '';
  const suyos = [...new Set(c.conexiones.flatMap(x => [x.desde, x.hasta]).filter(r => r.startsWith(k.id + '.')).map(r => r.slice(k.id.length + 1)))].map(p => [p, k.pin?.[p] || (k.tipo !== 'conmutador' && /^(?:[A-D]|[A-Z]\d+-)?\d+$/.test(p) ? p : '')]).filter(z => z[1]).map(([p, n]) => [p, ...enchufeDe(k, n)]);
  const act = suyos.find(z => z[0] === pin), cual = act?.[1] || suyos.find(z => auto.enchufes[z[1]])?.[1], e = auto.enchufes[cual]; if (!e) return '';
  const u = usos(auto)[cual] || {}, cols = Math.max(...e.filas.map(f => f.length)), L = cols > 12 ? 30 : 42, W = cols * L, seguro = Math.min(56, W * .6);
  const celdas = e.filas.map((f, r) => { const w = Math.min(W / f.length, L * 1.5), x0 = 14 + (W - w * f.length) / 2; return f.map((n, i) => {
    if (n === '_') return '';
    const [c1, f1] = u[n] || [], x = x0 + i * w + 2, y = 24 + r * 42, a = w - 4, si = act?.[2] === n, suyo = suyos.some(z => z[1] === cual && z[2] === n);
    return `<g class="cn-p${c1 ? '' : ' vacio'}${si ? ' si' : ''}${suyo ? ' suyo' : ''}"><rect x="${x}" y="${y}" width="${a}" height="38" rx="${e.redondo ? 17 : 4}" ${c1 ? `style="fill:${HEX[c1]}"` : ''}/>${f1 ? `<rect class="fr" x="${x + a * .2}" y="${y + 29}" width="${a * .6}" height="5" style="fill:${HEX[f1]}"/>` : ''}<text x="${x + a / 2}" y="${y + (f1 ? 21 : 24)}" ${c1 ? `style="fill:${claro(HEX[c1]) ? '#161614' : '#fff'}"` : ''}>${n}</text></g>`; }).join(''); }).join('');
  const w = W + 28, h = e.filas.length * 42 + 36;
  return `<figure class="cn-cara"><figcaption>Enchufe ${esc(cual)}${act ? `: el pin ${esc(act[2])} es el marcado` : ''}</figcaption><div class="cn-rueda"><svg viewBox="0 0 ${w} ${h}" style="width:${Math.round(w * (cols > 12 ? 1 : 1.15))}px" role="img" aria-label="${esc(`Enchufe ${cual} de ${k.nombre}${act ? ', pin ' + act[2] : ''}`)}"><rect class="cn-c" x="${(w - seguro) / 2}" y="3" width="${seguro}" height="20" rx="4"/><rect class="cn-c" x="3" y="13" width="${w - 6}" height="${h - 16}" rx="${e.redondo ? 22 : 9}"/>${celdas}</svg></div><p>Visto por el frente${e.macho ? ', es el lado macho,' : ''} con los cables hacia atrás y el seguro arriba. ${e.foto ? 'La forma sale de la foto que tomó el taller.' : 'Confirma con el color del cable.'}</p></figure>`;
}
// Lo mismo para dibujarlo en 3D: tamaño en pines y cada casilla con su lugar, número y color. Nulo si no se conoce la forma.
export function formaPieza(c, k, pin) {
  const auto = autoDeCircuito(c.id); if (!auto || !k) return null; const casilla = (n, x, y, w, h, [a, f] = [], si) => ({ n, x, y, w, h, color: HEX[a], franja: HEX[f], clara: !!HEX[a] && claro(HEX[a]), si });
  if (k.tipo === 'computador') { if (!/^E100-K$/.test(k.conector || auto.conector || '')) return null; const de = n => colorDe(auto.pines[n]?.[0] || ''), n1 = String(pin);
    return { cual: 'E100-K', W: 25, H: 4.8, celdas: [...FILAS.flatMap(([a], r) => Array.from({ length: 22 }, (_, i) => casilla(a - i, i, r * 1.2, 1, 1.2, de(a - i), String(a - i) === n1))), ...GRUESOS.flatMap((l, r) => l.map((n, i) => casilla(n, 22.200 + i * 1.4, r * 1.6, 1.4, 1.6, de(n), String(n) === n1)))] }; }
  const n = k.pin?.[pin] || (k.tipo !== 'conmutador' && /^(?:[A-D]|[A-Z]\d+-)?\d+$/.test(pin) ? pin : ''), [cual, num] = n && k.conector ? enchufeDe(k, n) : [k.conector], e = auto.enchufes?.[cual]; if (!e) return null;
  const u = usos(auto)[cual] || {}, W = Math.max(...e.filas.map(f => f.length));
  return { cual, W, H: e.filas.length * 1.1, redondo: e.redondo, celdas: e.filas.flatMap((f, r) => { const w = Math.min(W / f.length, 1.5), x0 = (W - w * f.length) / 2; return f.map((n, i) => n === '_' ? null : casilla(n, x0 + i * w, r * 1.1, w, 1.1, u[n], n === num)).filter(Boolean); }) };
}
// Lista de los pines de una pieza dentro del circuito: número, color y a dónde va cada uno.
export function tablaPines(c, k, pin) {
  const auto = autoDeCircuito(c.id), nom = id => c.componentes.find(x => x.id === id), filas = [];
  if (k.tipo === 'computador') return auto ? `<div class="cn-mini"${auto.sinCara ? ' hidden' : ''}>${caraConector(auto, c.conexiones.flatMap(x => [x.desde, x.hasta]).filter(r => r.startsWith(k.id + '.')).map(r => r.slice(k.id.length + 1)).filter(n => !pin || n === pin))}</div>${pin && auto.niveles?.[pin] ? `<p class="cn-n"><strong>El pin ${esc(pin)} debe marcar</strong> ${esc(auto.niveles[pin])}.</p>` : ''}<p class="fuente">${auto.conector ? `Conector ${esc(auto.conector)}. ` : ''}Cuenta los pines por el número marcado en el enchufe.</p>` : '';
  const num = c.vivo?.mod?.[k.id] && [...new Set(c.conexiones.flatMap(x => [x.desde, x.hasta]).filter(r => r.startsWith(k.id + '.')).map(r => r.slice(k.id.length + 1)))];
  if (!k.pin && !num) return '';
  // módulo con pines numerados: la letra es el enchufe (C17 = M04-C, pin 17)
  for (const [p, n] of num ? num.map(p => [p, p.replace(/^([A-D])(?=\d)/, `${k.conector}-$1 · `)]) : Object.entries(k.pin)) {
    const x = c.conexiones.filter(w => w.desde === k.id + '.' + p || w.hasta === k.id + '.' + p)[0]; if (!x) continue;
    const otro = x.desde === k.id + '.' + p ? x.hasta : x.desde, i = otro.indexOf('.'), o = nom(otro.slice(0, i)), op = o.tipo === 'computador' ? `${o.nombre}, pin ${otro.slice(i + 1)}` : x.tierra ? `Masa ${x.tierra}` : o.nombre;
    filas.push([n, `<tr class="${p === pin ? 'si' : ''}"><td><b>${esc(n)}</b></td>${auto?.sinColor ? '' : `<td>${colorEn(x, k.id + '.' + p)[0] ? muestra(...colorEn(x, k.id + '.' + p)) + esc(nombreColor(...colorEn(x, k.id + '.' + p))) : 'Sin dato'}</td>`}<td>${esc(op)}</td></tr>`]);
  }
  return `${caraPieza(c, k, pin)}<table class="tabla cn-t"><caption>${k.conector ? 'Conector ' + esc(k.conector) : esc(k.nombre)}</caption><tr><th>Pin</th>${auto?.sinColor ? '' : '<th>Cable</th>'}<th>Va a</th></tr>${filas.sort((a, b) => a[0].localeCompare(b[0], 'es', { numeric: true })).map(f => f[1]).join('')}</table>`;
}
