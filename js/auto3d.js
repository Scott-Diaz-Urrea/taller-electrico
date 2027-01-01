// Grand i10 en 3D, dibujado por código: carrocería, vano motor, interior, arnés y una cámara que viaja de pieza en pieza.
// No usa modelos ni imágenes de terceros. Medidas generales del auto: 3,765 m de largo, 1,66 de ancho, 1,52 de alto, 2,425 entre ejes.
import * as T from '../vendor/three/three.js';
import { BASE } from '../conocimiento/molde-3d.js';
import { hexColor } from './colores.js';
import * as D from './auto3d-dibujos.js';
import { pieza3d, formaDe, AMP } from './auto3d-piezas.js';
import { frenteSail, colaSail } from './auto3d-sail.js';
import { cabinaSail } from './auto3d-sail-cabina.js';
import { frenteAccent, colaAccent } from './auto3d-accent.js';
import { cabinaAccent } from './auto3d-accent-cabina.js';

const PROPIOS = { sail: { frente: frenteSail, cola: colaSail, cabina: cabinaSail, antena: [.16, 1.55, 0], corte: [.63, .80], tercera: [-1.490, 1.325, .19] }, accent: { frente: frenteAccent, cola: colaAccent, cabina: cabinaAccent, corte: [.56, .80], corte5: [.60, .84] } }; // autos con frente, cola e interior propios

const V3 = (x, y, z) => new T.Vector3(x, y, z), lerp = (a, b, t) => a + (b - a) * t, corta = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
// curva suave que pasa por los puntos de una tabla [[x, y], …]
function curva(t) {
  t = [...t].sort((a, b) => a[0] - b[0]); const n = t.length, d = t.map((p, i) => { const a = t[Math.max(0, i - 1)], b = t[Math.min(n - 1, i + 1)]; return (b[1] - a[1]) / (b[0] - a[0]); });
  return x => { if (x <= t[0][0]) return t[0][1]; if (x >= t[n - 1][0]) return t[n - 1][1]; let i = 0; while (x > t[i + 1][0]) i++; const h = t[i + 1][0] - t[i][0], s = (x - t[i][0]) / h, q = s * s, c = q * s; return (2 * c - 3 * q + 1) * t[i][1] + (c - 2 * q + s) * h * d[i] + (3 * q - 2 * c) * t[i + 1][1] + (c - q) * h * d[i + 1]; };
}
const EJE = 1.2125, ARCO = .318; let kDel = 1, kCola = 1; // cuánto se alargan la trompa y la cola: el arco de la rueda se dibuja al revés para que siga redondo
const delArco = (x, e) => (x - e) * (e > 0 && x > e ? kDel : e < 0 && x < e ? kCola : 1), enArco = (e, c, r = ARCO) => e + c * r / (e > 0 && c > 0 ? kDel : e < 0 && c < 0 ? kCola : 1);
const linea = curva([[-1.72, .97], [-1.2, 1], [-.2, .965], [.7, .935], [1.02, .93], [1.4, .895], [1.7, .815]]); // borde superior del costado
const ancho = curva([[-1.78, .66], [-1.6, .765], [-1.2, .815], [-.3, .825], [.6, .825], [1.2, .825], [1.5, .79], [1.7, .715], [1.82, .62]]);
const esq = u => { u = Math.abs(u); return .55 * u ** 2.4 + .45 * u ** 8; }, reparte = v => { const s = v * 2 - 1; return .5 * s + .5 * Math.sin(s * Math.PI / 2); }; // esquina redonda del frente y de la cola, con más puntos en la vuelta
const panza = curva([[0, .945], [.25, .995], [.55, 1], [.74, .992], [.86, .965], [1, .93]]);
const riel = curva([[-1.42, 1.365], [-1.1, 1.42], [-.6, 1.455], [-.1, 1.455], [.34, 1.395]]), anchoTecho = curva([[-1.42, .55], [-.6, .6], [-.1, .6], [.34, .575]]);
const abajo = x => { let y = .21; for (const e of [EJE, -EJE]) { const d = Math.abs(delArco(x, e)); if (d < ARCO) y = Math.max(y, .30 + Math.sqrt(ARCO * ARCO - d * d)); } return y; };
const costado = (x, y) => { const f = corta((y - .21) / (linea(x) - .21)); let z = ancho(x) * panza(f); for (const e of [EJE, -EJE]) z += .014 * Math.exp(-(((x - e) / .36) ** 2)) * (1 - f); const p = y - (.772 - .052 * x), h = y - (.455 - .045 * x); // p: pliegue que sube hacia el piloto, con sombra debajo; h: hundido de las puertas, sobre la moldura
  z += .013 * (p > 0 ? Math.exp(-((p / .070) ** 2)) : Math.exp(-((p / .026) ** 2))) * corta((x + 1.62) * 6) * corta((1.12 - x) * 4) - .012 * Math.exp(-((h / .085) ** 2)) * corta((x + .98) * 7) * corta((.92 - x) * 7);
  for (const e of [EJE, -EJE]) { const d = Math.hypot(delArco(x, e), y - .30) - ARCO; z += .010 * Math.exp(-((d / .024) ** 2)); } return z; }; // labio del tapabarros
const vidrioAd = t => lerp(1.0, .34, t ** .95);
const lateral = (x, t) => [x, lerp(linea(x), riel(corta(x, -1.42, .34)), t), lerp(.93 * ancho(x), anchoTecho(corta(x, -1.42, .34)), t + .16 * t * (1 - t))];

function malla(f, nu, nv, mat) { // superficie de f(u, v), con u y v de 0 a 1
  const p = [], ix = [], uv = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { p.push(...f(i / nu, j / nv)); uv.push(i / nu, j / nv); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; ix.push(a, c, b, b, c, d); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); const o = new T.Mesh(g, mat); o.userData.lado = [nu, nv]; return o;
}
// Donde se juntan dos paneles de la carrocería el brillo sigue de largo: se promedia la inclinación de los bordes vecinos.
function funde(ms) {
  const R = .07, B = [], K = new Map(), c = v => Math.floor(v / R), une = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  for (const o of ms) { const [nu, nv] = o.userData.lado, a = o.geometry.attributes.position, n = o.geometry.attributes.normal, q = (i, j) => { const k = j * (nu + 1) + i; return { o, k, p: [a.getX(k), a.getY(k), a.getZ(k)], n: [n.getX(k), n.getY(k), n.getZ(k)] }; };
    for (const l of [Array.from({ length: nu + 1 }, (_, i) => q(i, 0)), Array.from({ length: nu + 1 }, (_, i) => q(i, nv)), Array.from({ length: nv + 1 }, (_, j) => q(0, j)), Array.from({ length: nv + 1 }, (_, j) => q(nu, j))]) l.forEach((x, i) => { B.push(x); if (!i) return; const h = l[i - 1], k = une(h.p, x.p, .5).map(c).join(); K.has(k) || K.set(k, []); K.get(k).push([h, x]); }); }
  for (const q of B) { const cerca = new Map(), [x, y, z] = q.p.map(c); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) for (const [a, b] of K.get(`${x + i},${y + j},${z + k}`) || []) if (a.o !== q.o) { const w = b.p.map((v, i) => v - a.p[i]), h = corta(w.reduce((s, v, i) => s + v * (q.p[i] - a.p[i]), 0) / (w.reduce((s, v) => s + v * v, 0) || 1)), d = dist(q.p, une(a.p, b.p, h)); if (d < .013 && d < (cerca.get(a.o)?.d ?? 9)) cerca.set(a.o, { d, n: une(a.n, b.n, h) }); }
    const m = [...q.n]; for (const { n } of cerca.values()) { const e = q.n[0] * n[0] + q.n[1] * n[1] + q.n[2] * n[2]; if (Math.abs(e) > .7) for (let i = 0; i < 3; i++) m[i] += n[i] * Math.sign(e); } const h = Math.hypot(...m) || 1; q.m = m.map(v => v / h); }
  for (const q of B) q.o.geometry.attributes.normal.setXYZ(q.k, ...q.m);
}
function armarAuto(W, cil4 = 4, nuevo = false, sedan = false, { vano = {}, rotulo = 'GRAND i10', tapa = 'HYUNDAI', cruz = false, rostro = '' } = {}) { // rostro: clave de PROPIOS si el frente, la cola y el interior son los de ese auto; W: estira el molde a las medidas del auto; nada si son las del molde. cil4: cilindros del motor; nuevo: frente y cola de 2018 a 2019; sedan: techo más corto y maletero con tapa
  if (W) { const x = p => W([p, 0, 0])[0]; kDel = (x(EJE + .3) - x(EJE)) / .3; kCola = (x(-EJE) - x(-EJE - .3)) / .3; } else kDel = kCola = 1;
  const suyo = PROPIOS[rostro];
  const propioAuto = rotulo !== 'GRAND i10'; // otro auto: sin la moldura de las puertas ni la cilindrada del i10
  const finTecho = sedan ? -1.17 : -1.42, vidrioAt = sedan ? t => lerp(-1.485, -1.16, t) : t => lerp(-1.56, -1.36, t); // fin del techo y canto trasero del pilar
  const dib = (map, me, ro, mas) => M('#ffffff', me, ro, { map, transparent: true, ...mas }), luzde = map => dib(map, 0, .35, { emissive: '#ffffff', emissiveMap: map, emissiveIntensity: .45 }); // superficies con dibujo
  const M = (color, metalness = 0, roughness = .6, mas = {}) => new T.MeshStandardMaterial({ color, metalness, roughness, side: T.DoubleSide, ...mas });
  const m = { pintura: M('#c9ced3', .55, .32, { transparent: true }), negro: M('#141416', .1, .6, { transparent: true }), vidrio: M('#20282e', .2, .08, { transparent: true, opacity: .42, depthWrite: false }), dentro: M('#1b1c1f', 0, .9, { transparent: true }), goma: M('#101011', 0, .92), llanta: M('#aab0b6', .8, .32), cromo: M('#dfe3e6', .9, .2, { transparent: true }), diurna: M('#eef2f4', .2, .2, { transparent: true }), optica: M('#9aa3a9', .75, .18, { transparent: true }), faro: M('#cfdbe3', .2, .06, { transparent: true, opacity: .16, depthWrite: false }), rojo: M('#a3121a', .1, .22, { transparent: true, opacity: .92, emissive: '#5a0006', emissiveIntensity: .6 }), ambar: M('#d9822b', .1, .3, { transparent: true }),
    rejilla: M('#4b4e52', .5, .4, { transparent: true }), azul: M('#2f6fb3', 0, .5), dorado: M('#c9a13b', .7, .35), luzdial: M('#e9ecee', 0, .5, { emissive: '#c9d4da', emissiveIntensity: .5 }), metal: M('#8d9296', .7, .42), hierro: M('#5c6064', .6, .5), plastico: M('#26282b', .05, .7), aislante: M('#3a3c40', 0, .98, { transparent: true }), bateria: M('#1a1a1b', 0, .5), tela: M('#26282b', 0, .95), tela2: M(nuevo ? '#3b3e43' : '#7d6f60', 0, .98), panel: M('#2b2d31', 0, .8, { transparent: true }), tablero: M('#4a4d53', 0, .8, { transparent: true }), frontal: M('#2c2f34', .1, .5, { transparent: true }), tapa: M('#33363a', .1, .6), pie: M('#141416', .1, .6, { transparent: true }), forro: M('#8d8f92', 0, .95, { transparent: true }), foco: dib(D.foco(), .3, .16), piloto: dib(D.piloto(), .1, .16, { emissive: '#4a0006', emissiveIntensity: .5 }), panal: dib(D.parrilla(nuevo), .3, .45), franja: dib(D.reloj(), .1, .5), nombre: dib(D.letrero(1024, 192, 'rgba(0,0,0,0)', '#596066', [rotulo, 172, .55]), .35, .4, { alphaTest: .02, depthWrite: false }), cilindrada: dib(D.letrero(320, 192, 'rgba(0,0,0,0)', '#596066', ['1.2', 156, .55]), .35, .4, { alphaTest: .02, depthWrite: false }), patente: dib(D.letrero(512, 144, '#eceeec', '#1b1c1e', [rotulo, 92, .54]), 0, .5), tablero2: dib(D.tablero(), 0, .82), clima: luzde(D.clima()), airbag: dib(D.letrero(256, 96, 'rgba(0,0,0,0)', '#8f949a', ['AIRBAG', 60, .55]), 0, .7), agua: M('#e3e6e2', 0, .35, { transparent: true, opacity: .86 }), cuadro: luzde(D.cuadro()), radio: luzde(D.radio()), aletas: dib(D.panelRadiador(), .4, .5), placa: dib(D.letrero(512, 300, '#f0f1ee', '#17181a', ['12 V', 150, .36], ['BATERÍA', 62, .78]), 0, .5), rotulo: dib(D.letrero(512, 96, '#33363a', '#c9ced3', [tapa, 66, .55]), .1, .5), casillasM: M('#ffffff', 0, .7, { map: D.casillas() }), casillasP: M('#ffffff', 0, .7, { map: D.casillas() }), blanco: M('#d9dbd8', 0, .6), cobre: M('#a08050', .7, .4) };
  const brillo = D.brillo(), zonas = {}, zona = (k, color, f, op = .95) => { const o = malla(f, 14, 8, new T.MeshBasicMaterial({ map: brillo, color, transparent: true, depthWrite: false, opacity: op, side: T.DoubleSide })); o.visible = false; o.renderOrder = 12; o.userData.op = op; zonas[k] = o; auto.add(o); }; // secciones de los focos que se encienden
  const auto = new T.Group(), capo = new T.Group(), puerta = new T.Group(), puertaD = new T.Group(), puertaTI = new T.Group(), puertaTD = new T.Group(), porton = new T.Group(), grupos = [capo, puerta, puertaD, puertaTI, puertaTD, porton];
  capo.position.set(1.02, .95, 0); puerta.position.set(.80, 0, -.80); puertaD.position.set(.80, 0, .80); puertaTI.position.set(-.21, 0, -.80); puertaTD.position.set(-.21, 0, .80); porton.position.set(...(sedan ? [-1.50, .985, 0] : [-1.42, 1.42, 0]));
  const pon = (g, ...ms) => { for (const o of ms) { o.position.sub(g.position); g.add(o); } }; auto.add(...grupos);

  // costados: guardabarros, puertas y parte trasera, con 6 mm de separación
  const cortes = (x0, x1, n) => { const l = []; for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); if (!i || i === n || [EJE, -EJE].every(e => Math.abs(delArco(x, e)) > ARCO + .004)) l.push(x); } for (const e of [EJE, -EJE]) { for (let i = 0; i <= 28; i++) l.push(enArco(e, -Math.cos(i / 28 * Math.PI))); l.push(enArco(e, -1) - .0005, enArco(e, 1) + .0005); } return l.filter(x => x >= x0 && x <= x1).sort((a, b) => a - b); }; // más puntos en el arco de la rueda
  const pano = (s, x0, x1, y0, mat, n = 26, xs = cortes(x0, x1, n)) => malla((u, v) => { const x = xs[Math.round(u * (xs.length - 1))], a = Math.max(abajo(x), y0), y = lerp(a, linea(x), v); return [x, y, s * costado(x, y)]; }, xs.length - 1, 26, mat);
  const ventana = (s, a, b, t0, t1, mat, k = 1) => malla((u, v) => { const t = lerp(t0, t1, v), x = lerp(a(t), b(t), u), q = lateral(x, t); return [q[0], q[1], s * q[2] * k]; }, 18, 10, mat);
  const B = -.20, C = t => lerp(-1.045, -.92, t);
  for (const s of [-1, 1]) {
    auto.add(pano(s, .803, 1.70, 0, m.pintura, 40), pano(s, -1.60, -1.043, 0, m.pintura, 34));
    auto.add(malla((u, v) => { const x = lerp(-.893, .893, u), y = lerp(.212, .265, v); return [x, y, s * (costado(x, y) - .003 - .012 * (1 - v) ** 2)]; }, 24, 4, m.pintura), malla((u, v) => { const x = lerp(-.88, .88, u), y = lerp(.175, .214, v); return [x, y, s * (costado(x, .214) - .020 - .02 * (1 - v))]; }, 24, 2, m.negro)); // zócalo
    const pd = [pano(s, B + .003, .797, .27, m.pintura), ventana(s, t => Math.min(.80, vidrioAd(t) - .055), () => B + .035, .03, .93, m.vidrio), ventana(s, t => vidrioAd(t) - .02, t => vidrioAd(t) - .06, 0, 1, m.negro, 1.004), ventana(s, t => Math.min(.80, vidrioAd(t) - .03), () => B, .92, 1, m.pintura, 1.003), ventana(s, () => .80, () => B, -.012, .035, m.negro, 1.004), ventana(s, () => B + .045, () => B + .002, 0, .925, m.negro, 1.004)], pt = [pano(s, -1.037, B - .003, .27, m.pintura), ventana(s, () => B - .002, () => B - .045, 0, .925, m.negro, 1.004)];
    // cantos de las puertas y del hueco: se ven al abrirlas
    const canto = (x, y0, d0, d1, mat) => malla((u, v) => { const y = lerp(y0, linea(x) - .004, v); return [x, y, s * (costado(x, y) - lerp(d0, d1, u))]; }, 2, 14, mat), repisa = (a, b) => malla((u, v) => { const x = lerp(a, b, u), y = linea(x) - .006; return [x, y, s * (costado(x, y) - lerp(.002, .078, v))]; }, 12, 1, m.negro);
    pd.push(canto(B + .005, .27, .002, .078, m.panel), canto(.795, .27, .002, .078, m.panel), repisa(B + .005, .795)); pt.push(canto(B - .005, .27, .002, .078, m.panel), canto(-1.035, .58, .002, .078, m.panel), repisa(-1.035, B - .005));
    auto.add(malla((u, v) => { const x = lerp(B - .065, B + .055, u), y = lerp(.262, linea(x) - .002, v); return [x, y, s * (costado(x, y) - .088 - .05 * (2 * u - 1) ** 2)]; }, 8, 16, m.pintura), ventana(s, () => B + .05, () => B - .05, 0, .97, m.negro, .955), canto(.806, .27, .002, .11, m.pintura), canto(-1.046, .58, .002, .046, m.pintura)); // parante del medio y costados del hueco
    pd.push(malla((u, v) => { const x = lerp(B + .02, .78, u), y = lerp(.29, linea(x) - .01, v); return [x, y, s * (costado(x, y) - .075 - .03 * Math.exp(-(((v - .72) / .1) ** 2)))]; }, 20, 12, m.panel)); // tapiz de la puerta
    const moldura = (a, b) => malla((u, v) => { const x = lerp(a, b, u), t = (.775 - x) / 1.635, h = lerp(.03, .125, t) * Math.min(1, (1.004 - t) * 16) ** .5, y = .335 + .03 * (1 - t) + h * v, e = Math.min(1, 14 * Math.min(u, 1 - u)); return [x, y, s * (costado(x, y) + .013 * e * Math.sin(Math.PI * lerp(.08, .92, v)))]; }, 40, 6, m.negro); // cuña que crece hacia atrás
    if (!propioAuto) { pd.push(moldura(B + .02, .775)); pt.push(moldura(-.86, B - .02)); }
    const gd = s < 0 ? puerta : puertaD, gt = s < 0 ? puertaTI : puertaTD; pon(gd, ...pd);
    pt.push(ventana(s, () => B - .055, C, .03, .93, m.vidrio), ventana(s, () => B, C, .92, 1, m.pintura, 1.003), ventana(s, () => B - .03, C, -.012, .035, m.negro, 1.004), ventana(s, t => C(t) + .02, C, 0, .925, m.negro, 1.004));
    auto.add(ventana(s, t => C(t) - .003, t => C(t) - .05, 0, .925, m.negro, 1.004), ventana(s, t => C(t) - .003, t => C(t) - .05, .925, 1, m.pintura, 1.003), ventana(s, t => C(t) - .05, vidrioAt, 0, 1, m.pintura));
    auto.add(ventana(s, t => vidrioAd(t) + .012, t => vidrioAd(t) - .03, 0, 1, m.pintura, 1.006));
    // manillas y espejos
    for (const [x, g] of [[-.10, gd], [-.93, gt]]) { const y = .845 - .05 * x * .6, h = new T.Mesh(new T.RoundedBoxGeometry(.165, .024, .026, 4, .011), m.pintura), hueco = malla((u, v) => { const a = u * Math.PI * 2, px = x + .004 + Math.cos(a) * .066 * v, py = y - .001 + Math.sin(a) * .029 * v; return [px, py, s * (costado(px, py) + .0025)]; }, 28, 3, m.dentro); h.position.set(x, y, s * (costado(x, y) + .017)); h.rotation.z = -.035; pon(g, hueco, h); }
    { const cy = 1.005, gota = (k, x0) => (u, v) => { const a = u * Math.PI * 2, t = v * Math.PI / 2, c = Math.cos(a), n = Math.sin(a), alto = lerp(.068, .046, (c + 1) / 2) * (n < 0 ? .82 : 1); return [x0 + k * Math.cos(t) ** .8, cy + n * alto * Math.sin(t) ** .7 + .008 * c, s * (.930 + c * .108 * Math.sin(t) ** .7)]; }; // cáscara: la cara plana mira hacia atrás
      const cas = malla(gota(.105, .700), 30, 10, m.pintura), aro = malla((u, v) => { const p = gota(0, .700)(u, 1), k = lerp(1, .86, v); return [.700 - .004 * v, cy + (p[1] - cy) * k, s * (.930 + (s * p[2] - .930) * k)]; }, 30, 2, m.negro), luna = malla((u, v) => { const p = gota(0, .700)(u, 1), k = .86 * v; return [.697, cy + (p[1] - cy) * k, s * (.930 + (s * p[2] - .930) * k)]; }, 30, 2, m.optica);
      const pie = new T.Mesh(new T.RoundedBoxGeometry(.075, .030, .13, 3, .012), m.negro); pie.position.set(.735, .952, s * .835); pie.rotation.x = -s * .18; pon(gd, cas, aro, luna, pie); }
    // tapiz de la puerta trasera, forro del pilar y del maletero
    pt.push(malla((u, v) => { const x = lerp(-1.03, B - .008, u), y = lerp(Math.max(.29, abajo(x) + .004), linea(x) - .002, v); return [x, y, s * (costado(x, y) - (.06 + .025 * Math.exp(-(((v - .72) / .1) ** 2))) * Math.min(1, (1 - v) * 9 + .12))]; }, 22, 18, m.panel));
    // por dentro: parlante, bolsillo y apoyabrazos
    const interior = (l, xp, x0, x1) => { const z = (x, y) => costado(x, y) - .078, disco = (r0, r1, o, mat) => malla((u, v) => { const a = u * Math.PI * 2, r = lerp(r0, r1, v), x = xp + Math.cos(a) * r, y = .43 + Math.sin(a) * r; return [x, y, s * (z(x, y) - o)]; }, 32, 2, mat); l.push(disco(0, .072, .006, m.rejilla), disco(.072, .083, .010, m.negro)); if (x0 !== x1) l.push(malla((u, v) => { const x = lerp(x0, x1, u), y = lerp(.335, .475, v); return [x, y, s * (z(x, y) - .004 - .034 * Math.min(1, 8 * Math.min(u, 1 - u)) * v)]; }, 16, 4, m.frontal)); };
    pt.push(malla((u, v) => { const x = lerp(-1.035, -.88, u), y = Math.max(.272, abajo(x)); return [x, y, s * (costado(x, y) - lerp(.002, .085, v))]; }, 16, 1, m.panel)); // canto sobre la rueda
    interior(pd, .56, .02, .42); interior(pt, -.46, 0, 0); { const x = -.62, b = new T.Mesh(new T.RoundedBoxGeometry(.30, .042, .055, 3, .015), m.tapa), h = new T.Mesh(new T.RoundedBoxGeometry(.09, .02, .03, 3, .008), m.cromo); b.position.set(x, .69, s * (costado(x, .69) - .115)); h.position.set(-.42, .79, s * (costado(-.42, .79) - .10)); pt.push(b, h); }
    pon(gd, ...pd.splice(pd.length - 3)); pon(gt, ...pt); auto.add(malla((u, v) => { const x = lerp(-1.585, -1.05, u), y = lerp(.38, linea(x) - .002, v); return [x, y, s * (costado(x, y) - .05 * Math.min(1, (1 - v) * 9 + .12))]; }, 20, 18, m.panel), ventana(s, t => C(t) - .04, t => vidrioAt(t) + .015, 0, .98, m.forro, .945));
    // borde de la rueda, cerrado por dentro
    for (const e of [EJE, -EJE]) auto.add(malla((u, v) => { const a = lerp(-.12, Math.PI + .12, u); return [enArco(e, Math.cos(a) * v), .30 + Math.sin(a) * ARCO * v, s * .56]; }, 24, 2, m.dentro),malla((u, v) => { const a = lerp(-.12, Math.PI + .12, u), x = enArco(e, Math.cos(a)), y = .30 + Math.sin(a) * ARCO; return [x, y, s * lerp(costado(x, y) - .002, .56, v)]; }, 36, 3, m.dentro));
    // guardabarros por arriba, hasta el capó
    auto.add(malla((u, v) => { const x = lerp(1.0, 1.70, u), a = [x, linea(x), s * .93 * ancho(x)], b = filo(u, s); return [lerp(a[0], b[0], v), lerp(a[1], b[1], v) + .012 * Math.sin(Math.PI * v), lerp(a[2], b[2], v)]; }, 20, 6, m.pintura));
  }
  // capó: borde del parabrisas atrás, borde de la máscara adelante
  function filo(s, w) { const q = 1 - w * w, a = [1.02 + .13 * q, .93 + .055 * q, .69 * w], h = .91 * w, b = [1.695 + .125 * (1 - esq(h)), lerp(linea(1.70), .835, 1 - h * h) - .001, .605 * w]; const pl = Math.abs(w) - lerp(.74, .52, s); return [lerp(a[0], b[0], s), lerp(a[1], b[1], s) + .055 * Math.sin(Math.PI * s) * (.45 + .55 * q) + .011 * Math.sin(Math.PI * corta(s)) ** .6 * (pl < 0 ? Math.exp(-((pl / .20) ** 2)) : Math.exp(-((pl / .05) ** 2))) , lerp(a[2], b[2], s)]; }
  auto.add(malla((u, v) => { const p = filo(.062 * u, lerp(-1, 1, v)); p[1] -= .012 * Math.sin(Math.PI * u); return p; }, 5, 30, m.pie)); // rejilla al pie del parabrisas
  pon(capo, malla((u, v) => filo(lerp(.06, 1, u), .985 * reparte(v)), 26, 72, m.pintura), malla((u, v) => { const p = filo(lerp(.08, .97, u), lerp(-.94, .94, v)); p[1] -= .022; return p; }, 12, 12, m.negro), ...[[-.80, -.30], [-.26, .26], [.30, .80]].flatMap(([a, b]) => [[.16, .50], [.54, .86]].map(([c, d]) => malla((u, v) => { const p = filo(lerp(c, d, u), lerp(a, b, v)); p[1] -= .022 + .010 * Math.min(1, 9 * Math.min(u, 1 - u)) * Math.min(1, 9 * Math.min(v, 1 - v)); return p; }, 20, 20, m.aislante))));
  // frente
  const fondo = curva([[0, .10], [.12, .20], [.42, .255], [.62, .225], [.85, .165], [1, .125]]);
  const nariz = (u, v, o = 0) => { const q = 1 - esq(u), y = lerp(.21, lerp(linea(1.70), .835, 1 - u * u), v); return [1.70 + fondo(v) * q + o, y, u * (costado(1.70, y) + o * Math.abs(u) ** 4)]; };
  auto.add(malla((u, v) => nariz(reparte(u), v), 64, 26, m.pintura));
  const parche = (sup, u0, u1, v0, v1, mat, o = .008) => malla((u, v) => sup(lerp(u0(v), u1(v), u), lerp(v0, v1, v), o), 34, 18, mat);
  // parrilla de abajo: seis lados, más ancha arriba, con la franja lisa de la patente. Barras hasta 2017 y panal desde 2018
  const hex = v => v > .5 ? .735 - .05 * ((v - .5) / .1) ** 2 : lerp(.50, .735, (v - .085) / .415);
  const boca = (e, mat, o) => parche(nariz, v => -hex(lerp(.085, .60, v)) - e, v => hex(lerp(.085, .60, v)) + e, .085 - e, .60 + e, mat, o);
  if (!rostro) auto.add(boca(.024, m.negro, .005), boca(.011, m.cromo, .008), boca(0, m.panal, .012), malla((u, v) => { const w = reparte(u); return nariz(w, lerp(-.012, .018 * (1 - w ** 8), v), .008); }, 44, 4, m.negro));
  // parrilla angosta que une los focos, con la insignia al medio
  if (!rostro) auto.add(parche(nariz, () => -.60, () => .60, .695, .785, m.negro, .006));
  if (!rostro) for (const [v0, v1, mat] of nuevo ? [[.728, .752, m.cromo]] : [[.700, .713, m.cromo], [.732, .742, m.rejilla], [.760, .770, m.rejilla]]) auto.add(parche(nariz, () => -.575, () => .575, v0, v1, mat, .012));
  const insignia = (p, dir, k) => { const g = new T.Group(); if (cruz) { for (const [w, h, x] of [[.150, .030, 0], [.058, .058, .001]]) { const b = new T.Mesh(new T.RoundedBoxGeometry(.009, h, w, 2, .003), m.oro ||= M('#b8891c', .55, .42)); b.position.x = x; g.add(b); const c = new T.Mesh(new T.RoundedBoxGeometry(.007, h + .009, w + .011, 2, .003), m.cromo); c.position.x = x - .003; g.add(c); } g.position.set(...p); g.rotation.y = dir < 0 ? Math.PI : 0; g.rotation.z = dir * .2; g.scale.setScalar(k); return g; } const barra = (w, h, z, r) => { const b = new T.Mesh(new T.RoundedBoxGeometry(.008, h, w, 2, .003), m.cromo); b.position.z = z; b.rotation.x = r; g.add(b); }, o = new T.Mesh(new T.TorusGeometry(.05, .006, 10, 40), m.cromo), f = new T.Mesh(new T.CircleGeometry(.05, 36), m.negro); for (const x of [o, f]) { x.scale.set(1.25, .72, 1); x.rotation.y = Math.PI / 2; g.add(x); } f.position.x = -.003; barra(.009, .056, .021, -.35); barra(.009, .056, -.021, -.35); barra(.044, .009, 0, .12); g.position.set(...p); g.rotation.y = dir < 0 ? Math.PI : 0; g.rotation.z = dir * .2; g.scale.setScalar(k); return g; };
  if (!rostro) auto.add(insignia(nariz(0, .742, .026), 1, 1.5));
  const chapa = (g, x, y, dir) => { const p = new T.Mesh(new T.RoundedBoxGeometry(.012, .125, .375, 2, .004), m.plastico); p.position.set(x, y, 0); const c = malla((u, v) => [x + dir * .0075, y + (v - .5) * .112, (u - .5) * -.36 * dir], 1, 1, m.patente); g === auto ? auto.add(p, c) : pon(g, p, c); };
  if (rostro) suyo.frente({ m, dib, malla, lerp, curva, nariz, linea, costado, auto, zona, insignia, chapa }); else chapa(auto, 1.962, .405, 1);
  // foco: nace en punta junto a la parrilla angosta, se abre hacia afuera y termina en punta sobre el tapabarros
  const bajoF = curva([[0, .715], [.08, .672], [.3, .655], [.62, .66]]), altoF = curva([[0, .75], [.12, .80], [.35, .905], [.5, .952], [.62, .965]]), contorno = (a, v, s, o = 0) => {
    if (a < .62) { const p = nariz(lerp(.575, 1, a / .62), lerp(bajoF(a), altoF(a), v), .005 + o); return [p[0], p[1], s * (p[2] + .003 + o)]; }
    const k = (a - .62) / .38, x = lerp(1.70, 1.27, k), y0 = lerp(.21, linea(1.70), .66), y = lerp(lerp(y0, linea(x) * .972, k ** .85), lerp(lerp(.21, linea(1.70), .965), linea(x) * .985, Math.min(1, k * 3)), v); return [x, y, s * (costado(x, y) + .008 + o)];
  };
  if (!rostro) for (const s of [-1, 1]) {
    auto.add(malla((a, v) => contorno(a, v, s, .002), 60, 12, m.foco), malla((a, v) => contorno(a, v, s, .012), 60, 12, m.faro));
    const borde = (v0, v1) => malla((a, v) => contorno(a, lerp(v0, v1, v), s, .013), 60, 2, m.negro); auto.add(borde(-.03, .03), borde(.975, 1.02));
    { const parte = (k, color, a0, a1, v0, v1) => zona(`frente${s}${k}`, color, (u, v) => contorno(lerp(a0, a1, u), lerp(v0, v1, v), s, .010)); parte('baja', '#fffaf0', .25, .56, .10, .92); parte('alta', '#ffffff', .22, .60, .04, .98); parte('posicion', '#fff0cc', .57, .66, .20, .72); parte('viraje', '#ffae35', .055, .20, .06, .84); }
    // neblinero en su alojamiento; desde 2018, con la tira de luz diurna por abajo
    const den = nuevo ? v => lerp(.695, .955, ((v - .045) / .395) ** 1.25) : v => lerp(.755, .88, (v - .07) / .31), [n0, n1] = nuevo ? [.045, .44] : [.07, .38]; auto.add(malla((u, v) => { const w = lerp(n0, n1, v); return nariz(s * lerp(den(w), .978 - (nuevo ? 0 : .05 * v), u), w, .006); }, 16, 12, m.negro));
    if (nuevo) { const tira = (o, e) => (u, v) => { const w = lerp(.735 - e, .845 + e, u); return nariz(s * w, lerp(.068 - e, .112 + e, v) + (w - .735) * .22, o); }; auto.add(malla(tira(.010, .008), 12, 3, m.cromo), malla(tira(.013, 0), 12, 3, m.diurna)); zona(`frente${s}diurna`, '#ffffff', tira(.018, .012)); }
    { const q = nariz(s * .885, nuevo ? .185 : .225, nuevo ? .012 : .004), g = new T.Group(), a = new T.Mesh(new T.TorusGeometry(.052, .006, 10, 32), m.cromo), l = new T.Mesh(new T.SphereGeometry(.048, 22, 14), m.optica); l.scale.z = .32; g.add(a, l); g.position.set(...q); g.rotation.y = Math.PI / 2 - s * .62; auto.add(g); zona(`frente${s}neblinero`, '#fff6da', (u, v) => nariz(s * lerp(.81, .96, u), lerp(.06, .25, v) + (nuevo ? .03 : .07), .034)); }
  }
  for (const s of [-1, 1]) auto.add(malla((u, v) => { const x = lerp(1.0, 1.065, u), y = .735 + (v - .5) * .032; return [x, y, s * (costado(x, y) + .006)]; }, 4, 3, m.ambar)); // repetidor de viraje del tapabarros
  auto.add(malla((u, v) => { const p = nariz(reparte(u), 1); return [lerp(p[0] - .004, Math.min(p[0] - .02, 1.735), v), lerp(p[1] - .004, .775, Math.min(1, v * 1.6)), lerp(p[2], p[2] * .97, v)]; }, 30, 6, m.negro)); // travesaño sobre el radiador
  for (const s of [-1, 1]) auto.add(malla((u, v) => { const p = filo(lerp(0, 1, u), s); return [Math.min(p[0], 1.69), lerp(p[1] - .012, Math.max(.47, abajo(p[0]) + .012), v), s * lerp(Math.abs(p[2]) + .004, .672, Math.min(1, v * 3))]; }, 18, 8, m.pintura)); // costados del vano motor
  // techo, parabrisas
  auto.add(malla((u, v) => { const x = lerp(.34, finTecho, u), w = lerp(-1, 1, v), q = 1 - w * w; return [x + (u < .04 ? .05 * q : 0), riel(x) + .06 * q ** .8, w * anchoTecho(x)]; }, 36, 24, m.pintura));
  const parab = (u, t) => { const w = lerp(-1, 1, u), q = 1 - w * w, a = [1.02 + .13 * q, .935 + .05 * q, .70 * w], b = [.34 + .05 * q, 1.397 + .058 * q, .572 * w]; return [lerp(a[0], b[0], t), lerp(a[1], b[1], t) + .02 * Math.sin(Math.PI * t), lerp(a[2], b[2], t)]; };
  auto.add(malla((u, v) => parab(u, v), 24, 14, m.vidrio));
  const plumas = [-.62, -.06].map(z => { const g = new T.Group(), e = new T.Mesh(new T.BoxGeometry(.016, .014, .52), m.negro), b = new T.Mesh(new T.CylinderGeometry(.016, .016, .03, 14), m.negro); e.position.z = .26; g.add(e, b); g.position.set(z < -.3 ? 1.075 : 1.135, z < -.3 ? .985 : 1.0, z); auto.add(g); return g; });
  let plumaT = null; // parte trasera
  const cola = curva([[.20, -1.70], [.32, -1.775], [.46, -1.785], [.60, -1.765], [.72, -1.725], [.98, -1.665]]), atras = (u, y, o = 0) => [lerp(cola(y), -1.597, esq(u)) - o, y, u * (costado(-1.60, y) + o * .5)];
  auto.add(malla((u, v) => atras(reparte(u), lerp(.21, .60, v)), 60, 16, m.pintura), malla((u, v) => { const w = reparte(u) * .9; return atras(w, lerp(.206, .21 + (nuevo ? .05 : .075) * (1 - (w / .9) ** 8), v), .008); }, 36, 5, m.negro));
  auto.add(malla((u, v) => atras(lerp(-.97, .97, u), lerp(.36, .597, v), -.045), 30, 4, m.panel), malla((u, v) => atras(lerp(-.97, .97, u), .598, lerp(-.045, .001, v)), 30, 1, m.negro)); // borde de carga
  const bajoP = curva([[0, .885], [.07, .83], [.2, .755], [.36, .70], [.5, .695], [.72, .79], [1, .935]]), altoP = curva([[0, .93], [.1, .955], [.35, .965], [.6, .974], [1, .962]]);
  const pil = (a, v, s, o) => { const y = lerp(bajoP(a), altoP(a), v); if (a < .55) return atras(s * lerp(.66, 1, a / .55), y, o); const x = lerp(-1.597, -1.33, (a - .55) / .45); return [x, y, s * (costado(x, y) + o * .5 + .002)]; };
  // sedán: el farol se reparte en dos piezas, una en la carrocería y otra en la tapa. El corte (CORTE) cae en el borde de la tapa
  const bajoS = curva([[0, .872], [.12, .842], [.346, .790], [.56, .725], [.70, .775], [1, .930]]), altoS = curva([[0, .884], [.12, .897], [.346, .916], [.56, .934], [1, .948]]), CORTE = .346;
  const pilS = (a, v, s, o) => { const y = lerp(bajoS(a), altoS(a), v); if (a < .55) return atras(s * lerp(.46, 1, a / .55), y, o); const x = lerp(-1.597, -1.42, (a - .55) / .45); return [x, y, s * (costado(x, y) + o * .5 + .002)]; };
  function farolSedan(s) {
    const parte = (a0, a1, v0, v1, o, mat) => { const x = malla((u, v) => pilS(lerp(a0, a1, u), lerp(v0, v1, v), s, o), 26, 12, mat), t = x.geometry.attributes.uv; for (let i = 0; i < t.count; i++) t.setX(i, lerp(a0, a1, t.getX(i))); return x; };
    pon(porton, parte(0, CORTE - .004, -.04, 1.03, .008, m.negro), parte(.008, CORTE - .010, 0, 1, .015, m.piloto)); auto.add(parte(CORTE + .004, 1, -.04, 1.03, .008, m.negro), parte(CORTE + .010, 1, 0, 1, .015, m.piloto));
    for (const [k, color, a0, a1, v0, v1] of [['cola', '#ff3b2c', CORTE + .02, .72, .10, .92], ['colaI', '#ff3b2c', .05, CORTE - .02, .50, .95], ['retroceso', '#ffffff', .07, CORTE - .03, .08, .48]]) zona(`atras${s}${k}`, color, (u, v) => pilS(lerp(a0, a1, u), lerp(v0, v1, v), s, .019), k === 'retroceso' ? .97 : .7);
  }
  const corte = suyo?.[sedan ? 'corte' : 'corte5'], bo = corte ? v => lerp(...corte, corta(v)) : () => .80; // medio ancho de la tapa a cada altura: en algunos autos el corte va inclinado
  for (const s of [-1, 1]) {
    auto.add(malla((u, v) => atras(s * lerp(bo(v), 1, u), lerp(.60, .98, v)), 14, 12, m.pintura)); if (rostro) continue; if (sedan) farolSedan(s); else auto.add(malla((a, v) => pil(a, lerp(-.045, 1.03, v), s, .008), 44, 10, m.negro), malla((a, v) => pil(a, v, s, .015), 44, 12, m.piloto)); if (sedan) auto.add(malla((u, v) => atras(s * lerp(.62, .90, u), lerp(.425, .462, v * corta(u * 5 + .15)), .010), 14, 4, m.rojo)); else if (nuevo) { const q = atras(s * .80, .405, .012), g = new T.Group(), a = new T.Mesh(new T.TorusGeometry(.056, .006, 10, 32), m.negro), l = new T.Mesh(new T.SphereGeometry(.055, 22, 14), m.rojo); l.scale.z = .22; g.add(a, l); g.position.set(...q); g.rotation.y = -Math.PI / 2 + s * .42; auto.add(g); } else auto.add(malla((u, v) => atras(s * lerp(lerp(.82, .75, v), .965 + .01 * v, u), lerp(.36, .455, v) + (u - .5) * .035, .010), 14, 6, m.rojo)); }
  if (rostro); else if (sedan) auto.add(malla((u, v) => { const w = reparte(u) * .93, h = .030 + .018 * Math.abs(w / .93) ** 3; return atras(w, .375 + (v * 2 - 1) * h, .007); }, 48, 6, m.negro)); // franja negra del parachoques del sedán
  else if (nuevo) auto.add(malla((u, v) => { const w = reparte(u) * .95, h = .098 * (1 - (Math.abs(w) / .95) ** 14 * .55); return atras(w, .405 + (v * 2 - 1) * h, .007); }, 48, 6, m.negro)); // franja negra del parachoques, con los reflectores redondos
  if (rostro); else if (sedan) { chapa(porton, -1.748, .700, -1); for (const z of [-.10, .10]) { const q = new T.Mesh(new T.RoundedBoxGeometry(.02, .012, .05, 2, .004), m.optica); q.position.set(-1.732, .776, z); pon(porton, q); } }
  else chapa(auto, -1.797, .405, -1); if (!sedan && !rostro) for (const z of [-.10, .10]) { const q = new T.Mesh(new T.RoundedBoxGeometry(.02, .012, .05, 2, .004), m.optica); q.position.set(-1.795, .482, z); auto.add(q); } // patente con sus dos luces
  if (!sedan && !rostro) for (const s of [-1, 1]) for (const [k, color, v0, v1, a0, a1] of [['freno', '#ff5a44', .50, .97, .06, .60], ['cola', '#ff3b2c', .52, .95, .06, .66], ['viraje', '#ffb13d', .07, .46, .31, .50], ['retroceso', '#ffffff', .07, .46, .12, .31]]) zona(`atras${s}${k}`, color, (u, v) => pil(lerp(a0, a1, u), lerp(v0, v1, v), s, .019), k === 'cola' ? .6 : .97);
  const luneta = (w, t) => { const q = 1 - w * w; if (sedan) return [lerp(-1.505, -1.185, t) - .030 * q + .015, lerp(.985, riel(-1.17), t) + .034 * Math.sin(Math.PI * corta(t)) + .058 * q * t + .028 * q * (1 - t), w * lerp(.705, .562, t)]; return [lerp(-1.655, -1.435, t) - .035 * q + .02, lerp(.985, 1.365, t) + .058 * q * t, w * lerp(.705, .55, t)]; };
  // sedán: la luneta es fija y la tapa va del pie del vidrio al parachoques
  const cubierta = (w, t) => { const a = luneta(w, 0), b = atras(w, .985); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t) + (1 - w * w) * .016 * Math.sin(Math.PI * t) + .006 * Math.sin(Math.PI * t), lerp(a[2], b[2], t)]; };
  if (sedan) { pon(porton, malla((u, v) => cubierta(lerp(-.80, .80, u), lerp(.05, 1, v)), 34, 12, m.pintura)); for (const s of [-1, 1]) auto.add(malla((u, v) => cubierta(s * lerp(.805, 1, u), v), 6, 12, m.pintura), malla((u, v) => { const a = cubierta(s, v), x = lerp(vidrioAt(0), -1.597, v), y = linea(x); return [lerp(a[0], x, u), lerp(a[1], y, u) + .006 * Math.sin(Math.PI * u), lerp(a[2], s * costado(x, y), u)]; }, 6, 12, m.pintura)); auto.add(malla((u, v) => cubierta(lerp(-.80, .80, u), lerp(0, .045, v)), 34, 2, m.negro), malla((u, v) => { const w = lerp(-1, 1, u); return [lerp(-1.17, luneta(w, 0)[0] + .02, v), .955, w * .69]; }, 12, 4, m.panel)); }
  const vid = sedan ? auto : porton;
  pon(porton, malla((u, v) => atras(lerp(-bo(v), bo(v), u), lerp(.603, .985, v)), 34, 12, m.pintura)); pon(vid, malla((u, v) => luneta(lerp(-.86, .86, u), lerp(.05, .84, v)), 24, 10, m.vidrio), malla((u, v) => luneta(lerp(-1, 1, u), lerp(.84, 1, v)), 24, 3, m.pintura), malla((u, v) => luneta(lerp(-1, 1, u) * (sedan ? .90 : 1), lerp(-.01, .06, v)), 24, 2, m.negro));
  for (const s of [-1, 1]) sedan ? pon(vid, malla((u, v) => luneta(s * lerp(.86, .90, u), lerp(0, .84, v)), 2, 10, m.negro), malla((u, v) => luneta(s * lerp(.90, 1, u), lerp(0, .84, v)), 4, 10, m.pintura)) : pon(vid, malla((u, v) => luneta(s * lerp(.86, 1, u), v * .845), 4, 10, m.negro));
  for (const s of [-1, 1]) auto.add(malla((u, t) => { const a = lateral(vidrioAt(t), t), b = luneta(s, t); return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(s * a[2], b[2], u)]; }, 4, 12, m.pintura)); // cierra la esquina junto a la luneta
  if (rostro) plumaT = suyo.cola({ m, dib, malla, lerp, curva, sedan, atras, costado, lateral, vidrioAt, luneta, auto, porton, pon, zona, insignia, chapa, bo });
  else if (sedan) { const letra = malla((u, v) => { const z = lerp(.27, .51, u), q = atras(z / costado(-1.60, .92), lerp(.900, .945, v), .009); return [q[0], q[1], z]; }, 16, 4, m.nombre), barra = malla((u, v) => atras(lerp(-.47, .47, u), lerp(.815, .845, v), .006 + .012 * Math.sin(Math.PI * v)), 30, 6, m.cromo), tercera = new T.Mesh(new T.RoundedBoxGeometry(.04, .024, .24, 2, .006), m.rojo); tercera.position.set(-1.43, .985, 0); auto.add(tercera); letra.renderOrder = 3; pon(porton, insignia(atras(0, .912, .010), -1, 1.15), letra, barra); } // tercera luz de freno detrás del vidrio y moldura cromada sobre la patente
  else { const f = new T.Mesh(new T.RoundedBoxGeometry(.02, .016, .26, 2, .006), m.rojo); f.position.set(-1.552, 1.405, 0); const e = new T.Group(), hoja = new T.Mesh(new T.BoxGeometry(.012, .34, .016), m.negro), eje = new T.Mesh(new T.CylinderGeometry(.018, .018, .03, 14), m.negro); hoja.position.y = .18; hoja.position.x = -.004; hoja.rotation.z = 0; eje.rotation.z = Math.PI / 2; e.add(hoja, eje); e.position.set(-1.722, 1.0, .02); e.rotation.z = -.46; plumaT = e; const h = insignia(atras(0, .80, .010), -1, 1.35); h.rotation.z -= .2; const letra = (z0, z1, mat) => malla((u, v) => { const z = lerp(z0, z1, u), q = atras(z / costado(-1.60, .85), lerp(.80, .845, v), .004); return [q[0], q[1], z]; }, 6, 2, mat), encima = o => { o.renderOrder = 3; return o; };
    if (cil4 === 4 && !propioAuto) pon(porton, encima(letra(.40, .475, m.cilindrada))); pon(porton, encima(letra(-.50, -.26, m.nombre)));
    const aleron = malla((u, v) => { const w = lerp(-.985, .985, u), a = luneta(w, 1), c = luneta(w, .85), k = .085 * (1 - .35 * w ** 6), p = [a[0], a[1] + .006, a[2]], q = [a[0] - k, a[1] - .006, a[2] * .985], r = [c[0], c[1], c[2]]; return v < .5 ? p.map((n, i) => lerp(n, q[i], v * 2)) : v < .6 ? [q[0], lerp(q[1], q[1] - .022, (v - .5) * 10), q[2]] : [q[0], q[1] - .022, q[2]].map((n, i) => lerp(n, r[i], (v - .6) / .4)); }, 26, 10, m.pintura), tapa = s => { const w = 1.0 * s, a = luneta(w, 1), c = luneta(w, .80), k = .085 * .65, z = a[2] + .006 * s, P = [[a[0] + .012, a[1] + .008], [a[0] - k, a[1] - .004], [a[0] - k, a[1] - .030], [c[0] - .012, c[1]], [c[0] + .012, c[1]]]; return malla((u, v) => { const i = u * 4, n = Math.min(3, i | 0), t = i - n, x = lerp(P[n][0], P[n + 1][0], t), y = lerp(P[n][1], P[n + 1][1], t); return [lerp(x, a[0] - .02, v), lerp(y, a[1] - .03, v), z]; }, 4, 1, m.pintura); }; pon(porton, f, e, h, aleron, tapa(-1), tapa(1)); }

  // líneas térmicas de la luneta y la tercera luz: se encienden con su circuito
  { const f = (u, v) => { const p = luneta(lerp(-.83, .83, u), lerp(.13, .80, v)); return [p[0] - .004, p[1] + .003, p[2]]; }, map = D.hilos(), h = malla(f, 24, 10, new T.MeshBasicMaterial({ map, color: '#a5694a', transparent: true, depthWrite: false, opacity: .6, side: T.DoubleSide })), luz = malla(f, 24, 10, new T.MeshBasicMaterial({ map, color: '#ff7a24', transparent: true, depthWrite: false, side: T.DoubleSide }));
    h.renderOrder = 11; luz.renderOrder = 12; luz.visible = false; luz.userData.op = 1; zonas.luneta = luz; pon(vid, h, luz);
    const c = sedan ? [-1.452, .987, .23] : suyo?.tercera ? suyo.tercera : [-1.564, 1.405, .25]; zona('tercera', '#ff4a38', (u, v) => [c[0], c[1] + (v - .5) * .024, (u - .5) * c[2]], 1); auto.remove(zonas.tercera); pon(vid, zonas.tercera); }

  for (const [r0, o, mat] of [[.078, .002, m.negro], [.0735, .004, m.pintura]]) auto.add(malla((u, v) => { const a = u * Math.PI * 2, x = -1.25 + Math.cos(a) * r0 * v, y = .80 + Math.sin(a) * r0 * v; return [x, y, -(costado(x, y) + o)]; }, 36, 3, mat)); // tapa de la bencina
  { const a = new T.Mesh(new T.CylinderGeometry(.002, .004, .20, 8), m.negro); suyo?.antena ? a.position.set(...suyo.antena) : a.position.set(sedan ? -1.09 : -1.33, sedan ? 1.55 : 1.52, 0); a.rotation.z = .95; auto.add(a); }

  // ruedas
  for (const x of [EJE, -EJE]) for (const s of [-1, 1]) {
    const r = new T.Group(); r.position.set(x, .285, s * .715); const gira = (pf, mat, n = 48) => malla((u, v) => { const a = u * Math.PI * 2, k = v * (pf.length - 1), q = Math.min(pf.length - 2, k | 0), R = lerp(pf[q][0], pf[q + 1][0], k - q), z = lerp(pf[q][1], pf[q + 1][1], k - q); return [Math.cos(a) * R, Math.sin(a) * R, s * z]; }, n, pf.length - 1, mat); // cuerpo de revolución: [radio, hacia afuera]
    const goma = gira([[.188, -.075], [.222, -.088], [.262, -.084], [.281, -.066], [.285, -.03], [.285, .03], [.281, .066], [.262, .084], [.226, .087], [.206, .080], [.190, .070]], m.goma), aro = gira([[.186, .020], [.184, .062], [.192, .078], [.201, .078], [.199, .066]], m.llanta), pozo = gira([[.186, .055], [.182, .010], [.05, .004], [.0, .004]], m.dentro);
    const disco = gira([[.0, .022], [.118, .022], [.122, .016], [.122, .006]], m.hierro), cubo = gira([[.052, .050], [.046, .064], [.030, .068], [.0, .069]], m.llanta, 30), tapa = gira([[.024, .0705], [.0, .072]], m.negro, 24); r.add(goma, aro, pozo, disco, cubo, tapa);
    const rayo = (a, w0, w1, giro, mat, sale = 0) => malla((u, v) => { const R = lerp(.036, .188, v), w = lerp(w0, w1, v) * (u - .5), t = a + giro * v * v, k = Math.abs(u - .5) * 2, z = .066 + .006 * Math.sin(Math.PI * v) - .016 * k ** 4 + sale; return [Math.cos(t) * R - Math.sin(t) * w, Math.sin(t) * R + Math.cos(t) * w, s * z]; }, 6, 8, mat);
    if (nuevo) for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; r.add(rayo(a, .026, .078, .10, m.tapa), rayo(a + .02, .013, .046, .10, m.llanta, .0035)); } // 2018: ocho rayos de dos tonos
    else for (let i = 0; i < 8; i++) r.add(rayo(i / 8 * Math.PI * 2, .026, .042, 0, m.llanta)); // 2013: ocho rayos rectos
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + .39, p = new T.Mesh(new T.CylinderGeometry(.0065, .0065, .012, 6), m.hierro); p.rotation.x = Math.PI / 2; p.position.set(Math.cos(a) * .038, Math.sin(a) * .038, s * .066); r.add(p); } auto.add(r);
  }
  // ---- lo que hay dentro ----
  const pieza = (g, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new T.Mesh(g, mat); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); auto.add(o); return o; };
  const caja = (a, b, c, mat, x, y, z, r = .015, ...rot) => pieza(new T.RoundedBoxGeometry(a, b, c, 3, r), mat, x, y, z, ...rot), cil = (r, h, mat, x, y, z, ...rot) => pieza(new T.CylinderGeometry(r, r, h, 24), mat, x, y, z, ...rot), H = Math.PI / 2;
  pieza(new T.BoxGeometry(2.4, .03, 1.34), m.dentro, -.3, .235, 0); pieza(new T.BoxGeometry(.03, .60, 1.40), m.dentro, .95, .60, 0); // piso y panel cortafuego
  auto.add(malla((u, v) => { const p = parab(u, 0); return [lerp(.955, p[0], v), lerp(.90, p[1] - .008, Math.min(1, v * 2)), p[2]]; }, 24, 6, m.pie)); // cierra entre el tablero y el parabrisas
  auto.add(malla((u, v) => { const x = lerp(.32, finTecho + .02, u), w = lerp(-.96, .96, v), q = 1 - w * w; return [x, riel(x) - .022 + .06 * q ** .8, w * anchoTecho(x)]; }, 20, 14, m.forro)); // cielo
  caja(.60, .02, 1.08, m.panel, -1.38, .385, 0, .008); // piso del maletero
  for (const x of [1.6515, 1.7085]) auto.add(malla((u, v) => [x, lerp(.385, .715, v), lerp(-.29, .29, u)], 1, 1, m.aletas)); caja(.012, .335, .37, m.plastico, 1.646, .55, -.08, .005); for (const s of [-1, 1]) caja(.055, .37, .035, m.plastico, 1.68, .55, s * .322, .01);
  for (const s of [-1, 1]) { caja(.09, .15, .30, m.plastico, 1.685, .70, s * .545, .03); for (const z of [.46, .60]) cil(.042, .03, m.goma, 1.632, .70, s * z, 0, 0, H); } // espalda de los focos
  auto.add(malla((u, v) => [lerp(1.452, 1.408, v), .8935, lerp(.33, .10, u)], 1, 1, m.rotulo));
  caja(.06, .10, 1.30, m.hierro, 1.72, .42, 0); caja(.05, .36, .62, m.hierro, 1.68, .55, 0, .01); const vent = pieza(new T.TorusGeometry(.15, .012, 8, 30), m.plastico, 1.635, .55, -.08, 0, H); for (let i = 0; i < 6; i++) { const a = new T.Mesh(new T.BoxGeometry(.13, .045, .012), m.plastico); const w = i * Math.PI / 3; a.position.set(Math.cos(w) * .075, Math.sin(w) * .075, 0); a.rotation.z = w; a.rotation.x = .4; vent.add(a); }
  const inv = vano.admision === 'atras', X = x => inv ? 2.72 - x : x; // el motor visto al revés: admisión hacia el parabrisas y escape hacia el radiador
  // motor atravesado: bloque, culata, tapa, colectores, correa y caja
  caja(.30, .30, .46, m.metal, 1.36, .56, .12, .03); caja(.24, .13, .47, m.metal, 1.36, .765, .12, .02); caja(.21, .065, .46, m.tapa, 1.35, .86, .12, .025); caja(.34, .10, .40, m.hierro, 1.36, .37, .12, .03); caja(.28, .30, .06, m.tapa, 1.36, .62, .37, .02);
  const zc = i => cil4 === 3 ? .24 - i * .115 : .275 - i * .1; for (let i = 0; i < cil4; i++) { pieza(new T.TorusGeometry(.075, .021, 10, 18, Math.PI * 1.1), m.plastico, X(1.50), .74, zc(i), 0, 0, inv ? .6 - Math.PI * .1 : -.6); cil(.017, .06, m.plastico, 1.35, .905, zc(i)); } for (let i = 0; i < cil4 - 1; i++) for (const d of [.35, .65]) caja(.13, .007, .010, m.tapa, 1.318, .894, lerp(zc(i), zc(i + 1), d), .003); // nervios de la tapa
  caja(.09, .09, .42, m.plastico, X(1.55), .72, .12, .035); cil(.036, .07, m.metal, X(1.575), .73, inv ? .36 : -.12, H);
  cil(.062, .04, m.hierro, 1.38, .42, .41, H); cil(.05, .035, m.hierro, X(1.50), .56, .41, H); cil(.052, .035, m.hierro, 1.54, .37, .41, H); cil(.075, .15, m.metal, inv ? 1.20 : 1.51, inv ? .52 : .56, .30, H); cil(.06, .17, m.metal, 1.54, .37, .30, H); // alternador y compresor
  caja(.30, .30, .26, m.metal, 1.32, .50, -.22, .07); cil(.045, .19, m.hierro, inv ? 1.23 : 1.52, .47, .02, H); cil(.03, .03, m.negro, inv ? 1.44 : 1.42, inv ? .87 : .90, inv ? .33 : .06); // caja, partida y tapa de aceite
  for (let i = 0; i < cil4; i++) cil(.02, .13, m.cobre, X(1.22), .66, zc(i), 0, 0, inv ? -.7 : .7); cil(.055, inv ? .17 : .22, m.cobre, inv ? 1.55 : 1.16, .50, .10, 0, 0, inv ? 0 : .15);
  { const e = new T.CatmullRomCurve3([...(inv ? [V3(1.55, .42, .10), V3(1.49, .19, .09), V3(1.30, .175, .08)] : [V3(1.15, .40, .10)]), V3(1.0, .20, .06), V3(.72, .165, .05), V3(.4, .185, .04), V3(-.8, .20, .06), V3(-1.2, .30, .2), V3(-1.5, .285, .38), V3(-1.70, .262, .42)]); auto.add(new T.Mesh(new T.TubeGeometry(e, 60, .022, 10), m.hierro)); cil(.055, .28, m.cobre, .72, .165, .05, 0, 0, H); cil(.09, .42, m.hierro, -1.5, .30, .36, H); }
  const [bx, bz] = vano.bateria || [0, 0], [cx, cz] = vano.caja || [0, 0], [ex, ey, ez] = vano.ecu || [0, 0, 0], [fx, fy, fz] = vano.filtro || [0, 0, 0];
  caja(.19, .19, .25, m.bateria, 1.40 + bx, .70, -.36 + bz, .012); caja(.192, .035, .252, m.tapa, 1.40 + bx, .785, -.36 + bz, .01); for (const z of [-.44, -.28]) { cil(.010, .034, m.metal, 1.335 + bx, .817, z + bz); caja(.030, .014, .026, z < -.4 ? m.rojo : m.negro, 1.335 + bx, .818, z + bz, .004); caja(.034, .008, .012, m.metal, 1.313 + bx, .818, z + bz, .003); } auto.add(malla((u, v) => [lerp(1.488, 1.366, v) + bx, .8035, lerp(-.262, -.458, u) + bz], 1, 1, m.placa)); for (const z of [-.24, -.48]) cil(.004, .20, m.metal, 1.40 + bx, .70, z + bz);
  caja(.25, .12, .17, m.plastico, 1.46 + cx, .72, -.56 + cz, .02); caja(.262, .012, .182, m.negro, 1.46 + cx, .776, -.56 + cz, .005); auto.add(malla((u, v) => [lerp(1.578, 1.342, v) + cx, .7835, lerp(-.478, -.642, u) + cz], 1, 1, m.casillasM)); caja(.055, .15, .22, m.metal, 1.20 + ex, .77 + ey, -.38 + ez, .01); // caja de fusibles y computador
  caja(.24, .16, .24, m.plastico, 1.20 + fx, .80 + fy, -.08 + fz, .03); cil(.12, .05, m.dentro, 1.04, .80, -.30, 0, 0, H); cil(.045, .08, m.blanco, 1.09, .90, -.30); caja(.12, .12, .10, m.metal, 1.12, .70, .42, .012); cil(.045, .08, m.metal, 1.12, .70, .50, H); if (vano.deposito) { const [x, y, z] = vano.deposito, [a, b, c] = vano.direccion; caja(.13, .13, .22, m.agua, x, y, z, .025); cil(.034, .024, m.negro, x, y + .075, z - .05); cil(.045, .08, m.negro, a, b, c); cil(.038, .02, m.tapa, a, b + .05, c); } if (!vano.filtro) { caja(.10, .12, .16, m.agua, 1.565, .735, -.345, .025); cil(.027, .022, m.negro, 1.565, .803, -.375); } // filtro, servofreno, ABS y depósito de refrigerante, delante de la batería
  for (const s of [-1, 1]) { cil(.07, .10, m.hierro, 1.20 + (vano.torre || 0), .84, s * (vano.torre ? .60 : .58)); caja(.20, .24, .14, m.dentro, 1.60, .36, s * .60, .04); cil(.13, .02, m.metal, EJE, .29, s * .64, H); cil(.13, .02, m.metal, -EJE, .29, s * .64, H); }
  // mangueras, ductos, arnés grueso, correa y tapas del vano motor
  const tubo = (r, mat, ...ps) => { const o = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(ps.map(p => V3(...p))), ps.length * 10, r, 10), mat); auto.add(o); return o; };
  tubo(.019, m.goma, [1.67, .70, .24], [1.62, .76, .30], [1.52, .78, .37], [1.40, .77, .38]); tubo(.019, m.goma, [1.67, .42, -.20], [1.60, .40, -.16], [1.50, .44, -.06], [1.42, .48, .0]); tubo(.012, m.goma, [1.22, .78, .34], [1.12, .80, .30], [.97, .78, .24]); tubo(.012, m.goma, [1.22, .75, .30], [1.12, .75, .25], [.97, .72, .20]);
  if (inv) { tubo(.034, m.plastico, [1.38, .85, .50], [1.30, .885, .46], [1.20, .86, .42], [1.145, .74, .40]); tubo(.030, m.plastico, [1.55, .79, .52], [1.62, .80, .46], [1.66, .79, .36]); } else if (vano.filtro) { tubo(.034, m.plastico, [1.47, .83, -.27], [1.53, .86, -.21], [1.585, .82, -.16], [1.59, .75, -.13]); tubo(.030, m.plastico, [1.56, .80, -.36], [1.62, .80, -.30], [1.66, .79, -.20]); } else { tubo(.034, m.plastico, [1.27, .84, -.03], [1.40, .885, -.06], [1.54, .83, -.10], [1.60, .75, -.12]); tubo(.034, m.plastico, [1.20, .84, -.14], [1.34, .85, -.168], [1.52, .83, -.185], [1.66, .79, -.20]); } caja(.055, .045, .13, m.plastico, 1.668, .787, -.20, .015); tubo(.007, m.metal, [1.06, .82, -.30], [1.08, .84, -.05], [1.10, .80, .25], [1.12, .77, .42]); tubo(.011, m.goma, [1.58, .75, -.12], [1.48, .90, -.10], [1.36, .91, .02], [1.35, .91, .10]);
  tubo(.012, m.goma, [1.60, .70, -.655], [1.46, .74, -.665], [1.31, .77, -.63], [1.12, .83, -.49], [1.06, .85, -.20], [1.06, .86, .15], [1.10, .83, .50], [1.40, .80, .56], [1.60, .73, .52]); tubo(.010, m.goma, [1.20, .85, -.34], [1.26, .88, -.22], [1.28, .885, -.06], [1.27, .885, .30]); tubo(.008, m.goma, [1.335 + bx, .83, -.44 + bz], [1.32 + bx, .835, -.49 + bz], [1.325 + cx, .77, -.56 + cz]);
  { const c = new T.CatmullRomCurve3([V3(1.38, .355, .415), V3(1.32, .42, .415), V3(1.37, .60, .415), V3(1.49, .615, .415), V3(1.55, .56, .415), V3(1.595, .37, .415), V3(1.54, .315, .415)], true); auto.add(new T.Mesh(new T.TubeGeometry(c, 70, .007, 6, true), m.goma)); }
  cil(.026, .022, m.negro, 1.67, .745, -.02); cil(.030, .022, m.azul, 1.58, .755, .56); cil(.020, .018, m.ambar, 1.09, .948, -.30); { const o = pieza(new T.TorusGeometry(.012, .004, 8, 18), m.ambar, 1.475, .90, .30, 0, H); auto.add(o); } cil(.003, .20, m.metal, 1.475, .80, .30);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const a = i * 2.1; cil(.008, .012, m.cromo, 1.20 + (vano.torre || 0) + Math.cos(a) * .045, .897, s * (vano.torre ? .60 : .58) + Math.sin(a) * .045); }
  // tablero, volante, consola y asientos
  let cara;
  if (rostro) suyo.cabina({ pon, puerta, costado, m, dib, luzde, malla, lerp, auto, pieza, caja, cil, insignia, nuevoMat: M }); else { // tablero, consola y volante del molde
  auto.add(malla((u, v) => { const z = lerp(-.70, .70, u), a = lerp(-.35, Math.PI * .92, v), cl = .045 * Math.exp(-(((z + .38) / .17) ** 2)); return [.80 - Math.cos(a - .5) * .19 + .02, .77 + Math.sin(a) * (.15 + cl), z]; }, 40, 16, m.tablero2));
  for (const s of [-1, 1]) auto.add(malla((u, v) => { const a = lerp(-.35, Math.PI * .92, v); return [lerp(.86, .80 - Math.cos(a - .5) * .19 + .02, u), lerp(.74, .77 + Math.sin(a) * .15, u), s * .70]; }, 3, 16, m.tablero)); // costados del tablero
  cara = (mat, x, y, z, w, h, g) => auto.add(malla((u, v) => [x - Math.cos(g) * .0112 - Math.sin(g) * (v - .5) * h, y - Math.sin(g) * .0112 + Math.cos(g) * (v - .5) * h, z + (u - .5) * w], 1, 1, mat)); // cara dibujada, mirando al conductor
  caja(.05, .125, .33, m.frontal, .640, .905, -.38, .01, 0, 0, .12); cara(m.cuadro, .6235, .9035, -.38, .315, .115, .12); { const vis = (w, v, o = 0) => [lerp(.585 + .022 * w ** 4, .70, v), .994 + o - .115 * Math.abs(w) ** 14 + .004 * v, -.38 + w * .184]; auto.add(malla((u, v) => vis(Math.sin(lerp(-1, 1, u) * Math.PI / 2), v), 60, 6, m.panel), malla((u, v) => vis(Math.sin(lerp(-1, 1, u) * Math.PI / 2), 0, -.010 * v), 60, 1, m.panel)); } caja(.02, .13, .25, m.frontal, .625, .845, 0, .01, 0, 0, .15); cara(m.radio, .625, .845, 0, .242, .124, .15); caja(.02, .096, .25, m.frontal, .620, .69, 0, .01); cara(m.clima, .620, .69, 0, .242, .090, 0); caja(.27, .32, .22, m.tablero, .765, .55, 0, .03); caja(.95, .16, .17, m.panel, .10, .32, 0, .03); caja(.42, .17, .19, m.panel, .62, .315, 0, .03); caja(.02, .15, .34, m.frontal, .625, .70, .42, .01); // cuadro, radio, clima, consola y guantera
  const vol = pieza(new T.TorusGeometry(.175, .015, 12, 40), m.negro, .42, .86, -.38, 0, H, 0); vol.rotation.set(0, H, 0); vol.rotateX(-.42); { // volante de tres brazos; el conductor lo mira desde -z
    const cojin = malla((u, v) => { const a = u * Math.PI * 2, c = Math.cos(a), n = Math.sin(a), y = Math.sign(n) * Math.abs(n) ** .75 * (n > 0 ? .058 : .088), x = Math.sign(c) * Math.abs(c) ** .7 * lerp(.052, .088, corta((y + .088) / .13)); return [x * v, y * v, -.012 - .026 * (1 - v ** 4)]; }, 40, 10, m.panel), h = insignia([0, .008, -.041], 1, .62), t = malla((u, v) => [(.5 - u) * .042, -.034 + (v - .5) * .016, -.0392], 1, 1, m.airbag); h.rotation.set(0, H, 0); vol.add(cojin, h, t);
    const brazo = (w, h2, x, y, r) => { const b = new T.Mesh(new T.RoundedBoxGeometry(w, h2, .018, 3, .008), m.tapa); b.position.set(x, y, .002); b.rotation.z = r; vol.add(b); }; brazo(.12, .048, -.115, .004, -.10); brazo(.12, .048, .115, .004, .10); for (const s of [-1, 1]) brazo(.034, .11, s * .038, -.115, s * .22); }
  }
  cil(.026, .36, m.panel, .592, .777, -.38, 0, 0, H - .42); caja(.17, .085, .10, m.panel, .535, .803, -.38, .03, 0, 0, -.42); for (const s of [-1, 1]) cil(.009, .16, m.negro, .50, .84, -.38 + s * .10, H, 0, s * .12); if (!rostro) { cil(.012, .13, m.negro, .44, .50, 0, 0, 0, .15); pieza(new T.SphereGeometry(.026, 16, 12), m.negro, .43, .575, 0); caja(.20, .028, .035, m.negro, .06, .44, .0, .012, 0, 0, -.18); }
  const [qx, qy] = rostro ? [.055, .050] : [0, 0]; caja(.13, .19, .23, m.plastico, .74 + qx, .61 + qy, -.60, .012); auto.add(malla((u, v) => [.6735 + qx, lerp(.522, .698, v) + qy, lerp(-.708, -.492, u)], 1, 1, m.casillasP)); for (const [z, y] of [[-.50, .40], [-.38, .40], [-.26, .37]]) { caja(.012, .07, .055, m.metal, .80, y, z, .005, 0, 0, -.3); tubo(.007, m.metal, [.808, y + .01, z], [.845, y + .10, z], [.875, y + .20, z], [.90, y + .32, z]); } // caja del panel y pedales
  for (const s of [-1, 1]) { caja(.48, .13, .46, m.tela, .02, .46, s * .36, .05); caja(.14, .56, .44, m.tela, -.28, .76, s * .36, .055, 0, 0, .22); caja(.09, .15, .25, m.tela, -.37, 1.12, s * .36, .035, 0, 0, .22); caja(.05, .16, .10, m.negro, .0, .43, s * .12, .01);
    // centro de tela clara, costados que abrazan y apoyacabezas con sus varillas, como en las fotos del auto chileno
    caja(.38, .02, .25, m.tela2, .03, .519, s * .36, .009); caja(.02, .40, .25, m.tela2, -.216, .766, s * .36, .009, 0, 0, .22); for (const t of [-1, 1]) { caja(.44, .05, .085, m.tela, .02, .527, s * .36 + t * .175, .024); caja(.06, .46, .085, m.tela, -.212, .755, s * .36 + t * .175, .028, 0, 0, .22); cil(.005, .10, m.metal, -.352, 1.04, s * .36 + t * .06, 0, 0, .22); }
    caja(.02, .36, .36, m.tela2, -1.024, .80, s * .32, .009, 0, 0, .25); caja(.34, .02, .36, m.tela2, -.78, .534, s * .32, .009); caja(.08, .12, .24, m.tela, -1.163, 1.085, s * .33, .035, 0, 0, .25);
    auto.add(malla((u, v) => { const x = lerp(-.305, -.258, u), y = lerp(.36, 1.30, v); return [x, y, s * (costado(x, y) - .075)]; }, 1, 14, m.negro)); }
  caja(.46, .14, 1.18, m.tela, -.80, .47, 0, .05); caja(.13, .52, 1.18, m.tela, -1.08, .78, 0, .05, 0, 0, .25); caja(.50, .16, .86, m.dentro, -.80, .31, 0, .05); cil(.07, .02, m.tapa, -.72, .395, .05); caja(.05, .05, .20, m.negro, .31, 1.34, 0, .02); // banqueta, estanque y espejo
  // relojes del cuadro, salidas de aire, perillas, guantera y mandos de la puerta
  if (!rostro) for (const [z, y] of [[-.63, .86], [.63, .86]]) { const o = pieza(new T.TorusGeometry(.042, .008, 10, 28), m.frontal, .635, y, z, 0, H); cil(.041, .012, m.dentro, .640, y, z, 0, 0, H); for (let i = -2; i < 3; i++) caja(.006, .005, 2 * Math.sqrt(.037 ** 2 - (i * .014) ** 2), m.rejilla, .632, y + i * .014, z, .002); o.renderOrder = 0; }
  if (!rostro) {
  for (const z of [-.178, .178]) { cil(.047, .016, m.tapa, .628, .862, z, 0, 0, H); pieza(new T.TorusGeometry(.047, .0035, 8, 36), m.cromo, .618, .862, z, 0, H); for (let i = -2; i < 3; i++) caja(.006, .005, 2 * Math.sqrt(.042 ** 2 - (i * .016) ** 2), m.rejilla, .617, .862 + i * .016, z, .002); } caja(.02, .036, .25, m.frontal, .618, .758, 0, .006); cara(m.franja, .618, .758, 0, .24, .030, 0);
  for (const z of [-.075, 0, .075]) { const o = cil(.021, .022, m.tapa, .603, .69, z, 0, 0, H); const a = pieza(new T.TorusGeometry(.022, .002, 6, 24), m.luzdial, .598, .69, z, 0, H); a.scale.setScalar(1.05); o.renderOrder = 0; } }
  cil(.016, .03, m.cromo, .555, .775, -.315, 0, 0, H + .3); caja(.03, .022, .012, m.negro, .53, .775, -.315, .004); // chapa de contacto y llave
  if (!rostro) caja(.006, .014, .09, m.cromo, .612, .745, .42, .004); for (const s of [-1, 1]) { const b = [caja(.34, .045, .06, m.tapa, .28, .70, s * .705, .015), caja(.10, .02, .03, m.cromo, .44, .80, s * .715, .008), caja(.15, .012, .04, m.frontal, .36, .728, s * .70, .004)]; for (const o of b) { auto.remove(o); pon(s < 0 ? puerta : puertaD, o); } }
  // sombra en el suelo
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x2 = cv.getContext('2d'), gr = x2.createRadialGradient(128, 128, 30, 128, 128, 128); gr.addColorStop(0, 'rgba(0,0,0,.75)'); gr.addColorStop(.6, 'rgba(0,0,0,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x2.fillStyle = gr; x2.fillRect(0, 0, 256, 256);
  const so = new T.Mesh(new T.CircleGeometry(1, 48), new T.MeshBasicMaterial({ map: new T.CanvasTexture(cv), transparent: true, depthWrite: false })); so.rotation.x = -H; so.scale.set(2.5, 1.5, 1); so.position.y = .004; auto.add(so);
  // Se estira a las medidas del auto. Lo dibujado en su lugar (en el origen) se deforma punto por punto; las piezas sueltas solo se corren.
  const lleva = (o, g) => { const w = [o.position.x + g[0], o.position.y + g[1], o.position.z + g[2]], n = W(g);
    if (w.every(v => Math.abs(v) < 1e-6) && o.geometry) { const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i++) a.setXYZ(i, ...W([a.getX(i), a.getY(i), a.getZ(i)])); a.needsUpdate = true; o.geometry.computeVertexNormals(); o.position.set(-n[0], -n[1], -n[2]); } else { const q = W(w); o.position.set(q[0] - n[0], q[1] - n[1], q[2] - n[2]); } };
  if (W) { for (const g of grupos) { const p = g.position.toArray(); for (const o of g.children) lleva(o, p); g.position.set(...W(p)); } for (const o of auto.children) if (!grupos.includes(o)) lleva(o, [0, 0, 0]); }
  funde([auto, ...grupos].flatMap(g => g.children).filter(o => o.userData.lado && o.material === m.pintura));
  return { auto, m, capo, puerta, puertaD, puertaTI, puertaTD, porton, plumas, plumaT, vent, zonas };
}

// camino de un cable por el arnés, de un sitio a otro
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
function camino(a, b, { NUDOS, TRAMOS }) {
  if (dist(a, b) < .17) return [a, [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + .022, (a[2] + b[2]) / 2], b];
  const n = Object.keys(NUDOS), D = { }, de = {}, listo = new Set(); for (const k of n) { const d = dist(a, NUDOS[k]); D[k] = d * d * 3 + d; } // entra por el nudo cercano
  for (;;) { const k = n.filter(x => !listo.has(x)).sort((x, y) => D[x] - D[y])[0]; if (!k) break; listo.add(k); for (const [p, q] of TRAMOS) { const o = p === k ? q : q === k ? p : null; if (o && D[k] + dist(NUDOS[k], NUDOS[o]) < D[o]) { D[o] = D[k] + dist(NUDOS[k], NUDOS[o]); de[o] = k; } } }
  let f = n.map(k => { const d = dist(b, NUDOS[k]); return [k, D[k] + d * d * 3 + d]; }).sort((x, y) => x[1] - y[1])[0][0]; const r = []; while (f) { r.unshift(NUDOS[f]); f = de[f]; }
  const l = [a, ...r, b], out = [a]; for (let i = 1; i < l.length; i++) { const p = l[i - 1], q = l[i], n = i > 1 && i < l.length - 1 ? Math.floor(dist(p, q) / .20) : 0; for (let j = 1; j <= n; j++) out.push(p.map((v, k) => lerp(v, q[k], j / (n + 1)))); out.push(q); }
  return out; // con puntos cada 20 cm en el arnés: todos los cables de un tramo van por el mismo lugar
}

export function crearAuto3d(cont, op = {}) {
  const { MIRA } = op.modelo, igual = Object.entries(BASE).every(([k, v]) => op.modelo.medidas[k] === v);
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, R = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, innerWidth < 800 ? 1.6 : 1.8)); R.outputColorSpace = T.SRGBColorSpace; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; cont.append(R.domElement);
  R.domElement.setAttribute('aria-hidden', 'true');
  const S = new T.Scene(); S.background = new T.Color('#1b1c1e'); const pm = new T.PMREMGenerator(R); S.environment = pm.fromScene(new T.RoomEnvironment(), .04).texture; S.environmentIntensity = .75; pm.dispose();
  const luz = new T.DirectionalLight('#ffffff', 1.6); luz.position.set(2.5, 5, -3); S.add(luz, new T.HemisphereLight('#ffffff', '#3a3a38', .7));
  const suelo = new T.Mesh(new T.CircleGeometry(6, 64), new T.MeshStandardMaterial({ color: '#2a2b2d', roughness: .95 })); suelo.rotation.x = -Math.PI / 2; S.add(suelo);
  const A = armarAuto(igual ? null : op.modelo.W, op.cilindros, op.nuevo, op.modelo.cuerpo === 'sedan', op.modelo); S.add(A.auto); if (op.pintura) A.m.pintura.color.set(op.pintura); const cam = new T.PerspectiveCamera(42, 1, .02, 40), ctl = new T.OrbitControls(cam, R.domElement); ctl.enableDamping = true; ctl.dampingFactor = .09; ctl.minDistance = .22; ctl.maxDistance = 6.5; ctl.maxPolarAngle = Math.PI * .97; ctl.enablePan = false;
  const lampara = new T.DirectionalLight('#ffffff', 1.3); lampara.position.set(0, .3, 0); lampara.target.position.set(0, 0, -1); cam.add(lampara, lampara.target); S.add(cam); // luz que acompaña a la cámara, para el tablero y el vano motor
  const capaP = new T.Group(), capaC = new T.Group(); S.add(capaP, capaC);
  const aro = new T.Group(), roj = new T.Color('#ff2a2a'), ama = new T.Color('#f5dc00'), matA = new T.MeshBasicMaterial({ color: ama, transparent: true, depthTest: false }); // aro que marca la pieza, siempre a la vista
  { const a = new T.Mesh(new T.TorusGeometry(.05, .0021, 8, 64), matA), b = new T.Mesh(new T.TorusGeometry(.05, .0011, 8, 64), matA); aro.add(a, b); aro.userData.b = b; aro.renderOrder = 30; a.renderOrder = b.renderOrder = 30; aro.visible = false; S.add(aro); }

  // ---- vistas y apertura ----
  const PUERTAS = { puerta: -1, puertaD: 1, puertaTI: -1, puertaTD: 1 }, ABREN = ['capo', ...Object.keys(PUERTAS), 'porton'], cero = () => Object.fromEntries([...ABREN, 'tab'].map(k => [k, 0])), abre = cero(), meta = { ...cero(), ver: 1 }; let ver = 1, // tab: el tablero se vuelve transparente cuando la pieza va detrás
    reposo = 0;
  const pinta = () => { A.capo.rotation.z = abre.capo * 1.22; for (const k in PUERTAS) A[k].rotation.y = PUERTAS[k] * abre[k] * 1.12; A.porton.rotation.z = -abre.porton * 1.25; const o = ver; capaP.visible = capaC.visible = o < .9 || ABREN.some(k => abre[k] > .05);
    A.m.pintura.opacity = o; A.m.pintura.depthWrite = o > .6; for (const k of ['negro', 'aislante', 'cromo', 'ambar', 'dentro', 'panel', 'rejilla', 'forro', 'foco', 'piloto', 'panal', 'patente', 'nombre', 'cilindrada', 'diurna', 'optica', 'focoSail', 'pilotoSail', 'focoAccent', 'pilotoAccent', 'rejaA', 'rejaB', 'rejaC']) { if (!A.m[k]) continue; A.m[k].opacity = lerp(.25, 1, corta((o - .1) / .9)); A.m[k].depthWrite = o > .6; } A.m.pie.opacity = lerp(.25, 1, corta((o - .1) / .9)) * lerp(1, .35, abre.capo); A.m.pie.depthWrite = A.m.pie.opacity > .6; /* con el capó abierto deja ver el motor del limpiaparabrisas */ A.m.faro.opacity = lerp(.06, .16, o); for (const k of ['tablero', 'tablero2', 'clima', 'frontal', 'cuadro', 'radio', 'franja', 'consola']) { if (!A.m[k]) continue; A.m[k].opacity = Math.min(lerp(.25, 1, corta((o - .1) / .9)), lerp(1, .42, abre.tab)); A.m[k].depthWrite = A.m[k].opacity > .6; } A.m.rojo.opacity = lerp(.25, .92, o); A.m.vidrio.opacity = lerp(.08, .42, o); };

  let piezas = new Map(), cables = [], activa = null, mala = false, viaje = null, vivo = true, sucio = 30, marca = null;
  const limpia = g => { for (const o of [...g.children]) { o.traverse?.(x => { x.geometry?.dispose(); x.material?.dispose?.(); }); g.remove(o); } };

  // la ampolleta va detrás de la parte del foco que enciende
  const cualFoco = (n, z) => /diurna/i.test(n) ? 'diurna' : /viraje|emergencia/i.test(n) ? 'viraje' : /nebli/i.test(n) ? 'neblinero' : /baja/i.test(n) ? 'baja' : /alta/i.test(n) ? 'alta' : /freno/i.test(n) ? 'freno' : /retroceso/i.test(n) ? 'retroceso' : z === 'atras' ? (/farol de adentro/i.test(n) ? 'colaI' : 'cola') : 'posicion';
  const zonaDe = (n, s) => /^tercera luz/i.test(n) ? A.zonas.tercera : Math.abs(s.p[2]) > .4 && !/patente|maletero/i.test(n) ? A.zonas[`${s.zona}${Math.sign(s.p[2])}${cualFoco(n, s.zona)}`] : null;
  const focoDe = (k, s) => { const o = zonaDe(k.nombre, s), a = o?.geometry.attributes.position; return a ? [a.getX(67), a.getY(67), a.getZ(67)] : null; };

  // Las dos cajas de fusibles con cada fusible en su puesto (op.cajas). Los del circuito van en 3D sobre su puesto; el resto, dibujado.
  const CARA = { motor: { prop: .236 / .164, en: (u, v) => [lerp(1.578, 1.342, v), .7835, lerp(-.478, -.642, u)] }, panel: { prop: .176 / .216, en: (u, v) => [.6735, lerp(.522, .698, v), lerp(-.708, -.492, u)] } }, caras = {};
  function pintaCaras(ps) { if (!op.cajas) return; for (const caja of ['motor', 'panel']) { const m = A.m[caja === 'motor' ? 'casillasM' : 'casillasP'], c = D.caraCaja(op.cajas[caja], CARA[caja].prop, amp => ({ fondo: AMP[amp] || '#d32f2f', tinta: /^(20|25)$/.test(amp) ? '#161614' : '#fff' }), new Set(ps.filter(x => x.puesto?.caja === caja && !x.puesto.rele).map(x => x.puesto.num))); m.map?.dispose(); m.map = c.map; m.needsUpdate = true; caras[caja] = c; } }
  // dónde queda una pieza en su caja: { p, giro, escala }. Los relés de la cara de atrás o de debajo de la placa se reparten ahí.
  function enPuesto(z, n) {
    const P = z.puesto, cual = P?.caja || (z.sitio.cod === 'cajam' ? 'motor' : 'panel'), motor = cual === 'motor';
    if (!P || P.atras) { const c = n % 3, f = n / 3 | 0; return { p: op.modelo.W(motor ? [1.40 + f * .055, .70, -.51 - c * .05] : [.795, .66 - f * .055, -.65 + c * .055]), giro: motor ? [0, 0, 0] : 'caja', escala: [.9, .9, .9] }; }
    const C = caras[cual], [x, y, w, h] = C.rect(P), p = op.modelo.W(CARA[cual].en((x + w / 2) / C.ancho, 1 - (y + h / 2) / C.alto)), mm = .164 / C.ancho, a = w * mm, l = h * mm; // a: a lo ancho del auto; l: a lo largo
    if (P.rele) return { p, giro: [0, 0, 0], escala: [l / .042, .55, a / .042] };
    const largo = P.amp >= 40 ? .042 : .034; if (!motor) return { p, giro: 'caja', escala: [.0325 / largo, 1, .0165 / .020] };
    return l > a ? { p, giro: [0, 0, 0], escala: [l * .94 / largo, .8, a * .94 / .020] } : { p, giro: [0, Math.PI / 2, 0], escala: [a * .94 / largo, .8, l * .94 / .020] };
  }

  // hasta dónde llega una pieza desde su centro, para acercar la cámara lo justo
  const alcance = g => g.userData.radio ||= g.scale.x * Math.max(...g.children.map(o => { o.geometry?.computeBoundingSphere(); return o.position.length() + (o.geometry?.boundingSphere.radius || 0); }));
  // piezas: [{ id, k, sitio, puesto }]; hilos: [{ de, a, color, franja, i }]
  function poner(ps, hilos = []) {
    pintaCaras(ps); limpia(capaP); limpia(capaC); piezas = new Map(); cables = []; const en = new Map(), dibujadas = new Map();
    for (const { id, k, sitio, puesto } of ps) {
      const enCaja = /^caja[mp]$/.test(sitio.cod), forma = formaDe(k), lado = Math.sign(sitio.p[2]) || 1, foco = /^(ampolleta|led)$/.test(k.tipo) && focoDe(k, sitio); let p = [...sitio.p], escala = null, giro = [0, { conductor: Math.PI, acompanante: Math.PI, techo: Math.PI, atras: Math.PI, puertas: -lado * Math.PI / 2, pilares: -lado * Math.PI / 2, rueda: -lado * Math.PI / 2, abajo: Math.PI / 2 }[sitio.zona] || 0, 0];
      if (enCaja && op.cajas) { const z = !puesto || puesto.atras, n = en.get(sitio.cod) || 0; if (z) en.set(sitio.cod, n + 1); ({ p, giro, escala } = enPuesto({ sitio, puesto }, n)); }
      else if (enCaja) { const n = en.get(sitio.cod) || 0, col = n % 4, fila = n / 4 | 0; en.set(sitio.cod, n + 1); // varias en la misma caja: una al lado de la otra, puestas en la cara de los casilleros
        if (sitio.cod === 'cajam') { p = [p[0] + .088 - fila * .050, p[1], p[2] + .063 - col * .042]; giro = [0, Math.PI / 2, 0]; } else { p = [p[0] - .070, p[1] + .052 - fila * .046, p[2] - .078 + col * .050]; giro = 'caja'; } }
      else if (foco) { p = [foco[0], foco[1], foco[2]]; if (sitio.zona === 'atras') p[0] += .075; else if (sitio.zona === 'frente') p[0] -= .085; }
      else if (forma === 'palanca') giro = [0, 0, 0]; else if (sitio.cod === 'F17') giro = [0, 0, -Math.PI / 2];
      // dos funciones del mismo enchufe (baja y alta, dos contactos de un interruptor) son una sola pieza
      const clave = enCaja || k.tipo === 'bateria' ? id : `${sitio.cod}|${forma}|${p.map(v => v.toFixed(2))}`; let g = dibujadas.get(clave);
      if (!g) { const mismas = [...dibujadas.keys()].filter(x => x.startsWith(sitio.cod + '|') && !enCaja && !foco).length; if (mismas) p[1] += mismas * .045; g = pieza3d(enCaja && !/^(fusible|rele)$/.test(k.tipo) ? { ...k, tipo: 'enchufe', conector: '', nombre: '' } : k); dibujadas.set(clave, g);
        g.position.set(...p); if (giro === 'caja') g.quaternion.set(.5, -.5, .5, .5); else g.rotation.set(...giro); g.userData.ry = g.rotation.y; g.userData.id = id; if (escala) g.scale.set(...escala); else g.scale.setScalar(op.explora ? .95 : 1.1); capaP.add(g); } else p = g.position.toArray();
      piezas.set(id, { g, p, sitio, k, caja: enCaja && sitio.cod, chico: !!escala, radio: enCaja || !g.children.length ? .2 : alcance(g) }); }
    // por dónde sale el cable de cada pieza: los de una caja, por detrás; los de la batería, de su borne
    const sale = (q, h) => q.k.tipo === 'bateria' ? op.modelo.W([1.305 + (op.modelo.vano?.bateria[0] || 0), .82, (h.rol === 'masa' ? -.28 : -.44) + (op.modelo.vano?.bateria[1] || 0)]) : q.caja === 'cajam' ? [q.sitio.p[0] - .135, q.sitio.p[1] - .06, q.p[2]] : q.caja ? [q.sitio.p[0] + .07, q.sitio.p[1] + .02, q.p[2]] : q.p, nudos = new Map(); let nh = 0;
    hilos.forEach((h, i) => { const a = piezas.get(h.de), b = piezas.get(h.a); if (!a || !b || a.g === b.g) return; const interno = !!a.caja && a.caja === b.caja, A0 = interno ? a.p : sale(a, h), B0 = interno ? b.p : sale(b, h), pa = enPuerta(a), pb = enPuerta(b), ruta = pa === pb ? camino(A0, B0, op.modelo) : [...(pa ? [A0] : []), ...camino(pa ? bisDe(pa) : A0, pb ? bisDe(pb) : B0, op.modelo), ...(pb ? [B0] : [])], fija = pa || pb ? ruta.map((_, j, l) => pa === pb ? pa : !j ? pa : j === l.length - 1 ? pb : '') : null; // fija: la puerta con que se mueve cada punto del cable
      const o = interno ? 0 : nh++, r = .0052 * Math.sqrt(o), w = o * 2.4, dy = r * Math.sin(w), dl = r * Math.cos(w), pts = ruta.map((q, j, l) => j && j < l.length - 1 ? V3(q[0] + dl, q[1] + dy, q[2] + dl) : V3(...q)), cv = new T.CatmullRomCurve3(pts, false, 'centripetal'), largo = cv.getLength();
      if (!interno) ruta.forEach((q, j, l) => { if (!j || j > l.length - 2 || l.length < 4) return; const c = q.map(v => v.toFixed(2)).join(), e = nudos.get(c) || { q, n: 0, d: V3(l[j + 1][0] - l[j - 1][0], l[j + 1][1] - l[j - 1][1], l[j + 1][2] - l[j - 1][2]).normalize(), r: 0 }; e.n++; e.r = Math.max(e.r, r); nudos.set(c, e); });
      const mat = new T.MeshStandardMaterial({ color: h.color ? hexColor(h.color) : h.rol === 'masa' ? '#26282a' : '#c62828', roughness: .5, transparent: true }), t = new T.Mesh(new T.TubeGeometry(cv, Math.max(12, Math.min(160, largo * 46 | 0)), .0038, 7), mat); t.visible = !interno; capaC.add(t); cables.push({ ...h, i: h.i ?? i, t, mat, cv, largo, pts, fija, interno }); });
    // cinta del arnés: junta los cables que van por el mismo tramo
    for (const e of nudos.values()) if (e.n > 1) { const o = new T.Mesh(new T.CylinderGeometry(e.r + .0065, e.r + .0065, .024, 14), new T.MeshStandardMaterial({ color: '#131416', roughness: .85, transparent: true })); o.position.set(...e.q); o.quaternion.setFromUnitVectors(V3(0, 1, 0), e.d); capaC.add(o); }
    puertaEn = {}; conPuerta(); sucio = 30;
  }
  // Lo que va dentro de una puerta se abre con ella: la pieza gira en la bisagra y su cable se rehace.
  function enPuerta(q) { if (q.sitio.zona !== 'puertas') return ''; const d = q.p[2] < 0; return q.p[0] > A.puertaTI.position.x ? d ? 'puerta' : 'puertaD' : d ? 'puertaTI' : 'puertaTD'; }
  // los contactos van en el parante: para verlos se abre la puerta que los aprieta
  function deParante(q) { if (q.sitio.zona !== 'pilares') return ''; const d = q.p[2] < 0; return q.p[0] > -.6 ? d ? 'puerta' : 'puertaD' : d ? 'puertaTI' : 'puertaTD'; }
  function bisDe(k) { const b = A[k].position; return [b.x + .01, .70, b.z - PUERTAS[k] * .03]; }
  function giraP(p, k) { const b = A[k].position, t = PUERTAS[k] * abre[k] * 1.12, x = p.x - b.x, z = p.z - b.z; return V3(b.x + x * Math.cos(t) + z * Math.sin(t), p.y, b.z - x * Math.sin(t) + z * Math.cos(t)); }
  let puertaEn = {};
  function conPuerta() {
    const mov = Object.keys(PUERTAS).filter(k => Math.abs(abre[k] - (puertaEn[k] || 0)) >= .004); if (!mov.length) return; for (const k of mov) puertaEn[k] = abre[k];
    for (const q of piezas.values()) { const k = enPuerta(q); if (mov.includes(k)) { q.g.position.copy(giraP(V3(...q.p), k)); q.g.rotation.y = q.g.userData.ry + PUERTAS[k] * abre[k] * 1.12; } }
    for (const c of cables) if (c.fija?.some(k => mov.includes(k))) { c.cv = new T.CatmullRomCurve3(c.pts.map((p, i) => c.fija[i] ? giraP(p, c.fija[i]) : p), false, 'centripetal'); c.t.geometry.dispose(); c.t.geometry = new T.TubeGeometry(c.cv, Math.max(12, Math.min(110, c.largo * 40 | 0)), .0038, 7); }
  }
  // corriente: bolitas que corren por el cable elegido
  const flujo = new T.Group(); S.add(flujo); let corre = null;
  function hilo(i, corte) {
    limpia(flujo); corre = null; for (const c of cables) { const si = c.i === i; c.mat.opacity = i === null || i === undefined ? .95 : si ? 1 : .16; c.mat.depthTest = !si; c.t.renderOrder = si ? 20 : 0; c.mat.emissive.set(si ? c.mat.color : '#000'); c.mat.emissiveIntensity = si ? .55 : 0; c.t.visible = !c.interno || si; if (si) corre = c; }
    if (corre && !corte) for (let j = 0, n = Math.max(3, Math.min(16, corre.largo * 7 | 0)); j < n; j++) { const b = new T.Mesh(new T.SphereGeometry(.0085, 10, 8), new T.MeshBasicMaterial({ color: '#fff4b0', depthTest: false, transparent: true })); b.renderOrder = 25; b.userData.f = j / n; if (activa?.chico) b.scale.setScalar(.4); flujo.add(b); }
  }

  // ---- lo que está trabajando: luces que alumbran, limpiaparabrisas, ventilador y bocina ----
  const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return new T.CanvasTexture(c); };
  const halo = lienzo(128, 128, x => { const g = x.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(.18, 'rgba(255,255,255,.75)'); g.addColorStop(.5, 'rgba(255,255,255,.16)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
  const haz = lienzo(4, 128, x => { const g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, '#fff'); x.fillStyle = g; x.fillRect(0, 0, 4, 128); });
  const capaL = new T.Group(); S.add(capaL); let luces = [], atras = false, gira = false, barre = false, barreT = false;
  const suma3 = o => new T.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: 2, side: T.DoubleSide, ...o }), eje = V3(.562, .827, 0).normalize();
  function trabaja(on = {}, malas = []) {
    limpia(capaL); luces = []; gira = barre = barreT = false; sucio = 30; for (const o of Object.values(A.zonas)) o.visible = false;
    { const m = (malas.length ? malas : Object.keys(on).filter(k => on[k] > .15 && /^(ampolleta|led|motor|bocina|resistencia)$/.test(piezas.get(k)?.k.tipo))).map(k => piezas.get(k)?.p[0]).filter(x => x !== undefined); atras = m.length > 0 && m.reduce((a, b) => a + b, 0) / m.length < -.9; } // el auto completo se mira por el lado de lo que trabaja o falla
    for (const [id, q] of piezas) { const n = q.k.nombre, v = Math.min(1, on[id] || 0), z = q.sitio.zona, mala = malas.includes(id), vg = Math.max(...[...piezas].filter(([, x]) => x.g === q.g).map(([i]) => on[i] || 0)); q.g.traverse(o => { if (o.name === 'luz') { o.material.emissiveIntensity = vg > .15 ? 1.2 : .05; o.material.color.set(vg > .15 ? '#ffe9a8' : '#8b8a84'); } });
      if (mala) { const o = new T.Mesh(new T.TorusGeometry(.055, .006, 8, 36), new T.MeshBasicMaterial({ color: roj, transparent: true, depthTest: false })); o.renderOrder = 28; o.position.set(...q.p); capaL.add(o); luces.push({ o, tipo: 'mala' }); }
      if (v < .15) continue;
      if (/^(ampolleta|led)$/.test(q.k.tipo)) { const viraje = /viraje|emergencia/i.test(n), color = viraje || /testigo/i.test(n) ? '#ff9a1f' : z === 'atras' && !/retroceso|patente|maletero/i.test(n) ? '#ff2418' : '#fff1cf', dir = z === 'frente' ? V3(1, 0, 0) : z === 'atras' ? V3(-1, 0, 0) : z === 'rueda' ? V3(0, 0, Math.sign(q.p[2])) : null;
        const o = new T.Mesh(new T.CircleGeometry(1, 24), suma3({ map: halo, color, depthTest: false })), r = (z === 'frente' ? .30 : z === 'atras' ? .22 : z === 'techo' ? .22 : .07) * (.45 + .55 * v); o.renderOrder = 18; o.position.set(...q.p); if (dir) o.position.addScaledVector(dir, z === 'rueda' ? .045 : .1);
        { const s = zonaDe(n, q.sitio); if (s) { { const a = s.geometry.attributes.position; o.position.set(a.getX(67), a.getY(67), a.getZ(67)); if (dir) o.position.addScaledVector(dir, .03); } s.visible = true; s.material.opacity = s.userData.op * (.35 + .65 * v); luces.push({ o: s, tipo: 'zona', viraje }); } } capaL.add(o); luces.push({ o, tipo: 'luz', dir, r, viraje, v });
        if (z === 'frente' && /^((luz )?(baja|alta)\b|neblinero)/i.test(n)) { const L = /alta/i.test(n) ? 2.6 : 1.8, h = new T.Mesh(new T.CylinderGeometry(/nebli/i.test(n) ? .5 : .36, .045, L, 28, 1, true), suma3({ map: haz, color, opacity: .2 * v })); h.rotation.z = -Math.PI / 2 - (/alta/i.test(n) ? 0 : .075); h.position.set(q.p[0] + .12 + L / 2, q.p[1] - (/alta/i.test(n) ? 0 : L * .037), q.p[2]); h.renderOrder = 17; capaL.add(h); luces.push({ o: h, tipo: 'haz' }); } }
      else if (/^luneta/i.test(n)) { const s = A.zonas.luneta; s.visible = true; s.material.opacity = .35 + .65 * v; luces.push({ o: s, tipo: 'zona' }); }
      else if (q.k.tipo === 'motor_limpia') barre = v; else if (/^motor del limpialuneta/i.test(n)) barreT = v; else if (/ventilador del radiador/i.test(n)) gira = v;
      else if (q.k.tipo === 'bocina') for (const f of [0, .5]) { const o = new T.Mesh(new T.TorusGeometry(.06, .003, 6, 36), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthTest: false })); o.renderOrder = 18; o.position.set(...q.p); capaL.add(o); luces.push({ o, tipo: 'onda', f }); }
    }
  }
  const aCam = V3(0, 0, 0), ejeT = V3(1, 0, 0), inclina = A.plumaT?.quaternion.clone() || new T.Group().quaternion.clone(), giroT = inclina.clone();
  function mueveTrabajo(dt) {
    const fijo = quieto || lento > 2, t = fijo ? .2 : reloj; // sin animación, los virajes quedan prendidos
    for (const l of luces) { if (l.tipo === 'haz') continue; if (l.tipo === 'zona') { if (l.viraje) l.o.visible = t % .74 < .4; continue; } l.o.quaternion.copy(cam.quaternion);
      if (l.tipo === 'luz') { const fr = l.dir ? corta(aCam.copy(cam.position).sub(l.o.position).normalize().dot(l.dir) * 2.2 + .25) : 1, on = !l.viraje || t % .74 < .4 ? 1 : 0, lejos = corta(cam.position.distanceTo(l.o.position) / 2.4, .2, 1); l.o.scale.setScalar(l.r * lejos); l.o.material.opacity = fr * on * (.4 + .6 * lejos); l.o.visible = fr * on > .01; }
      else if (l.tipo === 'onda') { const w = (t / 1.1 + l.f) % 1; l.o.scale.setScalar(.6 + w * 2.6); l.o.material.opacity = (1 - w) * .8; } else { l.o.scale.setScalar(corta(cam.position.distanceTo(l.o.position) * .5, .4, 2.2)); l.o.material.opacity = .65 + .35 * Math.sin(t * 5); } }
    const a = barre && !fijo ? -(1 - Math.cos(reloj * 3.4)) * .72 : 0; for (const g of A.plumas) if (barre || Math.abs(g.userData.a || 0) > .01) { g.userData.a = barre ? a : 0; g.quaternion.setFromAxisAngle(eje, g.userData.a); }
    if (A.plumaT) { const b = barreT && !fijo ? -(1 - Math.cos(reloj * 3.1)) * 1.12 : 0; A.plumaT.quaternion.copy(inclina).multiply(giroT.setFromAxisAngle(ejeT, 1.42 + b)); } // en reposo queda acostada
    if (gira && !quieto) A.vent.rotateZ(dt / 1000 * 14 * gira);
  }

  // ---- puntas del tester: la roja en el pin que se mide y la negra en el negativo de la batería ----
  const punta = (color, orden, S1 = S) => { const g = new T.Group(), M = c => new T.MeshStandardMaterial({ color: c, roughness: .45, metalness: .1, transparent: true, depthTest: false }), cil = (r0, r1, h, y, c) => { const o = new T.Mesh(new T.CylinderGeometry(r0, r1, h, 16), M(c)); o.position.y = y; o.renderOrder = orden++; g.add(o); return o; };
    const cv = new T.CatmullRomCurve3([V3(0, .165, 0), V3(0, .20, 0), V3(.03, .235, .01), V3(.09, .235, .02), V3(.15, .19, .02), V3(.20, .10, .02)]), k = new T.Mesh(new T.TubeGeometry(cv, 30, .0032, 7), M(color)); k.renderOrder = orden++; g.add(k);
    cil(.0028, .0006, .05, .025, '#d9dcde'); cil(.0062, .0042, .11, .105, color); cil(.0098, .0098, .006, .058, color); cil(.0045, .0062, .012, .165, '#1a1a1b'); g.visible = false; S1.add(g); return g; };
  const pRoja = punta('#d8261c', 40), pNegra = punta('#3a3c40', 50), arriba = V3(0, 1, 0); let toca = 1, dirT = V3(0, 1, 0), escT = 1;
  function pon(q, w) { // la punta entra desde el lado de la cámara
    const d = w.cam.clone().sub(w.p), k = d.length(); d.normalize(); const lado = V3(d.x, d.y, d.z).cross(arriba).normalize(), sube = lado.clone().cross(d); dirT = d.multiplyScalar(.45).addScaledVector(lado, -.75).addScaledVector(sube, .55).normalize(); escT = corta(k * 1.5, .7, 1.7);
    pRoja.quaternion.setFromUnitVectors(arriba, dirT); pRoja.scale.setScalar(escT); pRoja.visible = true; toca = quieto ? 1 : 0; pNegra.quaternion.setFromUnitVectors(arriba, V3(.25, .9, .35).normalize()); pNegra.scale.setScalar(escT); pNegra.position.set(...op.modelo.W([1.345, .83, -.28]));
  }

  // ---- lupa: el enchufe de la pieza en 3D, con sus pines, sus cables de color y la punta en el pin que se mide ----
  const S2 = new T.Scene(), camL = new T.PerspectiveCamera(30, 1, .1, 120), enc = new T.Group(); S2.background = new T.Color('#2c2e31'); S2.environment = S.environment; S2.environmentIntensity = .8; { const l = new T.DirectionalLight('#ffffff', 1.5); l.position.set(3, 5, 6); S2.add(l, enc); }
  const puntaL = punta('#d8261c', 40, S2); let lupa = null; // { d: distancia, caja: elemento de la página que marca su lugar }
  function enchufe(f, donde) {
    limpia(enc); puntaL.visible = false; lupa = null; sucio = 30; if (!f || !donde) return;
    const { W, H, celdas } = f, M = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .5, metalness: .05, ...o }), caja = (a, b, c, x, y, z, mat, r = .12) => { const o = new T.Mesh(new T.RoundedBoxGeometry(a, b, c, 3, r), mat); o.position.set(x, y, z); enc.add(o); return o; }, X = x => x - W / 2, Y = y => H / 2 - y, neg = M('#1d1e21'), k = Math.max(W, H * 1.4);
    const px = Math.min(96, 2000 / W), foto = lienzo(Math.ceil(W * px), Math.ceil(H * px), c => { c.scale(px, px); c.fillStyle = '#131416'; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle';
      for (const q of celdas) { const g = .07, x = q.x + g, y = q.y + g, w = q.w - 2 * g, h = q.h - 2 * g, r = f.redondo ? Math.min(w, h) / 2 : .1; c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = q.color || '#3a3c40'; c.fill(); if (q.franja) { c.save(); c.clip(); c.fillStyle = q.franja; c.fillRect(x, y + h * .74, w, h * .16); c.restore(); }
        if (q.si) { c.lineWidth = .11; c.strokeStyle = '#f5dc00'; c.stroke(); } c.fillStyle = q.clara ? '#161614' : '#fff'; c.font = `700 ${Math.min(.52, w * (String(q.n).length > 1 ? .62 : .8))}px Saira, sans-serif`; c.fillText(q.n, x + w / 2, y + h * (q.franja ? .42 : .52)); } });
    foto.colorSpace = T.SRGBColorSpace; foto.anisotropy = 4;
    caja(W + .5, H + .5, 2, 0, 0, -1.05, neg, .16); const cara = new T.Mesh(new T.BoxGeometry(W + .12, H + .12, .04), new T.MeshBasicMaterial({ map: foto, toneMapped: false })); enc.add(cara);
    for (const s of [-1, 1]) { caja(.17, H + .5, .5, s * (W / 2 + .17), 0, .18, neg, .06); caja(W + .5, .17, .5, 0, s * (H / 2 + .17), .18, neg, .06); } caja(Math.min(W * .5, 1.9), .28, 1.3, 0, H / 2 + .4, -.6, M('#34363b'), .08); // borde y seguro
    const con = celdas.filter(q => q.color), fin = V3(-W * .1, -H / 2 - .9, -4.6 - k * .12); for (const q of con) { const x = X(q.x + q.w / 2), y = Y(q.y + q.h / 2), g = .6 / Math.sqrt(con.length + 2), cv = new T.CatmullRomCurve3([V3(x, y, -1.9), V3(x, y, -2.7), V3(lerp(x, fin.x, .75), lerp(y, fin.y, .6), -3.9), V3(fin.x + x / W * g, fin.y + y / H * g, fin.z), V3(fin.x + x / W * g - .6, fin.y - 1.8, fin.z - 1)]); enc.add(new T.Mesh(new T.TubeGeometry(cv, 22, Math.min(.15, .1 + 1 / con.length * .1), 7), M(q.color, q.si ? { emissive: q.color, emissiveIntensity: .35 } : {}))); }
    const a = celdas.find(q => q.si); if (a && f.tester) { puntaL.visible = true; puntaL.position.set(X(a.x + a.w / 2), Y(a.y + a.h * .5), .06); puntaL.scale.setScalar(Math.min(k, 9) * 4.2 + 8); puntaL.quaternion.setFromUnitVectors(arriba, V3(.62, .38, .72).normalize()); }
    lupa = { k, H, caja: donde, pin: a && k > 9 ? [X(a.x + a.w / 2), Y(a.y + a.h / 2)] : null };
  }
  function pintaLupa() {
    if (!lupa || viaje) { lupa && lupa.caja.classList.add('espera'); return; } lupa.caja.classList.remove('espera'); const e = cont.getBoundingClientRect(), r = lupa.caja.getBoundingClientRect(), w = r.width, h = r.height; if (w < 20) return;
    camL.aspect = w / h; const gr = lupa.caja.classList.contains('amplia'), cerca = lupa.pin, [px, py] = cerca ? lupa.pin : [0, 0], k = cerca ? gr ? w < 520 ? 7.5 : 12 : 6 : lupa.k, alto = cerca ? 3 : lupa.H, g = quieto || lento > 2 ? .35 : .35 + Math.sin(reloj * .6) * .22, d = Math.max((k + 1.1) / camL.aspect, alto + 1.6) / 2 / Math.tan(Math.PI / 12) * 1.08 + .6; camL.position.set(px + Math.sin(g) * d, py + d * .2, Math.cos(g) * d); camL.lookAt(px, py - .05, cerca ? 0 : -.4); camL.updateProjectionMatrix();
    const y = e.bottom - r.bottom, x = r.left - e.left; R.setViewport(x, y, w, h); R.setScissor(x, y, w, h); R.setScissorTest(true); R.render(S2, camL); R.setScissorTest(false); R.setViewport(0, 0, cont.clientWidth, cont.clientHeight);
  }

  // ---- cámara ----
  const ang = p => Math.atan2(p.z, p.x), mira0 = V3(.1, .72, 0);
  function vistaDe(q, cerca = 1) {
    const s = q.sitio, bajo = s.zona === 'motor' && q.p[1] < .5, v = MIRA[bajo ? 'frente' : s.zona], p = V3(...q.p), lado = p.z < 0 ? -1 : 1, d = V3(v.d[0], v.d[1], v.lado ? v.d[2] * lado : v.d[2]), f = V3(v.fuera[0], v.fuera[1], v.lado ? v.fuera[2] * lado : v.fuera[2]); if (bajo) { d.x = .72; d.z = .62; } else if (s.zona === 'motor') { d.z = p.z * -.25; if (p.y > .86) d.y = .46; } if (s.zona === 'abajo') f.x = p.x * .6;
    const k = v.dentro ? 1 : cont.clientWidth < cont.clientHeight ? 1.12 : 1; return { p, cam: p.clone().addScaledVector(d, k * cerca), f, v, bajo: bajo || s.zona === 'abajo' };
  }
  function volar(aCam, aMira, pasos = [], dur = 2200, fin) {
    if (quieto) { cam.position.copy(aCam); ctl.target.copy(aMira); viaje = null; sucio = 30; fin?.(); return; }
    const pts = [cam.position.clone(), ...pasos, aCam].filter((p, i, l) => !i || p.distanceTo(l[i - 1]) > .02);
    viaje = { cv: pts.length > 1 ? new T.CatmullRomCurve3(pts, false, 'centripetal') : null, a: ctl.target.clone(), b: aMira.clone(), aCam: aCam.clone(), t: 0, dur, fin }; ctl.enabled = false;
  }
  function rodea(a, b) { // por fuera del auto, siguiendo un arco
    let x = ang(a), y = ang(b), d = y - x; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; const n = Math.ceil(Math.abs(d) / .55), l = [];
    for (let i = 0; i <= n; i++) { const t = i / Math.max(1, n), g = x + d * t, r = 3.05 + .25 * Math.sin(Math.PI * t); l.push(V3(Math.cos(g) * r, lerp(a.y, b.y, t) + .18 * Math.sin(Math.PI * t), Math.sin(g) * r)); } return l;
  }
  function resalta(q) { for (const x of piezas.values()) if (x.g !== q?.g || x === q) x.g.traverse(o => { if (o.material) { o.material.depthTest = x !== q; o.material.transparent = x === q; o.renderOrder = x === q ? 22 : 0; } }); } // la pieza elegida se ve aunque algo la tape
  function irA(id, { falla = false, cable, corte = false, tester = false, fin } = {}) {
    const q = piezas.get(id); if (!q) return; const lejos = vistaDe(q), w = vistaDe(q, q.chico ? q.caja === 'cajam' ? .38 : .5 : corta(q.radio * 9.5 / lejos.p.distanceTo(lejos.cam), lejos.bajo ? .85 : .58, 1)), antes = marca && piezas.get(marca), misma = antes && antes.sitio.zona === q.sitio.zona && (w.v.lado ? Math.sign(antes.p[2]) === Math.sign(q.p[2]) : true);
    marca = id; mala = falla; activa = q; aro.visible = true; aro.position.set(...q.p); aro.userData.min = q.chico ? 0 : q.radio * 1.25 / .05; matA.color.copy(falla ? roj : ama); hilo(cable, corte); pRoja.visible = pNegra.visible = false; if (tester) { pon(q, w); pNegra.visible = tester === 'voltaje'; } // en continuidad y caída, la negra no va a la batería
    for (const k of ABREN) meta[k] = w.v.abre?.includes(k) ? 1 : 0; for (const k in PUERTAS) if (deParante(q) === k) meta[k] = 1; meta.tab = /^(conductor|acompanante)$/.test(q.sitio.zona) && q.p[0] > .58 && (op.modelo.trasTablero?.test(q.sitio.cod) || !/^(M15|M14|M16|M22|M21|M23|cajap)$/.test(q.sitio.cod) && !op.modelo.aLaVista?.test(q.sitio.cod)) ? 1 : 0; resalta(q); clearTimeout(reposo); meta.ver = w.v.ver ?? 1; op.dentro?.(meta.ver < .5);
    const pasos = misma || !antes && cam.position.length() < .1 ? [] : [...(antes ? [vistaDe(antes).f] : []), ...rodea(antes ? vistaDe(antes).f : cam.position, w.f)];
    volar(w.cam, w.p, pasos, misma ? 1100 : 2000 + pasos.length * 230, fin);
  }
  function general(fin, dur = 1800) { marca = null; activa = null; aro.visible = pRoja.visible = pNegra.visible = false; hilo(null); for (const k of ABREN) meta[k] = 0; meta.tab = 0; resalta(null); clearTimeout(reposo); if (quieto) meta.ver = .2; else { meta.ver = 1; reposo = setTimeout(() => { meta.ver = .2; }, dur + 300); } op.dentro?.(true); const L = cont.clientWidth < cont.clientHeight * 1.15 ? 1.32 : 1; const X = atras ? -3.2 : 3.2, fin2 = V3(X * L, 1.75 * L, -2.9 * L); volar(fin2, mira0, cam.position.y < 1.2 || cam.position.x * X < 0 ? rodea(cam.position, V3(X, 1.7, -2.9)).slice(0, -1) : [], dur, fin); }

  // ---- tocar una pieza ----
  const rayo = new T.Raycaster(), pt = V3(0, 0, 0); let baja = null;
  R.domElement.addEventListener('pointerdown', e => { baja = [e.clientX, e.clientY]; if (viaje) { const f = viaje.fin; viaje = null; ctl.enabled = true; if (activa) ctl.target.set(...activa.p); f?.(); } });
  R.domElement.addEventListener('pointerup', e => { if (!baja || Math.hypot(e.clientX - baja[0], e.clientY - baja[1]) > 7) return; const r = R.domElement.getBoundingClientRect(); let mejor = null;
    if (capaP.visible) for (const [id, q] of piezas) { pt.copy(q.g.position).project(cam); if (pt.z > 1) continue; const d = Math.hypot(r.left + (pt.x + 1) / 2 * r.width - e.clientX, r.top + (1 - pt.y) / 2 * r.height - e.clientY); if (d < 30 && (!mejor || d < mejor[1])) mejor = [id, d]; }
    if (mejor) { const l = [...piezas].filter(([, q]) => q.g === piezas.get(mejor[0]).g).map(([i]) => i); mejor[0] = l[(l.indexOf(marca) + 1) % l.length]; } // al tocar de nuevo pasa a la otra función del mismo enchufe
    if (mejor) op.tocar?.(mejor[0]); });
  ctl.addEventListener('change', () => { sucio = Math.max(sucio, 2); }); ctl.addEventListener('start', () => { sucio = 90; });

  // ---- cuadro a cuadro ----
  // Si el equipo no alcanza, baja la resolución; si aun así va lento, deja quieto lo que solo adorna.
  let antes = 0, reloj = 0, ped = 0, suma = 0, cuadros = 0, lento = 0, ultimo = 0;
  const ritmo = ms => { suma += ms; if (++cuadros < 14) return; const m = suma / cuadros; suma = cuadros = 0; if (m > 48 && lento < 3) { lento++; R.setPixelRatio(Math.max(.6, R.getPixelRatio() * .72)); R.setSize(cont.clientWidth, cont.clientHeight, false); sucio = 10; } };
  function cuadro(ahora) {
    ped = 0; if (!vivo) return; ped = requestAnimationFrame(cuadro); const real = ahora - antes || 16, dt = Math.min(lento > 1 ? 160 : 50, real); antes = ahora; if (document.hidden || !cont.isConnected) return; reloj += dt / 1000;
    let mueve = false; const paso = quieto ? 1 : 1 - Math.exp(-dt / 260); for (const k of [...ABREN, 'tab']) if (Math.abs(abre[k] - meta[k]) > .001) { abre[k] += (meta[k] - abre[k]) * paso; mueve = true; } if (Math.abs(ver - meta.ver) > .004) { ver += (meta.ver - ver) * paso; mueve = true; } if (mueve) { pinta(); conPuerta(); }
    if (viaje) { const j = viaje; j.t = Math.min(1, j.t + dt / j.dur); const s = j.t * j.t * (3 - 2 * j.t); if (j.cv) cam.position.copy(j.cv.getPoint(s)); ctl.target.lerpVectors(j.a, j.b, corta(s * 1.25)); cam.lookAt(ctl.target); mueve = true; if (j.t >= 1) { viaje = null; ctl.enabled = true; j.fin?.(); } } else ctl.update();
    const anima = !quieto && lento < 3 && (aro.visible || corre || lupa || luces.length || gira || barre || barreT); if (!mueve && toca >= 1 && sucio-- <= 0 && (!anima || ahora - ultimo < 30)) return; if (ahora - ultimo < 400 && real < 1000) ritmo(real); ultimo = ahora;
    if (aro.visible) { const d = cam.position.distanceTo(aro.position), e = activa?.chico ? corta(d * .62, .14, 1) : corta(d * .95, Math.max(.22, Math.min(d * 1.7, aro.userData.min || 0)), 1.6), w = (reloj % 1.5) / 1.5; aro.quaternion.copy(cam.quaternion); aro.scale.setScalar(e); aro.userData.b.scale.setScalar(1 + w * .9); matA.opacity = 1; }
    if (corre) for (const b of flujo.children) b.position.copy(corre.cv.getPointAt((b.userData.f + reloj * .35 / Math.max(.4, corre.largo)) % 1));
    mueveTrabajo(dt); if (pRoja.visible) { if (!viaje && toca < 1) toca = Math.min(1, toca + dt / 450); const f = 1 - (1 - toca) ** 3; pRoja.position.set(...activa.p).addScaledVector(dirT, .16 * escT * (1 - f)); }
    R.render(S, cam); pintaLupa(); op.cuadro?.(activa && !viaje ? (() => { pt.copy(aro.position).project(cam); return pt.z < 1 ? [(pt.x + 1) / 2 * cont.clientWidth, (1 - pt.y) / 2 * cont.clientHeight] : null; })() : null);
  }
  const ro = new ResizeObserver(() => { const w = cont.clientWidth, h = cont.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 50 : 40; cam.updateProjectionMatrix(); sucio = 30; }); ro.observe(cont);
  cam.position.set(3.4, 1.9, -3.1); ctl.target.copy(mira0); pinta(); ped = requestAnimationFrame(cuadro);
  return { poner, trabaja, enchufe, irA, general, hilo, camara: cam, control: ctl, rayos(si) { clearTimeout(reposo); meta.ver = si ? .16 : 1; sucio = 60; }, falla(si) { mala = si; matA.color.copy(si ? roj : ama); sucio = 10; }, prueba([a, b, c, v, d = 0]) { Object.assign(meta, { capo: a, puerta: b, puertaD: d, puertaTI: d, puertaTD: d, porton: c, ver: v }); sucio = 60; }, get mala() { return mala; }, get enViaje() { return !!viaje; },
    zoom(f) { if (viaje) return; cam.position.sub(ctl.target).multiplyScalar(f).clampLength(ctl.minDistance, ctl.maxDistance).add(ctl.target); sucio = 30; },
    soltar() { vivo = false; clearTimeout(reposo); cancelAnimationFrame(ped); ro.disconnect(); ctl.dispose(); enchufe(null); S2.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); S.traverse(o => { o.geometry?.dispose(); const m = o.material; if (m) { m.map?.dispose(); m.dispose(); } }); S.environment?.dispose(); halo.dispose(); haz.dispose(); R.dispose(); R.forceContextLoss(); R.domElement.remove(); } };
}
