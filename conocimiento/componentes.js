// Catálogo general de componentes eléctricos del vehículo (ver formato.js).
// Describe QUÉ es cada tipo de componente y CÓMO se prueba en general; los
// valores exactos de un modelo concreto se levantan en el auto.
import { FUENTES } from './formato.js';

// pines: nombres de pines genéricos que la app usa al dibujar el componente.
export const COMPONENTES = [
  {
    id: 'bateria', nombre: 'Batería', categoria: 'alimentacion', pines: ['+', '-'],
    desc: 'Guarda energía y alimenta todo con el motor apagado; entrega la corriente alta del arranque.',
    comoProbar: [
      'Voltaje en reposo (motor apagado, sin consumos, idealmente tras varias horas): ver tabla de carga de batería.',
      'Prueba de carga o de arranque: el voltaje no debe caer demasiado al dar partida.',
      'Revisar bornes sulfatados o sueltos: una mala conexión se comporta como batería baja.',
    ],
    fallasTipicas: ['Batería descargada o con celda muerta', 'Bornes sulfatados o flojos', 'Consumo parásito que la descarga con el auto detenido'],
    confianza: 'alta',
  },
  {
    id: 'fusible', nombre: 'Fusible', categoria: 'proteccion', pines: ['entrada', 'salida'],
    desc: 'Se corta cuando pasa más corriente de la que soporta, para proteger el cableado.',
    comoProbar: [
      'Con el circuito energizado: medir voltaje en ambos lados del fusible respecto a masa; deben ser iguales.',
      'Fuera del circuito: continuidad casi cero ohms entre sus patas.',
      'La mirada no basta: un fusible puede verse sano y estar cortado en la soldadura de la pata.',
    ],
    fallasTipicas: ['Quemado por cortocircuito o consumo excesivo', 'Pata con falso contacto en la caja', 'Corrosión en el portafusible'],
    confianza: 'alta',
  },
  {
    id: 'rele', nombre: 'Relé', categoria: 'control', pines: ['30', '85', '86', '87', '87a'],
    desc: 'Interruptor accionado por un electroimán: una corriente pequeña en la bobina (85-86) conecta una corriente grande (30-87).',
    comoProbar: [
      'Bobina (85-86): resistencia de unas decenas de ohms; abierta (infinito) = bobina cortada.',
      'Aplicar 12 V a la bobina: debe hacer clic y quedar continuidad entre 30 y 87.',
      'Mejor prueba: con el relé en su base, medir voltaje en 87 cuando se activa; un contacto quemado puede dar continuidad pero no soportar la corriente.',
    ],
    fallasTipicas: ['Bobina cortada', 'Contactos quemados o pegados', 'Terminales sueltos en la base'],
    nota: 'Algunos relés traen diodo o resistencia en la bobina: ahí importa la polaridad de 85 y 86. Hay relés de 4 patas (sin 87a).',
    confianza: 'alta',
  },
  {
    id: 'interruptor', nombre: 'Interruptor', categoria: 'control', pines: ['entrada', 'salida'],
    desc: 'Abre o cierra un circuito a mano o por un mecanismo (pedal, puerta, palanca).',
    comoProbar: [
      'Voltaje de entrada con respecto a masa.',
      'Accionarlo y medir voltaje de salida; caída entre entrada y salida casi nula con el circuito trabajando.',
      'Fuera del circuito: continuidad en una posición y circuito abierto en la otra.',
    ],
    fallasTipicas: ['Contactos gastados o sulfatados', 'Mal ajustado (ej. interruptor de freno)', 'Conector con falso contacto'],
    confianza: 'alta',
  },
  {
    id: 'conmutador', nombre: 'Conmutador', categoria: 'control', pines: ['C', '1', '2'],
    desc: 'Interruptor de dos posiciones: une el borne común (C) con la salida 1 o con la salida 2. Así funcionan el botón de alzavidrios, el cambio de luces bajas y altas y la palanca de intermitentes.',
    comoProbar: [
      'Fuera del circuito: continuidad entre C y la salida que corresponde a cada posición, y circuito abierto con la otra.',
      'En el circuito: accionarlo y medir voltaje en la salida que debería quedar energizada.',
      'Algunos tienen una posición central en que C no queda unido a ninguna salida (palanca de intermitentes).',
    ],
    fallasTipicas: ['Contactos gastados o sulfatados', 'Funciona en una posición y en la otra no', 'Conector con falso contacto'],
    confianza: 'alta',
  },
  {
    id: 'ampolleta', nombre: 'Ampolleta', categoria: 'carga', pines: ['+', '-'],
    desc: 'Filamento que se calienta y da luz. Las de doble filamento (posición y freno) tienen tres contactos.',
    comoProbar: [
      'Continuidad del filamento (baja resistencia en frío).',
      'En el portalámparas: voltaje entre positivo y masa con el circuito activado.',
    ],
    fallasTipicas: ['Filamento cortado', 'Portalámparas sulfatado', 'Masa deficiente (luz débil o que prende otra luz)'],
    confianza: 'alta',
  },
  {
    id: 'led', nombre: 'Luz LED', categoria: 'carga', pines: ['+', '-'],
    desc: 'Diodo que emite luz; tiene polaridad y muchas veces trae su propio circuito interno.',
    comoProbar: [
      'Verificar alimentación y masa en el conector.',
      'No se prueba como una ampolleta: el multímetro en continuidad no siempre la enciende.',
    ],
    fallasTipicas: ['Módulo LED interno dañado', 'Polaridad invertida', 'Alerta de ampolleta quemada si se reemplaza una ampolleta por LED'],
    confianza: 'alta',
  },
  {
    id: 'motor', nombre: 'Motor eléctrico', categoria: 'carga', pines: ['+', '-'],
    desc: 'Convierte electricidad en giro: ventiladores, limpiaparabrisas, alzavidrios, bomba de combustible.',
    comoProbar: [
      'Alimentación y masa en el conector con el circuito activado.',
      'Si hay voltaje y masa pero no gira: motor dañado o trabado.',
      'Consumo con pinza amperimétrica: un motor gastado consume más de lo normal.',
    ],
    fallasTipicas: ['Carbones gastados', 'Bobinado cortado', 'Trabado mecánicamente (consume mucho y quema fusibles)'],
    confianza: 'alta',
  },
  {
    id: 'solenoide', nombre: 'Solenoide', categoria: 'carga', pines: ['+', '-'],
    desc: 'Bobina que mueve un núcleo: automático de partida, inyectores, válvulas, seguros eléctricos.',
    comoProbar: ['Resistencia de la bobina (según especificación del fabricante).', 'Voltaje en el conector al activarlo.'],
    fallasTipicas: ['Bobina cortada', 'Núcleo trabado'],
    confianza: 'alta',
  },
  {
    id: 'motor_partida', nombre: 'Motor de partida', categoria: 'carga', pines: ['30', '50', 'masa'],
    desc: 'Motor de alta corriente que gira el motor para arrancar. Su automático (solenoide) recibe la señal 50 y conecta el positivo 30 al motor.',
    comoProbar: [
      'Voltaje en el borne 50 al dar partida.',
      'Voltaje en el borne 30 al dar partida (no debe caer mucho respecto a la batería).',
      'Caída de voltaje en el cable positivo y en la masa mientras se da partida.',
    ],
    fallasTipicas: ['Automático con contactos gastados (hace clic y no gira)', 'Carbones o bujes gastados', 'Mala masa del motor o caja'],
    confianza: 'alta',
  },
  {
    id: 'alternador', nombre: 'Alternador', categoria: 'alimentacion', pines: ['B+', 'D+', 'masa'],
    desc: 'Genera electricidad con el motor en marcha para cargar la batería y alimentar los consumos. El regulador controla el voltaje.',
    comoProbar: [
      'Voltaje de batería con el motor en marcha (ver valores de carga).',
      'Repetir con consumos encendidos (luces, ventilador, desempañador).',
      'Caída de voltaje entre B+ del alternador y el positivo de batería con carga.',
    ],
    fallasTipicas: ['Regulador dañado (carga de más o de menos)', 'Diodos dañados (consumo o ruido)', 'Carbones gastados', 'Correa floja'],
    nota: 'En muchos autos recientes el computador controla la carga y el voltaje varía a propósito (carga inteligente): no confundir con una falla.',
    confianza: 'alta',
  },
  {
    id: 'bocina', nombre: 'Bocina', categoria: 'carga', pines: ['+', '-'],
    desc: 'Membrana que vibra con un electroimán.',
    comoProbar: ['Voltaje y masa en el conector al presionar el botón.', 'Probarla directo a batería con cables con fusible.'],
    fallasTipicas: ['Bocina dañada o con agua', 'Contacto de la bocina en el volante (cinta del airbag)', 'Relé'],
    confianza: 'alta',
  },
  {
    id: 'sensor_temperatura', nombre: 'Sensor de temperatura (NTC)', categoria: 'sensor', pines: ['señal', 'masa'],
    desc: 'Resistencia que baja a medida que sube la temperatura (NTC). El computador le manda una referencia y lee el voltaje.',
    comoProbar: [
      'Resistencia en frío y en caliente: debe bajar al calentarse.',
      'Comparar con la tabla de resistencia del fabricante.',
      'Con el conector puesto: voltaje de señal que cambia con la temperatura.',
    ],
    fallasTipicas: ['Sensor cortado (lectura de temperatura muy baja)', 'Sensor en corto (lectura muy alta)', 'Conector sulfatado'],
    confianza: 'alta',
  },
  {
    id: 'modulo', nombre: 'Módulo electrónico (ECU, BCM…)', categoria: 'control', pines: ['alimentación', 'masa', 'entradas', 'salidas', 'red'],
    desc: 'Computador que lee sensores e interruptores y controla actuadores. Puede comunicarse con otros módulos por red (CAN, LIN).',
    comoProbar: [
      'Antes de culparlo: revisar todas sus alimentaciones, masas y la red.',
      'Leer códigos de falla y datos en vivo con el escáner.',
      'Comprobar si la orden de salida llega (o el módulo ve la entrada) con el escáner o midiendo.',
    ],
    fallasTipicas: ['Falta de alimentación o masa del módulo', 'Agua o corrosión', 'Falla interna (menos frecuente de lo que se cree)'],
    confianza: 'alta',
  },
  {
    id: 'diodo', nombre: 'Diodo', categoria: 'proteccion', pines: ['ánodo', 'cátodo'],
    desc: 'Deja pasar la corriente en un solo sentido. Se usa para aislar circuitos o absorber el pico de una bobina.',
    comoProbar: ['Multímetro en prueba de diodo: conduce en un sentido (unos 0,5 a 0,7 V) y no en el otro.'],
    fallasTipicas: ['En corto (conduce en ambos sentidos)', 'Abierto (no conduce)'],
    confianza: 'alta',
  },
  {
    id: 'masa', nombre: 'Punto de masa', categoria: 'conexion', pines: ['masa'],
    desc: 'Unión de cables o terminal atornillado a la carrocería o al motor, que cierra el circuito hacia el negativo.',
    comoProbar: ['Caída de voltaje entre el punto de masa y el negativo de batería con el circuito trabajando.', 'Revisar tornillo, óxido y pintura bajo el terminal.'],
    fallasTipicas: ['Óxido o pintura bajo el terminal', 'Tornillo suelto', 'Masa compartida que afecta a varios circuitos a la vez'],
    confianza: 'alta',
  },
  {
    id: 'empalme', nombre: 'Empalme', categoria: 'conexion', pines: ['entradas', 'salidas'],
    desc: 'Unión de varios cables dentro del arnés. Si falla, afecta a todos los cables que pasan por él.',
    comoProbar: ['Caída de voltaje o continuidad entre los cables que entran y salen.'],
    fallasTipicas: ['Corrosión por humedad', 'Soldadura o engarce suelto'],
    confianza: 'alta',
  },
  {
    id: 'conector', nombre: 'Conector', categoria: 'conexion', pines: ['1..n'],
    desc: 'Une partes del arnés o un componente con el arnés. Cada cavidad lleva un número.',
    comoProbar: [
      'Revisar que el terminal hembra apriete el macho (prueba de tensión de terminal).',
      'Buscar pines empujados hacia atrás, corrosión y sellos dañados.',
      'Medir por detrás del conector sin dañar los sellos.',
    ],
    fallasTipicas: ['Terminal abierto o flojo', 'Corrosión', 'Pin retraído (no hace contacto aunque el conector esté puesto)'],
    confianza: 'alta',
  },
].map(c => ({ ...c, nivel: 'referencia', fuente: FUENTES.general }));

export const CATEGORIAS = {
  alimentacion: 'Alimentación',
  proteccion: 'Protección',
  control: 'Control',
  carga: 'Consumo (carga)',
  sensor: 'Sensor',
  conexion: 'Conexión',
};
