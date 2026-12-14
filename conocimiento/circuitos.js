// Circuitos tipo (ver formato.js). Son la forma GENERAL de cada circuito, sin
// colores de cable, números de pin de conector ni amperajes de un modelo: esos
// datos se levantan en el auto. La app debe mostrarlos siempre como
// "referencia general", nunca como el diagrama de un vehículo.
//
// componentes: { id, tipo (id del catálogo de componentes.js), nombre }
// conexiones:  { desde: 'componente.pin', hasta: 'componente.pin', rol }
//              rol: 'potencia' (corriente de trabajo), 'mando' (señal o
//              bobina de relé), 'masa'
// diagnostico: pasos en orden. Cada paso dice qué medir y qué esperar; si el
//              resultado no es el esperado, `siNo` dice dónde está la falla.
import { FUENTES } from './formato.js';

export const CIRCUITOS = [
  {
    id: 'luces_freno',
    nombre: 'Luces de freno',
    desc: 'Al pisar el freno, el interruptor del pedal cierra el circuito y se encienden las luces de freno.',
    componentes: [
      { id: 'bat', tipo: 'bateria', nombre: 'Batería' },
      { id: 'fus', tipo: 'fusible', nombre: 'Fusible de luces de freno' },
      { id: 'int', tipo: 'interruptor', nombre: 'Interruptor del pedal de freno' },
      { id: 'izq', tipo: 'ampolleta', nombre: 'Luz de freno izquierda' },
      { id: 'der', tipo: 'ampolleta', nombre: 'Luz de freno derecha' },
      { id: 'cen', tipo: 'ampolleta', nombre: 'Tercera luz de freno' },
      { id: 'masa', tipo: 'masa', nombre: 'Masa trasera' },
    ],
    conexiones: [
      { desde: 'bat.+', hasta: 'fus.entrada', rol: 'potencia' },
      { desde: 'fus.salida', hasta: 'int.entrada', rol: 'potencia' },
      { desde: 'int.salida', hasta: 'izq.+', rol: 'potencia' },
      { desde: 'int.salida', hasta: 'der.+', rol: 'potencia' },
      { desde: 'int.salida', hasta: 'cen.+', rol: 'potencia' },
      { desde: 'izq.-', hasta: 'masa.masa', rol: 'masa' },
      { desde: 'der.-', hasta: 'masa.masa', rol: 'masa' },
      { desde: 'cen.-', hasta: 'masa.masa', rol: 'masa' },
      { desde: 'masa.masa', hasta: 'bat.-', rol: 'masa' },
    ],
    diagnostico: [
      { paso: '¿Fallan todas las luces de freno o solo una?', medir: null, esperado: 'Si falla una sola, ir directo a su ampolleta, portalámparas y masa (último paso).', siNo: null },
      { paso: 'Revisar el fusible de luces de freno.', medir: { prueba: 'voltaje', punto: 'Ambos lados del fusible', condicion: 'Contacto según el auto' }, esperado: '12 V en ambos lados', siNo: 'Fusible cortado: reemplazar por el MISMO amperaje y buscar el corto si se vuelve a quemar.' },
      { paso: 'Entrada del interruptor del pedal.', medir: { prueba: 'voltaje', punto: 'Cable de entrada del interruptor', condicion: 'Pedal suelto' }, esperado: '12 V', siNo: 'Corte entre el fusible y el interruptor.' },
      { paso: 'Salida del interruptor del pedal.', medir: { prueba: 'voltaje', punto: 'Cable de salida del interruptor', condicion: 'Pedal pisado' }, esperado: '12 V con el pedal pisado y 0 V con el pedal suelto', siNo: 'Interruptor dañado o mal ajustado.' },
      { paso: 'Alimentación en el portalámparas.', medir: { prueba: 'voltaje', punto: 'Positivo del portalámparas', condicion: 'Pedal pisado' }, esperado: '12 V', siNo: 'Corte en el cable entre el interruptor y la luz.' },
      { paso: 'Masa del portalámparas y ampolleta.', medir: { prueba: 'caida_voltaje', punto: 'Masa del portalámparas a negativo de batería', condicion: 'Pedal pisado' }, esperado: 'Casi 0 V (ver caída en una conexión)', siNo: 'Masa deficiente; si la masa está bien, revisar la ampolleta y el portalámparas.' },
    ],
    variantes: [
      'En muchos autos recientes el interruptor del pedal le avisa a un módulo (BCM) y es el módulo el que enciende las luces; el interruptor también informa al computador del motor y al control de crucero.',
      'Con luces LED, una falla puede estar dentro del grupo óptico y no en la "ampolleta".',
      'Si al pisar el freno se encienden luces que no corresponden (o se apaga la de posición), suele ser una masa compartida deficiente.',
    ],
    confianza: 'alta',
  },
  {
    id: 'partida',
    nombre: 'Sistema de partida',
    desc: 'La llave (o el botón) en posición de partida activa el relé de partida; este manda 12 V al borne 50 del automático, que conecta el positivo grueso (30) al motor de partida.',
    componentes: [
      { id: 'bat', tipo: 'bateria', nombre: 'Batería' },
      { id: 'fus', tipo: 'fusible', nombre: 'Fusible del relé de partida' },
      { id: 'llave', tipo: 'interruptor', nombre: 'Contacto (posición de partida)' },
      { id: 'seg', tipo: 'interruptor', nombre: 'Interruptor de neutro / embrague' },
      { id: 'rel', tipo: 'rele', nombre: 'Relé de partida' },
      { id: 'mp', tipo: 'motor_partida', nombre: 'Motor de partida' },
      { id: 'masa', tipo: 'masa', nombre: 'Masa motor / caja' },
    ],
    conexiones: [
      { desde: 'bat.+', hasta: 'mp.30', rol: 'potencia' },
      { desde: 'bat.+', hasta: 'fus.entrada', rol: 'mando' },
      { desde: 'fus.salida', hasta: 'rel.30', rol: 'mando' },
      { desde: 'bat.+', hasta: 'llave.entrada', rol: 'mando' },
      { desde: 'llave.salida', hasta: 'seg.entrada', rol: 'mando' },
      { desde: 'seg.salida', hasta: 'rel.86', rol: 'mando' },
      { desde: 'rel.85', hasta: 'masa.masa', rol: 'masa' },
      { desde: 'rel.87', hasta: 'mp.50', rol: 'mando' },
      { desde: 'mp.masa', hasta: 'masa.masa', rol: 'masa' },
      { desde: 'masa.masa', hasta: 'bat.-', rol: 'masa' },
    ],
    diagnostico: [
      { paso: 'Estado de la batería.', medir: { prueba: 'voltaje', punto: 'Bornes de la batería', condicion: 'Motor apagado, en reposo' }, esperado: '12,4 V o más (ver tabla de carga de batería)', siNo: 'Cargar o probar la batería antes de seguir.' },
      { paso: '¿Qué hace al dar partida: nada, un clic, o gira lento?', medir: null, esperado: 'Nada → revisar mando (pasos siguientes). Clic sin giro → borne 30, cables y automático. Gira lento → batería, cables y masas.', siNo: null },
      { paso: 'Señal en el borne 50.', medir: { prueba: 'voltaje', punto: 'Borne 50 del motor de partida', condicion: 'Dando partida' }, esperado: 'Cercano al voltaje de batería', siNo: 'Falla en el mando: revisar relé, fusible, contacto e interruptor de neutro/embrague.' },
      { paso: 'Voltaje en el borne 30 al dar partida.', medir: { prueba: 'voltaje', punto: 'Borne 30 del motor de partida', condicion: 'Dando partida' }, esperado: 'Igual o casi igual al de la batería en ese momento', siNo: 'Pérdida en el cable positivo o sus terminales.' },
      { paso: 'Caída de voltaje en el lado positivo.', medir: { prueba: 'caida_voltaje', punto: 'Borne + de batería a borne 30', condicion: 'Dando partida' }, esperado: 'Ver caída en cables de partida', siNo: 'Cable o terminales positivos con resistencia: limpiar o reemplazar.' },
      { paso: 'Caída de voltaje en la masa.', medir: { prueba: 'caida_voltaje', punto: 'Carcasa del motor de partida a borne − de batería', condicion: 'Dando partida' }, esperado: 'Ver caída en cables de partida', siNo: 'Masa de motor o caja deficiente.' },
      { paso: 'Si llegan 50 y 30 buenos y las masas están bien pero no gira.', medir: null, esperado: '—', siNo: 'Motor de partida o su automático dañado.' },
    ],
    variantes: [
      'Autos antiguos: sin relé, la llave alimenta directo el borne 50.',
      'Autos con botón de encendido o inmovilizador: el computador decide si activa el relé; si no hay señal, revisar llave/inmovilizador con escáner.',
      'Cajas automáticas: el interruptor es de posición P/N; manuales: de embrague pisado (no todos los autos lo tienen).',
    ],
    confianza: 'alta',
  },
  {
    id: 'carga',
    nombre: 'Sistema de carga (alternador)',
    desc: 'Con el motor en marcha el alternador entrega corriente por B+ a la batería. La luz testigo se apaga cuando el alternador carga.',
    componentes: [
      { id: 'bat', tipo: 'bateria', nombre: 'Batería' },
      { id: 'fp', tipo: 'fusible', nombre: 'Fusible principal / eslabón fusible' },
      { id: 'alt', tipo: 'alternador', nombre: 'Alternador' },
      { id: 'llave', tipo: 'interruptor', nombre: 'Contacto (15)' },
      { id: 'tes', tipo: 'ampolleta', nombre: 'Testigo de carga' },
      { id: 'masa', tipo: 'masa', nombre: 'Masa motor' },
    ],
    conexiones: [
      { desde: 'alt.B+', hasta: 'fp.entrada', rol: 'potencia' },
      { desde: 'fp.salida', hasta: 'bat.+', rol: 'potencia' },
      { desde: 'bat.+', hasta: 'llave.entrada', rol: 'mando' },
      { desde: 'llave.salida', hasta: 'tes.+', rol: 'mando' },
      { desde: 'tes.-', hasta: 'alt.D+', rol: 'mando' },
      { desde: 'alt.masa', hasta: 'masa.masa', rol: 'masa' },
      { desde: 'masa.masa', hasta: 'bat.-', rol: 'masa' },
    ],
    diagnostico: [
      { paso: 'Batería en reposo.', medir: { prueba: 'voltaje', punto: 'Bornes de la batería', condicion: 'Motor apagado' }, esperado: '12,4 V o más', siNo: 'Cargar la batería y probarla: una batería mala hace parecer que el alternador no carga.' },
      { paso: 'Testigo de carga.', medir: null, esperado: 'Encendido con contacto y motor apagado; se apaga al arrancar', siNo: 'Si no enciende con contacto: ampolleta, circuito del testigo o alternador sin excitación.' },
      { paso: 'Voltaje de carga.', medir: { prueba: 'voltaje', punto: 'Bornes de la batería', condicion: 'Motor en marcha' }, esperado: 'Ver voltaje de carga con el motor en marcha', siNo: 'Bajo: correa, conexiones o alternador. Alto: regulador.' },
      { paso: 'Carga con consumos.', medir: { prueba: 'voltaje', punto: 'Bornes de la batería', condicion: 'Motor en marcha con luces, ventilador y desempañador encendidos' }, esperado: 'Que se mantenga en rango (puede bajar un poco)', siNo: 'Alternador que no da la corriente necesaria.' },
      { paso: 'Pérdida en el cable de carga.', medir: { prueba: 'caida_voltaje', punto: 'B+ del alternador a borne + de batería', condicion: 'Motor en marcha con consumos' }, esperado: 'Pocas décimas de volt como máximo', siNo: 'Fusible principal, cable o terminal con resistencia.' },
    ],
    variantes: [
      'Muchos autos japoneses rotulan los bornes del alternador como B, L (testigo), S (sensado) e IG.',
      'En autos recientes el computador controla el alternador (carga inteligente) y puede tener sensor de batería en el borne negativo: el voltaje varía a propósito.',
    ],
    confianza: 'alta',
  },
  {
    id: 'electroventilador',
    nombre: 'Electroventilador del radiador',
    desc: 'Cuando el motor se calienta, un termocontacto o el computador del motor manda a masa la bobina del relé, y el relé alimenta el ventilador.',
    componentes: [
      { id: 'bat', tipo: 'bateria', nombre: 'Batería' },
      { id: 'fusp', tipo: 'fusible', nombre: 'Fusible del ventilador (potencia)' },
      { id: 'fusm', tipo: 'fusible', nombre: 'Fusible de mando (contacto)' },
      { id: 'rel', tipo: 'rele', nombre: 'Relé del ventilador' },
      { id: 'ven', tipo: 'motor', nombre: 'Electroventilador' },
      { id: 'mando', tipo: 'modulo', nombre: 'Computador del motor o termocontacto' },
      { id: 'masa', tipo: 'masa', nombre: 'Masa' },
    ],
    conexiones: [
      { desde: 'bat.+', hasta: 'fusp.entrada', rol: 'potencia' },
      { desde: 'fusp.salida', hasta: 'rel.30', rol: 'potencia' },
      { desde: 'rel.87', hasta: 'ven.+', rol: 'potencia' },
      { desde: 'ven.-', hasta: 'masa.masa', rol: 'masa' },
      { desde: 'bat.+', hasta: 'fusm.entrada', rol: 'mando' },
      { desde: 'fusm.salida', hasta: 'rel.86', rol: 'mando' },
      { desde: 'rel.85', hasta: 'mando.salidas', rol: 'mando' },
      { desde: 'mando.masa', hasta: 'masa.masa', rol: 'masa' },
      { desde: 'masa.masa', hasta: 'bat.-', rol: 'masa' },
    ],
    diagnostico: [
      { paso: 'Probar el ventilador directo.', medir: null, esperado: 'Gira alimentándolo con cables con fusible desde la batería', siNo: 'Ventilador dañado o trabado.' },
      { paso: 'Potencia en el relé.', medir: { prueba: 'voltaje', punto: 'Borne 30 del relé (en la base)', condicion: 'Cualquiera' }, esperado: '12 V', siNo: 'Fusible de potencia o cable.' },
      { paso: 'Mando del relé (positivo).', medir: { prueba: 'voltaje', punto: 'Borne 86 del relé (en la base)', condicion: 'Contacto encendido' }, esperado: '12 V', siNo: 'Fusible de mando o cable.' },
      { paso: 'Orden de encendido.', medir: { prueba: 'voltaje', punto: 'Borne 85 del relé', condicion: 'Motor caliente, o activación con escáner' }, esperado: 'Baja a casi 0 V cuando se ordena encender', siNo: 'El mando no ordena: revisar sensor de temperatura, termocontacto o computador (con escáner).' },
      { paso: 'Relé.', medir: { prueba: 'voltaje', punto: 'Borne 87 del relé', condicion: 'Orden de encendido activa' }, esperado: '12 V', siNo: 'Relé dañado.' },
      { paso: 'Masa del ventilador.', medir: { prueba: 'caida_voltaje', punto: 'Negativo del ventilador a borne − de batería', condicion: 'Ventilador funcionando' }, esperado: 'Casi 0 V', siNo: 'Masa deficiente.' },
    ],
    variantes: [
      'Muchos autos tienen dos velocidades (dos relés o una resistencia) o dos ventiladores.',
      'Los autos recientes pueden usar un módulo de control por PWM en vez de relés: el ventilador cambia de velocidad gradualmente.',
      'El aire acondicionado también suele pedir el ventilador.',
    ],
    confianza: 'alta',
  },
  {
    id: 'bocina',
    nombre: 'Bocina',
    desc: 'Al presionar el botón, se cierra la masa de la bobina del relé de bocina y el relé alimenta la bocina.',
    componentes: [
      { id: 'bat', tipo: 'bateria', nombre: 'Batería' },
      { id: 'fus', tipo: 'fusible', nombre: 'Fusible de bocina' },
      { id: 'rel', tipo: 'rele', nombre: 'Relé de bocina' },
      { id: 'boc', tipo: 'bocina', nombre: 'Bocina' },
      { id: 'pul', tipo: 'interruptor', nombre: 'Botón de bocina (en el volante)' },
      { id: 'masa', tipo: 'masa', nombre: 'Masa' },
    ],
    conexiones: [
      { desde: 'bat.+', hasta: 'fus.entrada', rol: 'potencia' },
      { desde: 'fus.salida', hasta: 'rel.30', rol: 'potencia' },
      { desde: 'fus.salida', hasta: 'rel.86', rol: 'mando' },
      { desde: 'rel.87', hasta: 'boc.+', rol: 'potencia' },
      { desde: 'boc.-', hasta: 'masa.masa', rol: 'masa' },
      { desde: 'rel.85', hasta: 'pul.entrada', rol: 'mando' },
      { desde: 'pul.salida', hasta: 'masa.masa', rol: 'masa' },
      { desde: 'masa.masa', hasta: 'bat.-', rol: 'masa' },
    ],
    diagnostico: [
      { paso: 'Probar la bocina directo.', medir: null, esperado: 'Suena alimentándola con cables con fusible desde la batería', siNo: 'Bocina dañada.' },
      { paso: 'Fusible de bocina.', medir: { prueba: 'voltaje', punto: 'Ambos lados del fusible', condicion: 'Cualquiera' }, esperado: '12 V en ambos lados', siNo: 'Fusible cortado.' },
      { paso: 'Botón y su cable.', medir: { prueba: 'voltaje', punto: 'Borne 85 del relé', condicion: 'Presionando el botón' }, esperado: 'Baja a casi 0 V al presionar', siNo: 'Botón, cinta del airbag (espiral) o cable. ¡Ojo con el airbag: seguir el procedimiento seguro del fabricante antes de desarmar el volante!' },
      { paso: 'Relé.', medir: { prueba: 'voltaje', punto: 'Borne 87 del relé', condicion: 'Presionando el botón' }, esperado: '12 V', siNo: 'Relé dañado.' },
      { paso: 'Alimentación y masa en la bocina.', medir: { prueba: 'voltaje', punto: 'Conector de la bocina', condicion: 'Presionando el botón' }, esperado: '12 V', siNo: 'Cable entre relé y bocina, o masa de la bocina.' },
    ],
    variantes: [
      'En algunos autos el botón conmuta el positivo y no la masa.',
      'En autos recientes el botón le avisa a un módulo (BCM), que activa la bocina; la alarma también puede usarla.',
    ],
    confianza: 'alta',
  },
].map(c => ({ ...c, nivel: 'referencia', fuente: FUENTES.general }));
