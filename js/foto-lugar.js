// Dónde queda cada pieza en una foto del auto. El mecánico marca unas pocas que reconoce y con ellas se calza el dibujo 3D sobre la foto.
import { camara, casillas } from './ver-enchufe.js';
import { fotoZona, urlFoto, fotoEnchufe } from './fotos-auto.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// min: cuántas marcas hacen falta. refs: piezas fáciles de reconocer. inicio: desde dónde se pide la foto y hacia dónde. cubre: qué piezas se buscan en esa foto.
export const ZONAS = {
  motor: { min: 4, nombre: 'Motor desde arriba', como: 'Con el capó abierto, de frente al auto y desde lo más alto que puedas. Que se vean los dos faros.', inicio: { de: [2.7, 1.9, 0], a: [1.2, .75, 0] }, cubre: s => s.zona === 'motor' || (s.zona === 'frente' && s.p[1] >= .6), refs: [['bat', 'Batería'], ['cajam', 'Caja de fusibles'], ['E100', 'Computador del motor'], ['E126', 'Faro del conductor'], ['E127', 'Faro del acompañante'], ['E107', 'Motor del limpiaparabrisas'], ['E125', 'Sensor MAP']] },
  tablero: { min: 5, nombre: 'Tablero', como: 'Desde el asiento trasero, al centro, con las dos puertas delanteras abiertas para que entre luz.', inicio: { de: [-.5, 1.1, 0], a: [.75, .8, 0] }, cubre: s => /^(conductor|acompanante)$/.test(s.zona) && s.p[0] > .45, refs: [['M01', 'Tablero de instrumentos, al centro'], ['M05', 'Radio, al centro'], ['M07', 'Mando del aire, al centro'], ['M14', 'Chapa de contacto'], ['M46', 'Reloj'], ['M19', 'Toma de diagnóstico'], ['M03', 'Consola, bajo la palanca de cambios']] },
  frente: { min: 4, nombre: 'Frente del auto', como: 'De frente y centrado, a unos tres metros. Con ella la app copia el color del auto. No se comparte: puede mostrar la patente.', inicio: { de: [4.8, 1.3, 0], a: [1.6, .7, 0] }, cubre: s => s.zona === 'frente', refs: [['E126', 'Faro del conductor'], ['E127', 'Faro del acompañante'], ['E142', 'Neblinero del conductor, o su tapa'], ['E143', 'Neblinero del acompañante, o su tapa'], ['E141', 'Parrilla, al centro']] },
};
// Calce de una foto: funcion para ubicar cualquier sitio del modelo, error medio y la marca que menos calza.
export function calce(modelo, z, rec) {
  const Z = ZONAS[z], l = Object.entries({ ...rec.refs, ...rec.fijos }).filter(([k]) => modelo.SITIO.has(k)), g = l.length >= Z.min && camara(l.map(([k]) => modelo.SITIO.get(k).p), l.map(([, p]) => p), rec.ancho / rec.alto, Z.inicio); if (!g) return null;
  const e = Object.entries(rec.refs).filter(([k]) => modelo.SITIO.has(k)).map(([k, p]) => { const q = g(modelo.SITIO.get(k).p); return [k, Math.hypot(q[0] - p[0], q[1] - p[1])]; }).sort((a, b) => b[1] - a[1]);
  return { ubica: s => g(s.p), error: e.reduce((t, x) => t + x[1], 0) / (e.length || 1), peor: e[0]?.[0] };
}
// Mejor foto para una pieza: { url, x, y, exacto, zona } con el lugar de 0 a 1. Nulo si no hay foto o cae fuera de ella.
export function enFoto(a, modelo, s) {
  for (const z of Object.keys(ZONAS)) { const rec = fotoZona(a, z); if (!rec?.foto || !ZONAS[z].cubre(s)) continue; const fijo = rec.fijos[s.cod] || rec.refs[s.cod], p = fijo || calce(modelo, z, rec)?.ubica(s); if (!p || p.some(v => !(v > .01 && v < .99))) continue; return { url: urlFoto(rec), x: p[0], y: p[1], exacto: !!fijo, zona: z, ancho: rec.ancho, alto: rec.alto }; }
  return null;
}
// Recorte de la foto con la pieza al centro.
export function recorte(l, nombre, k = 2.2) {
  const an = 4 / 3, pr = l.ancho / l.alto, w = pr > an ? k * pr / an : k, h = pr > an ? k : k * an / pr, x = Math.max(1 - w, Math.min(0, .5 - l.x * w)), y = Math.max(1 - h, Math.min(0, .5 - l.y * h)), pc = v => (v * 100).toFixed(2) + '%';
  return `<figure class="ft-rec"><div><img src="${l.url}" alt="Foto del auto: ${esc(nombre)}" style="left:${pc(x)};top:${pc(y)};width:${pc(w)};height:${pc(h)}"><i style="left:${pc(x + l.x * w)};top:${pc(y + l.y * h)}"></i></div><figcaption>${l.exacto ? 'Marcada por el taller en esta foto.' : 'Lugar calculado: busca cerca del círculo.'}</figcaption></figure>`;
}
export const MARGEN = .12; // lo que se guarda alrededor del enchufe
// La foto del enchufe con el pin marcado.
export function pinEnFoto(a, cod, n) {
  const r = fotoEnchufe(a, cod); if (!r) return ''; const C = casillas(r.filas.map(f => f.length)), t = 1 + 2 * MARGEN, pc = v => (v * 100).toFixed(2) + '%'; let m = '';
  r.filas.forEach((f, i) => f.forEach((v, j) => { if (String(v) === String(n)) { const [x, y, w, h] = C[i][j]; m = `<i class="caja" style="left:${pc((x + MARGEN) / t)};top:${pc((y + MARGEN) / t)};width:${pc(w / t)};height:${pc(h / t)}"></i>`; } }));
  return `<figure class="ft-enc"><div><img src="${urlFoto(r)}" alt="Foto del enchufe ${esc(cod)}">${m}</div><figcaption>${esc(cod)} de tu auto, ${r.vista === 'frente' ? 'visto de frente' : 'visto por el lado de los cables'}${m ? `. Marcado: pin ${esc(n)}` : ''}</figcaption></figure>`;
}
