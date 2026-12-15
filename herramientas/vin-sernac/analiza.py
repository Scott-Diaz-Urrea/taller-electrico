import json,re,collections,pickle,os
exec(open('lee.py').read().split("if __name__")[0])
d=json.load(open('sernac/indice.json',encoding='utf-8'))
V=re.compile(r'(?<![A-Z0-9])[A-HJ-NPR-Z0-9]{17}(?![A-Z0-9])')
out=[];sin=[];err=collections.Counter()
for i,a in d.items():
    n=0
    for v in a.get('vins',[]): out.append((i,v,'','')); n+=1
    for f in a.get('arch',[]):
        try: fs=list(filas(f))
        except Exception as e: err[os.path.splitext(f)[1]+' '+type(e).__name__]+=1; continue
        cab=''
        for r in fs:
            t=' | '.join(r); vs=[v for v in V.findall(t.upper()) if re.search(r'\d{4}$',v)]
            if not vs:
                if len(t)<200: cab=t
                continue
            resto=V.sub(' ',t.upper())
            for v in vs: out.append((i,v,resto[:160],cab)); n+=1
    if not n: sin.append(i)
pickle.dump(out,open('vins.pkl','wb'))
print(len(d),'alertas',len(out),'filas',len({x[1] for x in out}),'VIN distintos; sin VIN',len(sin),err)
print(collections.Counter(a['anio'] for a in (d[i] for i in sin)))
for i in sin[:6]: print(i,d[i]['titulo'],d[i].get('arch'))
import random; random.seed(1)
for x in random.sample(out,14): print(d[x[0]]['titulo'][:80],'#',d[x[0]]['marca'],'#',d[x[0]]['modelo'][:50],'#',x[1][:8],'#',x[2][:70],'#',x[3][:50])
