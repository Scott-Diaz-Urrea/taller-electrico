// El dibujo de una caja de fusibles, puesto por puesto como en la tapa. Los datos están en conocimiento/autos/cajas.js.
import { PLANOS, VERSION, CON_CAJAS, puestoDe, versionDe, alimenta, vieneDe, cuelganDe } from '../conocimiento/autos/cajas.js';
import { FUSIBLES_CUCHILLA } from '../conocimiento/normas.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const coma = n => String(n).replace('.', ','), mayus = s => s.replace(/^./, x => x.toUpperCase());
export const CAJA = { panel: 'Caja del panel', motor: 'Caja del motor' };
const DONDE = { panel: 'Bajo el tablero, lado del conductor', motor: 'Vano motor, junto a la batería' }, DONDE_SAIL = { panel: 'En el tablero, a la izquierda del volante. Se ve al sacar la caja de almacenamiento', motor: 'Vano motor, entre la batería y el tapabarro' };
export const tieneCajas = a => CON_CAJAS.has(a?.slug);
export const colorDe = amp => amp <= 40 && FUSIBLES_CUCHILLA.find(x => x.amperes === amp)?.hex || '#8d949a';
export const esClaro = c => [1, 3, 5].reduce((n, i, k) => n + parseInt(c.slice(i, i + 2), 16) * [.299, .587, .114][k], 0) > 140;

// marca: puestos destacados. toca: cada fusible es un botón (para el explorador).
export function dibujoCaja(v, caja, marca = [], toca = false) {
  const P = PLANOS[v][caja], hay = marca.length > 0, si = p => marca.some(m => !m.rele && m.num === p.num), reles = marca.filter(m => m.rele && m.x !== undefined);
  const uno = p => { const f = p.vacio ? '' : colorDe(p.amp), tinta = f && (esClaro(f) ? '#16181a' : '#fff'), alto = p.h > p.w, on = si(p), cx = p.x + p.w / 2, cy = p.y + p.h / 2, g = alto ? 25 : 30;
    const txt = P.fijos ? p.vacio ? '' : p.gira ? `<text transform="translate(${cx + 7} ${cy}) rotate(-90)" fill="${tinta}" font-size="${Math.min(p.w, 26, Math.floor(p.h * .92 / (`${p.n} · ${coma(p.amp)}`.length * .56)))}">${p.n} · ${coma(p.amp)}</text>` : `<text x="${cx}" y="${cy - 4}" fill="${tinta}" font-size="${p.n.length > 3 ? 17 : 20}">${p.n}</text><text x="${cx}" y="${cy + 20}" fill="${tinta}" class="cf-a" font-size="19">${coma(p.amp)}</text>` : p.vacio ? `<text x="${cx}" y="${cy + 8}" class="cf-n" font-size="22">${p.num}</text>` : alto ? `<text x="${cx}" y="${cy - 8}" fill="${tinta}" font-size="${g}">${p.num}</text><text x="${cx}" y="${cy + 28}" fill="${tinta}" class="cf-a" font-size="${g - 3}">${coma(p.amp)}</text>` : `<text x="${p.x + p.w * .3}" y="${cy + 10}" fill="${tinta}" font-size="${g}">${p.num}</text><text x="${p.x + p.w * .7}" y="${cy + 9}" fill="${tinta}" class="cf-a" font-size="${g - 5}">${coma(p.amp)}</text>`;
    return `<g class="cf-p${p.vacio ? ' vacio' : ''}${on ? ' si' : hay ? ' no' : ''}" ${toca && !p.vacio ? `data-puesto="${p.num}" role="button" tabindex="0" aria-pressed="${on}" aria-label="${p.n}, ${esc(p.nombre)}, ${coma(p.amp)} amperes"` : ''}><rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="6" ${f ? `fill="${f}"` : ''}/>${txt}</g>`; };
  const fijo = P.fijos ? P.fijos.map(f => { const l = (f.t || '').split('|').filter(Boolean); return `<g class="cf-x"><rect x="${f.x}" y="${f.y}" width="${f.w}" height="${f.h}" rx="6"/>${l.map((t, i) => `<text x="${f.x + f.w / 2}" y="${f.y + f.h / 2 + 6 + (i - (l.length - 1) / 2) * 19}" font-size="16">${esc(t)}</text>`).join('')}</g>`; }).join('') : caja === 'motor' ? `<g class="cf-x"><rect x="2" y="7" width="152" height="100" rx="6"/><text x="78" y="50" font-size="19">Conector</text><text x="78" y="74" font-size="19">de prueba</text></g>` : P.interruptor ? `<g class="cf-x"><rect x="266" y="70" width="250" height="228" rx="6"/><text x="391" y="178" font-size="21">Interruptor</text><text x="391" y="204" font-size="21">de memoria</text></g>` : '';
  const marcos = [...P.puestos.filter(si), ...reles].map(p => `<rect class="cf-m" x="${p.x - 5}" y="${p.y - 5}" width="${p.w + 10}" height="${p.h + 10}" rx="9"/>`).join('');
  return `<svg class="cf ${caja}${P.ancha ? ' ancha' : ''}" viewBox="-12 -12 ${P.ancho + 24} ${P.alto + 24}" ${toca ? 'role="group"' : 'role="img"'} aria-label="${CAJA[caja]}${hay ? ': ' + marca.map(m => m.n).filter(Boolean).join(', ') : ''}"><rect class="cf-c" x="-10" y="-10" width="${P.ancho + 20}" height="${P.alto + 20}" rx="12"/>${fijo}${P.puestos.map(uno).join('')}${reles.map(r => `<g class="cf-r"><rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="6"/>${(P.fijos && P.fijos.find(f => f.x === r.x && f.y === r.y)?.t.split('|') || ['Relé']).map((t, i, l) => `<text x="${r.x + r.w / 2}" y="${r.y + r.h / 2 + 7 + (i - (l.length - 1) / 2) * 19}" font-size="${P.fijos ? 16 : 20}">${esc(t)}</text>`).join('')}</g>`).join('')}${marcos}</svg>`;
}
const LADO = { panel: 'Visto de frente, como se ve sentado al volante.', motor: 'Visto desde el frente del auto: abajo queda la parrilla y a la derecha, el tapabarro.' };

// Una línea con el puesto de una pieza, y el dibujo de su caja con ese puesto marcado.
const LADO_SAIL = 'Dibujada como se lee la tapa.', lado = (v, caja) => v === 'sail' ? LADO_SAIL : LADO[caja];
export const textoPuesto = (p, v) => p.texto ? p.texto : p.rele ? p.atras ? p.caja === 'panel' ? v === 's' ? 'La tapa no muestra este relé: no se saca por el frente' : 'Va soldado en la cara de atrás de la caja del panel: no se ve ni se saca por el frente' : 'Va fijo en la placa, debajo de la caja del motor: no se ve desde arriba' : 'Va fijo en la placa de la caja del motor, bajo la tapa: no se saca como un relé de enchufe' : `Puesto ${p.n}: ${p.donde}`;
export function fichaPuesto(a, c, k, modulo, abierto) {
  const p = tieneCajas(a) && puestoDe(a, c, k, modulo); if (!p) return null; const v = versionDe(a, c, modulo);
  return { p, v, txt: textoPuesto(p, v), tapa: p.tapa, viene: textoViene(p, v), html: p.atras ? '' : `<details class="vj-cara vj-caja" ${abierto ? 'open' : ''}><summary>Ver el puesto en la caja</summary>${dibujoCaja(v, p.caja, [p])}<p class="fuente">${lado(v, p.caja)} ${esc(AVISO(v, p.caja))}</p></details>` };
}
const AVISO = (v, caja) => v !== 'sail' && caja === 'panel' ? `Caja de ${VERSION[v]}. Si la tuya tiene otra cantidad de puestos, busca el nombre en la tapa.` : `Caja de ${VERSION[v]}.`;

// El mismo circuito con el puesto de cada fusible, para que el diagrama lo muestre: k.puesto = { n, tapa, caja }.
// Los relés llevan k.sitio: la caja en que van, en renglones. En el panel sin módulo no se sabe de qué lado están: se dice solo la caja.
// De qué fusible cuelga este: se mira cuando no hay 12 V en ninguno de sus dos lados.
const nomF = p => `${p.n} (${p.tapa}, ${coma(p.amp)} A)`;
export function textoViene(p, v) {
  const d = vieneDe(p, v); if (!d) return '';
  return `Le llega desde el ${nomF(d.padre)} de la ${CAJA[d.padre.caja].toLowerCase()}${d.color ? `, por el cable ${d.color}` : ''}${d.por ? `${d.color ? ' y' : ', por'} ${d.por}` : ''}${/chapa/.test(d.por) ? ' (con botón de partida, sus relés)' : ''}. ${!d.por ? 'Sin' : /accesorios/.test(d.por) ? 'Con la chapa en accesorios, sin' : /partida/.test(d.por) ? 'Mientras das partida, sin' : /chapa|control del motor|alzavidrios|tomas/.test(d.por) ? 'Con el contacto puesto, sin' : 'Con ese circuito encendido, sin'} 12 V en ninguno de sus dos lados, revisa ${d.por ? `ese fusible y después ${d.por.replace(/ (en accesorios|al dar partida)$/, '')}` : 'ese primero'}.${d.juntos.length ? ` Por ahí se alimentan también: ${d.juntos.map(x => x.n + ' ' + x.tapa).join(', ')}.` : ''}`;
}
export function conPuestos(a, c, modulo) {
  if (!tieneCajas(a) || !c.real) return c; const v = versionDe(a, c, modulo);
  return { ...c, componentes: c.componentes.map(k => { const p = /^(fusible|rele)$/.test(k.tipo) && puestoDe(a, c, k, modulo); return p?.texto ? { ...k, sitio: [CAJA[p.caja]] } : p?.rele ? { ...k, sitio: [CAJA[p.caja], ...(!p.atras || p.caja === 'panel' && v === 's' ? [] : [p.caja === 'panel' ? 'por detrás' : 'bajo la placa'])] } : p ? { ...k, puesto: { n: p.n, tapa: p.tapa, caja: p.caja === 'panel' ? 'Panel' : 'Motor', mismo: p.n === k.codigo, viene: textoViene(p, v) } } : k; }) };
}

// Los fusibles de un circuito, marcados en sus cajas.
export function cajasDeCircuito(a, c, modulo) {
  if (!tieneCajas(a)) return ''; const v = versionDe(a, c, modulo), l = c.componentes.map(k => puestoDe(a, c, k, modulo)).filter(p => p && !p.rele);
  return ['panel', 'motor'].map(caja => { const m = l.filter((p, i) => p.caja === caja && l.findIndex(x => x.caja === caja && x.num === p.num) === i); if (!m.length) return '';
    return `<figure class="cf-fig">${dibujoCaja(v, caja, m)}<figcaption><b>${CAJA[caja]}</b>${m.map(p => `<span>${p.n} ${esc(p.tapa)}: ${esc(p.donde)}</span>`).join('')}</figcaption></figure>`; }).join('');
}

// Explorador: se toca un puesto y dice qué alimenta y en qué circuitos está.
const st = { caja: 'panel', num: 0 };
export function montarCajas(el, a, modulo, { enlace }) {
  const v = versionDe(a, null, modulo), usan = p => a.circuitos.filter(c => (v === 'n' || !c.pareja && !c.modulo || !!c.modulo === (v === 'c')) && versionDe(a, c, modulo) === v && c.componentes.some(k => { const q = puestoDe(a, c, k, modulo); return q && !q.rele && q.caja === p.caja && q.num === p.num; }));
  function pinta(foco) {
    const P = PLANOS[v][st.caja], p = P.puestos.find(x => x.num === st.num && !x.vacio), l = p ? usan(p) : [], pdm = p?.nombre === 'PDM 2' ? ' El esquema dice 10 A y el manual del propietario, 7,5 A: respeta lo que dice la tapa.' : '';
    el.innerHTML = `<div class="segmentos" role="group" aria-label="Caja">${['panel', 'motor'].map(k => `<button type="button" data-caja="${k}" aria-pressed="${k === st.caja}" class="${k === st.caja ? 'si' : ''}">${CAJA[k]}</button>`).join('')}</div>
      <div class="cf-dos"><div><div class="cf-corre" tabindex="-1">${dibujoCaja(v, st.caja, p ? [p] : [], true)}</div><p class="fuente">${(v === 'sail' ? DONDE_SAIL : DONDE)[st.caja]}. ${lado(v, st.caja)} Cada puesto lleva su número y sus amperes.</p></div>
      <div class="cf-dice" aria-live="polite">${p ? `<h3>${p.n} · ${esc(p.tapa)} · ${coma(p.amp)} A</h3><p>${esc(mayus(p.donde))}.</p><p><b>Alimenta:</b> ${esc(alimenta(p, v) || 'sin descripción en el manual')}.${pdm}</p>${textoViene(p, v) ? `<p>${esc(textoViene(p, v))}</p>` : ''}${cuelganDe(p, v).length ? `<p><b>De él cuelgan:</b> ${esc(cuelganDe(p, v).map(x => `${x.n} ${x.tapa}`).join(', '))}. Si se apagan varios de esos a la vez, parte por este.</p>` : ''}${l.length ? `<b>Circuitos con este fusible</b><ul>${l.map(c => `<li><a href="${esc(enlace(c))}">${esc(c.nombre)}</a></li>`).join('')}</ul>` : ''}` : `<h3>Toca un fusible</h3><p>Verás qué alimenta y en qué circuitos está. Caja de ${VERSION[v]}.</p>${v !== 'sail' && st.caja === 'panel' ? '<p>Cuenta los puestos de tu caja: esta tiene 6 columnas y 9 filas. Existe otra de 7 columnas y 6 filas. Si es la tuya, busca el fusible por el nombre que dice la tapa.</p>' : ''}`}</div></div>`;
    if (foco) el.querySelector(foco)?.focus({ preventScroll: true });
  }
  const corre = () => el.querySelector('.cf-corre')?.scrollLeft || 0, elige = n => { const x = corre(); st.num = st.num === n ? 0 : n; pinta(`[data-puesto="${n}"]`); el.querySelector('.cf-corre').scrollLeft = x; };
  el.addEventListener('click', e => { const b = e.target.closest('[data-caja]'), g = e.target.closest('[data-puesto]'); if (b) { Object.assign(st, { caja: b.dataset.caja, num: 0 }); pinta(`[data-caja=${st.caja}]`); } else if (g) elige(+g.dataset.puesto); });
  el.addEventListener('keydown', e => { const g = e.target.closest('[data-puesto]'); if (g && /^(Enter| )$/.test(e.key)) { e.preventDefault(); elige(+g.dataset.puesto); } });
  st.num = 0; pinta();
}
