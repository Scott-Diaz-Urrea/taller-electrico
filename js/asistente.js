// Asistente "¿Qué quieres armar?": unas preguntas simples y sale el circuito base armado.
// Es electricidad general: la persona lo corrige después con lo que mide en el auto.
import { crearVisor } from './diagrama.js';
import { rolesAuto } from './electrico.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const QUE = {
  luz: { txt: 'Luces', tipo: 'ampolleta', uno: 'Luz', nombre: 'Luces', rele: false },
  led: { txt: 'Luces LED', tipo: 'led', uno: 'Luz LED', nombre: 'Luces LED', rele: false },
  faro: { txt: 'Focos o neblineros', tipo: 'ampolleta', uno: 'Foco', nombre: 'Focos', rele: true, n: 2 },
  motor: { txt: 'Motor o ventilador', tipo: 'motor', uno: 'Motor', nombre: 'Motor eléctrico', rele: true },
  bomba: { txt: 'Bomba', tipo: 'motor', uno: 'Bomba', nombre: 'Bomba eléctrica', rele: true },
  bocina: { txt: 'Bocina', tipo: 'bocina', uno: 'Bocina', nombre: 'Bocina', rele: true },
  valvula: { txt: 'Solenoide o válvula', tipo: 'solenoide', uno: 'Solenoide', nombre: 'Solenoide', rele: false },
};
const PREGUNTAS = [
  ['que', '¿Qué quieres hacer funcionar?', Object.entries(QUE).map(([k, v]) => [k, v.txt])],
  ['n', '¿Cuántos son?', [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4'], ['5', '5'], ['6', '6']]],
  ['rele', '¿Lleva relé?', [['si', 'Sí'], ['no', 'No'], ['nose', 'No sé']]],
  ['manda', '¿Quién lo enciende?', [['interruptor', 'Un interruptor o botón'], ['contacto', 'Solo la llave de contacto'], ['modulo', 'Un módulo (computador, BCM)']]],
  ['corta', '¿Qué corta?', [['positivo', 'El positivo'], ['masa', 'La masa'], ['nose', 'No sé']]],
  ['alim', '¿Cuándo tiene corriente?', [['siempre', 'Siempre'], ['contacto', 'Solo con el contacto puesto']]],
];
const AYUDA = {
  rele: 'El relé es el cubo enchufado en la caja de fusibles que hace clic al activarse.',
  corta: 'Si corta la masa, al consumo le llegan 12 V aunque esté apagado.',
};
const conRele = r => r.rele === 'si' || (r.rele === 'nose' && QUE[r.que].rele);

// Arma el circuito con las respuestas: { que, n, rele, manda, corta, alim, amperes }
export function armarCircuito(r) {
  const q = QUE[r.que], n = Math.max(1, Math.min(6, +r.n || 1)), R = conRele(r), masaCorta = r.corta === 'masa' && r.manda !== 'contacto';
  const componentes = [{ id: 'bat', tipo: 'bateria', nombre: 'Batería' }], conexiones = [];
  const pon = (id, tipo, nombre, mas) => { componentes.push({ id, tipo, nombre, ...mas }); return id; };
  const une = (desde, hasta) => conexiones.push({ desde, hasta, rol: 'potencia', rolAuto: true });
  pon('fus1', 'fusible', R ? 'Fusible de potencia' : 'Fusible', +r.amperes > 0 ? { amperes: +r.amperes } : {});
  une('bat.+', 'fus1.entrada');
  // línea que lleva la orden: con relé tiene su propio fusible
  let linea = 'fus1.salida';
  if (R) {
    pon('fus2', 'fusible', 'Fusible de mando'); une('bat.+', 'fus2.entrada'); linea = 'fus2.salida';
    pon('rel1', 'rele', 'Relé'); une('fus1.salida', 'rel1.30');
  }
  if (r.alim === 'contacto' || r.manda === 'contacto') { pon('lla1', 'interruptor', 'Llave de contacto (15)'); une(linea, 'lla1.entrada'); linea = 'lla1.salida'; }
  const cargas = Array.from({ length: n }, (_, i) => pon('con' + (i + 1), q.tipo, n > 1 ? `${q.uno} ${i + 1}` : q.uno));
  componentes.push({ id: 'masa', tipo: 'masa', nombre: 'Masa' });
  const mas = R ? ['rel1.86'] : cargas.map(k => k + '.+'), menos = R ? ['rel1.85'] : cargas.map(k => k + '.-');
  if (r.manda === 'modulo') {
    pon('mod1', 'modulo', 'Módulo (computador o BCM)'); une(linea, 'mod1.alimentación'); une('mod1.masa', 'masa.masa');
    if (masaCorta) { mas.forEach(p => une(linea, p)); menos.forEach(p => une(p, 'mod1.salidas')); }
    else { mas.forEach(p => une('mod1.salidas', p)); menos.forEach(p => une(p, 'masa.masa')); }
  } else if (r.manda === 'interruptor') {
    pon('int1', 'interruptor', 'Interruptor');
    if (masaCorta) { mas.forEach(p => une(linea, p)); menos.forEach(p => une(p, 'int1.entrada')); une('int1.salida', 'masa.masa'); }
    else { une(linea, 'int1.entrada'); mas.forEach(p => une('int1.salida', p)); menos.forEach(p => une(p, 'masa.masa')); }
  } else { mas.forEach(p => une(linea, p)); menos.forEach(p => une(p, 'masa.masa')); }
  if (R) cargas.forEach(k => { une('rel1.87', k + '.+'); une(k + '.-', 'masa.masa'); });
  une('masa.masa', 'bat.-');
  const c = { nombre: r.nombre || q.nombre, desc: '', componentes, conexiones };
  rolesAuto(c);
  return c;
}

export function montarAsistente(cont, crear) {
  const r = { que: '', n: '', rele: '', manda: '', corta: '', alim: '', nombre: '', amperes: '' };
  let paso = 0;
  const lista = () => PREGUNTAS.filter(([k]) => !(r.manda === 'contacto' && (k === 'corta' || k === 'alim')));
  const pintar = () => {
    const ps = lista();
    if (paso >= ps.length) return final(ps.length);
    const [k, t, ops] = ps[paso];
    cont.innerHTML = `<div class="avance" role="progressbar" aria-valuemin="1" aria-valuemax="${ps.length}" aria-valuenow="${paso + 1}" aria-label="Pregunta ${paso + 1} de ${ps.length}">${ps.map((_, i) => `<i class="${i <= paso ? 'si' : ''}"></i>`).join('')}</div>
      <h1 class="pregunta-1" tabindex="-1">${esc(t)}</h1>
      ${AYUDA[k] ? `<p class="sub">${esc(AYUDA[k])}</p>` : ''}
      <div class="grandes ${k === 'n' ? 'numeros' : ''}">${ops.map(([v, txt]) => `<button type="button" class="grande ${r[k] === v ? 'principal' : ''}" data-v="${v}"><span><b>${esc(txt)}</b></span>${k === 'n' ? '' : '<i aria-hidden="true">›</i>'}</button>`).join('')}</div>
      ${paso ? '<div class="botones"><button type="button" class="boton claro" data-atras>‹ Atrás</button></div>' : ''}`;
    cont.querySelector('h1').focus({ preventScroll: true });
  };
  const final = () => {
    const c = armarCircuito(r), notas = [];
    if (r.rele === 'nose') notas.push(conRele(r) ? 'Lo dibujé con relé, que es lo más común en este tipo de consumo. Compruébalo en la caja de fusibles.' : 'Lo dibujé sin relé, que es lo más común en este tipo de consumo. Compruébalo en el auto.');
    if (r.corta === 'nose' && r.manda !== 'contacto') notas.push('Lo dibujé cortando el positivo. Para saberlo, mide con todo apagado: si al consumo le llegan 12 V, corta la masa.');
    cont.innerHTML = `<h1 class="pregunta-1" tabindex="-1">Así queda</h1><div class="solo-hoja"></div>
      ${notas.map(n => `<p class="aviso">${esc(n)}</p>`).join('')}
      <p class="fuente">Es una base general, no el diagrama de un auto. Ahora la corriges tocando el dibujo.</p>
      <div class="botones"><button type="button" class="boton acento" data-usar>Usar este circuito</button><button type="button" class="boton claro" data-atras>‹ Atrás</button></div>`;
    crearVisor(cont.querySelector('.solo-hoja'), [c], { titulo: c.nombre, cajetin: ['Base general del asistente', 'No corresponde a un vehículo real'] });
    cont.querySelector('h1').focus({ preventScroll: true });
  };
  cont.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    if ('usar' in b.dataset) { crear(armarCircuito(r)); return; }
    if ('atras' in b.dataset) paso--;
    else if (b.dataset.v) { r[lista()[paso][0]] = b.dataset.v; paso++; }
    else return;
    pintar(); window.scrollTo(0, 0);
  });
  pintar();
}
