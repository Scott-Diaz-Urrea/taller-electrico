// Frente y cola del Sail 2010 a 2014, dibujados por código a partir de fotos del auto: dos parrillas de panal con la insignia al
// medio, faros que suben hacia el tapabarro, patente en los dos parachoques, y el farol trasero propio de cada carrocería.
// Trabaja sobre el molde sin estirar y recibe de auto3d.js las superficies y ayudas (c).
import * as T from '../vendor/three/three.js';
import * as D from './auto3d-dibujos.js';

const suave = t => t * t * (3 - 2 * t);

export function frenteSail({ m, dib, malla, lerp, curva, nariz, linea, costado, auto, zona, insignia, chapa }) {
  const panal = (n, alto) => dib(D.panal(n, alto), 0, .85), quad = (hw, lo, hi, mat, o, nu = 44, nv = 10) => auto.add(malla((u, v) => { const w = lerp(-hw(v), hw(v), u); return nariz(w, lerp(lo(w), hi(w), v), o); }, nu, nv, mat));
  const cae = (w, k, r) => -k * (1 - Math.min(1, Math.abs(w) / r) ** 2); // el borde baja hacia el centro
  // parrilla angosta bajo el capó, franja pintada con la insignia y parrilla del medio
  const rejas = [[v => lerp(.500, .535, v), w => .905 + cae(w, .022, .53), w => .985 + cae(w, .012, .53), 40, .13], [v => lerp(.300, .455, v ** .62), w => .665 + cae(w, .040, .40), w => .835 + cae(w, .030, .46), 30, .22], [v => lerp(.430, .470, v), w => .125 + cae(w, .008, .47), w => .310 + cae(w, .012, .47), 30, .24]];
  for (const [i, [hw, lo, hi, n, alto]] of rejas.entries()) { quad(v => hw(v) + .012, w => lo(w) - .016, w => hi(w) + .014, m.negro, .005); m['reja' + 'ABC'[i]] = panal(n, alto); quad(hw, lo, hi, m['reja' + 'ABC'[i]], .009); }
  auto.add(insignia(nariz(0, .850, .024), 1, 1.5)); chapa(auto, 1.968, .482, 1);
  for (const s of [-1, 1]) {
    // faro: punta baja junto a la parrilla, sube por el borde del capó y termina romo sobre el tapabarro
    const bajoF = curva([[0, .700], [.12, .690], [.35, .715], [.62, .765]]), altoF = curva([[0, .745], [.07, .830], [.16, .925], [.30, .972], [.62, .985]]);
    const cont = (a, v, o = 0) => { if (a < .62) { const p = nariz(lerp(.560, 1, a / .62), lerp(bajoF(a), altoF(a), v), .005 + o); return [p[0], p[1], s * (p[2] + .003 + o)]; }
      const k = (a - .62) / .38, x = lerp(1.70, 1.34, k), y0 = lerp(.21, linea(1.70), .765), r = k > .8 ? .5 - .5 * Math.sqrt(Math.max(0, 1 - ((k - .8) / .2) ** 2)) : 0, lo = lerp(y0, linea(x) * .905, k ** .9), hi = lerp(lerp(.21, linea(1.70), .985), linea(x) * .985, Math.min(1, k * 3)), y = lerp(lerp(lo, hi, r), lerp(hi, lo, r * .55), v); return [x, y, s * (costado(x, y) + .008 + o)]; };
    m.focoSail ||= dib(D.focoSail(), .3, .16);
    auto.add(malla((a, v) => cont(a, lerp(-.035, 1.02, v), 0), 64, 12, m.negro), malla((a, v) => cont(lerp(.012, .988, a), v, .005), 64, 12, m.focoSail), malla((a, v) => cont(lerp(.012, .988, a), v, .013), 64, 12, m.faro));
    const parte = (k, color, a0, a1, v0, v1) => zona(`frente${s}${k}`, color, (u, v) => cont(lerp(a0, a1, u), lerp(v0, v1, v), .012));
    parte('baja', '#fffaf0', .17, .47, .10, .90); parte('alta', '#ffffff', .12, .52, .04, .98); parte('posicion', '#fff0cc', .54, .64, .15, .80); parte('viraje', '#ffae35', .68, .90, .12, .84);
    // neblinero redondo en el extremo del parachoques, con el pliegue que viene de la toma de aire
    auto.add(malla((u, v) => { const w = lerp(.50, .965, u); return nariz(s * w, .318 + .012 * Math.sin(Math.PI * u) + (v - .5) * .010, .004); }, 26, 2, m.negro));
    const f = (r0, r1, o0, o1, mat) => auto.add(malla((u, v) => { const a = u * Math.PI * 2, r = lerp(r0, r1, v); return nariz(s * (.835 + Math.cos(a) * r * 1.25), .205 + Math.sin(a) * r * 1.55, lerp(o0, o1, v)); }, 36, 3, mat));
    f(.060, .074, .010, .004, m.pintura); f(.044, .062, .003, .010, m.negro); f(0, .046, .012, .005, m.optica); zona(`frente${s}neblinero`, '#fff6da', (u, v) => nariz(s * lerp(.775, .895, u), lerp(.125, .285, v), .018));
  }
}

export function colaSail({ m, dib, malla, lerp, curva, sedan, atras, costado, lateral, vidrioAt, luneta, auto, porton, pon, zona, insignia, chapa, bo }) {
  const s1 = [-1, 1]; chapa(auto, -1.797, .405, -1);
  for (const z of [-.10, .10]) { const q = new T.Mesh(new T.RoundedBoxGeometry(.02, .012, .05, 2, .004), m.optica); q.position.set(-1.795, .482, z); auto.add(q); } // patente en el parachoques, con sus dos luces
  const letra = (z0, z1, y0, y1) => { const o = malla((u, v) => { const z = lerp(z0, z1, u), q = atras(z / costado(-1.60, .85), lerp(y0, y1, v), .006); return [q[0], q[1], z]; }, 12, 2, m.nombre); o.renderOrder = 3; return o; };
  if (sedan) {
    m.pilotoSail = dib(D.pilotoSail(), .1, .16, { emissive: '#4a0006', emissiveIntensity: .4 });
    // farol entero en la carrocería: el canto de adentro sigue el corte de la tapa y la punta sube al costado
    const bajo = curva([[0, .700], [.25, .712], [.45, .745], [.62, .800], [1, .905]]), alto = curva([[0, .950], [.5, .952], [1, .946]]);
    const pil = (a, v, s, o) => { const y = lerp(bajo(a), alto(a), v), i = bo((y - .603) / .382) + .012; if (a < .55) return atras(s * lerp(i, 1, a / .55), y, o); const k = (a - .55) / .45, x = lerp(-1.597, -1.405, k); return [x, y, s * (costado(x, y) + o * .5 + .003)]; };
    for (const s of s1) { auto.add(malla((a, v) => pil(a, lerp(-.05, 1.04, v), s, .006), 48, 12, m.negro), malla((a, v) => pil(lerp(.012, .985, a), v, s, .014), 48, 12, m.pilotoSail));
      for (const [k, color, a0, a1, v0, v1, op] of [['cola', '#ff3b2c', .04, .66, .40, .94, .6], ['freno', '#ff5a44', .04, .66, .38, .96, .97], ['viraje', '#ffb13d', .26, .46, .06, .32, .97], ['retroceso', '#ffffff', .04, .25, .06, .32, .97]]) zona(`atras${s}${k}`, color, (u, v) => pil(lerp(a0, a1, u), lerp(v0, v1, v), s, .019), op); }
    const tercera = new T.Mesh(new T.RoundedBoxGeometry(.04, .024, .24, 2, .006), m.rojo); tercera.position.set(-1.43, .985, 0); auto.add(tercera);
    pon(porton, insignia(atras(0, .865, .010), -1, 1.25), letra(-.52, -.32, .690, .735));
    return null;
  }
  // 5 puertas: farol alto en el pilar, al costado de la luneta. Arriba del cinturón sigue el pilar; abajo, la esquina de la cola
  m.pilotoSail = dib(D.pilotoSail5(), .1, .16, { emissive: '#4a0006', emissiveIntensity: .4 });
  const esquina = (y, s) => { const t = Math.max(0, (y - .985) / .38), a = [luneta(s, t), lateral(vidrioAt(t), t), lateral(vidrioAt(t) + .16, t)]; for (const p of a.slice(1)) p[2] *= s; for (const p of a) p[1] = y;
    const b = [atras(s * lerp(.83, .93, Math.max(0, Math.min(1, (y - .765) / .19))), y), atras(s, y), [-1.597 + .16, y, s * costado(-1.597 + .16, y)]], k = suave(Math.max(0, Math.min(1, (y - .93) / .10))); return a.map((p, i) => p.map((v, j) => lerp(b[i][j], v, k))); };
  const afuera = curva([[.76, .06], [.82, .52], [.90, .80], [1.00, .88], [1.12, .76], [1.24, .54], [1.33, .30]]); // hasta dónde llega el borde de afuera a cada altura (0 = luneta, .5 = canto, 1 = costado)
  const pil = (a, v, s, o) => { const y = lerp(.765, 1.325, v), P = esquina(y, s), q = lerp(0, afuera(y), a), i = q < .5 ? 0 : 1, t = q * 2 - i, p = P[i].map((c, j) => lerp(c, P[i + 1][j], t)), dx = p[0] + 1.30, dz = p[2] - s * .40, h = Math.hypot(dx, dz) || 1; return [p[0] + dx / h * o, p[1], p[2] + dz / h * o]; };
  for (const s of s1) { auto.add(malla((a, v) => pil(lerp(-.03, 1.05, a), lerp(-.012, 1.012, v), s, .008), 24, 48, m.negro), malla((a, v) => pil(lerp(.02, .97, a), lerp(.008, .992, v), s, .017), 24, 48, m.pilotoSail));
    for (const [k, color, a0, a1, v0, v1, op] of [['cola', '#ff3b2c', .08, .92, .48, .96, .6], ['freno', '#ff5a44', .08, .92, .46, .98, .97], ['viraje', '#ffb13d', .04, .56, .28, .50, .97], ['retroceso', '#ffffff', .06, .84, .09, .26, .97]]) zona(`atras${s}${k}`, color, (u, v) => pil(lerp(a0, a1, u), lerp(v0, v1, v), s, .023), op);
    auto.add(malla((u, v) => atras(s * lerp(.62, .93, u), .285 + .018 * u + (v - .5) * .026 * Math.sin(Math.PI * Math.min(1, .12 + u)) ** .5, .008), 16, 3, m.rojo)); } // reflectores delgados
  const f = new T.Mesh(new T.RoundedBoxGeometry(.02, .022, .20, 2, .006), m.rojo), e = new T.Group(), hoja = new T.Mesh(new T.BoxGeometry(.012, .34, .016), m.negro), eje = new T.Mesh(new T.CylinderGeometry(.018, .018, .03, 14), m.negro); f.position.set(-1.476, 1.325, 0);
  hoja.position.set(-.004, .18, 0); eje.rotation.z = Math.PI / 2; e.add(hoja, eje); e.position.set(-1.700, 1.03, .02); e.rotation.z = -.46;
  pon(porton, f, e, insignia(atras(0, .900, .010), -1, 1.25), letra(-.55, -.35, .735, .780)); return e;
}
