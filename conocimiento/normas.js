// Normas públicas que sirven para cualquier vehículo (ver formato.js).
import { FUENTES } from './formato.js';

// ---------------------------------------------------------------------------
// Bornes según DIN 72552. Muy usado en autos europeos y en relés de todo tipo;
// los fabricantes japoneses y estadounidenses a menudo usan otra nomenclatura,
// pero los números de relé (30, 85, 86, 87, 87a) son casi universales.
export const BORNES_DIN = [
  { id: '15', nombre: 'Positivo con contacto', desc: 'Positivo que llega solo con la llave o el botón en contacto (ignición).', confianza: 'alta' },
  { id: '30', nombre: 'Positivo directo de batería', desc: 'Positivo permanente, desde la batería, con o sin contacto. En un relé es la entrada de corriente que se conmuta.', confianza: 'alta' },
  { id: '31', nombre: 'Masa', desc: 'Retorno a negativo de batería (masa, chasis).', confianza: 'alta' },
  { id: '31b', nombre: 'Masa conmutada', desc: 'Masa que pasa por un interruptor o módulo antes de llegar a masa.', confianza: 'alta' },
  { id: '49', nombre: 'Entrada del destellador', desc: 'Alimentación del relé de intermitentes.', confianza: 'alta' },
  { id: '49a', nombre: 'Salida del destellador', desc: 'Salida intermitente hacia el interruptor de señalizadores.', confianza: 'alta' },
  { id: '50', nombre: 'Mando de partida', desc: 'Señal de arranque hacia el solenoide (automático) del motor de partida.', confianza: 'alta' },
  { id: '53', nombre: 'Motor limpiaparabrisas', desc: 'Alimentación del motor del limpiaparabrisas (53a, 53b… son variantes de velocidad y retorno; 53e es el freno del motor, no las luces de freno).', confianza: 'alta' },
  { id: '54', nombre: 'Luces de freno', desc: 'Luces de freno (también en enchufes de remolque; 54g es antiniebla).', confianza: 'alta' },
  { id: '56', nombre: 'Focos principales', desc: 'Alimentación de los focos delanteros.', confianza: 'alta' },
  { id: '56a', nombre: 'Luz alta', desc: 'Luz alta (larga) y su testigo.', confianza: 'alta' },
  { id: '56b', nombre: 'Luz baja', desc: 'Luz baja (corta).', confianza: 'alta' },
  { id: '58', nombre: 'Luces de posición', desc: 'Luces de posición, traseras, de patente e iluminación de tablero.', confianza: 'alta' },
  { id: '61', nombre: 'Testigo de carga', desc: 'Señal del alternador hacia la luz testigo de carga.', confianza: 'alta' },
  { id: '75', nombre: 'Accesorios', desc: 'Positivo en posición de accesorios (radio, encendedor).', confianza: 'alta' },
  { id: '85', nombre: 'Bobina de relé (salida)', desc: 'Extremo de la bobina del relé, normalmente hacia masa.', confianza: 'alta', nota: 'En algunos circuitos 85 y 86 están al revés; en relés con diodo importa la polaridad.' },
  { id: '86', nombre: 'Bobina de relé (entrada)', desc: 'Extremo de la bobina del relé, normalmente hacia positivo.', confianza: 'alta', nota: 'En algunos circuitos 85 y 86 están al revés; en relés con diodo importa la polaridad.' },
  { id: '87', nombre: 'Salida del relé (normalmente abierta)', desc: 'Se conecta con 30 cuando la bobina está energizada.', confianza: 'alta' },
  { id: '87a', nombre: 'Salida del relé (normalmente cerrada)', desc: 'Conectada con 30 cuando la bobina NO está energizada.', confianza: 'alta' },
  { id: 'B+', nombre: 'Salida del alternador', desc: 'Salida de carga del alternador hacia el positivo de batería.', confianza: 'alta' },
  { id: 'D+', nombre: 'Excitación / testigo del alternador', desc: 'Positivo de excitación del alternador, ligado a la luz testigo de carga.', confianza: 'alta' },
  { id: 'DF', nombre: 'Campo del alternador', desc: 'Conexión del campo (rotor) hacia el regulador.', confianza: 'alta' },
  { id: 'L', nombre: 'Intermitente izquierdo', desc: 'Salida a los señalizadores izquierdos.', confianza: 'alta', nota: 'Ojo: en alternadores de marcas asiáticas, "L" es la luz testigo de carga, no el intermitente.' },
  { id: 'R', nombre: 'Intermitente derecho', desc: 'Salida a los señalizadores derechos.', confianza: 'alta' },
].map(b => ({ ...b, nivel: 'norma', fuente: FUENTES.din72552 }));

// ---------------------------------------------------------------------------
// Colores de cable. Cada sistema abrevia distinto; un cable de dos colores se
// escribe "base/franja" o "base-franja" (ej. R/B = rojo con franja negra).
export const COLORES_CABLE = [
  //  color            hex       IEC 60757  alemán (DIN)  japonés (Toyota y otros)
  { id: 'negro',       hex: '#1b1b1b', iec: 'BK', de: 'SW', jp: 'B' },
  { id: 'blanco',      hex: '#f4f4f4', iec: 'WH', de: 'WS', jp: 'W' },
  { id: 'rojo',        hex: '#d32f2f', iec: 'RD', de: 'RT', jp: 'R' },
  { id: 'verde',       hex: '#2e7d32', iec: 'GN', de: 'GN', jp: 'G' },
  { id: 'azul',        hex: '#1565c0', iec: 'BU', de: 'BL', jp: 'L' },
  { id: 'amarillo',    hex: '#fdd835', iec: 'YE', de: 'GE', jp: 'Y' },
  { id: 'café',        hex: '#6d4c41', iec: 'BN', de: 'BR', jp: 'BR' },
  { id: 'gris',        hex: '#9e9e9e', iec: 'GY', de: 'GR', jp: 'GR' },
  { id: 'naranjo',     hex: '#f57c00', iec: 'OG', de: 'OR', jp: 'O' },
  { id: 'violeta',     hex: '#7b1fa2', iec: 'VT', de: 'VI', jp: 'V' },
  { id: 'rosado',      hex: '#f48fb1', iec: 'PK', de: 'RS', jp: 'P' },
  { id: 'verde claro', hex: '#9ccc65', iec: null, de: null, jp: 'LG' },
  { id: 'celeste',     hex: '#4fc3f7', iec: null, de: null, jp: 'SB' },
].map(c => ({
  ...c,
  nivel: 'norma',
  fuente: FUENTES.iec60757 + ' (IEC) y abreviaturas de uso común (alemán, japonés)',
  confianza: 'alta',
  nota: 'Cada fabricante puede usar su propia abreviatura: siempre revisar la tabla de colores del manual o comprobar el color en el arnés. Los cables decoloran con el tiempo y el calor.',
}));

export const COLORES_NOTA = {
  nivel: 'norma', confianza: 'alta', fuente: FUENTES.general,
  texto: 'Ojo con la "L": en la nomenclatura japonesa es AZUL (porque B ya es negro). En la nomenclatura alemana "BL" es azul y en la IEC "BU" es azul. Un cable "G-Y" o "GN/YE" es verde con franja amarilla: el primer color es la base, el segundo la franja.',
};

// ---------------------------------------------------------------------------
// Fusibles de cuchilla (tipo ATO/ATC y mini): el color indica el amperaje.
// Los fusibles maxi y los de cartucho usan otros colores: no aplicar esta tabla.
export const FUSIBLES_CUCHILLA = [
  { amperes: 1,   color: 'negro',             hex: '#1b1b1b' },
  { amperes: 2,   color: 'gris',              hex: '#9e9e9e' },
  { amperes: 3,   color: 'violeta',           hex: '#7b1fa2' },
  { amperes: 4,   color: 'rosado',            hex: '#f48fb1' },
  { amperes: 5,   color: 'beige',             hex: '#d7b98e' },
  { amperes: 7.5, color: 'café',              hex: '#6d4c41' },
  { amperes: 10,  color: 'rojo',              hex: '#d32f2f' },
  { amperes: 15,  color: 'azul',              hex: '#1565c0' },
  { amperes: 20,  color: 'amarillo',          hex: '#fdd835' },
  { amperes: 25,  color: 'transparente o blanco', hex: '#eeeeee' },
  { amperes: 30,  color: 'verde',             hex: '#2e7d32' },
  { amperes: 35,  color: 'verde azulado',     hex: '#26a69a' },
  { amperes: 40,  color: 'naranjo',           hex: '#f57c00' },
].map(f => ({
  ...f,
  nivel: 'norma', fuente: FUENTES.iso8820, confianza: 'alta',
  nota: 'Válido para fusibles de cuchilla estándar y mini. Nunca reemplazar por uno de mayor amperaje: si se vuelve a quemar, hay un cortocircuito o un consumo excesivo que buscar.',
}));

export const TIPOS_FUSIBLE = [
  { id: 'cuchilla', nombre: 'Fusible de cuchilla estándar (ATO/ATC)', desc: 'El más común en cajas de fusibles antiguas y de motor.', confianza: 'alta' },
  { id: 'mini', nombre: 'Fusible mini', desc: 'Más pequeño que el estándar; mismo código de colores.', confianza: 'alta' },
  { id: 'microdos', nombre: 'Fusible micro2 / micro3', desc: 'Muy pequeños, usados en vehículos recientes; micro3 tiene tres patas y protege dos circuitos. Ambos son de 32 V; micro2 va de 3 a 30 A y micro3 de 3 a 15 A (hoja técnica Littelfuse).', confianza: 'alta' },
  { id: 'maxi', nombre: 'Fusible maxi', desc: 'Cuchilla grande para corrientes altas (20 a 120 A aprox.), en la caja del motor.', confianza: 'alta' },
  { id: 'cartucho', nombre: 'Fusible de cartucho (tipo J)', desc: 'Caja cuadrada con terminales hembra, para circuitos de alta corriente.', confianza: 'alta' },
  { id: 'eslabon', nombre: 'Eslabón fusible (fusible link)', desc: 'Tramo de cable más delgado que se funde ante una sobrecarga fuerte; protege circuitos principales.', confianza: 'alta' },
  { id: 'megafusible', nombre: 'Megafusible / fusible de banda', desc: 'Platina atornillada, para la salida principal de batería o del alternador.', confianza: 'alta' },
].map(t => ({ ...t, nivel: 'referencia', fuente: FUENTES.general }));

// ---------------------------------------------------------------------------
// Calibres: conversión AWG ↔ sección en mm² (ASTM B258). Los autos europeos y
// japoneses suelen indicar mm²; los estadounidenses, AWG.
// La capacidad de corriente de un cable depende del largo, la temperatura y
// cuántos van en el mismo mazo: aquí NO se da una tabla de amperes a propósito.
export const CALIBRES_AWG = [
  { awg: '22', mm2: 0.33 }, { awg: '20', mm2: 0.52 }, { awg: '18', mm2: 0.82 },
  { awg: '16', mm2: 1.31 }, { awg: '14', mm2: 2.08 }, { awg: '12', mm2: 3.31 },
  { awg: '10', mm2: 5.26 }, { awg: '8', mm2: 8.37 },  { awg: '6', mm2: 13.3 },
  { awg: '4', mm2: 21.2 },  { awg: '2', mm2: 33.6 },  { awg: '1/0', mm2: 53.5 },
].map(c => ({ ...c, nivel: 'norma', fuente: FUENTES.astmB258, confianza: 'alta' }));

export const SECCIONES_METRICAS = {
  valores: [0.35, 0.5, 0.75, 1, 1.5, 2.5, 4, 6, 10, 16, 25, 35, 50],
  nivel: 'referencia', fuente: FUENTES.general, confianza: 'alta',
  nota: 'Secciones habituales de cable automotriz en mm². Al reparar, usar la misma sección o una mayor, nunca menor.',
};

// ---------------------------------------------------------------------------
// Conector de diagnóstico OBD-II (16 pines). Obligatorio en autos a gasolina
// desde 1996 en EE. UU.; en otros mercados la fecha varía.
export const OBD2_PINES = [
  { pin: 2,  funcion: 'Bus SAE J1850 positivo (Ford PWM / GM VPW)', confianza: 'alta' },
  { pin: 4,  funcion: 'Masa de chasis', confianza: 'alta' },
  { pin: 5,  funcion: 'Masa de señal', confianza: 'alta' },
  { pin: 6,  funcion: 'CAN alto (ISO 15765-4)', confianza: 'alta' },
  { pin: 7,  funcion: 'Línea K (ISO 9141-2 / ISO 14230-4)', confianza: 'alta' },
  { pin: 10, funcion: 'Bus SAE J1850 negativo (solo Ford PWM)', confianza: 'alta' },
  { pin: 14, funcion: 'CAN bajo (ISO 15765-4)', confianza: 'alta' },
  { pin: 15, funcion: 'Línea L (ISO 9141-2 / ISO 14230-4)', confianza: 'alta' },
  { pin: 16, funcion: 'Positivo de batería permanente', confianza: 'alta' },
].map(p => ({ ...p, nivel: 'norma', fuente: FUENTES.j1962 }));

export const OBD2_NOTA = {
  nivel: 'norma', confianza: 'alta', fuente: FUENTES.j1962,
  texto: 'Los pines 1, 3, 8, 9, 11, 12 y 13 quedan a criterio del fabricante. Que un pin esté presente no significa que el auto use ese protocolo: la mayoría de los autos usan solo algunos.',
};
