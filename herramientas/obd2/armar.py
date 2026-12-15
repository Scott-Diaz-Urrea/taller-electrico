# Arma datos/obd2.json desde OBDex (CC0, https://github.com/foerbsnavi/OBDex).
# Uso, desde esta carpeta: python armar.py ../../datos/obd2.json <json completo de OBDex>
# Lo que el vocabulario (sujetos.txt, modulos.txt, enteros.txt, ext.txt) no cubre queda en inglés y marcado.
import json,sys
from traducir import *
EXT=dict(l.rstrip('\n').split('=>') for l in open('ext.txt',encoding='utf-8') if '=>' in l)
cod={}
for c in L:
    t=EXT.get(c['code']) or titulo(c['title']['en']); f=c.get('flags') or {}
    b=(1 if f.get('mil') else 0)|(2 if f.get('limp_mode_possible') else 0)|(0 if t else 4)
    cod[c['code']]=[t or c['title']['en'].strip(), b, ' '.join((c.get('related_codes') or [])[:5])]
o={'fuente':{'nombre':'OBDex','url':'https://github.com/foerbsnavi/OBDex','licencia':'CC0-1.0','revisado':max(c.get('reviewed') or '' for c in L)},'codigos':dict(sorted(cod.items()))}
s=json.dumps(o,ensure_ascii=False,separators=(',',':')).replace('],"','],\n"')
open(sys.argv[1],'w',encoding='utf-8',newline='\n').write(s)
print(len(cod),sum(1 for v in cod.values() if not v[1]&4),len(s.encode()))
