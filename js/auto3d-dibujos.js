// Detalles pintados del auto 3D: foco, piloto, parrillas, relojes, radio, radiador y batería. Se dibujan por código en un lienzo.
import * as T from '../vendor/three/three.js';

const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); f(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const elipse = (x, cx, cy, rx, ry) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); };
const camino = (x, ...p) => { x.beginPath(); p.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); };

// Foco: de izquierda (punta junto a la parrilla) a derecha (punta sobre el tapabarros). Viraje ámbar en la punta y un solo reflector para baja y alta.
export const foco = () => lienzo(1024, 384, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8d959b'); g.addColorStop(.45, '#59616a'); g.addColorStop(1, '#2b2f34'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const cara = (c0, c1, ...p) => { const b = x.createLinearGradient(p[0][0], 0, p[2][0], h); b.addColorStop(0, c0); b.addColorStop(1, c1); camino(x, ...p); x.closePath(); x.fillStyle = b; x.fill(); x.strokeStyle = 'rgba(20,24,28,.75)'; x.lineWidth = 6; x.stroke(); };
  cara('#f3ab4c', '#c0691a', [48, 60], [205, 36], [185, 350], [70, 330]); x.strokeStyle = 'rgba(90,45,0,.35)'; x.lineWidth = 4; for (let i = 0; i < 6; i++) { camino(x, [72 + i * 22, 50], [80 + i * 19, 340]); x.stroke(); }
  // reflector grande, hecho de espejos
  x.save(); camino(x, [232, 34], [610, 20], [650, 200], [560, 356], [215, 356]); x.closePath(); x.fillStyle = '#dfe6ea'; x.fill(); x.strokeStyle = '#14171a'; x.lineWidth = 10; x.stroke(); x.clip();
  for (let j = 0; j < 4; j++) for (let i = 0; i < 15; i++) { const v = (i * 53 + j * 31) % 7 / 7; x.fillStyle = `rgba(${70 + 130 * v | 0},${78 + 130 * v | 0},${86 + 130 * v | 0},.5)`; camino(x, [212 + i * 30 + j * 4, 20 + j * 86], [238 + i * 30 + j * 4, 20 + j * 86], [242 + i * 30 + j * 4, 102 + j * 86], [216 + i * 30 + j * 4, 102 + j * 86]); x.fill(); }
  const b = x.createRadialGradient(405, 190, 10, 405, 190, 190); b.addColorStop(0, 'rgba(255,255,255,.95)'); b.addColorStop(.35, 'rgba(255,255,255,.35)'); b.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = b; x.fillRect(200, 0, 460, h); x.restore();
  elipse(x, 405, 190, 40, 62); x.fillStyle = '#c9d2d8'; x.fill(); x.strokeStyle = '#3a4047'; x.lineWidth = 7; x.stroke(); elipse(x, 405, 190, 17, 27); x.fillStyle = '#fff8dc'; x.fill();
  // extremo claro, con la luz de posición
  cara('#c3ccd2', '#737c84', [670, 40], [950, 60], [880, 200], [690, 300]); x.strokeStyle = 'rgba(255,255,255,.28)'; x.lineWidth = 4; for (let i = 0; i < 12; i++) { camino(x, [690 + i * 20, 45], [680 + i * 17, 300 - i * 12]); x.stroke(); } elipse(x, 640, 215, 22, 36); x.fillStyle = '#fbf3d4'; x.fill(); x.strokeStyle = '#4b5258'; x.lineWidth = 5; x.stroke();
  x.strokeStyle = '#0b0c0d'; x.lineWidth = 12; x.strokeRect(0, 0, w, h);
});
// Piloto trasero: de izquierda (hacia el portón) a derecha (punta sobre el costado). Rojo arriba; abajo, retroceso y viraje transparentes.
export const piloto = () => lienzo(768, 512, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#d8202a'); g.addColorStop(.5, '#b0101a'); g.addColorStop(1, '#8a0a13'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.strokeStyle = 'rgba(255,170,170,.18)'; x.lineWidth = 2; for (let i = 0; i < 60; i++) { camino(x, [i * 14, 0], [i * 14, h]); x.stroke(); }
  const s = x.createRadialGradient(235, 140, 8, 235, 140, 190); s.addColorStop(0, '#ff7a70'); s.addColorStop(.5, '#e0202a'); s.addColorStop(1, 'rgba(150,10,20,0)'); x.fillStyle = s; x.fillRect(0, 0, 560, 270);
  const claro = (x0, x1, c0, c1) => { const b = x.createLinearGradient(0, 270, 0, 490); b.addColorStop(0, c0); b.addColorStop(1, c1); x.beginPath(); x.roundRect(x0, 276, x1 - x0, 200, 16); x.fillStyle = b; x.fill(); x.strokeStyle = 'rgba(60,0,6,.6)'; x.lineWidth = 6; x.stroke(); };
  claro(84, 236, '#f7f8f8', '#bcc4c8'); claro(240, 392, '#f4dcc0', '#d9a873'); x.strokeStyle = 'rgba(80,60,60,.25)'; x.lineWidth = 3; for (let i = 0; i < 15; i++) { camino(x, [98 + i * 20, 284], [98 + i * 20, 470]); x.stroke(); }
  x.strokeStyle = '#6d060d'; x.lineWidth = 16; x.strokeRect(0, 0, w, h);
});
// Líneas térmicas de la luneta: hilos delgados y una barra a cada lado
export const hilos = () => lienzo(1024, 512, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(4, 8, 14, h - 16); x.fillRect(w - 18, 8, 14, h - 16); for (let i = 0; i < 11; i++) x.fillRect(14, 20 + i * (h - 44) / 10, w - 28, 4); });
// Brillo de una sección encendida: centro claro y borde suave
export const brillo = () => lienzo(128, 128, x => { const d = x.createImageData(128, 128); for (let j = 0; j < 128; j++) for (let i = 0; i < 128; i++) { const u = Math.abs(i - 63.5) / 63.5, v = Math.abs(j - 63.5) / 63.5, r = (u ** 4 + v ** 4) ** .25, a = Math.max(0, Math.min(1, (1 - r) * 3.2)), k = (j * 128 + i) * 4; d.data[k] = d.data[k + 1] = d.data[k + 2] = 255; d.data[k + 3] = 255 * a * a * (3 - 2 * a); } x.putImageData(d, 0, 0); });
// Parrilla de abajo, con la franja lisa donde va la patente. nuevo: panal (2018 a 2019); si no, barras (2013 a 2017)
export const parrilla = nuevo => lienzo(1024, 512, (x, w, h) => { x.fillStyle = '#070708'; x.fillRect(0, 0, w, h);
  if (nuevo) { const p = w / 17, q = h / 14; x.strokeStyle = '#6d7278'; x.lineWidth = 7; for (let j = -1; j < 16; j++) for (let i = -1; i < 18; i++) { const cx = (i + (j % 2 ? .5 : 0)) * p, cy = j * q; camino(x, [cx, cy + q * .32], [cx + p * .22, cy], [cx + p * .78, cy], [cx + p, cy + q * .32]); x.stroke(); } }
  else for (const y of [36, 84, 132, 372, 416, 460]) { const g = x.createLinearGradient(0, y - 11, 0, y + 11); g.addColorStop(0, '#74797f'); g.addColorStop(.35, '#3a3e42'); g.addColorStop(1, '#101112'); x.fillStyle = g; x.fillRect(0, y - 11, w, 22); }
  const g = x.createLinearGradient(0, 178, 0, 334); g.addColorStop(0, '#3c4045'); g.addColorStop(.2, '#2a2d31'); g.addColorStop(1, '#1c1e21'); x.fillStyle = g; x.fillRect(0, 178, w, 156);
  const s = x.createLinearGradient(0, 0, 0, h); s.addColorStop(0, 'rgba(0,0,0,.6)'); s.addColorStop(.16, 'rgba(0,0,0,0)'); x.fillStyle = s; x.fillRect(0, 0, w, h); });
export const panelRadiador = () => lienzo(512, 320, (x, w, h) => { x.fillStyle = '#74797d'; x.fillRect(0, 0, w, h); x.fillStyle = '#3c4043'; for (let i = 0; i < 64; i++) x.fillRect(i * 8, 0, 4, h); x.fillStyle = '#8f9599'; for (let j = 0; j < 20; j++) x.fillRect(0, j * 16, w, 4); });
// Cuadro de instrumentos: velocidad al medio, revoluciones a la izquierda, temperatura y bencina a la derecha
export const cuadro = () => lienzo(1024, 376, (x, w, h) => {
  x.fillStyle = '#101113'; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.textBaseline = 'middle'; const P = Math.PI, B = '#f2f4f5', K = '#e5322b';
  const escala = (cx, cy, r, a0, a1, n, sub, rojo, txt, px) => { for (let i = 0; i <= n * sub; i++) { const t = a0 + (a1 - a0) * i / (n * sub), c = Math.cos(t), s = Math.sin(t), g = i % sub === 0; x.strokeStyle = i / sub >= rojo ? K : B; x.lineWidth = g ? 5 : 3; camino(x, [cx + c * r, cy + s * r], [cx + c * r * (g ? .88 : .93), cy + s * r * (g ? .88 : .93)]); x.stroke(); if (g && txt) { x.fillStyle = B; x.font = `600 ${px}px Saira, sans-serif`; x.fillText(txt(i / sub), cx + c * r * .73, cy + s * r * .73); } } };
  const aguja = (cx, cy, r, t, c) => { x.strokeStyle = K; x.lineWidth = 8; camino(x, [cx, cy], [cx + Math.cos(t) * r, cy + Math.sin(t) * r]); x.stroke(); elipse(x, cx, cy, c, c); x.fillStyle = '#2b2d30'; x.fill(); x.strokeStyle = '#4a4e53'; x.lineWidth = 3; x.stroke(); };
  elipse(x, 500, 206, 196, 196); x.fillStyle = '#0c0d0f'; x.fill(); x.strokeStyle = '#d5dade'; x.lineWidth = 8; x.stroke(); const z = x.createRadialGradient(500, 206, 70, 500, 206, 122); z.addColorStop(0, '#15171b'); z.addColorStop(.86, '#1c2c66'); z.addColorStop(1, '#3d62e0'); elipse(x, 500, 206, 122, 122); x.fillStyle = z; x.fill();
  escala(500, 206, 186, .86 * P, 2.14 * P, 10, 2, 99, i => i * 20, 27); aguja(500, 206, 140, .86 * P, 30); x.fillStyle = B; x.font = '600 20px Saira, sans-serif'; x.fillText('km/h', 500, 116);
  escala(180, 214, 132, .86 * P, 1.70 * P, 8, 2, 6.5, i => i, 24); aguja(180, 214, 100, .86 * P, 22); x.font = '600 15px Saira, sans-serif'; x.fillStyle = B; x.fillText('x1000 rpm', 196, 130);
  for (const [cy, a, b, t] of [[150, 'C', 'H', 1.5], [290, 'E', 'F', 1.72]]) { escala(850, cy, 78, 1.22 * P, 1.78 * P, 2, 2, a === 'C' ? 2 : 9, null, 0); aguja(850, cy, 62, t * P, 17); x.fillStyle = B; x.font = '600 26px Saira, sans-serif'; x.fillText(a, 764, cy - 44); x.fillText(b, 936, cy - 44); }
  camino(x, [372, 376], [420, 268], [580, 268], [628, 376]); x.closePath(); x.fillStyle = '#17191c'; x.fill(); x.strokeStyle = '#3a3e42'; x.lineWidth = 6; x.stroke(); camino(x, [400, 368], [434, 282], [566, 282], [600, 368]); x.closePath(); x.fillStyle = '#3a474d'; x.fill(); x.fillStyle = '#e4f1f5'; x.font = '600 28px Saira, sans-serif'; x.fillText('– – – km', 505, 306); x.font = '600 22px Saira, sans-serif'; x.fillText('ODO  – – –', 500, 346);
});
// Tablero de dos tonos: arriba y al centro oscuro, abajo claro. De lado a lado del auto, y de abajo hacia arriba.
export const tablero = () => lienzo(1024, 512, (x, w, h) => { const Y = v => h * (1 - v), Z = z => w * (z + .7) / 1.4;
  x.fillStyle = '#4a4d53'; x.fillRect(0, 0, w, h); x.fillStyle = '#b5a998'; x.fillRect(0, Y(.37), w, h); x.fillStyle = 'rgba(70,58,44,.10)'; for (let j = 0; j < 40; j++) for (let i = 0; i < 128; i++) x.fillRect(i * 8 + (j % 2) * 4, Y(.37) + j * 5, 2, 2);
  x.fillStyle = '#2c2f34'; x.beginPath(); x.moveTo(Z(-.30), Y(.40)); x.lineTo(Z(.30), Y(.40)); x.bezierCurveTo(Z(.29), Y(.16), Z(.21), Y(.05), Z(.15), Y(0)); x.lineTo(Z(-.15), Y(0)); x.bezierCurveTo(Z(-.21), Y(.05), Z(-.29), Y(.16), Z(-.30), Y(.40)); x.fill();
  x.fillStyle = '#25272b'; x.fillRect(0, Y(.375), w, 5); });
// Mando del aire: tres perillas con su escala, y los botones de aire acondicionado, recirculación y luneta
export const clima = () => lienzo(768, 300, (x, w, h) => { x.fillStyle = '#17181a'; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#e4e7e9';
  const P = Math.PI, marca = (cx, a, r, t) => { x.font = '600 26px Saira, sans-serif'; x.fillText(t, cx + Math.cos(a) * r, 150 + Math.sin(a) * r); }; for (let i = 0; i < 5; i++) marca(384, P * (.8 + i * .35), 104, i);
  x.lineWidth = 13; for (const [a, b, c] of [[.75, 1.5, '#2f7fe0'], [1.5, 2.25, '#e23a2f']]) { x.strokeStyle = c; x.beginPath(); x.arc(638, 150, 92, a * P, b * P); x.stroke(); }
  x.strokeStyle = '#e4e7e9'; x.lineWidth = 5; for (let i = 0; i < 7; i++) { const a = P * (.8 + i * .233); camino(x, [130 + Math.cos(a) * 86, 150 + Math.sin(a) * 86], [130 + Math.cos(a) * 104, 150 + Math.sin(a) * 104]); x.stroke(); }
  x.font = '600 30px Saira, sans-serif'; x.fillText('A/C', 511, 42); x.strokeRect(236, 26, 42, 30); camino(x, [246, 64], [246, 26]); x.stroke(); camino(x, [262, 64], [262, 26]); x.stroke(); });
// Radio con CD y pantalla azul
export const radio = () => lienzo(768, 400, (x, w, h) => { x.fillStyle = '#1a1b1e'; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.textBaseline = 'middle'; const tecla = (a, b, c, d, t, px = 20) => { x.beginPath(); x.roundRect(a, b, c, d, 5); x.fillStyle = '#2b2e32'; x.fill(); x.fillStyle = '#d6dadd'; x.font = `600 ${px}px Saira, sans-serif`; x.fillText(t, a + c / 2, b + d / 2 + 1); };
  x.fillStyle = '#050506'; x.fillRect(90, 26, 560, 14); x.fillStyle = '#1f3fd0'; x.fillRect(176, 66, 380, 130); x.fillStyle = '#0a1240'; x.font = '600 62px Saira, sans-serif'; x.fillText('FM 101.3', 366, 134);
  ['FM/AM', 'CD', 'MEDIA'].forEach((t, i) => tecla(24, 72 + i * 46, 118, 38, t)); ['AST', 'TEL', 'SETUP'].forEach((t, i) => tecla(590, 72 + i * 46, 150, 38, t)); tecla(150, 222, 226, 44, 'SEEK / TRACK'); tecla(384, 222, 226, 44, 'FOLDER'); for (let i = 0; i < 6; i++) tecla(110 + i * 92, 322, 86, 50, i + 1, 26);
  for (const cx of [70, 690]) { elipse(x, cx, 262, 42, 42); x.fillStyle = '#0e0f10'; x.fill(); x.strokeStyle = '#a9b0b5'; x.lineWidth = 6; x.stroke(); } });
// Franja bajo la radio: reloj y botón de emergencia
export const reloj = () => lienzo(768, 96, (x, w, h) => { x.fillStyle = '#17181a'; x.fillRect(0, 0, w, h); x.fillStyle = '#05070c'; x.fillRect(90, 14, 180, 68); x.fillStyle = '#cfe0ff'; x.font = '600 52px Saira, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('4:00', 180, 50); x.strokeStyle = '#3a3e42'; x.lineWidth = 4; x.strokeRect(290, 8, 190, 80); x.strokeRect(490, 8, 268, 80); x.strokeStyle = '#ff4a3a'; x.lineWidth = 8; camino(x, [385, 22], [420, 76], [350, 76]); x.closePath(); x.stroke(); });
export const letrero = (w, h, fondo, tinta, ...l) => lienzo(w, h, x => { x.fillStyle = fondo; x.fillRect(0, 0, w, h); x.fillStyle = tinta; x.textAlign = 'center'; x.textBaseline = 'middle'; l.forEach(([t, px, y, cx = .5]) => { x.font = `700 ${px}px Saira, sans-serif`; x.fillText(t, w * cx, h * y); }); });
// Cara de una caja de fusibles sin su tapa, con cada fusible en su puesto. plan: el de conocimiento/autos/…-cajas.js. fuera: puestos que
// ya van en 3D. Deja la textura y la caja del dibujo dentro de la cara: { map, ancho, alto, dy, ky }.
export const caraCaja = (plan, prop, color, fuera) => { const ancho = 1037, alto = Math.round(ancho * prop), ky = Math.min(1.6, alto / plan.alto * plan.ancho / ancho), k = ancho / plan.ancho, dy = (alto - plan.alto * k * ky) / 2, rect = p => [p.x * k, dy + p.y * k * ky, p.w * k, p.h * k * ky];
  const map = lienzo(ancho, alto, x => { x.fillStyle = '#1b1d20'; x.fillRect(0, 0, ancho, alto); x.textAlign = 'center'; x.textBaseline = 'middle';
    for (const p of plan.puestos) { const [a, b, w, h] = rect(p), v = p.vacio || fuera.has(p.num); x.fillStyle = '#0c0d0f'; x.fillRect(a + 1, b + 1, w - 2, h - 2);
      if (v) { x.fillStyle = '#2c2f33'; if (h > w) { x.fillRect(a + w * .3, b + h * .14, w * .4, h * .2); x.fillRect(a + w * .3, b + h * .66, w * .4, h * .2); } else { x.fillRect(a + w * .14, b + h * .3, w * .2, h * .4); x.fillRect(a + w * .66, b + h * .3, w * .2, h * .4); } continue; }
      const c = color(p.amp); x.fillStyle = c.fondo; x.beginPath(); x.roundRect(a + 5, b + 6, w - 10, h - 12, 7); x.fill(); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(a + 5, b + h - 13, w - 10, 7); x.fillStyle = c.tinta; x.font = `700 ${Math.min(w * .5, h * .5, 44)}px Saira, sans-serif`; x.fillText(String(p.amp).replace('.', ','), a + w / 2, b + h / 2); } });
  return { map, rect, ancho, alto }; };
// Lo mismo cuando no se conoce el plano: casilleros vacíos.
export const casillas = () => lienzo(384, 288, (x, w, h) => { x.fillStyle = '#26282c'; x.fillRect(0, 0, w, h); for (let f = 0; f < 6; f++) for (let c = 0; c < 8; c++) { const a = 12 + c * 45.5, b = 12 + f * 45; x.fillStyle = '#34373c'; x.fillRect(a, b, 40, 38); x.fillStyle = '#0c0d0f'; x.fillRect(a + 7, b + 8, 7, 22); x.fillRect(a + 26, b + 8, 7, 22); } });
// ---- Sail 2010 a 2014 ----
// Panal de las parrillas. n: celdas a lo ancho; alto: proporción entre alto y ancho de la parrilla
export const panal = (n, alto) => lienzo(1024, Math.round(1024 * alto), (x, w, h) => { x.fillStyle = '#060607'; x.fillRect(0, 0, w, h); const p = w / n, r = p / 1.5, q = r * .78; x.strokeStyle = '#3d4146'; x.lineWidth = p * .15; for (let i = -1; i <= n; i++) for (let j = -1; j < h / (q * 1.732) + 1; j++) { const cx = i * p, cy = (j + (i % 2 ? .5 : 0)) * q * 1.732; camino(x, [cx - r, cy], [cx - r / 2, cy - q * .866], [cx + r / 2, cy - q * .866], [cx + r, cy], [cx + r / 2, cy + q * .866], [cx - r / 2, cy + q * .866]); x.closePath(); x.stroke(); }
  const s = x.createLinearGradient(0, 0, 0, h); s.addColorStop(0, 'rgba(0,0,0,.7)'); s.addColorStop(.3, 'rgba(0,0,0,0)'); x.fillStyle = s; x.fillRect(0, 0, w, h); });
// Faro: a la izquierda (hacia la parrilla) el reflector grande de baja y alta; a la derecha, cruzado, el viraje con su ampolleta ámbar
export const focoSail = () => lienzo(1024, 384, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#aeb8bf'); g.addColorStop(.5, '#dfe6ea'); g.addColorStop(1, '#a4aeb5'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.save(); camino(x, [60, 330], [150, 60], [470, 34], [545, 190], [470, 356]); x.closePath(); x.fillStyle = '#c4ced5'; x.fill(); x.strokeStyle = '#2a2f34'; x.lineWidth = 9; x.stroke(); x.clip();
  for (let i = 0; i < 22; i++) { const v = i * 37 % 11 / 11; x.fillStyle = `rgba(${60 + 150 * v | 0},${68 + 150 * v | 0},${76 + 150 * v | 0},.42)`; camino(x, [60 + i * 23, 20], [80 + i * 23, 20], [62 + i * 22, 370], [44 + i * 22, 370]); x.fill(); }
  const b = x.createRadialGradient(335, 200, 8, 335, 200, 170); b.addColorStop(0, 'rgba(255,255,255,.95)'); b.addColorStop(.35, 'rgba(255,255,255,.4)'); b.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = b; x.fillRect(0, 0, 600, h); x.restore();
  elipse(x, 335, 200, 40, 62); x.fillStyle = '#9aa4ab'; x.fill(); x.strokeStyle = '#3a4047'; x.lineWidth = 6; x.stroke(); elipse(x, 335, 200, 16, 26); x.fillStyle = '#fff8dc'; x.fill();
  camino(x, [505, 20], [620, 20], [585, 200], [530, 364], [470, 364], [560, 190]); x.closePath(); x.fillStyle = '#eef3f5'; x.fill(); x.strokeStyle = 'rgba(40,46,52,.55)'; x.lineWidth = 5; x.stroke(); // franja clara que separa las dos partes
  x.save(); camino(x, [660, 70], [900, 60], [905, 230], [800, 320], [625, 330]); x.closePath(); x.fillStyle = '#8f999f'; x.fill(); x.strokeStyle = '#30363b'; x.lineWidth = 7; x.stroke(); x.clip(); x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 5; for (let i = 0; i < 14; i++) { camino(x, [640 + i * 22, 40], [610 + i * 22, 350]); x.stroke(); }
  const a = x.createRadialGradient(775, 195, 6, 775, 195, 95); a.addColorStop(0, '#ffb54d'); a.addColorStop(.45, 'rgba(214,122,30,.8)'); a.addColorStop(1, 'rgba(190,100,20,0)'); x.fillStyle = a; x.fillRect(600, 40, 340, 300); x.restore();
  x.strokeStyle = '#0b0c0d'; x.lineWidth = 9; x.strokeRect(0, 0, w, h); });
const rojoPiloto = (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#d8202a'); g.addColorStop(.5, '#b81019'); g.addColorStop(1, '#8a0a13'); x.fillStyle = g; x.fillRect(0, 0, w, h); };
// Farol del sedán: de la tapa (izquierda) al costado. Dos redondos rojos arriba y dos casillas abajo
export const pilotoSail = () => lienzo(768, 512, (x, w, h) => { rojoPiloto(x, w, h);
  for (const [cx, r] of [[150, 118], [385, 104]]) { const s = x.createRadialGradient(cx, 165, 8, cx, 165, r); s.addColorStop(0, '#ff6a60'); s.addColorStop(.55, '#c5151f'); s.addColorStop(.9, '#6d050c'); s.addColorStop(1, '#ff4a44'); elipse(x, cx, 165, r, r * 1.12); x.fillStyle = s; x.fill(); x.strokeStyle = 'rgba(255,150,140,.55)'; x.lineWidth = 6; x.stroke(); }
  const casilla = (x0, x1, c0, c1) => { const b = x.createLinearGradient(0, 340, 0, 480); b.addColorStop(0, c0); b.addColorStop(1, c1); x.beginPath(); x.roundRect(x0, 338, x1 - x0, 142, 10); x.fillStyle = b; x.fill(); x.strokeStyle = 'rgba(60,0,6,.6)'; x.lineWidth = 6; x.stroke(); }; casilla(28, 196, '#e9c9c6', '#b98a88'); casilla(204, 356, '#c9b35a', '#8f7a2c');
  x.strokeStyle = 'rgba(60,20,20,.3)'; x.lineWidth = 3; for (let i = 0; i < 7; i++) { camino(x, [34, 352 + i * 20], [350, 352 + i * 20]); x.stroke(); } x.strokeStyle = '#6d060d'; x.lineWidth = 12; x.strokeRect(0, 0, w, h); });
// Farol del 5 puertas, alto: rojo arriba, media luna clara al medio y casilla clara abajo
export const pilotoSail5 = () => lienzo(320, 1024, (x, w, h) => { rojoPiloto(x, w, h); x.strokeStyle = 'rgba(255,170,170,.2)'; x.lineWidth = 3; for (let i = 0; i < 26; i++) { camino(x, [0, i * 22], [w, i * 22 + 14]); x.stroke(); }
  x.beginPath(); x.ellipse(0, 620, 175, 118, 0, 0, Math.PI * 2); const a = x.createRadialGradient(40, 620, 8, 40, 620, 170); a.addColorStop(0, '#fff3e4'); a.addColorStop(.5, '#dcc3b2'); a.addColorStop(1, '#a98f86'); x.fillStyle = a; x.fill(); x.strokeStyle = 'rgba(70,0,8,.7)'; x.lineWidth = 7; x.stroke(); x.strokeStyle = 'rgba(90,60,50,.35)'; x.lineWidth = 3; for (const r of [40, 75, 110, 145]) { x.beginPath(); x.ellipse(0, 620, r, r * .68, 0, 0, Math.PI * 2); x.stroke(); }
  camino(x, [16, 770], [250, 770], [215, 930], [16, 930]); x.closePath(); x.fillStyle = '#cfaaa6'; x.fill(); x.strokeStyle = 'rgba(70,0,8,.7)'; x.lineWidth = 7; x.stroke(); for (let i = 0; i < 9; i++) { x.strokeStyle = 'rgba(120,30,30,.3)'; camino(x, [16, 786 + i * 17], [240, 786 + i * 17]); x.stroke(); } });
