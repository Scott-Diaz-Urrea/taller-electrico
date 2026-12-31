// Molde del auto en 3D: lo que sirve para cualquier hatchback. Cada auto pone dónde va cada enchufe y sus medidas, y
// recibe de aquí el arnés, las vistas de la cámara y la búsqueda del sitio de cada pieza.
// Metros: x hacia el frente (0 = entre los dos ejes), y hacia arriba desde el suelo, z hacia el lado del acompañante.

// ---- medidas: el molde se estira por tramos para calzar con las del auto ----
export const BASE = { largo: 3.61, ancho: 1.66, alto: 1.515, ejes: 2.425, volDel: .612 };
const tramos = (de, a) => v => { let i = 0; while (i < de.length - 2 && v > de[i + 1]) i++; return a[i] + (v - de[i]) * (a[i + 1] - a[i]) / (de[i + 1] - de[i]); };
export function estirar(m = BASE) {
  const x = m => [-m.ejes / 2 - (m.largo - m.ejes - m.volDel), -m.ejes / 2, m.ejes / 2, m.ejes / 2 + m.volDel], X = tramos(x(BASE), x(m)), Y = tramos([0, .285, BASE.alto], [0, .285, m.alto]), Z = m.ancho / BASE.ancho;
  return p => [X(p[0]), Y(p[1]), p[2] * Z];
}

// ---- por dónde pasa el arnés: nudos y tramos entre ellos ----
const NUDOS = { mi: [1.12, .84, -.47], cf: [1.31, .765, -.615], mc: [1.36, .90, -.12], md: [1.10, .86, .50], fi: [1.62, .74, -.46], fd: [1.62, .74, .48], paso: [.94, .76, -.46], panel: [.78, .74, -.60], t1: [.78, .84, -.36], t2: [.78, .84, .02], t3: [.78, .82, .46], con: [.58, .46, 0], pi: [.72, .30, -.70], pd: [.72, .30, .70],
  si: [-.10, .27, -.70], sd: [-.10, .27, .70], ci: [-.95, .38, -.64], cd: [-.95, .38, .64], ai: [-1.45, .72, -.64], ad: [-1.45, .72, .64], ti: [-1.32, 1.38, -.52], tg: [-1.60, 1.04, -.52], pc: [-1.68, .84, -.10], alto: [.55, 1.24, .62], tc: [.28, 1.42, .05], est: [-.72, .36, -.2], bajo: [.95, .42, .02], vi: [.72, .70, -.76], vd: [.72, .70, .76], zi: [-.17, .60, -.74], zd: [-.17, .60, .74], par: [-1.72, .50, -.40] };
const TRAMOS = 'mi-mc mi-md mi-cf cf-fi md-fd mc-bajo mi-paso paso-panel panel-t1 t1-t2 t2-t3 t2-con panel-pi t3-pd pi-si pd-sd si-ci sd-cd ci-ai cd-ad ai-ti ti-tg tg-pc sd-alto alto-tc ci-est pi-vi pd-vd si-zi sd-zd ai-par si-con'.split(' ').map(x => x.split('-'));
// desde dónde se mira cada zona: corrimiento de la cámara, punto de paso por fuera, qué se abre y qué tan opaca queda la carrocería
const MIRA = {
  motor: { d: [.42, .62, 0], fuera: [3.1, 1.75, 0], abre: ['capo'] }, frente: { d: [.95, .35, 0], fuera: [3.3, 1.3, 0], ver: .35 }, abajo: { d: [.35, .75, -.9], fuera: [.6, 1.4, -3.1], ver: .12 }, rueda: { d: [.35, .32, 1.05], fuera: [0, 1.1, 3.1], lado: 1, ver: .3 },
  conductor: { d: [-.62, .30, -.06], fuera: [-.1, 1.35, -2.5], abre: ['puerta'], dentro: 1 }, acompanante: { d: [-.74, .34, -.34], fuera: [-.1, 1.35, -2.5], abre: ['puerta'], dentro: 1 }, techo: { d: [-.55, -.18, -.18], fuera: [-.1, 1.35, -2.5], abre: ['puerta'], dentro: 1 }, pilares: { d: [.25, .3, 1.15], fuera: [0, 1.3, 3.1], lado: 1, ver: .55 },
  puertas: { d: [.18, .28, 1.05], fuera: [0, 1.3, 3.1], lado: 1, ver: .14 }, atras: { d: [-1.0, .32, 0], fuera: [-3.2, 1.5, 0], ver: .3 },
};

// sitios: { zona: 'E100 x y z;E101 …' } en metros de ese auto. sin: [[expresión, enchufe, circuito]] para piezas sin enchufe propio; circuito, solo si el mismo nombre va en varios sitios.
// enMolde: true si esas posiciones se tomaron sobre el molde sin estirar.
// nudos: puntos del arnés que ese auto lleva en otra parte. cuerpo: 'sedan' si lleva maletero con tapa.
// mas: vano (qué se corre del vano motor), rotulo (nombre atrás), refs (marcas para las fotos), propio (lugar en palabras de un enchufe) y fuente.
// zonas: lugar genérico del circuito (c.donde) -> enchufe que está ahí.
export function modelo3d({ sitios, sin = [], zonas = {}, medidas = BASE, enMolde = false, nudos = {}, cuerpo = '', ...mas }) {
  const W = estirar(medidas), SITIO = new Map(Object.entries(sitios).flatMap(([zona, t]) => t.split(';').map(x => { const [k, ...p] = x.trim().split(/\s+/); return [k, { p: enMolde ? W(p.map(Number)) : p.map(Number), zona }]; })));
  const busca = cod => SITIO.has(cod) ? cod : [cod.replace(/-[A-Z]$/, ''), cod.replace(/-.*$/, ''), cod.replace(/[A-Z]$/, '')].find(x => SITIO.has(x));
  // sitio de una pieza: { p, zona, cod, exacto }. texto: el punto que nombra la prueba, para saber cuál masa es
  function sitioDe(c, k, texto = '') {
    let cod, exacto = true;
    if (k.tipo === 'bateria') cod = 'bat';
    else if (k.tipo === 'fusible') cod = /^Sobre la batería/.test(k.ubicacion || '') && SITIO.has('AMS') ? 'AMS' : /panel|cabina/i.test(k.ubicacion || '') ? 'cajap' : 'cajam';
    else if (k.tipo === 'masa') { const de = t => (t.match(/G[EFMR]?\d+/g) || []).map(busca).find(Boolean); cod = de(texto) || de(k.nombre) || sin.find(([r]) => r.test(k.nombre))?.[1] || busca(zonas[c.donde?.masa] || 'GE102'); }
    else if (k.conector) cod = (k.conector.match(/[A-Z]\d{2,3}[A-Z]?(-[A-Z0-9]+)?/g) || []).map(busca).find(Boolean);
    cod ||= sin.find(([r, , cual]) => r.test(k.nombre) && (!cual || cual.test(c.id)))?.[1]; if (!cod) { exacto = false; cod = busca(zonas[c.donde?.[k.id]] || 'M01'); }
    return { ...SITIO.get(cod), cod, exacto };
  }
  return { ...mas, SITIO, sitioDe, medidas, W, cuerpo, NUDOS: Object.fromEntries(Object.entries({ ...NUDOS, ...nudos }).map(([k, p]) => [k, W(p)])), TRAMOS, MIRA };
}
