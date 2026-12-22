// Códigos de falla OBD2: qué significa cada uno y por dónde empezar a revisar.
// El significado sale de datos/obd2.json (OBDex, datos CC0, https://github.com/foerbsnavi/OBDex),
// traducido con herramientas/obd2/. Las causas frecuentes de CAUSAS resumen las de esa misma base.
// Los códigos propios de cada marca (P1xxx, B1xxx, C1xxx, U1xxx…) NO tienen un significado único:
// la app explica la estructura y lo dice, nunca inventa el texto.

let DATOS = null;
export async function cargarCodigos() {
  if (DATOS) return DATOS;
  const r = await fetch('datos/obd2.json');
  if (!r.ok) throw new Error('No se pudo cargar la lista de códigos. Revisa la conexión.');
  return (DATOS = await r.json());
}

const SISTEMA = { P: 'Motor y transmisión', B: 'Carrocería', C: 'Chasis (frenos, dirección, suspensión)', U: 'Comunicación entre módulos' };
const GRUPO_P = { 0: 'Aire, combustible y emisiones', 1: 'Aire y combustible', 2: 'Inyección', 3: 'Encendido', 4: 'Control de emisiones', 5: 'Velocidad, ralentí y entradas auxiliares', 6: 'Computador y sus salidas', 7: 'Transmisión', 8: 'Transmisión', 9: 'Transmisión' };

// Regla de numeración SAE J2012 / ISO 15031-6: el segundo carácter dice quién define el código.
export function estructura(c) {
  const [l, d, g] = c;
  const generico = d === '0' || (l === 'P' && d === '2') || (l === 'P' && d === '3' && /[4-9A-F]/.test(g)) || (l === 'U' && d === '3');
  return { generico, sistema: SISTEMA[l], grupo: l === 'P' && d === '0' ? GRUPO_P[g] || '' : '' };
}

// Saca todos los códigos que haya en un texto: "P0171, p 0300 y u0100" -> [P0171, P0300, U0100]
export const leerCodigos = t => [...new Set([...String(t || '').toUpperCase().matchAll(/(?<![A-Z0-9])([PBCU])[\s-]?([0-3][0-9A-F]{3})(?![A-Z0-9])/g)].map(m => m[1] + m[2]))];

// Lo mismo, pero con un texto leído de una foto, donde el lector confunde letras y números (O por 0, S por 5…).
// Devuelve [{ codigo, duda }]: hay duda si hubo que corregir algo o si el código genérico no existe en la lista.
const PARECIDOS = { O: '0', Q: '0', I: '1', L: '1', '|': '1', '!': '1', S: '5', Z: '2', G: '6', T: '7' };
export function codigosDeFoto(t) {
  const r = new Map();
  for (const m of String(t || '').toUpperCase().matchAll(/(?<![A-Z0-9])([PBCUFV])[ ]?([0-3OQDILZ|!][0-9A-FOQILSZGT|!]{3})(?![A-Z0-9|!])/g)) {
    const cifras = (m[2].match(/\d/g) || []).length;
    if (!cifras || ('FV'.includes(m[1]) && cifras < 3)) continue; // palabras sueltas como "CODES"
    const l = { F: 'P', V: 'U' }[m[1]] || m[1], n = [...m[2]].map((x, i) => (i === 0 && x === 'D' ? '0' : PARECIDOS[x] || x)).join('');
    const codigo = l + n, limpio = codigo === m[1] + m[2], e = estructura(codigo);
    const duda = !limpio || (e.generico && !!DATOS && !DATOS.codigos[codigo]);
    r.set(codigo, r.has(codigo) ? r.get(codigo) && duda : duda);
  }
  return [...r].map(([codigo, duda]) => ({ codigo, duda }));
}

export function obtenerCodigo(c) {
  const d = DATOS?.codigos[c], e = estructura(c);
  return { codigo: c, ...e, titulo: d ? d[0] : '', luz: !!(d && d[1] & 1), limitado: !!(d && d[1] & 2), ingles: !!(d && d[1] & 4), relacionados: d && d[2] ? d[2].split(' ').filter(x => DATOS.codigos[x]) : [], causas: e.generico ? causasDe(c) : [], revisar: d ? revisarPor(c, d[0]) : null, circuito: d ? circuitoDe(c) : '' };
}

const norm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const CON = { bencina: 'combustible', radiador: 'electroventilador', ventilador: 'electroventilador', oxigeno: 'oxigeno', lambda: 'oxigeno', vvt: 'arbol de levas', motor: 'motor', ckp: 'ciguenal', cmp: 'arbol de levas', maf: 'flujo de aire', map: 'map', tps: 'mariposa', ect: 'temperatura del refrigerante', iat: 'temperatura del aire', misfire: 'encendido', partida: 'arranque', alternador: 'alternador', bujia: 'encendido' };
let PLANO = null;
// Palabras: todas deben estar en el título. Parte de un código ("P01"): los que empiezan así.
export function buscarCodigos(q) {
  const crudo = String(q || '').trim().toUpperCase().replace(/[\s-]/g, '');
  const todos = Object.keys(DATOS.codigos);
  if (/^[PBCU][0-3][0-9A-F]{0,2}$/.test(crudo)) return todos.filter(c => c.startsWith(crudo));
  PLANO ||= todos.map(c => [c, norm(DATOS.codigos[c][0]), CAUSAS_DE[c] ? 0 : c[1] === '0' ? 1 : 2]);
  const ps = norm(q).split(/[^a-z0-9]+/).filter(x => x.length > 1 && !['de', 'del', 'la', 'el', 'los', 'las', 'en', 'con', 'sensor', 'codigo', 'falla'].includes(x));
  if (!ps.length) return [];
  return PLANO.filter(([, t]) => ps.every(p => (p.length < 4 ? (' ' + t).split(/[^a-z0-9]+/).includes(p) : t.includes(p)) || (CON[p] && t.includes(CON[p])))).sort((a, b) => a[2] - b[2]).map(x => x[0]);
}

// Circuito de la app que sirve para seguir revisando.
// El orden importa: gana la primera regla que calza.
const CIRC = [
  [/^P(0562|0563|062[0-6]|065A|250[34])$/, 'carga'], [/^P(048[0-5]|069[1-6])$/, 'electroventilador'], [/^P(023[0-3]|062[7-9])$/, 'bomba_combustible'],
  [/^P(020[0-9A-C]|02(6[1-9A-F]|[78][0-9A-F]|9[0-6]))$/, 'inyectores'], [/^P(038[0-4]|067[0-9])$/, 'precalentamiento'], [/^P(061[5-7]|0512)$/, 'partida'], [/^P(053[0-4]|064[5-8])$/, 'aire_acondicionado'],
  [/^(P057[1-3]|P0504|C004[01])$/, 'luces_freno'],
  [/^P(030[0-9A-C]|035[0-9A-C]|036[0-2]|230[0-9]|231[0-9])$/, 'encendido'],
  [/^P(013[0-9]|014[0-9]|015[0-9]|016[0-7]|003[0-9]|005[0-9]|006[0-4]|219[5-9]|227[0-9])$/, 'sonda_oxigeno'],
  [/^P(011[0-9]|012[5-8]|009[5-9]|018[0-9]|019[5-9])$/, 'sensor_temperatura'],
  [/^P(010[0-9]|012[0-4]|022[0-9]|019[0-4]|033[5-9]|034[0-9]|036[5-9]|039[0-4]|046[0-4]|050[0-3]|052[0-4]|064[1-4]|065[1-4]|069[7-9]|212[0-9]|213[0-9]|214[01])$/, 'sensor_5v'],
  [/^P(056[01]|060[0-9A-F]|068[5-9]|0690)$/, 'alimentacion_ecu'],
  [/^P(055[5-9]|258[A-D])$/, 'bomba_vacio'], [/^P07(0[0-25-9]|[1-9][0-9A-F])$/, 'caja_automatica'],
  [/^P260[0-3]$/, 'bomba_agua'], [/^C00[0-4]/, 'abs'], [/^B00/, 'airbag'], [/^U0/, 'red_can'],
];
export const circuitoDe = c => (CIRC.find(([r]) => r.test(c)) || [])[1] || '';
// Códigos que llevan a un circuito, primero los que tienen causas escritas.
export const codigosDeCircuito = id => Object.keys(DATOS?.codigos || {}).filter(c => circuitoDe(c) === id).sort((a, b) => !CAUSAS_DE[a] - !CAUSAS_DE[b] || a.localeCompare(b));

// Qué medir según el tipo de falla que informa el código. Son pruebas eléctricas generales.
const TIPOS = [
  [/sin comunicacion|fuera de servicio|^red |red can/, 'Es una falla de comunicación: el módulo no responde o la red está interrumpida.', ['Mide la batería: con menos de 12 V en reposo aparecen códigos de comunicación falsos.', 'Revisa fusibles, alimentación y masa del módulo que no responde antes de culpar al módulo.', 'Con el contacto cortado y la batería desconectada, mide resistencia entre los pines 6 y 14 del conector OBD: cerca de 60 Ω si la red CAN llega a esos pines y está completa; cerca de 120 Ω indica que falta una resistencia de término o hay un cable cortado.', 'Busca agua, corrosión o pines sueltos en los conectores.']],
  [/envia datos no validos/, 'Un módulo recibe de otro un dato que no puede usar. El problema suele estar en el módulo o sensor que envía el dato.', ['Lee los códigos de todos los módulos y repara primero los del módulo nombrado.', 'Comprueba el voltaje de batería y las masas.']],
  [/software|calibracion|aprendizaje|datos incompatibles/, 'Es una falla de programación, ajuste o adaptación, no de un cable.', ['Pregunta si se cambió o programó un módulo o una pieza hace poco.', 'Necesita un escáner con funciones de la marca para adaptar o programar.']],
  [/no concuerdan/, 'Dos sensores que deberían coincidir entregan lecturas distintas.', ['Compara ambas lecturas en el escáner y busca cuál es la que no tiene sentido.', 'Revisa la referencia de 5 V y la masa común de los dos sensores.', 'Si uno de los datos viene de una pieza mecánica, comprueba que esté bien montada.']],
  [/voltaje bajo en el circuito de mando/, 'El computador ve voltaje bajo en el cable con que maneja el componente.', ['Con el componente desconectado, comprueba que le llegue alimentación: revisa fusible y relé.', 'Busca el cable de mando en corto a masa.', 'Mide la resistencia de la bobina del componente y compárala con el dato del fabricante.']],
  [/voltaje alto en el circuito de mando/, 'El computador ve voltaje alto en el cable con que maneja el componente.', ['Busca el cable de mando en corto a positivo.', 'Mide la resistencia de la bobina: si está en corto, la corriente es excesiva.', 'Revisa el conector por pines doblados o con humedad.']],
  [/voltaje bajo/, 'La señal está por debajo de lo que el computador acepta.', ['Busca el cable de señal en corto a masa, sobre todo donde roza con metal.', 'Comprueba que llegue la alimentación del sensor (5 V en la mayoría).', 'Desconecta el sensor: si la lectura del escáner cambia, el cableado responde y hay que sospechar del sensor.']],
  [/voltaje alto/, 'La señal está por sobre lo que el computador acepta.', ['Revisa primero el conector: suelto, sulfatado o desconectado.', 'Mide la masa del sensor: una masa cortada levanta la señal.', 'Busca el cable de señal cortado o en corto a positivo.']],
  [/intermitente|erratic/, 'La falla aparece y desaparece.', ['Mueve el arnés y los conectores mientras miras el dato en vivo en el escáner.', 'Revisa pines flojos, corrosión y cables que rozan o pasan cerca del escape.', 'Prueba en frío y en caliente.']],
  [/circuito abierto|circuito de mando abierto|circuito de mando en corto|falla en el circuito|falla electrica|resistencia fuera/, 'Es una falla eléctrica del componente, de su conector o de su cableado.', ['Revisa el conector: pines flojos, humedad, sulfato.', 'Comprueba alimentación, masa y fusible del componente.', 'Mide continuidad del cable entre el componente y el computador, con ambos desconectados.', 'Recién entonces cambia el componente.']],
  [/fuera de rango|incoherente|no funciona como debe|mal funcionamiento/, 'La señal llega, pero no corresponde con lo que el computador calcula.', ['Mira el dato en vivo en el escáner y compáralo con la situación real.', 'Descarta causas mecánicas: fugas de aire, suciedad, piezas pegadas.', 'Mide caída de voltaje en la alimentación y la masa del sensor.']],
  [/se queda|no se activa|no se desactiva|pegad/, 'El componente no se mueve o no responde a la orden.', ['Actívalo con el escáner o con alimentación directa, si el componente lo permite, y escucha si se mueve.', 'Comprueba alimentación, masa y mando con el circuito trabajando.', 'Revisa suciedad, carbón o traba mecánica.']],
];
function revisarPor(c, titulo) {
  const t = norm(titulo), r = TIPOS.find(([rx]) => rx.test(t));
  const airbag = c[0] === 'B' && /airbag|pretensor|cinturon|impacto|air ?bag|deployment|restraint|pretensioner|squib/.test(t);
  return { airbag, texto: r && !airbag ? r[1] : '', pasos: r && !airbag ? r[2] : [] };
}

// Causas frecuentes, de más a menos probable.
const CAUSAS = [
  ['P0010 P0020 P0013 P0023', 'Conector o cable de la válvula de control de aceite (VVT)|Bobina de la válvula abierta o en corto|Salida del computador'],
  ['P0011 P0021 P0012 P0022 P0014 P0024 P0015 P0025', 'Aceite bajo, viejo o de viscosidad equivocada|Filtro o válvula de control de aceite (VVT) tapada o pegada|Variador del árbol de levas gastado|Cadena de distribución gastada o mal puesta'],
  ['P0016 P0017 P0018 P0019', 'Cadena estirada, o correa o cadena corrida un diente|Variador del árbol de levas o su válvula pegados|Distribución mal armada en una reparación|Señal del sensor de cigüeñal o de levas'],
  ['P0030 P0036 P0050 P0056 P0031 P0032 P0037 P0038 P0051 P0052 P0135 P0141 P0155 P0161', 'Calefactor del sensor de oxígeno quemado|Cable cortado o rozado cerca del escape|Conector sulfatado|Fusible o relé del calefactor'],
  ['P0087', 'Baja presión de alimentación: bomba del estanque, filtro tapado o poco combustible|Bomba de alta presión gastada|Válvula reguladora pegada|Fuga o retorno excesivo de inyectores'],
  ['P0100 P0101 P0102 P0103', 'Conector del sensor de flujo de aire (MAF) suelto o sulfatado|Sensor sucio o dañado|Fuga de aire entre el sensor y el motor|Fusible o alimentación del sensor'],
  ['P0105 P0106 P0107 P0108', 'Fuga de vacío o manguera rota|Sensor MAP sucio o dañado|Conector o cable con falla|Falta la referencia de 5 V'],
  ['P0110 P0111 P0112 P0113 P0115 P0116 P0117 P0118', 'Conector suelto, sulfatado o desconectado|Cable de señal o masa del sensor cortado o en corto|Sensor de temperatura dañado'],
  ['P0120 P0121 P0122 P0123 P0220 P0221 P0222 P0223', 'Conector del cuerpo de aceleración suelto o sulfatado|Pista del sensor gastada|Falta la referencia de 5 V o la masa|Cuerpo de aceleración sucio o pegado'],
  ['P0125 P0126 P0128', 'Termostato pegado abierto|Sensor de temperatura que marca de menos|Poco refrigerante o aire en el sistema|Electroventilador que trabaja siempre'],
  ['P0130 P0131 P0132 P0133 P0134 P0136 P0137 P0138 P0139 P0140 P0150 P0151 P0152 P0153 P0154 P0156 P0157 P0158 P0159 P0160', 'Cable del sensor de oxígeno rozado o en corto|Sensor de oxígeno gastado o contaminado|Fuga en el escape antes del sensor|Conector húmedo o sulfatado'],
  ['P0171 P0174', 'Entrada de aire falso: múltiple, mangueras de vacío, refuerzo de freno|Ventilación del cárter (PCV) con fuga|Sensor de flujo de aire (MAF) sucio|Poca presión de combustible: bomba, filtro o regulador|Inyectores tapados'],
  ['P0172 P0175', 'Válvula de purga pegada abierta o cánister saturado|Inyectores que gotean|Presión de combustible muy alta|Filtro de aire tapado o sensor de flujo que marca de más'],
  ['P0190 P0191 P0192 P0193', 'Conector o cable del sensor de presión de combustible|Sensor dañado|Falta la referencia de 5 V o la masa'],
  ['P0200 P0201 P0202 P0203 P0204 P0205 P0206 P0207 P0208', 'Conector del inyector suelto, sulfatado o roto|Bobina del inyector abierta|Cable cortado entre el computador y el inyector|Si fallan varios: fusible o relé de los inyectores'],
  ['P0217 P0218', 'Poco refrigerante o fuga|Termostato pegado cerrado|Electroventilador, bomba de agua o radiador con falla|Sensor de temperatura que marca mal'],
  ['P0230 P0231 P0232', 'Relé de la bomba de combustible|Cable de mando cortado o en corto|Fusible, alimentación o masa del relé|Módulo de la bomba, si lo tiene'],
  ['P0234', 'Compuerta de descarga o geometría del turbo pegada|Manguera o solenoide de control con falla|Sensor de presión que marca mal'],
  ['P0299 P2263', 'Fuga en mangueras o intercooler|Compuerta de descarga o su control|Geometría del turbo pegada o turbo gastado|Sensor de presión de turbo'],
  ['P0300', 'Entrada de aire falso|Bujías gastadas o bobinas con falla en varios cilindros|Presión de combustible incorrecta o combustible contaminado|Distribución corrida o baja compresión'],
  ['P0301 P0302 P0303 P0304 P0305 P0306 P0307 P0308', 'Bobina de ese cilindro: cámbiala con la de otro y mira si el código se mueve|Bujía gastada, rota o mal calibrada|Inyector tapado, con fuga o sin mando|Baja compresión en ese cilindro'],
  ['P0325 P0326 P0327 P0328 P0330', 'Cable o conector del sensor de detonación cortado o sulfatado|Sensor dañado|Sensor suelto o con apriete incorrecto'],
  ['P0335 P0336 P0337 P0338 P0339', 'Sensor de cigüeñal dañado (típico: falla en caliente)|Conector o cable cortado, rozado o con aceite|Falta la alimentación del sensor|Rueda dentada dañada o sucia'],
  ['P0340 P0341 P0342 P0343 P0345 P0365', 'Sensor de árbol de levas dañado|Conector o cable cortado o sulfatado|Distribución corrida o mal armada|Rueda dentada o variador dañado'],
  ['P0350 P0351 P0352 P0353 P0354 P0355 P0356 P0357 P0358', 'Bobina de encendido dañada|Conector de la bobina suelto o sulfatado|Cable de mando, alimentación o masa cortado|Si fallan varias: fusible o relé de bobinas'],
  ['P0380 P0670 P0671 P0672 P0673 P0674', 'Bujía de precalentamiento quemada|Relé o módulo de precalentamiento|Cable o conector|Fusible de alimentación'],
  ['P0400 P0401 P0402 P0404', 'Válvula o conductos EGR con carbón|Válvula EGR pegada|Sensor de posición o de flujo con falla'],
  ['P0403', 'Conector de la válvula EGR suelto o sulfatado|Cable de mando o alimentación cortado|Bobina o motor de la válvula quemado'],
  ['P0420 P0430', 'Catalizador gastado o contaminado|Catalizador dañado por falla de encendido: repara primero esos códigos|Sensor de oxígeno trasero lento|Fuga en el escape cerca del sensor'],
  ['P0440 P0441 P0442 P0455 P0456 P0457', 'Tapa de combustible suelta, gastada o que no corresponde|Manguera del sistema EVAP rota o suelta|Válvula de purga o de ventilación que no sella|Cánister o cuello de llenado agrietado'],
  ['P0443 P0444 P0445', 'Conector de la válvula de purga|Bobina de la válvula abierta o en corto|Cable o fusible de alimentación'],
  ['P0460 P0461 P0462 P0463', 'Flotador o pista del medidor gastados|Conector o masa de la unidad del estanque|Cable cortado o en corto'],
  ['P0480 P0481 P0482 P0691 P0692', 'Relé o módulo del electroventilador|Conector con corrosión o agua|Cable de mando cortado o en corto|Motor del ventilador trabado o quemado'],
  ['P0500 P0501 P0502 P0503', 'Sensor de velocidad de rueda o de salida de caja|Módulo ABS, que entrega la señal en muchos autos|Cable o conector con falla|Comunicación entre módulos'],
  ['P0505 P0506 P0507', 'Cuerpo de aceleración o válvula de ralentí sucios|Entrada de aire falso|Válvula de ralentí dañada|Falta la adaptación después de limpiar'],
  ['P0520 P0521 P0522 P0523', 'Primero comprueba el nivel y la presión real del aceite|Sensor de presión dañado|Conector sulfatado o con aceite|Cable en corto o cortado'],
  ['P0530 P0531 P0532 P0533', 'Sensor de presión del aire acondicionado|Cable de señal en corto o masa cortada|Conector con falla|Presión realmente fuera de rango'],
  ['P0562 P2503', 'Alternador o regulador que carga poco|Batería con una celda dañada|Bornes, masas o cable del alternador sulfatados|Muchos consumos en ralentí'],
  ['P0560 P0561', 'Bornes o masas sueltos|Alternador o regulador inestable|Batería agotada'],
  ['P0563 P2504', 'Regulador o alternador que sobrecarga|Partida con 24 V o cargador rápido|Borne de batería suelto con el motor andando'],
  ['P0571 P0572 P0573 P0504', 'Interruptor de freno desajustado|Interruptor de freno gastado|Conector, cable o fusible de luces de freno'],
  ['P0600 P0601 P0602 P0603 P0604 P0605 P0606 P0607', 'Bajo voltaje o mala masa del computador: descártalo primero|Programación incompleta o con error|Computador dañado'],
  ['P0615 P0616 P0617', 'Relé de partida con la bobina abierta|Cable de mando cortado o sulfatado|Fusible, alimentación o masa del relé'],
  ['P0620 P0621 P0622 P0625 P0626 P065A', 'Conector o cable entre el computador y el alternador|Alternador o regulador dañado|Batería descargada o dañada|Correa suelta o gastada'],
  ['P0627 P0628 P0629', 'Relé o módulo de la bomba de combustible|Cable o conector cortado o sulfatado|Bomba dañada|Fusible o masa'],
  ['P0641 P0642 P0643 P0651 P0652 P0653', 'Un sensor en corto que baja los 5 V de todos: desconéctalos de a uno hasta que vuelva el voltaje|Arnés rozado o con agua|Computador dañado'],
  ['P0645 P0646 P0647', 'Relé del compresor|Cable de mando o conector|Fusible quemado por la bobina del embrague en corto'],
  ['P0685 P0686 P0687 P0688 P0689 P0690', 'Relé principal dañado o mal asentado|Cable de mando cortado o sulfatado|Fusible o alimentación del relé|Batería débil'],
  ['P0700', 'Es un aviso: el código real está guardado en el módulo de la transmisión. Léelo con un escáner que entre a ese módulo|Nivel o estado del fluido de la caja|Conector o arnés de la caja|Bajo voltaje'],
  ['P0705 P0706 P0850 P0851 P0852', 'Interruptor de rango gastado, sucio o desajustado|Cable selector desajustado|Conector o arnés de la caja'],
  ['P0715 P0716 P0717 P0720 P0721 P0722', 'Sensor de velocidad de la caja dañado|Conector o cable cortado|Partículas metálicas en el sensor'],
  ['P0730 P0731 P0732 P0733 P0734 P0741', 'Fluido bajo, quemado o equivocado|Solenoide o cuerpo de válvulas pegado|Embragues internos gastados'],
  ['P2002 P2463', 'Filtro de partículas saturado por trayectos cortos|Sensor de presión diferencial o sus mangueras|Otra falla que impide la regeneración|Filtro dañado o retirado'],
  ['P2096 P2097', 'Fuga en el escape|Sensor de oxígeno trasero contaminado|Mezcla incorrecta por otra falla'],
  ['P2122 P2123 P2127 P2128 P2138', 'Conector del pedal del acelerador con agua o corrosión|Sensor del pedal gastado|Falta la referencia de 5 V|Accesorios conectados a ese arnés'],
  ['P2135', 'Pistas del cuerpo de aceleración gastadas|Conector sulfatado|Referencia de 5 V o masa con falla'],
  ['P2187 P2189', 'Entrada de aire falso, a menudo por la ventilación del cárter|Sensor de oxígeno delantero o su cable|Poca presión de combustible'],
  ['U0073 U0001', 'Cables CAN rozados o en corto|Masa de un módulo suelta|Terminales sueltos o con agua|Un módulo dañado que bloquea la red: desconéctalos de a uno'],
  ['U0100', 'Computador de motor sin alimentación o masa: fusible, relé principal|Cables CAN o terminales dañados|Batería débil en la partida, si el código es histórico'],
  ['U0121', 'Agua o corrosión en el conector del módulo ABS|Masa o fusible del módulo ABS|Cables CAN rozados'],
];
const CAUSAS_DE = Object.create(null);
for (const [cs, t] of CAUSAS) for (const c of cs.split(' ')) CAUSAS_DE[c] = t.split('|');
const causasDe = c => CAUSAS_DE[c] || [];
export const CON_CAUSAS = Object.keys(CAUSAS_DE);
export const FRECUENTES = ['P0300', 'P0171', 'P0420', 'P0562', 'P0335', 'P0455', 'P0500', 'U0100'];
