// Frente y cola del Accent RB, dibujados por código a partir de fotos del auto: parrilla angosta con ala cromada, toma de aire ancha,
// faro que sube en punta por el tapabarro, y el farol trasero propio de cada carrocería. En el sedán, qué parte enciende cada ampolleta
// sale del dibujo de ubicación de luces del manual de taller. Trabaja sobre el molde sin estirar y recibe de auto3d.js las ayudas (c).
import * as T from '../vendor/three/three.js';

const TAU = Math.PI * 2, corta = v => Math.max(0, Math.min(1, v)), suave = (a, b, v) => { const t = corta((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round'; f(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const figura = (x, ps, relleno, borde, ancho = 6) => { x.beginPath(); ps.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...p)); x.closePath(); if (relleno) { x.fillStyle = relleno; x.fill(); } if (borde) { x.strokeStyle = borde; x.lineWidth = ancho; x.stroke(); } };
const degrade = (x, a, b, r, ...c) => { const g = x.createRadialGradient(a, b, r * .05, a, b, r); c.forEach((k, i) => g.addColorStop(i / (c.length - 1), k)); return g; };
const redondo = (x, a, b, rx, ry, relleno, borde, ancho = 6) => { x.beginPath(); x.ellipse(a, b, rx, ry, 0, 0, TAU); if (relleno) { x.fillStyle = relleno; x.fill(); } if (borde) { x.strokeStyle = borde; x.lineWidth = ancho; x.stroke(); } };

// Faro: a la izquierda (hacia la parrilla) la cuña del viraje; al medio el reflector de baja, alta y posición; a la derecha la hoja clara
const faro = () => lienzo(1024, 384, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#9da7ae'); g.addColorStop(.3, '#3b4147'); g.addColorStop(.62, '#4a5157'); g.addColorStop(.74, '#dfe6ea'); g.addColorStop(1, '#b4bec5'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.save(); figura(x, [[26, 200], [90, 96], [236, 40], [286, 180], [262, 352], [60, 352]], '#b9c3ca', '#24292d', 8); x.clip(); for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { x.fillStyle = (i + j) % 2 ? 'rgba(120,130,138,.28)' : 'rgba(250,252,253,.45)'; x.fillRect(20 + i * 31, 30 + j * 38, 29, 36); } x.restore(); redondo(x, 176, 214, 24, 34, '#d59046', '#5d4423', 5);
  redondo(x, 486, 196, 186, 176, '#15181b', '#8f999f', 9); x.save(); x.beginPath(); x.ellipse(486, 196, 166, 156, 0, 0, TAU); x.clip(); x.fillStyle = '#c3cdd4'; x.fillRect(300, 0, 400, h);
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, v = i * 29 % 13 / 13; figura(x, [[486, 196], [486 + Math.cos(a) * 230, 196 + Math.sin(a) * 230], [486 + Math.cos(a + .2) * 230, 196 + Math.sin(a + .2) * 230]], `rgba(${50 + 170 * v | 0},${58 + 170 * v | 0},${66 + 170 * v | 0},.5)`); }
  x.fillStyle = degrade(x, 486, 196, 170, 'rgba(255,255,255,.95)', 'rgba(255,255,255,.25)', 'rgba(20,24,28,.25)'); x.fillRect(300, 0, 400, h); x.restore(); redondo(x, 486, 196, 50, 54, '#8b959c', '#2c3136', 7); redondo(x, 486, 196, 22, 25, '#fff8dc');
  figura(x, [[700, 26], [1000, 14], [930, 130], [800, 270], [690, 362], [640, 362], [712, 200]], '#eef3f5', 'rgba(50,58,64,.6)', 6); x.strokeStyle = 'rgba(120,132,140,.45)'; x.lineWidth = 4; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(715 + i * 30, 40); x.lineTo(672 + i * 22, 350 - i * 26); x.stroke(); }
  x.strokeStyle = '#0b0c0d'; x.lineWidth = 10; x.strokeRect(0, 0, w, h); });
const rojo = (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#dc222c'); g.addColorStop(.5, '#bd121b'); g.addColorStop(1, '#8c0a13'); x.fillStyle = g; x.fillRect(0, 0, w, h); };
const claro = (x, ps, dorado) => { x.save(); figura(x, ps, '#dcd6d3', 'rgba(70,0,8,.75)', 8); x.clip(); for (let i = 0; i < 40; i++) { x.strokeStyle = i % 2 ? 'rgba(255,255,255,.7)' : 'rgba(110,100,100,.4)'; x.lineWidth = 6; x.beginPath(); x.moveTo(i * 24, 0); x.lineTo(i * 24 - 30, 1024); x.stroke(); } if (dorado) { x.fillStyle = degrade(x, ...dorado, 'rgba(240,160,60,.9)', 'rgba(225,150,70,.35)', 'rgba(225,150,70,0)'); x.fillRect(0, 0, 1024, 1024); } x.restore(); };
// Farol del sedán: de la tapa (izquierda) a la punta. Redondo rojo de cola y freno, y franja clara abajo: retroceso adentro y viraje afuera
const pilotoS = () => lienzo(896, 448, (x, w, h) => { rojo(x, w, h); x.strokeStyle = 'rgba(255,150,145,.35)'; x.lineWidth = 5; for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(0, 26 + i * 30); x.lineTo(330, 26 + i * 30); x.stroke(); }
  redondo(x, 490, 190, 176, 172, degrade(x, 490, 190, 176, '#ff6a60', '#c5151f', '#7a060e', '#e2343a'), 'rgba(255,150,140,.55)', 7); for (const r of [.78, .56, .34]) redondo(x, 490, 190, 176 * r, 172 * r, 0, 'rgba(70,0,6,.45)', 5);
  const arco = Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (.99 - .44 * i / 12); return [490 + Math.cos(a) * 196, 190 + Math.sin(a) * 192]; }); claro(x, [[14, 250], [230, 250], ...arco, [450, 434], [14, 434]], [340, 372, 110]); x.strokeStyle = 'rgba(70,0,8,.7)'; x.lineWidth = 8; x.beginPath(); x.moveTo(232, 252); x.lineTo(214, 434); x.stroke(); x.strokeStyle = '#6d060d'; x.lineWidth = 12; x.strokeRect(0, 0, w, h); });
// Farol del 5 puertas, alto: rojo arriba, ventana clara al medio y rojo abajo
const piloto5 = () => lienzo(384, 1024, (x, w, h) => { rojo(x, w, h); x.strokeStyle = 'rgba(255,170,170,.22)'; x.lineWidth = 4; for (let i = 0; i < 44; i++) { x.beginPath(); x.moveTo(0, i * 24); x.lineTo(w, i * 24 + 12); x.stroke(); }
  redondo(x, 205, 350, 120, 150, degrade(x, 205, 350, 150, 'rgba(255,120,110,.8)', 'rgba(200,25,32,.5)', 'rgba(120,5,14,.25)')); claro(x, [[26, 560], [250, 540], [290, 600], [262, 735], [26, 745]]); redondo(x, 170, 880, 105, 76, degrade(x, 170, 880, 105, 'rgba(255,140,110,.85)', 'rgba(205,30,34,.5)', 'rgba(120,5,14,.2)')); x.strokeStyle = '#6d060d'; x.lineWidth = 12; x.strokeRect(0, 0, w, h); });

export function frenteAccent({ m, dib, malla, lerp, curva, nariz, linea, costado, auto, zona, insignia, chapa }) {
  const pz = (f, mat, n = 40, k = 8) => { const o = malla(f, n, k, mat); auto.add(o); return o; };
  // parrilla angosta en punta, con el ala cromada que nace de la insignia
  const P = .415, ojo = (e, o) => (u, v) => { const t = lerp(-1, 1, u), w = t * (P + e), q = Math.max(0, 1 - Math.abs(t) ** 2.4); return nariz(w, lerp(.825 - (.118 + e) * q ** .75, .825 + (.048 + e) * q ** .6, v), o); };
  pz(ojo(.018, .004), m.negro, 64); pz(ojo(0, .007), m.dentro, 64); for (const k of [.24, .46]) pz((u, v) => ojo(0, .010)(lerp(.06, .94, u), k + (v - .5) * .05), m.rejilla, 48, 1);
  for (const s of [-1, 1]) pz((u, v) => { const w = lerp(.06, .385, u), g = lerp(.032, .006, u ** .8), y = lerp(.778, .826, u ** 1.3); return nariz(s * w, y + (v - .5) * g * 2, .013 + .010 * Math.sin(Math.PI * v)); }, m.cromo, 30, 6);
  auto.add(insignia(nariz(0, .782, .030), 1, 1.35));
  // toma de aire ancha con sus barras; la patente va montada sobre el borde de arriba
  const hw = v => lerp(.455, .575, suave(.06, .34, v)) - .05 * suave(.36, .44, v), toma = (e, o) => (u, v) => { const k = lerp(.095 - e, .425 + e, v), w = lerp(-1, 1, u); return nariz(w * (hw(k) + e), k - .018 * (1 - w * w) * (1 - v), o); };
  pz(toma(.016, .004), m.negro, 48, 12); pz(toma(0, .008), m.dentro, 48, 12); for (const k of [.20, .44, .68, .90]) pz((u, v) => { const p = toma(0, 0)(lerp(.015, .985, u), k + (v - .5) * .075); p[0] += .010 + .012 * Math.sin(Math.PI * v); return p; }, m.negro, 44, 4);
  chapa(auto, 1.968, .505, 1);
  const quilla = curva([[.02, .600], [.12, .560], [.42, .640], [.66, .560], [.98, .520]]); // pliegue que baja de la parrilla a la toma de aire
  for (const s of [-1, 1]) {
    pz((u, v) => { const k = lerp(.04, .97, v); return nariz(s * (quilla(k) + (u - .5) * .10), k, .009 * Math.sin(Math.PI * u) ** 2 * Math.min(1, 8 * Math.min(v, 1 - v))); }, m.pintura, 10, 30);
    const bajo = curva([[0, .742], [.06, .690], [.18, .655], [.36, .655], [.62, .715]]), alto = curva([[0, .768], [.08, .822], [.20, .885], [.40, .945], [.62, .972]]);
    const cont = (a, v, o = 0) => { if (a < .62) { const p = nariz(lerp(.500, 1, a / .62), lerp(bajo(a), alto(a), v), .005 + o); return [p[0], p[1], s * (p[2] + .003 + o)]; }
      const k = (a - .62) / .38, x = lerp(1.70, 1.25, k), y = lerp(lerp(lerp(.21, linea(1.70), .715), linea(x) * .972, k ** .92), lerp(lerp(.21, linea(1.70), .972), linea(x) * .986, Math.min(1, k * 3)), v); return [x, y, s * (costado(x, y) + .008 + o)]; };
    m.focoAccent ||= dib(faro(), .3, .16); pz((a, v) => cont(a, lerp(-.035, 1.02, v)), m.negro, 64, 12); pz((a, v) => cont(lerp(.012, .985, a), v, .005), m.focoAccent, 64, 12); pz((a, v) => cont(lerp(.012, .985, a), v, .013), m.faro, 64, 12);
    const parte = (k, color, a0, a1, v0, v1) => zona(`frente${s}${k}`, color, (u, v) => cont(lerp(a0, a1, u), lerp(v0, v1, v), .014));
    parte('viraje', '#ffae35', .05, .27, .08, .90); parte('baja', '#fffaf0', .33, .62, .06, .94); parte('alta', '#ffffff', .31, .65, .02, .98); parte('posicion', '#fff0cc', .40, .54, .62, .92);
    // neblinero: hueco en escuadra, alto por afuera y con una cola que baja hacia el centro
    const tapaA = w => lerp(.118, .400, suave(.66, .815, w)), hueco = (e, o) => (u, v) => { const w = lerp(.545 - e, .925 + e * .6, u), f = 1 - suave(.895, .93, w) * .25; return nariz(s * w, lerp(.098 - e * .6, (tapaA(w) + e) * f, v), o); };
    pz(hueco(.014, .003), m.pintura, 40, 8); pz(hueco(0, .006), m.negro, 40, 10);
    const faroN = (e, o) => (u, v) => { const k = lerp(.150 - e, .345 + e, v), i = lerp(.755, .800, v), w = lerp(i - e, .893 + e * .6, u); return nariz(s * w, k, o); }; pz(faroN(.010, .010), m.cromo, 12, 8); pz(faroN(0, .014), m.optica, 12, 8); zona(`frente${s}neblinero`, '#fff6da', faroN(.006, .020));
  }
}

export function colaAccent({ m, dib, malla, lerp, curva, sedan, atras, costado, lateral, vidrioAt, luneta, auto, porton, pon, zona, insignia, chapa, bo }) {
  const s1 = [-1, 1], letra = (z0, z1, y0, y1) => { const o = malla((u, v) => { const z = lerp(z0, z1, u), q = atras(z / costado(-1.60, .85), lerp(y0, y1, v), .006); return [q[0], q[1], z]; }, 12, 2, m.nombre); o.renderOrder = 3; return o; };
  const patente = (g, x, y, dx, dy) => { chapa(g, x, y, -1); for (const z of [-.10, .10]) { const q = new T.Mesh(new T.RoundedBoxGeometry(.02, .012, .05, 2, .004), m.optica); q.position.set(x + dx, y + dy, z); g === auto ? auto.add(q) : pon(g, q); } };
  // reflectores del parachoques: borde de arriba recto y punta hacia el centro
  for (const s of s1) auto.add(malla((u, v) => { const t = lerp(0, 1, u); return atras(s * lerp(.60, .90, t), .405 + .012 * t - (1 - v) * .052 * Math.sin(Math.PI * Math.min(1, .06 + t * .80)) ** .7, .008); }, 22, 4, m.rojo));
  if (sedan) {
    m.pilotoAccent = dib(pilotoS(), .1, .16, { emissive: '#4a0006', emissiveIntensity: .4 });
    // farol entero en la carrocería: el canto de adentro sigue el corte de la tapa y la punta de arriba entra al costado
    const bajo = curva([[0, .655], [.22, .662], [.42, .690], [.60, .745], [1, .892]]), alto = curva([[0, .880], [.5, .898], [1, .906]]);
    const pil = (a, v, s, o) => { const y = lerp(bajo(a), alto(a), v), i = bo((y - .603) / .382) + .012; if (a < .55) return atras(s * lerp(i, 1, a / .55), y, o); const x = lerp(-1.597, -1.385, (a - .55) / .45); return [x, y, s * (costado(x, y) + o * .5 + .003)]; };
    for (const s of s1) { auto.add(malla((a, v) => pil(a, lerp(-.05, 1.04, v), s, .006), 48, 12, m.negro), malla((a, v) => pil(lerp(.012, .985, a), v, s, .014), 48, 12, m.pilotoAccent));
      for (const [k, color, a0, a1, v0, v1, op] of [['cola', '#ff3b2c', .32, .76, .18, .97, .6], ['freno', '#ff5a44', .30, .78, .14, 1, .97], ['viraje', '#ffb13d', .25, .47, .05, .36, .97], ['retroceso', '#ffffff', .03, .24, .05, .42, .97]]) zona(`atras${s}${k}`, color, (u, v) => pil(lerp(a0, a1, u), lerp(v0, v1, v), s, .019), op); }
    const tercera = new T.Mesh(new T.RoundedBoxGeometry(.04, .024, .24, 2, .006), m.rojo), chapita = new T.Mesh(new T.CylinderGeometry(.009, .009, .012, 18), m.cromo); tercera.position.set(-1.43, .985, 0); auto.add(tercera); chapita.rotation.z = Math.PI / 2; chapita.position.set(...atras(.36, .735, .004)); patente(porton, -1.748, .700, .016, .076);
    pon(porton, chapita, insignia(atras(0, .905, .010), -1, 1.15), letra(.30, .50, .880, .918), malla((u, v) => { const w = lerp(-.50, .50, u); return atras(w, lerp(.795, .832, v), .004 + .022 * Math.sin(Math.PI * v) * Math.min(1, 14 * Math.min(u, 1 - u))); }, 40, 8, m.pintura)); return null;
  }
  // 5 puertas: farol alto en la esquina. Arriba acompaña a la luneta; abajo se mete hacia el portón y termina en punta
  m.pilotoAccent = dib(piloto5(), .1, .16, { emissive: '#4a0006', emissiveIntensity: .4 }); patente(auto, -1.797, .405, .002, .077);
  const esquina = (y, s) => { const t = Math.max(0, (y - .985) / .38), a = [luneta(s, t), lateral(vidrioAt(t), t), lateral(vidrioAt(t) + .16, t)]; for (const p of a.slice(1)) p[2] *= s; for (const p of a) p[1] = y;
    const b = [atras(s * (bo((y - .603) / .382) + .012), y), atras(s, y), [-1.437, y, s * costado(-1.437, y)]], k = suave(.93, 1.03, y); return a.map((p, i) => p.map((v, j) => lerp(b[i][j], v, k))); };
  const afuera = curva([[.70, .10], [.76, .42], [.84, .66], [.94, .78], [1.04, .74], [1.14, .62], [1.20, .55]]); // hasta dónde llega el borde de afuera (0 = luneta, .5 = canto, 1 = costado)
  const pil = (a, v, s, o) => { const y = lerp(.700, 1.195, v) + .030 * (1 - a) * (v - .5), P = esquina(y, s), q = lerp(0, afuera(y), a), i = q < .5 ? 0 : 1, t = q * 2 - i, p = P[i].map((c, j) => lerp(c, P[i + 1][j], t)), dx = p[0] + 1.30, dz = p[2] - s * .40, h = Math.hypot(dx, dz) || 1; return [p[0] + dx / h * o, p[1], p[2] + dz / h * o]; };
  for (const s of s1) { auto.add(malla((a, v) => pil(lerp(-.03, 1.05, a), lerp(-.012, 1.012, v), s, .012), 24, 48, m.negro), malla((a, v) => pil(lerp(.02, .97, a), lerp(.008, .992, v), s, .021), 24, 48, m.pilotoAccent));
    for (const [k, color, a0, a1, v0, v1, op] of [['cola', '#ff3b2c', .10, .92, .50, .94, .6], ['freno', '#ff5a44', .08, .94, .48, .97, .97], ['retroceso', '#ffffff', .07, .74, .28, .46, .97], ['viraje', '#ffb13d', .10, .84, .05, .25, .97]]) zona(`atras${s}${k}`, color, (u, v) => pil(lerp(a0, a1, u), lerp(v0, v1, v), s, .027), op); }
  const f = new T.Mesh(new T.RoundedBoxGeometry(.02, .020, .26, 2, .006), m.rojo), e = new T.Group(), hoja = new T.Mesh(new T.BoxGeometry(.012, .34, .016), m.negro), eje = new T.Mesh(new T.CylinderGeometry(.018, .018, .03, 14), m.negro); f.position.set(-1.552, 1.405, 0);
  hoja.position.set(-.004, .18, 0); eje.rotation.z = Math.PI / 2; e.add(hoja, eje); e.position.set(-1.700, 1.03, .02); e.rotation.z = -.46;
  const labio = malla((u, v) => { const w = lerp(-.985, .985, u), a = luneta(w, 1), c = luneta(w, .85), k = .085 * (1 - .35 * w ** 6), p = [a[0], a[1] + .006, a[2]], q = [a[0] - k, a[1] - .006, a[2] * .985]; return v < .5 ? p.map((n, i) => lerp(n, q[i], v * 2)) : v < .6 ? [q[0], q[1] - .022 * (v - .5) * 10, q[2]] : [q[0], q[1] - .022, q[2]].map((n, i) => lerp(n, c[i], (v - .6) / .4)); }, 26, 10, m.pintura);
  pon(porton, f, e, labio, insignia(atras(0, .870, .010), -1, 1.25), letra(.32, .52, .850, .890)); return e;
}
