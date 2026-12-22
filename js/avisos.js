// Avisos en pantalla: "espera un momento" mientras algo carga y mensajes cortos al terminar.
// La espera aparece solo si demora más de un instante, para que la app no parpadee.
const DEMORA = 180;
let activas = 0, capa = null, reloj = 0;
function pintar(texto, detalle) {
  if (!capa) {
    capa = document.createElement('div'); capa.className = 'espera'; capa.setAttribute('role', 'status'); capa.hidden = true;
    capa.innerHTML = '<div class="espera-caja"><svg viewBox="0 0 64 40" aria-hidden="true"><rect x="4" y="8" width="56" height="30" rx="3"/><path d="M12 8V3h10v5M42 8V3h10v5"/><g class="celdas"><rect x="10" y="14" width="9" height="18"/><rect x="22" y="14" width="9" height="18"/><rect x="34" y="14" width="9" height="18"/><rect x="46" y="14" width="9" height="18"/></g></svg><p><b></b><span></span></p></div>';
    document.body.append(capa);
  }
  capa.querySelector('b').textContent = texto; capa.querySelector('span').textContent = detalle;
}
// Muestra la espera; devuelve { texto(t), fin() }. fin() se puede llamar más de una vez.
export function cargando(texto = 'Cargando', detalle = 'Espera un momento…') {
  activas++; pintar(texto, detalle);
  clearTimeout(reloj); reloj = setTimeout(() => { if (activas) capa.hidden = false; }, DEMORA);
  let viva = true;
  return {
    texto(t, d = detalle) { if (viva) pintar(t, d); },
    fin() { if (!viva) return; viva = false; if (--activas <= 0) { activas = 0; clearTimeout(reloj); capa.hidden = true; } },
  };
}
export async function esperar(promesa, texto, detalle) {
  const c = cargando(texto, detalle);
  try { return await promesa; } finally { c.fin(); }
}
// Mensaje corto abajo; tipo: '' | 'bien' | 'mal'. accion: [texto, función]
export function aviso(texto, tipo, accion) {
  tipo ??= /^(No se|Falta|El (equipo|teléfono))/.test(texto) ? 'mal' : /^(Listo|Copiado)/.test(texto) ? 'bien' : '';
  document.querySelector('.toast')?.remove();
  const t = document.createElement('div'); t.className = 'toast ' + tipo; t.setAttribute('role', tipo === 'mal' ? 'alert' : 'status');
  const p = document.createElement('p'); p.textContent = texto; t.append(p);
  const b = document.createElement('button'); b.type = 'button'; b.textContent = accion ? accion[0] : 'Cerrar';
  b.onclick = () => { t.remove(); accion?.[1](); }; t.append(b); document.body.append(t);
  if (!accion) setTimeout(() => t.remove(), Math.max(4500, texto.length * 75));
}
