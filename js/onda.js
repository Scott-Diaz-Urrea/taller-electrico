// Osciloscopio: dibuja cómo se ve una señal buena, y cómo se vería con una falla, con los datos de conocimiento/autos/*-ondas.js.
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const num = (v, d = Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 1 : 2) => String(+v.toFixed(d)).replace('.', ',').replace(/^-0$/, '0'), volt = v => num(v) + ' V';
const tiempo = ms => ms >= 60000 ? num(ms / 60000) + ' min' : ms >= 1000 ? num(ms / 1000) + ' s' : num(ms) + ' ms', frec = h => h >= 1000 ? num(h / 1000, 1) + ' kHz' : num(h, 1) + ' Hz';
const CUADROS = 10;

export function crearOnda(cont, { señales, cable = () => '', ver }) {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches; let S = 0, E = 0, F = -1, anda = !quieto, corre = 0, antes = 0, toque = null, ped = 0, vivo = true;
  cont.innerHTML = `<section class="onda">${señales.length > 1 ? `<div class="onda-fila" role="group" aria-label="Señal">${señales.map((s, i) => `<button type="button" data-s="${i}">${esc(s.nombre)}</button>`).join('')}</div>` : ''}<div class="onda-cuerpo"><div class="onda-pantalla"><canvas role="img"></canvas><p class="onda-lee"></p></div><div class="onda-hoja"></div></div></section>`;
  const cv = cont.querySelector('canvas'), x = cv.getContext('2d'), hoja = cont.querySelector('.onda-hoja'), lee = cont.querySelector('.onda-lee');
  const valor = (u, canal) => { const s = señales[S], e = s.estados[E], T = e.ms || 1000, t = u * T, p = u - Math.floor(u), f = (canal ? s.f2 : s.f)(t, e, p); return F < 0 ? f : s.fallas[F][1](e, t, f, p, canal); }; // u: pantallas transcurridas

  function dibuja() {
    const s = señales[S], [lo, hi, paso] = s.v, w = cv.clientWidth, h = cv.clientHeight, k = Math.min(2, devicePixelRatio || 1); if (!w) return; if (cv.width !== Math.round(w * k)) { cv.width = Math.round(w * k); cv.height = Math.round(h * k); }
    x.setTransform(k, 0, 0, k, 0, 0); x.fillStyle = '#0d0d0e'; x.fillRect(0, 0, w, h); const izq = 46, W = w - izq - 8, arr = 12, H = h - 24, Y = v => arr + (hi - v) / (hi - lo) * H;
    x.font = '500 12px "Work Sans", sans-serif'; x.textAlign = 'right'; x.textBaseline = 'middle'; x.lineWidth = 1;
    for (let v = lo; v <= hi + paso / 9; v += paso) { x.strokeStyle = Math.abs(v) < paso / 9 ? '#6a6a66' : '#2b2b2a'; x.beginPath(); x.moveTo(izq, Y(v)); x.lineTo(izq + W, Y(v)); x.stroke(); x.fillStyle = '#c9c9c4'; x.fillText(num(v), izq - 8, Y(v)); }
    x.strokeStyle = '#2b2b2a'; for (let i = 0; i <= CUADROS; i++) { const X = izq + W * i / CUADROS; x.beginPath(); x.moveTo(X, arr); x.lineTo(X, arr + H); x.stroke(); }
    x.save(); x.beginPath(); x.rect(izq, arr - 4, W, H + 8); x.clip(); x.lineJoin = 'round'; const n = Math.round(W * 4);
    for (const canal of s.f2 ? [1, 0] : [0]) { x.strokeStyle = canal ? '#ffffff' : '#f5dc00'; x.lineWidth = 2; x.beginPath(); for (let i = 0; i <= n; i++) { const X = izq + W * i / n, y = Y(Math.max(lo, Math.min(hi, valor(corre + i / n, canal)))); i ? x.lineTo(X, y) : x.moveTo(X, y); } x.stroke(); }
    x.restore();
    if (toque !== null) { const X = izq + W * toque; x.strokeStyle = '#ffffff'; x.lineWidth = 1; x.setLineDash([4, 4]); x.beginPath(); x.moveTo(X, arr); x.lineTo(X, arr + H); x.stroke(); x.setLineDash([]); for (const canal of s.f2 ? [0, 1] : [0]) { x.fillStyle = canal ? '#ffffff' : '#f5dc00'; x.beginPath(); x.arc(X, Y(Math.max(lo, Math.min(hi, valor(corre + toque, canal)))), 5, 0, 7); x.fill(); } }
    const e = s.estados[E]; lee.textContent = toque !== null ? `En la línea: ${s.f2 ? `${s.par[0]}, ${volt(valor(corre + toque, 0))}. ${s.par[1]}, ${volt(valor(corre + toque, 1))}` : volt(valor(corre + toque, 0))}` : `${paso < 1 ? num(paso) : paso} V${e.ms ? ` y ${tiempo(e.ms / CUADROS)}` : ''} por cuadro${e.ms ? '' : '. El tiempo no está a escala'}. Toca la pantalla para leer un punto.`;
  }
  function pinta() {
    const s = señales[S], e = s.estados[E], fa = s.fallas[F], c = s.donde || s.f2 ? '' : cable(s.ref);
    cont.querySelectorAll('[data-s]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.s === S));
    cv.setAttribute('aria-label', `${s.nombre}, ${e.txt}: ${fa ? fa[0] : `de ${volt(e.min ?? 0)} a ${volt(e.max)}`}`);
    const datos = [['Punta', `${s.donde || `Pin ${esc(s.pin)} del computador`}${c ? ', ' + esc(c) : ''}`], ...(s.f2 ? [[s.par[0], `${volt(e.min)} a ${volt(e.max)}, línea amarilla`], [s.par[1], `${volt(e.min2)} a ${volt(e.max2)}, línea blanca`]] : e.min === undefined ? [['Punta al cerrar', volt(e.max)]] : e.min === e.max ? [['Queda en', volt(e.max)]] : [['Arriba', volt(e.max)], ['Abajo', volt(e.min)]]), ...(e.hz ? [['Frecuencia', frec(e.hz)]] : [])];
    hoja.innerHTML = `<h3>${esc(s.nombre)}</h3>${s.cuidado ? `<p class="onda-ojo">${esc(s.cuidado)}</p>` : ''}${s.estados.length > 1 ? `<div class="onda-fila" role="group" aria-label="Condición">${s.estados.map((o, i) => `<button type="button" data-e="${i}" aria-pressed="${i === E}">${esc(o.txt)}</button>`).join('')}</div>` : `<p class="onda-con">${esc(e.txt)}</p>`}
      <dl class="medir">${datos.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${b}</dd>`).join('')}</dl><p>${esc(s.leer)}</p>
      <h4>En tu auto se ve</h4><div class="onda-fila" role="group" aria-label="Cómo se ve en tu auto"><button type="button" data-f="-1" aria-pressed="${F < 0}">Igual</button>${s.fallas.map((o, i) => `<button type="button" data-f="${i}" aria-pressed="${i === F}">${esc(o[0])}</button>`).join('')}</div>
      <p class="onda-res" aria-live="polite">${fa ? esc(fa[2]) : 'La señal está buena. Si la falla sigue, busca en otro circuito.'}</p>
      <div class="onda-pie"><button type="button" class="enlace" data-anda>${anda ? 'Detener' : 'Mover'} la señal</button>${ver ? '<button type="button" class="enlace" data-ver>Ver el punto en el dibujo</button>' : ''}</div>`;
    dibuja();
  }
  const cuadro = t => { if (!vivo) return; if (!cont.isConnected) { soltar(); return; } const dt = Math.min(.1, (t - antes) / 1000); antes = t; if (anda && toque === null) { const e = señales[S].estados[E]; corre += dt / (e.lenta ? 12 : e.hz ? Math.max(8, e.hz * e.ms / 1000 * .9) : 9); dibuja(); } ped = requestAnimationFrame(cuadro); };
  const ve = new IntersectionObserver(([q]) => { cancelAnimationFrame(ped); if (q.isIntersecting && vivo) { antes = performance.now(); ped = requestAnimationFrame(cuadro); } }), ro = new ResizeObserver(dibuja);
  function soltar() { vivo = false; cancelAnimationFrame(ped); ve.disconnect(); ro.disconnect(); }
  cont.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; const d = b.dataset, foco = Object.keys(d)[0];
    if (d.s) { S = +d.s; E = 0; F = -1; corre = 0; } else if (d.e) E = +d.e; else if (d.f) F = +d.f; else if (foco === 'anda') anda = !anda; else if (foco === 'ver') { ver(señales[S].ref); return; }
    toque = null; pinta(); cont.querySelector(`[data-${foco}="${d[foco]}"]`)?.focus({ preventScroll: true }); });
  const punto = ev => { const r = cv.getBoundingClientRect(); toque = Math.max(0, Math.min(1, (ev.clientX - r.left - 46) / (r.width - 54))); dibuja(); }; let baja = false;
  cv.addEventListener('pointerdown', ev => { baja = true; cv.setPointerCapture?.(ev.pointerId); punto(ev); }); cv.addEventListener('pointermove', ev => { if (baja) punto(ev); }); for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { baja = false; });
  pinta(); ve.observe(cv); ro.observe(cv); return { soltar };
}
