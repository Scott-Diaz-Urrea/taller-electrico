// Pruebas de medición y valores de referencia generales (ver formato.js).
// Todo es para sistemas de 12 V. Son reglas prácticas: si el fabricante da un
// valor específico para el modelo, ese manda.
import { FUENTES } from './formato.js';

export const PRUEBAS = [
  {
    id: 'voltaje',
    nombre: 'Voltaje (respecto a masa)',
    comoSeHace: 'Multímetro en V de corriente continua. Punta negra en masa buena (o negativo de batería), punta roja en el punto a medir, con el circuito ACTIVADO.',
    paraQueSirve: 'Saber si la alimentación llega hasta un punto.',
    cuidado: 'Medir sin carga (componente desconectado) puede mostrar 12 V aunque haya una mala conexión: el voltaje "aparece" pero no soporta corriente. Por eso se complementa con caída de voltaje.',
    confianza: 'alta',
  },
  {
    id: 'caida_voltaje',
    nombre: 'Caída de voltaje',
    comoSeHace: 'Multímetro en V, una punta en cada extremo del tramo a revisar (por ejemplo, del borne positivo de batería al borne 30 del motor de partida), con el circuito TRABAJANDO.',
    paraQueSirve: 'Encontrar resistencias indeseadas (conexiones sulfatadas, cables dañados, masas malas) que una prueba de continuidad no detecta.',
    cuidado: 'Solo vale con corriente circulando: con el circuito apagado siempre marca cero.',
    confianza: 'alta',
  },
  {
    id: 'continuidad',
    nombre: 'Continuidad / resistencia',
    comoSeHace: 'Multímetro en ohms o continuidad, con el circuito SIN alimentación y el tramo desconectado en un extremo.',
    paraQueSirve: 'Seguir un cable de un punto a otro, o comprobar una bobina, un fusible o un filamento.',
    cuidado: 'Nunca medir ohms en un circuito energizado. Un solo hilo de cobre sano da continuidad aunque el cable esté casi cortado: no prueba que soporte corriente.',
    confianza: 'alta',
  },
  {
    id: 'corriente',
    nombre: 'Corriente (amperes)',
    comoSeHace: 'Pinza amperimétrica alrededor del cable (sin cortarlo), o multímetro en serie solo para corrientes bajas y respetando el fusible del instrumento.',
    paraQueSirve: 'Ver si un componente consume lo normal y medir consumos parásitos con el auto detenido.',
    cuidado: 'No poner el multímetro en serie en circuitos de alta corriente (partida, ventiladores): se quema su fusible o el instrumento.',
    confianza: 'alta',
  },
  {
    id: 'consumo_parasito',
    nombre: 'Consumo parásito (batería que se descarga)',
    comoSeHace: 'Pinza amperimétrica (o amperímetro en serie en el negativo) con todo apagado, puertas cerradas (o el sensor engañado) y esperando que los módulos "se duerman". Luego sacar fusibles uno a uno hasta ver qué circuito baja el consumo.',
    paraQueSirve: 'Encontrar qué circuito descarga la batería con el auto estacionado.',
    cuidado: 'Los módulos pueden tardar desde minutos hasta bastante más en dormirse según el auto, y abrir una puerta o desconectar la batería los despierta. El consumo aceptable depende del vehículo: usar el dato del fabricante si existe.',
    confianza: 'alta',
  },
].map(p => ({ ...p, nivel: 'referencia', fuente: FUENTES.general }));

// Estado de carga de una batería de plomo-ácido convencional según su voltaje
// en reposo (sin cargar ni descargar por varias horas), a unos 25 °C.
export const CARGA_BATERIA = {
  filas: [
    { voltios: '12,6 o más', carga: 'Aprox. 100 %' },
    { voltios: '12,4',       carga: 'Aprox. 75 %' },
    { voltios: '12,2',       carga: 'Aprox. 50 %' },
    { voltios: '12,0',       carga: 'Aprox. 25 %' },
    { voltios: '11,9 o menos', carga: 'Descargada' },
  ],
  nivel: 'referencia', fuente: FUENTES.general, confianza: 'alta',
  nota: 'Las baterías AGM y EFB tienen valores algo más altos. Medir justo después de cargar o de manejar da un valor engañosamente alto: esperar o encender las luces un minuto para quitar la "carga superficial".',
};

export const VALORES_REFERENCIA = [
  {
    id: 'voltaje_carga',
    nombre: 'Voltaje de carga con el motor en marcha',
    valor: 'Aprox. 13,5 a 14,8 V (en ralentí, sin consumos: cerca de 13,8 a 14,2 V)',
    nota: 'Más alto con frío y más bajo con calor. Sobre 15 V indica sobrecarga (regulador). Con carga inteligente (controlada por el computador) el voltaje varía a propósito: revisar el sistema del auto antes de diagnosticar. Manda siempre el valor del fabricante del vehículo.',
    confianza: 'alta',
    refs: ['https://www.densoautoparts.com/charging-system-diagnosis', 'https://www.delphiautoparts.com/apac/mom/how-to/article/how-to-assess-the-serviceability-of-an-alternator', 'https://www.autozone.com/diy/alternator/how-to-test-the-alternator-and-charging-system'],
  },
  {
    id: 'voltaje_partida',
    nombre: 'Voltaje mínimo de batería durante la partida',
    valor: 'No debería bajar de 9,6 V (a unos 21 °C); en frío el mínimo baja (unos 8,5 V a −18 °C)',
    nota: 'Es el mismo umbral de la prueba de carga (la mitad de los CCA por 15 segundos). Solo vale con la batería cargada (12,4 V o más en reposo). Muchas guías consideran sano quedar sobre 10 V. Un valor menor indica batería débil, mala conexión o un motor de partida que consume de más.',
    confianza: 'alta',
    refs: ['https://www.boschautoparts.com/documents/647135/1488079/Starting%20Systems.pdf', 'https://www.densoautoparts.com/?p=238955'],
  },
  {
    id: 'caida_conexion',
    nombre: 'Caída de voltaje en una conexión o interruptor',
    valor: 'Idealmente 0,1 V o menos; más de 0,2 V se repara',
    nota: 'Medida con el circuito funcionando (con corriente pasando). Los fabricantes pueden dar sus propios límites por punto.',
    confianza: 'alta',
    refs: ['https://www.fluke.com/en-us/learn/blog/digital-multimeters/how-to-check-starter-circuit-voltage-drop-with-a-multimeter', 'https://www.aa1car.com/library/voltage_drop_testing.htm'],
  },
  {
    id: 'caida_cables_partida',
    nombre: 'Caída de voltaje en los cables de partida (dando partida)',
    valor: 'Lado positivo completo: 0,5 V como meta (las fuentes aceptan hasta 0,6 a 0,8 V). Lado de masa: 0,2 V o menos',
    nota: 'Las fuentes no coinciden en un único total: se muestra el rango. Si el fabricante del vehículo da su valor, usar ese.',
    confianza: 'alta',
    refs: ['https://www.fluke.com/en-us/learn/blog/digital-multimeters/how-to-check-starter-circuit-voltage-drop-with-a-multimeter', 'https://www.hagerty.com/media/?p=3795'],
  },
  {
    id: 'can_terminacion',
    nombre: 'Resistencia entre CAN alto y CAN bajo (pines 6 y 14 del OBD-II)',
    valor: 'Aprox. 60 Ω',
    nota: 'Medida con la batería desconectada. Son dos resistencias de 120 Ω en paralelo en los extremos de la red; unos 120 Ω indica que falta una, y casi 0 Ω indica cables en corto. Solo aplica a la red CAN de alta velocidad que llega al conector.',
    confianza: 'alta',
  },
  {
    id: 'rele_bobina',
    nombre: 'Resistencia de la bobina de un relé de 12 V común',
    valor: 'Del orden de 85 a 120 Ω (hay modelos fuera de ese rango)',
    nota: 'Hojas técnicas: Hella mini 90 Ω, TE 85 y 119 Ω; algunos llegan a 250 Ω. Lo exacto está en la hoja del relé. Infinito = bobina cortada; cerca de 0 = bobina en corto.',
    confianza: 'alta',
    refs: ['https://www.hella.com/resources-soe/assets/documents/2263-Kurz-Info-Minirelais-Mikrorelais-Hochleistungsrelais-FORVIA-HELLA-EN.pdf'],
  },
  // Sensores del motor (2026-12-18, pedido del usuario: rangos típicos para mostrar junto a
  // los diagramas del auto). Son de diseño general, no del modelo: van marcados como típicos.
  {
    id: 'referencia_5v',
    nombre: 'Voltaje de referencia de los sensores (cable de alimentación del sensor)',
    valor: 'Muy cerca de 5 V, con contacto puesto',
    nota: 'Lo entrega el computador a sensores como el del acelerador (TPS/APP) o el de presión (MAP). Si falta, revisar el cable y el computador: un sensor en corto puede botar la referencia de varios sensores a la vez.',
    confianza: 'alta',
    refs: ['https://www.aa1car.com/library/tps_sensors.htm', 'https://www.aa1car.com/library/map_sensors.htm'],
  },
  {
    id: 'tps',
    nombre: 'Señal del sensor de posición de mariposa (TPS), tipo analógico',
    valor: 'Desde aprox. 1 V o menos con mariposa cerrada, subiendo parejo hasta cerca de 5 V a fondo',
    nota: 'Lo importante es que suba sin saltos: mover lento entre 0 y 20 % y ver que no caiga de golpe. Los pedales electrónicos usan dos señales y algunos sensores son digitales: ahí mandan los valores del fabricante.',
    confianza: 'alta',
    refs: ['https://www.aa1car.com/library/tps_sensors.htm'],
  },
  {
    id: 'map',
    nombre: 'Señal del sensor de presión del múltiple (MAP), tipo analógico',
    valor: 'Aprox. 1 a 2 V en ralentí (mucho vacío) y 4,5 a 5 V acelerando a fondo',
    nota: 'Con contacto y motor apagado marca la presión atmosférica (voltaje alto). Algunos Ford usan MAP digital: se mide en Hz (unos 100 Hz o menos en ralentí, 150 Hz o más a fondo).',
    confianza: 'alta',
    refs: ['https://www.aa1car.com/library/map_sensors.htm'],
  },
  {
    id: 'sonda_o2',
    nombre: 'Señal de la sonda lambda de zirconio (banda angosta)',
    valor: 'Oscila entre aprox. 0,1 V (pobre) y 0,9 V (rica), cruzando 0,45 V varias veces por segundo',
    nota: 'Solo con motor caliente y la sonda a temperatura (lazo cerrado). Una señal lenta o plana indica sonda, calefactor o cableado. Las sondas de banda ancha (A/F) funcionan distinto: no aplicar este rango.',
    confianza: 'alta',
    refs: ['https://fluke.com/en-in/learn/blog/digital-multimeters/how-to-monitor-oxygen-sensor-voltage-with-a-multimeter'],
  },
  {
    id: 'inyector_resistencia',
    nombre: 'Resistencia de la bobina de un inyector de gasolina',
    valor: 'Alta impedancia: 12 a 16 Ω. Baja impedancia: 1 a 4 Ω',
    nota: 'Medir desconectado. Comparar entre inyectores del mismo motor: uno muy distinto a los demás es sospechoso. Los inyectores diésel y de inyección directa tienen valores propios.',
    confianza: 'alta',
    refs: ['https://www.fluke.com/en-gb/learn/blog/digital-multimeters/how-to-measure-fuel-injector-pulse-width-and-resistance-with-a-multimeter'],
  },
].map(v => ({ ...v, nivel: 'referencia', fuente: v.refs ? FUENTES.tecnica : FUENTES.general }));

// Con qué sistemas de un diagrama se muestra cada valor (palabras sin tildes, en minúsculas).
export const VALORES_POR_SISTEMA = {
  voltaje_carga: ['carga', 'partida', 'arranque', 'alternador', 'bateria'],
  voltaje_partida: ['partida', 'arranque', 'bateria'],
  caida_cables_partida: ['partida', 'arranque', 'masa'],
  caida_conexion: ['*'],
  can_terminacion: ['can', 'redes', 'red de datos', 'comunicacion'],
  rele_bobina: ['*'],
  referencia_5v: ['motor', 'ecu', 'computador', 'acelerador', 'inyeccion', 'sensor'],
  tps: ['motor', 'ecu', 'computador', 'acelerador', 'inyeccion'],
  map: ['motor', 'ecu', 'computador', 'inyeccion'],
  sonda_o2: ['motor', 'ecu', 'computador', 'inyeccion', 'emisiones'],
  inyector_resistencia: ['motor', 'ecu', 'computador', 'inyeccion', 'combustible'],
};
