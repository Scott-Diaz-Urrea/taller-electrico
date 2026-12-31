// Las piezas eléctricas del auto 3D, dibujadas para reconocerlas de un vistazo: qué buscar con la mano y dónde entra su enchufe.
// Son formas típicas de cada pieza. La forma real del enchufe y sus pines, cuando se conocen, se ven en la lupa.
// Cada pieza se arma mirando hacia +x (el lado de la cámara) y crearAuto3d la gira según la zona.
import * as T from '../vendor/three/three.js';

export const AMP = { 5: '#c98a4b', 7.5: '#8a5a33', 10: '#d32f2f', 15: '#2f7fd6', 20: '#f2c500', 25: '#e9e9e4', 30: '#2e9b4f', 40: '#e07a1f', 50: '#455a68', 80: '#30363c', 125: '#30363c' }; // los mismos del diagrama
const NEGRO = '#2b2d31', GRIS = '#4a4e54', METAL = '#a3a9ae', PIN = '#c9ced3', Q = Math.PI / 2;
const metal = { metalness: .75, roughness: .35 };

// qué dibujar, por tipo y por nombre
export function formaDe(k) {
  const n = k.nombre, t = k.tipo, c = k.conector || '';
  if (/^(fusible|rele|masa|obd|bateria|alternador|motor_partida|motor_limpia|mariposa|toma|bobina_doble|pedal)$/.test(t)) return t;
  if (!c && t === 'ampolleta') return /techo|patente|tercera/i.test(n) ? 'plafon' : 'ampolleta';
  if (/^(ampolleta|led)$/.test(t)) return /^(F02|F03|F10|F14|F15|F16|F11|F13|F17|F36|R05|E1\d\d|M26)/.test(c) ? /^(F02|F03|F10|F17|F16|F13|M26|R05)/.test(c) ? 'plafon' : 'ampolleta' : 'testigo';
  // autos cuyas láminas no traen código de enchufe: se reconoce por el nombre
  if (!c) for (const [r, f] of [[/^palanca|^mando de luces/i, 'palanca'], [/^botón de la bocina/i, 'botonvol'], [/^botón de emergencia|^botón del techo|^mando de los espejos|^perilla de altura|^botón del neblinero trasero$/i, 'boton'], [/^botonera|^consola:|^su puerta:/i, 'botonera'], [/^puerta (conductor|copiloto|trasera)|^freno de mano/i, 'contacto'], [/pedal de freno/i, 'interpedal'], [/^motor puerta|^llave en la puerta/i, 'cerradura'], [/reversa/i, 'rosca'], [/^sensor MAP|nivel del líquido/i, 'map'], [/^pedal, pista/i, 'pedal'], [/^sensor de mariposa/i, 'mariposa'], [/EGR/, 'valvula'], [/cigüeñal/i, 'captor'], [/^aforador/i, 'bomba'], [/^(tablero|radio|mando del aire|faro (izquierdo|derecho))$/i, 'enchufe'], [/^bobina cilindro/i, 'bobina'], [/^computador/i, 'computador'], [/^perilla del ventilador/i, 'boton'], [/^enchufe del escáner/i, 'obd']]) if (r.test(n)) return f;
  if (/^M02-[LW]/.test(c)) return 'palanca';
  if (/^M02-R/.test(c)) return 'botonvol';
  if (/^M1[45]/.test(c) || /chapa de contacto|chapa \(pos/i.test(n)) return 'chapa';
  if (/^(M22|M21|M11|M23|M16|F33)/.test(c)) return 'boton';
  if (/^(D03L|D11|D31|D41|D06)/.test(c)) return 'botonera';
  if (/^F0[5-8]|^M27|^E151|^F12/.test(c)) return 'contacto';
  if (/^(F19|F38)/.test(c)) return 'hebilla';
  if (/^E13[69]/.test(c)) return 'interpedal';
  if (/motor del vidrio/i.test(n)) return 'motorvidrio';
  if (/^(D08|D12|D18|D38|D48|R01|F31)/.test(c)) return 'cerradura';
  if (/bomba de combustible|flotador/i.test(n)) return 'bomba';
  if (/bomba del lavador/i.test(n)) return 'lavador';
  if (/ventilador/i.test(n)) return 'ventilador';
  if (/parlante/i.test(n)) return 'parlante';
  if (/sirena|zumbador/i.test(n)) return 'sirena';
  if (t === 'bocina') return 'bocina';
  if (/inyector/i.test(n)) return 'inyector';
  if (/compresor/i.test(n)) return 'embrague';
  if (t === 'solenoide') return 'valvula';
  if (t === 'sonda_o2') return 'sonda';
  if (/^sensor_(hall|inductivo|rueda)$/.test(t)) return 'captor';
  if (t === 'sensor_picado') return 'picado';
  if (/^sensor_temperatura$/.test(t) || /presión (de|del) (aceite|A\/C)|marcha atrás/i.test(n)) return 'rosca';
  if (/^E144/.test(c)) return 'pedal'; if (/^E122/.test(c)) return 'mariposa'; if (/^E125|líquido de frenos/.test(c + n)) return 'map';
  if (/^R11/.test(c)) return 'parking';
  if (/^E100/.test(c)) return 'computador';
  if (/^(M02-D|M40|F39|F40)/.test(c)) return 'airbag';
  if (/^(M01|M05|M07|M46|M39|F29|R08|E117|E13[23])/.test(c)) return 'enchufe';
  if (t === 'modulo' && !/reloj|micrófono|antena|perilla/i.test(n)) return 'modulo';
  return 'enchufe';
}

export function pieza3d(k) {
  const g = new T.Group(), M = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .5, metalness: .08, ...o });
  const en = (o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, p = g) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); p.add(o); return o; };
  const caja = (a, b, c, col, x, y, z, r = .003, o) => en(new T.Mesh(new T.RoundedBoxGeometry(a, b, c, 2, Math.min(r, a / 2.1, b / 2.1, c / 2.1)), M(col, o)), x, y, z);
  const cil = (r0, r1, h, col, x, y, z, eje = 'y', o, n = 22) => en(new T.Mesh(new T.CylinderGeometry(r0, r1, h, n), M(col, o)), x, y, z, eje === 'z' ? Q : 0, 0, eje === 'x' ? -Q : 0); // r0 queda hacia el lado positivo del eje
  const toro = (r, t, col, x, y, z, eje = 'x', o) => en(new T.Mesh(new T.TorusGeometry(r, t, 8, 28), M(col, o)), x, y, z, eje === 'y' ? Q : 0, eje === 'x' ? Q : 0, 0);
  // enchufe: carcasa con su escalón, el seguro arriba y la goma por donde salen los cables
  const np = Math.max(2, Object.keys(k.pin || {}).length || 2), enchufe = (x, y, z, col = NEGRO, w = Math.min(.06, .014 + .005 * np)) => { caja(.024, .019, w, col, x, y, z); caja(.012, .023, w + .005, col, x - .008, y, z); caja(.016, .005, Math.min(.012, w * .5), '#8a9096', x + .003, y + .012, z, .001); caja(.012, .013, w * .78, '#17181a', x + .017, y, z, .004); };
  const num = (s, col, w, h, fondo) => { const c = document.createElement('canvas'); c.width = 96; c.height = Math.round(96 * h / w); const x = c.getContext('2d'); x.fillStyle = fondo; x.fillRect(0, 0, 96, c.height); x.fillStyle = col; x.font = `700 ${Math.min(c.height * .8, String(s).length > 2 ? 40 : 60)}px Saira, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 48, c.height * .54); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return new T.Mesh(new T.BoxGeometry(w, h, .0012), new T.MeshStandardMaterial({ map: t, roughness: .5 })); };
  const f = formaDe(k);
  switch (f) {
    case 'fusible': { // puesto en su casillero: se ve la cabeza de color con el amperaje
      const grande = k.amperes >= 40, a = grande ? .034 : .026, col = AMP[k.amperes] || '#d32f2f', s = String(k.amperes ?? '').replace('.', ','); caja(a + .008, .008, .020, '#101113', 0, -.004, 0, .002); caja(a, .022, .012, col, 0, .008, 0, .003); caja(a * .55, .004, .008, col, 0, .020, 0, .001);
      if (s) for (const z of [-1, 1]) en(num(s, /^(20|25)$/.test(s) ? '#161614' : '#fff', a * .8, .013, col), 0, .010, z * .0062, 0, z < 0 ? Math.PI : 0); en(num(s, /^(20|25)$/.test(s) ? '#161614' : '#fff', a * .72, .0085, col), 0, .0222, 0, -Q); break; }
    case 'rele': caja(.040, .006, .040, '#101113', 0, -.004, 0, .002); caja(.033, .038, .033, '#1c1d20', 0, .017, 0, .003); caja(.028, .001, .028, '#5a5e63', 0, .0365, 0, .0004); break;
    case 'masa': cil(.0055, .0055, .010, METAL, 0, .006, 0, 'y', metal, 6); toro(.0095, .0032, PIN, 0, 0, 0, 'y', metal); caja(.020, .003, .008, PIN, .018, 0, 0, .001, metal); cil(.0045, .0045, .022, '#17181a', .036, 0, 0, 'x'); break;
    case 'ampolleta': { const b = cil(.0065, .008, .030, '#ffe9a8', .020, 0, 0, 'x', { emissive: '#ffb300', emissiveIntensity: .9 }); b.name = 'luz'; en(new T.Mesh(new T.SphereGeometry(.0066, 14, 10), b.material), .035); cil(.010, .010, .010, PIN, .001, 0, 0, 'x', metal); cil(.017, .017, .003, PIN, -.005, 0, 0, 'x', metal); caja(.018, .018, .022, NEGRO, -.016); break; }
    case 'plafon': { const b = caja(.010, .018, .040, '#ffe9a8', .004, 0, 0, .004, { emissive: '#ffb300', emissiveIntensity: .9 }); b.name = 'luz'; caja(.010, .024, .050, NEGRO, -.005, 0, 0, .004); break; }
    case 'testigo': { const b = en(new T.Mesh(new T.SphereGeometry(.007, 14, 10), M('#ffe9a8', { emissive: '#ffb300', emissiveIntensity: .9 }))); b.name = 'luz'; break; }
    case 'palanca': { // la palanca sale de la columna hacia afuera; su enchufe queda bajo la tapa
      const s = k.conector ? /-L/.test(k.conector) ? -1 : 1 : /limpia|intermitente|lavador/i.test(k.nombre) ? 1 : -1; cil(.0065, .0085, .105, '#1a1b1d', .004, .004, s * .070, 'z'); cil(.0115, .0115, .034, '#26282b', .004, .004, s * .128, 'z'); cil(.0118, .0118, .003, '#d9dbd8', .004, .004, s * .116, 'z'); caja(.045, .036, .036, NEGRO, 0, 0, 0, .006); enchufe(-.010, -.024, 0); break; }
    case 'botonvol': caja(.010, .030, .040, NEGRO, 0, 0, 0, .004); for (const y of [-.007, .007]) for (const z of [-.010, .010]) caja(.004, .010, .015, GRIS, .006, y, z, .002); break;
    case 'chapa': cil(.017, .017, .040, GRIS, -.012, 0, 0, 'x', metal); cil(.014, .014, .004, PIN, .010, 0, 0, 'x', metal); caja(.002, .013, .003, '#101113', .0125); enchufe(-.030, -.012, 0); break;
    case 'boton': if (/^M2[12]/.test(k.conector || '')) { caja(.012, .016, .028, NEGRO, -.034, -.006, 0, .004); break; } caja(.012, .026, .032, NEGRO, 0, 0, 0, .004); cil(.010, .010, .008, GRIS, .008, 0, 0, 'x'); break;
    case 'botonera': caja(.026, .012, .090, NEGRO, 0, 0, 0, .004); for (let i = 0, n = /^D0/.test(k.conector || '') || /^(botonera|consola:)/i.test(k.nombre) ? 4 : 1; i < n; i++) { const b = caja(.017, .009, .015, GRIS, .002, .008, n > 1 ? -.030 + i * .020 : 0, .003); b.rotation.z = .25; } enchufe(-.004, -.015, .020); break;
    case 'contacto': caja(.008, .026, .020, GRIS, -.004, 0, 0, .003); cil(.0055, .0055, .016, '#17181a', .007, 0, 0, 'x'); cil(.0035, .0035, .008, PIN, .018, 0, 0, 'x', metal); break;
    case 'hebilla': caja(.022, .048, .030, NEGRO, 0, .010, 0, .005); caja(.018, .006, .022, '#c62828', 0, .036, 0, .002); cil(.004, .004, .040, '#17181a', 0, -.030, 0); break;
    case 'interpedal': cil(.010, .010, .030, NEGRO, 0, 0, 0, 'x'); cil(.0035, .0035, .016, '#d9dbd8', -.022, 0, 0, 'x'); toro(.0115, .002, METAL, -.008, 0, 0, 'x', metal); enchufe(.024, 0, 0); break;
    case 'motorvidrio': cil(.034, .034, .016, GRIS, 0, 0, 0, 'x'); cil(.012, .012, .010, METAL, .010, 0, 0, 'x', metal); cil(.017, .017, .075, METAL, 0, .020, .052, 'z', metal); enchufe(.010, .030, .010); break;
    case 'cerradura': caja(.022, .070, .045, METAL, 0, 0, 0, .005, metal); caja(.006, .030, .014, '#17181a', .011, .004, -.010, .002); caja(.024, .050, .030, NEGRO, .002, -.030, .012, .005); enchufe(.014, -.050, .012); break;
    case 'bomba': cil(.030, .030, .090, '#d9dbd8', 0, -.050, 0); cil(.052, .052, .007, NEGRO); toro(.052, .004, METAL, 0, .001, 0, 'y', metal); cil(.005, .005, .030, NEGRO, -.030, .012, 0, 'x'); enchufe(.010, .014, 0); break;
    case 'lavador': cil(.013, .013, .045, NEGRO); cil(.005, .005, .014, NEGRO, .014, -.014, 0, 'x'); enchufe(.004, .030, 0); break;
    case 'ventilador': if (k.tipo === 'motor') { cil(.040, .040, .036, NEGRO, 0, 0, 0, 'x'); cil(.030, .030, .006, GRIS, .020, 0, 0, 'x'); cil(.007, .007, .014, METAL, .024, 0, 0, 'x', metal); } else { caja(.012, .024, .036, NEGRO); for (const y of [-.006, 0, .006]) toro(.006, .0012, METAL, .008, y, 0, 'x', metal); } enchufe(0, -.046, .020); break;
    case 'parlante': cil(.070, .055, .012, NEGRO, 0, 0, 0, 'x'); toro(.058, .006, '#17181a', .007, 0, 0, 'x'); cil(.050, .018, .014, GRIS, 0, 0, 0, 'x'); en(new T.Mesh(new T.SphereGeometry(.016, 16, 10), M(NEGRO)), .004); cil(.028, .028, .022, METAL, -.024, 0, 0, 'x', metal); break;
    case 'sirena': cil(.034, .024, .030, NEGRO, .010, 0, 0, 'x'); cil(.026, .026, .004, '#101113', .026, 0, 0, 'x'); cil(.026, .026, .030, NEGRO, -.016, 0, 0, 'x'); caja(.006, .012, .080, METAL, -.034, 0, 0, .002, metal); enchufe(-.010, -.034, 0); break;
    case 'bocina': cil(.042, .042, .014, '#17181a', 0, 0, 0, 'x'); cil(.030, .036, .010, GRIS, .012, 0, 0, 'x'); toro(.041, .003, METAL, .004, 0, 0, 'x', metal); caja(.004, .060, .014, METAL, -.010, .040, 0, .001, metal); enchufe(-.020, -.004, 0); break;
    case 'inyector': cil(.0085, .0085, .022, NEGRO, 0, .010, 0); cil(.006, .006, .016, METAL, 0, .028, 0, 'y', metal); toro(.0068, .0022, '#17181a', 0, .037, 0, 'y'); cil(.0065, .005, .026, METAL, 0, -.012, 0, 'y', metal); enchufe(.018, .012, 0, NEGRO, .020); break;
    case 'embrague': cil(.050, .050, .014, GRIS, 0, 0, 0, 'z', metal); toro(.040, .004, '#17181a', 0, 0, .008, 'z'); cil(.018, .018, .020, METAL, 0, 0, .004, 'z', metal); enchufe(.020, .050, 0); break;
    case 'valvula': cil(.013, .013, .032, NEGRO, 0, .010, 0); cil(.008, .008, .022, METAL, 0, -.016, 0, 'y', metal); caja(.012, .004, .030, METAL, 0, -.006, .008, .001, metal); enchufe(.020, .018, 0, NEGRO, .020); break;
    case 'sonda': cil(.011, .011, .010, METAL, 0, 0, 0, 'y', metal, 6); cil(.008, .008, .026, METAL, 0, .018, 0, 'y', metal); cil(.007, .007, .020, '#8b6b46', 0, -.014, 0, 'y', metal); cil(.006, .008, .016, '#17181a', 0, .038, 0); enchufe(.004, .060, 0); break;
    case 'captor': cil(.0085, .0085, .030, NEGRO, -.014, 0, 0, 'x'); cil(.006, .006, .006, METAL, -.032, 0, 0, 'x', metal); caja(.006, .014, .036, NEGRO, .002, 0, .008, .002); cil(.0055, .0055, .008, METAL, .004, 0, .019, 'x', metal, 6); enchufe(.018, .002, 0, NEGRO, .020); break;
    case 'picado': cil(.016, .016, .016, NEGRO); cil(.006, .006, .024, METAL, 0, .004, 0, 'y', metal, 6); enchufe(.026, 0, 0, NEGRO, .020); break;
    case 'rosca': cil(.011, .011, .009, '#b08a4a', 0, 0, 0, 'y', metal, 6); cil(.0065, .0065, .018, '#b08a4a', 0, -.013, 0, 'y', metal); enchufe(.002, .018, 0, NEGRO, .020); break;
    case 'map': caja(.024, .020, .044, NEGRO, 0, 0, 0, .004); cil(.006, .006, .020, NEGRO, 0, -.018, -.008); cil(.0055, .0055, .006, METAL, 0, .012, .016, 'y', metal, 6); enchufe(.022, .002, -.004); break;
    case 'mariposa': cil(.036, .036, .026, METAL, 0, 0, 0, 'x', metal); cil(.029, .029, .028, '#101113', .0005, 0, 0, 'x'); { const p = cil(.028, .028, .002, '#b08a4a', .010, 0, 0, 'x', metal); p.rotation.z = -Q + .35; } caja(.036, .062, .026, NEGRO, 0, 0, .044, .006); enchufe(.022, -.012, .046); break;
    case 'pedal': caja(.030, .056, .040, NEGRO, 0, .010, 0, .006); { const b = caja(.010, .110, .012, NEGRO, .016, -.050, 0, .003); b.rotation.z = .25; } caja(.008, .060, .036, '#17181a', .032, -.110, 0, .003).rotation.z = .3; enchufe(.004, .044, 0); break;
    case 'parking': cil(.012, .012, .010, METAL, .004, 0, 0, 'x'); cil(.010, .010, .018, NEGRO, -.008, 0, 0, 'x'); enchufe(-.022, 0, 0, NEGRO, .020); break;
    case 'computador': caja(.030, .070, .105, NEGRO, .004, 0, 0, .006); caja(.012, .080, .115, '#3a3d42', -.012, 0, 0, .004); caja(.010, .012, .100, '#8a9096', .020, .026, 0, .003); for (let i = -2; i < 3; i++) caja(.002, .044, .010, '#17181a', .0195, -.010, i * .018, .0005); break; // el enchufe grande, con su palanca
    case 'airbag': caja(.022, .026, .036, '#e2b400', 0, 0, 0, .004); caja(.012, .014, .028, '#17181a', .016, 0, 0, .003); break; // el sistema de airbag lleva enchufes amarillos
    case 'modulo': caja(.030, .075, .110, '#34373c', -.012, 0, 0, .006); for (const z of [-.036, -.018, 0, .018, .036]) caja(.003, .060, .004, GRIS, .004, .004, z, .001); caja(.004, .012, .128, METAL, -.024, -.026, 0, .001, metal); enchufe(.012, -.022, 0, '#d9dbd8', .056); break;
    case 'obd': { const s = [[-.024, .010], [.024, .010], [.019, -.010], [-.019, -.010]]; caja(.018, .026, .056, NEGRO, -.006, 0, 0, .004); for (let i = 0; i < 4; i++) { const [a, b] = s[i], [c, d] = s[(i + 1) % 4], h = Math.hypot(c - a, d - b), o = caja(.010, .003, h, '#17181a', .006, (b + d) / 2, (a + c) / 2, .001); o.rotation.x = -Math.atan2(d - b, c - a); } for (const y of [-.004, .004]) for (let i = 0; i < 8; i++) caja(.004, .0024, .0022, '#d8b25a', .004, y, -.0145 + i * .0042, .0004, metal); break; }
    case 'motor_limpia': cil(.024, .024, .075, NEGRO, 0, 0, .046, 'z'); caja(.050, .050, .044, METAL, 0, 0, -.012, .010, metal); cil(.006, .006, .030, METAL, .030, 0, -.012, 'x', metal); enchufe(.010, .036, -.010); break;
    case 'alternador': cil(.056, .056, .050, METAL, 0, 0, 0, 'z', metal); for (const z of [-.014, 0, .014]) toro(.0565, .0022, GRIS, 0, 0, z, 'z'); cil(.024, .024, .024, GRIS, 0, 0, .040, 'z', metal); cil(.005, .005, .020, '#b08a4a', .030, .030, -.032, 'z', metal, 6); enchufe(.020, .050, -.016); break;
    case 'motor_partida': cil(.034, .034, .100, NEGRO, 0, 0, 0, 'z'); cil(.030, .026, .040, METAL, 0, 0, .068, 'z', metal); cil(.018, .018, .064, METAL, .012, .050, .010, 'z', metal); for (const x of [.004, .020]) cil(.0045, .0045, .014, '#b08a4a', x, .050, -.028, 'z', metal, 6); break; // con su solenoide arriba
    case 'bobina': caja(.030, .026, .034, NEGRO, 0, 0, 0, .005); cil(.010, .012, .060, '#17181a', 0, -.040, 0); cil(.0055, .0055, .008, METAL, -.020, .004, 0, 'y', metal, 6); enchufe(.024, .002, 0, NEGRO, .022); break; // una por cilindro, metida en la bujía
    case 'bobina_doble': caja(.034, .044, .110, NEGRO, 0, 0, 0, .006); for (const z of [-.040, -.014, .014, .040]) cil(.008, .010, .018, GRIS, .006, .030, z); caja(.020, .034, .116, METAL, -.010, -.004, 0, .002, metal); enchufe(.028, -.004, 0); break;
    case 'toma': cil(.016, .016, .006, NEGRO, .004, 0, 0, 'x'); cil(.0115, .0115, .034, METAL, -.010, 0, 0, 'x', metal); cil(.0100, .0100, .002, '#101113', .0075, 0, 0, 'x'); toro(.014, .002, GRIS, .007, 0, 0, 'x'); break;
    case 'bateria': break; // ya está dibujada en el auto
    default: enchufe(0, 0, 0);
  }
  g.userData.forma = f; return g;
}
