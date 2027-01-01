// Valida la base de conocimiento y genera CONOCIMIENTO.md para revisarla.
// Uso: node taller-electrico/conocimiento/verificar.mjs
import { puestoDe, PLANOS } from './autos/cajas.js';
import ONDAS_SAIL from './autos/sail-ondas.js';
import ONDAS_ACCENT from './autos/accent-rb-ondas.js';
import { writeFileSync, readFileSync } from 'node:fs';
import { NIVELES, CONFIANZAS } from './formato.js';
import * as N from './normas.js';
import { COMPONENTES, CATEGORIAS } from './componentes.js';
import { PRUEBAS, CARGA_BATERIA, VALORES_REFERENCIA } from './mediciones.js';
import { CIRCUITOS } from './circuitos.js';
import { AUTOS, fallaDeCodigo } from './autos.js';
import { desempacar } from './empaque.js';
import { FACIL } from './autos/grand-i10-fusibles.js';
import { MARCAS, MARCAS_NOTA } from './marcas.js';
import { MODELOS_TOP, ESTADOS_MANUAL, MODELOS_NOTA } from './modelos.js';

const errores = [];
const err = (m) => errores.push(m);

function revisarDato(d, donde) {
  if (!NIVELES.includes(d.nivel)) err(`${donde}: nivel inválido (${d.nivel})`);
  if (!CONFIANZAS.includes(d.confianza)) err(`${donde}: confianza inválida (${d.confianza})`);
  if (!d.fuente) err(`${donde}: sin fuente`);
}
function idsUnicos(lista, campo, donde) {
  const vistos = new Set();
  for (const x of lista) {
    if (vistos.has(x[campo])) err(`${donde}: ${campo} repetido (${x[campo]})`);
    vistos.add(x[campo]);
  }
}

// Lo que app.js importa al abrir debe estar en la precarga de index.html, y todo módulo usado, en la copia sin señal de sw.js.
{
  const raiz = new URL('../', import.meta.url), leer = p => readFileSync(new URL(p, raiz), 'utf8');
  const html = leer('index.html'), sw = leer('sw.js'), vistos = new Set(['js/app.js']), alAbrir = new Set(['js/app.js']);
  const seguir = (p, directo) => { for (const [, dinamico, q] of leer(p).matchAll(/(?:^import [^;]*?from |^import |(import\())'(\.[^']+\.js)'/gm)) {
    const r = new URL(q, new URL(p, raiz)).href.slice(raiz.href.length), abre = directo && !dinamico;
    if (vistos.has(r) && (!abre || alAbrir.has(r))) continue;
    vistos.add(r); if (abre) alAbrir.add(r); seguir(r, abre);
  } };
  seguir('js/app.js', true);
  for (const p of alAbrir) if (p !== 'js/app.js' && !html.includes(`modulepreload" href="${p}"`)) err(`index.html: falta la precarga de ${p}`);
  for (const [, p] of html.matchAll(/modulepreload" href="([^"]+)"/g)) if (!alAbrir.has(p)) err(`index.html: sobra la precarga de ${p}`);
  for (const p of vistos) if (!sw.includes(`'${p}'`)) err(`sw.js: falta ${p} en CORE`);
}

const listas = {
  'Bornes DIN': [N.BORNES_DIN, 'id'], 'Colores de cable': [N.COLORES_CABLE, 'id'],
  'Fusibles de cuchilla': [N.FUSIBLES_CUCHILLA, 'amperes'], 'Tipos de fusible': [N.TIPOS_FUSIBLE, 'id'],
  'Calibres AWG': [N.CALIBRES_AWG, 'awg'], 'OBD-II': [N.OBD2_PINES, 'pin'],
  'Componentes': [COMPONENTES, 'id'], 'Pruebas': [PRUEBAS, 'id'],
  'Valores de referencia': [VALORES_REFERENCIA, 'id'], 'Circuitos': [CIRCUITOS, 'id'],
};
for (const [nombre, [lista, campo]] of Object.entries(listas)) {
  idsUnicos(lista, campo, nombre);
  lista.forEach((d, i) => revisarDato(d, `${nombre}[${d[campo] ?? i}]`));
}
[N.COLORES_NOTA, N.SECCIONES_METRICAS, N.OBD2_NOTA, CARGA_BATERIA].forEach((d, i) => revisarDato(d, `nota ${i}`));

// Colores de fusible deben existir con hex válido; abreviaturas sin choques dentro de cada sistema.
for (const sis of ['iec', 'de', 'jp']) {
  const abr = N.COLORES_CABLE.map(c => c[sis]).filter(Boolean);
  if (new Set(abr).size !== abr.length) err(`Colores: abreviatura repetida en ${sis}`);
}
for (const x of [...N.COLORES_CABLE, ...N.FUSIBLES_CUCHILLA])
  if (!/^#[0-9a-f]{6}$/i.test(x.hex)) err(`hex inválido: ${x.hex}`);

for (const c of COMPONENTES) {
  if (!CATEGORIAS[c.categoria]) err(`Componente ${c.id}: categoría ${c.categoria}`);
  if (!c.comoProbar?.length) err(`Componente ${c.id}: sin cómo probar`);
}

// Circuitos: tipos y pines deben existir; cada componente debe estar conectado.
const catalogo = Object.fromEntries(COMPONENTES.map(c => [c.id, c]));
const pruebas = new Set(PRUEBAS.map(p => p.id));
for (const cir of [...CIRCUITOS, ...AUTOS.flatMap(a => a.circuitos)]) {
  const comps = Object.fromEntries(cir.componentes.map(c => [c.id, c]));
  for (const c of cir.componentes) if (!catalogo[c.tipo]) err(`${cir.id}: tipo desconocido ${c.tipo}`);
  const usados = new Set();
  for (const cx of cir.conexiones) {
    for (const extremo of [cx.desde, cx.hasta]) {
      const [cid, pin] = extremo.split('.');
      const comp = comps[cid];
      if (!comp) { err(`${cir.id}: componente inexistente en ${extremo}`); continue; }
      usados.add(cid);
      const pines = catalogo[comp.tipo]?.pines || [];
      if (comp.corto && pin !== 'masa' ? !comp.corto[pin] : cir.vivo?.mod?.[cid] && !comp.corto ? !/^(?:[A-D]|[A-Z]\d+-)?\d+$/.test(pin) && ![...cir.vivo.mod[cid].alim, cir.vivo.mod[cid].masa].includes(pin) && !comp.pin?.[pin] : !pines.includes(pin) && !(cir.real && comp.tipo === 'conmutador' && /^[3-6P]$/.test(pin))) err(`${cir.id}: pin "${pin}" no existe en ${comp.tipo} (${extremo})`);
    }
    if (!['potencia', 'mando', 'masa'].includes(cx.rol)) err(`${cir.id}: rol ${cx.rol}`);
  }
  for (const c of cir.componentes) if (!usados.has(c.id)) err(`${cir.id}: ${c.id} sin conexiones`);
  for (const p of cir.diagnostico) if (p.medir && !pruebas.has(p.medir.prueba)) err(`${cir.id}: prueba ${p.medir.prueba}`);
}

// Autos con pines propios: cada cable llega al pin del computador con el color que dice la lista de pines, los códigos apuntan a piezas que existen.
const FUS = desempacar(JSON.parse(readFileSync(new URL('../datos/fusibles.json', import.meta.url), 'utf8'))), tablaAuto = a => FUS.find(t => t.id === a.tabla).cajas.flatMap(c => c.fusibles);
FACIL.cajas.forEach((l, i) => { const fs = FUS.find(t => t.id === FACIL.tabla).cajas[i].fusibles; if (l.length !== fs.length) err(`fusibles del Grand i10, caja ${i + 1}: ${l.length} textos para ${fs.length} fusibles`); l.forEach(([pos], j) => { if (fs[j]?.pos !== pos) err(`fusibles del Grand i10, caja ${i + 1}, fila ${j + 1}: dice ${pos} y en la tabla va ${fs[j]?.pos}`); }); });
for (const [v, P] of Object.entries(PLANOS)) for (const [caja, b] of Object.entries(P)) for (const p of b.puestos) for (const q of b.puestos) if (p.num < q.num && p.x < q.x + q.w && q.x < p.x + p.w && p.y < q.y + q.h && q.y < p.y + p.h) err(`caja ${caja} ${v}: ${p.n} y ${q.n} se tapan`);
for (const a of AUTOS) {
  const circuitoPorId = id => a.circuitos.find(c => c.id === id) || CIRCUITOS.find(c => c.id === id);
  if (a.anio?.id === '2013' && a.circuitos.some(c => c.conexiones.some(x => x.cod && !x.resp))) err(`${a.slug} ${a.id}: un cable no dice con qué está respaldado`);
  if (a.anio && a.circuitos.some(c => !c.estado?.txt)) err(`${a.slug} ${a.id} ${a.anio.id}: un circuito no dice si está confirmado para esos años`);
  // cada fusible de un circuito tiene su puesto en la caja de su versión, con los mismos amperes
  for (const mod of [false, true]) for (const c of a.circuitos) if (a.slug === 'hyundai-grand-i10') for (const k of c.componentes) if (k.tipo === 'fusible' && !/^Sobre la batería/.test(k.ubicacion) || k.placa) { const p = puestoDe(a, c, k, mod); if (!p) err(`${c.id}: ${k.nombre} no tiene puesto en la caja`); else if (!p.rele && p.amp !== k.amperes && p.nombre !== 'PDM 2') err(`${c.id}: ${k.nombre} dice ${k.amperes} A y el puesto ${p.n} es de ${p.amp} A`); }
  if (a.slug === 'chevrolet-sail') for (const c of a.circuitos) for (const k of c.componentes) if (k.tipo === 'fusible') { const p = puestoDe(a, c, k); if (!p) err(`${c.id}: el fusible ${k.codigo} no está en el dibujo de la caja`); else if (p.amp !== k.amperes) err(`${c.id}: ${k.codigo} es de ${k.amperes} A en el circuito y de ${p.amp} A en la caja`); }
  // osciloscopio: la punta existe y va a ese pin del computador, y el dibujo no se sale de lo medido ni de la pantalla
  for (const [cid, { señales }] of Object.entries({ 'chevrolet-sail': ONDAS_SAIL, 'hyundai-accent-verna': ONDAS_ACCENT }[a.slug] || {})) { const c = a.circuitos.find(x => x.id.replace(/^[^_]+_/, '') === cid); if (!c) { err(`onda ${cid}: no hay circuito`); continue; }
    for (const s of señales) { const cx = c.conexiones.find(x => x.desde === s.ref || x.hasta === s.ref); if (!cx) err(`onda ${cid}: ${s.ref} no está en el circuito`); else if (!s.donde && !s.pin.split(' y ').some(p => [cx.desde, cx.hasta].includes('ecu.' + p))) err(`onda ${cid}: ${s.ref} no llega al pin ${s.pin}`);
      for (const e of s.estados) for (let i = 0; i <= 2000; i++) { const x = i / 2001, v = s.f(x * (e.ms || 1000), e, x); if (!(v >= Math.max(s.v[0], (e.min ?? 0) - 30 * (cid === 'encendido')) - .01 && v <= e.max + .01)) { err(`onda ${cid}, ${e.txt}: ${v} V fuera de lo medido`); break; } } } }
  for (const c of a.circuitos) {
    for (const x of c.conexiones) for (const r of [x.desde, x.hasta]) if (r.startsWith('ecu.')) {
      const p = a.pines[r.slice(4)], otro = r === x.desde ? x.hasta : x.desde, k = c.componentes.find(q => q.id === otro.split('.')[0]);
      if (!p) err(`${c.id}: el pin ${r} no está en la lista`);
      else if (a.sinColor) { const n = k.pin?.[otro.slice(otro.indexOf('.') + 1)]; if (x.cod || p[0]) err(`${c.id}: ${r} lleva color y en este motor no se conoce`); if (n && !/dos sensores/.test(p[2]) && !p[2].toLowerCase().includes(`${k.nombre.toLowerCase().replace(', pista', '')}, pin ${n}`) && !['g3la_5v'].includes(c.id)) err(`${c.id}: ${r} va a "${p[2]}" en la lista y a ${k.nombre} pin ${n} en el circuito`); }
      else if (!x.cod && JSON.stringify(c).includes('no da los colores')); // el circuito mismo avisa que ese color no se conoce
      else if (p[0] !== x.cod && !((a.id === '1.0' || a.anio?.id === '2013') && r === 'ecu.86' && x.cod === 'Br/B')) err(`${c.id}: ${r} es ${p[0]} en la lista y ${x.cod} en el cable`);
      else if (k.conector) { const n = otro.slice(otro.indexOf('.') + 1), pin = c.vivo.mod?.[k.id] ? n : k.pin[n]; if (!p[2].includes(k.conector) || pin && !p[2].includes(`${k.conector} pin ${pin}`)) err(`${c.id}: ${r} va a "${p[2]}" en la lista y a ${k.conector} pin ${pin} en el circuito`); }
    }
    // cada fusible existe en la tabla de este auto con ese amperaje
    for (const k of c.componentes) if (k.tipo === 'fusible' && !k.delEsquema) { const { pos, amp, usa } = k.reales[0], n = tablaAuto(a).filter(f => f.pos === pos && f.amp === amp && (!usa || f.circ.includes(usa))).length; if (n !== 1) err(`${c.id}: el fusible ${pos} ${amp} A aparece ${n} veces en ${a.tabla}`); }
    for (const k of [...Object.keys(c.donde), ...c.vivo.controles.flatMap(x => [x.comp, x.abre]).filter(Boolean)]) if (k !== 'ecu' && k !== 'masa' && !c.componentes.some(x => x.id === k)) err(`${c.id}: ${k} no es una pieza`);
    // si se conoce la cara de un enchufe, cada pin que usa la pieza está en ella
    for (const k of c.componentes) for (const n of Object.values(k.pin || {})) { const [, e, m] = /^([A-Z]\d+)-(\d+)$/.exec(n) || [0, k.conector, n], f = a.enchufes?.[e]; if (f && !f.filas.flat().includes(m)) err(`${c.id}: el enchufe ${e} no tiene el pin ${m}`); }
    for (const p of c.diagnostico) if (p.ver && !c.conexiones.some(x => x.desde === p.ver || x.hasta === p.ver)) err(`${c.id}: el paso "${p.paso}" apunta a ${p.ver}`);
  }
  // sin colores conocidos no puede quedar un color ni un conector del otro motor en los textos
  if (a.sinColor) for (const t of [...a.circuitos.flatMap(c => [c.desc, ...c.variantes, ...c.componentes.map(k => k.nombre), ...c.diagnostico.flatMap(d => [d.medir.punto, d.esperado, d.siNo])]), ...Object.values(a.codigos).map(q => q.txt), ...Object.values(a.pines).flatMap(p => [p[1], p[2]])])
    if (/(^|[^a-zé])(negr[oa]|blanc[oa]|roj[oa]|verde|azul|amarill[oa]|café|gris|naranj[oa]|rosad[oa])([^a-z]|$)|\b[EFGM][EF]?\d{2,3}\b/i.test(t)) err(`${a.slug} ${a.id}: "${t}" nombra un color o conector`);
  for (const [n, p] of Object.entries(a.pines)) if (p[3] && !circuitoPorId(p[3])) err(`${a.slug}: pin ${n} apunta a ${p[3]}`);
  for (const [cod, q] of Object.entries(a.codigos)) {
    const c = circuitoPorId(q.circ);
    if (!c?.conexiones.some(x => x.desde === q.ref || x.hasta === q.ref)) err(`${a.slug} ${cod}: ${q.circ} no tiene ${q.ref}`);
    else if (q.falla && !fallaDeCodigo(c, q)) err(`${a.slug} ${cod}: falla sin cable`);
  }
  for (const id of [...Object.keys(a.reemplaza), ...Object.values(a.reemplaza)]) if (!circuitoPorId(id)) err(`${a.slug}: circuito ${id}`);
}

const idsMarca = new Set();
for (const m of MARCAS) {
  if (idsMarca.has(m.id)) err(`marca repetida: ${m.id}`); idsMarca.add(m.id);
  if (!CONFIANZAS.includes(m.confianza)) err(`${m.id}: confianza`);
  if (!m.refs?.length) err(`${m.id}: sin fuente (refs)`);
  if (!/^https:\/\//.test(m.manualPropietario?.url || '')) err(`${m.id}: url del manual`);
}

const vistos = new Set();
for (const m of MODELOS_TOP) {
  const k = `${m.marca}|${m.modelo}`;
  if (vistos.has(k)) err(`modelo repetido: ${k}`); vistos.add(k);
  if (!ESTADOS_MANUAL[m.manual.estado]) err(`${k}: estado de manual ${m.manual.estado}`);
  if (m.manual.estado !== 'no_hallado' && !/^https:\/\//.test(m.manual.url || '')) err(`${k}: falta url del manual`);
  if (m.anios.some(a => ![2019, 2021, 2024, 2025].includes(a))) err(`${k}: años de ranking`);
}
const TOP50 = MODELOS_TOP.filter(m => m.anios.length); // los demás se agregaron por tener manual con tabla
if (TOP50.length !== 50) err(`se esperaban 50 modelos del ranking y hay ${TOP50.length}`);

if (errores.length) {
  console.error(`✗ ${errores.length} error(es):\n` + errores.join('\n'));
  process.exit(1);
}

// ---- Documento para revisión humana ----
const marca = (d) => d.confianza === 'verificar' ? ' ⚠️ *verificar*' : '';
const L = [];
L.push('# Base de conocimiento — Taller Eléctrico', '',
  'Generado por `verificar.mjs`; no editar a mano. Solo conocimiento general y normas públicas: nada copiado de manuales de fábrica.',
  'Los datos marcados ⚠️ *verificar* son reglas prácticas que conviene confirmar.', '');
L.push('## Bornes DIN 72552', '', '| Borne | Nombre | Descripción |', '|---|---|---|');
for (const b of N.BORNES_DIN) L.push(`| ${b.id} | ${b.nombre}${marca(b)} | ${b.desc}${b.nota ? ' ' + b.nota : ''} |`);
L.push('', '## Colores de cable', '', '| Color | IEC | Alemán | Japonés |', '|---|---|---|---|');
for (const c of N.COLORES_CABLE) L.push(`| ${c.id} | ${c.iec ?? '—'} | ${c.de ?? '—'} | ${c.jp ?? '—'} |`);
L.push('', N.COLORES_NOTA.texto, '', '## Fusibles de cuchilla', '', '| Amperes | Color |', '|---|---|');
for (const f of N.FUSIBLES_CUCHILLA) L.push(`| ${String(f.amperes).replace('.', ',')} A | ${f.color} |`);
L.push('', '## Tipos de fusible', '');
for (const t of N.TIPOS_FUSIBLE) L.push(`- **${t.nombre}**${marca(t)}: ${t.desc}`);
L.push('', '## Calibres', '', '| AWG | mm² |', '|---|---|');
for (const c of N.CALIBRES_AWG) L.push(`| ${c.awg} | ${String(c.mm2).replace('.', ',')} |`);
L.push('', N.SECCIONES_METRICAS.nota, '', '## Conector OBD-II', '', '| Pin | Función |', '|---|---|');
for (const p of N.OBD2_PINES) L.push(`| ${p.pin} | ${p.funcion} |`);
L.push('', N.OBD2_NOTA.texto, '', '## Componentes', '');
for (const c of COMPONENTES) {
  L.push(`### ${c.nombre}${marca(c)}`, '', c.desc, '', '**Cómo probar:**');
  c.comoProbar.forEach(x => L.push(`- ${x}`));
  L.push('', '**Fallas típicas:** ' + c.fallasTipicas.join('; ') + '.');
  if (c.nota) L.push('', `*Nota:* ${c.nota}`);
  L.push('');
}
L.push('## Pruebas de medición', '');
for (const p of PRUEBAS) L.push(`### ${p.nombre}`, '', `- **Cómo:** ${p.comoSeHace}`, `- **Para qué:** ${p.paraQueSirve}`, `- **Cuidado:** ${p.cuidado}`, '');
L.push('## Carga de batería en reposo', '', '| Voltaje | Carga |', '|---|---|');
for (const f of CARGA_BATERIA.filas) L.push(`| ${f.voltios} V | ${f.carga} |`);
L.push('', CARGA_BATERIA.nota, '', '## Valores de referencia', '');
for (const v of VALORES_REFERENCIA) L.push(`- **${v.nombre}:** ${v.valor}${marca(v)}. ${v.nota}`);
L.push('', '## Circuitos tipo (referencia general, no de un modelo)', '');
for (const c of CIRCUITOS) {
  L.push(`### ${c.nombre}`, '', c.desc, '', '**Componentes:** ' + c.componentes.map(x => x.nombre).join(', ') + '.', '', '**Diagnóstico:**');
  c.diagnostico.forEach((p, i) => {
    // Minúscula inicial solo en palabras comunes ("Borne 30" -> "borne 30"), no en siglas ("B+", "CAN").
    const min = (s) => /^[A-ZÁÉÍÓÚ][a-záéíóúñ]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s;
    const m = p.medir ? ` Medir *${PRUEBAS.find(x => x.id === p.medir.prueba).nombre.toLowerCase()}* en ${min(p.medir.punto)} (${min(p.medir.condicion)}).` : '';
    L.push(`${i + 1}. ${p.paso}${m} Esperado: ${p.esperado.replace(/\.$/, '')}.${p.siNo ? ' Si no: ' + p.siNo : ''}`);
  });
  L.push('', '**Variantes:**');
  c.variantes.forEach(v => L.push(`- ${v}`));
  L.push('');
}
L.push('## Qué publica cada marca', '', 'Sitios de EE. UU.; en Chile el equipamiento puede cambiar. El manual del propietario trae las cajas de fusibles (circuito y amperaje), no colores de cable ni pines.', '', '| Marca | Manual del propietario (gratis) | Información de servicio |', '|---|---|---|');
for (const m of MARCAS) {
  const mp = m.manualPropietario;
  L.push(`| ${m.nombre}${marca(m)} | [enlace](${mp.url})${mp.desde ? ', desde ' + mp.desde : ''}${mp.cuenta ? ', con cuenta' : ''}. ${mp.nota} | ${m.servicio.nombre}: ${m.servicio.precio ?? m.servicio.nota} |`);
}
L.push('', MARCAS_NOTA.texto, '');
L.push('## Los 50 modelos para un taller fuera del sector oriente', '', 'Elegidos desde los rankings ANAC (2019, 2021, 2024, 2025), priorizando los que se repiten y los de trabajo. No hay datos públicos de parque por comuna y modelo.', '', '| Marca | Modelo | Segmento | Años en ranking | Manual del propietario |', '|---|---|---|---|---|');
for (const m of TOP50) {
  const man = m.manual.url ? `[${ESTADOS_MANUAL[m.manual.estado]}](${m.manual.url})` : ESTADOS_MANUAL[m.manual.estado];
  L.push(`| ${m.marca} | ${m.modelo} | ${m.segmento} | ${m.anios.join(', ')} | ${man}. ${m.manual.nota} |`);
}
const cuenta = {}; for (const m of TOP50) cuenta[m.manual.estado] = (cuenta[m.manual.estado] || 0) + 1;
L.push('', 'Resumen: ' + Object.entries(ESTADOS_MANUAL).map(([k, v]) => `${v}: ${cuenta[k] || 0}`).join(' · ') + '.', '', MODELOS_NOTA.texto, '');
writeFileSync(new URL('./CONOCIMIENTO.md', import.meta.url), L.join('\n'));

const total = Object.values(listas).reduce((s, [l]) => s + l.length, 0);
const aVerificar = Object.values(listas).flatMap(([l]) => l).filter(d => d.confianza === 'verificar').length;
console.log(`✓ Sin errores. ${total} datos (${aVerificar} marcados para verificar). CONOCIMIENTO.md generado.`);
