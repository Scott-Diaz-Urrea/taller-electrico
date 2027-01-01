// El viaje del mecánico por el auto en 3D: la cámara va pieza por pieza, dice qué medir y sigue según lo que se responda.
// Tres formas: revisar el auto (las pruebas del circuito), practicar con una falla escondida y pasear por el circuito.
import { estadoInicial, resolver, fallasDe, siguientePunto, sospechosas, nivel, cfgDe, baseDe, recorrido, noMedir } from '../conocimiento/simular.js';
import { pruebaDe } from '../conocimiento/mediciones.js';
import { muestra, nombreColor, colorEn, caraPieza, formaPieza } from './conector.js';
import { enFoto, recorte, pinEnFoto } from './foto-lugar.js';
import { pinturaDe } from './fotos-auto.js';
import { fichaPuesto, tieneCajas, conPuestos } from './caja.js';
import { PLANOS, puestoDe, versionDe } from '../conocimiento/autos/cajas.js';
import { conModulo } from '../conocimiento/autos.js';
import { lugarMasa } from '../conocimiento/autos/grand-i10-masas.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => (Math.abs(v) < .05 ? 0 : v).toFixed(1).replace('.', ',');
const LUGAR = { cajam: 'Caja de fusibles del motor', cajap: 'Caja de fusibles bajo el tablero, lado del conductor', bat: 'Vano motor, junto a la caja de fusibles', AMS: 'Sobre la batería, junto al borne positivo', E13: 'Apretado en el borne negativo de la batería', E03: 'Apretado en el borne negativo de la batería' };
const ZONA = { motor: 'Bajo el capó', conductor: 'Tablero, lado del conductor y consola', acompanante: 'Tablero, lado del acompañante', techo: 'Techo', pilares: 'Pilar de la puerta', puertas: 'Dentro de la puerta', abajo: 'Bajo el auto', atras: 'Parte trasera', frente: 'Frente del auto', rueda: 'Junto a la rueda' };
const partir = r => { const i = r.indexOf('.'); return [r.slice(0, i), r.slice(i + 1)]; };


// op.modelo: el auto en 3D (conocimiento/autos-3d.js). op.culpa: lo que acusa un código. op.ver: punto con que se parte.
export async function crearViaje(cont, c, op = {}) {
  op = { ...op, modelo: op.modelo.para?.(c) || op.modelo }; // el sedán lleva su propia carrocería
  const lugarDe = s => (/^(caja[mp]|bat)$/.test(s.cod) && op.modelo.propio?.[s.cod]) || LUGAR[s.cod] || lugarMasa(s.cod, c).replace(/^./, x => x.toUpperCase()) || op.modelo.propio?.[s.cod] || ZONA[s.zona];
  const { sitioDe } = op.modelo, modulo = !!op.a && conModulo(op.a.slug), conCaja = tieneCajas(op.a), plano = conCaja && PLANOS[versionDe(op.a, c, modulo)], cajas = plano && !plano.motor.fijos ? plano : null; // con `fijos` no se sabe hacia dónde mira la tapa: el fusible se marca en el dibujo, no en el 3D
  const comp = Object.fromEntries(c.componentes.map(k => [k.id, k])), masa = c.componentes.find(k => k.tipo === 'masa')?.id;
  cont.className = 'vj'; cont.innerHTML = `<div class="vj-escena"><div class="vj-3d"></div><div class="vj-nom" hidden></div><button type="button" class="vj-lupa" hidden aria-label="Agrandar el enchufe"><span></span></button>
      <div class="vj-bot" role="group" aria-label="Vista"><button type="button" data-v="rayos" aria-pressed="true">Por dentro</button><button type="button" data-v="todo">Auto completo</button><button type="button" data-v="mas" aria-label="Acercar">+</button><button type="button" data-v="menos" aria-label="Alejar">−</button></div></div>
    <div class="vj-hoja"><div class="vj-modos" role="group" aria-label="Qué quieres hacer">${[['auto', 'Revisar'], ['practica', 'Practicar'], ['paseo', 'Conocer']].map(([k, t]) => `<button type="button" data-modo="${k}">${t}</button>`).join('')}</div><div class="vj-paso" aria-live="polite"></div></div>
    <details class="vj-dib" ${innerWidth >= 1000 ? 'open' : ''}><summary>El mismo punto en el diagrama</summary><div></div></details>`;
  const hoja = cont.querySelector('.vj-paso'), nom = cont.querySelector('.vj-nom');
  let E3; try { E3 = await import('./auto3d.js'); } catch { hoja.innerHTML = '<p class="aviso">No se pudo cargar el auto en 3D. Revisa la conexión y vuelve a entrar.</p>'; return { soltar() {} }; }
  let A; try { A = E3.crearAuto3d(cont.querySelector('.vj-3d'), { modelo: op.modelo, cajas, cilindros: /^g3/.test(c.id) ? 3 : 4, nuevo: op.a?.anio?.id === '2018', pintura: op.a && pinturaDe(op.a), tocar, dentro: si => cont.querySelector('[data-v=rayos]').setAttribute('aria-pressed', si), cuadro: p => { if (!p || nom.dataset.no) { nom.hidden = true; return; } nom.hidden = false; const e = cont.querySelector('.vj-escena'), w = nom.offsetWidth / 2 + 6; nom.style.transform = `translate(${Math.max(w, Math.min(e.clientWidth - w, p[0]))}px, ${Math.max(46, p[1] - 26)}px) translate(-50%, -100%)`; } }); } catch { hoja.innerHTML = '<p class="aviso">Este equipo no puede mostrar gráficos en 3D. Usa el dibujo del circuito: tiene las mismas pruebas.</p>'; return { soltar() {} }; }

  // ---- piezas y cables del circuito ----
  const sitios = c.componentes.map(k => ({ id: k.id, k, sitio: sitioDe(c, k), puesto: cajas && puestoDe(op.a, c, k, modulo) }));
  // cada cable a masa llega a su propio punto: una pieza por cada uno (masa@GE104)
  if (masa) for (const g of new Set(c.conexiones.map(x => x.tierra).filter(Boolean))) { const k = { ...comp[masa], nombre: 'Masa ' + g }; sitios.push({ id: `${masa}@${g}`, k, sitio: sitioDe(c, k, g) }); }
  const hilos = c.conexiones.map((x, i) => ({ de: partir(x.desde)[0], a: x.tierra ? `${masa}@${x.tierra}` : partir(x.hasta)[0], color: x.color, rol: x.rol, i })).filter(h => comp[h.de] && comp[h.a.split('@')[0]] && !c.conexiones[h.i].cuerpo); A.poner(sitios, hilos);
  // la masa se muestra en el punto que nombra la prueba (GE102, GF01…)
  const llevaMasa = t => { const x = sitios.find(s => s.id === masa); if (!x) return; const s = sitioDe(c, x.k, t); if (s.cod !== x.sitio.cod) { x.sitio = s; A.poner(sitios, hilos); } }, enMasa = () => sitios.find(s => s.id === masa)?.sitio.cod, nomDe = k => k.tipo === 'masa' && c.conexiones.some(x => x.tierra === enMasa()) ? 'Masa ' + enMasa() : k.nombre;
  const pinDe = r => { const [k, p] = partir(r); return comp[k]?.pin?.[p] || (comp[k]?.tipo !== 'conmutador' && /^(?:[A-D]|[A-Z]\d+-)?\d+$/.test(p) ? p : ''); };
  const cableDe = r => { if (partir(r)[0] === masa) { const i = c.conexiones.findIndex(x => x.tierra && x.tierra === enMasa()); if (i >= 0) return i; } const i = c.conexiones.findIndex(x => x.color && (x.desde === r || x.hasta === r)), j = i < 0 ? c.conexiones.findIndex(x => x.desde === r || x.hasta === r) : i; return j < 0 ? null : j; };
  const nombrePunto = r => { const k = comp[partir(r)[0]], p = pinDe(r); return `${k?.nombre || ''}${p ? ', pin ' + p : ''}`; };
  const ficha = r => { const [id] = partir(r), k = comp[id], s = sitios.find(x => x.id === id).sitio, i = cableDe(r), x = i !== null && c.conexiones[i], fp = conCaja ? fichaPuesto(op.a, c, k, modulo, st.caja) : null;
    return `<p class="vj-lugar">${esc(lugarDe(s))}${fp ? `. ${esc(fp.txt)}${fp.tapa ? `. En la tapa dice ${esc(fp.tapa)}` : ''}` : ''}</p>${fp?.viene ? `<p class="vj-lugar">${esc(fp.viene)}</p>` : ''}<div class="vj-datos">${k.conector ? `<span class="chip">Enchufe ${esc(k.conector)}</span>` : ''}${fp?.p.num && !fp.p.rele && fp.p.n !== k.codigo ? `<span class="chip"><b>${fp.p.n}</b></span>` : ''}${k.tipo === 'fusible' ? `<span class="chip">${esc(k.reales?.[0]?.pos || k.codigo || '')} ${String(k.amperes).replace('.', ',')} A</span>` : ''}${pinDe(r) ? `<span class="chip">Pin ${esc(pinDe(r))}</span>` : ''}${x?.color ? `<span class="chip">${muestra(...colorEn(x, r))} ${esc(nombreColor(...colorEn(x, r)))}</span>` : ''}</div>${k.tipo === 'masa' || !x || x.desde !== r ? '' : x.tierra ? `<p class="vj-lugar">Va a la masa ${esc(x.tierra)}: ${esc(lugarMasa(x.tierra))}.</p>` : x.cuerpo ? `<p class="vj-lugar">Sin cable de masa: la hace por su apoyo en ${{ motor: 'el motor', compresor: 'el compresor' }[x.cuerpo] || 'la carrocería'}.</p>` : ''}${fp?.html || ''}${cara(k, partir(r)[1])}${foto(k, r, s)}`; };
  // la misma pieza en las fotos que tomó el taller. Si falta la forma del enchufe, invita a fotografiarlo
  const foto = (k, r, s) => { if (!op.a) return ''; const p = pinDe(r), x = /^([A-D])(\d+)$/.exec(p), y = /^([A-Z]\d+)-(\d+)$/.exec(p), cod = x ? `${k.conector}-${x[1]}` : y ? y[1] : k.conector, n = x ? x[2] : y ? y[2] : p, l = enFoto(op.a, op.modelo, s), e = cod && pinEnFoto(op.a, cod, n);
    return `${e || l ? `<details class="vj-cara vj-foto" ${st.foto ? 'open' : ''}><summary>Verlo en la foto de tu auto</summary>${l ? recorte(l, k.nombre) : ''}${e || ''}</details>` : ''}${cod && !e && k.tipo !== 'computador' && !op.a.enchufes?.[cod] && /^[A-Z]\d{2,3}[A-Z]?(-[A-Z0-9]{1,3})?$/.test(cod) && op.a.enchufes ? `<p class="vj-falta"><a href="#/fotos/${op.a.slug}/e/${cod}">Agregar este enchufe con una foto</a></p>` : ''}`; };
  const cara = (k, p) => { const f = caraPieza(c, k, p); return f ? `<details class="vj-cara" ${st.cara ? 'open' : ''}><summary>Ver el enchufe de frente</summary>${f}</details>` : ''; };
  // el diagrama sigue al auto, y al tocarlo la cámara va a ese punto
  const dib = cont.querySelector('.vj-dib'), lupa = cont.querySelector('.vj-lupa'); let D2 = null, ult = null;
  async function dibujo() { if (!dib.open || D2) return; const { crearVivo } = await import('./vivo.js'); if (D2 || !dib.isConnected) return; D2 = crearVivo(dib.querySelector('div'), op.a ? conPuestos(op.a, c, modulo) : c, { completo: true, alTocar: r => mirar(r) }); dib.querySelector('.vivo').classList.add('solo-dibujo'); if (ult) D2.sigue(...ult); }
  const sigue = (ref, o) => { ult = [ref, o]; if (dib.open) D2?.sigue(ref, o); };
  dib.addEventListener('toggle', () => { if (!dib.open) return; if (D2) ult && D2.sigue(...ult); else dibujo(); });
  function ponLupa(ref, tester) { const [id, p] = ref ? partir(ref) : [], f = ref && formaPieza(c, comp[id], p); lupa.hidden = !f; if (f) lupa.firstChild.textContent = `${f.cual}${pinDe(ref) ? ', pin ' + pinDe(ref).replace(/^.*-/, '').replace(/^[A-D]/, '') : ''}`; A.enchufe(f && { ...f, tester }, lupa); }
  // pieza con un enchufe en cada punta (la luneta): se va a la punta del pin que se mira
  const llevaEnchufe = ref => { const m = /^([A-Z]\d+)-\d+$/.exec(pinDe(ref) || ''), x = m && sitios.find(s => s.id === partir(ref)[0]); if (!x) return; const s = sitioDe(c, { ...x.k, conector: m[1] }); if (s.exacto && s.cod !== x.sitio.cod) { x.sitio = s; A.poner(sitios, hilos); } };
  function ir(ref, o = {}) { const [id] = partir(ref); if (!comp[id]) return; llevaEnchufe(ref); const k = comp[id]; nom.innerHTML = `<b>${esc(nomDe(k))}</b>${k.conector ? `<small>${esc(k.conector)}${pinDe(ref) ? ', pin ' + esc(pinDe(ref)) : ''}</small>` : ''}${o.lee ? `<em>${o.lee}</em>` : ''}`; nom.classList.toggle('mal', !!o.falla); A.irA(id, { cable: cableDe(ref), ...o }); ponLupa(ref, !!o.tester); sigue(ref, { falla: st.modo === 'practica' ? st.G?.fin ? st.G.f : null : null, lee: st.modo === 'practica' ? !!st.G?.fin : !o.tester || o.tester === 'voltaje' }); }
  const lejos = (f, d) => { nom.dataset.no = 1; ponLupa(null); sigue(null); A.general(f, d); };

  // ---- estado ----
  const st = { cara: false, caja: innerWidth >= 700, modo: '', paso: 0, res: {}, fallo: false, G: null, r: [], i: 0 }, D = c.diagnostico;
  const botones = (...b) => `<div class="vj-resp">${b.map(([acc, t, cl = '', extra = '']) => `<button type="button" class="boton ${cl}" data-acc="${acc}" ${extra}>${t}</button>`).join('')}</div>`;
  const barra = (i, n) => `<div class="vj-barra" role="img" aria-label="Parada ${i} de ${n}">${Array.from({ length: n }, (_, j) => `<i class="${j < i - 1 ? 'ya' : j === i - 1 ? 'si' : ''}${st.modo === 'auto' && st.res[j] === 'mal' ? ' mal' : ''}"></i>`).join('')}</div>`;
  const enfoca = () => { hoja.querySelector('h2')?.focus({ preventScroll: true }); if (innerWidth < 1160) scrollTo(0, scrollY + cont.getBoundingClientRect().top - (document.querySelector('.top')?.offsetHeight || 0)); else cont.scrollIntoView({ block: 'nearest' }); }; // en el teléfono, el auto queda a la vista en cada parada

  // lo que hace el sistema: qué carga trabaja, cuál no y cuál trabaja con poca fuerza
  const CARGA = /^(ampolleta|led|motor|bocina|resistencia|motor_limpia|motor_partida|solenoide|bobina|bobina_doble|toma)$/, SANO = resolver(c, estadoInicial(c)).activo;
  function sintoma(f) { const W = resolver(c, estadoInicial(c), f).activo, l = c.componentes.filter(k => CARGA.test(k.tipo) && (SANO[k.id] || 0) > .15), v = k => (W[k.id] || 0) / SANO[k.id]; return { W, no: l.filter(k => v(k) < .15), poco: l.filter(k => v(k) >= .15 && v(k) < .85), si: l.filter(k => v(k) >= .85) }; }

  // punto de una prueba: el que trae, o la pieza que nombra. Sin ninguno (mira las cuatro luces) se muestra el auto completo
  function refDe(p) {
    if (p.ver && comp[partir(p.ver)[0]]) return p.ver; const t = `${p.paso} ${p.medir?.punto || ''} ${p.siNo || ''}`.toLowerCase();
    const k = c.componentes.find(k => k.conector && (k.conector.match(/[A-Z]\d{2,3}/g) || []).some(x => t.includes(x.toLowerCase()))) || c.componentes.find(k => k.tipo !== 'bateria' && t.includes(k.nombre.toLowerCase()));
    if (!k) return null;
    const x = c.conexiones.find(x => partir(x.desde)[0] === k.id || partir(x.hasta)[0] === k.id); return x ? (partir(x.desde)[0] === k.id ? x.desde : x.hasta) : k.id + '.+';
  }

  // ---- revisar el auto ----
  function pintaAuto() {
    const p = D[st.paso];
    A.trabaja(st.fallo ? {} : SANO);
    if (!p) { lejos(); const rep = Object.values(st.res).includes('mal');
      hoja.innerHTML = `${barra(D.length + 1, D.length)}<h2 tabindex="-1">${rep ? 'Recorrido terminado, con reparaciones' : 'Todo medido y todo bien'}</h2><p>${rep ? 'Prueba el sistema completo antes de entregar el auto. Si dejó un código, bórralo y comprueba que no vuelva.' : 'Si la falla sigue, puede ser intermitente: mueve el arnés y los enchufes mientras mides, y repite con el motor caliente.'}</p>${botones(['reinicia', 'Repetir el viaje', 'solo'])}`; enfoca(); return; }
    const ref = refDe(p), pr = pruebaDe(p), ks = ref && comp[partir(ref)[0]];
    if (!ref) { lejos(); } else { delete nom.dataset.no; if (ks.tipo === 'masa') llevaMasa(`${p.medir?.punto} ${p.siNo}`); ir(ref, { falla: st.fallo, corte: st.fallo, tester: !pr?.ojo && !/esc[aá]ner|a la vista|sin tester/i.test(p.medir?.punto || '') && p.medir?.prueba }); }
    hoja.innerHTML = `${barra(st.paso + 1, D.length)}<p class="num">Parada ${st.paso + 1} de ${D.length}</p><h2 tabindex="-1">${esc(p.paso)}</h2>${ref ? ficha(ref) : '<p class="vj-lugar">Se mira en el auto completo</p>'}
      ${p.medir ? `<dl class="medir"><dt>${pr.ojo ? 'Cómo' : 'Medir'}</dt><dd>${esc(pr.nombre)}</dd><dt>${pr.ojo ? 'Revisa' : 'Dónde'}</dt><dd>${esc(p.medir.punto)}</dd>${p.medir.condicion && !/^cualquiera/i.test(p.medir.condicion) ? `<dt>Con</dt><dd>${esc(p.medir.condicion)}</dd>` : ''}</dl>` : ''}
      <div class="esperado"><span>${pr?.ojo ? 'Qué debe pasar' : 'Valor esperado'}</span><b>${esc(p.esperado)}</b></div>
      ${st.fallo ? `<div class="causa"><b>La falla está por aquí</b>${esc(p.siNo || 'Corrige este punto antes de seguir.')}</div>${botones(['reparado', 'Reparado, seguir', 'solo'])}` : botones(['bien', 'Está bien', 'bien'], ['mal', 'Con falla', 'falla'])}
      <div class="diag-pie">${st.paso || st.fallo ? '<button type="button" class="enlace" data-acc="atras">Volver a la parada anterior</button>' : ''}<button type="button" class="enlace" data-acc="mira">Repetir el viaje hasta aquí</button></div>`; enfoca();
  }

  // ---- practicar: la app esconde una falla y el tester marca lo que marcaría el auto ----
  const FALLAS = fallasDe(c).filter(f => f.tipo !== 'descargada' && (f.cable !== undefined || comp[f.comp]?.tipo !== 'modulo')), e0 = estadoInicial(c);
  const con = cfgDe(c).controles.map(k => k.pos ? k.pos.find(([v]) => v === e0[k.id])?.[1] : e0[k.id] ? k.txt : '').filter(Boolean).join(', ');
  const consejo = f => f.cable !== undefined ? /^Masa/.test(f.txt) ? 'Se limpia y se aprieta el punto de masa, y se vuelve a medir la caída de voltaje.' : 'Se busca el corte donde el arnés se dobla o roza, y se repara con soldadura y termocontraíble.' : comp[f.comp]?.tipo === 'fusible' ? 'Antes de poner otro del mismo amperaje, se busca qué lo quemó.' : comp[f.comp]?.placa ? 'Va fijo en la placa de su caja. Se confirma midiendo que le lleguen la orden y la alimentación; si no entrega voltaje, se repara o se cambia la caja.' : comp[f.comp]?.tipo === 'rele' ? 'Se confirma cambiándolo por otro igual de la misma caja.' : 'Se cambia la pieza después de comprobar su positivo y su masa.';
  const refFalla = f => f.cable !== undefined ? c.conexiones[f.cable].hasta.startsWith(masa + '.') ? c.conexiones[f.cable].desde : c.conexiones[f.cable].hasta : (Object.keys(comp[f.comp]?.pin || {})[0] ? `${f.comp}.${Object.keys(comp[f.comp].pin)[0]}` : `${f.comp}.salida`);
  function nuevaFalla() {
    const util = FALLAS.filter(f => { const V = resolver(c, e0).V, W = resolver(c, e0, f).V; return Object.keys(V).some(r => partir(r)[0] !== masa && !noMedir(c, r) && nivel(c, V[r]) !== nivel(c, W[r] ?? 0)); });
    let s = Math.random() * util.reduce((t, f) => t + f.peso, 0); const f = util.find(f => (s -= f.peso) <= 0) || util[0]; st.G = f ? { f, m: [], aciertos: 0, dudas: 0, visto: false, sig: null, resp: null, fin: null } : null;
  }
  function pintaPractica() {
    const G = st.G; if (!G) { hoja.innerHTML = '<h2 tabindex="-1">Este circuito no tiene práctica</h2><p>Sus fallas no se notan midiendo voltaje. Usa "Revisar el auto".</p>'; A.general(); return; }
    if (!G.visto) { const s = sintoma(G.f), lista = (t, l, cl) => l.length ? `<li class="${cl}"><b>${t}</b>${esc(l.map(k => k.nombre).join(', '))}</li>` : ''; A.trabaja(s.W, [...s.no, ...s.poco].map(k => k.id)); lejos();
      hoja.innerHTML = `<p class="num">Llega un auto con falla</p><h2 tabindex="-1">${s.no.length > 2 ? (s.poco.length + s.si.length ? `No trabajan ${s.no.length} de ${s.no.length + s.poco.length + s.si.length} piezas` : 'No trabaja nada de este sistema') : s.no.length ? `No trabaja: ${esc(s.no.map(k => k.nombre).join(' ni '))}` : s.poco.length ? 'Trabaja con poca fuerza' : 'El sistema falla, y a simple vista no se nota dónde'}</h2>${con ? `<p>Se prueba con: ${esc(con.toLowerCase())}.</p>` : ''}<ul class="vj-sint">${lista('No trabaja', s.no, 'no')}${lista('Con poca fuerza', s.poco, 'poco')}${lista('Trabaja bien', s.si, 'si')}</ul>${botones(['vamos', 'Buscar la falla', 'solo'])}`; enfoca(); return; }
    A.trabaja(sintoma(G.f).W); const quedan = sospechosas(c, G.m, FALLAS); if (G.sig === null) G.sig = quedan.length > 1 ? siguientePunto(c, e0, quedan, G.m.map(m => m.ref)) || 0 : 0;
    if (G.fin) { const ok = G.fin === G.f.id; delete nom.dataset.no; ir(refFalla(G.f), { falla: true, corte: true, cable: G.f.cable ?? cableDe(refFalla(G.f)) });
      hoja.innerHTML = `<h2 tabindex="-1">${ok ? 'Encontraste la falla' : 'No era esa'}</h2><div class="causa"><b>${esc(G.f.txt)}</b>${esc(consejo(G.f))}</div><p>${G.m.length === 1 ? 'Una medición' : G.m.length + ' mediciones'}${G.dudas ? `, ${G.dudas} mal leída${G.dudas > 1 ? 's' : ''}` : ', todas bien leídas'}. Mira en rojo dónde estaba.</p>${botones(['otra', 'Buscar otra falla', 'solo'])}<div class="diag-pie"><button type="button" class="enlace" data-acc="mira">Mirar de nuevo la pieza</button></div>`; enfoca(); return; }
    if (!G.sig) { const l = quedan.length ? [...quedan].sort((a, b) => b.peso - a.peso) : [G.f], ops = l.slice(0, 4); if (!ops.includes(G.f)) ops[ops.length - 1] = G.f; ops.sort((a, b) => a.id < b.id ? -1 : 1); if (ops.length === 1) { G.fin = ops[0].id; return pintaPractica(); }
      lejos(); hoja.innerHTML = `<p class="num">${G.m.length} mediciones hechas</p><h2 tabindex="-1">Con lo que mediste, ¿cuál es la falla?</h2><p>Estas causas dan las mismas lecturas. En el auto se separan mirando la pieza o midiendo continuidad.</p><div class="vj-causas">${ops.map(f => `<button type="button" data-causa="${esc(f.id)}">${esc(f.txt)}</button>`).join('')}</div>`; enfoca(); return; }
    const r = G.sig.ref, V = resolver(c, e0, G.f).V[r] ?? 0, bueno = nivel(c, V) === nivel(c, G.sig.sano); delete nom.dataset.no; ir(r, { tester: 'voltaje', lee: num(V) + ' V' });
    hoja.innerHTML = `<p class="num">Medición ${G.m.length + 1}. ${quedan.length} causas posibles</p><h2 tabindex="-1">${esc(nombrePunto(r))}</h2>${ficha(r)}
      <div class="vj-tester"><b>${num(V)} V</b><span>Punta negra en el negativo de la batería${con ? `. Con: ${esc(con.toLowerCase())}` : ''}</span></div><p>En un auto sano marca <b>${num(G.sig.sano)} V</b>. ¿Cómo lo ves?</p>
      ${G.resp === null ? botones(['lee-bien', 'Está normal', 'bien'], ['lee-mal', 'Está mal', 'falla']) : `<div class="${G.resp === bueno ? 'vj-ok' : 'causa'}"><b>${G.resp === bueno ? 'Bien leído' : 'Míralo otra vez'}</b>${bueno ? 'Hasta este punto el circuito está sano: la falla está más adelante o en otra rama.' : V < G.sig.sano ? 'Aquí ya falta voltaje: la falla está antes de este punto, hacia la batería.' : 'Aquí sobra voltaje: falta masa, o la pieza no está trabajando.'}</div>${botones(['sigue', 'Siguiente medición', 'solo'])}`}`; if (G.resp === null) enfoca();
  }

  // ---- conocer el circuito: por dónde va la corriente ----
  function pintaPaseo() {
    const p = st.r[st.i]; if (!p) return; A.trabaja(SANO); delete nom.dataset.no; ir(p.ref); hoja.innerHTML = `${barra(st.i + 1, st.r.length)}<p class="num">${esc(p.parte)}</p><h2 tabindex="-1">${esc(comp[partir(p.ref)[0]].nombre)}</h2>${ficha(p.ref)}<p>${esc(p.txt)}</p><div class="vj-resp"><button type="button" class="boton" data-acc="antes" ${st.i ? '' : 'disabled'}>Anterior</button><button type="button" class="boton solo" data-acc="${st.i < st.r.length - 1 ? 'despues' : 'inicio'}">${st.i < st.r.length - 1 ? 'Siguiente' : 'Desde el comienzo'}</button></div>`; enfoca();
  }
  const pinta = () => { cont.querySelectorAll('[data-modo]').forEach(b => { b.classList.toggle('si', b.dataset.modo === st.modo); b.setAttribute('aria-pressed', b.dataset.modo === st.modo); }); ({ auto: pintaAuto, practica: pintaPractica, paseo: pintaPaseo })[st.modo](); };
  function modo(m) { st.modo = m; if (m === 'practica' && (!st.G || st.G.fin)) nuevaFalla(); if (m === 'paseo') { st.r = recorrido(c, e0).filter(p => comp[partir(p.ref || '')[0]]); if (!st.r.length) st.r = c.componentes.filter(k => k.id !== masa).map(k => ({ ref: refDe({ paso: k.nombre }), parte: 'Piezas del circuito', txt: '' })); st.i = 0; } pinta(); }

  function tocar(id) { const [m, g] = id.split('@'); if (g) { llevaMasa(g); return mirar(c.conexiones.find(x => x.tierra === g).hasta); } const x = c.conexiones.find(x => partir(x.desde)[0] === id || partir(x.hasta)[0] === id); mirar(x ? (partir(x.desde)[0] === id ? x.desde : x.hasta) : id + '.+'); }
  function mirar(r) { // una pieza tocada en el auto o en el diagrama: se mira sin perder la parada
    const [id] = partir(r), k = comp[id], x = c.conexiones.find(x => partir(x.desde)[0] === id || partir(x.hasta)[0] === id); if (!k) return; delete nom.dataset.no; ir(r, { tester: 'voltaje' });
    const cs = c.conexiones.filter(x => x.color && [x.desde, x.hasta].some(z => partir(z)[0] === id) && (id !== masa || !x.tierra || x.tierra === enMasa())); hoja.innerHTML = `<p class="num">Pieza del circuito</p><h2 tabindex="-1">${esc(nomDe(k))}</h2>${ficha(r)}${cs.length ? `<ul class="cables-f">${cs.slice(0, 8).map(x => { const aqui = partir(x.desde)[0] === id ? x.desde : x.hasta, col = colorEn(x, aqui), lejos = x.otro && colorEn(x, aqui === x.desde ? x.hasta : x.desde); return `<li>${muestra(...col)}<span><b>${esc(nombreColor(...col).replace(/^./, z => z.toUpperCase()))}</b>${esc(nombrePunto(x.desde))} → ${esc(x.tierra ? 'Masa ' + x.tierra : nombrePunto(x.hasta))}${lejos ? `. Al otro lado es ${esc(nombreColor(...lejos))}` : ''}</span></li>`; }).join('')}</ul>` : ''}${botones(['vuelve', 'Volver al viaje', 'solo'])}`; enfoca();
  }
  function clic(ev) {
    const b = ev.target.closest('button'); if (!b || !cont.contains(b)) return; const a = b.dataset.acc, G = st.G;
    if (b === lupa) { const g = lupa.classList.toggle('amplia'); lupa.setAttribute('aria-label', g ? 'Achicar el enchufe' : 'Agrandar el enchufe'); A.zoom(1); return; }
    if (b.closest('.vj-dib')) return;
    if (b.dataset.modo) return modo(b.dataset.modo);
    if (b.dataset.v) { const v = b.dataset.v; if (v === 'rayos') { const si = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', si); A.rayos(si); } else if (v === 'todo') lejos(); else A.zoom(v === 'mas' ? .75 : 1.33); return; }
    if (b.dataset.causa) { G.fin = b.dataset.causa; return pinta(); }
    if (a === 'bien') { st.res[st.paso] = 'ok'; st.paso++; } else if (a === 'mal') st.fallo = true; else if (a === 'reparado') { st.res[st.paso] = 'mal'; st.fallo = false; st.paso++; } else if (a === 'atras') { if (st.fallo) st.fallo = false; else st.paso--; } else if (a === 'reinicia') Object.assign(st, { paso: 0, res: {}, fallo: false });
    else if (a === 'lee-bien' || a === 'lee-mal') { const V = resolver(c, e0, G.f).V[G.sig.ref] ?? 0; G.resp = a === 'lee-bien'; if (G.resp !== (nivel(c, V) === nivel(c, G.sig.sano))) G.dudas++; }
    else if (a === 'sigue') { G.m.push({ ref: G.sig.ref, estado: e0, nivel: nivel(c, resolver(c, e0, G.f).V[G.sig.ref] ?? 0) }); G.sig = G.resp = null; } else if (a === 'otra') nuevaFalla(); else if (a === 'vamos') G.visto = true;
    else if (a === 'antes') st.i--; else if (a === 'despues') st.i++; else if (a === 'inicio') st.i = 0; else if (!a) return; pinta();
  }
  cont.addEventListener('click', clic); hoja.addEventListener('toggle', ev => { if (ev.target.matches?.('.vj-foto')) st.foto = ev.target.open; else if (ev.target.matches?.('.vj-caja')) st.caja = ev.target.open; else if (ev.target.matches?.('.vj-cara')) st.cara = ev.target.open; }, true);

  // ---- comienzo: con un código, primero se muestra la pieza que acusa ----
  const pq = op.culpa;
  if (pq && comp[pq.comp]) { st.modo = 'auto'; const i = pq.paso !== undefined ? pq.paso : D.findIndex(p => p.ver === pq.ref); st.paso = Math.max(0, i >= 0 ? i : D.findIndex(p => p.ver?.startsWith(pq.comp + '.')));
    cont.querySelector('[data-modo=auto]').classList.add('si'); ir(pq.ref, { falla: true, corte: true }); hoja.innerHTML = `<p class="num">Código ${esc(pq.cod)}</p><h2 tabindex="-1">Aquí acusa la falla: ${esc(comp[pq.comp].nombre)}</h2>${ficha(pq.ref)}<p>${esc(pq.txt || '')}</p><p class="fuente">El código dice qué circuito falla. Midiendo se sabe si es la pieza, el cable o el enchufe.</p>${botones(['vuelve', 'Empezar a medir', 'solo'])}`; }
  else if (op.ver && comp[partir(op.ver)[0]]) { st.modo = 'auto'; cont.querySelector('[data-modo=auto]').classList.add('si'); A.trabaja(SANO); mirar(op.ver); }
  else { A.trabaja(SANO); lejos(null, 900); cont.querySelector('[data-modo=auto]').classList.add('si'); st.modo = 'auto'; hoja.innerHTML = `<h2 tabindex="-1">${esc(c.nombre)}</h2><p>${D.length} paradas. La cámara te lleva a cada pieza, te dice qué medir y sigue según lo que respondas. Puedes girar el auto con el dedo y tocar cualquier pieza.</p>${botones(['vuelve', 'Partir', 'solo'])}`; }
  dibujo();
  return { soltar() { cont.removeEventListener('click', clic); D2?.soltar(); A.soltar(); }, A, st };
}
