// Lee el texto de una ficha vehicular o del padrón ("Marca: HYUNDAI  Modelo: ACCENT RB GL…")
// y saca lo que sirve para encontrar los diagramas: marca, modelo, año, motor y VIN.
// Todo ocurre en el equipo. Los demás datos (patente, color, multas, dueño) no se guardan.
const plano = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '');
const tokens = s => plano(s).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

const ETIQUETAS = [
  ['vin', '(?:(?:n[°ºo.]*|numero(?: de)?) *)?(?:chasis *(?:/ *)?(?:vin)?|vin)'],
  ['nmotor', '(?:n[°ºo.]*|numero(?: de)?) *motor'],
  ['anio', 'ano(?: (?:del )?(?:vehiculo|modelo|fabricacion))?'],
  ['marca', 'marca'], ['modelo', 'modelo'],
  ['otro', 'patente|placa(?: patente)?|ppu|tipo(?: de)?(?: vehiculo)?|color|multas|procedencia|fabricante|combustible|motor|nombre|propietario|rut|rvm|carga|asientos|puertas|pbv|peso bruto vehicular'],
];

export function leerFicha(texto) {
  const t = plano(texto).replace(/ /g, ' ');
  const marcas = [];
  for (const [campo, pat] of ETIQUETAS) {
    // con dos puntos vale en cualquier parte (al pegar se pueden perder los saltos de línea); sin ellos, solo al empezar la línea
    for (const m of t.matchAll(new RegExp(`(?:${pat}) *:|^[ \\t]*(?:${pat})(?=[ \\t\\n])`, 'gim'))) marcas.push({ campo, ini: m.index, fin: m.index + m[0].length });
  }
  marcas.sort((a, b) => a.ini - b.ini || b.fin - a.fin);
  const limpias = []; // "N° Motor:" contiene "Motor:": se queda la más larga
  for (const m of marcas) { const u = limpias.at(-1); if (!u || m.ini >= u.fin) limpias.push(m); }
  const d = {};
  limpias.forEach((m, i) => {
    const v = t.slice(m.fin, limpias[i + 1]?.ini ?? t.length).trim().split('\n')[0].replace(/^[:\s]+/, '').replace(/\s+/g, ' ').trim();
    if (m.campo !== 'otro' && v && !d[m.campo]) d[m.campo] = v;
  });
  const vin = (d.vin || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 17)
    || (t.toUpperCase().match(/\b(?=[A-Z0-9]*\d)(?=[A-Z0-9]*[A-Z])[A-HJ-NPR-Z0-9]{17}\b/) || [''])[0];
  return { marca: (d.marca || '').slice(0, 30), modelo: (d.modelo || '').slice(0, 60), anio: (d.anio || '').match(/\b(?:19|20)\d\d\b/)?.[0] || '', vin };
}
// ¿Lo pegado es una ficha y no una búsqueda normal?
export const pareceFicha = texto => { const f = leerFicha(texto); return !!(f.marca && f.modelo); };

// En el padrón la marca puede venir con otro nombre que en la lista.
const ALIAS = { greatwall: 'gwm', greatwallmotors: 'gwm', haval: 'gwm', kgmobility: 'kgm' };
const RELLENO = new Set(['new', 'all', 'nuevo', 'nueva', 'the']);
// "KIA MOTORS" → "kia"
function claveMarca(marca) {
  const k = tokens(marca).filter(x => !['motors', 'motor', 'company'].includes(x)).join('');
  return ALIAS[k] || k;
}
export const mismaMarca = (a, b) => { const bs = String(b).split('/').map(claveMarca); return String(a).split('/').some(x => bs.includes(claveMarca(x))); };

// Busca el modelo de la lista con que EMPIEZA el modelo de la ficha: "ACCENT RB GL CRDI 1.6"
// → "Accent / Verna". Si nada calza, o calzan dos igual de bien, devuelve null: no se adivina.
export function modeloDeFicha(modelos, marca, modelo) {
  const mk = claveMarca(marca);
  let ts = tokens(modelo);
  const mt = tokens(marca); // a veces el modelo repite la marca
  if (mt.length && mt.every((x, i) => ts[i] === x) && ts.length > mt.length) ts = ts.slice(mt.length);
  while (ts.length > 1 && RELLENO.has(ts[0])) ts.shift();
  let mejor = null, largo = 0, empate = false;
  for (const m of modelos) {
    const suyas = m.marca.split('/').map(x => tokens(x).join(''));
    if (!suyas.includes(mk)) continue;
    const nombres = m.modelo.split(/[/(),]/).map(x => tokens(x).join('')).filter(Boolean);
    // "Mazda3" y "MG3" llevan la marca en el nombre, pero en la ficha puede venir solo "3"
    for (const x of [...nombres]) if (x.startsWith(mk) && x.length > mk.length) nombres.push(x.slice(mk.length));
    for (const n of nombres) {
      let junto = '';
      for (const x of ts) {
        junto += x;
        if (junto === n) { if (n.length > largo) { mejor = m; largo = n.length; empate = false; } else if (n.length === largo && m !== mejor) empate = true; break; }
        if (junto.length >= n.length) break;
      }
    }
  }
  return empate ? null : mejor;
}
