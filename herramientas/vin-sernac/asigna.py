import pickle,json,re,collections
d=json.load(open('sernac/indice.json',encoding='utf-8')); base=json.load(open('base.json',encoding='utf-8')); W=base['WMI']
out=pickle.load(open('vins.pkl','rb'))
# nombres de modelo por marca (amplio, para detectar códigos compartidos); "a=b": alias
N={
'Chevrolet':'Sail,Groove,D-Max=D-Max / Colorado,DMAX=D-Max / Colorado,Colorado=D-Max / Colorado,N300=N300 / N400 Max,N400=N300 / N400 Max,N200,Spark GT,Spark EUV,Spark,Aveo,Cruze,Sonic,Onix,Prisma,Cobalt,Optra,Corsa,Cavalier,Malibu,Epica,Impala,Camaro,Corvette,Tracker,Trax,Captiva,Equinox,Orlando,Trailblazer,Traverse,Tahoe,Suburban,Blazer,Silverado,S10,Montana,Bolt,Vivant,LUV,Spin,Evanda,Avalanche,Zafira,Astra,Grand Vitara,HHR,Volt,Express,NKR,NPR,NQR,FRR',
'Kia':'Morning,Picanto=Morning,Rio,Soluto,Sportage,Sonet,Frontier,K2700=Frontier,K2500=Frontier,K3000=Frontier,Cerato,Forte=Cerato,K3=Cerato,Sorento,Carnival,Sedona=Carnival,Carens,Rondo=Carens,Optima,Magentis=Optima,K5,Soul,Seltos,Niro,Stinger,Mohave,Opirus,Cadenza,Quoris,Stonic,Telluride,EV6,EV9,EV5,EV3,Pregio,Besta,Pride,Cee d=Ceed,Ceed,Koup=Cerato,Pro Ceed=Ceed,Tasman',
'Hyundai':'Accent=Accent / Verna,Verna=Accent / Verna,Grand i10=Grand i10,i10,Tucson,Creta,Porter,H-100=Porter,H100=Porter,Elantra,Avante=Elantra,Sonata,Santa Fe,Grand Santa Fe=Santa Fe,Santamo,Atos,Getz,i20,i30,i40,Veloster,Genesis,Azera,Grandeur=Azera,Equus,Veracruz,ix35=Tucson,Terracan,Galloper,Matrix,Coupe,H1,H-1=H1,Starex=H1,Staria,Kona,Venue,Palisade,Ioniq,Eon,Santa Cruz,Exter,County,HD,Mighty,Nexo,Alcazar,Stargazer,Libero',
'Suzuki':'Baleno,Swift,Alto,Celerio,S-Presso,Jimny,Vitara,Grand Vitara,Grand Nomade=Grand Vitara,S-Cross,SX4,Ciaz,Dzire,Ertiga,XL7,Kizashi,Ignis,Splash,APV,Carry,Maruti,Aerio,Fronx,Ritz,Across,Liana,Eeco',
'Toyota':'Yaris Cross,Yaris Sport=Yaris,Yaris,RAV4,Corolla Cross,Hilux,Corolla,Auris,Avensis,Camry,Prius C,Prius,Fortuner,4Runner,Land Cruiser,Prado=Land Cruiser,FJ Cruiser,Tundra,Tacoma,Sequoia,Sienna,Hiace,C-HR,CHR=C-HR,Rush,Raize,Etios,Urban Cruiser,Zelas,GT86,86=GT86,GR86=GT86,Supra,Matrix,Celica,Verso,Highlander,Venza,Avanza,Agya,Wigo,Coaster,Crown,bZ4X,Veloz,Lexus,Previa',
'Nissan':'Versa,Kicks,Qashqai,NP300=NP300 / Navara,Navara=NP300 / Navara,Frontier=NP300 / Navara,D22=NP300 / Navara,Terrano=NP300 / Navara,D21=NP300 / Navara,Tiida,Sentra,March,Note,Almera,V16,Tsuru,Teana,Altima,Maxima,Juke,X-Trail,Xtrail=X-Trail,Murano,Pathfinder,Patrol,Armada,Xterra,Leaf,370Z,350Z,GT-R,Primastar,NV350,Urvan=NV350,NV200,Titan,Platina,Primera,Pulsar,Quest,Magnite,Z,Rogue',
'MG':'MG3,ZS,MG 3=MG3,MG5,MG 5=MG5,MG6,MG 6=MG6,GT,ZX,HS,RX5,One,GS,MG350,MG 350=MG350,MG550,MG4,Marvel,Cyberster,EP,Extender,Whale,RX8,MG360,MG 360=MG360',
'Mazda':'Mazda3,Mazda 3=Mazda3,Mazda2,Mazda 2=Mazda2,Mazda6,Mazda 6=Mazda6,Mazda5,Mazda 5=Mazda5,CX-3,CX-30,CX-5,CX-50,CX-60,CX-70,CX-80,CX-90,CX-7,CX-9,BT-50,MX-5,MX5=MX-5,MX-30,RX-8,Demio,323,626,B2500,B2600,B2200,Tribute,MPV,Premacy,New 3=Mazda3,New 2=Mazda2,New 6=Mazda6,Allegro',
'Peugeot':'208,2008,Partner,207,206,307,308,3008,301,407,408,508,5008,4008,107,108,Expert,Boxer,Traveller,Landtrek,RCZ,Rifter,Bipper,607,807',
'Citroën':'C3 Aircross,C3 Picasso,C3=C3,Berlingo,C1,C2,C4 Cactus,C4 Picasso,C4,C5 Aircross,C5,C6,C8,C-Elysee,DS3,DS4,DS5,DS7,Jumper,Jumpy,Spacetourer,Nemo,Xsara,C15,Basalt,E-Mehari',
'Changan':'Alsvin,CS15,CS35,CS55,CS75,CS85,CS95,UNI-T,UNI-K,UNI-S,UNI-V,Hunter,Eado,CV1,Benni,Kaicene,MD201,Star,Honor,CX20,CX70,M201,Deepal,X7,V3,CS1',
'Chery':'Tiggo 2,Tiggo2=Tiggo 2,Tiggo 3,Tiggo3=Tiggo 3,Tiggo 7,Tiggo7=Tiggo 7,Tiggo 8,Tiggo8=Tiggo 8,Tiggo 4,Tiggo4=Tiggo 4,Tiggo 5,Tiggo 9,Tiggo,Arrizo 3,Arrizo 5,Arrizo,IQ,Fulwin,Face,Beat,S21,A1,Skin,Grand Tiggo,K60,Omoda,Jaecoo,Exeed,Jetour',
'GWM':'Jolion,Poer,H6,H2,H1,H3,H5,H9,M4,C30,Wingle,Dargo,Voleex,Florid,Ora,Tank,Deer,Safe,Hover,V200,V240',
'JAC':'JS2=JS2 / S2,S2=JS2 / S2,S3,S5,JS3,JS4,JS5,JS6,JS8,J2,J3,J4,J5,J6,T6,T8,T9,Refine,Sunray,S1,S7,X200,Urban,Rein',
'Ford':'Territory,Ranger,F-150,F150=F-150,F-250,F-350,F-450,Escape,Explorer,Expedition,Edge,EcoSport,Eco Sport=EcoSport,Fiesta,Focus,Fusion,Mondeo,Mustang,Bronco Sport,Bronco,Maverick,Transit,Ka,Figo,Taurus,Everest,Kuga,Lincoln,Puma,Courier,S-Max,E-350,E-150,Econoline,Windstar,Freestyle,Five Hundred,Thunderbird,Crown Victoria,Excursion,Cargo,Mach-E',
'Mitsubishi':'L200,Outlander Sport=ASX,Outlander,ASX,Lancer,Montero Sport,Montero,Pajero=Montero,Mirage,Eclipse Cross,Eclipse,Galant,Colt,Space Star,Xpander,Nativa,Endeavor,Grandis,L300,Attrage,Evolution=Lancer,Destinator,Triton=L200',
'Maxus':'T60,T90,T80,V80,V90,G10,D60,D90,D20,Euniq,C35,eDeliver,Deliver 9,G50,MIFA,T70',
'SsangYong / KGM':'Musso=Musso / Actyon,Actyon=Musso / Actyon,Action Sport=Musso / Actyon,Korando,Rexton,Tivoli,XLV,Kyron,Stavic,Rodius=Stavic,Torres,Istana,Chairman',
}
pl=lambda s:re.sub(r'[^A-Z0-9]+',' ',s.upper().replace('É','E').replace('Ë','E').replace('Í','I').replace('Ó','O').replace('Ñ','N'))
R={}
for mk,t in N.items():
    r=[]
    for x in t.split(','):
        a,_,b=x.partition('='); 
        toks=re.findall(r'[A-Z]+|\d+',pl(a)); r.append((re.compile(r'(?<![A-Z0-9])'+r' ?'.join(toks)+r'(?![A-Z0-9])'),b or a,len(a)))
    R[mk]=sorted(r,key=lambda z:-z[2])
def nombres(mk,txt):
    t=pl(txt); s=set()
    for re_,n,_ in R[mk]:
        if re_.search(t): s.add(n); t=re_.sub(' | ',t)
    return s
def pornumero(mk,txt): # "Mazda 3 y CX3": el 3 solo
    return {'Mazda'+x for x in re.findall(r'(?<![A-Z0-9] )(?<![A-Z0-9])([2356])(?![A-Z0-9])',pl(txt))} if mk=='Mazda' else set()

cache={}; filas_=[]  # (alerta, vin, marca, modelo, 'F' fila | 'T' titulo)
for i,v,fila,cab in out:
    w=W.get(v[:3])
    if not w: continue
    mk=w['marca']; fila=re.sub(r'^[\s|]*\d+\s*(\||$)','',fila) # la primera celda suele ser el número de fila
    k=(mk,fila)
    if k not in cache: cache[k]=nombres(mk,fila)
    s=cache[k]; o='F'
    if not s:
        k=(mk,'#',i,cab if len(cab)<60 else '')
        if k not in cache:
            x=d[i]; tt=re.split(r'a[ñn]o',x['titulo'])[0]
            s=nombres(mk,tt)|pornumero(mk,tt)|(nombres(mk,x['modelo'])|pornumero(mk,x['modelo']) if x['modelo'] else set())
            if 'vario' in tt.lower() and not x['modelo']: s=set()
            cache[k]=s
        s=cache[k]; o='T'
    if len(s)==1: filas_.append((i,v,mk,next(iter(s)),o))
def arma(fs):
    """prefijo -> {modelo:(autos, alertas)} ya depurado"""
    f=collections.defaultdict(lambda:collections.defaultdict(set)); t=collections.defaultdict(lambda:collections.defaultdict(lambda:collections.defaultdict(set)))
    for i,v,mk,m,o in fs:
        p=(mk,v[:8])
        if o=='F': f[p][m].add((v,i))
        else: t[p][m][i].add(v)
    # una alerta cuyo título contradice a las filas, o a más alertas, trae varios modelos: su título no sirve
    malas=set()
    for p,ms in t.items():
        ref=None
        if f.get(p): ref=max(f[p],key=lambda m:len(f[p][m]))
        elif len(ms)>1:
            q=sorted(ms,key=lambda m:-len(ms[m])); ref=q[0] if len(ms[q[0]])>len(ms[q[1]]) else '?'
        if ref:
            for m,al in ms.items():
                if m!=ref: malas|=set(al)
    r={}
    for p in set(f)|set(t):
        c=collections.defaultdict(lambda:[set(),set()])
        for m,x in f.get(p,{}).items():
            for v,i in x: c[m][0].add(v); c[m][1].add(i)
        for m,al in t.get(p,{}).items():
            for i,x in al.items():
                if i not in malas: c[m][0]|=x; c[m][1].add(i)
        if c: r[p]={m:(len(x[0]),len(x[1])) for m,x in c.items()}
    return r,malas
def tabla(r,minimo=5):
    T={}
    for p,ms in r.items():
        tot=sum(n for n,_ in ms.values())
        if tot<minimo: continue
        T[p]=sorted([m for m,(n,_) in ms.items() if n>max(1,tot*.01)],key=lambda m:-ms[m][0])
    return T
def corto(T,largo):
    g=collections.defaultdict(lambda:[set(),0])
    for (mk,p),ms in T.items():
        x=g[(mk,p[:largo])]; x[0]|=set(ms); x[1]+=1
    return {k:next(iter(x[0])) for k,x in g.items() if len(x[0])==1 and x[1]>=2}
if __name__=='__main__':
    r,malas=arma(filas_); T=tabla(r)
    print('filas',len(filas_),'alertas descartadas por título',len(malas),[d[i]['titulo'][20:75] for i in list(malas)[:8]])
    print('prefijos',len(T),'claros',sum(len(x)==1 for x in T.values()),'dudosos',{k[1]:v for k,v in T.items() if len(v)>1})
    A=base['M']; cub={(mk,x[0]) for (mk,_),x in T.items() if len(x)==1}
    print('CUBIERTOS',sum(tuple(a) in cub for a in A)); print('FALTAN',[' '.join(a) for a in A if tuple(a) not in cub]); print('otros modelos',len(cub-{tuple(a) for a in A}))
    for p in ['MALA741C','KMHCT41U']: print(p,T.get(('Hyundai',p)),r.get(('Hyundai',p)))
    # validación: se quita una alerta y se predicen sus códigos (solo filas que dicen el modelo)
    por=collections.defaultdict(list)
    for x in filas_: por[x[0]].append(x)
    res=collections.Counter(); fall=collections.Counter()
    for i,xs in por.items():
        pr={(x[2],x[1][:8],x[3]) for x in xs if x[4]=='F'}
        if not pr: continue
        T2=tabla(arma([x for x in filas_ if x[0]!=i])[0]); C={n:corto(T2,n) for n in (7,6,5)}
        cnt=collections.Counter((x[2],x[1][:8],x[3]) for x in xs if x[4]=='F')
        for (mk,p,m) in pr:
            n=cnt[(mk,p,m)]
            if (mk,p) in T2:
                y=T2[(mk,p)]; e='exacto'; ok='duda' if len(y)>1 else y[0]==m
            else:
                e='nada'; ok=''
                for l in (7,6,5):
                    if (mk,p[:l]) in C[l]: e=f'corto{l}'; ok=C[l][(mk,p[:l])]==m; y=C[l][(mk,p[:l])]; break
            res[(e,ok)]+=1
            if ok is False: fall[(e,p,m,str(y))]+=n
    print(res); print(fall.most_common(40))
    pickle.dump((r,T),open('final.pkl','wb'))
