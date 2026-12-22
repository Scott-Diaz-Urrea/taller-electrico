// Códigos desde una foto de la pantalla del escáner. Lo leído nunca se usa sin que alguien lo compare con la foto.
import { leerFotoCodigos } from './leer-foto.js';
import { leerCodigos } from '../conocimiento/codigos.js';
import { crearHoja } from './hoja.js';
import { cargando } from './avisos.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const botonFoto = (icono, clase) => `<label class="boton ${clase}">${icono} Fotografiar el escáner<input type="file" data-foto-codigos accept="image/*"></label>`;

// raiz: donde está el botón; caja: donde se muestra el resultado; alConfirmar(códigos) recibe lo ya revisado.
export function activarFotoCodigos(raiz, caja, alConfirmar, alEmpezar = () => {}) {
  let turno = 0, url = '';
  const cerrar = () => { turno++; if (url) URL.revokeObjectURL(url); url = ''; caja.innerHTML = ''; };
  raiz.addEventListener('change', async ev => {
    if (!('fotoCodigos' in ev.target.dataset)) return;
    ev.stopPropagation();
    const archivo = ev.target.files[0]; ev.target.value = ''; if (!archivo) return;
    cerrar(); const mio = turno; alEmpezar();
    const espera = cargando('Leyendo la foto del escáner', 'Abriendo la foto…');
    const vigente = () => mio === turno && caja.isConnected;
    let r;
    try { r = await leerFotoCodigos(archivo, t => { if (vigente()) espera.texto('Leyendo la foto del escáner', t); }); }
    catch (e) { if (vigente()) caja.innerHTML = `<p class="aviso rojo" role="alert">${esc(e.message)}</p>`; return; }
    finally { espera.fin(); }
    if (!vigente()) return;
    url = URL.createObjectURL(archivo);
    const dudas = r.filter(x => x.duda).map(x => x.codigo);
    caja.innerHTML = `<section class="tarjeta foto-codigos"><h2 class="sin-margen" tabindex="-1">${r.length ? (r.length === 1 ? '1 código leído' : r.length + ' códigos leídos') : 'No se leyó ningún código'}</h2>
      <div data-hoja></div>
      <label class="campo">${r.length ? 'Compara con la foto y corrige si hace falta' : 'Escríbelos mirando la foto, o prueba con otra más cerca y sin reflejos'}<input data-leidos class="vin-txt" value="${esc(r.map(x => x.codigo).join(' '))}" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="Ej: P0562 U0100"></label>
      ${dudas.length ? `<p class="aviso">No se leyó claro: <b>${dudas.map(esc).join(', ')}</b>.</p>` : ''}
      ${r.sinLeer ? `<p class="aviso">${r.sinLeer === 1 ? 'Hay otro posible código que no se pudo leer' : `Hay otros ${r.sinLeer} posibles códigos que no se pudieron leer`}. Revisa la foto.</p>` : ''}
      ${r.lejos ? '<p class="aviso">La letra se ve muy chica. Es mejor repetir la foto más cerca.</p>' : ''}
      <p class="fuente">Cuenta también que no falte ninguno. El lector puede confundir 8 con B, 0 con D y 5 con 6.</p>
      <div class="botones"><button type="button" class="boton acento" data-ok>Coinciden con la foto</button><button type="button" class="boton claro" data-no>Descartar</button></div></section>`;
    crearHoja(caja.querySelector('[data-hoja]'), url, 'Foto del escáner');
    const campo = caja.querySelector('[data-leidos]'), ok = caja.querySelector('[data-ok]');
    // si sobra texto que no es un código, no se deja pasar: puede ser uno mal escrito
    const revisar = () => { const cs = leerCodigos(campo.value); ok.disabled = !cs.length || campo.value.trim().split(/[\s,;]+/).some(t => t && !leerCodigos(t).length); return cs; };
    campo.addEventListener('input', revisar); revisar();
    ok.addEventListener('click', () => { const cs = revisar(); cerrar(); alConfirmar(cs); });
    caja.querySelector('[data-no]').addEventListener('click', cerrar);
    caja.querySelector('h2').focus({ preventScroll: true }); caja.scrollIntoView({ block: 'start' });
  });
  return cerrar;
}
