// Comparte los clientes entre los equipos del taller con Firebase.
// La app siempre lee y guarda en el equipo (js/clientes.js); aquí se envía lo pendiente y se recibe lo
// que hicieron los demás, así que sin señal todo sigue funcionando. Si dos equipos cambian el mismo
// registro, queda el cambio más nuevo.
//   registros/{id}: los campos del registro + clase, borrado y sv (hora del servidor)
//   equipo/{correo}: { nombre, activo }; solo la cuenta del taller lo administra
//   ajustes/patentes: { clave } del servicio de patentes; la guarda la cuenta del taller y la lee el equipo activo
import { NUBE } from './nube-config.js';
import * as B from './clientes.js';
import { ponerClave } from './patentes.js';

// Simulador local de Firebase para las pruebas: solo en localhost y si se activa a mano.
const SIMULADOR = location.hostname === 'localhost' && localStorage.getItem('taller_simulador') === '1';
const CONFIG = SIMULADOR ? { apiKey: 'prueba', projectId: 'demo-taller', authDomain: 'localhost', appId: 'prueba' } : NUBE;
const CLAVE_SESION = 'taller_sesion_v1';
const MARGEN = 2 * 60e3; // se vuelve a pedir un poco de lo último, por si algo llegó desordenado

export const hayNube = !!CONFIG;
// La marca de sesión permite mostrar los clientes de inmediato y sin señal; quien manda es Firebase.
export const conSesion = () => !hayNube || localStorage.getItem(CLAVE_SESION) === '1';
// estado: 'iniciando' | 'sin-sesion' | 'al-dia' | 'enviando' | 'sin-conexion' | 'sin-acceso' | 'error'
export const nube = { estado: 'iniciando', correo: '', dueno: false, detalle: '' };
let avisar = () => {};
const poner = (estado, mas = {}) => { Object.assign(nube, { estado, detalle: '' }, mas); avisar(); };

let F, bd, auth, cortar = null, turno = 0;
export async function iniciarNube(alCambiar) {
  if (!hayNube) return;
  avisar = alCambiar;
  try {
    F = await import('../vendor/firebase/firebase.js');
    const app = F.initializeApp(CONFIG);
    auth = F.initializeAuth(app, { persistence: F.indexedDBLocalPersistence });
    bd = F.getFirestore(app);
    if (SIMULADOR) { F.connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true }); F.connectFirestoreEmulator(bd, 'localhost', 8085); }
    F.onAuthStateChanged(auth, u => (u ? conectar(u) : desconectar()));
    B.alGuardar(enviar);
    addEventListener('online', () => { if (auth.currentUser) conectar(auth.currentUser); });
    addEventListener('offline', () => { if (auth.currentUser) poner('sin-conexion'); });
  } catch (e) { poner('error', { detalle: 'No se pudo cargar la conexión. Cierra y abre la app con internet.' }); console.warn(e); }
}
function desconectar() {
  turno++; cortar?.(); cortar = null;
  localStorage.removeItem(CLAVE_SESION); ponerClave('');
  poner('sin-sesion', { correo: '', dueno: false });
}

async function conectar(u) {
  const mio = ++turno; cortar?.(); cortar = null;
  localStorage.setItem(CLAVE_SESION, '1');
  poner(navigator.onLine ? 'enviando' : 'sin-conexion', { correo: u.email });
  F.getDocs(F.collection(bd, 'equipo')).then(() => { if (mio === turno) { nube.dueno = true; avisar(); } }).catch(() => {});
  F.getDoc(F.doc(bd, 'ajustes', 'patentes')).then(d => { if (mio === turno) { ponerClave(d.exists() ? d.data().clave : ''); avisar(); } }).catch(() => {});
  const desde = await B.cursorNube();
  if (mio !== turno) return;
  const q = F.query(F.collection(bd, 'registros'), F.where('sv', '>', F.Timestamp.fromMillis(Math.max(0, desde - MARGEN))), F.orderBy('sv'));
  let primera = true, cola = Promise.resolve();
  cortar = F.onSnapshot(q, { includeMetadataChanges: true }, s => {
    if (mio !== turno) return;
    if (s.metadata.fromCache) { poner('sin-conexion'); return; } // todavía no hay respuesta del servidor
    const filas = s.docChanges().filter(c => c.type !== 'removed').map(c => c.doc.data());
    cola = cola.then(async () => {
      const ultimo = Math.max(0, ...filas.map(f => f.sv.toMillis()));
      await B.aplicarDeNube(filas, ultimo);
      if (mio !== turno) return;
      // lo que ya había en este equipo antes de conectarlo también se sube, una sola vez
      if (primera) { primera = false; await B.encolarTodoUnaVez(filas); }
      enviar();
    }).catch(e => poner('error', { detalle: 'No se pudo guardar en este equipo: ' + e.message }));
  }, e => { if (mio === turno) rechazado(e, u); });
}
// Firebase negó los datos. Solo se borra la copia del equipo si la ficha de la persona dice que
// ya no está activa: un error en las reglas no debe hacer perder nada.
async function rechazado(e, u) {
  if (e.code !== 'permission-denied') { poner('error', { detalle: 'No se pudo conectar con los clientes compartidos (' + e.code + ').' }); return; }
  let fuera = false;
  try { const d = await F.getDoc(F.doc(bd, 'equipo', u.email)); fuera = d.exists() && d.data().activo === false; } catch { /* sin respuesta */ }
  ponerClave('');
  if (fuera) await B.vaciarEquipo();
  poner('sin-acceso');
}

let enviando = false, otraVez = false;
export async function enviar() {
  if (!hayNube || !auth?.currentUser || !cortar || ['sin-acceso', 'sin-sesion'].includes(nube.estado)) return;
  if (!navigator.onLine) { poner('sin-conexion'); return; }
  if (enviando) { otraVez = true; return; }
  enviando = true;
  const mio = turno;
  try {
    do {
      otraVez = false;
      const lista = await B.pendientesNube();
      if (lista.length) poner('enviando');
      for (let i = 0; i < lista.length && mio === turno; i += 10) await Promise.all(lista.slice(i, i + 10).map(subir));
    } while (otraVez && mio === turno);
    if (mio === turno) poner('al-dia');
  } catch (e) {
    if (mio === turno) {
      if (e.code === 'permission-denied') await rechazado(e, auth.currentUser);
      else if (e.code === 'resource-exhausted') poner('error', { detalle: 'Se alcanzó el límite diario gratuito. Lo pendiente queda en este equipo y se envía mañana.' });
      else { poner('sin-conexion'); setTimeout(() => { if (mio === turno) enviar(); }, 30e3); }
    }
  }
  enviando = false;
  if (otraVez) enviar();
}
async function subir(p) {
  const ref = F.doc(bd, 'registros', p.id);
  const ajeno = await F.runTransaction(bd, async t => {
    const d = await t.get(ref);
    if (d.exists() && d.data().modificado > p.modificado) return d.data(); // otro equipo lo cambió después
    t.set(ref, { ...p, sv: F.serverTimestamp() });
    return null;
  });
  await B.enviadoANube(p);
  if (ajeno) await B.aplicarDeNube([ajeno], 0);
}

// ---------- cuenta y equipo ----------
const ERRORES = {
  'auth/invalid-credential': 'El correo o la clave no son correctos.', 'auth/wrong-password': 'El correo o la clave no son correctos.', 'auth/user-not-found': 'El correo o la clave no son correctos.',
  'auth/invalid-email': 'El correo no es válido.', 'auth/user-disabled': 'Esta cuenta está desactivada.', 'auth/too-many-requests': 'Demasiados intentos. Espera unos minutos.',
  'auth/network-request-failed': 'Sin conexión a internet.', 'auth/weak-password': 'La clave es muy corta.', 'permission-denied': 'Esta cuenta no tiene permiso para hacer eso.', unavailable: 'Sin conexión a internet.',
  'auth/email-already-in-use': 'Ese correo ya tiene una cuenta que no se creó desde aquí. Revísala en Firebase, en Authentication, antes de darle acceso.',
};
const conTexto = p => p.catch(e => { throw new Error(ERRORES[e.code] || 'No se pudo completar (' + (e.code || e.message) + ').'); });
// Si alguien se adelanta a la carga, se espera un momento en vez de rechazarlo.
const listo = async () => { for (let i = 0; i < 50 && !auth && nube.estado !== 'error'; i++) await new Promise(r => setTimeout(r, 200)); if (!auth) throw new Error('La conexión todavía no está lista. Revisa el internet e intenta de nuevo.'); };
const limpio = c => c.trim().toLowerCase();
export async function entrar(correo, clave) { await listo(); await conTexto(F.signInWithEmailAndPassword(auth, limpio(correo), clave)); }
export async function olvide(correo) { await listo(); await conTexto(F.sendPasswordResetEmail(auth, limpio(correo))); }
// Al salir se quita la copia de los clientes de este equipo.
export async function salir() { await listo(); turno++; cortar?.(); cortar = null; await B.vaciarEquipo(); await F.signOut(auth); }

// Clave del servicio de patentes: '' la quita.
export async function guardarClavePatentes(clave) {
  await listo(); await conTexto(F.setDoc(F.doc(bd, 'ajustes', 'patentes'), { clave })); ponerClave(clave);
}

export async function verEquipo() {
  await listo();
  const r = await conTexto(F.getDocs(F.collection(bd, 'equipo')));
  return r.docs.map(d => ({ correo: d.id, ...d.data() })).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
}
// Primero se crea la cuenta y después el permiso: si alguien ya hubiera tomado ese correo, falla y no entra.
export async function agregarPersona(nombre, correo, clave) {
  await listo(); correo = limpio(correo);
  const ref = F.doc(bd, 'equipo', correo);
  if (!(await conTexto(F.getDoc(ref))).exists()) {
    const otra = F.initializeApp(CONFIG, 'alta'); // aparte, para no cerrar la sesión de quien administra
    try {
      const a = F.initializeAuth(otra, { persistence: F.inMemoryPersistence });
      if (SIMULADOR) F.connectAuthEmulator(a, 'http://localhost:9099', { disableWarnings: true });
      await conTexto(F.createUserWithEmailAndPassword(a, correo, clave));
    } finally { await F.deleteApp(otra); }
  }
  await conTexto(F.setDoc(ref, { nombre, activo: true }));
}
export async function cambiarAcceso(p, activo) { await listo(); await conTexto(F.setDoc(F.doc(bd, 'equipo', p.correo), { nombre: p.nombre, activo })); }
