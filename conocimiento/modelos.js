// Los 50 modelos que más probablemente llegan a un taller de comunas que no son del
// sector oriente de Santiago, y dónde está (si está) su manual del propietario oficial.
//
// Cómo se eligieron: el parque chileno tiene unos 10 años de antigüedad promedio
// (Anuario ANAC 2026), así que a un taller llegan autos vendidos en los últimos
// ~10-15 años. Se tomaron los modelos que aparecen en los rankings oficiales de la ANAC
// (informes de mercado de diciembre 2019 —acumulado a noviembre—, 2021, 2024 y 2025)
// y se priorizaron los que se repiten en más años, los de precio de entrada y los de
// trabajo (camionetas y furgones). No hay datos públicos de parque por comuna, marca
// y modelo: el filtro "sin sector oriente" es un criterio, no una medición.
//
// `anios`: años de ranking ANAC en que aparece (entre los 4 informes leídos).
// `manual.estado`:
//   'chile'      -> PDF oficial publicado por la marca o su importador en Chile
//   'oficial'    -> portal oficial de la marca (global u otro país, en español)
//   'otro_idioma'-> solo encontrado oficial en otro idioma (portugués/inglés)
//   'no_hallado' -> no se encontró en sitios oficiales: pedir al concesionario o
//                   fotografiar el manual impreso del auto
// Solo se citan sitios oficiales de las marcas. Copias en sitios de terceros (Scribd,
// ManualsLib, Opinautos…) no se usan: no tienen permiso del autor.
// La búsqueda fue por marca y modelo, no por año: el manual de otro país o año sirve de
// guía, pero la caja de fusibles se confirma con la tapa de la caja o el manual del auto.

import { FUENTES } from './formato.js';

const ANAC = 'Informes de Mercado Automotor ANAC A.G., diciembre 2019, 2021, 2024 y 2025 (anac.cl)';

const M = (marca, modelo, segmento, anios, manual) => ({ marca, modelo, segmento, anios, manual });
const no = (nota = 'No se encontró en sitios oficiales.') => ({ estado: 'no_hallado', nota });

export const MODELOS_TOP = [
  // ---- Pasajeros ----
  M('Chevrolet', 'Sail', 'pasajeros', [2019, 2021, 2024, 2025], no('chevrolet.cl solo publica la hoja de rescate del Sail. El manual está en el Centro de Propietarios (mi.chevrolet.cl > Manuales de Propietario), que pide crear una cuenta gratuita: lo tiene que hacer el taller.')),
  M('Kia', 'Morning', 'pasajeros', [2019, 2021, 2024, 2025], { estado: 'chile', url: 'https://ownersmanual.kia.com/manual/Picanto?langCode=es_ES&countryCode=B07', nota: 'Portal de Kia con Chile como país (aparece como Picanto). Generaciones: TA hasta ~2016, JA desde ~2017. Manual en versión web; la tabla de fusibles usa íconos.' }),
  M('Hyundai', 'Accent / Verna', 'pasajeros', [2019, 2021, 2024, 2025], { estado: 'otro_idioma', url: 'https://ownersmanual.hyundai.com/full_pdf/BN7i/2024/en_GN', nota: 'Para el All New Accent (desde 2024): manual oficial del Verna BN7i en inglés, la misma generación (medidas y motor 1.497 cc iguales a la ficha de hyundai.cl). Para generaciones anteriores del Accent no hay manual en línea: ni en el portal de Hyundai (solo el RB en coreano) ni en hyundai.cl, que publica solo fichas técnicas (revisado 2026-12-14).' }),
  M('Suzuki', 'Baleno', 'pasajeros', [2019, 2021, 2024, 2025], { estado: 'otro_idioma', url: 'https://marutisuzuki.scene7.com/is/content/maruti/For%20MSIL%20website_Baleno_99011M55T12-74Wpdf', nota: 'Oficial de Maruti Suzuki (India), en inglés: los Suzuki de Chile se fabrican allá. Trae tabla de fusibles con amperaje (extraída); confirmar con la tapa porque el equipamiento cambia por mercado.' }),
  M('Kia', 'Rio', 'pasajeros', [2019], { estado: 'chile', url: 'https://ownersmanual.kia.com/manual/Rio?langCode=es_ES&countryCode=B07', nota: 'Portal de Kia con Chile como país. Generaciones: UB 2014-2017, SC 2021-2023. Tabla de fusibles del Rio 2023 ya extraída (íconos, no números).' }),
  M('Kia', 'Soluto', 'pasajeros', [2021, 2024, 2025], { estado: 'oficial', url: 'https://ownersmanual.kia.com/full_pdf/AB/2020/es_ES', nota: 'Portal global de Kia (código AB), en español. Trae tabla de amperajes.' }),
  M('Hyundai', 'Grand i10', 'pasajeros', [2019, 2024, 2025], { estado: 'chile', url: 'https://www.hyundai.cl/content/uploads/i10.pdf', nota: 'Manual en español publicado por Hyundai Chile, de la generación BA (hecha en India; largo 3765/3995 mm, motores 1.0 y 1.2 Kappa). No está en el portal global de Hyundai (ownersmanual.hyundai.com no tiene la generación BA en ningún país, revisado 2026-12-14). Para la generación siguiente (Grand i10 NIOS, desde 2019) Hyundai India publica su manual en inglés.' }),
  M('Toyota', 'Yaris', 'pasajeros', [2019, 2021, 2024, 2025], { estado: 'otro_idioma', url: 'https://www.toyota.com.br/wp-content/uploads/2018/06/yaris-01999-98811.pdf', nota: 'Oficial de Toyota Brasil, en portugués. En Chile se entrega impreso.' }),
  M('Nissan', 'Versa', 'pasajeros', [2019, 2021, 2024, 2025], { estado: 'chile', url: 'https://www.nissan-cdn.net/content/dam/Nissan/cl/manuals-and-guides/Versa/2021/NISSAN_VERSA_N18.pdf', nota: 'Nissan Chile (nissan.cl/manuales-y-guias.html): Versa N18 2019-2021 y N19 2026. No trae tabla de amperajes.' }),
  M('Suzuki', 'Swift', 'pasajeros', [2021, 2024, 2025], { estado: 'otro_idioma', url: 'https://www.marutisuzuki.com/content/dam/msil/arena/in/en/assets/cars/swift/manuals/Swift_99011M75T08-74W.pdf', nota: 'Oficial de Maruti Suzuki (India), en inglés: los Suzuki de Chile se fabrican allá. Trae tabla de fusibles con amperaje (extraída); confirmar con la tapa porque el equipamiento cambia por mercado.' }),
  M('Suzuki', 'Alto', 'pasajeros', [2019, 2024], { estado: 'otro_idioma', url: 'https://marutisuzuki.scene7.com/is/content/maruti/Alto_99011M53T09-74Wpdf', nota: 'Alto K10 de Maruti Suzuki (India), en inglés. suzuki.cl solo publica la garantía. Trae tabla de fusibles con amperaje (extraída); confirmar con la tapa.' }),
  M('Suzuki', 'Celerio', 'pasajeros', [2024, 2025], { estado: 'otro_idioma', url: 'https://marutisuzuki.scene7.com/is/content/maruti/CELERIO_99011M81R09-74Wpdf', nota: 'Oficial de Maruti Suzuki (India), en inglés: los Suzuki de Chile se fabrican allá. Trae tabla de fusibles con amperaje (extraída); confirmar con la tapa porque el equipamiento cambia por mercado.' }),
  M('Suzuki', 'S-Presso', 'pasajeros', [2021, 2024, 2025], { estado: 'otro_idioma', url: 'https://marutisuzuki.scene7.com/is/content/maruti/S-Presso_99011M62S12-74Epdf', nota: 'Oficial de Maruti Suzuki (India), en inglés: los Suzuki de Chile se fabrican allá. Trae tabla de fusibles con amperaje (extraída); confirmar con la tapa porque el equipamiento cambia por mercado.' }),
  M('MG', 'MG3', 'pasajeros', [2021, 2024, 2025], { estado: 'chile', url: 'https://mgmotors-prod-s3.s3.us-east-2.amazonaws.com/CL/pdp/MG-3/PDf/--manual-mg3-2015.pdf.pdf', nota: 'MG Chile (mgmotor.cl/user-manual): MG3 2015 y New MG3 2025 (gasolina e híbrido). Tablas de fusibles de ambos extraídas.' }),
  M('Mazda', 'Mazda3', 'pasajeros', [2019, 2024, 2025], { estado: 'oficial', url: 'https://owners-manual.mazda.com/', nota: 'Portal global de Mazda en español; Mazda3 no confirmado.' }),
  M('Peugeot', '208', 'pasajeros', [2024, 2025], { estado: 'oficial', url: 'https://www.peugeot.com.ar/content/dam/peugeot/argentina/b2c/our-range/nuevo-208/208-manual-my26.pdf', nota: 'Oficial de Peugeot Argentina (español).' }),
  M('Citroën', 'C3', 'pasajeros', [2024, 2025], { estado: 'chile', url: 'https://www.citroen.cl/content/dam/citroen/chile/modelos/manuales/C3.CC21.pdf', nota: 'Citroën Chile (citroen.cl/servicios/manuales.html), C3 CC21. Tabla de fusibles extraída, con variantes por motor.' }),
  M('Changan', 'Alsvin', 'pasajeros', [2024, 2025], { estado: 'oficial', url: 'https://www.motornation.com.mx/static/agency-go-virtual/Motornation/Manuales_de_Propietario/Manuales_de_Propietario_CHANGAN/Manual_del_propietario__CHANGAN_Alsvin.pdf', nota: 'Publicado por un distribuidor Changan de México (2018). Confirmar versión chilena.' }),
  // ---- SUV ----
  M('Chery', 'Tiggo 2', 'suv', [2019, 2021, 2025], { estado: 'chile', url: 'https://chery.cl/wp-content/uploads/2025/12/Tiggo-2-Manual-de-usuario-2022.pdf', nota: 'Chery Chile (chery.cl/manual-de-usuario-y-garantia), Tiggo 2 2022; también Tiggo 2 Pro y Pro Max. Trae posición y función de cada fusible, sin amperaje (está en la tapa).' }),
  M('Chevrolet', 'Groove', 'suv', [2021, 2024, 2025], { estado: 'chile', url: 'https://www.chevrolet.cl/content/dam/chevrolet/south-america/chile/espanol/index/visid/manuales/tab-years/suvs/groove/manual-propietarios/2026-manual-propietarios-groove.pdf', nota: 'Chevrolet Chile (chevrolet.cl/manuales), Groove 2026. No trae tabla de amperajes.' }),
  M('MG', 'ZS', 'suv', [2019, 2021, 2024, 2025], { estado: 'chile', url: 'https://mgmotors-prod-s3.s3.us-east-2.amazonaws.com/CL/pdp/MG-ZS/PDf/--manual-de-usuario-mg-zs.pdf.pdf', nota: 'MG Chile publica el ZS anterior y el ZS / ZS Hybrid+ 2025. Tablas extraídas: ZS 2025 de Chile y ZS 1.5 de MG Ecuador.' }),
  M('Hyundai', 'Tucson', 'suv', [2019, 2024, 2025], { estado: 'chile', url: 'https://ownersmanual.hyundai.com/full_pdf/NX4/2026/es_GN', nota: 'Portal de Hyundai con Chile como país (es_GN). Generaciones en el portal: NX4e 2021, NX4 2022-2026. Tablas de fusibles de ambas ya extraídas.' }),
  M('Toyota', 'RAV4', 'suv', [2019, 2021, 2024, 2025], no('toyota.cl no publica manuales. Los manuales Toyota de la región no traen tabla de amperajes: mandan a la tapa de la caja.')),
  M('Mazda', 'CX-5', 'suv', [2019, 2024, 2025], { estado: 'oficial', url: 'https://owners-manual.mazda.com/gen/es/cx-5/cx-5_8hd7sp18k.pdf', nota: 'Portal global de Mazda (español).' }),
  M('Nissan', 'Kicks', 'suv', [2019, 2021, 2024], { estado: 'chile', url: 'https://www.nissan-cdn.net/content/dam/Nissan/cl/manuals-and-guides/Kicks/2021/NISSAN_KICKS_P15.pdf', nota: 'Nissan Chile (nissan.cl/manuales-y-guias.html): Kicks P15 2016-2021 y P16 2026. No trae tabla de amperajes.' }),
  M('Kia', 'Sportage', 'suv', [2019], { estado: 'chile', url: 'https://ownersmanual.kia.com/manual/Sportage?langCode=es_ES&countryCode=B07', nota: 'Portal de Kia con Chile como país. Generaciones: SL 2014-2016, QL 2016-2021, NQ5 2022 en adelante.' }),
  M('Nissan', 'Qashqai', 'suv', [2019], { estado: 'chile', url: 'https://www.nissan-cdn.net/content/dam/Nissan/cl/manuals-and-guides/Qashqai/2021/NISSAN_QASHQAI_J11.pdf', nota: 'Nissan Chile: Qashqai J10 2008-2013 y J11 2014-2021. No trae tabla de amperajes.' }),
  M('Ford', 'Territory', 'suv', [2021, 2024, 2025], { estado: 'chile', url: 'https://www.fordservicecontent.com/Ford_Content/Catalog/owner_information/territory_manual.pdf', nota: 'Servidor oficial de Ford; edición 07/2020 que menciona a Ford Chile SpA.' }),
  M('Hyundai', 'Creta', 'suv', [2024, 2025], { estado: 'chile', url: 'https://ownersmanual.hyundai.com/full_pdf/SU2b/2026/es_GN', nota: 'Portal de Hyundai con Chile como país (es_GN). Generación SU2b 2023-2026; tabla de fusibles extraída.' }),
  M('Kia', 'Sonet', 'suv', [2024, 2025], { estado: 'chile', url: 'https://ownersmanual.kia.com/manual/Sonet?langCode=es_ES&countryCode=B07', nota: 'Portal de Kia con Chile como país. Generaciones: QY 2023-2026, QYC 2026-2027.' }),
  M('GWM', 'Jolion', 'suv', [2024, 2025], { estado: 'chile', url: 'https://www.gwm.cl/media/zlkp50pq/jolion-max.pdf', nota: 'GWM Chile (gwm.cl/servicio-al-cliente/manual-propietarios) publica el Jolion Max, no el Jolion anterior. No trae tabla de amperajes (manda a la tapa).' }),
  M('Suzuki', 'Jimny', 'suv', [2024, 2025], { estado: 'otro_idioma', url: 'https://marutisuzuki.scene7.com/is/content/maruti/Jimny%20-99011M80T07-74Wpdf', nota: 'Jimny 5 puertas de Maruti Suzuki (India), en inglés. Trae tabla de fusibles con amperaje (extraída); el Jimny 3 puertas viene de Japón y puede ser distinto.' }),
  M('Chery', 'Tiggo 3', 'suv', [2021], { estado: 'chile', url: 'https://chery.cl/wp-content/uploads/2025/12/Chery-Tiggo-3-PRO_Manual-de-usuario.pdf', nota: 'Chery Chile publica el Tiggo 3 Pro (no el Tiggo 3 anterior). No trae tabla de amperajes.' }),
  M('JAC', 'JS2 / S2', 'suv', [2019, 2021], { estado: 'chile', url: 'https://www.jacautoschile.cl/content/uploads/2025/06/JS2-PRO-Manual-de-usuario.pdf', nota: 'Oficial de JAC Chile (JS2 Pro).' }),
  M('Toyota', 'Corolla Cross', 'suv', [2024, 2025], { estado: 'otro_idioma', url: 'https://assets.sia.toyota.com/publications/en/om-s/OM0A010U/pdf/OM0A010U.pdf', nota: 'Solo hallado el manual de Toyota EE.UU., en inglés (el de Chile viene de Brasil). toyota.cl no publica manuales; los Toyota de la región mandan a la tapa para los amperajes.' }),
  M('Peugeot', '2008', 'suv', [2021, 2024], { estado: 'oficial', url: 'https://www.peugeot.com.ar/content/dam/peugeot/argentina/b2c/our-range/nuevo-2008/sitio/manual-2008.pdf', nota: 'Oficial de Peugeot Argentina (español).' }),
  // ---- Camionetas ----
  M('Mitsubishi', 'L200', 'camioneta', [2019, 2021, 2024, 2025], { estado: 'oficial', url: 'https://www.mitsubishi-motors.mx/content/dam/mitsubishi-motors-mx/descargadebrochure/manuales-y-guias/l200/L200%20Manual%20de%20Propietario.pdf', nota: 'Oficial de Mitsubishi México (español).' }),
  M('Toyota', 'Hilux', 'camioneta', [2019, 2021, 2024, 2025], { estado: 'otro_idioma', url: 'https://toyota.com.br/wp-content/uploads/2018/02/01999-98348-RP-1.pdf', nota: 'Oficial de Toyota Brasil, 2018, portugués.' }),
  M('Nissan', 'NP300 / Navara', 'camioneta', [2019, 2021, 2024], { estado: 'otro_idioma', url: 'https://www.nissan.com.br/content/dam/Nissan/br/site/servicos/manuais/frontier/Manual_Proprietario_FRONTIER_2022.pdf', nota: 'Oficial de Nissan Brasil (Frontier 2022, mismo modelo que NP300/Navara), portugués. No trae tabla de amperajes.' }),
  M('Mazda', 'BT-50', 'camioneta', [2019, 2021, 2024, 2025], { estado: 'oficial', url: 'https://owners-manual.mazda.com/gen/es/bt-50/bt-50_8fx7sl17dt.pdf', nota: 'Portal global de Mazda, 2018 (español).' }),
  M('Ford', 'Ranger', 'camioneta', [2019, 2021, 2024, 2025], { estado: 'chile', url: 'https://www.fordservicecontent.com/Ford_Content/Catalog/owner_information/Ranger_2025_chile.pdf', nota: 'Servidor oficial de Ford; el archivo se llama "chile" pero la portada indica edición Argentina 2024.' }),
  M('Maxus', 'T60', 'camioneta', [2019, 2021, 2024, 2025], no('maxus.cl solo publica fichas técnicas. LDV (mismo modelo en Australia y Nueva Zelanda) tampoco publica el manual.')),
  M('SsangYong / KGM', 'Musso / Actyon', 'camioneta', [2019, 2021, 2024, 2025], { estado: 'chile', url: 'https://www.kgmauto.cl/wp-content/uploads/2026/06/Musso-Q200_compressed.pdf', nota: 'KGM Chile (kgmauto.cl/clientes/manual-del-propietario), Musso Q200. Actyon no publicado. No trae tabla de amperajes.' }),
  M('Chevrolet', 'D-Max / Colorado', 'camioneta', [2019, 2021, 2024, 2025], { estado: 'chile', url: 'https://www.chevrolet.cl/content/dam/chevrolet/south-america/chile/espanol/index/visid/manuales/tab-years/pickups/colorado/manual-propietarios/2024/2024-manual-propietario-colorado.pdf', nota: 'Chevrolet Chile (chevrolet.cl/manuales), Colorado 2024; tabla de fusibles extraída. D-Max: buscar en mi.chevrolet.cl (pide cuenta).' }),
  M('GWM', 'Poer', 'camioneta', [2021, 2024, 2025], { estado: 'chile', url: 'https://www.gwm.cl/media/ldznzjml/poer-24.pdf', nota: 'GWM Chile publica Poer Plus 2.4 y Nueva Poer (2026). No trae tabla de amperajes (manda a la tapa).' }),
  // ---- Comerciales ----
  M('Peugeot', 'Partner', 'comercial', [2019, 2021, 2024, 2025], { estado: 'oficial', url: 'https://www.peugeot.com.ar/content/dam/peugeot/argentina/b2c/our-range/partner-patagonica/fichas-tecnicas/Manual-Partner-Patag%C3%B3nica.pdf', nota: 'Oficial de Peugeot Argentina (Partner Patagónica).' }),
  M('Citroën', 'Berlingo', 'comercial', [2019, 2021, 2024, 2025], { estado: 'chile', url: 'https://www.citroen.cl/content/dam/citroen/chile/modelos/manuales/berlingo.pdf', nota: 'Citroën Chile (citroen.cl/servicios/manuales.html). No trae tabla de amperajes.' }),
  M('Hyundai', 'Porter', 'comercial', [2019, 2021, 2024, 2025], { estado: 'no_hallado', nota: 'No hay manual en línea: el portal de Hyundai no tiene Porter ni H-100 en ningún país, y hyundai.cl solo publica el catálogo y la ficha técnica (revisado 2026-12-14). Pedirlo al concesionario o fotografiar el manual impreso del vehículo.' }),
  M('Kia', 'Frontier', 'comercial', [2019, 2024, 2025], { estado: 'oficial', url: 'https://ownersmanual.kia.com/full_pdf/PU/2022/es_ES', nota: 'Portal global de Kia (código PU), en español. Trae tabla de amperajes.' }),
  M('Chevrolet', 'N300 / N400 Max', 'comercial', [2019, 2021, 2024, 2025], { estado: 'oficial', url: 'https://chevrolet.com.gt/wp-content/uploads/2025/04/25_CHEV_N400.pdf', nota: 'Oficial de Chevrolet Guatemala, N400 2025 (español).' }),
].map(m => ({ ...m, nivel: 'referencia', fuente: ANAC, confianza: 'alta' }));
// Fuera de los 50 del ranking: se agregan porque su manual oficial trae tabla de fusibles (sin años de ranking)
MODELOS_TOP.push(...[
  M('Kia', 'K3', 'pasajeros', [], { estado: 'oficial', url: 'https://ownersmanual.kia.com/full_pdf/BL7M/2025/es_ES', nota: 'Portal global de Kia (código BL7M), en español.' }),
  M('Kia', 'Stonic', 'suv', [], { estado: 'oficial', url: 'https://ownersmanual.kia.com/full_pdf/YBC/2021/es_ES', nota: 'Portal global de Kia (código YBC), en español.' }),
  M('Kia', 'Mohave', 'suv', [], { estado: 'oficial', url: 'https://ownersmanual.kia.com/full_pdf/HM/2017/es_ES', nota: 'Portal global de Kia (código HM), en español.' }),
  M('Hyundai', 'Staria', 'comercial', [], { estado: 'oficial', url: 'https://ownersmanual.hyundai.com/full_pdf/US4/2023/es_ES', nota: 'Portal global de Hyundai (código US4), en español.' }),
  M('Hyundai', 'i20', 'pasajeros', [], { estado: 'oficial', url: 'https://ownersmanual.hyundai.com/full_pdf/BC3/2021/es_ES', nota: 'Portal global de Hyundai (código BC3, hecho en Europa), en español. Compara la caja: el i20 hecho en India puede cambiar.' }),
  M('Hyundai', 'i30', 'pasajeros', [], { estado: 'oficial', url: 'https://ownersmanual.hyundai.com/full_pdf/PDE/2018/es_ES', nota: 'Portal global de Hyundai (código PDE), en español.' }),
  M('Suzuki', 'Dzire', 'pasajeros', [], { estado: 'otro_idioma', url: 'https://marutisuzuki.scene7.com/is/content/maruti/Dzire-99011M55U06-74Wpdf', nota: 'Oficial de Maruti Suzuki (India), en inglés.' }),
  M('Suzuki', 'Ertiga', 'suv', [], { estado: 'otro_idioma', url: 'https://marutisuzuki.scene7.com/is/content/maruti/ERTIGA_99011M75UD1-74Epdf', nota: 'Oficial de Maruti Suzuki (India), en inglés.' }),
  M('Mitsubishi', 'ASX', 'suv', [], { estado: 'otro_idioma', url: 'https://mitsubishi-motors.co.uk/wp-content/uploads/2026/02/20MY-ASX-Owners-Manual.pdf', nota: 'Oficial de Mitsubishi Reino Unido, en inglés.' }),
  M('Mitsubishi', 'Colt', 'pasajeros', [], { estado: 'otro_idioma', url: 'https://mitsubishi-motors.co.uk/wp-content/uploads/2026/02/11MY-Colt-Owners-Manual.pdf', nota: 'Oficial de Mitsubishi Reino Unido, en inglés. Colt europeo: compara la caja, el hecho en Japón puede cambiar.' }),
  M('Mitsubishi', 'Grandis', 'suv', [], { estado: 'otro_idioma', url: 'https://mitsubishi-motors.co.uk/wp-content/uploads/2026/02/08MY-Grandis-Owners-Manual.pdf', nota: 'Oficial de Mitsubishi Reino Unido, en inglés.' }),
  M('Mitsubishi', 'Montero', 'suv', [], { estado: 'otro_idioma', url: 'https://mitsubishi-motors.co.uk/wp-content/uploads/2026/02/17MY-Shogun-Owners-Manual.pdf', nota: 'Oficial de Mitsubishi Reino Unido, en inglés. Allá se llama Shogun.' }),
  M('Mitsubishi', 'Outlander', 'suv', [], { estado: 'otro_idioma', url: 'https://mitsubishi-motors.co.uk/wp-content/uploads/2026/02/20MY-Outlander-Petrol-Owners-Manual_compressed.pdf', nota: 'Oficial de Mitsubishi Reino Unido, en inglés.' }),
  M('Mitsubishi', 'Lancer', 'pasajeros', [], { estado: 'otro_idioma', url: 'https://mitsubishi-motors.co.uk/wp-content/uploads/2026/02/11MY-Lancer-Saloon-Owners-Manual.pdf', nota: 'Oficial de Mitsubishi Reino Unido, en inglés.' }),
  M('Mitsubishi', 'Mirage', 'pasajeros', [], { estado: 'otro_idioma', url: 'https://mitsubishi-motors.co.uk/wp-content/uploads/2026/02/19MY-Mirage-Owners-Manual.pdf', nota: 'Oficial de Mitsubishi Reino Unido, en inglés.' }),
  M('Mitsubishi', 'Montero Sport', 'suv', [], { estado: 'otro_idioma', url: 'https://mitsubishi-motors.co.uk/wp-content/uploads/2026/02/18MY-Shogun-Sport-Owners-Manual_compressed.pdf', nota: 'Oficial de Mitsubishi Reino Unido, en inglés. Allá se llama Shogun Sport.' }),
  M('Renault', 'Logan', 'pasajeros', [], { estado: 'chile', url: 'https://cdn.group.renault.com/ren/cl/home/after-sales/manuales/docs/2026/nov/symbol.pdf.asset.pdf/1795620097655.pdf', nota: 'Oficial de Renault Chile, en español.' }),
  M('Renault', 'Sandero', 'pasajeros', [], { estado: 'chile', url: 'https://cdn.group.renault.com/ren/cl/home/after-sales/manuales/docs/2026/nov/symbol.pdf.asset.pdf/1795620097655.pdf', nota: 'Oficial de Renault Chile, en español.' }),
  M('Renault', 'Symbol', 'pasajeros', [], { estado: 'chile', url: 'https://cdn.group.renault.com/ren/cl/home/after-sales/manuales/docs/2026/nov/symbol.pdf.asset.pdf/1795620097655.pdf', nota: 'Oficial de Renault Chile, en español. El mismo manual cubre Logan, Sandero, Stepway y Symbol.' }),
  M('Renault', 'Duster', 'suv', [], { estado: 'chile', url: 'https://cdn.group.renault.com/ren/cl/home/after-sales/manuales/docs/2026/nov/manual-renault-duster-julio-2022.pdf.asset.pdf/1795621803911.pdf', nota: 'Oficial de Renault Chile, en español.' }),
  M('Renault', 'Oroch', 'camioneta', [], { estado: 'oficial', url: 'https://cdn.group.renault.com/ren/mx/mex/servicio-posventa/manuales/Manual_Oroch_2023.pdf.asset.pdf/1668200113381.pdf', nota: 'Oficial de Renault México, en español.' }),
  M('Renault', 'Captur', 'suv', [], { estado: 'oficial', url: 'https://cdn.group.renault.com/ren/co/manuales/captur-ph2/NU1406-4-HHA-ph2-ESP-999105082S-06-2022.pdf.asset.pdf/1665082464326.pdf', nota: 'Oficial de Renault Colombia, en español. Compara la caja: el Captur hecho en Europa puede cambiar.' }),
  M('Renault', 'Kwid', 'pasajeros', [], { estado: 'chile', url: 'https://cdn.group.renault.com/ren/cl/home/after-sales/manuales/docs/2026/nov/manual-renault-kwid-julio-2022.pdf.asset.pdf/1795622361935.pdf', nota: 'Oficial de Renault Chile, en español.' }),
  M('Renault', 'Kangoo', 'comercial', [], { estado: 'oficial', url: 'https://cdn.group.renault.com/ren/co/manuales/nueva-kangoo/NU_1272_4_X67_999101309S_GA_09_2019.pdf.asset.pdf/1644937397272.pdf', nota: 'Oficial de Renault Colombia, en español. Es el Kangoo hecho en Argentina (base Dokker): compara la caja, el europeo es distinto.' }),
  M('Renault', 'Kardian', 'suv', [], { estado: 'oficial', url: 'https://cdn.group.renault.com/ren/co/manuales/kardian/NU-1461-3-XJF-999101955V-042025.pdf.asset.pdf/1762985086193.pdf', nota: 'Oficial de Renault Colombia, en español.' }),
  M('Renault', 'Boreal', 'suv', [], { estado: 'chile', url: 'https://cdn.group.renault.com/ren/cl/home/after-sales/manuales/docs/2026/nov/boreal-2026.pdf.asset.pdf/1795620034718.pdf', nota: 'Oficial de Renault Chile, en español.' }),
  M('Renault', 'Fluence', 'pasajeros', [], { estado: 'oficial', url: 'https://cdn.group.renault.com/ren/co/manuales/fluence/NU_1141_5_X38_999100869R_A5_06_2017.pdf.asset.pdf/1644937389504.pdf', nota: 'Oficial de Renault Colombia, en español.' }),
  M('Renault', 'Koleos', 'suv', [], { estado: 'chile', url: 'https://cdn.group.renault.com/ren/cl/home/after-sales/manuales/docs/2026/nov/koleos-e-tech-hybrid.pdf.asset.pdf/1795620054574.pdf', nota: 'Oficial de Renault Chile, en español.' }),
  M('Chevrolet', 'Onix', 'pasajeros', [], { estado: 'chile', url: 'https://www.chevrolet.cl/content/dam/chevrolet/south-america/chile/espanol/index/visid/manuales/tab-years/cars/onix/manua-propietarios/2026-manual-propietario-onix-onix-plus.pdf', nota: 'Oficial de Chevrolet Chile, en español.' }),
  M('Chevrolet', 'Montana', 'camioneta', [], { estado: 'chile', url: 'https://www.chevrolet.cl/content/dam/chevrolet/south-america/chile/espanol/index/visid/manuales/tab-years/pickups/montana/manual-propietarios/2027-manual-propietario-montana.pdf', nota: 'Oficial de Chevrolet Chile, en español.' }),
  M('Chevrolet', 'Tracker', 'suv', [], { estado: 'chile', url: 'https://www.chevrolet.cl/content/dam/chevrolet/south-america/chile/espanol/index/visid/manuales/tab-years/suvs/tracker/manual-propietarios/2027-manual-propietario-tracker.pdf', nota: 'Oficial de Chevrolet Chile, en español.' }),
  M('Chevrolet', 'Spin', 'suv', [], { estado: 'oficial', url: 'https://www.chevrolet.com.co/content/dam/chevrolet/south-america/colombia/espanol/index/manuales/camionetas/2--spin/manual-propietario-spin-2024-2025-2026.pdf', nota: 'Oficial de Chevrolet Colombia, en español.' }),
  M('MG', 'HS', 'suv', [], { estado: 'chile', url: 'https://mgmotors-prod-s3.s3.us-east-2.amazonaws.com/CL/pdp/MG-HS/PDf/manual-mg-hs.pdf.pdf', nota: 'Oficial de MG Chile, en español.' }),
  M('MG', 'ZX', 'suv', [], { estado: 'chile', url: 'https://mgmotors-prod-s3.s3.us-east-2.amazonaws.com/CL/pdp/MG-ZX/PDf/manual_mg-zx.pdf.pdf.pdf', nota: 'Oficial de MG Chile, en español.' }),
  M('MG', 'ONE', 'suv', [], { estado: 'chile', url: 'https://mgmotors-prod-s3.s3.us-east-2.amazonaws.com/CL/pdp/MG-ONE/PDf/manual_mg-one-2.pdf.pdf', nota: 'Oficial de MG Chile, en español.' }),
  M('MG', 'RX5', 'suv', [], { estado: 'chile', url: 'https://mgmotors-prod-s3.s3.us-east-2.amazonaws.com/CL/pdp/MG-RX5/PDf/--manual-de-usuario-rx5.pdf.pdf', nota: 'Oficial de MG Chile, en español.' }),
  M('MG', 'RX9', 'suv', [], { estado: 'chile', url: 'https://mgmotors-prod-s3.s3.us-east-2.amazonaws.com/CL/pdp/MG-RX9/PDf/rx9-es.pdf.pdf', nota: 'Oficial de MG Chile, en español.' }),
  M('MG', 'GT', 'pasajeros', [], { estado: 'chile', url: 'https://mgmotors-prod-s3.s3.us-east-2.amazonaws.com/CL/pdp/MG-GT/PDf/--manual--mg--gt-2017.pdf.pdf', nota: 'Oficial de MG Chile, en español.' }),
  M('MG', 'MG5', 'pasajeros', [], { estado: 'chile', url: 'https://mgmotors-prod-s3.s3.us-east-2.amazonaws.com/CL/pdp/MG-5/PDf/--manual-new-mg5.pdf.pdf', nota: 'Oficial de MG Chile, en español.' }),
  M('Geely', 'Coolray', 'suv', [], { estado: 'chile', url: 'https://www.geely.cl/content/uploads/2024/10/SX11-Coolray-_compressed.pdf', nota: 'Oficial de Geely Chile, en español.' }),
  M('Geely', 'Okavango', 'suv', [], { estado: 'chile', url: 'https://www.geely.cl/content/uploads/2024/12/G836-J1%E7%94%A8%E6%88%B7%E6%89%8B%E5%86%8C-%E8%A5%BF%E7%8F%AD%E7%89%99%E8%AF%AD-V1.0-20231013-1.pdf', nota: 'Oficial de Geely Chile, en español.' }),
  M('Geely', 'Starray', 'suv', [], { estado: 'chile', url: 'https://www.geely.cl/content/uploads/2024/12/Starray-manuel-usuario.pdf', nota: 'Oficial de Geely Chile, en español.' }),
  M('Geely', 'EX2', 'suv', [], { estado: 'chile', url: 'https://www.geely.cl/content/uploads/2026/05/Owners%C2%B4s-manual-%E5%90%89%E5%88%A9E22H-G%E4%BD%8E%E6%A0%87%E5%B7%A6%E8%88%B5%E8%BD%A6%E5%9E%8B%E7%94%A8%E6%88%B7%E6%89%8B%E5%86%8C-%E8%A5%BF%E7%8F%AD%E7%89%99%E8%AF%AD-V1.1-20251112_compressed_1.pdf', nota: 'Oficial de Geely Chile, en español.' }),
  M('Geely', 'EX5', 'suv', [], { estado: 'chile', url: 'https://www.geely.cl/content/uploads/2025/06/Owner%C2%B4s-manual-00-E245-J1Geeky-EX5_compressed.pdf', nota: 'Oficial de Geely Chile, en español.' }),
  M('Citroën', 'C3 Aircross', 'suv', [], { estado: 'chile', url: 'https://www.citroen.cl/content/dam/citroen/chile/modelos/manuales/Aircross.CC24.pdf', nota: 'Oficial de Citroën Chile, en español.' }),
  M('Citroën', 'Basalt', 'suv', [], { estado: 'chile', url: 'https://www.citroen.cl/content/dam/citroen/chile/modelos/manuales/Basalt.CC22.pdf', nota: 'Oficial de Citroën Chile, en español.' }),
  M('Fiat', 'Pulse', 'suv', [], { estado: 'chile', url: 'https://www.fiat.cl/content/dam/fiat/chile/modelos/manuales/manual_pulse.pdf', nota: 'Oficial de Fiat Chile (fiat.cl/servicios/manuales.html), en español.' }),
  M('Fiat', 'Fastback', 'suv', [], { estado: 'chile', url: 'https://www.fiat.cl/content/dam/fiat/chile/modelos/manuales/manual_fastback.pdf', nota: 'Oficial de Fiat Chile (fiat.cl/servicios/manuales.html), en español.' }),
].map(m => ({ ...m, nivel: 'referencia', fuente: 'Manual del propietario de la marca', confianza: 'alta' })));

export const ESTADOS_MANUAL = {
  chile: 'Oficial, publicado para Chile',
  oficial: 'Oficial de la marca (portal global u otro país, en español)',
  otro_idioma: 'Oficial, solo en otro idioma',
  no_hallado: 'No hallado en sitios oficiales',
};

export const MODELOS_NOTA = {
  texto: 'En Chile el manual del propietario se entrega impreso con el auto (lo indica, por ejemplo, la libreta de garantía de Kia Chile). Para los modelos "no hallado" quedan dos caminos legales: pedirlo al concesionario o servicio técnico con el VIN, o fotografiar las páginas de fusibles del manual que viene en la guantera cuando el auto llega al taller.',
  refs: ['https://www.kia.com/content/dam/kwcms/cl/es/files/garantia-kia/Libreta-Garant%C3%ADa-KIA-5a%C3%B1os.pdf'],
  nivel: 'referencia', fuente: FUENTES.general, confianza: 'alta',
};
