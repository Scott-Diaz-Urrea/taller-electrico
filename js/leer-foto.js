// Lee el texto de una foto de la ficha o del padrón, dentro del equipo: la imagen no se
// envía a ninguna parte. Usa Tesseract.js (Apache-2.0), copiado en vendor/tesseract/.
// Son unos 6 MB que se bajan solo la primera vez que se usa.
import { leerFicha, corregirVin } from '../conocimiento/ficha.js';
import { WMI } from '../conocimiento/vin.js';
import { cargarCodigos, codigosDeFoto } from '../conocimiento/codigos.js';

const BASE = new URL('../vendor/tesseract/', import.meta.url).href;
// módulo mínimo con una instrucción SIMD: dice si el navegador la soporta
const SIMD = () => { try { return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])); } catch { return false; } };

let motor = null, avisar = () => {};
function preparar() {
  return motor || (motor = (async () => {
    const { createWorker, OEM } = (await import(BASE + 'tesseract.esm.min.js')).default;
    return createWorker('spa', OEM.LSTM_ONLY, {
      workerPath: BASE + 'worker.min.js', workerBlobURL: false, langPath: BASE.replace(/\/$/, ''),
      corePath: BASE + (SIMD() ? 'tesseract-core-simd-lstm.wasm.js' : 'tesseract-core-lstm.wasm.js'),
      logger: m => avisar(m), errorHandler: () => {},
    });
  })().catch(e => { motor = null; throw e; }));
}

// Deja la foto en grises, con más contraste y de un tamaño que se lea bien; gir: grados de giro.
function lienzo(img, gir) {
  const lado = Math.max(img.width, img.height);
  const k = lado > 2400 ? 2400 / lado : Math.min(5, Math.max(1, 1500 / lado));
  const an = Math.round(img.width * k), al = Math.round(img.height * k), c = document.createElement('canvas');
  const rad = gir * Math.PI / 180, co = Math.abs(Math.cos(rad)), se = Math.abs(Math.sin(rad));
  c.width = Math.round(an * co + al * se); c.height = Math.round(an * se + al * co);
  const g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high';
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  g.translate(c.width / 2, c.height / 2); g.rotate(rad); g.drawImage(img, -an / 2, -al / 2, an, al);
  // fondo: la misma imagen muy achicada y vuelta a agrandar; dividir por él quita las sombras
  const m = document.createElement('canvas'), f = document.createElement('canvas');
  m.width = Math.max(4, c.width / 60 | 0); m.height = Math.max(4, c.height / 60 | 0); f.width = c.width; f.height = c.height;
  const mg = m.getContext('2d'), fg = f.getContext('2d', { willReadFrequently: true });
  mg.imageSmoothingQuality = fg.imageSmoothingQuality = 'high';
  mg.drawImage(c, 0, 0, m.width, m.height); fg.drawImage(m, 0, 0, c.width, c.height);
  const b0 = fg.getImageData(0, 0, c.width, c.height).data;
  const d = g.getImageData(0, 0, c.width, c.height), p = d.data, h = new Uint32Array(256);
  const gris = (q, i) => (q[i] * 299 + q[i + 1] * 587 + q[i + 2] * 114) / 1000;
  for (let i = 0; i < p.length; i += 4) { const v = Math.min(255, gris(p, i) * 235 / Math.max(20, gris(b0, i))) | 0; p[i] = v; h[v]++; }
  const n = p.length / 4; let a = 0, b = 255, s = 0;
  while (a < 255 && (s += h[a]) < n * .01) a++;
  s = 0; while (b > 0 && (s += h[b]) < n * .05) b--;
  const r = Math.max(30, b - a);
  for (let i = 0; i < p.length; i += 4) p[i] = p[i + 1] = p[i + 2] = Math.min(255, Math.max(0, (p[i] - a) * 255 / r));
  g.putImageData(d, 0, 0);
  return c;
}
const puntos = t => { const f = leerFicha(t); return !!f.marca + !!f.modelo + !!f.anio + (f.vin.length === 17); };

// Segunda lectura, solo del VIN: se recorta su línea, se agranda y se le dice al lector qué letras puede haber.
// Devuelve varias lecturas para compararlas carácter por carácter.
async function releerVin(w, c, data) {
  const palabras = (data.blocks || []).flatMap(b => b.paragraphs).flatMap(p => p.lines).map(l => l.words);
  let caja = null;
  for (const ws of palabras) {
    const i = ws.findIndex(x => /v[il1]n\b|chas[il1]s/i.test(x.text));
    if (i < 0) continue;
    const desde = ws.findLastIndex(x => /v[il1]n\W*$|chas[il1]s\W*$/i.test(x.text));
    const r = ws.slice(desde + 1).filter(x => /[A-Z0-9]/i.test(x.text));
    if (r.length) caja = { x0: Math.min(...r.map(x => x.bbox.x0)), x1: Math.max(...r.map(x => x.bbox.x1)), y0: Math.min(...r.map(x => x.bbox.y0)), y1: Math.max(...r.map(x => x.bbox.y1)) };
  }
  if (!caja) return [];
  const al = caja.y1 - caja.y0, mx = al * .4, my = al * .3, r = [];
  await w.setParameters({ tessedit_char_whitelist: 'ABCDEFGHJKLMNPRSTUVWXYZ0123456789', tessedit_pageseg_mode: '7' });
  try {
    for (const alto of [44, 60, 34]) {
      const k = alto / al, t = document.createElement('canvas'), an = caja.x1 - caja.x0 + 2 * mx;
      t.width = an * k + 30; t.height = (al + 2 * my) * k + 30;
      const g = t.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, t.width, t.height); g.imageSmoothingQuality = 'high';
      g.drawImage(c, caja.x0 - mx, caja.y0 - my, an, al + 2 * my, 15, 15, an * k, (al + 2 * my) * k);
      r.push((await w.recognize(t)).data.text.replace(/[^A-Z0-9]/g, ''));
    }
  } finally { await w.setParameters({ tessedit_char_whitelist: '', tessedit_pageseg_mode: '3' }); }
  return r;
}
// Vota entre lecturas de 17 caracteres; `dudas` son las posiciones en que no coinciden todas.
function votar(lecturas) {
  const ok = lecturas.map(x => corregirVin(x, w => w in WMI)).filter(x => x.length === 17);
  if (!ok.length) return null;
  let vin = ''; const dudas = [];
  for (let i = 0; i < 17; i++) {
    const n = {}; for (const x of ok) n[x[i]] = (n[x[i]] || 0) + 1;
    const o = Object.keys(n).sort((a, b) => n[b] - n[a]); vin += o[0];
    if (o.length > 1) dudas.push(i);
  }
  return { vin, dudas, lecturas: ok.length };
}

// progreso(texto): mensajes para la pantalla. Devuelve { texto, vin, dudas }.
// Las lecturas van de a una: comparten el mismo lector.
let cola = Promise.resolve();
const enCola = f => { const r = cola.then(f); cola = r.catch(() => {}); return r; };
export const leerFoto = (archivo, progreso) => enCola(() => leer(archivo, progreso));
export const leerFotoCodigos = (archivo, progreso) => enCola(() => leerCodigosDe(archivo, progreso));
async function abrir(archivo, progreso) {
  let img;
  try { img = await createImageBitmap(archivo); } catch { throw new Error('No se pudo abrir esa imagen. Prueba con una foto JPG o PNG.'); }
  avisar = m => {
    if (m.status === 'recognizing text') progreso(`Leyendo la foto… ${Math.round(m.progress * 100)} %`);
    else progreso('Preparando el lector… (la primera vez descarga unos 6 MB)');
  };
  avisar({ status: '' });
  let w;
  try { w = await preparar(); } catch { throw new Error('No se pudo descargar el lector. Revisa la conexión e inténtalo de nuevo.'); }
  return { img, w };
}
async function leer(archivo, progreso = () => {}) {
  const { img, w } = await abrir(archivo, progreso);
  let mejor = { p: -1, t: '' };
  for (const gir of [0, 90, 270, 180, -9, 9]) { // si no aparecen los datos, puede estar de lado o inclinada
    const c = lienzo(img, gir), { data } = await w.recognize(c, {}, { text: true, blocks: true });
    const p = puntos(data.text);
    if (p > mejor.p) mejor = { p, t: data.text, c, data };
    if (p >= 2) break;
  }
  img.close();
  const texto = mejor.t.split('\n').map(l => l.trim()).filter(Boolean).join('\n'), leido = leerFicha(texto).vin;
  avisar = () => progreso('Revisando el VIN…');
  const v = votar([leido, ...(mejor.p > 0 ? await releerVin(w, mejor.c, mejor.data) : [])]);
  return { texto, vin: v?.vin || corregirVin(leido), dudas: v?.dudas || [] };
}

// ---------- pantalla de un escáner ----------
// Promedio de un cuadro de lado 2r+1 alrededor de cada punto (dos pasadas con suma corrida).
function suavizar(v, an, al, r) {
  const t = new Float32Array(v.length), o = new Float32Array(v.length), n = 2 * r + 1;
  for (let y = 0; y < al; y++) {
    const f = y * an; let s = v[f] * (r + 1);
    for (let x = 1; x <= r; x++) s += v[f + Math.min(an - 1, x)];
    for (let x = 0; x < an; x++) { t[f + x] = s / n; s += v[f + Math.min(an - 1, x + r + 1)] - v[f + Math.max(0, x - r)]; }
  }
  for (let x = 0; x < an; x++) {
    let s = t[x] * (r + 1);
    for (let y = 1; y <= r; y++) s += t[Math.min(al - 1, y) * an + x];
    for (let y = 0; y < al; y++) { o[y * an + x] = s / n; s += t[Math.min(al - 1, y + r + 1) * an + x] - t[Math.max(0, y - r) * an + x]; }
  }
  return o;
}
// Cuánto se aparta cada punto del fondo que lo rodea, sea más claro o más oscuro. Así sirven igual
// una pantalla clara, una oscura y una fila resaltada. Devuelve { an, al, dif, tinta }.
function pantalla(img, gir, lado) {
  const k = Math.min(2.5, lado / Math.max(img.width, img.height)), w0 = Math.round(img.width * k), h0 = Math.round(img.height * k);
  const de = gir % 180 !== 0, c = document.createElement('canvas'), an = c.width = de ? h0 : w0, al = c.height = de ? w0 : h0;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high'; g.translate(an / 2, al / 2); g.rotate(gir * Math.PI / 180); g.drawImage(img, -w0 / 2, -h0 / 2, w0, h0);
  const q = g.getImageData(0, 0, an, al).data, n = an * al, r = Math.round(lado / 70); let v = new Float32Array(n);
  for (let i = 0, j = 0; i < n; i++, j += 4) v[i] = Math.log(16 + (q[j] * 299 + q[j + 1] * 587 + q[j + 2] * 114) / 1000) * 60; // en logaritmo, la sombra no cambia el contraste
  v = suavizar(v, an, al, 1);
  let fondo = suavizar(v, an, al, r);
  const dif = new Float32Array(n), peso = new Float32Array(n);
  for (let vez = 0; vez < 3; vez++) { // el fondo se recalcula sin contar las letras, para que no queden halos
    for (let i = 0; i < n; i++) dif[i] = Math.abs(v[i] - fondo[i]);
    const medio = suavizar(dif, an, al, r), suma = new Float32Array(n);
    for (let i = 0; i < n; i++) { peso[i] = dif[i] <= medio[i] * 1.1 + .5 ? 1 : .001; suma[i] = v[i] * peso[i]; }
    const a = suavizar(suma, an, al, r), b = suavizar(peso, an, al, r);
    for (let i = 0; i < n; i++) fondo[i] = a[i] / Math.max(1e-6, b[i]);
  }
  for (let i = 0; i < n; i++) dif[i] = Math.abs(v[i] - fondo[i]);
  const medio = suavizar(dif, an, al, r), tinta = new Uint8Array(n);
  for (let i = 0; i < n; i++) tinta[i] = dif[i] > Math.max(9, medio[i] * 1.6) ? 1 : 0;
  return { an, al, dif, tinta, k };
}
// Junta los puntos de tinta que se tocan (una letra) y las letras vecinas de igual alto (una palabra).
function palabrasDe({ an, al, tinta }) {
  const visto = new Uint8Array(tinta), pila = [], letras = [];
  for (let i = 0; i < visto.length; i++) {
    if (!visto[i]) continue;
    visto[i] = 0; pila.push(i); let x0 = an, x1 = 0, y0 = al, y1 = 0, n = 0;
    while (pila.length) {
      const p = pila.pop(), x = p % an, y = (p - x) / an; n++;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const a = x + dx, b = y + dy; if (a < 0 || b < 0 || a >= an || b >= al) continue;
        const o = b * an + a; if (visto[o]) { visto[o] = 0; pila.push(o); }
      }
    }
    const h = y1 - y0 + 1, w = x1 - x0 + 1;
    if (h >= 9 && h <= al / 5 && w <= h * 5 && n > h) letras.push({ x0, x1, y0, y1, h });
  }
  letras.sort((a, b) => a.x0 - b.x0);
  const grupos = [];
  for (const l of letras) {
    let mejor = null, dist = 1e9;
    for (const g of grupos) {
      const u = g[g.length - 1], hueco = l.x0 - u.x1, h = Math.max(u.h, l.h);
      if (hueco < -h * .3 || hueco > h * .42 || Math.min(u.h, l.h) < h * .72 || Math.abs((l.y0 + l.y1) - (u.y0 + u.y1)) / 2 > h * .3) continue;
      if (hueco < dist) { dist = hueco; mejor = g; }
    }
    if (mejor) mejor.push(l); else grupos.push([l]);
  }
  return grupos.map(g => {
    const x0 = g[0].x0, x1 = Math.max(...g.map(l => l.x1)), h = [...g].sort((a, b) => a.h - b.h)[g.length >> 1].h;
    const a = g[0], z = g[g.length - 1], cy = l => (l.y0 + l.y1) / 2, dx = (z.x0 + z.x1 - a.x0 - a.x1) / 2;
    return { x: (x0 + x1) / 2, y: g.reduce((t, l) => t + cy(l), 0) / g.length, w: x1 - x0 + 1, h, rad: g.length > 1 && dx > h ? Math.atan2(cy(z) - cy(a), dx) : 0 };
  }).filter(p => p.w > p.h * 2 && p.w < p.h * 7);
}
// Recorta una palabra ya enderezada, en negro sobre blanco y del alto pedido.
function recorte({ an, al, dif }, p, alto) {
  const k = alto / p.h, m = 14, t = document.createElement('canvas'), w = t.width = Math.round(p.w * k) + 2 * m, h = t.height = Math.round(alto * 1.25) + 2 * m;
  const g = t.getContext('2d'), d = g.createImageData(w, h), co = Math.cos(p.rad) / k, se = Math.sin(p.rad) / k, o = new Float32Array(w * h);
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    const a = x - w / 2, b = y - h / 2, u = p.x + a * co - b * se, v = p.y + a * se + b * co, ux = Math.floor(u), vy = Math.floor(v);
    if (ux < 0 || vy < 0 || ux >= an - 1 || vy >= al - 1) continue;
    const fx = u - ux, fy = v - vy, j = vy * an + ux;
    o[i] = (dif[j] * (1 - fx) + dif[j + 1] * fx) * (1 - fy) + (dif[j + an] * (1 - fx) + dif[j + an + 1] * fx) * fy;
  }
  const tope = Float32Array.from(o).sort()[o.length * .9 | 0] || 1;
  for (let i = 0, j = 0; i < o.length; i++, j += 4) { d.data[j] = d.data[j + 1] = d.data[j + 2] = 255 - Math.min(255, Math.max(0, o[i] / tope - .2) * 340); d.data[j + 3] = 255; }
  g.putImageData(d, 0, 0);
  return t;
}
const TODAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789', POSIBLES = 'PBCU0123456789ABCDEF';
// Devuelve [{ codigo, duda }] en el orden de la pantalla, más `sinLeer` (cuántos parecían código y no se
// pudieron leer) y `lejos` (letra muy chica en la foto). Hay duda si las lecturas no coinciden.
async function leerCodigosDe(archivo, progreso = () => {}) {
  await cargarCodigos();
  const { img, w } = await abrir(archivo, progreso);
  let mejor = [];
  const leerUno = async (t, letras, modo) => { await w.setParameters({ tessedit_char_whitelist: letras, tessedit_pageseg_mode: modo }); return (await w.recognize(t)).data.text.trim(); };
  // a veces repite la primera letra en minúscula: "Pp1927"
  const limpiar = t => t.replace(/\s/g, '').replace(/^([PBCU])[pbcu](?=.{4})/, '$1').replace(/^[pbcu]/, x => x.toUpperCase());
  const codigo = t => codigosDeFoto(t)[0]?.codigo || '';
  avisar = () => {};
  try {
    for (const gir of [0, 90, 270, 180]) {
      progreso(gir ? 'Probando con la foto girada…' : 'Buscando los códigos…');
      await new Promise(r => setTimeout(r, 30)); // deja que se vea el mensaje
      const f = pantalla(img, gir, 2200), ps = palabrasDe(f).sort((a, b) => a.y - b.y || a.x - b.x).slice(0, 150), vistos = [];
      let sinLeer = 0;
      for (const [i, p] of ps.entries()) {
        progreso(`Leyendo la foto… ${Math.round(i / ps.length * 100)} %`);
        const crudo = limpiar(await leerUno(recorte(f, p, 36), TODAS, '7'));
        if (crudo.length < 3 || crudo.length > 8 || !/[0-9]/.test(crudo)) continue; // no tiene forma de código
        const votos = [codigo(crudo)];
        for (const [alto, modo] of [[36, '8'], [44, '7'], [30, '7'], [40, '13']]) votos.push(codigo(limpiar(await leerUno(recorte(f, p, alto), POSIBLES, modo))));
        if (!votos.some(Boolean)) { if (/^.?\d{4}$/.test(crudo) && !/^(19|20)\d\d$/.test(crudo)) sinLeer++; continue; }
        vistos.push({ ...p, votos, chica: p.h / f.k < 15 }); // letra de menos de 15 puntos en la foto: 8 y B se ven iguales
      }
      const r = new Map();
      for (const o of vistos) {
        const n = {}, hay = o.votos.filter(Boolean); hay.forEach(x => { n[x] = (n[x] || 0) + 1; });
        const [cod, votos] = Object.entries(n).sort((a, b) => b[1] - a[1])[0];
        const duda = o.chica || votos < hay.length || votos < 3 || codigosDeFoto(cod)[0].duda;
        r.set(cod, r.has(cod) ? r.get(cod) && duda : duda);
      }
      if (r.size > mejor.length) { mejor = [...r].map(([codigo, duda]) => ({ codigo, duda })); mejor.sinLeer = sinLeer; mejor.lejos = vistos.some(o => o.chica); }
      if (mejor.some(x => !x.duda) || mejor.length > 1) break;
    }
  } finally { await w.setParameters({ tessedit_char_whitelist: '', tessedit_pageseg_mode: '3' }); img.close(); }
  return mejor;
}
