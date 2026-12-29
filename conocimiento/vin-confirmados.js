// Prefijos de VIN cuyo modelo confirmó el taller mirando el padrón del auto.
// Los caracteres 4 a 8 del VIN describen el vehículo, pero cada marca los codifica a su
// manera y no publica la tabla para todos sus mercados (NHTSA solo la tiene para autos de EE. UU.).
// Por eso se guardan los 8 primeros caracteres EXACTOS (fábrica + descripción), nunca menos:
// lo que viene después (dígito 9, año, planta y serie) cambia de un auto a otro.
//
// Los que vienen en este archivo son para todos los equipos. Los que el taller confirma
// desde la app quedan en el equipo (localStorage) hasta que se pasen a este archivo.

import { WMI } from './vin.js';
import { VIN_MODELOS, VIN_DOS_MODELOS, VIN_LINEAS } from './vin-modelos.js';

export const PREFIJO_LARGO = 8;

export const VIN_CONFIRMADOS = [
  { prefijo: 'MALA741C', marca: 'Hyundai', modelo: 'Grand i10', ejemplo: 'MALA741C·HM······ (año 2017)', fuente: 'Confirmado con el padrón de un auto del taller, 2026-12-14' },
  { prefijo: 'KMHCT41U', marca: 'Hyundai', modelo: 'Accent / Verna', ejemplo: 'KMHCT41U·LU······ (año 2020, Accent RB 1.6 CRDi)', fuente: 'Confirmado con la ficha vehicular de un auto del taller, 2026-12-15',
    nota: 'Este VIN es de un Accent RB, la generación anterior. Su motor es diésel: los circuitos y la tabla del Accent RB que tiene la app son de los motores a bencina 1.4 y 1.6, y la caja del motor es distinta. Para los fusibles usa la tapa de su caja.' },
];

const CLAVE = 'taller_vin_confirmados_v1';

export function confirmadosLocales() {
  try {
    const d = JSON.parse(localStorage.getItem(CLAVE) || '[]');
    return Array.isArray(d) ? d.filter(x => x && /^[A-HJ-NPR-Z0-9]{8}$/.test(x.prefijo) && x.marca && x.modelo) : [];
  } catch { return []; }
}

// Devuelve la confirmación de este VIN, si existe (primero la del archivo).
export function buscarConfirmado(vin) {
  const p = String(vin || '').slice(0, PREFIJO_LARGO);
  if (p.length < PREFIJO_LARGO) return null;
  const fijo = VIN_CONFIRMADOS.find(x => x.prefijo === p);
  if (fijo) return { ...fijo, local: false };
  const local = confirmadosLocales().find(x => x.prefijo === p);
  return local ? { ...local, local: true } : null;
}

export function confirmarLocal(vin, marca, modelo) {
  const prefijo = String(vin).slice(0, PREFIJO_LARGO);
  const l = confirmadosLocales().filter(x => x.prefijo !== prefijo);
  l.push({ prefijo, marca, modelo, ejemplo: vin, fuente: 'Confirmado en este equipo, ' + new Date().toISOString().slice(0, 10) });
  localStorage.setItem(CLAVE, JSON.stringify(l));
}

export function quitarLocal(prefijo) {
  localStorage.setItem(CLAVE, JSON.stringify(confirmadosLocales().filter(x => x.prefijo !== prefijo)));
}

// ---------- sugerencia de modelo (sin confirmar) ----------
const EXACTOS = new Map();
for (const [marca, ms] of Object.entries(VIN_MODELOS)) for (const [modelo, ps] of Object.entries(ms)) for (const p of ps.split(' ')) EXACTOS.set(p, { marca, modelos: [modelo] });
for (const [p, modelos] of Object.entries(VIN_DOS_MODELOS)) EXACTOS.set(p, { marca: WMI[p.slice(0, 3)].marca, modelos });

// Devuelve { marca, modelos:[1 o 2], base:'sernac'|'parecido'|'nhtsa' } o null si no hay una pista clara.
// 'parecido': el código exacto no está, pero todos los que empiezan igual (7, 6 o 5 caracteres, mínimo dos códigos) son de un mismo modelo.
export function sugerirModelo(vin) {
  const v = String(vin || ''), e = EXACTOS.get(v.slice(0, PREFIJO_LARGO));
  if (e) return { ...e, base: 'sernac' };
  for (const n of [7, 6, 5]) {
    const de = [...EXACTOS].filter(([p]) => p.startsWith(v.slice(0, n))).map(([, x]) => x);
    if (!de.length) continue;
    const ms = new Set(de.flatMap(x => x.modelos));
    if (ms.size > 1) break; // ya hay dos modelos con ese comienzo: no se adivina
    if (de.length >= 2) return { ...de[0], base: 'parecido' };
  }
  const linea = VIN_LINEAS[v.slice(0, 5)];
  return linea ? { marca: WMI[v.slice(0, 3)].marca, modelos: [linea], base: 'nhtsa' } : null;
}
