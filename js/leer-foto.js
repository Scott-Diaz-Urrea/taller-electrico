// Lee el texto de una foto de la ficha o del padrón, dentro del equipo: la imagen no se
// envía a ninguna parte. Usa Tesseract.js (Apache-2.0), copiado en vendor/tesseract/.
// Son unos 6 MB que se bajan solo la primera vez que se usa.
import { leerFicha, corregirVin } from '../conocimiento/ficha.js';
import { WMI } from '../conocimiento/vin.js';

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
export function leerFoto(archivo, progreso) {
  const r = cola.then(() => leer(archivo, progreso));
  cola = r.catch(() => {});
  return r;
}
async function leer(archivo, progreso = () => {}) {
  let img;
  try { img = await createImageBitmap(archivo); } catch { throw new Error('No se pudo abrir esa imagen. Prueba con una foto JPG o PNG.'); }
  avisar = m => {
    if (m.status === 'recognizing text') progreso(`Leyendo la foto… ${Math.round(m.progress * 100)} %`);
    else progreso('Preparando el lector… (la primera vez descarga unos 6 MB)');
  };
  avisar({ status: '' });
  let w;
  try { w = await preparar(); } catch { throw new Error('No se pudo descargar el lector. Revisa la conexión e inténtalo de nuevo.'); }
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
