// Base de conocimiento general de Taller Eléctrico.
//
// Aquí solo va conocimiento que NO depende de ningún manual de fábrica:
// normas públicas, electricidad automotriz general y circuitos tipo.
// Los datos de un vehículo concreto (colores, pines, fusibles de un modelo)
// NO van aquí: se levantan midiendo en el auto y viven en la base de datos
// del taller.
//
// Cada dato lleva:
//   nivel:     'norma'      -> viene de una norma pública (se cita cuál)
//              'referencia' -> electricidad automotriz general; puede variar
//                              según la marca, el año o el sistema
//   confianza: 'alta'       -> dato establecido, se puede usar tal cual
//              'verificar'  -> conviene confirmarlo antes de apoyarse en él
//   fuente:    texto con la norma o el tipo de conocimiento
//   nota:      (opcional) advertencias o variantes conocidas

export const NIVELES = ['norma', 'referencia'];
export const CONFIANZAS = ['alta', 'verificar'];

export const FUENTES = {
  din72552: 'DIN 72552: designación de bornes en vehículos',
  iec60757: 'IEC 60757: códigos de color de cables',
  iso8820: 'ISO 8820-3: fusibles de cuchilla para vehículos',
  astmB258: 'ASTM B258: calibres AWG',
  j1962: 'SAE J1962 / ISO 15031-3: conector de diagnóstico OBD-II',
  general: 'Electricidad automotriz general (sin un fabricante en particular)',
  tecnica: 'Hojas técnicas y guías de diagnóstico publicadas por fabricantes de componentes e instrumentos (Bosch, Denso, Delphi, Hella, TE, Littelfuse, Fluke)',
};
