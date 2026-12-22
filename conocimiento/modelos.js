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
// `manual` solo cita sitios oficiales de las marcas. Copias en sitios de terceros (Scribd,
// ManualsLib, Opinautos…) no se citan aquí. Excepción pedida por el dueño (2026-12-22, uso interno): las tablas de
// fusibles de los modelos sin tabla de la marca salen de copias de terceros (`fuente.tercero`), y los modelos
// de conocimiento/modelos-mas.js solo tienen esas.
// La búsqueda fue por marca y modelo, no por año: el manual de otro país o año sirve de
// guía, pero la caja de fusibles se confirma con la tapa de la caja o el manual del auto.

import { FUENTES } from './formato.js';
import { MODELOS_MAS } from './modelos-mas.js';

const ANAC = 'Informes de Mercado Automotor ANAC A.G., diciembre 2019, 2021, 2024 y 2025 (anac.cl)';

const M = (marca, modelo, segmento, anios, manual) => ({ marca, modelo, segmento, anios, manual });
const no = (nota = 'No se encontró en sitios oficiales.') => ({ estado: 'no_hallado', nota });

export const MODELOS_TOP = [
  // ---- Pasajeros ----
  M('Chevrolet', 'Sail', 'pasajeros', [2019, 2021, 2024, 2025], { estado: 'chile', url: 'https://www.chevrolet.cl/content/dam/chevrolet/south-america/chile/espanol/index/fichas-tecnicas/manuales/pdf/manual-sail.pdf', nota: 'Manual de Chevrolet Chile, Sail 2020, con esquema y circuitos de las dos cajas, sin amperes. El manual 2024 (fichas-tecnicas/manuales/pdf/sail/dic/manual-sail.pdf) manda a la tapa.' }),
  M('Kia', 'Morning', 'pasajeros', [2019, 2021, 2024, 2025], { estado: 'chile', url: 'https://ownersmanual.kia.com/manual/Picanto?langCode=es_ES&countryCode=B07', nota: 'Portal de Kia con Chile como país (aparece como Picanto). Generaciones: TA hasta ~2016, JA desde ~2017. Manual en versión web; la tabla de fusibles usa íconos.' }),
  M('Hyundai', 'Accent / Verna', 'pasajeros', [2019, 2021, 2024, 2025], { estado: 'otro_idioma', url: 'https://ownersmanual.hyundai.com/full_pdf/BN7i/2024/en_GN', nota: 'Para el All New Accent (desde 2024): manual oficial del Verna BN7i en inglés, la misma generación (medidas y motor 1.497 cc iguales a la ficha de hyundai.cl). Para generaciones anteriores del Accent no hay manual en línea: ni en el portal de Hyundai (solo el RB en coreano) ni en hyundai.cl, que publica solo fichas técnicas (revisado 2026-12-14).' }),
  M('Suzuki', 'Baleno', 'pasajeros', [2019, 2021, 2024, 2025], { estado: 'otro_idioma', url: 'https://marutisuzuki.scene7.com/is/content/maruti/For%20MSIL%20website_Baleno_99011M55T12-74Wpdf', nota: 'Oficial de Maruti Suzuki (India), en inglés: los Suzuki de Chile se fabrican allá. Trae tabla de fusibles con amperaje (extraída); confirmar con la tapa porque el equipamiento cambia por mercado.' }),
  M('Kia', 'Rio', 'pasajeros', [2019], { estado: 'chile', url: 'https://ownersmanual.kia.com/manual/Rio?langCode=es_ES&countryCode=B07', nota: 'Portal de Kia con Chile como país. Generaciones: UB 2014-2017, SC 2021-2023. Tabla de fusibles del Rio 2023 ya extraída (íconos, no números).' }),
  M('Kia', 'Soluto', 'pasajeros', [2021, 2024, 2025], { estado: 'oficial', url: 'https://ownersmanual.kia.com/full_pdf/AB/2020/es_ES', nota: 'Portal global de Kia (código AB), en español. Trae tabla de amperajes.' }),
  M('Hyundai', 'Grand i10', 'pasajeros', [2019, 2024, 2025], { estado: 'chile', url: 'https://www.hyundai.cl/content/uploads/i10.pdf', nota: 'Manual en español publicado por Hyundai Chile, de la generación BA (hecha en India; largo 3765/3995 mm, motores 1.0 y 1.2 Kappa). No está en el portal global de Hyundai (ownersmanual.hyundai.com no tiene la generación BA en ningún país, revisado 2026-12-14). Para la generación siguiente (Grand i10 NIOS, desde 2019) Hyundai India publica su manual en inglés.' }),
  M('Toyota', 'Yaris', 'pasajeros', [2019, 2021, 2024, 2025], { estado: 'otro_idioma', url: 'https://manual.toyota.jp/pdf/vitz/vitz_201205.pdf', nota: 'Oficial de Toyota Japón, en japonés: trae la tabla de fusibles. Las ediciones más nuevas mandan a la tapa de la caja.' }),
  M('Nissan', 'Versa', 'pasajeros', [2019, 2021, 2024, 2025], { estado: 'chile', url: 'https://www.nissan-cdn.net/content/dam/Nissan/cl/manuals-and-guides/Versa/2021/NISSAN_VERSA_N18.pdf', nota: 'Nissan Chile (nissan.cl/manuales-y-guias.html): Versa N18 2019-2021 y N19 2026. No trae tabla de amperajes.' }),
  M('Suzuki', 'Swift', 'pasajeros', [2021, 2024, 2025], { estado: 'otro_idioma', url: 'https://www.marutisuzuki.com/content/dam/msil/arena/in/en/assets/cars/swift/manuals/Swift_99011M75T08-74W.pdf', nota: 'Oficial de Maruti Suzuki (India), en inglés: los Suzuki de Chile se fabrican allá. Trae tabla de fusibles con amperaje (extraída); confirmar con la tapa porque el equipamiento cambia por mercado.' }),
  M('Suzuki', 'Alto', 'pasajeros', [2019, 2024], { estado: 'otro_idioma', url: 'https://marutisuzuki.scene7.com/is/content/maruti/Alto_99011M53T09-74Wpdf', nota: 'Alto K10 de Maruti Suzuki (India), en inglés. suzuki.cl solo publica la garantía. Trae tabla de fusibles con amperaje (extraída); confirmar con la tapa.' }),
  M('Suzuki', 'Celerio', 'pasajeros', [2024, 2025], { estado: 'otro_idioma', url: 'https://marutisuzuki.scene7.com/is/content/maruti/CELERIO_99011M81R09-74Wpdf', nota: 'Oficial de Maruti Suzuki (India), en inglés: los Suzuki de Chile se fabrican allá. Trae tabla de fusibles con amperaje (extraída); confirmar con la tapa porque el equipamiento cambia por mercado.' }),
  M('Suzuki', 'S-Presso', 'pasajeros', [2021, 2024, 2025], { estado: 'otro_idioma', url: 'https://marutisuzuki.scene7.com/is/content/maruti/S-Presso_99011M62S12-74Epdf', nota: 'Oficial de Maruti Suzuki (India), en inglés: los Suzuki de Chile se fabrican allá. Trae tabla de fusibles con amperaje (extraída); confirmar con la tapa porque el equipamiento cambia por mercado.' }),
  M('MG', 'MG3', 'pasajeros', [2021, 2024, 2025], { estado: 'chile', url: 'https://mgmotors-prod-s3.s3.us-east-2.amazonaws.com/CL/pdp/MG-3/PDf/--manual-mg3-2015.pdf.pdf', nota: 'MG Chile (mgmotor.cl/user-manual): MG3 2015 y New MG3 2025 (gasolina e híbrido). Tablas de fusibles de ambos extraídas.' }),
  M('Mazda', 'Mazda3', 'pasajeros', [2019, 2024, 2025], { estado: 'oficial', url: 'https://owners-manual.mazda.com/gen/es/mazda3/mazda3_8hd1sp19b/contents/07031602.html', nota: 'Portal global de Mazda (español) y Mazda Canadá.' }),
  M('Peugeot', '208', 'pasajeros', [2024, 2025], { estado: 'oficial', url: 'https://www.peugeot.com.ar/content/dam/peugeot/argentina/b2c/our-range/nuevo-208/208-manual-my26.pdf', nota: 'Oficial de Peugeot Argentina (español).' }),
  M('Citroën', 'C3', 'pasajeros', [2024, 2025], { estado: 'chile', url: 'https://www.citroen.cl/content/dam/citroen/chile/modelos/manuales/C3.CC21.pdf', nota: 'Citroën Chile (citroen.cl/servicios/manuales.html), C3 CC21. Tabla de fusibles extraída, con variantes por motor.' }),
  M('Changan', 'Alsvin', 'pasajeros', [2024, 2025], { estado: 'oficial', url: 'https://www.motornation.com.mx/static/agency-go-virtual/Motornation/Manuales_de_Propietario/Manuales_de_Propietario_CHANGAN/Manual_del_propietario__CHANGAN_Alsvin.pdf', nota: 'Publicado por un distribuidor Changan de México (2018). Confirmar versión chilena.' }),
  // ---- SUV ----
  M('Chery', 'Tiggo 2', 'suv', [2019, 2021, 2025], { estado: 'chile', url: 'https://chery.cl/wp-content/uploads/2025/12/Tiggo-2-Manual-de-usuario-2022.pdf', nota: 'Chery Chile (chery.cl/manual-de-usuario-y-garantia), Tiggo 2 2022; también Tiggo 2 Pro y Pro Max. Trae posición y función de cada fusible, sin amperaje (está en la tapa).' }),
  M('Chevrolet', 'Groove', 'suv', [2021, 2024, 2025], { estado: 'chile', url: 'https://www.chevrolet.cl/content/dam/chevrolet/south-america/chile/espanol/index/visid/manuales/tab-years/suvs/groove/manual-propietarios/2026-manual-propietarios-groove.pdf', nota: 'Chevrolet Chile (chevrolet.cl/manuales), Groove 2026. No trae tabla de amperajes. Tampoco los de Chevrolet México 2023, 2026 y 2027: dan solo la ubicación de las cajas.' }),
  M('MG', 'ZS', 'suv', [2019, 2021, 2024, 2025], { estado: 'chile', url: 'https://mgmotors-prod-s3.s3.us-east-2.amazonaws.com/CL/pdp/MG-ZS/PDf/--manual-de-usuario-mg-zs.pdf.pdf', nota: 'MG Chile publica el ZS anterior y el ZS / ZS Hybrid+ 2025. Tablas extraídas: ZS 2025 de Chile y ZS 1.5 de MG Ecuador.' }),
  M('Hyundai', 'Tucson', 'suv', [2019, 2024, 2025], { estado: 'chile', url: 'https://ownersmanual.hyundai.com/full_pdf/NX4/2026/es_GN', nota: 'Portal de Hyundai con Chile como país (es_GN). Generaciones en el portal: NX4e 2021, NX4 2022-2026. Tablas de fusibles de ambas ya extraídas.' }),
  M('Toyota', 'RAV4', 'suv', [2019, 2021, 2024, 2025], { estado: 'otro_idioma', url: 'https://manual.toyota.jp/pdf/rav4/rav4_201312.pdf', nota: 'Oficial de Toyota Japón, en japonés: trae la tabla de fusibles. Las ediciones más nuevas mandan a la tapa de la caja.' }),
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
  M('Toyota', 'Hilux', 'camioneta', [2019, 2021, 2024, 2025], { estado: 'oficial', url: 'https://s3.amazonaws.com/cd-content.cd-1.prod.tweddle.com/4324c7bd-9003-4e10-89ff-af26508c44d2/pdf/es_es/c4ca2890_70af_4df7_b8db_215f882d4eca.pdf', nota: 'Oficial de Toyota Europa, en español, para la Hilux 2005-2015. Desde 2016 el manual manda a la tapa de la caja (revisados Europa, Japón y México 2024, 2026 y 2027).' }),
  M('Nissan', 'NP300 / Navara', 'camioneta', [2019, 2021, 2024], { estado: 'otro_idioma', url: 'https://www.nissan.com.br/content/dam/Nissan/br/site/servicos/manuais/frontier/Manual_Proprietario_FRONTIER_2022.pdf', nota: 'Oficial de Nissan Brasil (Frontier 2022, mismo modelo que NP300/Navara), portugués. No trae tabla de amperajes.' }),
  M('Mazda', 'BT-50', 'camioneta', [2019, 2021, 2024, 2025], { estado: 'oficial', url: 'https://owners-manual.mazda.com/gen/es/bt-50/bt-50_8fx7sl17dt.pdf', nota: 'Portal global de Mazda, 2018 (español).' }),
  M('Ford', 'Ranger', 'camioneta', [2019, 2021, 2024, 2025], { estado: 'chile', url: 'https://www.fordservicecontent.com/Ford_Content/Catalog/owner_information/Ranger_2025_chile.pdf', nota: 'Servidor oficial de Ford; el archivo se llama "chile" pero la portada indica edición Argentina 2024.' }),
  M('Maxus', 'T60', 'camioneta', [2019, 2021, 2024, 2025], { estado: 'oficial', url: 'https://www.maxusmotors.ch/images/bedienungsanleitungen/DE/T60Max%20user%20manual%20EN-komprimiert-compressed_1_compressed.pdf', nota: 'Oficial del importador de Maxus en Suiza, en inglés, traducido. maxus.cl solo publica fichas técnicas.' }),
  M('SsangYong / KGM', 'Musso / Actyon', 'camioneta', [2019, 2021, 2024, 2025], { estado: 'chile', url: 'https://www.kgmauto.cl/wp-content/uploads/2026/06/Musso-Q200_compressed.pdf', nota: 'KGM Chile (kgmauto.cl/clientes/manual-del-propietario), Musso Q200. Actyon no publicado. No trae tabla de amperajes.' }),
  M('Chevrolet', 'D-Max / Colorado', 'camioneta', [2019, 2021, 2024, 2025], { estado: 'chile', url: 'https://www.chevrolet.cl/content/dam/chevrolet/south-america/chile/espanol/index/visid/manuales/tab-years/pickups/colorado/manual-propietarios/2024/2024-manual-propietario-colorado.pdf', nota: 'Chevrolet Chile (chevrolet.cl/manuales), Colorado 2024; tabla de fusibles extraída. D-Max: buscar en mi.chevrolet.cl (pide cuenta).' }),
  M('GWM', 'Poer', 'camioneta', [2021, 2024, 2025], { estado: 'chile', url: 'https://www.gwm.cl/media/ldznzjml/poer-24.pdf', nota: 'GWM Chile publica Poer Plus 2.4 y Nueva Poer (2026). No trae tabla de amperajes (manda a la tapa).' }),
  // ---- Comerciales ----
  M('Peugeot', 'Partner', 'comercial', [2019, 2021, 2024, 2025], { estado: 'oficial', url: 'https://www.peugeot.com.ar/content/dam/peugeot/argentina/b2c/our-range/partner-patagonica/fichas-tecnicas/Manual-Partner-Patag%C3%B3nica.pdf', nota: 'Oficial de Peugeot Argentina (Partner Patagónica).' }),
  M('Citroën', 'Berlingo', 'comercial', [2019, 2021, 2024, 2025], { estado: 'chile', url: 'https://www.citroen.cl/content/dam/citroen/chile/modelos/manuales/berlingo.pdf', nota: 'Citroën Chile (citroen.cl/servicios/manuales.html). No trae tabla de amperajes.' }),
  M('Hyundai', 'Porter', 'comercial', [2019, 2021, 2024, 2025], { estado: 'oficial', url: 'https://ownersmanual.hyundai.com/full_pdf/HR/2023/es_GN', nota: 'Portal global de Hyundai (código HR), en español. Ediciones 2010, 2012, 2017 y 2020 a 2023.' }),
  M('Kia', 'Frontier', 'comercial', [2019, 2024, 2025], { estado: 'oficial', url: 'https://ownersmanual.kia.com/full_pdf/PU/2022/es_ES', nota: 'Portal global de Kia (código PU), en español. Trae tabla de amperajes.' }),
  M('Chevrolet', 'N300 / N400 Max', 'comercial', [2019, 2021, 2024, 2025], { estado: 'oficial', url: 'https://chevrolet.com.gt/wp-content/uploads/2025/04/25_CHEV_N400.pdf', nota: 'Oficial de Chevrolet Guatemala, N400 2025 (español).' }),
  // --- te-v64
  M('Chevrolet', 'Aveo', 'pasajeros', [], { estado: 'oficial', url: 'https://www.chevrolet.com.ec/content/dam/Chevrolet/lat-am/Ecuador/nscwebsite/es/Home/Owners/Vehicle%20Manuals/02_PDF/MANUAL%20AVEO%20T-250%20ADVANCE.pdf', nota: 'Oficial de Chevrolet Ecuador, en español.' }),
  M('Chevrolet', 'Trailblazer', 'suv', [], { estado: 'chile', url: 'https://www.chevrolet.cl/content/dam/chevrolet/south-america/chile/espanol/index/fichas-tecnicas/manuales/pdf/manual-trailblazer.pdf', nota: 'Oficial de Chevrolet Chile, en español.' }),
  M('Chevrolet', 'Traverse', 'suv', [], { estado: 'chile', url: 'https://www.chevrolet.cl/content/dam/chevrolet/south-america/chile/espanol/index/fichas-tecnicas/manuales/pdf/manual-traverse.pdf', nota: 'Oficial de Chevrolet Chile, en español.' }),
  M('Chevrolet', 'Tahoe', 'suv', [], { estado: 'chile', url: 'https://www.chevrolet.cl/content/dam/chevrolet/south-america/chile/espanol/index/fichas-tecnicas/manuales/pdf/manual-tahoe.pdf', nota: 'Oficial de Chevrolet Chile, en español.' }),
  M('Chevrolet', 'Silverado', 'camioneta', [], { estado: 'oficial', url: 'https://www.chevrolet.com.ec/content/dam/chevrolet/south-america/ecuador/espanol/index/manuales/camionetas/silverado/manual-propietario-silverado-2026.pdf', nota: 'Oficial de Chevrolet Ecuador, en español.' }),
  // --- fin te-v64
  // --- te-v65
  M('Maxus', 'Deliver 7', 'comercial', [], { estado: 'oficial', url: 'https://www.maxusmotors.ch/images/bedienungsanleitungen/DE/D7-user%20manua-MT-20240426-EN-compressed.pdf', nota: 'Oficial del importador de Maxus en Suiza, en inglés, traducido.' }),
  M('Maxus', 'Deliver 9', 'comercial', [], { estado: 'oficial', url: 'https://www.maxusmotors.ch/images/bedienungsanleitungen/DE/DELIVER9-24MY%20User%20Manual_compressed.pdf', nota: 'Oficial del importador de Maxus en Suiza, en inglés, traducido.' }),
  // --- fin te-v65
  // --- te-v66
  M('Mazda', 'Mazda2', 'pasajeros', [], { estado: 'oficial', url: 'https://owners-manual.mazda.com/gen/es/mazda2/mazda2_8hv1sp19i/contents/07031602.html', nota: 'Portal global de Mazda (español).' }),
  M('Mazda', 'Mazda6', 'pasajeros', [], { estado: 'oficial', url: 'https://owners-manual.mazda.com/gen/es/mazda6/mazda6_8gk5sp18c/contents/07031602.html', nota: 'Portal global de Mazda (español).' }),
  M('Mazda', 'CX-3', 'suv', [], { estado: 'oficial', url: 'https://owners-manual.mazda.com/gen/es/cx-3/cx-3_8gt6sp18f/contents/07031602.html', nota: 'Portal global de Mazda (español).' }),
  M('Mazda', 'CX-30', 'suv', [], { estado: 'oficial', url: 'https://owners-manual.mazda.com/gen/es/cx-30/cx-30_8hq3sp19i/contents/07031602.html', nota: 'Portal global de Mazda (español).' }),
  M('Mazda', 'CX-9', 'suv', [], { estado: 'oficial', url: 'https://owners-manual.mazda.com/gen/es/cx-9/cx-9_8hw8sp19k/contents/07031602.html', nota: 'Portal global de Mazda (español).' }),
  M('Mazda', 'MX-5', 'pasajeros', [], { estado: 'oficial', url: 'https://owners-manual.mazda.com/gen/es/mx-5/mx-5_8jb1sp19k/contents/07031602.html', nota: 'Portal global de Mazda (español).' }),
  // --- fin te-v66
  // --- te-v67
  M('Toyota', 'Land Cruiser Prado', 'suv', [], { estado: 'otro_idioma', url: 'https://manual.toyota.jp/pdf/landcruiserprado/landcruiserprado_201210.pdf', nota: 'Oficial de Toyota Japón, en japonés.' }),
  // --- fin te-v67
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
  M('Toyota', 'Aygo', 'pasajeros', [], { estado: 'oficial', url: 'https://s3.amazonaws.com/cd-content.cd-1.prod.tweddle.com/120c3b78-56a3-44e3-935c-7aaaf7a03820/pdf/es_es/b6729b64_8677_4976_bf61_f42ea6dbe309.pdf', nota: 'Oficial de Toyota Europa, en español.' }),
  M('Toyota', 'Hiace', 'comercial', [], { estado: 'otro_idioma', url: 'https://manual.toyota.jp/pdf/hiacevan/hiacevan_201204.pdf', nota: 'Oficial de Toyota Japón, en japonés.' }),
  M('Toyota', 'Rush', 'suv', [], { estado: 'otro_idioma', url: 'https://manual.toyota.jp/pdf/rush/rush_201409.pdf', nota: 'Oficial de Toyota Japón, en japonés.' }),
  M('Toyota', 'Dyna', 'comercial', [], { estado: 'otro_idioma', url: 'https://s3.amazonaws.com/cd-content.cd-1.prod.tweddle.com/b5fdece8-063e-4d5f-8828-acea8189b68c/pdf/en_gb/e8bd82d1_c249_46f7_89f2_ad5d2cf498c2.pdf', nota: 'Oficial de Toyota Europa, en inglés.' }),
  M('Mahindra', 'Scorpio', 'suv', [], { estado: 'otro_idioma', url: 'https://mvault-cloudfront.mahindra.com/2025/08/26/Owners-Manuals/Scorpio-BS6/scorpio-BS6-owner-manual.html', nota: 'Oficial de Mahindra India, en inglés.' }),
  M('Mahindra', 'XUV300', 'suv', [], { estado: 'otro_idioma', url: 'https://mvault-cloudfront.mahindra.com/2025/08/26/Owners-Manuals/XUV300-Gasoline-TCMPFI-BS6/XUV300-Gasoline-BS6-owners-manual.html', nota: 'Oficial de Mahindra India, en inglés.' }),
  M('Volkswagen', 'Gol', 'pasajeros', [], { estado: 'otro_idioma', url: 'https://www.vw.com.br/idhub/content/dam/onehub_pkw/importers/br/literatura-de-bordo/manual-gol/Gol_Last_Edition_Manual_de_instrucoes.pdf', nota: 'Oficial de Volkswagen Brasil, en portugués.' }),
  M('Volkswagen', 'Voyage', 'pasajeros', [], { estado: 'otro_idioma', url: 'https://www.vw.com.br/idhub/content/dam/onehub_pkw/importers/br/literatura-de-bordo/manual-voyage/23A.5B1.VOY_66_Manual%20de%20instru%C3%A7%C3%B5es_Voyage.pdf', nota: 'Oficial de Volkswagen Brasil, en portugués.' }),
  M('Volkswagen', 'Saveiro', 'camioneta', [], { estado: 'otro_idioma', url: 'https://www.vw.com.br/idhub/content/dam/onehub_pkw/importers/br/literatura-de-bordo/manual-saveiro/Manual_instrucoes_Saveiro_27B.5B1.SAV_66.pdf', nota: 'Oficial de Volkswagen Brasil, en portugués.' }),
  M('Volkswagen', 'Fox', 'pasajeros', [], { estado: 'otro_idioma', url: 'https://www.vw.com.br/idhub/content/dam/onehub_pkw/importers/br/literatura-de-bordo/manual-fox/MY%202019_D191.5B1.FOX.66.pdf', nota: 'Oficial de Volkswagen Brasil, en portugués.' }),
  M('Volkswagen', 'Crossfox', 'pasajeros', [], { estado: 'otro_idioma', url: 'https://www.vw.com.br/idhub/content/dam/onehub_pkw/importers/br/literatura-de-bordo/manual-crossfox/my-2018_181-5b1-crf-66.pdf', nota: 'Oficial de Volkswagen Brasil, en portugués.' }),
  M('Volkswagen', 'Up!', 'pasajeros', [], { estado: 'otro_idioma', url: 'https://www.vw.com.br/idhub/content/dam/onehub_pkw/importers/br/literatura-de-bordo/manual-up/up!_G12EVO_20C.5B1.BUP.66.pdf', nota: 'Oficial de Volkswagen Brasil, en portugués.' }),
  M('Volkswagen', 'Polo', 'pasajeros', [], { estado: 'otro_idioma', url: 'https://www.vw.com.br/idhub/content/dam/onehub_pkw/importers/br/literatura-de-bordo/manual-novo-polo/my25/polo_br_25B_5B1_POL_66.pdf', nota: 'Oficial de Volkswagen Brasil, en portugués.' }),
  M('Volkswagen', 'Virtus', 'pasajeros', [], { estado: 'otro_idioma', url: 'https://www.vw.com.br/idhub/content/dam/onehub_pkw/importers/br/literatura-de-bordo/manual-virtus/my25/Virtus_BR_25B.5B1.VIR_66_LOW.pdf', nota: 'Oficial de Volkswagen Brasil, en portugués.' }),
  M('Volkswagen', 'T-Cross', 'suv', [], { estado: 'otro_idioma', url: 'https://www.vw.com.br/idhub/content/dam/onehub_pkw/importers/br/literatura-de-bordo/manual-t-cross/my25/25B.5L1.TCR.66_Manual_de_instrucoes.pdf', nota: 'Oficial de Volkswagen Brasil, en portugués.' }),
  M('Volkswagen', 'Nivus', 'suv', [], { estado: 'otro_idioma', url: 'https://www.vw.com.br/idhub/content/dam/onehub_pkw/importers/br/literatura-de-bordo/manual-nivus/my25/Manual_de_instrucoes_Nivus_2025.pdf', nota: 'Oficial de Volkswagen Brasil, en portugués.' }),
  M('Volkswagen', 'Tera', 'suv', [], { estado: 'otro_idioma', url: 'https://www.vw.com.br/idhub/content/dam/onehub_pkw/importers/br/literatura-de-bordo/manual-tera/Manual_de_instrucoes_Tera_26A.5B1.TER.66.pdf', nota: 'Oficial de Volkswagen Brasil, en portugués.' }),
  // --- te-v63
  M('Seat', 'Ibiza', 'pasajeros', [], { estado: 'oficial', url: 'https://www.seat.es/datamanual-manual/ibiza/my17_w45/es-es/IBIZA_11_16_ES.pdf', nota: 'Oficial de Seat, portal europeo, en español.' }),
  M('Seat', 'Arona', 'suv', [], { estado: 'oficial', url: 'https://www.seat.es/datamanual-manual/arona/my22_w48/es-es/SEAT_ARONA_11_21_ES.pdf', nota: 'Oficial de Seat, portal europeo, en español.' }),
  M('Seat', 'Ateca', 'suv', [], { estado: 'oficial', url: 'https://www.seat.es/datamanual-manual/ateca/my21_w48/es-es/ATECA_11_20_ES.pdf', nota: 'Oficial de Seat, portal europeo, en español.' }),
  M('Seat', 'Tarraco', 'suv', [], { estado: 'oficial', url: 'https://www.seat.es/datamanual-manual/tarraco/my20_w48/es-es/TARRACO_11_19_ES.pdf', nota: 'Oficial de Seat, portal europeo, en español.' }),
  M('Citroën', 'C1', 'pasajeros', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/ACddb/modeles/c1/c1_c1n/ed01-18/es_es/', nota: 'Oficial de Citroën, portal europeo, en español.' }),
  M('Citroën', 'C2', 'pasajeros', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/ACddb/modeles/c2/c2_c2/ed01-08/es_es/', nota: 'Oficial de Citroën, portal europeo, en español.' }),
  M('Citroën', 'C3 Picasso', 'pasajeros', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/ACddb/modeles/c3picasso/c3picasso_c3picasso/ed01-15/es_es/c3picasso_c3picasso_c3picasso_ed01-15_es_es.pdf', nota: 'Oficial de Citroën, portal europeo, en español.' }),
  M('Citroën', 'C4', 'pasajeros', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/ACddb/modeles/c4.c41/c41/ed01-20/es_es/', nota: 'Oficial de Citroën, portal europeo, en español.' }),
  M('Citroën', 'C4 Aircross', 'suv', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/ACddb/modeles/c4a/c4a_c4a/ed01-16/es_es/c4a_c4a_c4a_ed01-16_es_es.pdf', nota: 'Oficial de Citroën, portal europeo, en español.' }),
  M('Citroën', 'C4 Cactus', 'suv', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/ACddb/modeles/c4c/c4c_c4c/ed01-16/es_es/c4c_c4c_c4c_ed01-16_es_es.pdf', nota: 'Oficial de Citroën, portal europeo, en español.' }),
  M('Citroën', 'C4 Picasso', 'pasajeros', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/ACddb/modeles/c4picasso/c4picasso_c4pn/ed01-21/es_es/', nota: 'Oficial de Citroën, portal europeo, en español.' }),
  M('Citroën', 'C5', 'pasajeros', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/ACddb/modeles/c5/c5_c5/ed01-16/es_es/c5_c5_c5_ed01-16_es_es.pdf', nota: 'Oficial de Citroën, portal europeo, en español.' }),
  M('Citroën', 'DS3', 'pasajeros', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/ACddb/modeles/ds3/ds3_ds3/ed01-18/es_es/', nota: 'Oficial de Citroën, portal europeo, en español.' }),
  M('Citroën', 'DS4', 'pasajeros', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/ACddb/modeles/ds4/ds4_ds4/ed01-17/es_es/', nota: 'Oficial de Citroën, portal europeo, en español.' }),
  M('Citroën', 'DS5', 'pasajeros', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/ACddb/modeles/ds5/ds5_ds5/ed01-17/es_es/', nota: 'Oficial de Citroën, portal europeo, en español.' }),
  M('Citroën', 'Jumper', 'comercial', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/ACddb/modeles/jumper/jumper_jumper/ed01-19/es_es/', nota: 'Oficial de Citroën, portal europeo, en español.' }),
  M('Citroën', 'Jumpy', 'comercial', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/ACddb/modeles/jumpy/jumpy_jumpy3vu/ed01-20/es_es/', nota: 'Oficial de Citroën, portal europeo, en español.' }),
  M('Citroën', 'Nemo', 'comercial', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/ACddb/modeles/nemo/nemo_nemo/ed01-10/es_es/', nota: 'Oficial de Citroën, portal europeo, en español.' }),
  M('Citroën', 'Xsara Picasso', 'pasajeros', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/ACddb/modeles/xsarapicasso/xsarapicasso_xsarapicasso/ed10-05/es_es/', nota: 'Oficial de Citroën, portal europeo, en español.' }),
  M('Peugeot', '106', 'pasajeros', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/APddb/modeles/106/106_106/ed03-01/es_es/', nota: 'Oficial de Peugeot, portal europeo, en español.' }),
  M('Peugeot', '107', 'pasajeros', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/APddb/modeles/107/107_107/ed01-12/es_es/107_107_107_ed01-12_es_es.pdf', nota: 'Oficial de Peugeot, portal europeo, en español.' }),
  M('Peugeot', '108', 'pasajeros', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/APddb/modeles/108/108_108/ed01-18/es_es/', nota: 'Oficial de Peugeot, portal europeo, en español.' }),
  M('Peugeot', '206', 'pasajeros', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/APddb/modeles/206/206_206/ed01-08/es_es/', nota: 'Oficial de Peugeot, portal europeo, en español.' }),
  M('Peugeot', '206 Plus', 'pasajeros', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/APddb/modeles/206/206_206p/ed02-10/es_es/', nota: 'Oficial de Peugeot, portal europeo, en español.' }),
  M('Peugeot', '207', 'pasajeros', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/APddb/modeles/207/207_207/ed01-10/es_es/', nota: 'Oficial de Peugeot, portal europeo, en español.' }),
  M('Peugeot', '3008', 'suv', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/APddb/modeles/3008/3008_p84/ed01-20/es_es/', nota: 'Oficial de Peugeot, portal europeo, en español.' }),
  M('Peugeot', '301', 'pasajeros', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/APddb/modeles/301/301_301/ed01-18/es_es/', nota: 'Oficial de Peugeot, portal europeo, en español.' }),
  M('Peugeot', '306', 'pasajeros', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/APddb/modeles/306/306_306/ed02-01/es_es/', nota: 'Oficial de Peugeot, portal europeo, en español.' }),
  M('Peugeot', '307', 'pasajeros', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/APddb/modeles/307/307_307/ed02-07/es_es/', nota: 'Oficial de Peugeot, portal europeo, en español.' }),
  M('Peugeot', '308', 'pasajeros', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/APddb/modeles/308n/308n_308/ed01-20/es_es/', nota: 'Oficial de Peugeot, portal europeo, en español.' }),
  M('Peugeot', '4008', 'suv', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/APddb/modeles/4008/4008_4008/ed01-16/es_es/4008_4008_4008_ed01-16_es_es.pdf', nota: 'Oficial de Peugeot, portal europeo, en español.' }),
  M('Peugeot', '406', 'pasajeros', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/APddb/modeles/406/406_406/ed02-03/es_es/', nota: 'Oficial de Peugeot, portal europeo, en español.' }),
  M('Peugeot', '407', 'pasajeros', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/APddb/modeles/407/407_407/ed01-10/es_es/', nota: 'Oficial de Peugeot, portal europeo, en español.' }),
  M('Peugeot', '5008', 'suv', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/APddb/modeles/5008/5008_5008n/ed01-20/es_es/', nota: 'Oficial de Peugeot, portal europeo, en español.' }),
  M('Peugeot', '508', 'pasajeros', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/APddb/modeles/508.r8/r823/ed01-19/es_es/', nota: 'Oficial de Peugeot, portal europeo, en español.' }),
  M('Peugeot', 'Bipper', 'comercial', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/APddb/modeles/bipper/bipper_bipper/ed02-14/es_es/bipper_bipper_bipper_ed02-14_es_es.pdf', nota: 'Oficial de Peugeot, portal europeo, en español.' }),
  M('Peugeot', 'Boxer', 'comercial', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/APddb/modeles/boxer/boxer_boxer/ed01-19/es_es/', nota: 'Oficial de Peugeot, portal europeo, en español.' }),
  M('Peugeot', 'Expert', 'comercial', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/APddb/modeles/expert/expert_expert3vu/ed01-20/es_es/', nota: 'Oficial de Peugeot, portal europeo, en español.' }),
  M('Peugeot', 'RCZ', 'pasajeros', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/APddb/modeles/rcz/rcz_rcz/ed01-15/es_es/rcz_rcz_rcz_ed01-15_es_es.pdf', nota: 'Oficial de Peugeot, portal europeo, en español.' }),
  M('Peugeot', 'Traveller', 'comercial', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/APddb/modeles/expert/expert_expert3vp/ed01-20/es_es/', nota: 'Oficial de Peugeot, portal europeo, en español.' }),
  M('Peugeot', 'Landtrek', 'camioneta', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/APddb/modeles/landtrek/kp1/ed01-19/es_es/', nota: 'Oficial de Peugeot, portal europeo, en español.' }),
  M('Peugeot', 'Rifter', 'comercial', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/APddb/modeles/partner.k9/k9vp/ed01-19/es_es/', nota: 'Oficial de Peugeot, portal europeo, en español.' }),
  M('Citroën', 'C5 Aircross', 'suv', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/ACddb/modeles/c5ac.c8/c84/ed01-20/es_es/', nota: 'Oficial de Citroën, portal europeo, en español.' }),
  M('Citroën', 'C-Elysée', 'pasajeros', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/ACddb/modeles/ce/ce_ce/ed01-18/es_es/', nota: 'Oficial de Citroën, portal europeo, en español.' }),
  M('Citroën', 'SpaceTourer', 'comercial', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/ACddb/modeles/jumpy/jumpy_jumpy3vp/ed01-20/es_es/', nota: 'Oficial de Citroën, portal europeo, en español.' }),
  M('DS', '3 Crossback', 'suv', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/DSddb/modeles/ds3cb.d3/d34/ed01-20/es_es/', nota: 'Oficial de DS, portal europeo, en español.' }),
  M('DS', '7 Crossback', 'suv', [], { estado: 'oficial', url: 'https://public.servicebox-parts.com/DSddb/modeles/ds7/x74/ed01-19/es_es/', nota: 'Oficial de DS, portal europeo, en español.' }),
  M('Opel', 'Combo', 'comercial', [], { estado: 'oficial', url: 'https://public-servicebox.opel.com/OVddb/OV/es_ES/Combo_C/2011_2017/2011_5/manual_user/om_combo_MY11_3_es.pdf', nota: 'Oficial de Opel, portal europeo, en español.' }),
  M('Opel', 'Corsa', 'pasajeros', [], { estado: 'oficial', url: 'https://public-servicebox.opel.com/OVddb/OV/es_ES/Corsa_F/2017_2022/2022_07/manual_user/ID-OCRFOLSE2207-es_18_online.pdf', nota: 'Oficial de Opel, portal europeo, en español.' }),
  M('Opel', 'Astra', 'pasajeros', [], { estado: 'oficial', url: 'https://public-servicebox.opel.com/OVddb/OV/es_ES/Astra_K/2016_2021/2020_08/manual_user/ID-OASKOLSE2008-es_23_online.pdf', nota: 'Oficial de Opel, portal europeo, en español.' }),
  M('Opel', 'Insignia', 'pasajeros', [], { estado: 'oficial', url: 'https://public-servicebox.opel.com/OVddb/OV/es_ES/Insignia_B/2017_2022/2019_5/manual_user/ID-OINBOLSE1901-es_15_online.pdf', nota: 'Oficial de Opel, portal europeo, en español.' }),
  M('Opel', 'Meriva', 'pasajeros', [], { estado: 'oficial', url: 'https://public-servicebox.opel.com/OVddb/OV/es_ES/Meriva_B/2010_2015/2013_5/manual_user/om_meriva_kta-2690_6-es_eu_my13_ed0113_19_es_es_online%5BMeriva%5D.pdf', nota: 'Oficial de Opel, portal europeo, en español.' }),
  M('Opel', 'Crossland X', 'suv', [], { estado: 'oficial', url: 'https://public-servicebox.opel.com/OVddb/OV/es_ES/Crossland_X/2017_2022/2020_11/manual_user/ID-OCDAOLSE2011-es_16_online.pdf', nota: 'Oficial de Opel, portal europeo, en español.' }),
  M('Opel', 'Grandland X', 'suv', [], { estado: 'oficial', url: 'https://public-servicebox.opel.com/OVddb/OV/es_ES/Grandland_X/2018_2023/2020_02/manual_user/ID-OGDAOLSE2002-es_21_online.pdf', nota: 'Oficial de Opel, portal europeo, en español.' }),
  M('Opel', 'Mokka', 'suv', [], { estado: 'oficial', url: 'https://public-servicebox.opel.com/OVddb/OV/es_ES/Mokka_X/2011_2016/2016_5/manual_user/om_mokka_kta-2749_6-es_eu_my16_ed0116_12_es_es_online%5B_mokka%5D.pdf', nota: 'Oficial de Opel, portal europeo, en español.' }),
  M('Opel', 'Mokka X', 'suv', [], { estado: 'oficial', url: 'https://public-servicebox.opel.com/OVddb/OV/es_ES/Mokka_X/2017_2022/2019_5/manual_user/ID-OMKAOLSE1901-es_25_online.pdf', nota: 'Oficial de Opel, portal europeo, en español.' }),
  M('Opel', 'Zafira', 'pasajeros', [], { estado: 'oficial', url: 'https://public-servicebox.opel.com/OVddb/OV/es_ES/Zafira_B/2012_2017/2014_5/manual_user/om_zafira_kta-2623_15-es_eu_my14_ed0114_15_es_es_online%5Bzafira%5D.pdf', nota: 'Oficial de Opel, portal europeo, en español.' }),
  M('Opel', 'Vivaro', 'comercial', [], { estado: 'oficial', url: 'https://public-servicebox.opel.com/OVddb/OV/es_ES/Vivaro_B/2014_2019/2019/manual_user/ID-OVIBOLSE1808-es_17_online.pdf', nota: 'Oficial de Opel, portal europeo, en español.' }),
  M('Fiat', 'Qubo', 'comercial', [], { estado: 'otro_idioma', url: 'https://aftersales.fiat.com/eLumData/EN/00/300_QUBO/00_300_QUBO_603.91.436_EN_01_08.17_L_LG/00_300_QUBO_603.91.436_EN_01_08.17_L_LG.pdf', nota: 'Oficial de Fiat, en inglés.' }),
  M('Fiat', 'Panda', 'pasajeros', [], { estado: 'otro_idioma', url: 'https://aftersales.fiat.com/eLumData/EN/00/319_PANDA/00_319_PANDA_603.99.952_EN_04_09.16_L_LG/00_319_PANDA_603.99.952_EN_04_09.16_L_LG.pdf', nota: 'Oficial de Fiat, en inglés.' }),
  M('Fiat', 'Punto', 'pasajeros', [], { estado: 'otro_idioma', url: 'https://aftersales.fiat.com/eLumData/EN/00/199_PUNTO2012/00_199_PUNTO2012_603.47.010_EN_03_07.17_L_EL/00_199_PUNTO2012_603.47.010_EN_03_07.17_L_EL.pdf', nota: 'Oficial de Fiat, en inglés.' }),
  M('Fiat', 'Tipo', 'pasajeros', [], { estado: 'otro_idioma', url: 'https://aftersales.fiat.com/eLumData/EN/00/357_TIPO5P/00_357_TIPO5P_603.91.675_EN_01_06.18_L_LG/00_357_TIPO5P_603.91.675_EN_01_06.18_L_LG.pdf', nota: 'Oficial de Fiat, en inglés.' }),
  // --- fin te-v63
].map(m => ({ ...m, nivel: 'referencia', fuente: 'Manual del propietario de la marca', confianza: 'alta' })));

// Los demás modelos que circulan en Chile y tienen tabla de fusibles, sin manual de la marca.
MODELOS_TOP.push(...Object.entries(MODELOS_MAS).flatMap(([marca, ms]) => ms.map(modelo => ({ ...M(marca, modelo, 'chile', [], no()), nivel: 'referencia', fuente: 'Tabla de fusibles', confianza: 'media' }))));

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
