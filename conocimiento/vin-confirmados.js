// Prefijos de VIN cuyo modelo confirmó el taller mirando el padrón del auto.
// Los caracteres 4 a 8 del VIN describen el vehículo, pero cada marca los codifica a su
// manera y no publica la tabla para todos sus mercados (NHTSA solo la tiene para autos de EE. UU.).
// Por eso se guardan los 8 primeros caracteres EXACTOS (fábrica + descripción), nunca menos:
// lo que viene después (dígito 9, año, planta y serie) cambia de un auto a otro.
//
// Los que vienen en este archivo son para todos los equipos. Los que el taller confirma
// desde la app quedan en el equipo (localStorage) hasta que se pasen a este archivo.

export const PREFIJO_LARGO = 8;

export const VIN_CONFIRMADOS = [
  { prefijo: 'MALA741C', marca: 'Hyundai', modelo: 'Grand i10', ejemplo: 'MALA741C·HM······ (año 2017)', fuente: 'Confirmado con el padrón de un auto del taller, 2026-12-14' },
  { prefijo: 'KMHCT41U', marca: 'Hyundai', modelo: 'Accent / Verna', ejemplo: 'KMHCT41U·LU······ (año 2020, Accent RB 1.6 CRDi)', fuente: 'Confirmado con la ficha vehicular de un auto del taller, 2026-12-15',
    nota: 'Este VIN es de un Accent RB, la generación anterior. La tabla de fusibles que tiene la app es del All New Accent BN7i (desde 2024): no sirve para este auto. Usa la tapa de su caja de fusibles.' },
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
