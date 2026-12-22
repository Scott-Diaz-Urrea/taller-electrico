// Esquemas dibujados por la app para autos sin diagrama del fabricante (pedido del usuario, 2026-12-21).
// Recorrido: el circuito tipo de circuitos.js. Fusibles: los REALES de ese auto (número, amperaje y caja),
// tomados de la tabla de su manual oficial (datos/fusibles.json). No se inventan colores, pines ni conectores.
//
// Asignación hecha a mano leyendo cada tabla; si el manual no deja claro el fusible, el circuito no se arma.
// tabla -> circuito -> { componente: ["caja:posición" o "caja:posición~texto del circuito" si se repite] }
import { CIRCUITOS } from './circuitos.js';

const A = {
  'chery-tiggo2-2022-cl': { luces_freno: { fus: '0:EF24' }, partida: { fus: '0:SB07' }, electroventilador: { fusp: '0:SB06', fusm: '0:EF40' }, bocina: { fus: '0:EF25' },
    faros: { fusb: ['0:EF33', '0:EF34'], fusa: ['0:EF03', '0:EF04'] }, bomba_combustible: { fusp: '0:EF31' }, aire_acondicionado: { fusp: '0:EF30', fusm: '0:EF08' }, retroceso: { fus: '0:EF28' }, inyectores: { fus: '0:EF38' } },
  'citroen-c3-CC21-cl': { partida: { fus: '1:SBF7' }, electroventilador: { fusp: '1:SBF6', fusm: '1:F4' }, bocina: { fus: '1:F2' }, alzavidrios: { fus: ['0:SBF1', '0:SBF2'] }, aire_acondicionado: { fusp: '1:F1' } },
  'hyundai-BA-cl': { luces_freno: { fus: '0:LUZ DE FRENO' }, partida: { fus: '1:IG2' }, carga: { fp: '1:ALT' }, electroventilador: { fusp: '1:VENTILADOR~rápido' }, bocina: { fus: '1:BOCINA' },
    faros: { fusb: '1:FARO DE LUCES DE CRUCE', fusa: '1:FARO DE LA LUZ DE CAR-' }, alzavidrios: { fus: ['0:ELEVALUNAS ELÉCTRICO IZQ', '0:ELEVALUNAS ELÉCTRICO DCH'] }, bomba_combustible: { fusp: '1:BOMBA DE COMBUSTIBLE' },
    intermitentes: { fus: '0:EMERGENCIA' }, aire_acondicionado: { fusp: '1:A/CON' }, retroceso: { fus: '1:PILOTO DE MARCHA ATRÁS' } },
  'hyundai-BN7i-2024-in': { luces_freno: { fus: '0:BRAKE SWITCH' }, partida: { fus: '0:START' }, carga: { fp: '1:F1AB' }, bocina: { fus: '1:F31' }, alzavidrios: { fus: ['0:P/WINDOW LH', '0:P/WINDOW RH'] }, bomba_combustible: { fusp: '1:F29' } },
  'hyundai-SU2b-2026-cl': { luces_freno: { fus: '0:FS42' }, partida: { fus: '0:FS32' }, carga: { fp: '1:2' }, bocina: { fus: '1:23' }, alzavidrios: { fus: ['0:FS20', '0:FS30'] }, bomba_combustible: { fusp: '1:28' }, aire_acondicionado: { fusp: '1:24' } },
  'kia-picanto-JA-2027-cl': { luces_freno: { fus: '0:BRAKE SWITCH' }, partida: { fus: '3:IG2' }, electroventilador: { fusp: '3:C/FAN' }, bocina: { fus: '3:MICRO FUSE / HORN' }, alzavidrios: { fus: ['0:P/WINDOW LH', '0:P/WINDOW RH'] },
    bomba_combustible: { fusp: '3:F/PUMP' }, aire_acondicionado: { fusp: '3:A/CON' } },
  'kia-picanto-TA-2017-cl': { luces_freno: { fus: '0:LUZ DE FRENO' }, partida: { fus: '1:IG2' }, carga: { fp: '1:ALT' }, electroventilador: { fusp: '1:ícono caja de relés' }, bocina: { fus: '1:ícono bocina' },
    faros: { fusb: '1:ícono faro~cruce', fusa: '1:ícono faro~carretera' }, alzavidrios: { fus: ['0:ELEV. ELÉC. IZQ', '0:ELEV. ELÉC. DCH'] }, intermitentes: { fus: '0:EMERGENCIA' }, aire_acondicionado: { fusp: '1:ícono A/C (copo)' },
    retroceso: { fus: '0:PILOTO DE MARCHA ATRÁS' }, inyectores: { fus: '1:INJECTOR' } },
  'kia-sonet-QY-2026-cl': { luces_freno: { fus: '0:BRAKE SWITCH' }, partida: { fus: '1:IG2' }, bocina: { fus: '1:HORN' }, alzavidrios: { fus: ['0:P/WINDOW LH', '0:P/WINDOW RH'] }, bomba_combustible: { fusp: '1:FUEL PUMP' }, aire_acondicionado: { fusp: '1:A/C1' } },
  'kia-sonet-QYC-2027-cl': { luces_freno: { fus: '0:BRAKE SWITCH' }, partida: { fus: '1:IG2' }, electroventilador: { fusp: '1:COOLING FAN' }, bocina: { fus: '1:HORN' }, alzavidrios: { fus: ['0:P/WINDOW LH', '0:P/WINDOW RH'] }, bomba_combustible: { fusp: '1:FUEL PUMP' }, aire_acondicionado: { fusp: '1:A/C1' } },
  'mazda-bt50-2018': { luces_freno: { fus: '1:67' }, partida: { fus: '0:13' }, electroventilador: { fusp: '0:3' }, bocina: { fus: '0:21' }, bomba_combustible: { fusp: '1:56' }, aire_acondicionado: { fusp: '0:16', fusm: '0:32' }, retroceso: { fus: '1:76' }, inyectores: { fus: '0:22' } },
  'mg-zs-2025-cl': { luces_freno: { fus: '1:F34' }, partida: { fus: '1:F10' }, bocina: { fus: '1:F37' }, alzavidrios: { fus: ['1:F42', '1:F44'] }, bomba_combustible: { fusp: '1:F40' }, aire_acondicionado: { fusp: '1:F32' }, inyectores: { fus: '1:F33' } },
  'mg-zs-ec': { luces_freno: { fus: '0:F6' }, partida: { fus: '1:FL13' }, carga: { fp: '1:FL1' }, electroventilador: { fusp: '1:FL3', fusm: '1:F8' }, bocina: { fus: '1:F13' }, alzavidrios: { fus: '0:F21' }, bomba_combustible: { fusp: '1:F9' }, aire_acondicionado: { fusp: '1:F4' }, inyectores: { fus: '1:F6' } },
  'mg3-2015-cl': { luces_freno: { fus: '0:F13' }, partida: { fus: '1:FL13' }, carga: { fp: '1:FL1' }, electroventilador: { fusp: '1:FL3', fusm: '1:F6' }, bocina: { fus: '0:F17' }, faros: { fusb: ['1:F3', '1:F1'], fusa: ['1:F11', '1:F10'] },
    alzavidrios: { fus: '0:F26' }, bomba_combustible: { fusp: '0:F9' }, aire_acondicionado: { fusp: '1:F4' }, retroceso: { fus: '0:F13' }, inyectores: { fus: '1:F12' } },
  'mg3-new-ice-2025-cl': { luces_freno: { fus: '1:F34' }, partida: { fus: '1:F10' }, bocina: { fus: '1:F37' }, alzavidrios: { fus: ['1:F42', '1:F44'] }, aire_acondicionado: { fusp: '1:F32' }, retroceso: { fus: '1:F14' }, inyectores: { fus: '1:F33' } },
  'suzuki-baleno-in': { luces_freno: { fus: '3:38' }, partida: { fus: '1:1' }, carga: { fp: '0:1' }, electroventilador: { fusp: '1:14' }, bocina: { fus: '3:23' }, faros: { fusb: ['1:11', '1:12'], fusa: ['2:2', '2:1'] }, alzavidrios: { fus: '3:1' }, bomba_combustible: { fusp: '1:18' }, intermitentes: { fus: '3:10' }, inyectores: { fus: '1:23' } },
  'suzuki-celerio-in': { luces_freno: { fus: '1:38' }, partida: { fus: '0:12' }, carga: { fp: '0:1' }, electroventilador: { fusp: '0:13' }, bocina: { fus: '1:23' }, alzavidrios: { fus: '1:1' }, intermitentes: { fus: '1:10' }, aire_acondicionado: { fusp: '0:8' }, retroceso: { fus: '1:28' } },
  'suzuki-jimny-in': { luces_freno: { fus: '1:38' }, partida: { fus: '0:10' }, carga: { fp: '0:1' }, electroventilador: { fusp: '0:29' }, bocina: { fus: '1:23' }, faros: { fusb: ['0:13', '0:12'], fusa: ['0:32', '0:33'] }, alzavidrios: { fus: '1:1' }, intermitentes: { fus: '1:10' }, aire_acondicionado: { fusp: '0:23' }, retroceso: { fus: '1:28' }, inyectores: { fus: '0:20' } },
  'suzuki-swift-in': { luces_freno: { fus: '1:38' }, partida: { fus: '0:8' }, carga: { fp: '0:1' }, electroventilador: { fusp: '0:21' }, bocina: { fus: '1:23' }, faros: { fusb: ['0:43', '0:44'], fusa: ['0:38', '0:37'] }, alzavidrios: { fus: '1:1' }, intermitentes: { fus: '1:10' }, retroceso: { fus: '1:28' }, inyectores: { fus: '0:30' } },
  'ford-ranger-2025-ar': { luces_freno: { fus: ['0:44', '1:30'] }, partida: { fus: '0:18' }, faros: { fusb: ['0:100', '0:101'] }, alzavidrios: { fus: '1:38' }, bomba_combustible: { fusp: '0:4' }, aire_acondicionado: { fusp: '0:8' } },
  'ford-territory-2020': { luces_freno: { fus: ['1:EF06', '1:EF21'] }, partida: { fus: '1:SF06' }, electroventilador: { fusp: ['1:SF01', '1:SF02'] }, bocina: { fus: '1:EF13' }, faros: { fusb: ['1:EF24', '1:EF25'], fusa: ['1:EF26', '1:EF27'] },
    alzavidrios: { fus: ['0:DF06~(SE)', '0:DF07~(SE)', '0:DF06~Titanium', '0:DF07~Titanium'] }, bomba_combustible: { fusp: '1:EF07' }, intermitentes: { fus: '0:F10' }, aire_acondicionado: { fusp: '1:EF03' }, retroceso: { fus: '1:EF47' }, inyectores: { fus: '1:EF18' } },
  'peugeot-208-ar-my26': { luces_freno: { fus: '0:F23' }, partida: { fus: '1:F21' }, electroventilador: { fusp: '1:F6' }, bocina: { fus: '0:F4' }, faros: { fusa: ['1:F19', '1:F18'] }, alzavidrios: { fus: ['1:F25', '1:F24'] }, bomba_combustible: { fusp: ['1:F8', '1:F10'] } },
  'peugeot-2008-ar': { luces_freno: { fus: '0:F23' }, partida: { fus: '1:F21' }, electroventilador: { fusp: '1:F6', fusm: '1:F12' }, bocina: { fus: '0:F4' }, faros: { fusa: ['1:F19', '1:F18'] }, alzavidrios: { fus: ['1:F24', '1:F25'] }, bomba_combustible: { fusp: '1:F10' } },
  'peugeot-partner-ar': { luces_freno: { fus: ['0:F36', '0:F31'] }, partida: { fus: '1:F14' }, electroventilador: { fusp: '2:MF24', fusm: '1:F4' }, bocina: { fus: '0:F8' }, faros: { fusb: ['0:F34', '0:F35'], fusa: ['0:F32', '0:F33'] }, alzavidrios: { fus: '0:F28' },
    bomba_combustible: { fusp: '1:F5' }, intermitentes: { fus: '0:F12' }, retroceso: { fus: '0:F6' }, inyectores: { fus: '1:F6' } },
  'mitsubishi-l200-2004-uk': { luces_freno: { fus: '0:12' }, carga: { fp: '1:12' }, bocina: { fus: '0:13' }, faros: { fusa: '1:2' }, alzavidrios: { fus: '1:9' }, intermitentes: { fus: '0:3' }, aire_acondicionado: { fusp: '1:6' }, retroceso: { fus: '0:10' } },
  'mitsubishi-l200-2014-uk': { luces_freno: { fus: '1:12' }, partida: { fus: '0:4' }, bocina: { fus: '1:13' }, faros: { fusb: ['1:8', '1:9'], fusa: ['1:6', '1:7'] }, alzavidrios: { fus: '1:2' }, bomba_combustible: { fusp: '1:16' }, intermitentes: { fus: '1:15' }, aire_acondicionado: { fusp: '1:4' }, retroceso: { fus: '0:21' } },
  'mitsubishi-l200-2019-uk': { luces_freno: { fus: '1:F12' }, partida: { fus: '1:F20' }, electroventilador: { fusp: '1:F8' }, bocina: { fus: '1:F5' }, faros: { fusb: ['1:F1', '1:F2'], fusa: ['1:F3', '1:F4'] }, alzavidrios: { fus: '1:SBF4' }, bomba_combustible: { fusp: '1:F22' }, intermitentes: { fus: '1:F16' }, aire_acondicionado: { fusp: '1:F18' }, retroceso: { fus: '0:21' } },
  'mitsubishi-l200-2020-uk': { luces_freno: { fus: '1:F22' }, partida: { fus: '1:F5' }, electroventilador: { fusp: '1:F21' }, bocina: { fus: '1:F27' }, faros: { fusb: ['1:F16', '1:F17'], fusa: ['1:F14', '1:F15'] }, alzavidrios: { fus: '1:SBF2' }, bomba_combustible: { fusp: '1:F3' }, intermitentes: { fus: '1:F19' }, aire_acondicionado: { fusp: '1:F7' }, retroceso: { fus: '0:21' } },
  'mitsubishi-l200-2025-mx': { luces_freno: { fus: '0:20' }, partida: { fus: '1:SBF2' }, electroventilador: { fusp: '1:F8' }, bocina: { fus: '1:F9' }, faros: { fusb: ['1:F23', '1:F24'] }, alzavidrios: { fus: ['0:46', '0:45', '0:57'] }, intermitentes: { fus: '0:56' } },
  'mitsubishi-asx-2017-uk': { luces_freno: { fus: '0:2' }, partida: { fus: '1:24' }, electroventilador: { fusp: '1:29' }, bocina: { fus: '1:4' }, faros: { fusb: ['1:18', '1:19'], fusa: ['1:14', '1:15'] }, alzavidrios: { fus: '0:20' }, bomba_combustible: { fusp: '1:23' }, intermitentes: { fus: '0:10' }, aire_acondicionado: { fusp: '1:7' }, retroceso: { fus: '0:18' } },
  'mitsubishi-asx-2020-uk': { luces_freno: { fus: '0:2' }, partida: { fus: '1:24' }, electroventilador: { fusp: '1:29' }, bocina: { fus: '1:4' }, faros: { fusb: ['1:18', '1:19'], fusa: ['1:14', '1:15'] }, alzavidrios: { fus: '0:20' }, bomba_combustible: { fusp: '1:23' }, intermitentes: { fus: '0:10' }, aire_acondicionado: { fusp: '1:7' }, retroceso: { fus: '0:18' } },
  'mitsubishi-outlander-2008-uk': { luces_freno: { fus: '0:2' }, partida: { fus: '1:24' }, electroventilador: { fusp: '1:29' }, bocina: { fus: '1:4' }, faros: { fusb: ['1:18', '1:19'], fusa: ['1:14', '1:15'] }, alzavidrios: { fus: '0:20' }, bomba_combustible: { fusp: '1:23' }, intermitentes: { fus: '0:10' }, aire_acondicionado: { fusp: '1:7' }, retroceso: { fus: '0:18' } },
  'mitsubishi-outlander-2012-uk': { luces_freno: { fus: '0:2' }, partida: { fus: '1:24' }, electroventilador: { fusp: '1:29' }, bocina: { fus: '1:4' }, faros: { fusb: ['1:18', '1:19'], fusa: ['1:14', '1:15'] }, alzavidrios: { fus: '0:20' }, bomba_combustible: { fusp: '1:23' }, intermitentes: { fus: '0:10' }, aire_acondicionado: { fusp: '1:7' }, retroceso: { fus: '0:18' } },
  'mitsubishi-lancer-2011-uk': { luces_freno: { fus: '0:2' }, partida: { fus: '1:24' }, electroventilador: { fusp: '1:29' }, bocina: { fus: '1:4' }, faros: { fusb: ['1:18', '1:19'], fusa: ['1:14', '1:15'] }, alzavidrios: { fus: '0:20' }, bomba_combustible: { fusp: '1:23~salvo' }, intermitentes: { fus: '0:10' }, aire_acondicionado: { fusp: '1:7' }, retroceso: { fus: '0:18' } },
  'mitsubishi-outlander-2016-uk': { luces_freno: { fus: '0:14' }, partida: { fus: '1:SBF2' }, electroventilador: { fusp: '1:SBF4' }, bocina: { fus: '1:F9' }, faros: { fusb: ['1:F21', '1:F22'], fusa: ['1:F17', '1:F18'] }, alzavidrios: { fus: '0:1' }, bomba_combustible: { fusp: '1:F14' }, intermitentes: { fus: '0:12' }, aire_acondicionado: { fusp: '1:F6' }, retroceso: { fus: '0:20' } },
  'mitsubishi-outlander-2020-uk': { luces_freno: { fus: '0:14' }, partida: { fus: '1:SBF2' }, electroventilador: { fusp: '1:SBF4' }, bocina: { fus: '1:F9' }, faros: { fusb: ['1:F21', '1:F22'], fusa: ['1:F17', '1:F18'] }, alzavidrios: { fus: '0:1' }, bomba_combustible: { fusp: '1:F14' }, intermitentes: { fus: '0:12' }, aire_acondicionado: { fusp: '1:F6' }, retroceso: { fus: '0:20' } },
  'mitsubishi-colt-2008-uk': { luces_freno: { fus: '0:42' }, electroventilador: { fusp: '0:3' }, bocina: { fus: '0:18' }, faros: { fusb: ['0:35', '0:36'], fusa: ['0:19', '0:20'] }, alzavidrios: { fus: '0:2' }, bomba_combustible: { fusp: '0:17' }, intermitentes: { fus: '0:31' }, retroceso: { fus: '0:37' } },
  'mitsubishi-colt-2011-uk': { luces_freno: { fus: '0:42' }, electroventilador: { fusp: '0:3' }, bocina: { fus: '0:18' }, faros: { fusb: ['0:35', '0:36'], fusa: ['0:19', '0:20'] }, alzavidrios: { fus: '0:2' }, bomba_combustible: { fusp: '0:17' }, intermitentes: { fus: '0:31' }, retroceso: { fus: '0:37' }, aire_acondicionado: { fusp: '0:43' } },
  'mitsubishi-grandis-2008-uk': { luces_freno: { fus: '1:11' }, partida: { fus: '0:24' }, electroventilador: { fusp: '1:2~bencina' }, bocina: { fus: '1:8' }, faros: { fusb: ['1:19~halógena', '1:18~halógena'], fusa: ['1:17', '1:16'] }, alzavidrios: { fus: '1:5' }, bomba_combustible: { fusp: '1:24' }, intermitentes: { fus: '1:14' }, aire_acondicionado: { fusp: '1:10' }, retroceso: { fus: '0:3' } },
  'mitsubishi-montero-2008-uk': { luces_freno: { fus: '1:16' }, carga: { fp: '1:1' }, bocina: { fus: '1:13' }, faros: { fusb: ['1:26~sin xenón', '1:25~sin xenón'], fusa: ['1:28', '1:27'] }, alzavidrios: { fus: '1:4' }, bomba_combustible: { fusp: '1:6' }, intermitentes: { fus: '1:15' }, aire_acondicionado: { fusp: '1:19' }, retroceso: { fus: '0:3' } },
  'mitsubishi-montero-2017-uk': { luces_freno: { fus: '1:16' }, carga: { fp: '1:1' }, bocina: { fus: '1:13' }, faros: { fusb: ['1:26~sin xenón', '1:25~sin xenón'], fusa: ['1:28', '1:27'] }, alzavidrios: { fus: '1:4' }, bomba_combustible: { fusp: '1:6' }, intermitentes: { fus: '1:15' }, aire_acondicionado: { fusp: '1:19' }, retroceso: { fus: '0:3' }, partida: { fus: '0:27' } },
  'mitsubishi-mirage-2013-uk': { luces_freno: { fus: '1:F12' }, partida: { fus: '1:F10' }, electroventilador: { fusp: '1:SBF1' }, bocina: { fus: '1:F5' }, faros: { fusb: ['1:F1', '1:F2'], fusa: ['1:F3', '1:F4'] }, alzavidrios: { fus: '1:SBF4' }, bomba_combustible: { fusp: '1:F22' }, intermitentes: { fus: '1:F16' }, aire_acondicionado: { fusp: '1:F18' }, retroceso: { fus: '0:21' } },
  'mitsubishi-mirage-2019-uk': { luces_freno: { fus: '1:F12' }, partida: { fus: '1:F20' }, electroventilador: { fusp: '1:SBF1' }, bocina: { fus: '1:F5' }, faros: { fusb: ['1:F1~halógena', '1:F2~halógena'], fusa: ['1:F3', '1:F4'] }, alzavidrios: { fus: '1:SBF4' }, bomba_combustible: { fusp: '1:F22' }, intermitentes: { fus: '1:F16' }, aire_acondicionado: { fusp: '1:F18' }, retroceso: { fus: '0:21' } },
  'mitsubishi-montero-sport-2018-uk': { luces_freno: { fus: '1:F22' }, partida: { fus: '1:F5' }, electroventilador: { fusp: '1:F21' }, bocina: { fus: '1:F27' }, faros: { fusb: ['1:F16', '1:F17'], fusa: ['1:F14', '1:F15'] }, alzavidrios: { fus: '1:SBF2' }, bomba_combustible: { fusp: '1:F3' }, intermitentes: { fus: '1:F19' }, aire_acondicionado: { fusp: '1:F7' }, retroceso: { fus: '0:21' } },
  'hyundai-staria-2023': { luces_freno: { fus: '0:BRAKE SWITCH' }, electroventilador: { fusp: '1:COOLING FAN' }, bocina: { fus: '2:HORN' }, alzavidrios: { fus: ['0:P/WINDOW LH', '0:P/WINDOW RH'] }, bomba_combustible: { fusp: '1:FUEL PUMP1' }, aire_acondicionado: { fusp: '2:A/C3' } },
  'hyundai-i20-14-2021': { luces_freno: { fus: '0:BRAKE SWITCH' }, partida: { fus: '1:IG2' }, carga: { fp: '1:ALT' }, electroventilador: { fusp: '1:C/FAN' }, bocina: { fus: '1:HORN' }, alzavidrios: { fus: ['0:P/WINDOW LH', '0:P/WINDOW RH'] }, bomba_combustible: { fusp: '1:FUEL PUMP' }, inyectores: { fus: '1:INJECTOR' } },
  'hyundai-i20-12-2021': { luces_freno: { fus: '0:BRAKE SWITCH' }, partida: { fus: '1:IG2' }, carga: { fp: '1:ALT' }, electroventilador: { fusp: '1:C/FAN' }, bocina: { fus: '1:HORN' }, alzavidrios: { fus: ['0:P/WINDOW LH', '0:P/WINDOW RH'] }, bomba_combustible: { fusp: '1:FUEL PUMP' }, aire_acondicionado: { fusp: '1:A/CON 1' }, inyectores: { fus: ['1:INYECTOR1', '1:INYECTOR2'] } },
  'hyundai-i30-16-2018': { luces_freno: { fus: '0:F24' }, carga: { fp: '1:F1' }, electroventilador: { fusp: ['1:F7', '1:F23'] }, bocina: { fus: '1:F52' }, alzavidrios: { fus: ['0:F5', '0:F7'] }, bomba_combustible: { fusp: '1:F22' }, inyectores: { fus: '1:F40' } },
  'suzuki-dzire-in': { luces_freno: { fus: '0:38' }, partida: { fus: '1:8' }, carga: { fp: '1:1' }, electroventilador: { fusp: '1:21' }, bocina: { fus: '0:23' }, faros: { fusb: ['1:43', '1:44'], fusa: ['1:38', '1:37'] }, alzavidrios: { fus: '0:1' }, intermitentes: { fus: '0:10' }, aire_acondicionado: { fusp: '1:31' }, retroceso: { fus: '0:28' }, inyectores: { fus: '1:30' } },
  'suzuki-ertiga-in': { luces_freno: { fus: '0:38' }, partida: { fus: '1:8' }, carga: { fp: '1:1' }, electroventilador: { fusp: '1:21' }, bocina: { fus: '0:23' }, faros: { fusb: ['1:25', '1:26'], fusa: ['1:37', '1:36'] }, alzavidrios: { fus: '0:1' }, intermitentes: { fus: '0:10' }, aire_acondicionado: { fusp: '1:31' }, retroceso: { fus: '0:28' }, inyectores: { fus: '1:30' } },
  'kia-frontier-25-2016': { luces_freno: { fus: '0:LUZ DE FRENO' }, partida: { fus: '1:ENC1' }, carga: { fp: '1:PRINCIPAL' }, electroventilador: { fusp: '1:VENTILADOR REFRIG.' }, bocina: { fus: '0:CLAXON' }, faros: { fusb: ['0:FARO (IZQ)', '0:FARO (DCH)'] }, alzavidrios: { fus: ['1:ELEV. ELÉC. (DEL)', '1:ELEV. ELÉC. (TRAS)'] }, intermitentes: { fus: '0:EMERGENCIA' }, aire_acondicionado: { fusp: '1:A/A' }, retroceso: { fus: '0:PILOTO DE MARCHA ATRÁS' } },
  'kia-frontier-27-2016': { luces_freno: { fus: '0:LUZ DE FRENO' }, partida: { fus: '1:ENC 1' }, carga: { fp: '1:PRINCIPAL' }, electroventilador: { fusp: '1:COND' }, bocina: { fus: '0:CLAXON' }, faros: { fusb: ['0:FARO (IZQ)', '0:FARO (DCH)'] }, intermitentes: { fus: '0:EMERGENCIA' }, aire_acondicionado: { fusp: '1:A/A' }, retroceso: { fus: '0:PILOTO DE MARCHA ATRÁS' } },
  'kia-frontier-25-2017': { luces_freno: { fus: '0:LUZ DE FRENO' }, partida: { fus: '1:IG1' }, carga: { fp: '1:PRINCIPAL' }, electroventilador: { fusp: '1:REFRIG./VENTILADOR' }, bocina: { fus: '1:CLAXON' }, faros: { fusb: ['0:FARO (IZQ.)', '0:FARO (DCH.)'] }, alzavidrios: { fus: '0:ELEV. ELÉC. (DEL)~interruptor' }, intermitentes: { fus: '0:EMERGENCIA' }, aire_acondicionado: { fusp: '1:A/CON' }, retroceso: { fus: '0:LUZ DE MARCHA ATRÁS' } },
  'kia-frontier-25-2022': { luces_freno: { fus: '0:LUZ DE FRENO' }, partida: { fus: '1:ENC2' }, carga: { fp: '1:ALT' }, electroventilador: { fusp: ['1:VENTILADOR REFRIGERACIÓN 1', '1:VENTILADOR REFRIGERACIÓN 2'] }, bocina: { fus: '1:CLAXON' }, faros: { fusb: ['0:FARO IZQ.', '0:FARO DCH.'] }, alzavidrios: { fus: '0:ELEVALUNAS ELÉCTRICOS DELANTEROS' }, bomba_combustible: { fusp: '1:BOMBA DE COMBUSTIBLE' }, intermitentes: { fus: '0:EMERGENCIA' }, aire_acondicionado: { fusp: '1:A/CON' }, retroceso: { fus: '0:PILOTO DE MARCHA ATRÁS' } },
  'kia-frontier-27-2022': { luces_freno: { fus: '0:LUZ DE FRENO' }, partida: { fus: '1:IG 1' }, carga: { fp: '1:ALT' }, electroventilador: { fusp: '1:VENTILADOR DE REFRIGERACIÓN' }, bocina: { fus: '1:CLAXON' }, faros: { fusb: ['0:FARO IZQ.', '0:FARO DCH.'] }, alzavidrios: { fus: '1:ELEVALUNAS ELÉCTRICOS' }, intermitentes: { fus: '0:EMERGENCIA' }, aire_acondicionado: { fusp: '1:A/C' }, retroceso: { fus: '0:PILOTO DE MARCHA ATRÁS' } },
  'kia-frontier-25-2026': { luces_freno: { fus: '0:STOP LAMP' }, partida: { fus: '1:IG 2' }, carga: { fp: '1:ALT' }, electroventilador: { fusp: ['1:COOLING FAN 1', '1:COOLING FAN 2'] }, bocina: { fus: '1:HORN' }, faros: { fusb: ['0:HEAD LAMP LH', '0:HEAD LAMP RH'] }, alzavidrios: { fus: '0:FRONT P/WINDOW' }, bomba_combustible: { fusp: '1:FUEL PUMP' }, intermitentes: { fus: '0:HAZARD' }, aire_acondicionado: { fusp: '1:A/CON' }, retroceso: { fus: '0:B/UP LAMP' } },
  'kia-soluto-2020': { luces_freno: { fus: '0:F7' }, partida: { fus: '1:ENC1' }, electroventilador: { fusp: '1:REFRIG./VENTILADOR' }, bocina: { fus: '1:CLAXON' }, faros: { fusb: ['1:LUZ DE CRUCE IZQ', '1:LUZ DE CRUCE DCH'] }, alzavidrios: { fus: ['0:F9', '0:F14'] }, bomba_combustible: { fusp: '1:BOMBA DE COMBUSTIBLE' }, intermitentes: { fus: '0:F3' }, aire_acondicionado: { fusp: '1:A/CON' }, retroceso: { fus: '0:F27' }, inyectores: { fus: '1:INYECTOR' } },
  'kia-soluto-2026': { luces_freno: { fus: '0:F7' }, partida: { fus: '1:IGN1' }, carga: { fp: '1:ALT' }, electroventilador: { fusp: '1:C/FAN' }, bocina: { fus: '1:HORN' }, faros: { fusb: ['1:H/LP LH', '1:H/LP RH'] }, alzavidrios: { fus: ['0:F9', '0:F14'] }, bomba_combustible: { fusp: '1:F/PUMP' }, intermitentes: { fus: '0:F3' }, aire_acondicionado: { fusp: '1:A/CON' }, retroceso: { fus: '0:F27' }, inyectores: { fus: '1:INJECTOR' } },
  'kia-k3-2025': { luces_freno: { fus: '0:INTERRUPTOR DEL FRENO' }, partida: { fus: '1:ENCENDIDO 2' }, carga: { fp: '1:ALTERNADOR' }, electroventilador: { fusp: '1:VENTILADOR DE REFRIGERACIÓN' }, bocina: { fus: '1:CLAXON' }, faros: { fusb: ['1:HEAD LAMP LOW LH', '1:HEAD LAMP LOW RH'], fusa: ['1:HEAD LAMP HIGH LH', '1:HEAD LAMP HIGH RH'] }, alzavidrios: { fus: ['0:ELEVALUNAS ELÉCTRICO IZQ.', '0:ELEVALUNAS ELÉCTRICO DCH.'] }, bomba_combustible: { fusp: '1:BOMBA DE COMBUSTIBLE' }, intermitentes: { fus: '0:INTERMITENTE' }, aire_acondicionado: { fusp: '1:AIR CON' }, retroceso: { fus: '1:LUZ DE MARCHA ATRÁS' }, inyectores: { fus: '1:INYECTOR' } },
  'kia-mohave-2016': { luces_freno: { fus: '2:STOP LAMP' }, partida: { fus: '2:KEY SW 2' }, bocina: { fus: '2:HORN' }, alzavidrios: { fus: ['0:DDM', '0:ADM', '1:RR P/WIN-LH', '1:RR P/WIN-RH'] }, bomba_combustible: { fusp: '2:FUEL PUMP' }, aire_acondicionado: { fusp: '2:A/C COMP' }, inyectores: { fus: '2:INJECTOR' } },
  'kia-mohave-2017': { luces_freno: { fus: '2:SEÑAL DE FRENO' }, partida: { fus: '2:INT LLAVE 2' }, electroventilador: { fusp: ['3:VENTILADOR REFRIGERACIÓN 1', '3:VENTILADOR REFRIGERACIÓN 2'] }, bocina: { fus: '2:BOCINA' }, alzavidrios: { fus: ['0:DDM', '0:ADM', '1:ELEVALUNAS ELÉCTRICO IZQ TRASERO', '1:ELEVALUNAS ELÉCTRICO DCH TRASERO'] }, bomba_combustible: { fusp: '2:BOMBA DE COMBUSTIBLE' }, aire_acondicionado: { fusp: '2:COMP del aire acondicionado' }, inyectores: { fus: '2:INYECTOR' } },
  'kia-stonic-14-2021': { luces_freno: { fus: '0:BRAKE SWITCH' }, partida: { fus: '1:IG2' }, carga: { fp: '1:ALT' }, electroventilador: { fusp: '1:1 + ícono ventilador del radiador' }, bocina: { fus: '1:ícono bocina' }, faros: { fusb: ['1:LH + ícono faro', '1:RH + ícono faro'], fusa: '1:ícono faro, luz alta' }, alzavidrios: { fus: ['0:LH + ícono alzavidrios', '0:RH + ícono alzavidrios'] }, bomba_combustible: { fusp: '1:FUEL PUMP' }, intermitentes: { fus: '0:ícono intermitentes' }, aire_acondicionado: { fusp: '1:A/C' }, retroceso: { fus: '1:B/UP LAMP' }, inyectores: { fus: '1:E6 + ícono motor' } },
};
const K10 = { luces_freno: { fus: '0:19' }, partida: { fus: '0:12' }, carga: { fp: '0:1' }, electroventilador: { fusp: '0:13' }, bocina: { fus: '0:21' }, alzavidrios: { fus: '1:21' }, intermitentes: { fus: '1:16' }, aire_acondicionado: { fusp: '0:8' }, retroceso: { fus: '1:6' }, inyectores: { fus: '0:9' } };
A['suzuki-alto-k10-in'] = K10; A['suzuki-spresso-in'] = K10; // misma caja, con los mismos números (revisado en ambos manuales)
// Aclaraciones que cambian cómo leer el esquema de esa tabla
const NOTAS = {
  'ford-ranger-2025-ar/luces_freno': 'El manual indica dos fusibles para el interruptor del freno, uno en cada caja. Revisa los dos.',
  'ford-ranger-2025-ar/faros': 'Cada fusible alimenta el conjunto delantero de un lado, sin separar bajas y altas.',
  'ford-ranger-2025-ar/aire_acondicionado': 'El fusible 8 es compartido: también alimenta los relés del ventilador y otras válvulas del motor.',
  'ford-territory-2020/luces_freno': 'EF06 y EF21 son del interruptor. Las luces de freno tienen además el F16, de 10 A, en la caja del habitáculo.',
  'ford-territory-2020/electroventilador': 'Son dos ventiladores, cada uno con su fusible. En el dibujo aparecen juntos.',
  'ford-territory-2020/alzavidrios': 'La versión SE usa 20 A y solo mueve los delanteros con estos fusibles (los traseros usan F14 y F15, de 25 A). La Titanium usa 30 A para los cuatro.',
  'peugeot-208-ar-my26/bomba_combustible': 'El F8 lo comparte con el calculador del motor. El F10 es solo del motor T200.',
  'peugeot-partner-ar/luces_freno': 'Los focos tienen además el F4, de 15 A (derecho y tercera luz), y el F13, de 10 A (izquierdo), en la misma caja.',
  'peugeot-partner-ar/bomba_combustible': 'Fusible de la bomba en los motores a bencina. En el diésel es el de la válvula de volumen.',
  'peugeot-partner-ar/inyectores': 'Alimenta inyectores y bobina en los motores a bencina. En el diésel es el del calentador.',
  'mitsubishi-l200-2025-mx/luces_freno': 'El manual solo identifica el fusible de la luz de freno derecha.',
  'mitsubishi-l200-2025-mx/faros': 'Un fusible por cada faro LED, sin separar bajas y altas.',
  'mitsubishi-l200-2025-mx/alzavidrios': 'Tres fusibles: conductor, acompañante y vidrios traseros. En el dibujo aparecen juntos.',
  'mitsubishi-asx-2017-uk/faros': 'Fusibles de las bajas halógenas. Con xenón, las bajas usan el 16 (izquierda) y el 17 (derecha), de 20 A.',
  'mitsubishi-asx-2020-uk/faros': 'Fusibles de las bajas halógenas y LED. Con xenón, las bajas usan el 16 (izquierda) y el 17 (derecha), de 20 A.',
  'mitsubishi-outlander-2008-uk/faros': 'Fusibles de las bajas halógenas. Con xenón, las bajas usan el 16 (izquierda) y el 17 (derecha), de 20 A.',
  'mitsubishi-outlander-2012-uk/faros': 'Fusibles de las bajas halógenas. Con xenón, las bajas usan el 16 (izquierda) y el 17 (derecha), de 20 A.',
  'mitsubishi-lancer-2011-uk/faros': 'Fusibles con faros halógenos. Con xenón, bajas y altas usan el 16 (izquierda) y el 17 (derecha), de 20 A.',
  'mitsubishi-lancer-2011-uk/bomba_combustible': 'En el Ralliart este fusible es de 20 A.',
  'mitsubishi-outlander-2016-uk/faros': 'Fusibles de las bajas halógenas. Con LED, las bajas usan el F19 (izquierda) y el F20 (derecha), de 20 A.',
  'mitsubishi-outlander-2020-uk/faros': 'Fusibles de las bajas halógenas. Con LED, las bajas usan el F19 (izquierda) y el F20 (derecha), de 20 A.',
  'mitsubishi-montero-2008-uk/faros': 'Amperaje sin xenón. Con xenón, los mismos fusibles de las bajas son de 20 A.',
  'mitsubishi-montero-2017-uk/faros': 'Amperaje sin xenón. Con xenón, los mismos fusibles de las bajas son de 20 A.',
  'mitsubishi-grandis-2008-uk/faros': 'Amperaje sin xenón. Con xenón, los mismos fusibles de las bajas son de 20 A.',
  'mitsubishi-mirage-2019-uk/faros': 'Amperaje sin xenón. Con xenón, los mismos fusibles de las bajas son de 20 A.',
  'mitsubishi-grandis-2008-uk/electroventilador': 'Amperaje del motor a bencina. En el diésel este fusible es de 40 A.',
  'mitsubishi-grandis-2008-uk/partida': 'En el diésel la partida usa además el fusible 13, de 25 A, en la caja del motor.',
  'kia-frontier-25-2016/faros': 'Un fusible por cada faro. El manual no separa bajas y altas.',
  'kia-frontier-27-2016/faros': 'Un fusible por cada faro. El manual no separa bajas y altas.',
  'kia-frontier-25-2017/faros': 'Un fusible por cada faro. El manual no separa bajas y altas.',
  'kia-frontier-25-2022/faros': 'Un fusible por cada faro. El manual no separa bajas y altas.',
  'kia-frontier-27-2022/faros': 'Un fusible por cada faro. El manual no separa bajas y altas.',
  'kia-frontier-25-2026/faros': 'Un fusible por cada faro. El manual no separa bajas y altas.',
  'kia-soluto-2026/faros': 'Un fusible por cada faro. El manual no separa bajas y altas.',
  'kia-soluto-2020/faros': 'Un fusible por cada luz baja. El manual no identifica el de las altas.',
  'kia-frontier-25-2022/electroventilador': 'Son dos ventiladores, cada uno con su fusible. En el dibujo aparecen juntos.',
  'kia-frontier-25-2026/electroventilador': 'Son dos ventiladores, cada uno con su fusible. En el dibujo aparecen juntos.',
  'kia-mohave-2017/electroventilador': 'Son dos ventiladores, cada uno con su fusible. En el dibujo aparecen juntos.',
  'kia-frontier-25-2016/electroventilador': 'El radiador del intercooler tiene además su propio ventilador, con el fusible VENTILADOR I/C de 20 A.',
  'kia-frontier-25-2016/alzavidrios': 'Un fusible para los vidrios delanteros y otro para los traseros. En el dibujo aparecen juntos.',
  'kia-soluto-2020/retroceso': 'Fusible de la caja mecánica. En la automática las luces usan el de 7,5 A de la caja del motor.',
  'kia-soluto-2026/retroceso': 'Fusible de la caja mecánica. En la automática las luces usan el de 7,5 A de la caja del motor.',
  'kia-k3-2025/luces_freno': 'Este fusible alimenta el interruptor del pedal. El módulo electrónico de las luces de freno usa además LUZ DE FRENO, de 15 A, en la misma caja.',
  'kia-k3-2025/alzavidrios': 'Un fusible por lado. Con vidrio de seguridad, el del conductor usa además otro de 25 A en la misma caja.',
  'kia-stonic-14-2021/luces_freno': 'Este fusible alimenta el interruptor del pedal. El módulo electrónico de las luces de freno usa además STOP LAMP, de 15 A, en la misma caja.',
  'kia-stonic-14-2021/alzavidrios': 'Un fusible por lado. Con vidrio de seguridad, el del conductor usa además otro de 25 A en la misma caja.',
  'kia-stonic-14-2021/retroceso': 'Fusible de la caja mecánica, según el manual.',
  'kia-stonic-14-2021/inyectores': 'Fusible compartido con el computador del motor y la bomba de combustible.',
  'kia-mohave-2016/alzavidrios': 'Cuatro fusibles: DDM (conductor) y ADM (acompañante) bajo el tablero, y uno por cada vidrio trasero en el panel del maletero. En el dibujo aparecen juntos.',
  'kia-mohave-2017/alzavidrios': 'Cuatro fusibles: DDM (conductor) y ADM (acompañante) bajo el tablero, y uno por cada vidrio trasero en el panel del maletero. En el dibujo aparecen juntos.',
  'kia-mohave-2017/luces_freno': 'Este fusible alimenta el interruptor del pedal. El relé de las luces usa además LUZ DE FRENO, de 20 A, en la misma caja.',
  'kia-mohave-2017/inyectores': 'El manual lo indica para el motor a bencina.',
  'hyundai-staria-2023/alzavidrios': 'Un fusible por lado. Los vidrios con sistema antiatrapamiento usan además SAFETY WINDOW LH y RH, de 25 A, en la misma caja.',
  'hyundai-i20-12-2021/inyectores': 'Dos fusibles: cada uno alimenta la mitad de los inyectores. En el dibujo aparecen juntos.',
  'hyundai-i30-16-2018/electroventilador': 'El manual asigna dos fusibles al sistema de ventiladores. En el dibujo aparecen juntos.',
  'hyundai-i30-16-2018/inyectores': 'Motor 1.6 MPI. En los demás motores este fusible cambia: ver el manual.',
  'suzuki-celerio-in': 'Números de la caja bajo el tablero tipo A. Si la tuya es tipo B, usa la tabla de fusibles.',
  'kia-picanto-JA-2027-cl': 'En la versión EURO 7 estos fusibles tienen el mismo rótulo y amperaje.',
  'mg3-2015-cl/luces_freno': 'El F13 alimenta el pedal. Los focos de freno tienen además el F19 (izquierdo y tercera luz) y el F21 (derecho), de 5 A, en la misma caja.',
  'mazda-bt50-2018/electroventilador': 'Fusible de la versión a gasolina. En la diésel esa posición es de las bujías de incandescencia.',
  'mazda-bt50-2018/inyectores': 'Fusible de la versión a gasolina. En la diésel esa posición no se usa.',
};

// Varios fusibles para una misma función: el dibujo los muestra en un solo símbolo
const POR_LADO = {
  faros: 'Este auto usa un fusible por cada faro. En el dibujo aparecen juntos: si falla un solo lado, revisa el de ese lado.',
  alzavidrios: 'Este auto reparte los alzavidrios en dos fusibles. En el dibujo aparecen juntos: revisa los dos.',
};
export const ID_ARMADOS = Object.keys(A);
export const seArma = idTabla => !!A[idTabla];
export function fusiblesDe(tabla, ref) {
  return [ref].flat().map(r => {
    const [, caja, pos, texto] = /^(\d+):(.*?)(?:~(.*))?$/.exec(r), c = tabla.cajas[+caja];
    const xs = (c?.fusibles || []).filter(f => f.pos === pos && (!texto || (f.circ || '').toLowerCase().includes(texto.toLowerCase())));
    return xs.length ? { ...xs[0], caja: c.nombre, repetido: xs.length > 1 } : null;
  });
}
// Lista de esquemas de una tabla: [{ circuito, fusibles: [{ comp, nombre, pos, amp, caja, circ }] }]
export function esquemasDe(tabla) {
  return Object.entries(A[tabla.id] || {}).map(([id, comps]) => {
    const tipo = CIRCUITOS.find(c => c.id === id), fusibles = [];
    const componentes = tipo.componentes.map(k => {
      if (k.tipo !== 'fusible') return k;
      const fs = comps[k.id] ? fusiblesDe(tabla, comps[k.id]).filter(Boolean) : [];
      if (!fs.length) return { ...k, codigo: 'F ?', ubicacion: 'El manual no lo identifica: ver la tapa de la caja' };
      fs.forEach(f => fusibles.push({ comp: k.id, nombre: k.nombre, ...f }));
      const amps = [...new Set(fs.map(f => f.amp ?? f.ampTxt).filter(x => x !== undefined))];
      return { ...k, codigo: [...new Set(fs.map(f => /^\d+$/.test(f.pos) ? `N.º ${f.pos}` : f.pos))].join(' / ').slice(0, 34), amperes: amps.length ? amps.join(' / ') : undefined, ubicacion: fs[0].caja };
    });
    return { id, tipo, fusibles, nota: NOTAS[tabla.id + '/' + id] || [Object.values(comps).some(Array.isArray) ? POR_LADO[id] : '', NOTAS[tabla.id]].filter(Boolean).join(' '), circuito: { ...tipo, componentes } };
  });
}
