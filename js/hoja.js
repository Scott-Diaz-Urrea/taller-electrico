// Visor de una foto o imagen de diagrama: acercar (botones, rueda o dos dedos),
// mover arrastrando y girar de a 90°, porque muchas fotos llegan de lado.
// `capa` (opcional): un <svg> que se dibuja encima de la imagen y se mueve con ella (lo usa
// el visor de PDF para iluminar cables); su viewBox lo pone quien lo crea.
export function crearHoja(cont, url, alt, capa = null) {
  cont.innerHTML = `<div class="hoja-foto" tabindex="0" role="img"><img alt="" draggable="false">
    <div class="visor-zoom"><button type="button" data-z="1.4" aria-label="Acercar">+</button><button type="button" data-z="0.714" aria-label="Alejar">−</button>
    <button type="button" data-ver aria-label="Ver la hoja completa" title="Ver completa">⤢</button><button type="button" data-girar aria-label="Girar" title="Girar">↻</button><button type="button" data-completa aria-label="Pantalla completa" title="Pantalla completa">⛶</button></div></div>`;
  const caja = cont.firstElementChild, img = caja.querySelector('img');
  if (capa) { capa.classList.add('capa-hoja'); img.after(capa); }
  caja.setAttribute('aria-label', alt);
  const v = { s: 1, x: 0, y: 0, g: 0, base: 1 };
  const aplicar = () => {
    const r = caja.getBoundingClientRect(), gir = v.g % 180 !== 0;
    const an = (gir ? img.naturalHeight : img.naturalWidth) * v.base * v.s, al = (gir ? img.naturalWidth : img.naturalHeight) * v.base * v.s;
    const mx = Math.max(0, (an - r.width) / 2), my = Math.max(0, (al - r.height) / 2); // no se pierde fuera del cuadro
    v.x = Math.min(mx, Math.max(-mx, v.x)); v.y = Math.min(my, Math.max(-my, v.y));
    img.style.transform = `translate(-50%,-50%) translate(${v.x}px,${v.y}px) rotate(${v.g}deg) scale(${v.base * v.s})`;
    if (capa) { capa.setAttribute('width', img.naturalWidth); capa.setAttribute('height', img.naturalHeight); capa.style.transform = img.style.transform; }
    caja.classList.toggle('con-zoom', v.s > 1.01);
  };
  const ajustar = () => {
    const r = caja.getBoundingClientRect(); if (!r.width || !img.naturalWidth) return;
    const gir = v.g % 180 !== 0;
    v.base = Math.min(r.width / (gir ? img.naturalHeight : img.naturalWidth), r.height / (gir ? img.naturalWidth : img.naturalHeight));
    aplicar();
  };
  // Pantalla completa: en Android y computador usa la del navegador; en iPhone (no la permite para
  // una hoja) la hoja tapa toda la pantalla con CSS. Se sale con el mismo botón, Esc o "atrás".
  const completa = si => {
    caja.classList.toggle('pantalla-completa', si); document.body.classList.toggle('con-hoja-completa', si);
    const b = caja.querySelector('[data-completa]'); b.textContent = si ? '✕' : '⛶'; b.setAttribute('aria-label', si ? 'Salir de pantalla completa' : 'Pantalla completa');
    try { if (si && caja.requestFullscreen && !document.fullscreenElement) caja.requestFullscreen().catch(() => {}); else if (!si && document.fullscreenElement) document.exitFullscreen().catch(() => {}); } catch { /* sin API */ }
    v.s = 1; v.x = v.y = 0; requestAnimationFrame(ajustar);
  };
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && caja.classList.contains('pantalla-completa')) completa(false); });
  caja.addEventListener('keydown', e => { if (e.key === 'Escape' && caja.classList.contains('pantalla-completa')) completa(false); });
  window.addEventListener('hashchange', () => { if (caja.classList.contains('pantalla-completa')) completa(false); }, { once: true });
  const zoom = (f, px, py) => { // px,py: punto fijo respecto del centro
    const s = Math.min(12, Math.max(1, v.s * f)), k = s / v.s;
    v.x = px - (px - v.x) * k; v.y = py - (py - v.y) * k; v.s = s; aplicar();
  };
  const punto = e => { const r = caja.getBoundingClientRect(); return [e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2]; };
  caja.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.z) zoom(+b.dataset.z, 0, 0);
    else if ('girar' in b.dataset) { v.g = (v.g + 90) % 360; v.s = 1; v.x = v.y = 0; ajustar(); }
    else if ('completa' in b.dataset) completa(!caja.classList.contains('pantalla-completa'));
    else { v.s = 1; v.x = v.y = 0; aplicar(); }
  });
  caja.addEventListener('wheel', e => {
    if (!e.ctrlKey && v.s <= 1.01 && e.deltaY > 0) return; // deja seguir bajando la página
    e.preventDefault(); zoom(e.deltaY < 0 ? 1.15 : 0.87, ...punto(e));
  }, { passive: false });
  caja.addEventListener('dblclick', e => { if (!e.target.closest('button')) zoom(v.s > 1.01 ? 0.01 : 3, ...punto(e)); });
  const dedos = new Map(); let dist = 0;
  caja.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; dedos.set(e.pointerId, punto(e)); dist = 0; if (v.s > 1.01 || dedos.size > 1) caja.setPointerCapture(e.pointerId); });
  caja.addEventListener('pointermove', e => {
    const antes = dedos.get(e.pointerId); if (!antes) return;
    const p = punto(e); dedos.set(e.pointerId, p);
    if (dedos.size === 1) { if (v.s > 1.01) { v.x += p[0] - antes[0]; v.y += p[1] - antes[1]; aplicar(); } return; }
    const [a, b] = [...dedos.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (dist) zoom(d / dist, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    dist = d;
  });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) caja.addEventListener(t, e => { if (t === 'pointerleave' && caja.hasPointerCapture(e.pointerId)) return; dedos.delete(e.pointerId); dist = 0; });
  img.onload = ajustar;
  img.onerror = () => { caja.innerHTML = '<p class="vacio">No se pudo mostrar esta imagen.</p>'; };
  img.src = url;
  new ResizeObserver(ajustar).observe(caja);
}
