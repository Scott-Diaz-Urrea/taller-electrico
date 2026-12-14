// Qué publica cada marca de forma legal, y qué hay que pagar.
// Solo datos con una fuente pública citada en `refs`. Los sitios son los de EE. UU.:
// los modelos vendidos en Chile pueden tener otro equipamiento, así que lo que se
// saque de ahí se marca con el modelo y el mercado exactos.
//
// Lo que trae gratis el manual del propietario: ubicación y diagrama de las cajas de
// fusibles, con el nombre del circuito y el amperaje de cada fusible. NO trae colores
// de cable, conectores ni pines: eso solo está en la información de servicio de la
// marca (pagada) o se mide en el auto.

import { FUENTES } from './formato.js';

const SALVAGUARDA = 'https://www.saferidenews.com/vehicle-om/';

export const MARCAS = [
  {
    id: 'toyota', nombre: 'Toyota',
    manualPropietario: { url: 'https://www.toyota.com/owners/web/pages/resources/owners-manuals', desde: 1996, cuenta: false,
      nota: 'Gratis, cada capítulo en un documento aparte.' },
    servicio: { nombre: 'Toyota TIS (Technical Information System)', pago: true, precio: null,
      nota: 'De pago. Precio actual no confirmado.' },
    refs: ['https://www.toyota.com/owners/web/pages/resources/owners-manuals', SALVAGUARDA],
    confianza: 'alta',
  },
  {
    id: 'ford', nombre: 'Ford',
    manualPropietario: { url: 'https://owner.ford.com/tools/account/how-tos/owner-manuals.html', desde: 1996, cuenta: false,
      nota: 'Gratis; incluye Lincoln y Mercury.' },
    servicio: { nombre: 'Motorcraft Service (información de servicio Ford)', pago: true, precio: null,
      nota: 'De pago, con accesos por tiempo corto. Precio actual no confirmado.' },
    refs: [SALVAGUARDA, 'https://www.edmunds.com/how-to/how-to-find-your-car-owners-manual-online.html'],
    confianza: 'alta',
  },
  {
    id: 'chevrolet', nombre: 'Chevrolet',
    manualPropietario: { url: 'https://www.chevrolet.com/owner-manuals', desde: 2006, cuenta: false,
      nota: 'PDF gratis buscando por año y modelo.' },
    servicio: { nombre: 'ACDelco TDS (información de servicio GM)', pago: true, precio: null,
      nota: 'De pago. Precio actual no confirmado.' },
    refs: ['https://www.chevrolet.com/owner-manuals', SALVAGUARDA],
    confianza: 'alta',
  },
  {
    id: 'hyundai', nombre: 'Hyundai',
    manualPropietario: { url: 'https://owners.hyundaiusa.com/', desde: 2003, cuenta: true,
      nota: 'Gratis, pide crear una cuenta.' },
    servicio: { nombre: 'Hyundai Tech Info', pago: true, precio: 'US$40 una semana, US$60 un mes, US$600 un año (lista de 2021)',
      nota: 'Es el único precio con documento oficial encontrado; confirmar el valor actual.' },
    refs: ['https://www.hyundaitechinfo.com/external/files/HyundaiTechInfo_Service_Information_Subscriptions.pdf', SALVAGUARDA],
    confianza: 'alta',
  },
  {
    id: 'kia', nombre: 'Kia',
    manualPropietario: { url: 'https://owners.kia.com/', desde: 2005, cuenta: true,
      nota: 'Gratis, pide crear una cuenta.' },
    servicio: { nombre: 'Kia Tech Info', pago: true, precio: null, nota: 'De pago. Precio actual no confirmado.' },
    refs: [SALVAGUARDA],
    confianza: 'alta',
  },
  {
    id: 'nissan', nombre: 'Nissan',
    manualPropietario: { url: 'https://owners.nissanusa.com/', desde: null, cuenta: false,
      nota: 'Gratis; las fuentes no coinciden en desde qué año (2006 o 2013).' },
    servicio: { nombre: 'Nissan Tech Info', pago: true, precio: null, nota: 'De pago. Precio actual no confirmado.' },
    refs: [SALVAGUARDA, 'https://www.edmunds.com/how-to/how-to-find-your-car-owners-manual-online.html'],
    confianza: 'verificar',
  },
].map(m => ({ ...m, nivel: 'referencia', fuente: FUENTES.general }));

export const MARCAS_NOTA = {
  texto: 'El acceso de pago por tiempo corto existe en casi todas las marcas: según la marca va de unos US$10 por 72 horas hasta unos US$44 por hora, y también por día o por VIN. Una alternativa de pago que reúne varias marcas es Autodata (licencia de un día o de un mes).',
  refs: ['https://www.nxtbook.com/mercury/autocare/AutoCareInsiderVol111/index.php?startid=27', 'https://www.aa1car.com/library/oemwebsites.htm', 'https://www.autodata-group.com/ie/cars/subscribe-autodata'],
  nivel: 'referencia', fuente: FUENTES.general, confianza: 'alta',
};
