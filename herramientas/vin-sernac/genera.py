import pickle,collections,json
from asigna import *
from sonda import lote
r,malas=arma(filas_); T=tabla(r)
conf={(x[2],x[1][:8]) for x in filas_ if x[4]=='F'}
for p,ms in r.items(): # con pocos autos vale solo si el listado dice el modelo de cada uno
    if p not in T and p in conf and len(ms)==1: T[p]=list(ms)
# alertas de dos modelos sin decir cuál es cada auto: candidatos
cand=collections.defaultdict(lambda:[set(),set()])
for i,v,fila,cab in out:
    w=W.get(v[:3]); 
    if not w: continue
    k=(w['marca'],v[:8])
    if k in r: continue
    s=cache.get((w['marca'],'#',i,cab if len(cab)<60 else ''),set())
    cand[k][0].add(v); cand[k][1].add(frozenset(s))
for k,(vs,ss) in cand.items():
    ss=[x for x in ss if x]
    if len(vs)>=5 and ss:
        s=set.intersection(*map(set,ss))
        if len(s)==2: T[k]=sorted(s)
# NHTSA: cuarto carácter de la línea de modelo; se contrasta con SERNAC
for pat,mk,m in [(a+b,mk,m) for a,mk,m in [('KMHC','Hyundai','Accent / Verna'),('KNAD','Kia','Rio')] for b in 'MNTU']:
    x=[lote([(pat+'***',y)])[0]['Model'] for y in (2012,2015,2018)]; print(pat,m,x,{k[1]:v for k,v in T.items() if k[1].startswith(pat)})
T={k:v for k,v in T.items() if 'Lexus' not in v}
T[('Ford','3FMCR9B6')]=['Bronco','Bronco Sport'] # SERNAC usa los dos nombres para este código
por=collections.defaultdict(lambda:collections.defaultdict(list)); dud=collections.defaultdict(dict)
for (mk,p),ms in T.items():
    if len(ms)==1: por[mk][ms[0]].append(p)
    elif len(ms)==2: dud[mk][p]=ms

L=["// Códigos de VIN (8 primeros caracteres) y el modelo con que aparecen en las alertas de seguridad",
"// de SERNAC, 2012-2026 (listados públicos de autos vendidos en Chile). Solo prefijos: aquí no hay VIN completos.",
"// Generado por herramientas/vin-sernac/ (no editar a mano). Son sugerencias: el modelo se confirma con el padrón.",
"export const VIN_MODELOS = {"]
for mk in sorted(por):
    L.append(f"  {json.dumps(mk,ensure_ascii=False)}: {{"); 
    for m in sorted(por[mk]): L.append(f"    {json.dumps(m,ensure_ascii=False)}: '{' '.join(sorted(por[mk][m]))}',")
    L.append("  },")
L+=["};","// Códigos que SERNAC muestra con dos modelos: se ofrecen los dos.","export const VIN_DOS_MODELOS = {"]
for mk in sorted(dud):
    for p in sorted(dud[mk]): L.append(f"  '{p}': {json.dumps(dud[mk][p],ensure_ascii=False)},")
L+=["};","// Línea de modelo según la base pública de EE. UU. (NHTSA vPIC), para modelos casi sin alertas en SERNAC.",
"export const VIN_LINEAS = { KMHCM: 'Accent / Verna', KMHCN: 'Accent / Verna', KMHCT: 'Accent / Verna', KMHCU: 'Accent / Verna', KNADM: 'Rio', KNADN: 'Rio' };",""]
open('C:/Development/aplicaciones web/taller-electrico/conocimiento/vin-modelos.js','w',encoding='utf-8',newline='\n').write('\n'.join(L))
A={tuple(a) for a in base['M']}; c={(mk,m) for mk in por for m in por[mk]}
print(len(c&A),len(c-A),sum(len(p) for mk in por for p in por[mk].values()),dict(dud))
print(len({x[1] for x in filas_}),'VIN con modelo')
