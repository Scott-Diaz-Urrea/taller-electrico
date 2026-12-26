// Hyundai Grand i10 (BA): sistemas con lámina propia en el manual de taller de 2013 a 2017 (autos sin módulo de carrocería).
// Fuente: SD922-3 (altura de faros), SD945-2 (reloj), SD961-2 (mandos, micrófono y antena), SD961-3 (USB), SD569-2 y 3 (airbag),
// SD929-5 y 6 (maletero y guantera), SD587-5 (freno de mano). El nivel de bencina sale de la lámina del i10 de 2014.
// Los usan los dos motores: grand-i10-2013.js les cambia el prefijo al 1.0.
import { circuito, piezas } from './grand-i10.js';

const { BAT, V, R, CD, DADO, CORTADO, fus, tierra, PANEL } = piezas, NEG = ['masa.masa', 'bat.-', 'masa'], llave = txt => ({ id: 'contacto', txt });
const propio = f => ({ ...f, delEsquema: true }), MEM = propio(fus('fme', 'LUZ INTERIOR', 10, 'Fusible de memoria', PANEL)), ACC = fus('f14a', 'ACC', 10, 'Fusible de accesorios', PANEL), AUDIO = propio(fus('f45r', 'AUDIO', 20, 'Fusible de la radio', PANEL)), F31 = fus('f31', 'TABLERO DE INSTRUMENTOS', 10, 'Fusible del tablero', PANEL);
const TAB = { id: 'tab', tipo: 'modulo', nombre: 'Tablero de instrumentos', conector: 'M01' }, CXTAB = [['bat.+', 'f31.entrada', 'mando'], ['f31.salida', 'tab.A39', 'mando', 'W'], ['tab.A1', 'masa.masa', 'masa', 'B']], ENT = 'tira12';
const RAD = { id: 'rad', tipo: 'modulo', nombre: 'Radio', conector: 'M05' }, CXRAD = [['bat.+', 'f45r.entrada', 'potencia'], ['f45r.salida', 'rad.B12', 'potencia', 'R'], ['bat.+', 'f14a.entrada', 'mando'], ['f14a.salida', 'rad.B11', 'mando', 'G'], ['rad.B24', 'masa.masa', 'masa', 'B']];
const radio = (pines, orden = {}, mas = {}) => ({ mod: { rad: { alim: ['B11'], masa: 'B24', pines: { B12: 'carga', ...pines } }, ...mas }, orden: { rad: orden }, contacto: ['f14a'] });
const EJEMPLO = 'En el dibujo el voltaje de la señal es un ejemplo. Lo que importa es que cambie.', SIN_TOCAR = 'Desconecta la batería y espera unos minutos antes de tocar un enchufe. Nunca uses tester ni lámpara de prueba en los enchufes amarillos.';
// piezas del airbag: enchufe, pines del módulo y colores
const BOLSAS = [['bco', 'Bolsa del conductor', 'M02-D', '2', 'M03-3', 'G/O', '1', 'M03-4', 'L/O'], ['bac', 'Bolsa del copiloto', 'M40', '2', 'M03-6', 'Br', '1', 'M03-5', 'W'], ['pco', 'Pretensor del conductor', 'F39', '1', 'F01-1', 'L', '2', 'F01-2', 'Br'], ['pac', 'Pretensor del copiloto', 'F40', '1', 'F01-4', 'Gr', '2', 'F01-3', 'Y'],
  ['sco', 'Sensor de choque izquierdo', 'E156', '2', 'M03-24', 'Y', '1', 'M03-25', 'B'], ['sac', 'Sensor de choque derecho', 'E157', '2', 'M03-14', 'O', '1', 'M03-15', 'G']];

export const RESTO = [
  circuito({
    id: 'g4la_altura_faros', base: 'faros', nombre: 'Altura de los faros', desc: 'La perilla del tablero manda un voltaje distinto en cada posición. Un motor en cada faro lee ese voltaje y sube o baja la luz.',
    comps: [BAT, fus('f34m', 'MÓDULO 5', 10, 'Fusible del regulador', PANEL), { id: 'per', tipo: 'modulo', nombre: 'Perilla de altura', conector: 'M23' }, { id: 'mi', tipo: 'modulo', nombre: 'Motor del faro izquierdo', conector: 'E132' }, { id: 'md', tipo: 'modulo', nombre: 'Motor del faro derecho', conector: 'E133' }, tierra('Masas GM04, GE103 y GE105')],
    cx: [['bat.+', 'f34m.entrada', 'mando'], ['f34m.salida', 'per.1', 'mando', 'Gr'], ['f34m.salida', 'mi.3', 'mando', 'R'], ['f34m.salida', 'md.3', 'mando', 'R'], ['per.3', 'mi.2', 'mando', 'P'], ['per.3', 'md.2', 'mando', 'L'], ['per.5', 'masa.masa', 'masa', 'B'], ['mi.1', 'masa.masa', 'masa', 'B'], ['md.1', 'masa.masa', 'masa', 'B'], NEG],
    vivo: { mod: { per: { alim: ['1'], masa: '5', pines: { 3: 'tira5' } }, mi: { alim: ['3'], masa: '1', pines: { 2: 'alta' } }, md: { alim: ['3'], masa: '1', pines: { 2: 'alta' } } }, orden: {}, contacto: ['f34m'], controles: [llave('Contacto')] }, donde: { per: 'volante', mi: 'di', md: 'dd', masa: 'frente' },
    diag: [['¿Falla uno o los dos?', V, 'Mira los faros contra una pared', 'Contacto dado, luz baja encendida, girando la perilla', 'Suben y bajan los dos', 'Uno solo: su motor, su enchufe o su masa. Los dos: fusible o perilla.'],
      ['Alimentación del motor.', V, 'Pin 3 (rojo) del E132 (izquierdo) o del E133 (derecho)', DADO, '12 V', 'Sin 12 V en los dos: fusible MÓDULO 5 de 10 A. En uno: su cable rojo.', 'mi.3'],
      ['Señal.', V, 'Pin 2 del E132 (rosado) y del E133 (azul)', 'Contacto dado, girando la perilla', 'Cambia en cada posición, igual en los dos', 'Cambia y el faro no se mueve: motor o masa. No cambia: mide en la perilla.', 'mi.2'],
      ['Perilla.', V, 'M23: pin 1 (gris) 12 V y pin 3 (azul) señal', 'Contacto dado, girando la perilla', '12 V en el 1 y el 3 cambia', 'Con 12 V y masa buena, y el 3 fijo: cambia la perilla.', 'per.3'],
      ['Masas.', CD, 'Pin 1 (negro) del E132 y del E133, y pin 5 (negro) del M23, a negativo de batería', DADO, 'Menos de 0,1 V', 'Izquierdo: GE103. Derecho: GE105. Perilla: GM04.', 'mi.1']],
    notas: ['Depende de la versión.', EJEMPLO, 'La luz de la perilla usa el pin 2 (amarillo) y el pin 4 (negro).'],
  }),
  circuito({
    id: 'g4la_reloj', base: 'tablero_instrumentos', nombre: 'Reloj digital', desc: 'El reloj recibe 12 V siempre, para no perder la hora, y 12 V con la llave en accesorios, para mostrarla.',
    comps: [BAT, MEM, ACC, { id: 'rel', tipo: 'modulo', nombre: 'Reloj', conector: 'M46' }, tierra('Masa GM04')],
    cx: [['bat.+', 'fme.entrada', 'potencia'], ['fme.salida', 'rel.5', 'potencia', 'O'], ['bat.+', 'f14a.entrada', 'mando'], ['f14a.salida', 'rel.7', 'mando', 'G'], ['rel.1', 'masa.masa', 'masa', 'B'], NEG],
    vivo: { mod: { rel: { alim: ['5', '7'], masa: '1', pines: {} } }, orden: {}, contacto: ['f14a'], controles: [llave('Contacto en accesorios')] }, donde: { rel: 'consola', masa: 'tablero' },
    diag: [['Pierde la hora.', V, 'Pin 5 (blanco) del M46', 'Llave afuera', '12 V', 'Sin 12 V: fusible LUZ INTERIOR de 10 A del conector de energía, o cable naranjo.', 'rel.5'],
      ['No se ve.', V, 'Pin 7 (verde) del M46', 'Llave en accesorios', '12 V', 'Sin 12 V: fusible ACC de 10 A. Con 12 V y masa buena: reloj.', 'rel.7'],
      ['Masa.', CD, 'Pin 1 (negro) del M46 a negativo de batería', 'Llave en accesorios', 'Menos de 0,1 V', 'Limpia y aprieta la masa GM04.', 'rel.1']],
    notas: ['Si el auto no trae este reloj, la hora la muestra la radio.', 'La luz de fondo usa el pin 4 (amarillo) y el pin 3 (negro).'],
  }),
  circuito({
    id: 'g4la_mandos_volante', base: 'radio', nombre: 'Mandos de la radio en el volante', desc: 'Todos los botones usan los mismos dos cables. Cada botón pone una resistencia distinta y la radio reconoce cuál apretaste. Los cables pasan por la cinta del volante.',
    comps: [BAT, AUDIO, ACC, RAD, { id: 'bot', tipo: 'interruptor', nombre: 'Botones del volante', conector: 'M02-R', pin: { entrada: '2', salida: '3' } }, tierra('Masa GM01')],
    cx: [...CXRAD, ['rad.B4', 'bot.entrada', 'mando', 'O'], ['bot.salida', 'rad.B17', 'mando', 'L'], NEG],
    vivo: { ...radio({ B4: 'tira5', B17: 'gnd' }), controles: [llave('Contacto en accesorios'), { id: 'bot', txt: 'Botón apretado', comp: 'bot' }] }, donde: { rad: 'consola', bot: 'volante', masa: 'tablero' },
    diag: [['¿Fallan todos?', V, 'Prueba cada botón', 'Radio prendida', 'Responden todos', 'Uno solo: ese botón. Todos: cables o cinta del volante. Si además falla la bocina o prende el testigo del airbag: cinta.'],
      ['Botones y cinta.', R, 'Entre los pines 4 (naranjo) y 17 (azul) del M05-B', CORTADO, 'Un valor distinto con cada botón: buscar arriba 430 ohms, buscar abajo 1,1 k, modo 2,1 k, silencio 3,1 k, volumen arriba 4,6 k y volumen abajo 6,8 k', 'Siempre abierto: cinta, cable o botonera. Un solo botón fuera de su valor: botonera.', 'rad.B4'],
      ['Cables hasta la cinta.', R, 'M05-B pin 4 al M02-R pin 2 (naranjo), y pin 17 al pin 3 (azul)', CORTADO, 'Suenan los dos', 'Suenan, y el paso anterior falló: cinta o botonera.', 'bot.entrada']],
    notas: ['Los valores de cada botón son de la radio de fábrica del i10 de 2014 a 2018, según pinoutguide.com, que da los mismos pines 4 y 17. Tómalos como referencia.', 'Botones: volumen, buscar, silencio y modo. Con Bluetooth agrega voz, contestar y colgar.', 'La luz de los botones usa el M02-R, pines 9 (amarillo) y 8 (negro).', 'Antes de sacar el airbag del volante, desconecta la batería y espera unos minutos.', 'En el dibujo un botón apretado baja la señal a cero. En el auto queda en un valor distinto para cada botón.'],
  }),
  circuito({
    id: 'g4la_microfono', base: 'radio', nombre: 'Micrófono y antena del techo', desc: 'El micrófono del manos libres llega a la radio con dos cables y una malla. La antena trae un amplificador: la radio le manda corriente cuando está prendida.',
    comps: [BAT, AUDIO, ACC, RAD, { id: 'mic', tipo: 'modulo', nombre: 'Micrófono', conector: 'F26' }, { id: 'ant', tipo: 'modulo', nombre: 'Antena del techo', conector: 'F18', pin: { alimentación: '1' } }, tierra('Masa GM01')],
    cx: [...CXRAD, ['rad.B10', 'mic.1', 'mando', 'R'], ['mic.2', 'rad.B22', 'mando', 'B'], ['rad.A18', 'ant.alimentación', 'mando', 'P'], ['ant.masa', 'masa.masa', 'masa'], NEG],
    vivo: { ...radio({ B10: 'tira5', B22: 'gnd' }, { A18: ['+', 'pin:B11'] }, { mic: { alim: [], masa: '2', pines: { 1: 'alta' } } }), controles: [llave('Radio prendida')] }, donde: { rad: 'consola', mic: 'techo', ant: 'techo', masa: 'tablero' },
    diag: [['Mala señal de radio.', V, 'M05-A, pin 18 (rosado)', 'Radio prendida', '12 V', 'Sin 12 V: radio. Con 12 V: mide en la antena.', 'rad.A18'],
      ['Corriente en la antena.', V, 'Pin 1 (negro) del F18, en el techo', 'Radio prendida', '12 V', 'Sin 12 V: cable cortado por el pilar. Con 12 V: base de la antena, su apriete al techo o el cable coaxial.', 'ant.alimentación'],
      ['No te escuchan.', R, 'F26 pin 1 (rojo) al M05-B pin 10, y pin 2 (negro) al pin 22', CORTADO, 'Suenan los dos', 'Suenan: prueba con otro micrófono. No suena uno: cable cortado en el techo o el pilar.', 'mic.1']],
    notas: ['El cable de la antena es negro en el techo y rosado bajo el tablero.', 'La malla del micrófono es negra con línea naranja y va a la masa GM01.', 'La radio recibe además la velocidad por el M05-B, pin 16 (rosado con línea negra).', 'El voltaje del micrófono en el dibujo es un ejemplo.'],
  }),
  circuito({
    id: 'g4la_usb', base: 'radio', nombre: 'Toma USB y auxiliar', desc: 'La radio alimenta el USB con 5 V y recibe por él los datos. El enchufe auxiliar manda el sonido por dos cables, uno para cada lado.',
    comps: [BAT, AUDIO, ACC, RAD, { id: 'usb', tipo: 'modulo', nombre: 'Toma USB y auxiliar', conector: 'M39' }, tierra('Masa GM01')],
    cx: [...CXRAD, ['rad.B7', 'usb.1', 'mando', 'W'], ['rad.B6', 'usb.3', 'mando', 'Y'], ['rad.B18', 'usb.2', 'mando', 'B'], ['rad.B19', 'usb.4', 'masa', 'B/O'], ['usb.16', 'rad.B8', 'mando', 'B'], ['usb.7', 'rad.B21', 'mando', 'W'], ['usb.6', 'rad.B9', 'mando', 'Y'], ['usb.14', 'rad.B20', 'mando', 'G'], ['usb.11', 'masa.masa', 'masa', 'B'], NEG],
    vivo: { ...radio({ B7: '5V', B19: 'gnd', B6: 'alta', B18: 'alta', B8: 'alta', B21: 'alta', B9: 'alta', B20: 'alta' }, {}, { usb: { alim: [], masa: '4', pines: { 1: 'alta', 2: 'alta', 3: 'alta', 16: 'alta', 7: 'alta', 6: 'alta', 14: 'alta', 11: 'alta' } } }), controles: [llave('Contacto en accesorios')] }, donde: { rad: 'consola', usb: 'consola', masa: 'tablero' },
    diag: [['El USB no carga ni lee.', V, 'M39: pin 1 (blanco) contra pin 4 (negro con línea naranja)', 'Radio prendida', '5 V', 'Sin 5 V: mide lo mismo en el M05-B, pines 7 y 19. Ahí tampoco hay: radio.', 'usb.1'],
      ['Carga y no lee.', R, 'Datos: M39 pin 3 al M05-B pin 6 (amarillo), y pin 2 al pin 18 (negro)', CORTADO, 'Suenan los dos y no se tocan entre sí', 'Buenos los cables: prueba otra memoria y después la toma.', 'usb.3'],
      ['Auxiliar con un solo lado.', R, 'Derecho: M39 pin 16 al M05-B pin 8 (negro). Izquierdo: pin 7 al pin 21 (blanco)', CORTADO, 'Suenan los dos', 'Buenos los cables: enchufe auxiliar gastado.', 'usb.7'],
      ['No detecta el auxiliar.', R, 'M39 pin 14 al M05-B pin 20 (verde), y pin 6 al pin 9 (amarillo)', CORTADO, 'Suenan los dos', 'Buenos los cables: el contacto del enchufe auxiliar.', 'usb.14']],
    notas: ['La malla de los cables es el M39, pin 15 (negro con línea naranja), a la masa GM01.', 'La luz de la toma es el M39, pin 8 (amarillo), con masa en el pin 11 (negro).'],
  }),
  circuito({
    id: 'g4la_airbag_bolsas', base: 'airbag', nombre: 'Airbag: bolsas, cinturones y sensores', desc: 'Dos sensores en el frente avisan el golpe al módulo. El módulo dispara las bolsas y los pretensores de los cinturones. Este dibujo sirve para ubicar cada enchufe según el código del escáner: estos cables no se miden.',
    comps: [BAT, fus('f31a', 'AIRBAG', 10, 'Fusible del airbag', PANEL), { id: 'mod', tipo: 'modulo', nombre: 'Módulo del airbag', conector: 'M03 y F01' }, ...BOLSAS.map(([id, nombre, conector]) => ({ id, tipo: 'modulo', nombre, conector, noMedir: true })), tierra('Masa GF05')],
    cx: [['bat.+', 'f31a.entrada', 'mando'], ['f31a.salida', 'mod.M03-1', 'mando', 'P'], ...BOLSAS.flatMap(([id, , , p1, m1, c1, p2, m2, c2]) => [[`mod.${m1}`, `${id}.${p1}`, 'mando', c1], [`mod.${m2}`, `${id}.${p2}`, 'mando', c2]]), ['mod.F01-13', 'masa.masa', 'masa', 'B'], NEG],
    vivo: { mod: { mod: { alim: ['M03-1'], masa: 'F01-13', pines: Object.fromEntries(BOLSAS.flatMap(b => [[b[4], 'alta'], [b[7], 'alta']])) }, ...Object.fromEntries(BOLSAS.map(b => [b[0], { alim: [], masa: '1', pines: { 2: 'alta' } }])) }, orden: {}, contacto: ['f31a'], controles: [llave('Contacto')] },
    donde: { mod: 'consola', bco: 'volante', bac: 'guantera', pco: 'pilares', pac: 'pilares', sco: 'frente', sac: 'frente', masa: 'consola' },
    diag: [['Leer los códigos.', V, 'Escáner que entre al airbag', DADO, 'Nombra la pieza con falla', 'Busca esa pieza en el dibujo: ahí están su enchufe y sus dos cables. ' + SIN_TOCAR],
      ['Fusible.', V, 'AIRBAG de 10 A, los dos lados', DADO, '12 V en ambos lados', 'Quemado: no lo cambies sin leer los códigos.', 'f31a.salida'],
      ['Enchufe de la pieza.', V, 'A la vista, sin tester: seguro bien cerrado, sin óxido ni cables tirantes', 'Batería desconectada y unos minutos de espera', 'Enchufe firme y limpio', 'Suelto o sucio: conéctalo bien, vuelve la batería y borra el código. Si vuelve, cambia la pieza o la cinta del volante.'],
      ['Sensores del frente.', V, 'A la vista: E156 a la izquierda y E157 a la derecha, detrás del parachoques', 'Batería desconectada y unos minutos de espera', 'Bien fijos y secos', 'Tras un choque o un cambio de parachoques es común dejarlos sueltos o desenchufados.']],
    notas: [SIN_TOCAR, 'La bolsa del conductor pasa por la cinta del volante: si el código aparece y se va al girar, revisa la cinta.', 'Con interruptor para anular la bolsa del copiloto (M41): pin 2 (verde con línea naranja) al M03, pin 16, y pin 1 (blanco con línea negra) al pin 26. Su luz es el M32.', 'Con control de estabilidad, el módulo se une al ABS (E140) por el F01, pines 24 (naranjo) y 25 (verde).', 'El testigo del tablero llega al M01-A, pin 6 (amarillo con línea negra).'],
  }),
  circuito({
    id: 'g4la_maletero', base: 'luz_interior', nombre: 'Luz del maletero y de la guantera', desc: 'Las dos luces reciben 12 V siempre. La masa la da un contacto que se cierra al abrir el portón o la guantera.',
    comps: [BAT, MEM, { id: 'lma', tipo: 'ampolleta', nombre: 'Luz del maletero', conector: 'F13', pin: { '+': '1', '-': '3' } }, { id: 'por', tipo: 'interruptor', nombre: 'Contacto del portón', conector: 'R01', pin: { entrada: '1', salida: '2' } }, { id: 'lgu', tipo: 'ampolleta', nombre: 'Luz de la guantera', conector: 'M26', pin: { '+': '2', '-': '1' } }, { id: 'gua', tipo: 'interruptor', nombre: 'Contacto de la guantera', conector: 'M27', pin: { entrada: '2', salida: '1' } }, tierra('Masas GR01 y GM02')],
    cx: [['bat.+', 'fme.entrada', 'potencia'], ['fme.salida', 'lma.+', 'potencia', 'R'], ['lma.-', 'por.entrada', 'mando', 'G'], ['por.salida', 'masa.masa', 'masa', 'B'], ['fme.salida', 'lgu.+', 'potencia', 'Y'], ['lgu.-', 'gua.entrada', 'mando', 'L'], ['gua.salida', 'masa.masa', 'masa', 'B'], NEG],
    vivo: { contacto: [], controles: [{ id: 'por', txt: 'Portón abierto', comp: 'por', ini: 1 }, { id: 'gua', txt: 'Guantera abierta', comp: 'gua' }] }, donde: { lma: 'maletero', por: 'patente', lgu: 'guantera', gua: 'guantera', masa: 'maletero' },
    diag: [['Voltaje en la luz.', V, 'Maletero: pin 1 (rojo) del F13. Guantera: pin 2 (amarillo) del M26', 'Cualquiera', '12 V', 'Falta en las dos: fusible LUZ INTERIOR de 10 A del conector de energía. Falta en una: su cable.', 'lma.+'],
      ['Masa de la luz.', V, 'Maletero: pin 3 (verde) del F13. Guantera: pin 1 (azul) del M26', 'Abriendo y cerrando', '12 V cerrado y casi 0 V abierto', 'Baja y no prende: ampolleta. No baja: sigue con el contacto.', 'lma.-'],
      ['Contacto.', R, 'Maletero: R01, pines 1 (verde) y 2 (negro). Guantera: M27, pines 2 (azul) y 1 (negro)', CORTADO, 'Suena abierto y no suena cerrado', 'No suena nunca: contacto. Suena siempre: la luz queda prendida y descarga la batería.', 'por.entrada']],
    notas: ['Es del auto de cinco puertas.', 'Sin cierre centralizado el contacto del portón es el R04, pin 1 (verde), y toma la masa por su cuerpo.', 'El mismo cable verde avisa al tablero que el portón está abierto: M01-B, pin 2.', 'El motor de la chapa del portón va en el mismo enchufe R01: pin 3 (gris) y masa en el pin 4 (negro).', 'Los cables que pasan por la bisagra del portón se cortan con los años: revísalos primero.'],
  }),
  circuito({
    id: 'g4la_freno_mano', base: 'tablero_instrumentos', nombre: 'Freno de mano y líquido de frenos', desc: 'El testigo rojo de frenos tiene dos causas: el freno de mano puesto o poco líquido. Los dos contactos ponen a masa la misma entrada del tablero.',
    comps: [BAT, F31, TAB, { id: 'fma', tipo: 'interruptor', nombre: 'Contacto del freno de mano', conector: 'F12', pin: { entrada: '1' } }, { id: 'liq', tipo: 'interruptor', nombre: 'Sensor del líquido de frenos', conector: 'E145', pin: { entrada: '1', salida: '2' } }, tierra('Masas GM02 y GE104')],
    cx: [...CXTAB, ['tab.A25', 'fma.entrada', 'mando', 'W'], ['fma.salida', 'masa.masa', 'masa'], ['tab.A25', 'liq.entrada', 'mando', 'G'], ['liq.salida', 'masa.masa', 'masa', 'B/O'], NEG],
    vivo: { mod: { tab: { alim: ['A39'], masa: 'A1', pines: { A25: ENT } } }, orden: {}, contacto: ['f31'], controles: [llave('Contacto'), { id: 'fma', txt: 'Freno de mano puesto', comp: 'fma' }, { id: 'liq', txt: 'Líquido de frenos bajo', comp: 'liq' }] }, donde: { tab: 'tablero', fma: 'consola', liq: 'abs', masa: 'tablero' },
    diag: [['Mira el nivel primero.', V, 'Depósito del líquido de frenos', 'Freno de mano suelto', 'Entre MIN y MAX', 'Bajo: busca pastillas gastadas o una fuga antes de rellenar.'],
      ['¿Cuál de los dos lo prende?', V, 'Desenchufa el E145 y después el F12', 'Contacto dado, freno de mano suelto, nivel bueno', 'El testigo se apaga al soltar el que falla', 'Se apaga con el E145: sensor del líquido. Con el F12: contacto del freno de mano mal ajustado. Con ninguno: cable a masa.', 'liq.entrada'],
      ['Entrada del tablero.', V, 'M01-A, pin 25 (blanco con línea negra)', 'Contacto dado, poniendo y soltando el freno de mano', 'Casi 0 V puesto y sube al soltar', 'Cambia y el testigo no: tablero. No cambia: cable o contacto.', 'tab.A25'],
      ['Masa del sensor.', CD, 'Pin 2 (negro con línea naranja) del E145 a negativo de batería', DADO, 'Menos de 0,1 V', 'Limpia y aprieta la masa GE104.', 'liq.salida']],
    notas: ['El cable sale blanco con línea negra del tablero, se divide en la caja del panel y llega blanco al freno de mano y verde al sensor del líquido.', 'Hacia el freno de mano hay un diodo en la caja del panel: con el tester en continuidad ese cable suena en un solo sentido.', 'El contacto del freno de mano toma la masa por su cuerpo: revisa que esté apretado.', 'Si prende junto con el testigo del ABS, lee primero los códigos del ABS.'],
  }),
  circuito({
    id: 'g4la_bencina', base: 'tablero_instrumentos', nombre: 'Nivel de bencina', desc: 'El flotador del estanque es una resistencia que cambia con el nivel. El tablero la lee por dos cables y mueve el marcador.',
    comps: [BAT, F31, TAB, { id: 'flo', tipo: 'terminador', nombre: 'Flotador del estanque', conector: 'F09', pin: { a: '1', b: '3' } }, tierra('Masa GM02')],
    cx: [...CXTAB, ['tab.A14', 'flo.a', 'mando', 'G/O'], ['flo.b', 'tab.A16', 'mando', 'B'], NEG],
    vivo: { mod: { tab: { alim: ['A39'], masa: 'A1', pines: { A14: 'tira5', A16: 'gnd' } } }, orden: {}, contacto: ['f31'], controles: [llave('Contacto')] }, donde: { tab: 'tablero', flo: 'estanque', masa: 'tablero' },
    diag: [['Flotador.', R, 'Entre los pines 1 (verde con línea naranja) y 3 (rojo) del F09', CORTADO, 'Una resistencia que cambia sin saltos al mover el flotador', 'Abierta o con saltos: flotador.', 'flo.a'],
      ['Cables.', R, 'M01-A pin 14 (verde con línea naranja) al F09 pin 1, y M01-A pin 16 (negro) al F09 pin 3', CORTADO, 'Suenan los dos', 'No suena uno: cable cortado, o el enchufe bajo el asiento trasero sucio.', 'tab.A14'],
      ['Señal en el tablero.', V, 'M01-A, pin 14 (verde con línea naranja)', DADO, 'Cambia con el nivel', 'Cambia y el marcador no se mueve: tablero.', 'tab.A14']],
    notas: ['El cable de la señal es verde con línea naranja en las dos puntas. El de masa cambia en el camino: negro en el tablero y rojo en el estanque.', EJEMPLO, 'La bomba de combustible va en el mismo enchufe F09, pines 4 y 5.', 'Al abrir el estanque trabaja con ventilación y sin chispas.'],
  }),
];
