// Nombres de marca y modelo que llegan escritos de otra forma (manuales de LEMON,
// diagramas subidos, autos de clientes) y que corresponden a un modelo de la lista.
// Sin esto, "Mazda CX5" queda como un vehículo aparte del "Mazda CX-5" de la lista y el
// mecánico no ve sus diagramas al entrar al modelo.
//
// Regla general: misma marca y algún nombre del modelo igual al de la lista si se
// ignoran mayúsculas, espacios, guiones y barras ("CX5" = "CX-5", "RIO" = "Rio",
// "Accent" = una parte de "Accent / Verna", "Luv - D-Max" tiene la parte "D-Max").
// ALIAS cubre lo que esa regla no alcanza; nunca juntar modelos distintos.

const MARCAS = { 'mercedes benz': 'Mercedes-Benz', 'kia': 'Kia', 'ssangyong': 'SsangYong / KGM', 'kgm': 'SsangYong / KGM', 'dodge and ram': 'Dodge', 'baic': 'BAIC', 'dfsk': 'DFSK' };
// marca -> { modelo tal como llega (comparado sin mayúsculas ni signos) : modelo de la lista }
const ALIAS = {
  Chevrolet: { colorado: 'D-Max / Colorado', luvdmax: 'D-Max / Colorado' },
  Honda: { fit: 'Fit' },
  Kia: { picanto: 'Morning' },
  Mazda: { cx3: 'CX-3' },
  Nissan: { frontier: 'NP300 / Navara' },
  Suzuki: { sx4scross: 'SX4 / S-Cross' },
};

// Se piden miles de veces con los mismos nombres: cada resultado se guarda.
const recordar = f => { const M = new Map(); return s => { let v = M.get(s); if (v === undefined) M.set(s, v = f(s)); return v; }; };
const compacto = recordar(s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ''));
const partes = recordar(s => String(s ?? '').split(/\s*(?:\/|\s-\s)\s*/).map(compacto).filter(Boolean));

// Nombre en mayúsculas de LEMON ("AVEO", "SILVERADO") a la forma de siempre ("Aveo");
// las siglas cortas ("XV", "MPV", "CR-V") quedan como están.
export function bonito(nombre) {
  const s = String(nombre ?? '').trim().replace(/\s+-\s+/g, ' / ');
  return /^[A-Z]{4,}$/.test(s) ? s[0] + s.slice(1).toLowerCase() : s;
}

// RAM (2026-12-20): LEMON trae las camionetas como "Dodge and Ram" y la lista de Chile las nombra
// "Dodge RAM" o "RAM 1500", así quedaban repartidas en dos marcas. En Chile se venden como marca
// RAM: todas van a RAM y el modelo es el tamaño (1500, 2500, 3500…), sacado del modelo o de la
// versión ("Pickup R1500, 2D Pickup", "2500 HD Rebel"), igual que lo da NHTSA. Los demás Dodge
// (Durango, Dakota, Journey…) siguen en Dodge.
const TAMANO_RAM = /(?:^|[\s,/(])(?:ram\s*)?r?(1500|2500|3500|4500|5500|700)(?=$|[\s,/)])/i;
function camionetaRam(marca, modelo, version) {
  const k = compacto(marca), m = String(modelo ?? '').trim();
  if (k !== 'ram' && !((k === 'dodge' || k === 'dodgeandram') && /^(ram|pickup)\b/i.test(m))) return null;
  const t = (m + ' ' + (version ?? '')).match(TAMANO_RAM);
  return { marca: 'RAM', modelo: t ? t[1] : (!m || compacto(m) === 'ram' ? 'Pickup' : bonito(m)) };
}

// v: { marca, modelo, version? } -> { marca, modelo } con los nombres de la lista cuando corresponde.
export function canonico(v, lista) {
  const ram = camionetaRam(v?.marca, v?.modelo, v?.version);
  if (ram) return ram;
  const marcaIn = String(v?.marca ?? '').trim();
  const marca = MARCAS[marcaIn.toLowerCase()] || lista.find(m => compacto(m.marca) === compacto(marcaIn))?.marca || bonito(marcaIn);
  const modeloIn = String(v?.modelo ?? '').trim();
  const alias = ALIAS[marca]?.[compacto(modeloIn)];
  if (alias) return { marca, modelo: alias };
  const mias = partes(modeloIn);
  const m = lista.find(x => compacto(x.marca) === compacto(marca) && (compacto(x.modelo) === compacto(modeloIn) || partes(x.modelo).some(p => mias.includes(p))));
  if (m) return { marca, modelo: m.modelo };
  // Mazda escribe sus SUV con guion: "CX30" = "CX-30", "CX7" = "CX-7"
  const cx = marca === 'Mazda' && /^cx(\d{1,2})$/.exec(compacto(modeloIn));
  return { marca, modelo: cx ? 'CX-' + cx[1] : bonito(modeloIn) };
}
