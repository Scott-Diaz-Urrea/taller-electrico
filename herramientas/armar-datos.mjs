// Une las tablas de fusibles extraídas (manuales/datos/*.json, locales y sin
// publicar) en un solo archivo para la app: datos/fusibles.json.
//
// Uso:  node taller-electrico/herramientas/armar-datos.mjs
//
// Cada tabla se asocia a un modelo de conocimiento/modelos.js (marca + modelo) y
// recibe una etiqueta legible (generación, años, mercado). Los campos de cada
// fusible vienen con nombres distintos según la marca; aquí se normalizan a:
//   { pos, rotulo?, amp?, ampTxt?, ampAlt?, circ?, variante?, nota?, tipo?, en? }

import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MODELOS_TOP } from '../conocimiento/modelos.js';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const dirDatos = join(raiz, 'manuales', 'datos');

// id de la tabla -> [marca, modelo de MODELOS_TOP, etiqueta]
const TABLAS = {
  'kia-picanto-TA-2017-cl': ['Kia', 'Morning', 'Morning TA (2014-2017) · manual de Kia para Chile'],
  'kia-picanto-JA-2027-cl': ['Kia', 'Morning', 'Morning JA (desde 2017) · manual de Kia para Chile'],
  'kia-rio-UB-2017-cl': ['Kia', 'Rio', 'Rio UB (2014-2017) · manual de Kia para Chile'],
  'kia-rio-SC-2023-cl': ['Kia', 'Rio', 'Rio SC (2021-2023) · manual de Kia para Chile'],
  'kia-sportage-SL-2016-cl': ['Kia', 'Sportage', 'Sportage SL (2014-2016) · manual de Kia para Chile'],
  'kia-sportage-QL-2021-cl': ['Kia', 'Sportage', 'Sportage QL (2016-2021) · manual de Kia para Chile'],
  'kia-sportage-NQ5-2027-cl': ['Kia', 'Sportage', 'Sportage NQ5 (desde 2022) · manual de Kia para Chile'],
  'kia-sonet-QY-2026-cl': ['Kia', 'Sonet', 'Sonet QY (2023-2026) · manual de Kia para Chile'],
  'kia-sonet-QYC-2027-cl': ['Kia', 'Sonet', 'Sonet QYC (desde 2026) · manual de Kia para Chile'],
  'hyundai-NX4e-2021-cl': ['Hyundai', 'Tucson', 'Tucson NX4e (2021) · manual de Hyundai para Chile'],
  'hyundai-NX4-2026-cl': ['Hyundai', 'Tucson', 'Tucson NX4 (2022-2026) · manual de Hyundai para Chile'],
  'hyundai-SU2b-2026-cl': ['Hyundai', 'Creta', 'Creta SU2b (2023-2026) · manual de Hyundai para Chile'],
  'hyundai-BA-cl': ['Hyundai', 'Grand i10', 'Grand i10 BA (hecho en India) · manual de Hyundai Chile'],
  'hyundai-BN7i-2024-in': ['Hyundai', 'Accent / Verna', 'All New Accent BN7i (desde 2024) · manual del Verna, en inglés'],
  'mazda-bt50-2018': ['Mazda', 'BT-50', 'BT-50 (2017-2018) · manual global de Mazda'],
  'mazda-cx5-8hd7': ['Mazda', 'CX-5', 'CX-5 segunda generación (2018) · manual global de Mazda'],
  'mg-zs-ec': ['MG', 'ZS', 'ZS 1.5 · manual de MG Ecuador'],
  'mg-zs-2025-cl': ['MG', 'ZS', 'ZS / ZS Hybrid+ (2025) · manual de MG Chile'],
  'mg3-2015-cl': ['MG', 'MG3', 'MG3 (2015) · manual de MG Chile'],
  'mg3-new-ice-2025-cl': ['MG', 'MG3', 'New MG3 gasolina (2025) · manual de MG Chile'],
  'citroen-c3-CC21-cl': ['Citroën', 'C3', 'C3 CC21 · manual de Citroën Chile'],
  'chevrolet-colorado-2024-cl': ['Chevrolet', 'D-Max / Colorado', 'Colorado (2024) · manual de Chevrolet Chile'],
  'ford-ranger-2025-ar': ['Ford', 'Ranger', 'Ranger 2025 (desde 2023) · manual de Ford para Chile'],
  'ford-territory-2020': ['Ford', 'Territory', 'Territory (2020) · manual de Ford'],
  'peugeot-208-ar-my26': ['Peugeot', '208', '208 (2026) · manual de Peugeot Argentina'],
  'peugeot-2008-ar': ['Peugeot', '2008', 'Nuevo 2008 · manual de Peugeot Argentina'],
  'peugeot-partner-ar': ['Peugeot', 'Partner', 'Partner Patagónica (2021) · manual de Peugeot Argentina'],
  'kia-frontier-25-2026': ['Kia', 'Frontier', 'Frontier 2.5 diésel (desde 2026) · manual de Kia, portal global en español'],
  'kia-frontier-25-2022': ['Kia', 'Frontier', 'Frontier 2.5 diésel (2020-2022) · manual de Kia, portal global en español'],
  'kia-frontier-25-2017': ['Kia', 'Frontier', 'Frontier 2.5 diésel (2017) · manual de Kia, portal global en español'],
  'kia-frontier-25-2016': ['Kia', 'Frontier', 'Frontier 2.5 diésel (2016) · manual de Kia, portal global en español'],
  'kia-frontier-27-2022': ['Kia', 'Frontier', 'Frontier 2.7 y 3.0 diésel (2020-2022) · manual de Kia, portal global en español'],
  'kia-frontier-27-2016': ['Kia', 'Frontier', 'Frontier 2.7 y 3.0 diésel (2016) · manual de Kia, portal global en español'],
  'kia-soluto-2026': ['Kia', 'Soluto', 'Soluto (desde 2026) · manual de Kia, portal global en español'],
  'kia-soluto-2020': ['Kia', 'Soluto', 'Soluto (2020) · manual de Kia, portal global en español'],
  'kia-k3-2025': ['Kia', 'K3', 'K3 (2025) · manual de Kia, portal global en español'],
  'kia-mohave-2017': ['Kia', 'Mohave', 'Mohave (2017) · manual de Kia, portal global en español'],
  'kia-mohave-2016': ['Kia', 'Mohave', 'Mohave 3.8 bencina (2015-2016) · manual de Kia, portal global en español'],
  'kia-stonic-14-2021': ['Kia', 'Stonic', 'Stonic 1.4 (2021) · manual de Kia, portal global en español'],
  'hyundai-staria-2023': ['Hyundai', 'Staria', 'Staria (2023) · manual de Hyundai, portal global en español'],
  'hyundai-i20-14-2021': ['Hyundai', 'i20', 'i20 1.4 BC3 (2021) · manual de Hyundai, portal global en español'],
  'hyundai-i20-12-2021': ['Hyundai', 'i20', 'i20 1.2 BC3 (2021) · manual de Hyundai, portal global en español'],
  'hyundai-i30-16-2018': ['Hyundai', 'i30', 'i30 1.6 bencina (2018) · manual de Hyundai, portal global en español'],
  'suzuki-ertiga-in': ['Suzuki', 'Ertiga', 'Ertiga · manual de India, en inglés'],
  'suzuki-dzire-in': ['Suzuki', 'Dzire', 'Dzire · manual de India, en inglés'],
  'mitsubishi-l200-2025-mx': ['Mitsubishi', 'L200', 'L200 (desde 2024) · manual de Mitsubishi México 2025'],
  'mitsubishi-l200-2020-uk': ['Mitsubishi', 'L200', 'L200 (2020-2023) · manual de Mitsubishi Reino Unido, en inglés'],
  'mitsubishi-l200-2019-uk': ['Mitsubishi', 'L200', 'L200 (2016-2019) · manual de Mitsubishi Reino Unido, en inglés'],
  'mitsubishi-l200-2014-uk': ['Mitsubishi', 'L200', 'L200 (2007-2015) · manual de Mitsubishi Reino Unido, en inglés'],
  'mitsubishi-l200-2004-uk': ['Mitsubishi', 'L200', 'L200 (2004) · manual de Mitsubishi Reino Unido, en inglés'],
  'mitsubishi-asx-2020-uk': ['Mitsubishi', 'ASX', 'ASX (2020) · manual de Mitsubishi Reino Unido, en inglés'],
  'mitsubishi-asx-2017-uk': ['Mitsubishi', 'ASX', 'ASX (2012-2017) · manual de Mitsubishi Reino Unido, en inglés'],
  'mitsubishi-colt-2011-uk': ['Mitsubishi', 'Colt', 'Colt (2011) · manual de Mitsubishi Reino Unido, en inglés'],
  'mitsubishi-colt-2008-uk': ['Mitsubishi', 'Colt', 'Colt (2008) · manual de Mitsubishi Reino Unido, en inglés'],
  'mitsubishi-grandis-2008-uk': ['Mitsubishi', 'Grandis', 'Grandis (2008) · manual de Mitsubishi Reino Unido, en inglés'],
  'mitsubishi-montero-sport-2018-uk': ['Mitsubishi', 'Montero Sport', 'Montero Sport (2018) · manual de Mitsubishi Reino Unido, en inglés'],
  'mitsubishi-montero-2017-uk': ['Mitsubishi', 'Montero', 'Montero (2017) · manual de Mitsubishi Reino Unido, en inglés'],
  'mitsubishi-montero-2008-uk': ['Mitsubishi', 'Montero', 'Montero (2008) · manual de Mitsubishi Reino Unido, en inglés'],
  'mitsubishi-outlander-2020-uk': ['Mitsubishi', 'Outlander', 'Outlander (2020) · manual de Mitsubishi Reino Unido, en inglés'],
  'mitsubishi-outlander-2016-uk': ['Mitsubishi', 'Outlander', 'Outlander (2016) · manual de Mitsubishi Reino Unido, en inglés'],
  'mitsubishi-outlander-2012-uk': ['Mitsubishi', 'Outlander', 'Outlander (2012) · manual de Mitsubishi Reino Unido, en inglés'],
  'mitsubishi-outlander-2008-uk': ['Mitsubishi', 'Outlander', 'Outlander (2008) · manual de Mitsubishi Reino Unido, en inglés'],
  'mitsubishi-lancer-2011-uk': ['Mitsubishi', 'Lancer', 'Lancer (2011) · manual de Mitsubishi Reino Unido, en inglés'],
  'mitsubishi-mirage-2019-uk': ['Mitsubishi', 'Mirage', 'Mirage (2019) · manual de Mitsubishi Reino Unido, en inglés'],
  'mitsubishi-mirage-2013-uk': ['Mitsubishi', 'Mirage', 'Mirage (2013) · manual de Mitsubishi Reino Unido, en inglés'],
  'renault-logan-2018': ['Renault', 'Logan', 'Logan (2015-2018) · manual de Renault Colombia · sin amperajes'],
  'renault-logan-2022': ['Renault', 'Logan', 'Logan (2019-2022) · manual de Renault Chile · sin amperajes'],
  'renault-sandero-2018': ['Renault', 'Sandero', 'Sandero y Stepway (2015-2018) · manual de Renault Colombia · sin amperajes'],
  'renault-sandero-2022': ['Renault', 'Sandero', 'Sandero y Stepway (2019-2022) · manual de Renault Chile · sin amperajes'],
  'renault-symbol-2018': ['Renault', 'Symbol', 'Symbol, base Logan (2015-2018) · manual de Renault Colombia · sin amperajes'],
  'renault-symbol-2022': ['Renault', 'Symbol', 'Symbol (2019-2022) · manual de Renault Chile · sin amperajes'],
  'renault-duster-2020': ['Renault', 'Duster', 'Duster (2015-2020) · manual de Renault Chile · sin amperajes'],
  'renault-duster-2022': ['Renault', 'Duster', 'Duster (2020-2024) · manual de Renault Chile · sin amperajes'],
  'renault-duster-2025': ['Renault', 'Duster', 'Duster (2025) · manual de Renault Colombia · sin amperajes'],
  'renault-oroch-2020': ['Renault', 'Oroch', 'Oroch (2015-2020) · manual de Renault Colombia · sin amperajes'],
  'renault-oroch-2023': ['Renault', 'Oroch', 'Oroch (2022-2023) · manual de Renault México · sin amperajes'],
  'renault-captur-2020': ['Renault', 'Captur', 'Captur (2016-2020) · manual de Renault Colombia · sin amperajes'],
  'renault-captur-2022': ['Renault', 'Captur', 'Captur (2022) · manual de Renault Colombia · sin amperajes'],
  'renault-kwid-2021': ['Renault', 'Kwid', 'Kwid (2018-2021) · manual de Renault Chile · sin amperajes'],
  'renault-kwid-2022': ['Renault', 'Kwid', 'Kwid (2022-2025) · manual de Renault Colombia · sin amperajes'],
  'renault-kangoo-2019': ['Renault', 'Kangoo', 'Kangoo (2019) · manual de Renault Colombia · sin amperajes'],
  'renault-kardian-2025': ['Renault', 'Kardian', 'Kardian (2025) · manual de Renault Colombia · sin amperajes'],
  'renault-boreal-2026': ['Renault', 'Boreal', 'Boreal (2026) · manual de Renault Chile · sin amperajes'],
  'renault-fluence-2017': ['Renault', 'Fluence', 'Fluence (2014-2017) · manual de Renault Colombia · sin amperajes'],
  'renault-koleos-2020': ['Renault', 'Koleos', 'Koleos (2018-2020) · manual de Renault Chile · sin amperajes'],
  'renault-koleos-2025': ['Renault', 'Koleos', 'Koleos (2025) · manual de Renault Chile'],
  'chevrolet-onix-2025': ['Chevrolet', 'Onix', 'Onix (2025) · manual de Chevrolet Chile'],
  'chevrolet-onix-2026': ['Chevrolet', 'Onix', 'Onix (2026) · manual de Chevrolet Chile'],
  'chevrolet-montana-2025': ['Chevrolet', 'Montana', 'Montana (2025) · manual de Chevrolet Chile'],
  'chevrolet-montana-2027': ['Chevrolet', 'Montana', 'Montana (2027) · manual de Chevrolet Chile'],
  'chevrolet-tracker-2025': ['Chevrolet', 'Tracker', 'Tracker (2025) · manual de Chevrolet Chile'],
  'chevrolet-tracker-2027': ['Chevrolet', 'Tracker', 'Tracker (2027) · manual de Chevrolet Chile'],
  'chevrolet-spin-2025': ['Chevrolet', 'Spin', 'Spin (2024-2026) · manual de Chevrolet Colombia'],
  'mg-hs-cl': ['MG', 'HS', 'HS (2019-2024) · manual de MG Chile'],
  'mg-hs-hev-cl': ['MG', 'HS', 'HS híbrido (2025) · manual de MG Chile'],
  'mg-zx-2021-cl': ['MG', 'ZX', 'ZX (2021) · manual de MG Chile'],
  'mg-one-cl': ['MG', 'ONE', 'ONE (2023) · manual de MG Chile'],
  'mg-rx5-2018-cl': ['MG', 'RX5', 'RX5 (2018) · manual de MG Chile'],
  'mg-rx9-2024-cl': ['MG', 'RX9', 'RX9 (2024) · manual de MG Chile'],
  'mg-gt-2017-cl': ['MG', 'GT', 'GT (2017) · manual de MG Chile'],
  'mg5-2020-cl': ['MG', 'MG5', 'MG5 (2020) · manual de MG Chile'],
  'mg5-2025-cl': ['MG', 'MG5', 'New MG5 (2025) · manual de MG Chile'],
  'mg3-hev-2024-cl': ['MG', 'MG3', 'MG3 Híbrido+ (2024-2025) · manual de MG Chile'],
  'geely-coolray-2023': ['Geely', 'Coolray', 'Coolray (2023) · manual de Geely Chile'],
  'geely-coolray-lite-2024': ['Geely', 'Coolray', 'Coolray Lite (2025) · manual de Geely Chile'],
  'geely-okavango-2023': ['Geely', 'Okavango', 'Okavango (2023) · manual de Geely Chile'],
  'geely-starray-2023': ['Geely', 'Starray', 'Starray (2024) · manual de Geely Chile'],
  'geely-ex2-2025': ['Geely', 'EX2', 'EX2 eléctrico (2026) · manual de Geely Chile'],
  'geely-ex5-2025': ['Geely', 'EX5', 'EX5 eléctrico (2025) · manual de Geely Chile'],
  'geely-ex5-emi-2026': ['Geely', 'EX5', 'EX5 EM-i híbrido (2026) · manual de Geely Chile'],
  'citroen-aircross-cl': ['Citroën', 'C3 Aircross', 'C3 Aircross CC24 (2025) · manual de Citroën Chile'],
  'citroen-basalt-cl': ['Citroën', 'Basalt', 'Basalt CC22 (2026) · manual de Citroën Chile'],
  'fiat-pulse-2025-cl': ['Fiat', 'Pulse', 'Pulse (2025) · manual de Fiat Chile'],
  'fiat-fastback-2025-cl': ['Fiat', 'Fastback', 'Fastback (2025) · manual de Fiat Chile'],
  'chery-tiggo2-2022-cl': ['Chery', 'Tiggo 2', 'Tiggo 2 (2022) · manual de Chery Chile · sin amperajes'],
  'suzuki-swift-in': ['Suzuki', 'Swift', 'Swift (generación actual) · manual de India, en inglés'],
  'suzuki-baleno-in': ['Suzuki', 'Baleno', 'Baleno · manual de India, en inglés'],
  'suzuki-alto-k10-in': ['Suzuki', 'Alto', 'Alto K10 · manual de India, en inglés'],
  'suzuki-celerio-in': ['Suzuki', 'Celerio', 'Celerio · manual de India, en inglés'],
  'suzuki-spresso-in': ['Suzuki', 'S-Presso', 'S-Presso · manual de India, en inglés'],
  'suzuki-jimny-in': ['Suzuki', 'Jimny', 'Jimny 5 puertas · manual de India, en inglés'],
  'toyota-hilux-2012-eu': ['Toyota', 'Hilux', 'Hilux (2011-2013) · manual de Toyota Europa, en español'],
  'toyota-hilux-2015-eu': ['Toyota', 'Hilux', 'Hilux (2013-2015) · manual de Toyota Europa, en español'],
  'toyota-aygo-2013-eu': ['Toyota', 'Aygo', 'Aygo (2011-2014) · manual de Toyota Europa, en español'],
  'toyota-hiace-2012-jp': ['Toyota', 'Hiace', 'Hiace van (2012) · manual de Toyota Japón'],
  'toyota-rush-2014-jp': ['Toyota', 'Rush', 'Rush (2010-2014) · manual de Toyota Japón'],
  'toyota-dyna-2014-eu': ['Toyota', 'Dyna', 'Dyna 100/150 (2011-2014) · manual de Toyota Europa'],
  'mahindra-scorpio-in': ['Mahindra', 'Scorpio', 'Scorpio diésel BS6 · manual de Mahindra India'],
  'mahindra-xuv300-in': ['Mahindra', 'XUV300', 'XUV300 gasolina BS6 · manual de Mahindra India'],
  'vw-gol-2023': ['Volkswagen', 'Gol', 'Gol (2017-2023) · manual de Volkswagen Brasil'],
  'vw-voyage-2020': ['Volkswagen', 'Voyage', 'Voyage (2017-2020) · manual de Volkswagen Brasil'],
  'vw-voyage-2023': ['Volkswagen', 'Voyage', 'Voyage (2021-2023) · manual de Volkswagen Brasil'],
  'vw-saveiro-2026': ['Volkswagen', 'Saveiro', 'Saveiro (2017-2026) · manual de Volkswagen Brasil'],
  'vw-saveiro-2027': ['Volkswagen', 'Saveiro', 'Saveiro (2027) · manual de Volkswagen Brasil'],
  'vw-fox-2016': ['Volkswagen', 'Fox', 'Fox (2015-2016) · manual de Volkswagen Brasil'],
  'vw-fox-2018': ['Volkswagen', 'Fox', 'Fox (2017-2018) · manual de Volkswagen Brasil'],
  'vw-fox-2019': ['Volkswagen', 'Fox', 'Fox (2019) · manual de Volkswagen Brasil'],
  'vw-crossfox-2018': ['Volkswagen', 'Crossfox', 'Crossfox (2017-2018) · manual de Volkswagen Brasil'],
  'vw-up-2016': ['Volkswagen', 'Up!', 'Up! (2016) · manual de Volkswagen Brasil'],
  'vw-up-2017': ['Volkswagen', 'Up!', 'Up! (2017) · manual de Volkswagen Brasil'],
  'vw-up-2021': ['Volkswagen', 'Up!', 'Up! (2019-2021) · manual de Volkswagen Brasil'],
  'vw-polo-2019': ['Volkswagen', 'Polo', 'Polo (2018-2019) · manual de Volkswagen Brasil'],
  'vw-polo-2022': ['Volkswagen', 'Polo', 'Polo (2020-2022) · manual de Volkswagen Brasil'],
  'vw-polo-2027': ['Volkswagen', 'Polo', 'Polo (2023-2027) · manual de Volkswagen Brasil'],
  'vw-virtus-2019': ['Volkswagen', 'Virtus', 'Virtus (2019) · manual de Volkswagen Brasil'],
  'vw-virtus-2022': ['Volkswagen', 'Virtus', 'Virtus (2020-2022) · manual de Volkswagen Brasil'],
  'vw-virtus-2027': ['Volkswagen', 'Virtus', 'Virtus (2023-2027) · manual de Volkswagen Brasil'],
  'vw-t-cross-2022': ['Volkswagen', 'T-Cross', 'T-Cross (2020-2022) · manual de Volkswagen Brasil'],
  'vw-t-cross-2024': ['Volkswagen', 'T-Cross', 'T-Cross (2023-2024) · manual de Volkswagen Brasil'],
  'vw-t-cross-2027': ['Volkswagen', 'T-Cross', 'T-Cross (2025-2027) · manual de Volkswagen Brasil'],
  'vw-nivus-2023': ['Volkswagen', 'Nivus', 'Nivus (2021-2023) · manual de Volkswagen Brasil'],
  'vw-nivus-2024': ['Volkswagen', 'Nivus', 'Nivus (2024) · manual de Volkswagen Brasil'],
  'vw-nivus-2027': ['Volkswagen', 'Nivus', 'Nivus (2025-2027) · manual de Volkswagen Brasil'],
  'vw-tera-2026': ['Volkswagen', 'Tera', 'Tera (2026) · manual de Volkswagen Brasil · sin amperajes'],
};

const num = v => (v === null || v === undefined || v === '' || Number.isNaN(Number(v))) ? undefined : Number(v);
const txt = v => (typeof v === 'string' && v.trim() && v.trim() !== '-' && v.trim() !== '—') ? v.trim() : undefined;

function normalizar(f) {
  const pos = txt(String(f.n ?? '')) ?? txt(f.nombre) ?? txt(f.rotulo) ?? '·';
  const rotulo = txt(f.rotulo) && txt(f.rotulo) !== pos ? txt(f.rotulo) : (txt(f.nombre) && f.n && txt(f.nombre) !== pos ? txt(f.nombre) : undefined);
  const amp = num(f.amperes);
  const notas = [txt(f.nota), f.segun_equipamiento ? 'Según equipamiento' : undefined].filter(Boolean);
  const o = {
    pos, rotulo, amp,
    ampTxt: amp === undefined ? txt(f.amperes_texto) : undefined,
    ampAlt: num(f.amperes_alternativo),
    circ: txt(f.circuito),
    variante: txt(f.variante),
    nota: notas.length ? notas.join('. ') : undefined,
    tipo: txt(f.tipo),
    en: f.circuito_idioma === 'en' ? true : undefined,
  };
  for (const k of Object.keys(o)) if (o[k] === undefined) delete o[k];
  return o;
}

const claves = new Set(MODELOS_TOP.map(m => m.marca + '|' + m.modelo));
const salida = [];
const faltan = [];
for (const archivo of readdirSync(dirDatos).filter(a => a.endsWith('.json')).sort()) {
  const d = JSON.parse(readFileSync(join(dirDatos, archivo), 'utf8'));
  const total = (d.cajas || []).reduce((s, c) => s + (c.fusibles || []).length, 0);
  if (!total) continue; // tablas sin fusibles (el manual manda a la tapa)
  const map = TABLAS[d.id];
  if (!map) { faltan.push(d.id); continue; }
  const [marca, modelo, etiqueta] = map;
  if (!claves.has(marca + '|' + modelo)) throw new Error(`${d.id}: el modelo ${marca} ${modelo} no está en modelos.js`);
  salida.push({
    id: d.id, marca, modelo, etiqueta,
    fuente: { url: d.fuente?.url, edicion: d.fuente?.edicion, mercado: d.fuente?.mercado },
    nota: d.nota,
    sinAmperajes: d.sin_amperaje || undefined,
    cajas: d.cajas.map(c => ({
      nombre: c.nombre,
      fusibles: (c.fusibles || []).map(normalizar),
      reles: (c.reles || []).map(r => ({ pos: txt(String(r.n ?? r.nombre ?? '')) ?? '·', circ: txt(r.circuito ?? r.funcion) })).filter(r => r.pos !== '·' || r.circ),
    })).filter(c => c.fusibles.length || c.reles.length),
  });
}
if (faltan.length) throw new Error('Tablas sin asociar a un modelo (agregarlas a TABLAS): ' + faltan.join(', '));

mkdirSync(join(raiz, 'datos'), { recursive: true });
const doc = { generado: new Date().toISOString().slice(0, 10), tablas: salida };
writeFileSync(join(raiz, 'datos', 'fusibles.json'), JSON.stringify(doc));
const n = salida.reduce((s, t) => s + t.cajas.reduce((a, c) => a + c.fusibles.length, 0), 0);
console.log(`✓ ${salida.length} tablas, ${n} fusibles → datos/fusibles.json`);
