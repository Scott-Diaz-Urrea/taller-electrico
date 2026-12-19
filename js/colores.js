// Traduce los colores de cable de los manuales en inglés ("BRN/WHT", "PNK-YEL", "DK BLU")
// a lo que dice el mecánico ("café con línea blanca"). Cubre las abreviaturas de los
// manuales de EE. UU. (GM, Ford, Chrysler y los manuales tipo Mitchell) y las de
// COLORES_CABLE (IEC, alemán, japonés). Cada manual trae su propia tabla en la hoja
// "Cómo leer los diagramas": si una abreviatura no calza, manda esa tabla.
import { COLORES_CABLE } from '../conocimiento/normas.js';

const BASE = {
  BLK: 'negro', BK: 'negro', BLACK: 'negro',
  WHT: 'blanco', WT: 'blanco', WH: 'blanco', WHITE: 'blanco',
  RED: 'rojo', RD: 'rojo',
  GRN: 'verde', GN: 'verde', GREEN: 'verde',
  BLU: 'azul', BL: 'azul', BU: 'azul', BLUE: 'azul',
  YEL: 'amarillo', YL: 'amarillo', YE: 'amarillo', YELLOW: 'amarillo',
  BRN: 'café', BR: 'café', BN: 'café', BROWN: 'café',
  GRY: 'gris', GY: 'gris', GRAY: 'gris', GREY: 'gris',
  ORN: 'naranjo', ORG: 'naranjo', OR: 'naranjo', OG: 'naranjo', ORANGE: 'naranjo',
  VIO: 'violeta', VT: 'violeta', PPL: 'morado', PU: 'morado', PURPLE: 'morado', VIOLET: 'violeta',
  PNK: 'rosado', PK: 'rosado', PINK: 'rosado',
  TAN: 'beige', TN: 'beige', BEIGE: 'beige',
  NAT: 'natural (sin color)', NATURAL: 'natural (sin color)', CLR: 'transparente',
  SIL: 'plateado', SR: 'plateado', GLD: 'dorado',
  LG: 'verde claro', LTGRN: 'verde claro', DG: 'verde oscuro', DKGRN: 'verde oscuro',
  LB: 'azul claro', LTBLU: 'azul claro', SB: 'celeste', DB: 'azul oscuro', DKBLU: 'azul oscuro',
};
// Japonés de una letra: solo si toda la abreviatura viene así ("B-W", "L-R"), porque
// "B" es negro y "L" azul en Toyota, Nissan, Honda y otras japonesas.
const JP = Object.fromEntries(COLORES_CABLE.filter(c => c.jp).map(c => [c.jp, c.id]));

const limpio = s => s.toUpperCase().replace(/\b(LT|LIGHT)\s+/g, 'LT').replace(/\b(DK|DARK)\s+/g, 'DK').trim();

// "BRN/WHT" -> { base: 'café', lineas: ['blanco'], texto: 'café con línea blanca' }; null si no se entiende.
export function traducirColor(codigo) {
  const partes = limpio(String(codigo ?? '')).split(/\s*[\/\-]\s*|\s+/).filter(Boolean);
  if (!partes.length || partes.length > 3) return null;
  const japones = partes.every(p => p.length <= 2 && JP[p]) && partes.some(p => p.length === 1);
  const colores = partes.map(p => (japones ? JP[p] : BASE[p]) || null);
  if (colores.some(c => !c)) return null;
  const [base, ...lineas] = colores;
  const fem = c => c.replace(/^negro/, 'negra').replace(/^blanco/, 'blanca').replace(/^rojo/, 'roja').replace(/^amarillo/, 'amarilla').replace(/^morado/, 'morada').replace(/^rosado/, 'rosada').replace(/^naranjo/, 'naranja').replace(/^plateado/, 'plateada').replace(/^dorado/, 'dorada').replace(/oscuro$/, 'oscura');
  return { base, lineas, texto: base + (lineas.length ? ' con ' + (lineas.length === 1 ? 'línea ' + fem(lineas[0]) : 'líneas ' + lineas.map(fem).join(' y ')) : '') };
}

const HEX = { negro: '#1b1b1b', blanco: '#f4f4f4', rojo: '#d32f2f', verde: '#2e7d32', azul: '#1565c0', amarillo: '#fdd835', café: '#6d4c41', gris: '#9e9e9e', naranjo: '#f57c00', violeta: '#7b1fa2', morado: '#6a1b9a', rosado: '#f48fb1', beige: '#d7b98e', 'verde claro': '#9ccc65', 'verde oscuro': '#1b5e20', 'azul claro': '#64b5f6', celeste: '#4fc3f7', 'azul oscuro': '#0d2c6b', plateado: '#c0c0c0', dorado: '#c9a227' };
export const hexColor = c => HEX[c] || '#ccc';

// Tarjeta con buscador: el mecánico escribe lo que ve en el diagrama y obtiene el color.
export function tarjetaColores(esc) {
  const ej = ['BRN/WHT', 'PNK/YEL', 'DK BLU', 'BLK/RED', 'LT GRN/ORN'];
  return `<details class="tarjeta colores-cable"><summary>Traducir un color de cable del diagrama</summary>
    <p class="sub">Escribe la abreviatura tal como sale en el diagrama. El primer color es el del cable y el segundo, el de la línea.</p>
    <input class="buscador" data-color type="search" placeholder="Ej: BRN/WHT" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Abreviatura del color">
    <p class="color-resultado" data-color-res aria-live="polite"></p>
    <p class="fuente">Ejemplos: ${ej.map(e => `<button type="button" class="enlace" data-color-ej="${esc(e)}">${esc(e)}</button>`).join(', ')}. Si no calza, revisa la hoja "Cómo leer los diagramas" del mismo manual.</p></details>`;
}
export function activarColores(raiz, esc) {
  const q = raiz.querySelector('[data-color]'), res = raiz.querySelector('[data-color-res]');
  if (!q) return;
  const pintar = () => {
    const v = q.value.trim(); if (!v) { res.innerHTML = ''; return; }
    const t = traducirColor(v);
    res.innerHTML = t ? `<span class="muestra-cable" style="--c:${hexColor(t.base)};--f:${hexColor(t.lineas[0] || t.base)}"></span> <b>${esc(t.texto[0].toUpperCase() + t.texto.slice(1))}</b>`
      : 'No reconozco esa abreviatura. Revisa la hoja "Cómo leer los diagramas" de este manual.';
  };
  q.addEventListener('input', pintar);
  raiz.addEventListener('click', ev => { const b = ev.target.closest('[data-color-ej]'); if (b) { q.value = b.dataset.colorEj; pintar(); } });
}
