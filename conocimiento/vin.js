// Lectura del VIN (número de identificación del vehículo, ISO 3779): 17 caracteres.
//   1-3  WMI: fabricante y país de la planta.
//   4-8  descripción del vehículo (cada marca la usa a su manera: no se decodifica el modelo).
//   9    dígito verificador (obligatorio en Norteamérica y China; en otros mercados puede no serlo).
//   10   año modelo.
//   11   planta.  12-17 número de serie.
// Fuentes (solo lo que esas páginas dicen, sin agregar códigos de memoria):
//   - Wikipedia, "Vehicle identification number" (año modelo, dígito verificador, letras no usadas).
//   - Wikibooks, "Vehicle Identification Numbers (VIN codes)/World Manufacturer Identifier (WMI)".
// Se incluyen los fabricantes de las 20 marcas de la lista de 50 modelos (modelos.js) y, desde
// el 2026-12-20, los de las marcas de los diagramas de LEMON vendidas en Chile (Honda, Jeep,
// Dodge, Chrysler, RAM, Subaru, Volkswagen, Renault, Fiat, BMW, Mercedes-Benz, Volvo, Land Rover,
// Jaguar) y plantas de EE. UU. de Nissan, Toyota y Hyundai. Cada código nuevo sale de Wikibooks y
// se comparó con el decodificador de NHTSA (DecodeWMI); 8AW, 9BD y 93Y no están en NHTSA.

export const VIN_FUENTES = [
  'https://en.wikipedia.org/wiki/Vehicle_identification_number',
  'https://en.wikibooks.org/wiki/Vehicle_Identification_Numbers_(VIN_codes)/World_Manufacturer_Identifier_(WMI)',
  'https://vpic.nhtsa.dot.gov/api/ (DecodeWMI)',
];

// [WMI, marca en la app (igual que en modelos.js o en los diagramas), fabricante según la fuente, país, grupo]
// grupo = true: el código lo comparten varias marcas (p. ej. todo el grupo Chrysler) y el VIN no dice
// cuál; la marca exacta la da NHTSA o el padrón. La marca se escribe "A / B" (como compara mismaMarca).
const T = [
  // Chevrolet / General Motors (D-Max: fabricada por Isuzu, en Chile se vende como Chevrolet)
  ['KLA', 'Chevrolet', 'GM Korea (Chevrolet)', 'Corea del Sur'], ['KLY', 'Chevrolet', 'GM Korea, planta Changwon (Chevrolet)', 'Corea del Sur'],
  ['KL1', 'Chevrolet', 'GM Korea (Chevrolet auto)', 'Corea del Sur'], ['KL7', 'Chevrolet', 'GM Korea (Chevrolet SUV)', 'Corea del Sur'],
  ['KL8', 'Chevrolet', 'GM Korea (Chevrolet, Changwon)', 'Corea del Sur'],
  ['LSG', 'Chevrolet', 'SAIC-General Motors (Chevrolet para exportación)', 'China'],
  ['LZW', 'Chevrolet', 'SAIC-GM-Wuling (Chevrolet para exportación)', 'China'],
  ['MA6', 'Chevrolet', 'GM India', 'India'], ['MCB', 'Chevrolet', 'GM India', 'India'],
  ['MMM', 'Chevrolet', 'Chevrolet Tailandia', 'Tailandia'], ['MMU', 'Chevrolet', 'GM Tailandia (Colorado, Trailblazer)', 'Tailandia'],
  ['9BG', 'Chevrolet', 'Chevrolet Brasil', 'Brasil'], ['93C', 'Chevrolet', 'Chevrolet (S10, Tracker, Montana) hecho en Brasil', 'Brasil'],
  ['8AG', 'Chevrolet', 'Chevrolet Argentina', 'Argentina'], ['8GG', 'Chevrolet', 'Chevrolet Chile', 'Chile'],
  ['9GA', 'Chevrolet', 'Chevrolet Colombia (GM Colmotores)', 'Colombia'], ['8LD', 'Chevrolet', 'GM OBB Chevrolet Ecuador', 'Ecuador'],
  ['3G1', 'Chevrolet', 'GM México (Chevrolet auto)', 'México'], ['3GC', 'Chevrolet', 'GM México (Chevrolet camioneta)', 'México'], ['3GN', 'Chevrolet', 'GM México (Chevrolet SUV)', 'México'],
  ['1G1', 'Chevrolet', 'Chevrolet (EE. UU.)', 'EE. UU.'], ['1GC', 'Chevrolet', 'Chevrolet camionetas (EE. UU.)', 'EE. UU.'], ['1GN', 'Chevrolet', 'Chevrolet SUV (EE. UU.)', 'EE. UU.'],
  ['MPA', 'Chevrolet', 'Isuzu Tailandia (D-Max se vende en Chile como Chevrolet)', 'Tailandia'],
  ['MP1', 'Chevrolet', 'Isuzu Tailandia (D-Max se vende en Chile como Chevrolet)', 'Tailandia'],
  ['JAA', 'Chevrolet', 'Isuzu Japón (camionetas)', 'Japón'],
  ['LSF', 'Maxus', 'SAIC Maxus / LDV camioneta (también Chevrolet S10 Max)', 'China'],
  // Kia
  ['KNA', 'Kia', 'Kia auto', 'Corea del Sur'], ['KNC', 'Kia', 'Kia camión / comercial', 'Corea del Sur'], ['KND', 'Kia', 'Kia SUV / MPV', 'Corea del Sur'],
  ['KNE', 'Kia', 'Kia para exportación a Europa', 'Corea del Sur'], ['MZB', 'Kia', 'Kia India', 'India'], ['U5Y', 'Kia', 'Kia Eslovaquia', 'Eslovaquia'],
  ['U6Y', 'Kia', 'Kia Eslovaquia', 'Eslovaquia'], ['LJD', 'Kia', 'Dongfeng Yueda Kia', 'China'],
  ['3KP', 'Kia', 'Kia/Hyundai auto hecho por KMMX', 'México'], ['3KM', 'Kia', 'Kia/Hyundai SUV hecho por KMMX', 'México'],
  ['9UW', 'Kia', 'Kia hecho por Nordex', 'Uruguay'], ['8LG', 'Kia', 'Aymesa (Hyundai y Kia)', 'Ecuador'],
  // Hyundai
  ['KMH', 'Hyundai', 'Hyundai auto', 'Corea del Sur'], ['KM8', 'Hyundai', 'Hyundai SUV', 'Corea del Sur'], ['KMF', 'Hyundai', 'Hyundai furgón / camión liviano', 'Corea del Sur'],
  ['KMC', 'Hyundai', 'Hyundai camión', 'Corea del Sur'], ['MAL', 'Hyundai', 'Hyundai Motor India', 'India'], ['MB2', 'Hyundai', 'Hyundai Motor India (SUV)', 'India'],
  ['TMA', 'Hyundai', 'Hyundai República Checa', 'República Checa'], ['TMC', 'Hyundai', 'Hyundai República Checa (SUV)', 'República Checa'],
  ['NLH', 'Hyundai', 'Hyundai Assan', 'Turquía'], ['LBE', 'Hyundai', 'Beijing Hyundai', 'China'], ['MF3', 'Hyundai', 'Hyundai Indonesia', 'Indonesia'],
  ['9BH', 'Hyundai', 'Hyundai Motor Brasil', 'Brasil'], ['95P', 'Hyundai', 'CAOA Hyundai y CAOA Chery', 'Brasil'],
  // Suzuki
  ['MA3', 'Suzuki', 'Maruti Suzuki India', 'India'], ['MBH', 'Suzuki', 'Suzuki para exportación hecho por Maruti Suzuki', 'India'],
  ['JS2', 'Suzuki', 'Suzuki auto', 'Japón'], ['JS3', 'Suzuki', 'Suzuki SUV', 'Japón'], ['JS4', 'Suzuki', 'Suzuki camión', 'Japón'],
  ['JSA', 'Suzuki', 'Suzuki auto/SUV (fuera de Norteamérica)', 'Japón'], ['TSM', 'Suzuki', 'Suzuki Hungría (Magyar Suzuki)', 'Hungría'],
  ['MHY', 'Suzuki', 'Suzuki Indomobil (auto, van)', 'Indonesia'], ['MMS', 'Suzuki', 'Suzuki Tailandia (auto)', 'Tailandia'],
  ['LVF', 'Suzuki', 'Changhe Suzuki', 'China'], ['8AK', 'Suzuki', 'Suzuki Argentina', 'Argentina'],
  // Toyota
  ['JTD', 'Toyota', 'Toyota auto', 'Japón'], ['JTN', 'Toyota', 'Toyota auto', 'Japón'], ['JTK', 'Toyota', 'Toyota auto', 'Japón'], ['JT2', 'Toyota', 'Toyota auto', 'Japón'],
  ['JTE', 'Toyota', 'Toyota MPV/SUV', 'Japón'], ['JT3', 'Toyota', 'Toyota MPV/SUV', 'Japón'], ['JTL', 'Toyota', 'Toyota SUV', 'Japón'], ['JTM', 'Toyota', 'Toyota SUV', 'Japón'],
  ['JTP', 'Toyota', 'Toyota SUV', 'Japón'], ['JTF', 'Toyota', 'Toyota furgón/camión', 'Japón'], ['JT4', 'Toyota', 'Toyota camión/furgón', 'Japón'],
  ['MR0', 'Toyota', 'Toyota Tailandia (camionetas y Fortuner)', 'Tailandia'], ['MR1', 'Toyota', 'Toyota Tailandia', 'Tailandia'], ['MR2', 'Toyota', 'Toyota Tailandia (autos y crossover)', 'Tailandia'],
  ['8AJ', 'Toyota', 'Toyota Argentina', 'Argentina'], ['9BR', 'Toyota', 'Toyota Brasil', 'Brasil'], ['93R', 'Toyota', 'Toyota Brasil', 'Brasil'],
  ['MHF', 'Toyota', 'Toyota Indonesia', 'Indonesia'], ['MBJ', 'Toyota', 'Toyota Kirloskar', 'India'], ['NMT', 'Toyota', 'Toyota Turquía', 'Turquía'],
  ['SB1', 'Toyota', 'Toyota Reino Unido', 'Reino Unido'], ['VNK', 'Toyota', 'Toyota Francia', 'Francia'], ['LFM', 'Toyota', 'FAW Toyota', 'China'], ['LVG', 'Toyota', 'GAC Toyota', 'China'],
  ['2T3', 'Toyota', 'Toyota SUV hecho por TMMC', 'Canadá'], ['3TM', 'Toyota', 'Toyota camioneta hecha por TMMBC', 'México'],
  // Nissan
  ['JN1', 'Nissan', 'Nissan auto', 'Japón'], ['JN8', 'Nissan', 'Nissan MPV/SUV', 'Japón'], ['JN6', 'Nissan', 'Nissan camión/furgón', 'Japón'],
  ['3N1', 'Nissan', 'Nissan México (auto)', 'México'], ['3N6', 'Nissan', 'Nissan México (camioneta)', 'México'], ['3N8', 'Nissan', 'Nissan México (MPV)', 'México'],
  ['94D', 'Nissan', 'Nissan Brasil', 'Brasil'], ['8AN', 'Nissan', 'Nissan Argentina', 'Argentina'], ['MNT', 'Nissan', 'Nissan Tailandia', 'Tailandia'],
  ['VSK', 'Nissan', 'Nissan Motor Ibérica', 'España'], ['SJN', 'Nissan', 'Nissan Reino Unido', 'Reino Unido'], ['MDH', 'Nissan', 'Nissan India', 'India'],
  ['LGB', 'Nissan', 'Dongfeng Nissan', 'China'], ['KNM', 'Nissan', 'Renault Samsung (también Nissan)', 'Corea del Sur'],
  // MG
  ['LSJ', 'MG', 'SAIC MG / Roewe', 'China'], ['MML', 'MG', 'MG Tailandia (SAIC-CP)', 'Tailandia'], ['MZ7', 'MG', 'MG India', 'India'],
  // Mazda
  ['JM1', 'Mazda', 'Mazda auto', 'Japón'], ['JM3', 'Mazda', 'Mazda MPV/SUV', 'Japón'], ['JM2', 'Mazda', 'Mazda camioneta', 'Japón'], ['JMZ', 'Mazda', 'Mazda para Europa', 'Japón'],
  ['JM0', 'Mazda', 'Mazda para Oceanía', 'Japón'], ['JM6', 'Mazda', 'Mazda', 'Japón'], ['JM7', 'Mazda', 'Mazda', 'Japón'],
  ['3MZ', 'Mazda', 'Mazda México (Mazda3)', 'México'], ['3MD', 'Mazda', 'Mazda México (Mazda2)', 'México'], ['3MV', 'Mazda', 'Mazda México (CX-30)', 'México'], ['3MJ', 'Mazda', 'Mazda México (CX-3)', 'México'],
  ['MM0', 'Mazda', 'Mazda Tailandia (AutoAlliance)', 'Tailandia'], ['MM6', 'Mazda', 'Mazda Tailandia (AutoAlliance)', 'Tailandia'],
  ['MM7', 'Mazda', 'Mazda Tailandia (AutoAlliance)', 'Tailandia'], ['MM8', 'Mazda', 'Mazda Tailandia (AutoAlliance)', 'Tailandia'],
  ['MP2', 'Mazda', 'Mazda BT-50 hecha por Isuzu Tailandia', 'Tailandia'], ['AFB', 'Mazda', 'Mazda BT-50 hecha por Ford Sudáfrica', 'Sudáfrica'],
  ['LVR', 'Mazda', 'Changan Mazda', 'China'], ['9FC', 'Mazda', 'Compañía Colombiana Automotriz (Mazda)', 'Colombia'], ['8LF', 'Mazda', 'Maresa (Mazda)', 'Ecuador'],
  // Peugeot / Citroën
  ['VF3', 'Peugeot', 'Peugeot', 'Francia'], ['VR3', 'Peugeot', 'Peugeot (Stellantis)', 'Francia'], ['VS8', 'Peugeot', 'Peugeot España', 'España'],
  ['8AD', 'Peugeot', 'Peugeot Argentina', 'Argentina'], ['8AE', 'Peugeot', 'Peugeot furgón', 'Argentina'], ['936', 'Peugeot', 'Peugeot Brasil', 'Brasil'],
  ['8GD', 'Peugeot', 'Automotores Franco Chilena (Peugeot)', 'Chile'], ['NAA', 'Peugeot', 'Iran Khodro (Peugeot Irán)', 'Irán'],
  ['VF7', 'Citroën', 'Citroën', 'Francia'], ['VR7', 'Citroën', 'Citroën (Stellantis)', 'Francia'], ['VS7', 'Citroën', 'Citroën España', 'España'],
  ['8BC', 'Citroën', 'Citroën Argentina', 'Argentina'], ['935', 'Citroën', 'Citroën Brasil', 'Brasil'], ['MZZ', 'Citroën', 'Citroën India', 'India'],
  // Changan, Chery, GWM, JAC
  ['LS4', 'Changan', 'Changan (MPV/SUV)', 'China'], ['LS5', 'Changan', 'Changan (auto)', 'China'], ['LS6', 'Changan', 'Changan / Deepal / Avatr', 'China'], ['LSC', 'Changan', 'Changan (camión liviano)', 'China'],
  ['LVV', 'Chery', 'Chery / Omoda / Jaecoo', 'China'], ['LVT', 'Chery', 'Chery / Exeed / Jetour', 'China'], ['LVU', 'Chery', 'Chery / Jetour / Jaecoo / Omoda', 'China'],
  ['LUR', 'Chery', 'Chery / iCar', 'China'], ['LNN', 'Chery', 'Chery / Omoda / Jaecoo', 'China'], ['LVM', 'Chery', 'Chery vehículos comerciales', 'China'],
  ['98R', 'Chery', 'Chery', 'Brasil'], ['9UJ', 'Chery', 'Chery armado por Chery Socma', 'Uruguay'],
  ['LGW', 'GWM', 'Great Wall Motor (GWM, Haval, Ora, Tank, Wey)', 'China'], ['MNU', 'GWM', 'Great Wall Tailandia', 'Tailandia'], ['8L4', 'GWM', 'Great Wall hecho por Ciauto', 'Ecuador'],
  ['LJ1', 'JAC', 'JAC (JAC, Sehol)', 'China'], ['3GA', 'JAC', 'JAC armado por Giant Motors', 'México'],
  // Ford
  ['MNA', 'Ford', 'Ford Tailandia (AutoAlliance) para Australia', 'Tailandia'], ['MNB', 'Ford', 'Ford Tailandia (AutoAlliance) mano derecha', 'Tailandia'],
  ['MNC', 'Ford', 'Ford Tailandia (AutoAlliance) mano izquierda', 'Tailandia'], ['MPB', 'Ford', 'Ford Tailandia', 'Tailandia'],
  ['8AF', 'Ford', 'Ford Argentina', 'Argentina'], ['9BF', 'Ford', 'Ford Brasil', 'Brasil'], ['AFA', 'Ford', 'Ford Sudáfrica', 'Sudáfrica'],
  ['LJX', 'Ford', 'JMC Ford', 'China'], ['LXW', 'Ford', 'JMC Ford', 'China'], ['LVS', 'Ford', 'Changan Ford', 'China'],
  ['3FA', 'Ford', 'Ford auto', 'México'], ['3FM', 'Ford', 'Ford MPV/SUV', 'México'], ['3FT', 'Ford', 'Ford camioneta', 'México'], ['3FE', 'Ford', 'Ford México', 'México'],
  ['1FA', 'Ford', 'Ford auto', 'EE. UU.'], ['1FM', 'Ford', 'Ford MPV/SUV', 'EE. UU.'], ['1FT', 'Ford', 'Ford camioneta', 'EE. UU.'],
  ['WF0', 'Ford', 'Ford Alemania', 'Alemania'], ['VS6', 'Ford', 'Ford España', 'España'], ['NM0', 'Ford', 'Ford Otosan', 'Turquía'], ['MAJ', 'Ford', 'Ford India', 'India'],
  // Mitsubishi
  ['MMA', 'Mitsubishi', 'Mitsubishi Tailandia', 'Tailandia'], ['MMB', 'Mitsubishi', 'Mitsubishi Tailandia', 'Tailandia'], ['MMC', 'Mitsubishi', 'Mitsubishi Tailandia', 'Tailandia'],
  ['MMD', 'Mitsubishi', 'Mitsubishi Tailandia', 'Tailandia'], ['MME', 'Mitsubishi', 'Mitsubishi Tailandia', 'Tailandia'], ['MMT', 'Mitsubishi', 'Mitsubishi Tailandia', 'Tailandia'],
  ['ML3', 'Mitsubishi', 'Mitsubishi Tailandia', 'Tailandia'], ['JMY', 'Mitsubishi', 'Mitsubishi (mano izquierda) para Sudamérica y Medio Oriente', 'Japón'],
  ['JMB', 'Mitsubishi', 'Mitsubishi (mano izquierda) para Europa', 'Japón'], ['JMP', 'Mitsubishi', 'Mitsubishi (mano izquierda)', 'Japón'],
  ['JA3', 'Mitsubishi', 'Mitsubishi auto (Norteamérica)', 'Japón'], ['JA4', 'Mitsubishi', 'Mitsubishi MPV/SUV (Norteamérica)', 'Japón'],
  ['MK2', 'Mitsubishi', 'Mitsubishi Indonesia', 'Indonesia'], ['LL6', 'Mitsubishi', 'GAC Mitsubishi', 'China'], ['93X', 'Mitsubishi', 'Souza Ramos (Mitsubishi / Suzuki Jimny)', 'Brasil'],
  // Maxus
  ['LSH', 'Maxus', 'SAIC Maxus / LDV furgón', 'China'], ['LSK', 'Maxus', 'SAIC Maxus / LDV furgón', 'China'],
  // SsangYong / KGM
  ['KPA', 'SsangYong / KGM', 'SsangYong / KG Mobility camioneta', 'Corea del Sur'], ['KPB', 'SsangYong / KGM', 'SsangYong / KG Mobility', 'Corea del Sur'],
  ['KPT', 'SsangYong / KGM', 'SsangYong / KG Mobility SUV/MPV (exportación)', 'Corea del Sur'],
  // Honda
  ['1HG', 'Honda', 'Honda auto, Honda of America (Ohio)', 'EE. UU.'], ['5FN', 'Honda', 'Honda MPV/SUV, Honda Manufacturing of Alabama', 'EE. UU.'],
  ['5J6', 'Honda', 'Honda SUV, Honda of America (Ohio)', 'EE. UU.'], ['7FA', 'Honda', 'Honda SUV, Honda Manufacturing of Indiana', 'EE. UU.'],
  ['2HG', 'Honda', 'Honda auto, Honda of Canada', 'Canadá'], ['2HK', 'Honda', 'Honda MPV/SUV, Honda of Canada', 'Canadá'],
  ['JHM', 'Honda', 'Honda auto', 'Japón'], ['JHL', 'Honda', 'Honda MPV/SUV', 'Japón'],
  ['19X', 'Honda', 'Honda auto, Honda of America', 'EE. UU.'],
  // Grupo Chrysler / Stellantis: desde 2012 un mismo código sirve para todas sus marcas
  // antes de 2012 Dodge usaba sus propios códigos
  ['1B3', 'Dodge', 'Dodge auto (antes de 2012)', 'EE. UU.'], ['1B4', 'Dodge', 'Dodge MPV/SUV (antes de 2012)', 'EE. UU.'], ['1B7', 'Dodge', 'Dodge camioneta (antes de 2012)', 'EE. UU.'],
  ['1C3', 'Chrysler / Dodge / Fiat', 'Grupo Chrysler, auto (todas sus marcas)', 'EE. UU.', true],
  ['2C3', 'Chrysler / Dodge / Fiat', 'Grupo Chrysler, auto (todas sus marcas)', 'Canadá', true],
  ['1C4', 'Jeep / Dodge / Chrysler / RAM', 'Grupo Chrysler, MPV/SUV (todas sus marcas)', 'EE. UU.', true],
  ['2C4', 'Jeep / Dodge / Chrysler / RAM', 'Grupo Chrysler, MPV/SUV (todas sus marcas)', 'Canadá', true],
  ['3C4', 'Jeep / Dodge / Chrysler / RAM', 'Grupo Chrysler, MPV/SUV (todas sus marcas)', 'México', true],
  ['1C6', 'RAM / Dodge / Jeep', 'Grupo Chrysler, camioneta (todas sus marcas)', 'EE. UU.', true],
  ['3C6', 'RAM / Dodge / Jeep', 'Grupo Chrysler, camioneta (todas sus marcas)', 'México', true],
  ['3C7', 'RAM / Dodge', 'Grupo Chrysler, chasis cabina (todas sus marcas)', 'México', true],
  ['9BD', 'Fiat / Dodge / RAM', 'Fiat Brasil (también Dodge y RAM hechos por Fiat)', 'Brasil', true],
  ['1J4', 'Jeep', 'Jeep SUV (1989-2011)', 'EE. UU.'], ['1J8', 'Jeep', 'Jeep SUV (2002-2011)', 'EE. UU.'],
  // las Dodge Ram de esos años están en RAM (alias-modelos.js); Dakota sigue en Dodge
  ['1D7', 'Dodge / RAM', 'Dodge camioneta (2002-2011)', 'EE. UU.', true], ['3D7', 'Dodge / RAM', 'Dodge camioneta (2002-2011)', 'México', true],
  // Subaru
  ['JF1', 'Subaru', 'Subaru auto (también Toyota 86 hecho por Subaru)', 'Japón'], ['JF2', 'Subaru', 'Subaru SUV', 'Japón'],
  ['4S3', 'Subaru', 'Subaru auto', 'EE. UU.'], ['4S4', 'Subaru', 'Subaru SUV/MPV', 'EE. UU.'],
  // Volkswagen
  ['9BW', 'Volkswagen', 'Volkswagen Brasil', 'Brasil'], ['8AW', 'Volkswagen', 'Volkswagen Argentina', 'Argentina'],
  ['3VW', 'Volkswagen', 'Volkswagen México, auto', 'México'], ['WVW', 'Volkswagen', 'Volkswagen auto', 'Alemania'],
  ['WVG', 'Volkswagen', 'Volkswagen SUV', 'Alemania'], ['WV1', 'Volkswagen', 'Volkswagen Vehículos Comerciales (furgón, Amarok 1.ª gen.)', 'Alemania'],
  ['WV2', 'Volkswagen', 'Volkswagen Vehículos Comerciales (van de pasajeros)', 'Alemania'],
  // Nissan, Toyota y Hyundai hechos en EE. UU. y Canadá
  ['1N4', 'Nissan', 'Nissan auto', 'EE. UU.'], ['1N6', 'Nissan', 'Nissan camioneta', 'EE. UU.'],
  ['5N1', 'Nissan / Infiniti', 'Nissan e Infiniti SUV', 'EE. UU.', true],
  ['2T1', 'Toyota', 'Toyota auto, TMMC', 'Canadá'], ['4T1', 'Toyota', 'Toyota auto, Toyota Kentucky', 'EE. UU.'],
  ['5TD', 'Toyota / Lexus', 'Toyota MPV/SUV y Lexus TX, TMMI', 'EE. UU.', true],
  ['5NP', 'Hyundai', 'Hyundai auto, HMMA (Alabama)', 'EE. UU.'], ['5XY', 'Kia / Hyundai', 'Kia/Hyundai SUV, KMMG (Georgia)', 'EE. UU.', true],
  // Europeas
  ['VF1', 'Renault', 'Renault', 'Francia'], ['93Y', 'Renault', 'Renault Brasil', 'Brasil'],
  ['ZFA', 'Fiat', 'Fiat', 'Italia'], ['W0L', 'Opel', 'Opel', 'Alemania'],
  ['WBA', 'BMW', 'BMW auto', 'Alemania'], ['WDD', 'Mercedes-Benz', 'Mercedes-Benz auto', 'Alemania'], ['WDB', 'Mercedes-Benz', 'Mercedes-Benz (y Maybach)', 'Alemania'],
  ['SAL', 'Land Rover', 'Land Rover', 'Reino Unido'], ['SAJ', 'Jaguar', 'Jaguar auto', 'Reino Unido'], ['YV1', 'Volvo', 'Volvo auto', 'Suecia'],
  ['1ZV', 'Ford', 'Ford hecho por AutoAlliance (Mazda), Mustang', 'EE. UU.'],
];
export const WMI = Object.fromEntries(T.map(([w, marca, fabricante, pais, grupo]) => [w, { marca, fabricante, pais, grupo: !!grupo }]));

// Región por los primeros caracteres, solo cuando el WMI no está en la tabla (Wikibooks, "WMI Regions").
const REGIONES = [
  [/^8[A-E]/, 'Argentina'], [/^8[FG]/, 'Chile'], [/^(9[A-E]|9[0-1])/, 'Brasil'],
  [/^[145]/, 'EE. UU.'], [/^2/, 'Canadá'], [/^3/, 'México'], [/^J/, 'Japón'], [/^L/, 'China'],
];

const VALOR = { A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8, J: 1, K: 2, L: 3, M: 4, N: 5, P: 7, R: 9, S: 2, T: 3, U: 4, V: 5, W: 6, X: 7, Y: 8, Z: 9 };
const PESOS = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2];
const ANIOS = 'ABCDEFGHJKLMNPRSTVWXY123456789'; // 1980..2009 y luego se repite desde 2010

export const limpiarVin = s => String(s ?? '').toUpperCase().replace(/[\s\-.]/g, '');

export function digitoVerificador(vin) {
  let suma = 0;
  for (let i = 0; i < 17; i++) {
    const c = vin[i];
    const v = /\d/.test(c) ? +c : VALOR[c];
    if (v === undefined) return null;
    suma += v * PESOS[i];
  }
  const r = suma % 11;
  return r === 10 ? 'X' : String(r);
}

// Años posibles para el carácter 10 (el ciclo se repite cada 30 años).
// Se muestran los dos (el más reciente primero): la regla del carácter 7 que los separa es solo norteamericana.
export function aniosPosibles(c) {
  const i = ANIOS.indexOf(c);
  return i < 0 ? [] : [1980 + i, 2010 + i];
}

export function leerVin(entrada) {
  const vin = limpiarVin(entrada);
  const errores = [], avisos = [];
  if (vin.length !== 17) errores.push(`Tiene ${vin.length} caracteres; un VIN tiene 17.`);
  if (/[IOQ]/.test(vin)) errores.push('Tiene I, O o Q, letras que nunca van en un VIN (probablemente es 1 o 0).');
  if (/[^A-Z0-9]/.test(vin)) errores.push('Tiene caracteres que no son letras ni números.');
  if (errores.length) return { vin, valido: false, errores, avisos };

  const wmi = vin.slice(0, 3);
  const fab = WMI[wmi] || null;
  const pais = fab ? fab.pais : (REGIONES.find(([re]) => re.test(vin)) || [, null])[1];
  const calc = digitoVerificador(vin);
  const dv = { esperado: calc, leido: vin[8], ok: calc === vin[8] };
  const obligatorio = /^[1-5L]/.test(vin);
  if (!dv.ok && obligatorio) avisos.push(`El dígito verificador (posición 9) es "${vin[8]}" pero el cálculo da "${calc}". En autos de ${pais || 'este origen'} es obligatorio: probablemente hay un carácter mal leído.`);
  const anios = aniosPosibles(vin[9], vin[6]).filter(a => a <= new Date().getFullYear() + 1).reverse();
  if (vin[9] === '0') avisos.push('El carácter 10 es "0": fuera de Norteamérica muchas marcas no ponen el año en el VIN. Revisa el año en el padrón o en la placa del auto.');
  else if (!anios.length) avisos.push(`El carácter 10 ("${vin[9]}") no corresponde a un año (U y Z no se usan como año).`);
  if (!fab) avisos.push(`El código de fabricante "${wmi}" no está en la tabla de la app: la marca y el modelo se consultan abajo en la base de EE. UU. (NHTSA).`);
  return { vin, valido: true, errores, avisos, wmi, fabricante: fab, pais, digito: { ...dv, obligatorio }, anios, serie: vin.slice(11) };
}

// Patente chilena: formato antiguo AB·1234, nuevo BB·BB·12 (sin vocales), motos de 5 o 6 caracteres.
export const limpiarPatente = s => String(s ?? '').toUpperCase().replace(/[\s\-.·]/g, '');
export function formatoPatente(p) {
  if (/^[A-Z]{2}\d{4}$/.test(p)) return 'antiguo';
  if (/^[BCDFGHJKLPRSTVWXYZ]{4}\d{2}$/.test(p)) return 'nuevo';
  if (/^[A-Z]{2,3}\d{2,3}$/.test(p)) return 'moto';
  return null;
}
export const mostrarPatente = p => {
  if (/^[A-Z]{4}\d{2}$/.test(p)) return p.slice(0, 2) + '·' + p.slice(2, 4) + '·' + p.slice(4);
  if (/^[A-Z]{2}\d{4}$/.test(p)) return p.slice(0, 2) + '·' + p.slice(2);
  return p;
};
