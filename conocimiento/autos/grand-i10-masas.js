// A qué punto de masa llega cada pieza del Grand i10. Sale de los mismos esquemas y pasos de diagnóstico de los circuitos.
// Contrastado con las hojas de distribución de masas del esquema de Hyundai 2019, pieza por pieza.
// Clave: conector, "conector:pin" del dibujo o "circuito/conector". Solo se escribe si ese punto figura entre las masas del circuito;
// lo que no se sabe queda sin rótulo y la leyenda muestra la lista completa.
const lista = t => Object.fromEntries(t.split(' ').map(x => x.split('=')));
const DE = lista('F02=GF02 F31=GF02 F33=GF02 F41=GF01 F36-OL=GF01 F36-OR=GF02 F36-IL=GF02 F36-IR=GF02 F03=GF02 F10=GF02 E100-K:3=GE102 E100-K:77=GE102 E100-K:4=GE101 F09=GF06 E136=GE104 E108=GE104 E141=GE103 M07=GM02 E109=GE104 F14=GF01 F15=GF02 F16=GF02 F11=GF02 R05=GR01 R03=GR01 R01=GR01 E107=GE103 E158=GE105 M01:A1=GM02 M01:A36=GM03 D03L=GF03 D07=GF03 D17=GF04 E142=GE104 E143=GE105 E152=GE103 E153=GE105 M04:B20=GM02 M04:A22=GM03 M04:A20=GM02 M04:A24=GM03 M02-L=GM04 M22=GM04 M21=GM04 M19=GM04 E149=GE107 E117=GE106 E146=GE105 E151=GE104 M09:A3=GM02 M11=GM03 E161=GE104 M42=GM05 R11-L=GF02 R11-CL=GF02 R11-CR=GF02 R11-R=GF02 F19=GF03 F38=GF04 F37=GF04 E132=GE103 E133=GE105 M23=GM04 M27=GM02 E145=GE104 M15=GM04 M18=GE101 M16=GM02 F35=GF04 E100-A=GE102 E104=GE102 E154=GE103 E155=GE105 D08=GF03 D10=GF03 D18=GF04 D20=GF04 D38=GF04 D48=GF04 M25=GM02 M02-R=GM04 M39=GM01 R02=GR01 E140=GE106 M08=GM04 M06=GM02 M45=GM01 M44=GM02 E163=GE103');
// el mismo foco usa dos masas: una para la baja y la alta, otra para posición y viraje
const EN = lista('red_modulos/air=GF05 faros/E126=GE104 faros/E127=GE105 posicion/E126=GE103 posicion/E127=GE105 posicion_sedan/E126=GE103 posicion_sedan/E127=GE105 viraje/E126=GE103 viraje/E127=GE105 calefaccion/relv=GE104 clima_auto/relv=GE104 bomba_vacio/relv=GE104 toma/relt=GM04 viraje/des=GM04 contacto_boton/rac=GM03 contacto_boton/ri1=GM03 contacto_boton/ri2=GM03 desempanador/lun=GF01 desempanador_sedan/lun=GF02 iluminacion/M07=GM04 iluminacion/M01-A=GM02 iluminacion/M05-A=GM04 cierre/relc=GM02 cierre/relo=GM02 ' + 'faros posicion viraje neblineros neblinero_tras luz_interior iluminacion cierre alarma'.split(' ').map(c => c + '/caja=GM04').join(' '));
// Masa de una pieza cuando la hoja no dice cuál de sus pines es el de esta función: se escriben todos.
const VARIAS = { 'M02-L': 'La palanca hace masa por tres pines del enchufe M02-L: el 1 (café), el 4 y el 8 (negros). Los tres van a la GM04' };
export const notaMasa = k => VARIAS[k?.conector];
export function masaDe(id, comps, k, pin) {
  const puntos = comps.find(x => x.tipo === 'masa')?.nombre.match(/\bG[A-Z]\d+/g) || [];
  if (puntos.length === 1 && !/motor|compresor|carrocería/i.test(comps.find(x => x.tipo === 'masa').nombre)) return puntos[0];
  const cir = id.replace(/^g\dla_/, '').replace(/_(sb|cm)$/, ''), cod = String(k.codigo || k.conector || '').split(' ')[0];
  const g = EN[`${cir}/${cod}`] || EN[`${cir}/${k.id}`] || DE[`${cod}:${pin}`] || DE[cod];
  return puntos.includes(g) ? g : undefined;
}
// Dónde está cada punto de masa, en palabras. Son las mismas posiciones del auto en 3D (vistas de arnés): dicen dónde mirar.
const DONDE = { GE101: 'vano motor, detrás de la batería', GE102: 'vano motor, detrás de la batería', GE103: 'frente, junto al foco izquierdo', GE104: 'frente, junto al foco izquierdo', GE105: 'frente, junto al foco derecho', GE106: 'vano motor, bajo el parabrisas, lado del acompañante', GE107: 'bajo el tablero, costado del conductor',
  GM01: 'detrás de la consola central', GM02: 'detrás de la consola central', GM03: 'detrás del tablero, lado del conductor', GM04: 'detrás del tablero, lado del conductor', GM05: 'detrás del tablero, lado del acompañante',
  GF01: 'maletero, costado izquierdo', GF02: 'maletero, costado derecho', GF03: 'piso, junto a la puerta del conductor', GF04: 'piso, junto a la puerta del acompañante', GF05: 'piso, bajo la consola central', GF06: 'bajo el asiento trasero, costado izquierdo', GR01: 'dentro del portón' };
// `c.lugares`: los de otro auto. El mismo código de masa está en otro sitio según el modelo.
export const lugarMasa = (g, c) => (c?.lugares || DONDE)[g] || '';
// Cables que cambian de color en el camino: el dibujo lleva un color y aquí va el que se ve en este otro extremo (circuito/pieza.pin).
// Con «:color» vale solo para el cable que el dibujo lleva de ese color, cuando al mismo pin llegan varios.
const OTRO = lista('cierre_sb/cha.2=P cierre_sb/cha.1=W espejos/dv.+=Br espejos/dh.-=Br microfono/ant.alimentación=B bencina/flo.a=G/O bencina/flo.b=R tablero/flo.a=G/O tablero/flo.b=R freno_mano/tab.A25=W/B inmovilizador/imm.4=L viraje/izd.+:Y=G viraje/ded.+:Br=O/B viraje/pal.2:O/B=L plegado/man.9:Y/B=Y altura_faros/per.3:P=L reloj/rel.5=W desempanador/lun.+=B cierre/bot.1=Gr/O cierre/bot.2=L/O regulacion/sba.1=G carga/tes.-=P seguros/s1.entrada=P/B columna/emb.entrada=P/B llave_int/pc.+=R llave_int/pc.-=L alarma/por.entrada=G alarma/rela.85=G/O alarma_sedan/por.entrada=Y/B alarma_sedan/rela.85=G/O');
export const otroColor = (id, r, cod) => { const k = `${id.replace(/^g\dla_/, '')}/${r}`, o = OTRO[`${k}:${cod}`] || OTRO[k]; return o === cod ? undefined : o; };
// Piezas que hacen masa por su cuerpo aunque la lista de masas del circuito no lo diga (sale de las notas del circuito).
export const POR_CUERPO = { 'freno_mano/fma': 'carrocería', 'regulacion/sba': 'borne' };
