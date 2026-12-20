// Consulta del VIN en el decodificador público del gobierno de EE. UU. (NHTSA vPIC):
// gratis, sin cuenta ni clave. https://vpic.nhtsa.dot.gov/api/
// Funciona muy bien con autos hechos para Norteamérica; con autos fabricados para
// Sudamérica a veces solo da la marca, o nada si el fabricante no está registrado en EE. UU.
// Ojo: cuando el VIN tiene errores, NHTSA intenta "corregirlo" y puede devolver un modelo
// aproximado. Por eso se informa si el resultado es exacto o aproximado.

const URL_API = 'https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/';
const memoria = new Map();

// Códigos de error de vPIC (texto de la respuesta, en español).
const ERRORES = {
  '1': 'el dígito verificador no calza',
  '2': 'el VIN tiene caracteres inválidos',
  '3': 'el VIN tiene caracteres inválidos',
  '4': 'NHTSA corrigió un carácter del VIN',
  '5': 'el VIN tiene errores en algunas posiciones',
  '6': 'el VIN está incompleto',
  '7': 'el fabricante no está registrado en EE. UU.',
  '8': 'no hay información detallada de este VIN',
  '11': 'el año modelo no es válido',
  '14': 'no se pudo leer parte de los caracteres',
  '400': 'el VIN tiene caracteres inválidos',
};
// Errores que hacen que el modelo sea una suposición.
const APROXIMADO = new Set(['4', '5', '6', '14']);

export async function consultarNhtsa(vin) {
  if (memoria.has(vin)) return memoria.get(vin);
  try {
    const guardado = sessionStorage.getItem('nhtsa_' + vin);
    if (guardado) { const r = JSON.parse(guardado); memoria.set(vin, r); return r; }
  } catch { /* sin sessionStorage */ }
  const ctrl = new AbortController();
  const plazo = setTimeout(() => ctrl.abort(), 12000);
  try {
    const resp = await fetch(URL_API + encodeURIComponent(vin) + '?format=json', { signal: ctrl.signal });
    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    const x = (await resp.json()).Results?.[0] || {};
    const codigos = String(x.ErrorCode || '').split(',').map(c => c.trim()).filter(Boolean);
    const r = {
      ok: true,
      marca: x.Make || '', modelo: x.Model || '', anio: x.ModelYear || '', version: x.Trim || x.Series || '',
      carroceria: x.BodyClass || '', cilindrada: x.DisplacementL ? Math.round(parseFloat(x.DisplacementL) * 10) / 10 : '',
      cilindros: x.EngineCylinders || '', combustible: x.FuelTypePrimary || '', traccion: x.DriveType || '',
      exacto: codigos.length === 0 || codigos.every(c => c === '0'),
      aproximado: codigos.some(c => APROXIMADO.has(c)),
      problemas: codigos.filter(c => c !== '0').map(c => ERRORES[c] || 'código ' + c),
    };
    memoria.set(vin, r);
    try { sessionStorage.setItem('nhtsa_' + vin, JSON.stringify(r)); } catch { /* lleno */ }
    return r;
  } catch (e) {
    return { ok: false, error: e.name === 'AbortError' ? 'NHTSA no respondió a tiempo.' : navigator.onLine === false ? 'Sin conexión a internet.' : 'No se pudo consultar NHTSA.' };
  } finally { clearTimeout(plazo); }
}

// Nombres con que NHTSA (mercado de EE. UU.) llama a modelos que en Chile tienen otro nombre.
const ALIAS = {
  'Nissan|frontier': 'NP300 / Navara', 'Nissan|navara': 'NP300 / Navara',
  'Kia|picanto': 'Morning', 'Hyundai|accent': 'Accent / Verna', 'Hyundai|verna': 'Accent / Verna',
  'Mazda|3': 'Mazda3', 'Mazda|mazda3': 'Mazda3', 'Chevrolet|colorado': 'D-Max / Colorado',
  'Mitsubishi|l200': 'L200', 'Mitsubishi|triton': 'L200',
};
const n = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

// Busca el modelo de NHTSA en la lista de la app, dentro de la marca que dio el VIN.
export function cruzarModelo(modelos, marca, modeloNhtsa) {
  const m = n(modeloNhtsa);
  if (!m || !marca) return null;
  const alias = ALIAS[marca + '|' + m];
  if (alias) return modelos.find(x => x.marca === marca && x.modelo === alias) || null;
  // Exacto primero; después solo si NHTSA es más específico ("Sentra SR" → Sentra). Nunca al revés:
  // "Corolla" no debe caer en "Corolla Cross" (modelos distintos; prueba de carga 2026-12-20).
  const de = x => x.marca === marca ? x.modelo.split('/').map(n) : [];
  return modelos.find(x => de(x).some(t => t === m)) || modelos.find(x => de(x).some(t => m.startsWith(t + ' '))) || null;
}
