// Hoja de trabajo de un circuito para llevar al auto: dibujo, fusibles y pasos con espacio para anotar lo medido.
// Se arma fuera de la página y solo existe mientras se imprime; no guarda ni envía nada.
import { crearVivo } from './vivo.js';
import { PRUEBAS } from '../conocimiento/mediciones.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const linea = t => `<span class="im-dato"><b>${t}</b><i></i></span>`;

export async function imprimirCircuito(c, { arm, auto, version }) {
  document.getElementById('impreso')?.remove();
  const tmp = document.createElement('div'); tmp.className = 'im-oculto'; document.body.append(tmp);
  crearVivo(tmp, arm ? { ...arm.e.circuito } : c, {});
  const svg = tmp.querySelector('.vivo-svg').cloneNode(true); tmp.remove();
  svg.querySelectorAll('.v-punta, .v-voltios, .v-flujo, .v-toque').forEach(x => x.remove());
  svg.removeAttribute('style'); svg.querySelectorAll('[tabindex]').forEach(x => x.removeAttribute('tabindex'));
  const vistos = new Set(), fs = (arm?.e.fusibles || c.componentes.filter(k => k.puesto).map(k => ({ pos: `${k.puesto.n} ${k.puesto.tapa}`, amp: k.amperes, circ: k.nombre, caja: k.puesto.caja === 'Panel' ? 'Caja del panel' : 'Caja del motor' }))).filter(f => { const k = f.caja + f.pos + f.circ; return !vistos.has(k) && vistos.add(k); });
  const rs = c.componentes.filter(k => k.sitio);
  const h = document.createElement('div'); h.id = 'impreso';
  h.innerHTML = `<header><div><h1>${esc(c.nombre)}</h1><p>${auto ? esc(version.startsWith(auto.modelo) ? auto.marca + ' ' + version : auto.marca + ' ' + auto.modelo + (version ? ' · ' + version : '')) : 'Circuito general'}</p></div></header>
    <div class="im-datos">${linea('Patente')}${linea('Kilometraje')}${linea('Fecha')}${linea('Mecánico')}</div>
    <div class="im-dibujo"></div>
    ${fs.length ? `<h2>${rs.length ? 'Fusibles y relés' : 'Fusibles'}</h2><table><thead><tr><th>N.º</th><th>Amperes</th><th>Qué protege</th><th>Caja</th></tr></thead><tbody>${fs.map(f => `<tr><td><b>${esc(f.pos)}</b></td><td>${esc(f.amp !== undefined ? String(f.amp).replace('.', ',') + ' A' : f.ampTxt || 'Ver tapa')}</td><td>${esc(f.circ)}</td><td>${esc(f.caja)}</td></tr>`).join('')}${rs.map(k => `<tr><td><b>Relé</b></td><td></td><td>${esc(k.nombre)}</td><td>${esc(k.sitio.join(', '))}</td></tr>`).join('')}</tbody></table>` : ''}
    <h2>Mediciones</h2><table class="im-pasos"><thead><tr><th></th><th>Qué revisar</th><th>Dónde y cómo</th><th>Debe dar</th><th>Medido</th></tr></thead><tbody>${c.diagnostico.map((p, i) => `<tr><td>${i + 1}</td><td><b>${esc(p.paso)}</b></td><td>${p.medir ? `${esc(PRUEBAS.find(x => x.id === p.medir.prueba)?.nombre || p.medir.prueba)}: ${esc(p.medir.punto)}${p.medir.condicion && !/^cualquiera/i.test(p.medir.condicion) ? `. ${esc(p.medir.condicion)}` : ''}` : 'Observar'}</td><td>${esc(p.esperado)}</td><td></td></tr>`).join('')}</tbody></table>
    <div class="im-notas"><b>Notas</b></div>
    <p class="im-pie">${c.real ? `Pines y colores de ${esc(version)}.` : `${arm ? `Dibujo general con los fusibles de esta versión. Fuente: ${esc(arm.t.etiqueta.split(' · ').slice(1).join(' · '))}. ` : 'Dibujo general, sin datos de un auto en particular. '}Los colores de cable, los pines y los relés cambian en cada modelo: confírmalos en el auto y en la tapa de la caja.`}</p>`;
  h.querySelector('.im-dibujo').append(svg); document.body.append(h);
  addEventListener('afterprint', () => h.remove(), { once: true });
  await document.fonts?.ready;
  setTimeout(() => print(), 50);
}
