# Baja las alertas de SERNAC de las marcas de la app y sus listados (sin ejecutar nada). Guarda índice en sernac/indice.json
import re,html,json,time,os,urllib.request,urllib.parse
B='chevrolet|kia|hyundai|suzuki|toyota|nissan|mg|mazda|peugeot|citro|stellantis|changan|chery|gwm|great wall|haval|jolion|poer|jac|ford|mitsubishi|maxus|ssang|kgm|kg mobility|veh[ií]culo|autom[oó]vil|camioneta'
BASE='https://www.sernac.cl/portal/619/'
def baja(u):
    for k in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0 (compatible; consulta-alertas)'}),timeout=60) as r: time.sleep(.5); return r.read(40_000_000)
        except Exception as e: err=e; time.sleep(3)
    print('FALLA',u,err,flush=True); return b''
L={}
for y,p in {2026:68211,2025:67870,2024:67500,2023:67130,2022:66796,2021:66422,2020:65476,2019:62211,2018:15906,2017:8383,2016:8382,2015:8381,2014:8380,2013:8379,2012:8378}.items():
    s=baja(f'{BASE}w3-propertyvalue-{p}.html').decode('utf-8','replace'); n=0
    for i,t in re.findall(r'article-(\d+)\.html[^>]*>\s*([^<]{10,200})',s):
        t=html.unescape(t).strip()
        if re.search(r'\b(?:'+B+')',t,re.I) and not re.search('motocicl|biciclet|moto ',t,re.I) and i not in L: L[i]={'anio':y,'titulo':t}; n+=1
    print(y,n,flush=True)
print('total',len(L),flush=True)
os.makedirs('sernac/a',exist_ok=True)
for i,d in L.items():
    s=baja(f'{BASE}w3-article-{i}.html').decode('utf-8','replace')
    t=re.sub(r'\s+',' ',html.unescape(re.sub(r'<(script|style).*?</\1>|<[^>]+>',' ',s,flags=re.S)))
    m=re.search(r'Marcas?\s*:\s*(.{1,80}?)\s*(?:Modelos?\s*:\s*(.{1,200}?)\s*)?(?:C[oó]digo|Pa[ií]s|Per[ií]odo|Unidades|N[°º]|VIN|A[ñn]o)',t)
    d['marca'],d['modelo']=(m[1],m[2] or '') if m else ('','')
    d['vins']=sorted(set(re.findall(r'\b[A-HJ-NPR-Z0-9]{17}\b',t)))
    d['arch']=[]
    for h in dict.fromkeys(x.split('?')[0] for x in re.findall(r'href="([^"]+)"',s) if re.search(r'articles-'+i+r'_[^"]*\.(pdf|xlsx|xls|docx|csv)',x,re.I)):
        f=f"sernac/a/{i}_{len(d['arch'])}"+os.path.splitext(h)[1].lower()
        b=baja(urllib.parse.urljoin(BASE,h))
        if b: open(f,'wb').write(b); d['arch'].append(f)
    json.dump(L,open('sernac/indice.json','w',encoding='utf-8'),ensure_ascii=False)
print('LISTO',flush=True)
