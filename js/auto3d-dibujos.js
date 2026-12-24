// Detalles pintados del auto 3D: foco, piloto, parrillas, relojes, radio, radiador y batería. Se dibujan por código en un lienzo.
import * as T from '../vendor/three/three.js';

const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); f(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const elipse = (x, cx, cy, rx, ry) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); };
const camino = (x, ...p) => { x.beginPath(); p.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); };

// Foco: de izquierda (junto a la parrilla) a derecha (punta sobre el tapabarros).
export const foco = () => lienzo(1024, 384, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5d646b'); g.addColorStop(.35, '#2a2e33'); g.addColorStop(1, '#15171a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.strokeStyle = 'rgba(255,255,255,.10)'; x.lineWidth = 3; for (let i = 0; i < 22; i++) { camino(x, [430 + i * 30, 0], [360 + i * 30, h]); x.stroke(); } // estrías del fondo
  const optica = (cx, cy, r, lupa) => { const k = .60; elipse(x, cx, cy, r * k * 1.14, r * 1.14); x.fillStyle = '#0c0d0f'; x.fill(); elipse(x, cx, cy, r * k * 1.06, r * 1.06); x.fillStyle = '#eef2f4'; x.fill(); const b = x.createRadialGradient(cx, cy + r * .2, r * .08, cx, cy, r); b.addColorStop(0, '#ffffff'); b.addColorStop(.3, '#8f989f'); b.addColorStop(.62, '#e9eef1'); b.addColorStop(1, '#4b5258'); elipse(x, cx, cy, r * k, r); x.fillStyle = b; x.fill();
    x.save(); elipse(x, cx, cy, r * k, r); x.clip(); x.strokeStyle = 'rgba(20,24,28,.28)'; x.lineWidth = 3; if (!lupa) for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; camino(x, [cx, cy], [cx + Math.cos(a) * r, cy + Math.sin(a) * r]); x.stroke(); } x.restore();
    const n = lupa ? .56 : .26, d = x.createRadialGradient(cx - r * .12, cy - r * .22, 2, cx, cy, r * n); d.addColorStop(0, '#ffffff'); d.addColorStop(.35, lupa ? '#aebfca' : '#fff3c9'); d.addColorStop(1, lupa ? '#28323a' : '#8b8468'); elipse(x, cx, cy, r * n * k, r * n); x.fillStyle = d; x.fill(); x.strokeStyle = '#16181a'; x.lineWidth = 5; x.stroke(); };
  optica(175, 225, 92, false); optica(420, 205, 132, true);
  const a = x.createLinearGradient(560, 0, 860, 0); a.addColorStop(0, '#f0a03a'); a.addColorStop(1, '#b8640f'); camino(x, [600, 285], [640, 130], [880, 90], [820, 215]); x.fillStyle = a; x.fill(); x.strokeStyle = '#e8edf0'; x.lineWidth = 6; x.stroke(); // viraje
  x.strokeStyle = 'rgba(90,45,0,.35)'; x.lineWidth = 4; for (let i = 0; i < 8; i++) { camino(x, [645 + i * 27, 275 - i * 9], [668 + i * 27, 130 - i * 5]); x.stroke(); }
  x.strokeStyle = '#dfe6ea'; x.lineWidth = 9; camino(x, [20, 330], [300, 356], [600, 340], [960, 130]); x.stroke(); x.strokeStyle = '#0b0c0d'; x.lineWidth = 16; x.strokeRect(0, 0, w, h);
});
// Piloto trasero: de izquierda (hacia el portón) a derecha (punta sobre el costado).
export const piloto = () => lienzo(768, 512, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#d01722'); g.addColorStop(.5, '#a50d17'); g.addColorStop(1, '#6d060d'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.strokeStyle = 'rgba(255,160,160,.16)'; x.lineWidth = 2; for (let i = 0; i < 60; i++) { camino(x, [i * 14, 0], [i * 14, h]); x.stroke(); }
  const bloque = (y0, y1, c0, c1, m) => { const b = x.createLinearGradient(0, y0, 0, y1); b.addColorStop(0, c0); b.addColorStop(1, c1); x.beginPath(); x.moveTo(70, y0 + m); x.quadraticCurveTo(230, y0 - 8, 440, y0); x.quadraticCurveTo(480, (y0 + y1) / 2, 430, y1); x.quadraticCurveTo(230, y1 - 6, 90, y1 + m * .4); x.closePath(); x.fillStyle = b; x.fill(); x.strokeStyle = 'rgba(40,0,4,.7)'; x.lineWidth = 7; x.stroke(); };
  const s = x.createRadialGradient(270, 128, 8, 270, 128, 190); s.addColorStop(0, '#ff6a62'); s.addColorStop(.5, '#e0202a'); s.addColorStop(1, 'rgba(150,10,20,0)'); x.fillStyle = s; x.fillRect(0, 0, 560, 260);
  bloque(245, 330, '#f5a640', '#c9711a', 14); bloque(352, 432, '#f6f8f8', '#b9c0c4', 10);
  x.strokeStyle = 'rgba(255,200,200,.5)'; x.lineWidth = 5; elipse(x, 270, 128, 160, 78); x.stroke(); x.strokeStyle = '#3d0408'; x.lineWidth = 14; x.strokeRect(0, 0, w, h);
});
// Brillo de una sección encendida: centro claro y borde suave
export const brillo = () => lienzo(128, 128, x => { const d = x.createImageData(128, 128); for (let j = 0; j < 128; j++) for (let i = 0; i < 128; i++) { const u = Math.abs(i - 63.5) / 63.5, v = Math.abs(j - 63.5) / 63.5, r = (u ** 4 + v ** 4) ** .25, a = Math.max(0, Math.min(1, (1 - r) * 3.2)), k = (j * 128 + i) * 4; d.data[k] = d.data[k + 1] = d.data[k + 2] = 255; d.data[k + 3] = 255 * a * a * (3 - 2 * a); } x.putImageData(d, 0, 0); });
// Rejilla de panal para la toma de aire; `cromo`: con marco claro
export const panal = (n = 26, m = 9) => lienzo(1024, 384, (x, w, h) => { x.fillStyle = '#060607'; x.fillRect(0, 0, w, h); const p = w / n, q = h / m; x.strokeStyle = '#4a4e53'; x.lineWidth = 5; for (let j = -1; j <= m; j++) for (let i = -1; i <= n; i++) { const cx = (i + (j % 2 ? .5 : 0)) * p, cy = j * q; camino(x, [cx, cy + q * .3], [cx + p / 2, cy], [cx + p, cy + q * .3], [cx + p, cy + q]); x.stroke(); } const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(.3, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
export const panelRadiador = () => lienzo(512, 320, (x, w, h) => { x.fillStyle = '#74797d'; x.fillRect(0, 0, w, h); x.fillStyle = '#3c4043'; for (let i = 0; i < 64; i++) x.fillRect(i * 8, 0, 4, h); x.fillStyle = '#8f9599'; for (let j = 0; j < 20; j++) x.fillRect(0, j * 16, w, 4); });
// Cuadro de instrumentos: revoluciones, velocidad y pantalla
export const cuadro = () => lienzo(1024, 376, (x, w, h) => {
  x.fillStyle = '#08090a'; x.fillRect(0, 0, w, h); const reloj = (cx, r, max, paso, a, rojo) => { const G = x.createRadialGradient(cx, 192, r * .2, cx, 192, r); G.addColorStop(0, '#23262a'); G.addColorStop(1, '#0d0e10'); elipse(x, cx, 192, r, r); x.fillStyle = G; x.fill(); x.strokeStyle = '#aeb6bb'; x.lineWidth = 7; x.stroke();
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '600 26px Saira, sans-serif'; const N = max / paso; for (let i = 0; i <= N * 2; i++) { const t = (.75 + i / (N * 2) * 1.5) * Math.PI, g = i % 2 === 0, c = Math.cos(t), s = Math.sin(t), v = i / 2 * paso; x.strokeStyle = rojo && v >= rojo ? '#e5322b' : '#f2f4f5'; x.lineWidth = g ? 5 : 3; camino(x, [cx + c * r * .94, 192 + s * r * .94], [cx + c * r * (g ? .82 : .87), 192 + s * r * (g ? .82 : .87)]); x.stroke(); if (g) { x.fillStyle = '#f2f4f5'; x.fillText(v, cx + c * r * .65, 192 + s * r * .65); } }
    const t = (.75 + a * 1.5) * Math.PI; x.strokeStyle = '#ff5a1f'; x.lineWidth = 8; camino(x, [cx - Math.cos(t) * 18, 192 - Math.sin(t) * 18], [cx + Math.cos(t) * r * .78, 192 + Math.sin(t) * r * .78]); x.stroke(); elipse(x, cx, 192, 18, 18); x.fillStyle = '#17191b'; x.fill(); };
  reloj(232, 164, 8, 1, 0, 6.5); reloj(792, 164, 200, 20, 0); x.fillStyle = '#1d2c33'; x.fillRect(424, 110, 176, 150); x.fillStyle = '#cfe6ee'; x.font = '600 30px Saira, sans-serif'; x.fillText('ODO', 512, 146); x.fillText('– – –', 512, 186); x.fillStyle = '#7fb4c4'; for (let i = 0; i < 6; i++) x.fillRect(448 + i * 22, 222, 16, 18);
  [['#f5b400', 430], ['#e5322b', 484], ['#2fae4e', 538], ['#2f7fd6', 592]].forEach(([c, cx]) => { x.fillStyle = c; x.globalAlpha = .55; elipse(x, cx, 312, 11, 11); x.fill(); }); x.globalAlpha = 1;
});
export const radio = () => lienzo(768, 400, (x, w, h) => { x.fillStyle = '#1b1d20'; x.fillRect(0, 0, w, h); x.fillStyle = '#0a1a20'; x.fillRect(150, 40, 468, 130); x.fillStyle = '#9fdcec'; x.font = '600 74px Saira, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('FM 101.3', 384, 108); x.font = '600 26px Saira, sans-serif';
  for (let i = 0; i < 6; i++) { x.fillStyle = '#33373b'; x.fillRect(152 + i * 79, 196, 70, 56); x.fillStyle = '#d6dadd'; x.fillText(i + 1, 187 + i * 79, 226); } ['RADIO', 'MEDIA', 'SETUP', 'SEEK'].forEach((t, i) => { x.fillStyle = '#2a2d31'; x.fillRect(152 + i * 119, 282, 108, 60); x.fillStyle = '#d6dadd'; x.fillText(t, 206 + i * 119, 314); });
  for (const cx of [76, 692]) { elipse(x, cx, 210, 50, 50); x.fillStyle = '#0e0f10'; x.fill(); x.strokeStyle = '#8d9499'; x.lineWidth = 6; x.stroke(); camino(x, [cx, 172], [cx, 192]); x.stroke(); } });
export const letrero = (w, h, fondo, tinta, ...l) => lienzo(w, h, x => { x.fillStyle = fondo; x.fillRect(0, 0, w, h); x.fillStyle = tinta; x.textAlign = 'center'; x.textBaseline = 'middle'; l.forEach(([t, px, y, cx = .5]) => { x.font = `700 ${px}px Saira, sans-serif`; x.fillText(t, w * cx, h * y); }); });
