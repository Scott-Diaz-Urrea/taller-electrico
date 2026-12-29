// Hyundai Grand i10 (BA) de 2013 a 2017, los dos motores. Parte de los circuitos de 2018 a 2019 y cambia lo que es distinto.
// Fuente: manual de taller Hyundai 2013 a 2017, láminas «Sin TACU & BCM», que son las de la caja con fusibles y relés de la tabla
// chilena: SD313 (computador), SD373 (carga), SD360 (partida), SD253, SD921, SD924, SD925, SD926, SD927, SD929, SD941, SD954, SD961,
// SD968, SD587, SD569, SD563, SD450, SD436, SD878 y SD945. Control de motor del 1.0: esquema Hyundai 2015, G 1.0 MPI.
// En estos años el módulo de carrocería va con otra caja y otros pines (M04): esos circuitos están en grand-i10-2013-modulo.js.
// `estado` de cada circuito: nivel 'si' (hay lámina de esos años), 'parte' o 'no', y qué se le dice al mecánico.
import { circuito, piezas, colores } from './grand-i10.js';
import { RESTO } from './grand-i10-resto.js';
import { ENCHUFES_13 } from './grand-i10-enchufes.js';
import { CON_MODULO, PAREJA } from './grand-i10-2013-modulo.js';

const { BAT, F26, V, R, CD, DADO, fus, tierra, PANEL } = piezas, MT = 'Manual de taller Hyundai 2013 a 2017';
const foco = (id, nombre, conector, mas, menos) => ({ id, tipo: 'ampolleta', nombre, conector, pin: { '+': mas, '-': menos } }), llave = txt => ({ id: 'contacto', txt });
const MEM = { ...fus('fme', 'LUZ INTERIOR', 10, 'Fusible de memoria', PANEL), delEsquema: true }, NEG = ['masa.masa', 'bat.-', 'masa'], IG2 = { id: 'ig2', tipo: 'interruptor', nombre: 'Chapa de contacto (IG2)' };
const CONMOD = x => `Con módulo de carrocería ${x}. Ese auto trae el botón de emergencia con cuatro cables, y tiene su propio dibujo.`;

const RUEDAS_ESP = [['di', 'delantero izquierdo', 'E135', '36', 'G', '37', 'O'], ['dd', 'delantero derecho', 'E134', '27', 'W', '26', 'Br'], ['ti', 'trasero izquierdo', 'F23', '29', 'W', '30', 'B'], ['td', 'trasero derecho', 'F24', '34', 'O', '33', 'L']];

// ---------- circuitos que en estos años van armados de otra forma ----------
const NUEVOS = [
  circuito({
    id: 'g4la_toma', base: 'toma_12v', nombre: 'Tomas de 12 V', desc: 'Con la llave en accesorios, la chapa alimenta directo los dos fusibles de la caja del panel: uno para la toma delantera y otro para la trasera. En estos años no hay relé.',
    comps: [BAT, fus('f18t', 'TOMA DE CORRIENTE DELANTERA', 20, 'Fusible de la toma delantera', PANEL), fus('f17t', 'TOMA DE CORRIENTE TRAS', 20, 'Fusible de la toma trasera', PANEL), { id: 'tom', tipo: 'toma', nombre: 'Toma delantera', conector: 'M25', pin: { '+': '1', '-': '2' } }, { id: 'tot', tipo: 'toma', nombre: 'Toma trasera', conector: 'F35', pin: { '+': '1', '-': '2' } }, tierra('Masas GM02 y GF04')],
    cx: [['bat.+', 'f18t.entrada', 'potencia'], ['bat.+', 'f17t.entrada', 'potencia'], ['f18t.salida', 'tom.+', 'potencia', 'G'], ['f17t.salida', 'tot.+', 'potencia', 'G'], ['tom.-', 'masa.masa', 'masa', 'B'], ['tot.-', 'masa.masa', 'masa', 'B'], NEG],
    vivo: { contacto: ['f18t', 'f17t'], controles: [llave('Contacto en accesorios')] }, donde: { tom: 'consola', tot: 'consola', masa: 'tablero' },
    diag: [['Fusible de la toma.', V, 'TOMA DE CORRIENTE DELANTERA de 20 A, los dos lados', 'Llave en accesorios', '12 V en ambos lados', 'Quemado: casi siempre una moneda o un cargador malo en la toma. Sin voltaje en ningún lado: mira si prende la radio. Si tampoco prende, falta la salida de accesorios de la chapa.', 'f18t.salida'],
      ['Voltaje en la toma.', V, 'Pin 1 (verde) del M25', 'Llave en accesorios', '12 V', 'Con 12 V y no carga: masa en el pin 2 o el casquillo de la toma.', 'tom.+'],
      ['Masa de la toma.', CD, 'Pin 2 (negro) del M25 a negativo de batería', 'Llave en accesorios, con algo conectado en la toma', 'Menos de 0,2 V', 'Limpia y aprieta la masa GM02. La toma trasera va a la GF04.', 'tom.-']],
    notas: ['La toma trasera depende de la versión.'],
  }),
  // lámina «Sin TACU & BCM, G3LA/G4LA», 1 a 4 de 4 (control de estabilidad)
  circuito({
    id: 'g4la_esp', base: 'abs', nombre: 'Control de estabilidad (ESP) y sensores de rueda', desc: 'En las versiones con control de estabilidad, su módulo hace también el trabajo del ABS. Recibe dos positivos de fuerza y uno de contacto, alimenta los cuatro sensores de rueda y lee el botón que lo apaga.',
    comps: [BAT, MEM, fus('f6a', 'ABS (ESP1)', 40, 'Fusible de fuerza 1'), fus('f4e', 'ESP 2', 30, 'Fusible de fuerza 2'), fus('f36a', 'ABS', 7.5, 'Fusible de contacto', PANEL), { id: 'esp', tipo: 'modulo', nombre: 'Módulo del control de estabilidad', conector: 'E140' }, ...RUEDAS_ESP.map(([id, nombre, conector]) => ({ id, tipo: 'sensor_rueda', nombre: 'Sensor ' + nombre, conector, pin: { '+': '1', señal: '2' } })), { id: 'bot', tipo: 'interruptor', nombre: 'Botón que apaga el control', conector: 'M08', pin: { entrada: '3', salida: '6' } }, { id: 'r1', tipo: 'terminador', nombre: 'Unión y resistencia (caja del panel)' }, { id: 'obd', tipo: 'obd', nombre: 'Toma de diagnóstico', conector: 'M19' }, tierra('Masas GE106 y GM04')],
    cx: [['bat.+', 'f6a.entrada', 'potencia'], ['f6a.salida', 'esp.1', 'potencia', 'G'], ['bat.+', 'f4e.entrada', 'potencia'], ['f4e.salida', 'esp.25', 'potencia', 'R'], ['bat.+', 'f36a.entrada', 'mando'], ['f36a.salida', 'esp.6', 'mando', 'Y/B'], ['esp.13', 'masa.masa', 'masa', 'B'], ...RUEDAS_ESP.flatMap(([id, , , p, cp, s, cs]) => [['esp.' + p, id + '.+', 'mando', cp], [id + '.señal', 'esp.' + s, 'mando', cs]]), ['esp.32', 'bot.entrada', 'mando', 'W'], ['bot.salida', 'masa.masa', 'masa', 'B'], ['esp.11', 'r1.a', 'mando', 'R'], ['esp.10', 'r1.b', 'mando', 'L'], ['r1.a', 'obd.6', 'mando', 'Br'], ['r1.b', 'obd.14', 'mando', 'W'], ['bat.+', 'fme.entrada', 'mando'], ['fme.salida', 'obd.16', 'mando', 'O'], ['obd.4', 'masa.masa', 'masa', 'B'], NEG],
    vivo: { mod: { esp: { alim: ['6'], masa: '13', pines: { 1: 'carga', 25: 'carga', 37: 'lee', 26: 'lee', 30: 'lee', 33: 'lee', 32: 'lee', 11: 'canA', 10: 'canB' } } }, orden: { esp: { 36: ['+', 'siempre'], 27: ['+', 'siempre'], 29: ['+', 'siempre'], 34: ['+', 'siempre'] } }, contacto: ['f36a'], controles: [llave('Contacto'), { id: 'bot', txt: 'Botón apretado', comp: 'bot', ini: 0 }] }, donde: { esp: 'abs', bot: 'tablero', obd: 'obd', r1: 'cajas', di: 'di', dd: 'dd', ti: 'rueda_ti', td: 'rueda_td', masa: 'frente' },
    diag: [['Leer los códigos.', V, 'Escáner que entre al módulo del control de estabilidad', DADO, 'Entra y nombra la falla', 'Entra: ve directo a la pieza que nombra. No entra: sigue con la alimentación.'],
      ['Positivos de fuerza.', V, 'E140: pin 1 (verde, grueso) y pin 25 (rojo, grueso)', 'Cualquiera', '12 V en los dos', 'Falta el 1: fusible ABS (ESP1). Falta el 25: fusible ESP 2 de 30 A. Los dos están en la caja del motor.', 'esp.1'],
      ['Positivo de contacto.', V, 'E140, pin 6 (amarillo con línea negra)', DADO, '12 V', 'Sin 12 V: fusible ABS de 7,5 A del panel.', 'esp.6'],
      ['Masa.', CD, 'E140, pin 13 (negro, grueso), a negativo de batería', DADO, 'Menos de 0,1 V', 'Limpia y aprieta la masa GE106.', 'esp.13'],
      ['Cables de los sensores de rueda.', R, 'Al E140: delantero izquierdo, pines 36 y 37; delantero derecho, 27 y 26; trasero izquierdo, 29 y 30; trasero derecho, 34 y 33', 'Batería desconectada, los dos conectores desenchufados', 'Suenan', 'Cable cortado. En las ruedas traseras revisa además la unión EF11.', 'esp.36'],
      ['Botón de apagado.', R, 'M08, entre los pines 3 (blanco) y 6 (negro)', 'Botón desenchufado, apretando y soltando', 'Suena apretado y no suena suelto', 'Suena siempre: botón pegado, y el control queda apagado. Bueno el botón: sigue el cable blanco hasta el E140, pin 32.', 'bot.entrada'],
      ['Red de datos.', R, 'E140, pines 11 (rojo, alta) y 10 (azul, baja), a los bornes 6 y 14 de la toma', 'Batería desconectada', 'Suenan los dos', 'Cable cortado: por eso el escáner no entra a este módulo.', 'esp.11']],
    notas: ['Si el enchufe del módulo es el E117, tu auto tiene solo ABS: usa ese circuito.', 'La lámina del control de estabilidad anota el fusible de fuerza 1 con 50 A, y la tabla de la caja con 40 A. Respeta el valor que dice la tapa de tu auto.', 'Pedal de freno: le llega por el módulo de luces de freno (E109) al pin 2 (rojo con línea negra). De vuelta van el aviso de frenada fuerte, pin 28 (blanco con línea negra), y el de partida en pendiente, pin 12 (azul con línea negra).', 'Freno de mano: pin 35 (verde con línea naranja). Velocidad hacia el computador: pin 4 (café), al pin 39 del E100-K.', 'El sensor de giro va dentro del módulo del airbag. Llega por una red propia: pin 19 (naranjo) al F01 pin 24, y pin 18 (verde) al F01 pin 25.', 'Los sensores de rueda son electrónicos: no los midas en ohms.', 'La luz del botón recibe 12 V por el pin 2 (amarillo) del M08 y sale por el 5 (negro).'],
  }),
  circuito({
    id: 'g4la_faros', base: 'faros', nombre: 'Faros: luz baja y alta', desc: 'La palanca maneja los dos relés directo: pone a masa la bobina del relé de baja o la del relé de alta, y el relé manda la corriente a los dos faros. La baja tiene un fusible para cada lado; la alta, uno para los dos.',
    comps: [BAT, fus('f34m', 'MÓDULO 5', 10, 'Fusible de las bobinas de los relés', PANEL), fus('f22', 'FARO DE LUCES DE CRUCE', 20, 'Fusible principal de la baja'), fus('f21', 'FARO DE LA LUZ DE CAR-', 15, 'Fusible de la alta'), { id: 'relb', tipo: 'rele', nombre: 'Relé de luz baja' }, { id: 'rela', tipo: 'rele', nombre: 'Relé de luz alta' }, { id: 'alt', tipo: 'conmutador', nombre: 'Palanca: baja o alta', conector: 'M02-L', pin: { 1: '4', 2: '3' } }, { id: 'pal', tipo: 'interruptor', nombre: 'Palanca en faros', conector: 'M02-L', pin: { salida: '2' } },
      fus('f30', 'FAROS DE LUCES DE CRUCE', 10, 'Fusible de la baja izquierda', undefined, 'IZQ'), fus('f29', 'FAROS DE LUCES DE CRUCE', 10, 'Fusible de la baja derecha', undefined, 'DCH'), foco('bi', 'Luz baja izquierda', 'E126', '3', '2'), foco('bd', 'Luz baja derecha', 'E127', '3', '2'), foco('ai', 'Luz alta izquierda', 'E126', '1', '2'), foco('ad', 'Luz alta derecha', 'E127', '1', '2'), tierra('Masas GM04, GE104 y GE105')],
    cx: [['bat.+', 'f34m.entrada', 'mando'], ['f34m.salida', 'relb.86', 'mando', 'Br/W'], ['f34m.salida', 'rela.86', 'mando', 'Br/W'], ['relb.85', 'alt.1', 'mando', 'L'], ['rela.85', 'alt.2', 'mando', 'W'], ['alt.C', 'pal.entrada', 'mando'], ['pal.salida', 'masa.masa', 'masa', 'B'],
      ['bat.+', 'f22.entrada', 'potencia'], ['f22.salida', 'relb.30', 'potencia'], ['relb.87', 'f30.entrada', 'potencia'], ['relb.87', 'f29.entrada', 'potencia'], ['f30.salida', 'bi.+', 'potencia', 'R'], ['f29.salida', 'bd.+', 'potencia', 'O'], ['bat.+', 'f21.entrada', 'potencia'], ['f21.salida', 'rela.30', 'potencia'], ['rela.87', 'ai.+', 'potencia', 'Br'], ['rela.87', 'ad.+', 'potencia', 'G'], ...['bi', 'bd', 'ai', 'ad'].map(k => [k + '.-', 'masa.masa', 'masa', 'B']), NEG],
    vivo: { contacto: ['f34m'], controles: [llave('Contacto'), { id: 'pal', txt: 'Faros encendidos', comp: 'pal' }, { id: 'alt', comp: 'alt', pos: [[1, 'Baja'], [2, 'Alta']], ini: 1 }] },
    donde: { bi: 'di', ai: 'di', bd: 'dd', ad: 'dd', pal: 'volante', alt: 'volante', masa: 'frente' },
    diag: [['¿Falla una o las dos?', V, 'Mira los dos faros, en baja y en alta', 'Contacto dado, faros encendidos', 'Prenden los dos', 'Una sola luz: su ampolleta, su fusible de 10 A (en baja) o su masa. Las dos: relé, fusible principal o palanca.'],
      ['Voltaje en el faro.', V, 'Izquierdo (E126): pin 3 (rojo) baja y pin 1 (café) alta. Derecho (E127): pin 3 (naranjo) baja y pin 1 (verde) alta', 'Esa luz encendida', '12 V', 'Con 12 V y apagada: ampolleta o masa. Sin 12 V: sigue con los fusibles.', 'bi.+'],
      ['Masa del faro.', CD, 'Pin 2 (negro) del E126 o del E127 a negativo de batería', 'Esa luz encendida', 'Menos de 0,2 V', 'Izquierdo: masa GE104. Derecho: masa GE105.', 'bi.-'],
      ['Fusibles.', V, 'Baja: LUZ BAJA de 20 A (en la tapa, FARO DE LUCES DE CRUCE) y los dos de 10 A. Alta: LUZ ALTA de 15 A (en la tapa, FARO DE LA LUZ DE CAR-)', 'Contacto dado, faros encendidos', '12 V en ambos lados', 'Quemado: busca el portalámparas derretido o el cable de ese faro a masa.', 'f22.salida'],
      ['Orden de la palanca.', V, 'M02-L: pin 4 (azul) para la baja y pin 3 (blanco) para la alta', 'Contacto dado, moviendo la palanca', '12 V en reposo y casi 0 V al pedir esa luz', 'Se queda en 12 V: palanca o su masa. Nunca hay voltaje: fusible MÓDULO 5 de 10 A o bobina del relé.', 'alt.1'],
      ['Masa de la palanca.', CD, 'Pin 2 (negro) del M02-L a negativo de batería', 'Faros encendidos', 'Menos de 0,2 V', 'Limpia y aprieta la masa GM04.', 'pal.salida']],
    notas: ['Al tirar la palanca para hacer cambio de luces, la alta prende aunque los faros estén apagados: el contacto va directo a la masa.', 'El tablero recibe la baja en el M01-A, pin 13 (café), y la alta en el pin 9 (gris).', 'El cable de la orden de la alta es café en el compartimento del motor y blanco bajo el tablero.', CONMOD('los faros salen directo de la caja del panel, sin estos relés')],
  }),
  circuito({
    id: 'g4la_viraje', base: 'intermitentes', nombre: 'Luces de viraje y emergencia', desc: 'El destellador va en la caja del panel y recibe su corriente a través del botón de emergencia. Suelto, el botón le da los 12 V del contacto y la palanca elige el lado. Apretado, le da los 12 V de la batería y une los dos lados.',
    comps: [BAT, { ...fus('fvi', 'VIRAJE (FLECHAS)', 10, 'Fusible de las luces de viraje', PANEL), delEsquema: true }, fus('f12e', 'EMERGENCIA', 15, 'Fusible de emergencia', PANEL), { id: 'eme', tipo: 'conmutador', nombre: 'Botón de emergencia: alimentación', conector: 'M22', pin: { C: '8', 1: '5', 2: '7' } }, { id: 'des', tipo: 'modulo', nombre: 'Destellador (caja del panel)' }, { id: 'pal', tipo: 'conmutador', nombre: 'Palanca de viraje', conector: 'M02-L', pin: { C: '13', 1: '12', 2: '14' } }, { id: 'emi', tipo: 'interruptor', nombre: 'Botón de emergencia: lado izquierdo', conector: 'M22', pin: { entrada: '6', salida: '9' } }, { id: 'emd', tipo: 'interruptor', nombre: 'Botón de emergencia: lado derecho', conector: 'M22', pin: { entrada: '6', salida: '10' } },
      foco('izd', 'Viraje delantero izquierdo', 'E126', '6', '5'), foco('izl', 'Viraje lateral izquierdo', 'E152', '1', '2'), foco('izt', 'Viraje trasero izquierdo', 'F14', '2', '3'), foco('ded', 'Viraje delantero derecho', 'E127', '6', '5'), foco('del', 'Viraje lateral derecho', 'E153', '1', '2'), foco('det', 'Viraje trasero derecho', 'F15', '2', '3'), tierra('Masas GM04, GE103, GE105, GF01 y GF02')],
    cx: [['bat.+', 'fvi.entrada', 'potencia'], ['fvi.salida', 'eme.1', 'potencia', 'W'], ['bat.+', 'f12e.entrada', 'potencia'], ['f12e.salida', 'eme.2', 'potencia', 'R'], ['eme.C', 'des.alimentación', 'potencia', 'Br/O'], ['des.masa', 'masa.masa', 'masa', 'B'], ['des.salidas', 'pal.C', 'potencia', 'Y'], ['des.salidas', 'emi.entrada', 'potencia', 'Gr'], ['des.salidas', 'emd.entrada', 'potencia', 'Gr'],
      ['pal.1', 'izd.+', 'potencia', 'G'], ['pal.1', 'izl.+', 'potencia', 'G'], ['pal.1', 'izt.+', 'potencia', 'G'], ['pal.2', 'det.+', 'potencia', 'L'], ['pal.2', 'ded.+', 'potencia', 'O/B'], ['pal.2', 'del.+', 'potencia', 'O/B'], ['emi.salida', 'izd.+', 'potencia', 'Y'], ['emd.salida', 'ded.+', 'potencia', 'Br'], ...['izd', 'izl', 'izt', 'ded', 'del', 'det'].map(k => [k + '.-', 'masa.masa', 'masa', 'B']), NEG],
    vivo: { orden: { des: { salidas: ['+', 'siempre'] } }, contacto: ['fvi'], controles: [llave('Contacto'), { id: 'pal', comp: 'pal', pos: [[1, 'Izquierda'], [0, 'Centro'], [2, 'Derecha']] }, { id: 'eme', comp: 'eme', junto: { emi: 2, emd: 2 }, pos: [[1, 'Emergencia suelta'], [2, 'Emergencia apretada']], ini: 1 }], pulso: ['izd', 'izl', 'izt', 'ded', 'del', 'det'] },
    donde: { izd: 'di', ded: 'dd', izl: 'di', del: 'dd', izt: 'ti', det: 'td', pal: 'volante', eme: 'consola', emi: 'consola', emd: 'consola', des: 'cajas', masa: 'maletero' },
    diag: [['¿Anda la emergencia?', V, 'Prueba viraje y emergencia', DADO, 'Andan las dos', 'Solo falla el viraje: fusible de las flechas, palanca o el botón de emergencia, que también le da paso. Solo la emergencia: su fusible o su botón. Ninguna: destellador. Destella rápido: una ampolleta quemada de ese lado.'],
      ['Los dos positivos del botón.', V, 'M22: pin 7 (rojo) siempre y pin 5 (blanco) con contacto', DADO, '12 V en los dos', 'Falta el 7: fusible EMERGENCIA de 15 A. Falta el 5: fusible de las flechas, de 10 A.', 'eme.2'],
      ['Alimentación del destellador.', V, 'Pin 8 (café con línea naranja) del M22', 'Contacto dado, botón suelto y después apretado', '12 V en los dos casos', 'Entra y no sale: cambia el botón de emergencia. Es una causa común de quedarse sin viraje.', 'eme.C'],
      ['Salida del destellador.', V, 'Pin 13 (amarillo) del M02-L, y pin 6 (gris) del M22', 'Contacto dado, viraje puesto', 'Destella entre 0 y 12 V', 'Con alimentación y sin destello: destellador o su masa GM04.', 'pal.C'],
      ['Palanca.', V, 'M02-L: pin 12 (verde) izquierda y pin 14 (azul) derecha', 'Viraje puesto a ese lado', 'Destella entre 0 y 12 V', 'Llega al pin 13 y no sale: cambia la palanca.', 'pal.1'],
      ['En la luz que falla.', V, 'Izquierda, cable verde: pin 6 del E126, pin 1 del E152 y pin 2 del F14. Derecha: pin 6 del E127 y pin 1 del E153 (naranjos con línea negra), y pin 2 del F15 (azul)', 'Viraje o emergencia puesto', 'Destella entre 0 y 12 V', 'Destella y no prende: ampolleta o portalámparas. No destella: cable cortado.', 'izd.+'],
      ['Masa de la luz.', CD, 'Delantera: pin 5. Trasera: pin 3. Lateral: pin 2. Todos negros', 'Viraje o emergencia puesto', 'Menos de 0,2 V', 'Izquierda: GE103 adelante y GF01 atrás. Derecha: GE105 adelante y GF02 atrás.', 'izd.-']],
    notas: ['El botón de emergencia (M22) avisa además al tablero: pin 9 al M01-A, pin 7 (verde), y pin 10 al M01-A, pin 27 (azul).', 'Con luz de viraje en los espejos: izquierdo D07 y derecho D17, pin 4 positivo y pin 8 masa. Van con las luces traseras.', 'El fusible de las flechas es de 10 A en el esquema y la tabla de Hyundai Chile no lo nombra: búscalo por su dibujo en la tapa del panel.', CONMOD('las luces de viraje salen directo de la caja del panel, sin destellador')],
  }),
  circuito({
    id: 'g4la_neblineros', base: 'neblineros', nombre: 'Neblineros delanteros', desc: 'La bobina del relé recibe 12 V con el contacto dado y la palanca la pone a masa. Para eso tienen que estar puestas las luces de posición: la masa pasa primero por ese contacto de la misma palanca.',
    comps: [BAT, IG2, fus('f10n', 'FARO ANTINIEBLA', 10, 'Fusible de los neblineros', PANEL), { id: 'reln', tipo: 'rele', nombre: 'Relé de neblineros' }, { id: 'pal', tipo: 'interruptor', nombre: 'Palanca en neblineros', conector: 'M02-L', pin: { entrada: '8', salida: '7' } }, { id: 'pos', tipo: 'interruptor', nombre: 'Palanca en luces', conector: 'M02-L', pin: { entrada: '1', salida: '5' } }, foco('ni', 'Neblinero izquierdo', 'E142', '1', '2'), foco('nd', 'Neblinero derecho', 'E143', '1', '2'), tierra('Masas GM04, GE104 y GE105')],
    cx: [['bat.+', 'ig2.entrada', 'mando'], ['ig2.salida', 'reln.86', 'mando'], ['reln.85', 'pal.entrada', 'mando', 'L'], ['pal.salida', 'pos.entrada', 'mando', 'Br'], ['pos.salida', 'masa.masa', 'masa', 'B'], ['bat.+', 'f10n.entrada', 'potencia'], ['f10n.salida', 'reln.30', 'potencia'], ['reln.87', 'ni.+', 'potencia', 'O'], ['reln.87', 'nd.+', 'potencia', 'O'], ['ni.-', 'masa.masa', 'masa', 'B'], ['nd.-', 'masa.masa', 'masa', 'B'], NEG],
    vivo: { contacto: [], controles: [{ id: 'ig2', txt: 'Contacto', comp: 'ig2' }, { id: 'pos', txt: 'Luces de posición', comp: 'pos' }, { id: 'pal', txt: 'Neblineros encendidos', comp: 'pal' }] }, donde: { ni: 'di', nd: 'dd', pal: 'volante', pos: 'volante', masa: 'frente' },
    diag: [['Voltaje en el neblinero.', V, 'Pin 1 (naranjo) del E142 (izquierdo) o del E143 (derecho)', 'Contacto dado, luces y neblineros encendidos', '12 V', 'Con 12 V y apagado: ampolleta o masa. Sin 12 V: sigue.', 'ni.+'],
      ['Masa.', CD, 'Pin 2 (negro) a negativo de batería', 'Neblineros encendidos', 'Menos de 0,2 V', 'Izquierdo: masa GE104. Derecho: masa GE105.', 'ni.-'],
      ['Fusible.', V, 'FARO ANTINIEBLA de 10 A, los dos lados', 'Cualquiera', '12 V en ambos lados', 'Quemado: agua en un neblinero o cable a masa detrás del parachoques.', 'f10n.salida'],
      ['Orden de la palanca.', V, 'M02-L, pin 8 (azul)', 'Contacto dado, luces encendidas, encendiendo los neblineros', '12 V apagados y casi 0 V encendidos', 'No baja: palanca, o su masa en el pin 5 (negro, GM04). Baja y no prenden: relé. Nunca hay voltaje: bobina del relé o contacto.', 'pal.entrada']],
    notas: ['Dependen de la versión. Si tu auto no los trae, puede venir igual el cableado.', 'El testigo del tablero recibe los 12 V por el M01-B, pin 23 (rojo).', CONMOD('los neblineros salen directo de la caja del panel, sin este relé')],
  }),
  circuito({
    id: 'g4la_neblinero_tras', base: 'neblinero_trasero', nombre: 'Neblinero trasero', desc: 'La palanca pone a masa la bobina de su relé, que recibe 12 V con el contacto dado. La masa pasa por el contacto de los faros de la misma palanca, así que solo prende con los faros encendidos o con los neblineros delanteros.',
    comps: [BAT, IG2, fus('f6n', 'PILOTO ANTINIEBLA', 10, 'Fusible del neblinero trasero', PANEL), { id: 'reln', tipo: 'rele', nombre: 'Relé del neblinero trasero' }, { id: 'pal', tipo: 'interruptor', nombre: 'Palanca en neblinero trasero', conector: 'M02-L', pin: { entrada: '9', salida: '7' } }, { id: 'far', tipo: 'interruptor', nombre: 'Palanca en faros', conector: 'M02-L', pin: { entrada: '6', salida: '2' } }, foco('ti', 'Luz 1 del neblinero', 'F11', '1', '4'), foco('td', 'Luz 2 del neblinero', 'F11', '2', '4'), tierra('Masas GM04 y GF02')],
    cx: [['bat.+', 'ig2.entrada', 'mando'], ['ig2.salida', 'reln.86', 'mando'], ['reln.85', 'pal.entrada', 'mando', 'R/B'], ['pal.salida', 'far.entrada', 'mando', 'P'], ['far.salida', 'masa.masa', 'masa', 'B'], ['bat.+', 'f6n.entrada', 'potencia'], ['f6n.salida', 'reln.30', 'potencia'], ['reln.87', 'ti.+', 'potencia', 'R'], ['reln.87', 'td.+', 'potencia', 'R/B'], ['ti.-', 'masa.masa', 'masa', 'B'], ['td.-', 'masa.masa', 'masa', 'B'], NEG],
    vivo: { contacto: [], controles: [{ id: 'ig2', txt: 'Contacto', comp: 'ig2' }, { id: 'far', txt: 'Faros encendidos', comp: 'far' }, { id: 'pal', txt: 'Neblinero trasero encendido', comp: 'pal' }] }, donde: { ti: 'patente', td: 'patente', pal: 'volante', far: 'volante', masa: 'maletero' },
    diag: [['Voltaje en el neblinero.', V, 'Pin 1 (rojo) y pin 2 (rojo con línea negra) del F11', 'Contacto dado, faros y neblinero encendidos', '12 V', 'Con 12 V y apagado: ampolleta o masa en el pin 4 (GF02).', 'ti.+'],
      ['Fusible.', V, 'PILOTO ANTINIEBLA de 10 A, los dos lados', 'Cualquiera', '12 V en ambos lados', 'Quemado: cable a masa en el parachoques o en el portón.', 'f6n.salida'],
      ['Orden de la palanca.', V, 'M02-L, pin 9 (rojo con línea negra)', 'Contacto dado, faros encendidos, encendiendo el neblinero', '12 V apagado y casi 0 V encendido', 'No baja: palanca, o su masa en el pin 2 (negro, GM04). Baja y no prende: relé.', 'pal.entrada']],
    notas: ['Depende de la versión.', 'Con los neblineros delanteros puestos la masa pasa por el pin 1 y el 5 del M02-L, en vez del 6 y el 2.', 'El testigo del tablero llega al M01-B, pin 3 (verde con línea naranja).', CONMOD('el neblinero sale directo de la caja del panel, sin este relé')],
  }),
  circuito({
    id: 'g4la_luz_interior', base: 'luz_interior', nombre: 'Luz interior', desc: 'La luz recibe 12 V siempre. Con su interruptor en DOOR, le dan la masa los contactos de las puertas: basta que una se abra para que prenda.',
    comps: [BAT, MEM, foco('luz', 'Luz interior', 'F17', '1', '3'), ...[['pta', 'Contacto del conductor', 'F05', '2'], ['ptp', 'Contacto del copiloto', 'F06', '2'], ['pti', 'Contacto trasero izquierdo', 'F07', '1'], ['ptd', 'Contacto trasero derecho', 'F08', '1']].map(([id, nombre, conector, n]) => ({ id, tipo: 'interruptor', nombre, conector, pin: { entrada: n } })), tierra('Carrocería, en cada contacto')],
    cx: [['bat.+', 'fme.entrada', 'potencia'], ['fme.salida', 'luz.+', 'potencia', 'W'], ...['pta', 'ptp', 'pti', 'ptd'].flatMap(k => [['luz.-', k + '.entrada', 'mando', 'P/B'], [k + '.salida', 'masa.masa', 'masa']]), NEG],
    vivo: { contacto: [], controles: [['pta', 'Puerta del conductor abierta', 1], ['ptp', 'Puerta del acompañante abierta', 0], ['pti', 'Puerta trasera izquierda abierta', 0], ['ptd', 'Puerta trasera derecha abierta', 0]].map(([id, txt, ini]) => ({ id, txt, comp: id, ini })) }, donde: { luz: 'techo', pta: 'pilares', ptp: 'pilares', pti: 'pilares', ptd: 'pilares', masa: 'tablero' },
    diag: [['Voltaje en la luz.', V, 'Pin 1 (blanco) del F17', 'Cualquiera', '12 V', 'Sin 12 V: fusible LUZ INTERIOR de 10 A del conector de energía.', 'luz.+'],
      ['Masa de las puertas.', V, 'Pin 3 (rosado con línea negra) del F17', 'Interruptor de la luz en DOOR, abriendo una puerta', '12 V con todas cerradas y casi 0 V con una abierta', 'Baja y no prende: ampolleta o interruptor de la luz. No baja con ninguna puerta: cable rosado con línea negra cortado.', 'luz.-'],
      ['Contacto de cada puerta.', V, 'Cable rosado con línea negra: F05 pin 2 conductor, F06 pin 2 acompañante, F07 pin 1 trasera izquierda, F08 pin 1 trasera derecha', 'Abriendo solo esa puerta', 'Casi 0 V abierta', 'Una puerta no la prende: su contacto. Queda siempre prendida: desenchufa los contactos de a uno hasta que se apague.', 'pta.entrada']],
    notas: ['El interruptor de la luz tiene tres posiciones: DOOR usa el pin 3, ON usa la masa directa del pin 2 (negro, GF03) y OFF la apaga.', 'El mismo cable avisa al tablero que hay una puerta abierta: M01-A, pin 8. El contacto del conductor tiene además su propio aviso: F05 pin 1 (gris con línea naranja) al M01-B, pin 14.', 'Luz del maletero en el de cinco puertas: F13, 12 V en el pin 1 (rojo) y masa por el pin 3 (verde) desde el portón.', 'Luz de la guantera: M26, pin 2 (amarillo) 12 V siempre, y su interruptor es el M27.', CONMOD('la masa de la luz la maneja el módulo')],
  }),
];

// ---------- lo que cambia en los circuitos que se conservan ----------
// Respaldo de cada cable para 2013 a 2017, por enchufe y pines. Lo que no está aquí ni en un circuito leído del manual queda por comprobar.
const pines = t => new Set(t.split(';').flatMap(g => { const [e, p] = g.trim().split(':'); return p.trim().split(' ').map(n => e + ':' + n); }));
// láminas del manual de taller 2013-2017: SD200, SD313-9 y 14, SD360-4, SD878-3, SD925-4, SD941-1 a 3 y SD945-3
const DEL_MANUAL = pines('E100-K:13 14 37 57 75 79; M01-A:1 20 32 33 36 39 40; M02-L:1 5; M02-R:8 9; M05-A:8 17; M07:10 20; M22:2 3; M25:1 2; F35:1 2; M39:8 11; D03L:4 18; D10:1 2 3 4; D20:1 2 3 4; M09-A:17 25 26; M09-B:5 9; M09-C:10 11 21 22; M04-A:1 2 13 15 18 19 20 24; M04-C:1 8; M11:1 7; E103:1; E139:3 4; D06:10');
// mismo pin y color en el i10 de 2014 y en el Grand i10 de 2019 (M42, F37 y F38 llevan otro número en 2014; ahí los pines 1 y 2 del M42 van al revés, así que no respaldan)
const EN_LOS_DOS = pines('E107:3 5; E158:2; E128:1; R03:4; M02-W:14; M16:5 6; M17:2; M20:2; D03L:14 15; D06:7; D07:7 8; D17:7 8; D11:6; M19:4 6 14; M09-A:1 3 4 5 6 7 14 18 19; M09-B:11; M09-C:5 16 20; R15:1; M13:2 4; E161:1 2; D18:5 6; D38:1 2; D48:5 6; M42:3 4 6; F37:1 2; F38:1 2; F19:2');
// lámina de 2014, en enchufes cuyos demás pines (o el otro extremo del cable) son iguales en el Grand i10
const MISMO_ENCHUFE = pines('E107:1 2 4; E158:1 3; R03:1 2 3; M16:1 3 4; M17:1; M20:1 3 4; D03L:5 6 8 9 10 11 12 13 16 17; D11:1 3 4 8; D31:1 3 4 6 8; D41:1 3 4 6 8; D05:1 2; D15:1 2; D35:1 2; D45:1 2; D06:1 3 4 6 12; D07:1 2 3; D17:1 2 3; M01-A:14 16; F09:1 3; M03:9 18; F14:1; F15:1; R07:1');
// cables que llegan a un relé de la caja, sin enchufe propio en el dibujo: color visto en esas mismas láminas
const A_RELE = { posicion_cm: { R: 'si', B: 'si' }, cierre_cm: { Y: 'si', B: 'si' }, calefaccion: { P: 'igual', 'B/O': 'igual' }, boton: { 'R/B': 'si' }, contacto_boton: { P: 'igual', L: 'igual', B: 'igual', Y: 'igual', G: 'igual' } };
const RESPALDO = { si: 'Confirmado para 2013 a 2017.', igual: 'Respaldado: sale igual en las láminas de 2014 y en el Grand i10.', no: 'Por comprobar en 2013 a 2017: mira el color y mide antes de cortar.' };
// extremo de un cable: [enchufe:pin, con qué se nombra]. Un tablero o módulo guarda el enchufe en la letra del pin (A39 = M01-A, pin 39)
function extremo(c, r, pin) {
  const k = c.componentes.find(x => x.id === r.slice(0, r.indexOf('.'))); if (!k?.conector) return null;
  const p = pin || (!/^(conmutador|interruptor)/.test(k.tipo) ? r.slice(r.indexOf('.') + 1) : ''), m = /^([A-Z])(\d+)$/.exec(p), q = /^([A-Z]\d+)-(\d+)$/.exec(p); if (q) return [q[1] + ':' + q[2], q[1] + ' pin ' + q[2]]; // dos enchufes en una pieza: R07-1
  return !/\d/.test(p) ? [k.conector + ':', k.conector + ' (falta el número de pin)'] : m ? [`${k.conector}-${m[1]}:${m[2]}`, `${k.conector}-${m[1]} pin ${m[2]}`] : [`${k.conector}:${p}`, `${k.conector} pin ${p}`];
}
const lados = (c, x) => [extremo(c, x.desde, x.pinDesde), extremo(c, x.hasta, x.pinHasta)].filter(Boolean);
function conRespaldo(circuitos, tres) {
  const leido = c => !SIN_LAMINA.has(corto(c.id)), ok = new Set(circuitos.filter(c => leido(c) && !c.modulo).flatMap(c => c.conexiones.filter(x => x.cod).flatMap(x => lados(c, x).map(l => l[0] + x.cod))));
  return circuitos.map(c => {
    const dudas = new Set(); let n = 0, igual = 0;
    const conexiones = c.conexiones.map(x => {
      if (!x.cod) return x; n++;
      const puntas = lados(c, x); if (leido(c)) return { ...x, resp: 'si', respTxt: RESPALDO.si, puntas };
      const l = lados(c, x).map(([p, txt]) => ({ txt, v: ok.has(p + x.cod) || DEL_MANUAL.has(p) ? 'si' : EN_LOS_DOS.has(p) || MISMO_ENCHUFE.has(p) ? 'igual' : 'no' })), suelto = A_RELE[corto(c.id)]?.[x.cod], resp = !l.length ? suelto || 'no' : l.some(y => y.v === 'no') ? 'no' : l.some(y => y.v === 'igual') ? 'igual' : 'si';
      if (resp === 'no') (l.length ? l.filter(y => y.v === 'no') : [{ txt: `cable ${x.color}${x.franja ? ' y ' + x.franja : ''}` }]).forEach(y => dudas.add(y.txt)); else if (resp === 'igual') igual++;
      return { ...x, resp, respTxt: RESPALDO[resp], puntas, dudas: resp === 'no' ? puntas.filter((_, i) => l[i].v === 'no') : undefined };
    });
    const k = corto(c.id), fin = 'En el dibujo llevan la etiqueta punteada.';
    const estado = leido(c) || (!dudas.size && !igual) ? { nivel: 'si', txt: `Confirmado con ${tres && DE_MOTOR.has(k) ? 'el esquema de Hyundai de 2015' : 'el manual de taller de 2013 a 2017'}.` } : !dudas.size ? { nivel: 'igual', txt: 'Pines y colores respaldados: salen igual en las láminas de 2014 y en el Grand i10.' } : { nivel: 'parte', txt: `Comprueba el color antes de cortar en: ${[...dudas].join(', ')}. ${fin}` };
    return { ...c, conexiones, estado, respaldo: { n, no: conexiones.filter(x => x.resp === 'no').length, igual } };
  });
}
// circuitos que no salen completos en el manual de 2013 a 2017: se mira cable por cable
const SIN_LAMINA = new Set(['posicion_cm', 'cierre_cm', 'posicion_sb', 'iluminacion', 'aire', 'tablero', 'red_can', 'red_modulos', 'boton', 'llave_int', 'limpia', 'luneta', 'vidrios', 'vidrio_ac', 'vidrio_ti', 'vidrio_td', 'desempanador', 'calefaccion', 'cierre_sb', 'contacto_boton', 'camara', 'neumaticos', 'espejos', 'cinturon', 'bencina']);
// dependen del módulo de carrocería de 2019, que en estos años tiene otros pines: van en grand-i10-2013-modulo.js, menos diurnas, sensores y portón, que no tienen lámina
const FUERA = new Set(['posicion', 'posicion_sedan', 'posicion_sedan_sb', 'retroceso_sedan', 'cierre', 'diurnas', 'alarma', 'alarma_sedan', 'neblinero_tras_sedan', 'maletero_sedan', 'sensores', 'porton', 'porton_sedan', 'desempanador_sedan', 'frenos_sedan', 'modulo', 'regulacion', 'seguros', 'columna', 'red_carroceria', 'clima_auto', 'radio_pantalla', 'cargador', 'viaje_volante', 'frenos_simple', 'bomba_vacio']);
const DE_MOTOR = new Set(['alimentacion', 'inyectores', 'encendido', 'sondas', 'levas', 'ciguenal', 'map', 'temperatura', 'picado', 'mariposa', 'pedal', 'valvulas', 'bomba', 'presion_ac', '5v', 'embrague', 'velocidad']);
// color por punto, en todos los circuitos
const COLOR = { 'ecu.18': 'W', 'ecu.19': 'P', 'ecu.13': 'L', 'rad.11': 'G', 'rad.B11': 'G' };
const TXT = [['pin 2 (rosado con línea negra) del E144', 'pin 2 (rosado) del E144'], ['Pin 18 (rojo con línea naranja)', 'Pin 18 (blanco)'], ['rosado con línea negra al pin 19', 'rosado al pin 19'], ['pin 11 (gris) con accesorios', 'pin 11 (verde) con accesorios']];
// por circuito: color, cables que se quitan o agregan, piezas, textos, notas que se quitan (sin) o se agregan (mas)
const alPal = { quita: ['bcm', 'tab', 'fme', 'f31'], pal: { entrada: '1', salida: '5' }, cx: [['relp.85', 'pal.entrada', 'mando', 'P/B'], ['pal.salida', 'masa.masa', 'masa', 'B']], vivo: { mod: undefined, orden: {}, contacto: [], controles: [{ id: 'pal', txt: 'Luces de posición', comp: 'pal' }] } };
const ORDEN_PAL = ['Orden del relé.', V, 'M02-L, pin 1 (rosado con línea negra)', 'Encendiendo y apagando', '12 V apagadas, casi 0 V encendidas', 'No baja: palanca, o su masa en el pin 5 (negro, GM04). Baja y no prenden: relé. Sin voltaje: fusible B+3 de 40 A o bobina del relé.', 'pal.entrada'];
const AJUSTES = {
  tablero: { color: { 'tab.A14': 'G' } },
  bencina: { color: { 'tab.A14': 'G' }, txt: [['pin 14 (verde con línea naranja)', 'pin 14 (verde)'], ['El cable de la señal es verde con línea naranja en las dos puntas. El de masa cambia en el camino: negro en el tablero y rojo en el estanque.', 'Los cables cambian de color en el camino: verde y negro en el tablero, verde con línea naranja y rojo en el estanque.']] },
  reloj: { color: { 'rel.5': 'O' }, txt: [['Pin 5 (blanco)', 'Pin 5 (naranjo)']] },
  desempanador: { cambia: { f2: { ...fus('f2', 'RR HTD', 30, 'Fusible del desempañador', PANEL), delEsquema: true } }, txt: [['Fusible RR HTD de 40 A, los dos lados', 'Fusible RR HTD de 30 A de la caja del panel, los dos lados'], ['Quemado: busca el cable rojo a masa en la bisagra del portón.', 'Quemado: busca el cable rojo a masa en la bisagra del portón. Sin voltaje en ningún lado: fusible B+4 de 50 A de la caja del motor.']] },
  inyectores: { color: { 'iny1.+': 'Gr', 'iny2.+': 'Gr', 'iny3.+': 'Gr', 'iny4.+': 'Gr' }, txt: [['cada uno con un cable de distinto color.', 'todos con un cable gris.'], ['Pin 1 de cada inyector (1: gris; 2: amarillo; 3: rosado; 4: naranjo)', 'Pin 1 (gris) de cada inyector'], ['Pin 1 de cada inyector (1: gris; 2: rosado; 3: naranjo)', 'Pin 1 (gris) de cada inyector'], ['3: café al pin 51', '3: verde al pin 51']] },
  sondas: { txt: [['Cada uno tiene su propio cable de masa hasta el computador.', 'Los dos comparten el cable de masa que llega al pin 86.'], ['Cable cortado hasta el computador (superior: verde con línea negra al pin 86; inferior: café con línea negra al pin 84).', 'Cable cortado hasta el computador: los dos se juntan y llegan por el verde con línea negra al pin 86.']], sin: /en el 84/, mas: ['El cable del sensor inferior sale café con línea negra y se une al verde con línea negra del superior.'] },
  velocidad: { mas: ['En caja mecánica el tablero toma la velocidad de un sensor en la caja (E159): pin 2 (gris) 12 V por el fusible TCU, pin 3 (negro con línea naranja) masa GE104 y pin 1 (rojo) señal, que llega al M01-A, pin 18.'] },
  carga: {
    alt: { conector: 'E106', pin: { IG: '1', 'D+': '2' } }, piezas: [F26], cx: [['bat.+', 'f26.entrada', 'mando'], ['f26.salida', 'alt.IG', 'mando', 'L/B']], vivo: { contacto: ['f31', 'f26'] }, txt: [['E166', 'E106']],
    paso: ['Cables al computador.', ['Positivo de contacto.', V, 'Pin 1 (azul con línea negra) del E106', DADO, '12 V', 'Sin 12 V: fusible MOT de 10 A del panel o cable cortado.', 'alt.IG']],
    sin: /van al computador|sensor de batería|regula la carga/, mas: ['El computador no regula la carga: lo hace el regulador que va dentro del alternador.'],
  },
  partida: { txt: [['fusible START, chapa o, si el auto trae cierre con control remoto, el relé de la alarma que va en el panel.', 'fusible START, chapa o el cable entre los dos.']], sin: /control remoto/ },
  bocina: { sin: /en el sedán, la GE105/, mas: ['La masa de la bocina es la GE103.'] },
  frenos: { color: { 'ssem.8': 'G/B', 'int2.entrada': 'O' }, txt: [['8 (gris)', '8 (verde con línea negra)'], ['los faroles del sedán (F36)', 'los faroles del sedán']] },
  retroceso: { txt: [['pin 22 (gris con línea naranja)', 'pin 22 (verde)']], sin: /sedán/, mas: ['El sedán de estos años lleva un solo farol por lado, no los dos de 2018 a 2019. Ninguna lámina da sus pines: pon marcha atrás con el contacto dado y busca el que recibe 12 V.'] },
  calefaccion: { txt: [['avisa al computador (pin 89) y al mando del aire (M07, pin 15)', 'avisa al mando del aire (M07, pin 15)']] },
  luneta: { mas: ['En el i10 de 2014 la palanca saca el limpialuneta por el pin 13 (blanco) y el lavador por el 12 (naranjo) del M02-W; el retorno entra por el 11 (café). La entrada, pin 14, es la misma de este auto: parte por esos pines y confirma con el tester.'] },
  contacto_boton: { mas: ['Pines de la caja de relés en 2014, con estos mismos colores. M10-A: 7 entrada (rosado), 1 orden de accesorios, 10 orden de contacto 1, 4 orden de contacto 2, 3 masa, 6 salida de accesorios y 8 salida de contacto 1. M10-B: 2 entrada (azul) y 1 salida de contacto 2 (verde).'] },
  neumaticos: { mas: ['En la lámina de 2014 los pines 1 y 2 del módulo van al revés: 1 (verde) contacto y 2 (naranjo) memoria. Guíate por el color y mide los dos.'] },
  limpia: { txt: [[' y además, por el fusible LIMPIAPARABRISAS DELANTERO, al pin 36 del computador', '']] },
  plegado: { txt: [['M04-C, pin 11 (rosado) para plegar y pin 10 (amarillo con línea negra) para abrir', 'M04-C, pin 5 (rosado) para plegar y pin 4 (amarillo con línea negra) para abrir']] },
  red_can: { txt: [['M04-B, pines 7 (naranjo) y 8 (verde)', 'M04-B, pines 5 (naranjo) y 6 (verde)']] },
  posicion_sb: { ...alPal, nombre: 'Luces de posición, cola y patente', desc: 'La palanca pone a masa la bobina del relé de luces de posición. De ahí salen dos fusibles: uno para el lado izquierdo y otro para el derecho, la patente y la luz de los botones.', paso: ['Orden del relé.', ORDEN_PAL], fueraPaso: 'Palanca.', sin: /M22/, mas: [CONMOD('las luces de posición salen directo de la caja del panel'), 'El sedán de estos años lleva un solo farol por lado, no los dos de 2018 a 2019. Ninguna lámina da sus pines: enciende las luces y busca con el tester el pin que recibe 12 V.'] },
  iluminacion: { ...alPal, paso: ['Orden del relé.', ORDEN_PAL], txt: [['emergencia M22 pin 4', 'emergencia M22 pin 2'], [' Sin módulo de carrocería el botón de emergencia es el M21, pines 2 y 3.', '']], eme: { pin: { '+': '2', '-': '3' } } },
  cierre_sb: { nombre: 'Cierre centralizado', mas: [CONMOD('el cierre lo maneja el módulo')] },
};
const corto = id => id.slice(5), DEL_RESTO = new Set(RESTO.map(c => corto(c.id))), conResto = base => [...base.circuitos, ...RESTO.map(c => ({ ...c, id: (base.id === '1.0' ? 'g3la_' : 'g4la_') + corto(c.id) }))];

const cable = (x, cod) => { const [color, franja] = colores(cod); return { ...x, otro: undefined, cod, color, franja }; };
function variante(c, tres) {
  const a = AJUSTES[corto(c.id)] || {}, pares = [...TXT, ...(a.txt || [])], t = s => pares.reduce((r, [p, q]) => r.replaceAll(p, q), s), col = { ...COLOR, ...(tres ? {} : { 'ecu.51': 'G' }), ...a.color }, fuera = new Set(a.quita);
  const de = r => r.slice(0, r.indexOf('.')), comps = [...c.componentes, ...(a.piezas || [])].filter(k => !fuera.has(k.id)).map(k => ({ ...k, ...a.cambia?.[k.id], ...(k.id === 'pal' && a.pal ? { pin: a.pal } : {}), ...(k.id === 'alt' ? a.alt : {}), ...(k.id === 'eme' ? a.eme : {}) }));
  const pinDe = r => comps.find(k => k.id === de(r))?.pin?.[r.slice(r.indexOf('.') + 1)];
  const nuevas = circuito({ id: c.id, comps, cx: a.cx || [], vivo: c.vivo, diag: a.paso ? [a.paso[1]] : [] });
  const viejas = c.conexiones.filter(x => !fuera.has(de(x.desde)) && !fuera.has(de(x.hasta)) && !(a.pal && x.desde === 'pal.salida')).map(x => x.hasta === 'ecu.84' ? { ...x, hasta: 'ecu.86', pinHasta: '86' } : x).map(x => { const k = col[x.desde] || col[x.hasta]; return k ? cable(x, k) : x; }).map(x => a.alt || a.eme ? { ...x, pinDesde: pinDe(x.desde) ?? x.pinDesde, pinHasta: pinDe(x.hasta) ?? x.pinHasta } : x);
  return {
    ...c, nombre: a.nombre || c.nombre, desc: t(a.desc || c.desc), componentes: comps, conexiones: [...viejas, ...nuevas.conexiones], vivo: quita84({ ...c.vivo, ...a.vivo }), donde: Object.fromEntries(Object.entries(c.donde).filter(([k]) => !fuera.has(k))),
    variantes: [...c.variantes.filter(n => !a.sin?.test(n)).map(t), ...(a.mas || [])],
    diagnostico: c.diagnostico.filter(p => p.paso !== a.fueraPaso).map(p => a.paso?.[0] === p.paso ? nuevas.diagnostico[0] : { ...p, medir: { ...p.medir, punto: t(p.medir.punto) }, esperado: t(p.esperado), siNo: t(p.siNo) }),
  };
}
// el pin 84 está vacío: la masa del sensor inferior va por el 86
const quita84 = v => { const p = v.mod?.ecu?.pines; if (!p || !('84' in p)) return v; const { 84: _, ...resto } = p; return { ...v, mod: { ...v.mod, ecu: { ...v.mod.ecu, pines: resto } } }; };

const VACIOS = ['15', '32', '36', '58', '84', '89'];
export function de2013(base) {
  const tres = base.id === '1.0', pre = tres ? 'g3la_' : 'g4la_', nuevo = new Map(NUEVOS.map(c => [corto(c.id), c]));
  const circuitos = conRespaldo(conResto(base).filter(c => !FUERA.has(corto(c.id))).map(c => {
    const k = corto(c.id), n = nuevo.get(k);
    return { ...(n ? { ...n, id: c.id } : variante(c, tres)), fuente: tres && DE_MOTOR.has(k) ? 'Esquema de Hyundai 2015, G 1.0 MPI' : SIN_LAMINA.has(k) ? `${MT}, láminas del i10 2014 y esquema de Hyundai 2019` : MT };
  }).concat(CON_MODULO.map(c => ({ ...c, id: pre + corto(c.id), fuente: SIN_LAMINA.has(corto(c.id)) ? `${MT}, láminas del auto con módulo de carrocería, y esquema de Hyundai 2019` : `${MT}, láminas del auto con módulo de carrocería` }))), tres).map(c => { const k = corto(c.id), otro = c.modulo ? PAREJA[k] : Object.keys(PAREJA).find(p => PAREJA[p] === k); return otro ? { ...c, pareja: pre + otro } : c; });
  const pines = Object.fromEntries(Object.entries(base.pines).filter(([n]) => !VACIOS.includes(n)).map(([n, p]) => [n, [...p]]));
  Object.assign(pines[18], ['W']); pines[13][0] = 'L'; pines[19][0] = 'P'; if (!tres) pines[51][0] = 'G';
  pines[86] = ['G/B', 'Masa de los sensores de oxígeno', 'E116-1 pin 2 y E116-2 pin 2', pre + 'sondas', 'sup'];
  const reemplaza = Object.fromEntries(Object.entries(base.reemplaza).map(([g, id]) => [g, { posicion: pre + 'posicion_sb', cierre: pre + 'cierre_sb' }[corto(id)] || id]).filter(([, id]) => circuitos.some(c => c.id === id)));
  return {
    ...base, nombre: base.nombre.replace(',', ' 2013 a 2017,'), fuente: tres ? `Esquema de Hyundai 2015, G 1.0 MPI, y ${MT[0].toLowerCase() + MT.slice(1)}` : MT, pines, circuitos, reemplaza, enchufes: { ...Object.fromEntries(Object.entries(base.enchufes).filter(([k]) => k !== 'M22')), ...ENCHUFES_13 },
    dudaAnio: 'El frente nuevo llegó a Chile en julio de 2017. Si un 2017 lo trae, mira el cable del pin 18 del computador (E100-K): blanco es la lámina de 2013 a 2017, y rojo con línea naranja la de 2018 a 2019.', 
    anio: { id: '2013', desde: 2013, hasta: 2017, etiqueta: '2013 a 2017', foto: 'icons/grand-i10-2013.webp', sena: 'Parrilla con barras horizontales. Atrás, reflectores rojos alargados en el parachoques.', aviso: 'En estos años las luces y el cierre van armados de dos formas, según si el auto trae módulo de carrocería. Cuenta los cables del botón de emergencia y elígelo abajo.' },
  };
}

// ---------- 2018 a 2019: lo mismo que ya estaba, con su aviso ----------
const SI18 = 'Confirmado con el esquema de Hyundai de 2019. Si tu auto es 2018, comprueba el color del cable antes de cortar.', IA18 = 'Confirmado con el esquema de Hyundai de 2019, salvo los pines que las notas o la fuente marcan como tomados de otro esquema.';
export function de2018(base) {
  const circuitos = conResto(base).map(c => {
    const k = corto(c.id), estado = /^(caja|selector)$/.test(k) || DEL_RESTO.has(k) ? { nivel: 'no', txt: 'La lámina es de 2013 a 2017: no hay una de 2018 a 2019. Confirma pin y color en el auto antes de cortar o empalmar.' } : /europeo|i10 2014|manual de taller/i.test(c.fuente || '') && !/^(bocina|frenos|retroceso|viraje|abs)$/.test(k) ? { nivel: 'parte', txt: IA18 } : { nivel: 'si', txt: base.id === '1.0' && DE_MOTOR.has(k) ? 'Tomado de los esquemas de Hyundai de 2015 y 2019. Comprueba el color del cable antes de cortar.' : SI18 };
    return { ...c, estado };
  });
  return { ...base, nombre: base.nombre.replace(',', ' 2018 a 2019,'), circuitos, dudaAnio: 'El frente nuevo llegó a Chile en julio de 2017. Si un 2017 lo trae, mira el cable del pin 18 del computador (E100-K): blanco es la lámina de 2013 a 2017, y rojo con línea naranja la de 2018 a 2019.', anio: { id: '2018', desde: 2018, hasta: 2019, etiqueta: '2018 a 2019', foto: 'icons/grand-i10-2018.webp', sena: 'Parrilla de panal. Atrás, franja negra con reflectores redondos. La luz diurna, si la trae, va junto al neblinero.', aviso: 'El esquema es de 2019. No hay uno propio de 2018: en ese año comprueba el color del cable antes de cortar.' } };
}
