// Nombres de marca y modelo que llegan escritos de otra forma (manuales de LEMON,
// diagramas subidos, autos de clientes) y que corresponden a un modelo de la lista.
// Sin esto, "Mazda CX5" queda como un vehículo aparte del "Mazda CX-5" de la lista y el
// mecánico no ve sus diagramas al entrar al modelo.
//
// Regla general: misma marca y algún nombre del modelo igual al de la lista si se
// ignoran mayúsculas, espacios, guiones y barras ("CX5" = "CX-5", "RIO" = "Rio",
// "Accent" = una parte de "Accent / Verna", "Luv - D-Max" tiene la parte "D-Max").
// ALIAS cubre lo que esa regla no alcanza; nunca juntar modelos distintos.

const MARCAS = { 'mercedes benz': 'Mercedes-Benz', 'kia': 'Kia', 'ssangyong': 'SsangYong / KGM', 'kgm': 'SsangYong / KGM', 'dodge and ram': 'Dodge' };
// marca -> { modelo tal como llega (comparado sin mayúsculas ni signos) : modelo de la lista }
const ALIAS = {
  Chevrolet: { colorado: 'D-Max / Colorado', luvdmax: 'D-Max / Colorado' },
  Honda: { fit: 'Fit' },
  Kia: { picanto: 'Morning' },
  Mazda: { cx3: 'CX-3' },
  Nissan: { frontier: 'NP300 / Navara' },
  Suzuki: { sx4scross: 'SX4 / S-Cross' },
};

const compacto = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '');
const partes = s => String(s ?? '').split(/\s*(?:\/|\s-\s)\s*/).map(compacto).filter(Boolean);

// Nombre en mayúsculas de LEMON ("AVEO", "SILVERADO") a la forma de siempre ("Aveo");
// las siglas cortas ("XV", "MPV", "CR-V") quedan como están.
export function bonito(nombre) {
  const s = String(nombre ?? '').trim().replace(/\s+-\s+/g, ' / ');
  return /^[A-Z]{4,}$/.test(s) ? s[0] + s.slice(1).toLowerCase() : s;
}

// v: { marca, modelo } -> { marca, modelo } con los nombres de la lista cuando corresponde.
export function canonico(v, lista) {
  const marcaIn = String(v?.marca ?? '').trim();
  const marca = MARCAS[marcaIn.toLowerCase()] || lista.find(m => compacto(m.marca) === compacto(marcaIn))?.marca || bonito(marcaIn);
  const modeloIn = String(v?.modelo ?? '').trim();
  const alias = ALIAS[marca]?.[compacto(modeloIn)];
  if (alias) return { marca, modelo: alias };
  const mias = partes(modeloIn);
  const m = lista.find(x => compacto(x.marca) === compacto(marca) && (compacto(x.modelo) === compacto(modeloIn) || partes(x.modelo).some(p => mias.includes(p))));
  return { marca, modelo: m ? m.modelo : bonito(modeloIn) };
}
