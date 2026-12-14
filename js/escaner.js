// Lector del VIN con la cámara: lee el código de barras de la etiqueta del VIN
// (marco de la puerta, parabrisas o placa) con el lector nativo del navegador
// (BarcodeDetector, sin librerías ni servicios externos).
// Disponible en Chrome de Android; Safari de iPhone no lo trae: ahí se escribe el VIN
// o se usa "Escanear texto" del teclado del iPhone sobre el campo.

const FORMATOS = ['code_39', 'code_128', 'data_matrix', 'qr_code', 'pdf417'];
const RE_VIN = /[A-HJ-NPR-Z0-9]{17}/;

export async function lectorDisponible() {
  if (!('BarcodeDetector' in window) || !navigator.mediaDevices?.getUserMedia) return false;
  try {
    const f = await window.BarcodeDetector.getSupportedFormats();
    return FORMATOS.some(x => f.includes(x));
  } catch { return false; }
}

// Del texto del código: algunos traen una "I" de importado delante, o más datos.
export function vinDeCodigo(texto) {
  const t = String(texto || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const m = t.match(RE_VIN) || (t.length === 18 && t[0] === 'I' ? [t.slice(1)] : null);
  return m ? m[0] : null;
}

// Abre la cámara en un panel a pantalla completa. Llama a alLeer(vin) cuando lee un VIN válido.
export async function abrirEscaner(alLeer) {
  const f = await window.BarcodeDetector.getSupportedFormats();
  const det = new window.BarcodeDetector({ formats: FORMATOS.filter(x => f.includes(x)) });
  const capa = document.createElement('div');
  capa.className = 'escaner';
  capa.innerHTML = `
    <video playsinline muted></video>
    <div class="escaner-marco"></div>
    <div class="escaner-pie">
      <p id="esc-msg">Apunta al código de barras de la etiqueta del VIN (marco de la puerta del conductor o base del parabrisas).</p>
      <button type="button" class="boton" id="esc-cerrar">Cerrar</button>
    </div>`;
  document.body.append(capa);
  const video = capa.querySelector('video');
  const msg = capa.querySelector('#esc-msg');
  let flujo = null, activo = true;
  const cerrar = () => {
    activo = false;
    flujo?.getTracks().forEach(t => t.stop());
    capa.remove();
    window.removeEventListener('hashchange', cerrar);
  };
  capa.querySelector('#esc-cerrar').addEventListener('click', cerrar);
  window.addEventListener('hashchange', cerrar);
  try {
    flujo = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
    video.srcObject = flujo;
    await video.play();
  } catch {
    msg.textContent = 'No se pudo abrir la cámara. Revisa el permiso de cámara del navegador.';
    return;
  }
  let otros = 0;
  const leer = async () => {
    if (!activo) return;
    try {
      const codigos = await det.detect(video);
      for (const c of codigos) {
        const vin = vinDeCodigo(c.rawValue);
        if (vin) { if (navigator.vibrate) navigator.vibrate(80); cerrar(); alLeer(vin); return; }
        if (c.rawValue && ++otros > 8) msg.textContent = 'Se lee un código, pero no es un VIN. Busca el código de la etiqueta del VIN.';
      }
    } catch { /* cuadro no listo */ }
    setTimeout(leer, 250);
  };
  leer();
}
