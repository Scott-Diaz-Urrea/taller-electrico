// Hyundai Grand i10 (BA) de 2013 a 2017, los dos motores. Parte de los circuitos de 2018 a 2019 y cambia lo que es distinto.
// Fuente: manual de taller Hyundai 2013 a 2017, láminas «Sin TACU & BCM», que son las de la caja con fusibles y relés de la tabla
// chilena: SD313 (computador), SD373 (carga), SD360 (partida), SD253, SD921, SD924, SD925, SD926, SD927, SD929, SD941, SD954, SD961,
// SD968, SD587, SD569, SD563, SD450, SD436, SD878 y SD945. Control de motor del 1.0: esquema Hyundai 2015, G 1.0 MPI.
// En estos años el módulo de carrocería va con otra caja y otros pines (M04): los circuitos de 2019 que dependen de él no se copian.
// `estado` de cada circuito: nivel 'si' (hay lámina de esos años), 'parte' o 'no', y qué se le dice al mecánico.
import { circuito, piezas, colores } from './grand-i10.js';

const { BAT, F26, V, R, CD, DADO, fus, tierra, PANEL } = piezas, MT = 'Manual de taller Hyundai 2013 a 2017';
const foco = (id, nombre, conector, mas, menos) => ({ id, tipo: 'ampolleta', nombre, conector, pin: { '+': mas, '-': menos } }), llave = txt => ({ id: 'contacto', txt });
const MEM = { ...fus('fme', 'LUZ INTERIOR', 10, 'Fusible de memoria', PANEL), delEsquema: true }, NEG = ['masa.masa', 'bat.-', 'masa'], IG2 = { id: 'ig2', tipo: 'interruptor', nombre: 'Chapa de contacto (IG2)' };
const CONMOD = x => `Con módulo de carrocería ${x}, y este dibujo no corresponde. Lo trae si el botón de emergencia tiene cuatro cables. Sin módulo tiene ocho.`;

// ---------- circuitos que en estos años van armados de otra forma ----------
const NUEVOS = [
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
      ['Fusibles.', V, 'Baja: FARO DE LUCES DE CRUCE de 20 A y los dos de 10 A. Alta: FARO DE LA LUZ DE CAR- de 15 A', 'Contacto dado, faros encendidos', '12 V en ambos lados', 'Quemado: busca el portalámparas derretido o el cable de ese faro a masa.', 'f22.salida'],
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
const NO = 'No hay lámina de este circuito para 2013 a 2017: se muestra el de 2019. Confirma pin y color en el auto antes de cortar o empalmar.';
const PARTE = {
  posicion_sb: 'Confirmados la palanca y el relé. Los cables de cada luz son los de 2019: compruébalos.', iluminacion: 'Confirmadas la palanca y las luces de los botones. El fusible y la botonera de la puerta son los de 2019: compruébalos.',
  aire: 'Confirmado el lado del computador. El mando del aire (M07) y el enchufe del compresor son los de 2019: compruébalos.', toma: 'Confirmadas las dos tomas. El relé y su mando son los de 2019: compruébalos.',
  tablero: 'Confirmadas la alimentación, las masas y la red. El sensor de aceite y el de bencina son los de 2019: compruébalos.', red_can: 'Confirmados el computador, el tablero y los demás módulos. Los cables de la toma de diagnóstico son los de 2019: compruébalos.',
  boton: 'Confirmados el botón, el freno y la partida. La alimentación del módulo es la de 2019: compruébala.', llave_int: 'Confirmadas las manillas de las puertas. Las antenas, el zumbador y la alimentación son los de 2019: compruébalos.',
};
const SIN_LAMINA = new Set(['limpia', 'luneta', 'vidrios', 'vidrio_ac', 'vidrio_ti', 'vidrio_td', 'desempanador', 'calefaccion', 'cierre_sb', 'contacto_boton', 'camara', 'neumaticos', 'espejos', 'cinturon']);
// dependen del módulo de carrocería de 2019, que en estos años tiene otros pines
const FUERA = new Set(['posicion', 'cierre', 'diurnas', 'alarma', 'sensores']);
const DE_MOTOR = new Set(['alimentacion', 'inyectores', 'encendido', 'sondas', 'levas', 'ciguenal', 'map', 'temperatura', 'picado', 'mariposa', 'pedal', 'valvulas', 'bomba', 'presion_ac', '5v', 'embrague', 'velocidad']);
// color por punto, en todos los circuitos
const COLOR = { 'ecu.18': 'W', 'ecu.19': 'P', 'ecu.13': 'L', 'rad.B11': 'G' };
const TXT = [['Pin 18 (rojo con línea naranja)', 'Pin 18 (blanco)'], ['rosado con línea negra al pin 19', 'rosado al pin 19'], ['pin 11 (gris) con accesorios', 'pin 11 (verde) con accesorios']];
// por circuito: color, cables que se quitan o agregan, piezas, textos, notas que se quitan (sin) o se agregan (mas)
const alPal = { quita: ['bcm', 'tab', 'fme', 'f31'], pal: { entrada: '1', salida: '5' }, cx: [['relp.85', 'pal.entrada', 'mando', 'P/B'], ['pal.salida', 'masa.masa', 'masa', 'B']], vivo: { mod: undefined, orden: {}, contacto: [], controles: [{ id: 'pal', txt: 'Luces de posición', comp: 'pal' }] } };
const ORDEN_PAL = ['Orden del relé.', V, 'M02-L, pin 1 (rosado con línea negra)', 'Encendiendo y apagando', '12 V apagadas, casi 0 V encendidas', 'No baja: palanca, o su masa en el pin 5 (negro, GM04). Baja y no prenden: relé. Sin voltaje: fusible B+3 de 40 A o bobina del relé.', 'pal.entrada'];
const AJUSTES = {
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
  frenos: { color: { 'ssem.8': 'G/B', 'int2.entrada': 'O' }, txt: [['8 (gris)', '8 (verde con línea negra)']] },
  retroceso: { txt: [['pin 22 (gris con línea naranja)', 'pin 22 (verde)']] },
  calefaccion: { txt: [['avisa al computador (pin 89) y al mando del aire (M07, pin 15)', 'avisa al mando del aire (M07, pin 15)']] },
  limpia: { txt: [[' y, por el fusible LIMPIAPARABRISAS DELANTERO, al pin 36 del computador', '']] },
  plegado: { txt: [['M04-C, pin 11 (rosado) para plegar y pin 10 (amarillo con línea negra) para abrir', 'M04-C, pin 5 (rosado) para plegar y pin 4 (amarillo con línea negra) para abrir']] },
  red_can: { txt: [['M04-B, pines 7 (naranjo) y 8 (verde)', 'M04-B, pines 5 (naranjo) y 6 (verde)']] },
  posicion_sb: { ...alPal, nombre: 'Luces de posición, cola y patente', desc: 'La palanca pone a masa la bobina del relé de luces de posición. De ahí salen dos fusibles: uno para el lado izquierdo y otro para el derecho, la patente y la luz de los botones.', paso: ['Orden del relé.', ORDEN_PAL], fueraPaso: 'Palanca.', sin: /M22/, mas: [CONMOD('las luces de posición salen directo de la caja del panel')] },
  iluminacion: { ...alPal, paso: ['Orden del relé.', ORDEN_PAL], txt: [['emergencia M22 pin 4', 'emergencia M22 pin 2'], [' Sin módulo de carrocería el botón de emergencia es el M21, pines 2 y 3.', '']], eme: { pin: { '+': '2', '-': '3' } } },
  cierre_sb: { nombre: 'Cierre centralizado', mas: [CONMOD('el cierre lo maneja el módulo')] },
};
const corto = id => id.slice(5);

const cable = (x, cod) => { const [color, franja] = colores(cod); return { ...x, cod, color, franja }; };
function variante(c, tres) {
  const a = AJUSTES[corto(c.id)] || {}, pares = [...TXT, ...(a.txt || [])], t = s => pares.reduce((r, [p, q]) => r.replaceAll(p, q), s), col = { ...COLOR, ...(tres ? {} : { 'ecu.51': 'G' }), ...a.color }, fuera = new Set(a.quita);
  const de = r => r.slice(0, r.indexOf('.')), comps = [...c.componentes, ...(a.piezas || [])].filter(k => !fuera.has(k.id)).map(k => ({ ...k, ...(k.id === 'pal' && a.pal ? { pin: a.pal } : {}), ...(k.id === 'alt' ? a.alt : {}), ...(k.id === 'eme' ? a.eme : {}) }));
  const pinDe = r => comps.find(k => k.id === de(r))?.pin?.[r.slice(r.indexOf('.') + 1)];
  const nuevas = circuito({ comps, cx: a.cx || [], vivo: c.vivo, diag: a.paso ? [a.paso[1]] : [] });
  const viejas = c.conexiones.filter(x => !fuera.has(de(x.desde)) && !fuera.has(de(x.hasta)) && !(a.pal && x.desde === 'pal.salida')).map(x => x.hasta === 'ecu.84' ? { ...x, hasta: 'ecu.86', pinHasta: '86' } : x).map(x => { const k = col[x.desde] || col[x.hasta]; return k ? cable(x, k) : x; }).map(x => a.alt || a.eme ? { ...x, pinDesde: pinDe(x.desde) ?? x.pinDesde, pinHasta: pinDe(x.hasta) ?? x.pinHasta } : x);
  return {
    ...c, nombre: a.nombre || c.nombre, desc: t(a.desc || c.desc), componentes: comps, conexiones: [...viejas, ...nuevas.conexiones], vivo: quita84({ ...c.vivo, ...a.vivo }), donde: Object.fromEntries(Object.entries(c.donde).filter(([k]) => !fuera.has(k))),
    variantes: [...c.variantes.filter(n => !a.sin?.test(n)).map(t), ...(a.mas || [])],
    diagnostico: c.diagnostico.filter(p => p.paso !== a.fueraPaso).map(p => a.paso?.[0] === p.paso ? nuevas.diagnostico[0] : { ...p, medir: { ...p.medir, punto: t(p.medir.punto) }, esperado: t(p.esperado), siNo: t(p.siNo) }),
  };
}
// el pin 84 está vacío: la masa del sensor inferior va por el 86
const quita84 = v => { const p = v.mod?.ecu?.pines; if (!p || !('84' in p)) return v; const { 84: _, ...resto } = p; return { ...v, mod: { ...v.mod, ecu: { ...v.mod.ecu, pines: resto } } }; };

const estadoDe = (k, tres) => PARTE[k] ? { nivel: 'parte', txt: PARTE[k] } : SIN_LAMINA.has(k) ? { nivel: 'no', txt: NO } : { nivel: 'si', txt: `Confirmado con ${tres && DE_MOTOR.has(k) ? 'el esquema de Hyundai de 2015' : 'el manual de taller de 2013 a 2017'}.` };
const VACIOS = ['15', '32', '36', '58', '84', '89'];
export function de2013(base) {
  const tres = base.id === '1.0', pre = tres ? 'g3la_' : 'g4la_', nuevo = new Map(NUEVOS.map(c => [corto(c.id), c]));
  const circuitos = base.circuitos.filter(c => !FUERA.has(corto(c.id))).map(c => {
    const k = corto(c.id), n = nuevo.get(k), estado = estadoDe(k, tres);
    return { ...(n ? { ...n, id: c.id } : variante(c, tres)), estado, fuente: estado.nivel === 'no' ? c.fuente : tres && DE_MOTOR.has(k) ? 'Esquema de Hyundai 2015, G 1.0 MPI' : estado.nivel === 'parte' ? `${MT}, y esquema de Hyundai 2019 donde se indica` : MT };
  });
  const pines = Object.fromEntries(Object.entries(base.pines).filter(([n]) => !VACIOS.includes(n)).map(([n, p]) => [n, [...p]]));
  Object.assign(pines[18], ['W']); pines[13][0] = 'L'; pines[19][0] = 'P'; if (!tres) pines[51][0] = 'G';
  pines[86] = ['G/B', 'Masa de los sensores de oxígeno', 'E116-1 pin 2 y E116-2 pin 2', pre + 'sondas', 'sup'];
  const reemplaza = Object.fromEntries(Object.entries(base.reemplaza).map(([g, id]) => [g, { posicion: pre + 'posicion_sb', cierre: pre + 'cierre_sb' }[corto(id)] || id]).filter(([, id]) => circuitos.some(c => c.id === id)));
  return {
    ...base, nombre: base.nombre.replace(',', ' 2013 a 2017,'), fuente: tres ? `Esquema de Hyundai 2015, G 1.0 MPI, y ${MT[0].toLowerCase() + MT.slice(1)}` : MT, pines, circuitos, reemplaza, enchufes: Object.fromEntries(Object.entries(base.enchufes).filter(([k]) => k !== 'M22')),
    anio: { id: '2013', desde: 2013, hasta: 2017, etiqueta: '2013 a 2017', aviso: 'Se dibuja el auto sin módulo de carrocería. Para saber si el tuyo lo trae, cuenta los cables del botón de emergencia: con ocho no lo trae, con cuatro sí. Con módulo, las luces salen directo de la caja del panel y sus dibujos no corresponden.' },
  };
}

// ---------- 2018 a 2019: lo mismo que ya estaba, con su aviso ----------
const SI18 = 'Confirmado con el esquema de Hyundai de 2019. Si tu auto es 2018, comprueba el color del cable antes de cortar.', IA18 = 'Confirmado con el esquema de Hyundai de 2019, salvo los pines que las notas o la fuente marcan como tomados de otro esquema.';
export function de2018(base) {
  const circuitos = base.circuitos.map(c => {
    const k = corto(c.id), estado = /^(caja|selector)$/.test(k) ? { nivel: 'no', txt: 'La lámina es de 2013 a 2017: no hay una de 2018 a 2019. Confirma pin y color en el auto antes de cortar o empalmar.' } : /europeo|i10 2014|manual de taller/i.test(c.fuente || '') && !/^(bocina|frenos|retroceso|viraje|abs)$/.test(k) ? { nivel: 'parte', txt: IA18 } : { nivel: 'si', txt: base.id === '1.0' && DE_MOTOR.has(k) ? 'Tomado de los esquemas de Hyundai de 2015 y 2019. Comprueba el color del cable antes de cortar.' : SI18 };
    return { ...c, estado };
  });
  return { ...base, nombre: base.nombre.replace(',', ' 2018 a 2019,'), circuitos, anio: { id: '2018', desde: 2018, hasta: 2019, etiqueta: '2018 a 2019', aviso: 'El esquema es de 2019. No hay uno propio de 2018: en ese año comprueba el color del cable antes de cortar.' } };
}
