// Clientes del taller, sus vehículos y los servicios realizados. Solo datos, sin pantalla.
// Se guardan en este equipo (IndexedDB "taller_clientes"), no se publican ni se envían. Tres almacenes:
//   clientes:  { id:'p-…', nombre, telefono, notas, creado, modificado }
//   autos:     { id:'v-…', cliente, patente, marca, modelo, anio, motor, vin, creado, modificado }
//   servicios: { id:'s-…', auto, fecha:'AAAA-MM-DD', km, tipo, falla, trabajo, repuestos, garantia (meses), creado, modificado }
// El historial es del vehículo: si cambia de dueño, se cambia "cliente" en el auto y los servicios lo siguen.
import { limpiarPatente } from '../conocimiento/vin.js';

export const TIPOS_SERVICIO = ['Batería', 'Alternador', 'Motor de partida', 'Luces', 'Diagnóstico eléctrico', 'Instalación de accesorios', 'Otro'];
const CAMPOS = {
  clientes: { nombre: 80, telefono: 20, notas: 400 },
  autos: { cliente: 40, patente: 10, marca: 30, modelo: 40, anio: 4, motor: 40, vin: 17 },
  servicios: { auto: 40, fecha: 10, km: 7, tipo: 40, falla: 600, trabajo: 1200, repuestos: 400, garantia: 2 },
};
const LETRA = { clientes: 'p', autos: 'v', servicios: 's' };
const CLASES = Object.keys(CAMPOS);
const CLAVE_RESPALDO = 'taller_clientes_respaldo_v1';

let bd = null;
const abrir = () => bd || (bd = new Promise((ok, mal) => {
  const r = indexedDB.open('taller_clientes', 1);
  r.onupgradeneeded = () => CLASES.forEach(k => r.result.createObjectStore(k, { keyPath: 'id' }));
  r.onsuccess = () => ok(r.result);
  r.onerror = () => { bd = null; mal(r.error); };
}));
const terminar = tx => new Promise((ok, mal) => { tx.oncomplete = () => ok(); tx.onabort = tx.onerror = () => mal(tx.error); });

let D = { clientes: [], autos: [], servicios: [] }; // copia en memoria para pintar sin esperar
export let clientesError = false;
export async function cargarClientes() {
  try {
    const tx = (await abrir()).transaction(CLASES), l = {};
    CLASES.forEach(k => { const r = tx.objectStore(k).getAll(); r.onsuccess = () => { l[k] = r.result; }; });
    await terminar(tx); D = l; clientesError = false;
  } catch { D = { clientes: [], autos: [], servicios: [] }; clientesError = true; }
}

const norm = s => String(s ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const digitos = s => String(s ?? '').replace(/\D/g, '');
const telefonoCorto = s => digitos(s).replace(/^0+/, '').replace(/^56(?=\d{9}$)/, '');
// Deja solo los campos conocidos, como texto y con su largo máximo.
function limpiar(clase, x) {
  const o = {};
  for (const [k, largo] of Object.entries(CAMPOS[clase])) o[k] = String(x[k] ?? '').trim().slice(0, largo);
  if (clase === 'autos') { o.patente = limpiarPatente(o.patente); o.vin = limpiarPatente(o.vin); }
  if (clase === 'servicios') { o.km = digitos(o.km); o.garantia = digitos(o.garantia); }
  return o;
}
const nuevoId = k => LETRA[k] + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export const cliente = id => D.clientes.find(x => x.id === id) || null;
export const auto = id => D.autos.find(x => x.id === id) || null;
export const servicio = id => D.servicios.find(x => x.id === id) || null;
export const listarClientes = () => [...D.clientes].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
export const listarAutos = () => D.autos;
export const autosDe = id => D.autos.filter(a => a.cliente === id).sort((a, b) => a.creado.localeCompare(b.creado));
export const serviciosDe = id => D.servicios.filter(s => s.auto === id).sort((a, b) => b.fecha.localeCompare(a.fecha) || b.creado.localeCompare(a.creado));
export const ultimaVisita = id => autosDe(id).flatMap(a => serviciosDe(a.id)).map(s => s.fecha).sort().pop() || '';
export const autoConPatente = p => { const x = limpiarPatente(p); return x ? D.autos.find(a => a.patente === x) || null : null; };
export const clienteConTelefono = t => { const x = telefonoCorto(t); return x.length >= 8 ? D.clientes.find(c => telefonoCorto(c.telefono) === x) || null : null; };

// Busca por nombre, teléfono, patente, VIN o vehículo. Todas las palabras deben estar. En el inicio
// porVehiculo es false: ahí "kia" busca modelos, no a todos los clientes con un Kia.
export function buscarClientes(q, porVehiculo = true) {
  const crudo = String(q ?? '').trim(); if (!crudo) return [];
  const palabras = norm(crudo).split(/\s+/), codigo = norm(limpiarPatente(crudo));
  const tel = /^[\d\s+()-]+$/.test(crudo) ? telefonoCorto(crudo) : '';
  return listarClientes().filter(c => {
    const as = autosDe(c.id);
    if (tel.length >= 3 && telefonoCorto(c.telefono).includes(tel)) return true;
    if (codigo.length >= 3 && as.some(a => norm(a.patente).includes(codigo) || (codigo.length >= 5 && norm(a.vin).includes(codigo)))) return true;
    const t = norm([c.nombre, ...(porVehiculo ? as.map(a => `${a.marca} ${a.modelo} ${a.anio} ${a.patente}`) : [])].join(' '));
    return palabras.every(p => t.includes(p));
  });
}

// Guarda uno o varios registros a la vez: [{ clase, datos }]. Con datos.id actualiza; sin id crea.
export async function guardar(...regs) {
  const ahora = new Date().toISOString();
  const filas = regs.map(({ clase, datos }) => {
    const antes = datos.id ? D[clase].find(x => x.id === datos.id) : null;
    return { clase, fila: { ...limpiar(clase, { ...antes, ...datos }), id: datos.id || nuevoId(clase), creado: antes?.creado || ahora, modificado: ahora } };
  });
  // el auto creado junto a su cliente apunta al id recién hecho
  const nuevo = filas.find(f => f.clase === 'clientes')?.fila;
  if (nuevo) filas.forEach(f => { if (f.clase === 'autos' && !f.fila.cliente) f.fila.cliente = nuevo.id; });
  const tx = (await abrir()).transaction(CLASES, 'readwrite'), fin = terminar(tx);
  filas.forEach(f => tx.objectStore(f.clase).put(f.fila));
  await fin;
  navigator.storage?.persist?.().catch(() => {}); // pide al navegador no borrar los datos por falta de espacio
  await cargarClientes();
  return filas.map(f => f.fila);
}
async function quitar(ids) {
  const tx = (await abrir()).transaction(CLASES, 'readwrite'), fin = terminar(tx);
  for (const [k, l] of Object.entries(ids)) l.forEach(id => tx.objectStore(k).delete(id));
  await fin; await cargarClientes();
}
export const borrarServicio = id => quitar({ servicios: [id] });
export const borrarAuto = id => quitar({ autos: [id], servicios: serviciosDe(id).map(s => s.id) });
export const borrarCliente = id => quitar({ clientes: [id], autos: autosDe(id).map(a => a.id), servicios: autosDe(id).flatMap(a => serviciosDe(a.id)).map(s => s.id) });

// ---------- respaldo ----------
export function exportarClientes() {
  return JSON.stringify({ app: 'taller-electrico', tipo: 'clientes', version: 1, exportado: new Date().toISOString(), ...D });
}
export const marcarRespaldo = () => { try { localStorage.setItem(CLAVE_RESPALDO, new Date().toISOString()); } catch { /* sin espacio */ } };
export function estadoRespaldo() {
  let ultimo = ''; try { ultimo = localStorage.getItem(CLAVE_RESPALDO) || ''; } catch { /* sin acceso */ }
  const pendientes = CLASES.flatMap(k => D[k]).filter(x => x.modificado > ultimo);
  const desde = pendientes.map(x => x.modificado).sort()[0];
  return { ultimo, pendientes: pendientes.length, avisar: !!desde && Date.now() - Date.parse(desde) >= 7 * 864e5 };
}
// Suma lo del archivo a lo que ya hay: gana el registro modificado más tarde. No borra nada.
export async function importarClientes(d) {
  if (d?.app !== 'taller-electrico' || !CLASES.every(k => Array.isArray(d[k]))) throw new Error('no es un respaldo de clientes de esta app.');
  const iso = v => /^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(v), r = { nuevos: 0, actualizados: 0, malos: 0 }, filas = [];
  const ids = { clientes: new Set(D.clientes.map(x => x.id)), autos: new Set(D.autos.map(x => x.id)) };
  for (const k of CLASES) for (const x of d[k]) {
    const ok = x && new RegExp(`^${LETRA[k]}-[a-z0-9]+$`).test(x.id) && iso(x.creado) && iso(x.modificado);
    const o = ok ? limpiar(k, x) : null;
    const sirve = o && (k === 'clientes' ? o.nombre : k === 'autos' ? o.marca && o.modelo && ids.clientes.has(o.cliente) : /^\d{4}-\d\d-\d\d$/.test(o.fecha) && ids.autos.has(o.auto));
    if (!sirve) { r.malos++; continue; }
    ids[k]?.add(x.id);
    const antes = D[k].find(y => y.id === x.id);
    if (antes && antes.modificado >= x.modificado) continue;
    r[antes ? 'actualizados' : 'nuevos']++;
    filas.push([k, { ...o, id: x.id, creado: x.creado, modificado: x.modificado }]);
  }
  const tx = (await abrir()).transaction(CLASES, 'readwrite'), fin = terminar(tx);
  filas.forEach(([k, f]) => tx.objectStore(k).put(f));
  await fin; await cargarClientes();
  return r;
}
