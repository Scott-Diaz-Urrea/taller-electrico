#!/usr/bin/env python3
"""Todos los modelos que circulan en Chile y no tienen diagramas en la carpeta (pedido del usuario, 2026-12-21).

Lee DatosManuales/modelos_sin_manual.csv y manuales_chile.csv (nombres del registro de autos, escritos a
mano) y clasifica CADA nombre: modelo sin diagramas, mismo auto que otro que sí tiene, nombre mal escrito,
camión/maquinaria/moto, o nombre incompleto. Escribe:
  datos/modelos-chile.json    modelos sin diagramas y equivalencias, para la app (sin diagramas ni datos personales)
  --lista ARCHIVO.xlsx        la lista completa con lo que se hizo con cada nombre

Sintaxis de LIMPIOS: "NOMBRE" o "Nombre=OTRA FORMA,OTRA MÁS" (formas del registro que son el mismo modelo).
"""
import argparse, csv, json, re, unicodedata
from collections import OrderedDict
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
c = lambda s: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', str(s)).encode('ascii', 'ignore').decode().lower())

MARCAS = {'MERCEDES BENZ': 'Mercedes-Benz', 'SSANGYONG': 'SsangYong / KGM', 'B M W': 'BMW', 'G M C': 'GMC', 'ZNA DONGFENG': 'ZNA', 'ZX AUTO': 'ZX',
          'GM DAEWOO': 'Daewoo', 'DS AUTOMOBILES': 'DS', 'CITROEN': 'Citroën', 'MITSUBISHI FUSO': 'Mitsubishi', 'GAC GONOW': 'Gonow',
          'TOYOTA': 'Toyota', 'KIA': 'Kia', 'ALFA ROMEO': 'Alfa Romeo', 'LAND ROVER': 'Land Rover', 'ASIA MOTORS': 'Asia Motors', 'KYC': 'KYC'}
SIGLAS = {'BMW', 'GWM', 'MG', 'JAC', 'JMC', 'DFSK', 'BYD', 'BAIC', 'RAM', 'GAC', 'FAW', 'ZX', 'ZNA', 'GMC', 'SWM', 'DS', 'KYC', 'UAZ'}
nombre_marca = lambda m: MARCAS.get(m) or (m if m in SIGLAS else m.title())

LIMPIOS = {
 'Toyota': 'Hilux;Vitz;Raize;Rush;Urban Cruiser=URBAN;Fortuner;Noah;Auris;Ist;Voxy=VOXI;Platz;Hiace=HI-ACE;Ractis;Passo;Avensis;Sienta;Funcargo;Dyna;Probox;Aygo;Cami;iQ;Townace;Altezza;Spacio;Succeed;Will;Granvia;Aqua;bB;Alphard;Wish;Liteace=LITE;Duet;Raum;Caldina;Gaia;Ipsum;Regius;Prado;Levin;Isis;Porte;Toyoace;Lucida;Glanza;Belta;Carina;Allex;Opa;Emina;Zelas;Sprinter',
 'Mercedes-Benz': 'Clase A=A,A200,A170;Clase B=B200,B180;Clase C=C,C180,C200,C220,C230,C300;Clase E=E,E200,E220,E320,E350;Clase S=S;Clase G=G;CLA=CLA250;CLK;SLK=SLK230;GL;GLA;GLC;GLE;GLK;ML=ML270,ML350;Vito;Viano;Citan;Clase X=X,X250D',
 'Nissan': 'Terrano=TERRANODI.SV,TERRANOT.DI.SV,TERRANODI;March;Dualis;Sunny;D22;Serena;Platina;Primera;Mistral;Bluebird;Atlas;Vanette;NV350=URVAN,CARAVAN;Elgrand;Cube;Rogue;Lafesta;Liberty;Wingroad;Skyline;Presage;Xterra;Clipper;Almera;NV200;AD;Patrol;Armada;Tino;Regulus;Silvia;Condor;Leaf;Fairlady',
 'Hyundai': 'Porter=PORTE;i10=HI10;Grand i10;Creta=GRETA;Starex;Terracan;H1=H-1;Getz;Eon;Galloper;i30=I-30,130;HD=HD35,HD65,HD78;Atos=ATOZ;Trajet;Grace;Libero;Santamo;i20=I-20;Tuscani;Matrix;Staria;H350;Mighty=MIGTHY;Coupe;i40;Stellar;Click;EX9;Lavita;County;Pony',
 'Chevrolet': 'Sail;Corsa;Groove=GROVE;Onix;N300;Montana;N400;Prisma;Chevy;Vivant;Combo;Spin;Astra;Gemini;Monza;Trooper;Zafira;Vectra;Cobalt;Winstorm;Cheyenne;Opala;N Work=WORK;Nova;Apache;Marajo;C20=C-20;Avalanche',
 'Suzuki': 'Alto;Baleno;Celerio;Jimny=JIMMY;S-Presso;Maruti;Dzire;Ignis;APV=APV2;Ciaz;Ertiga;Carry;Splash=SPLAH;Fronx;SJ413;Mastervan;Fronte;SJ410;Solio;Forza;Wagon R=WAGON;Liana;Across;Every;SJ408;ST90=ST-90',
 'BMW': '114;116=116I,"116,00",1161;118=118D,118I,"118,00";120;M135;M140;218=218I;220=220I;M235;315;316;318CI;Serie 4=418I,420,420I;520=520D;523;M3;740;750',
 'Volkswagen': 'Gol;Amarok=AMAR;Voyage=VOYA;Saveiro;T-Cross;Polo;Virtus;Nivus;Vento;Escarabajo=1300;Crossfox;Fox;Tera;Caddy;Suran;Transporter=TRANSPORTE;Kombi=211_KOMBI,211;Scirocco;Santana;Parati;Crafter;Eos;Quantum;Amazon',
 'Honda': 'Freed;WR-V;Edix;Stream;Integra;City;Insight;CR-Z=CRZ;Crossroad;Airwave;Mobilio;Acty;Stepwagon=STEPWGN;Logo;Life;Torneo;Spike;CRX;Element;Partner;Aria;Capa;Domani;Elysion',
 'Peugeot': 'Partner=PART,TEPEE;206;208;3008="3.008,00";2008="2.008,00";301;307;Boxer;308;207;306;Expert;5008="5.008,00";Rifter;Landtrek;Bipper;406;407;106;205;508;Traveller;107;RCZ;4008;108;605;309;404',
 'Fiat': 'Fiorino=FIOR;Palio=WEEKEND;Uno;Strada;Punto;Siena;Doblo;Ducato;Argo;Fullback;Linea;Cinquecento=CINQUECENT;Qubo;Pulse;147;Bravo;Mobi;Tipo;Brava;600;Fastback;Duna;Cronos;Marea;City;Panda;126',
 'GWM': 'Wingle 5;Poer;Jolion;H6=HAVAL6;Haval M4;Wingle 7;Haval H3=HAVAL3,H3;Voleex C30=VOLEEX-C30,C30;Florid;Wingle 6;Haval H5=HAVAL5,H5;Deer;Hover;H2;Voleex C20=VOLEEX-C20;Safe;Wingle 4;Voleex C10=VOLEEX-C10;Socool;H7;Dargo;Wingle 2;Voleex C50=VOLEEX-C50;Tank;Peri',
 'Kia': 'Morning=MORNIG,MORN;Bongo;Frontier;Soluto;Pride;Sonet;Besta;Avella;K3;Mohave;Koup;K2400=K-2400;X-Trek=XTREK;Ceres;Retona;Stonic;Opirus;Towner;Ray;Clarus;Visto',
 'Renault': 'Clio;Symbol;Duster;Megane;Kwid;Koleos;Fluence;Oroch;Captur;Kangoo;Scenic;Sandero;Dokker;Logan;Laguna;Express;Arkana;R19=R-19,19;Alaskan;Latitude;Master;R5=R-5;Trafic;R12=R-12;Twingo',
 'Changan': 'CS15;CX70;CS35;Hunter;MD201;CS55;Alsvin;M201;X7;MS201;Uni-T=UNIT;CV1;S200;S100;CS1;A500;S300;CS75;Benni;CV2;CM10;CM5;MD301;Q05;Eado;UNI-K;MS301',
 'JAC': 'S2;JS2;T8;A137=A-137;S3;JS3;T6;A0;JS4;JS8;X200;J4;S5;Refine;S4;Urban;Sunray;J2;Trip;Rein;B-Class=BCLASS;S1;Lander;T9;JS6',
 'Dongfeng': 'Joyear;Rich;A30;H30;AX4;Aeolus;S30;AX7;AX3;T5;T5L;S500;Mage;Succe;580;X3;AX5;Minitruck;Minivan=VAN',
 'Citroën': 'C3;Berlingo;C-Elysee;C4=CACTUS;Xsara;C5;C1;Jumper;Jumpy;ZX;Saxo;DS3;C2;Nemo;DS4;SpaceTourer=SPACETOURE;AX;DS5;Visa;Xantia;BX;Basalt',
 'Mazda': 'BT-50=BT;Verisa=VERIZA;Artis;B2900;Biante;B2200;Bongo;Familia;B2600;Titan;CX-60=CX60;Protege',
 'Mitsubishi': 'L200;Delica;Colt;Canter;L300=L-300;Challenger;Rosa;Xpander;Minicab;Endeavor;Chariot;Grandis;Fuso;FTO;Dion',
 'Chery': 'Tiggo 2;Tiggo 3;iQ;Tiggo 8;Tiggo 7;Fulwin;Tiggo;Tiggo 1;Arrizo 3;Arrizo 5;Face;Beat;S21;Tiggo 4;Destiny;Skin;K60',
 'Ford': 'Territory=TERRIT;Ka;Euroescort;Mondeo;F-100;Crown Victoria=CROWN;Freestyle;Festiva;Courier',
 'Daihatsu': 'Terios;Feroza;Bego;Hijet=HI;Cuore;Giro;Mira;Sirion;Applause;Gran Move=GRAN-MOVE,GRAN;YRV;Atrai;Charmant;Move',
 'Geely': 'Coolray=COOLRA;LC;CK;Azkarra;MK;EC;SL;EX7;X7;GS;CK3;GX3;Emgrand;GX3 Pro;Starray;GC7;Cityray=CITYRRAY',
 'Subaru': 'GL;Evoltis;Sambar;J-12;MV;700',
 'MG': 'ZS;MG3=3;ZX;MG5=5;RX5=RX;HS;MG GT=MGGT,GT;ONE;MG6=6;MG GS=MGGS;350',
 'Foton': 'Midi;TM3;G7;Terracota;TM5;Aumark;Urban;Miler;V9;G9;View',
 'SsangYong / KGM': 'Actyon Sports=A.SPOR;Korando;Rexton;Actyon=ACTION;Musso=GRAND;Stavic;Kyron;Tivoli;Torres;Rodius;XLV',
 'Lifan': '320;X60;X7;520;X50;530;620;330;X70;Foison;LF Truck=TRUCK',
 'Brilliance': 'V3;Konect;H230;H220;X30;T32;FSV;V5;T30;T52;T50;FRV;G05',
 'Datsun': 'Bluebird;150Y=150-Y,150,140-Y;Laurel;160J=160-J',
 'Maxus': 'T60;G10;C35=C35L;T90;Deliver 9=DELIVER;V80;D60;EV30;V90;D90',
 'DFSK': '580;560;500="500,00";D1;600;Truck',
 'Daewoo': 'Racer;Winstorm;Heaven;Pointer;Tico;Espero;Matiz;Musso;Nexia;Rezzo;Damas',
 'Lada': 'Samara=21093,2109;Niva;2104=21043;2105=21053;2107;2106=21060',
 'Chrysler': 'Caravan=GRAND;Town & Country=TOWN-COUNTRY,TOWN-COUNT;Stratus;Aspen;200;Crossfire',
 'FAW': 'T80;D60;Oley;V80;V2;Besturn;Mamut;V5;R7',
 'Volvo': 'S80;V60 CC=V60CC;EX30',
 'Samsung': 'SM3;SM5;SM7;SQ5;QM3;QM5',
 'Mahindra': 'Pik Up;Scorpio;XUV500;KUV100=KUV;Genio;XUV300;Quanto',
 'Opel': 'Corsa;Astra;Combo;Mokka;Vectra;Grandland;Crossland;Vivaro;Insignia',
 'BYD': 'F0=FO;F3;S6;G3;F3-R;Yuan;Song;Dolphin',
 'BAIC': 'X35;X25;X55;Plus;UP;X55 Plus=X55PLUS;BJ40',
 'Skoda': 'Fabia;Octavia;Yeti;Kodiaq;Karoq;Spaceback;Felicia;Kamiq',
 'Isuzu': 'Bighorn;Rodeo;MU;Elf',
 'RAM': '700;1000;Rampage;1200',
 'GAC': 'GS3;GS4;GS8;GA4;Emzoom;Emkoo',
 'Hafei': 'Ruiyi;Minitruck;Zhongyi;Minyi;Lobo',
 'Haima': 'Haima2=2;Haima3=3;Haima7;Fstar',
 'JMC': 'Vigus;Grand Avenue=GRAND;Carrying;Boarding;Convey',
 'Karry': 'Q22;Q22D;Q22E;Q52;Q51', 'Seat': 'Ibiza;Ateca;Arona;Cordoba;Tarraco', 'Jetour': 'X70;Dashing;T2;X50',
 'ZX': 'Grand Tiger=GRAND;Terralord;Admiral;Landmark', 'Dodge': 'Grand Caravan=GRAND,GRAN;Avenger;Neon;Dart', 'Audi': 'Q2;A1;A8;A7',
 'ZNA': 'DF6;Rich;Succe', 'Mini': 'Countryman;F56;Crossover', 'Asia Motors': 'Towner;Topic;Rocsta', 'GMC': 'Terrain;Sierra;Acadia',
 'Alfa Romeo': '147;159;Giulietta', 'Shineray': 'T32;T50;T52', 'KYC': 'T3;X5', 'Kaiyi': 'KYX3;KYX7', 'Cupra': 'Formentor;Leon', 'Gonow': 'Way',
 'Exeed': 'LX;TXL', 'Proton': 'Persona;Natura', 'Jeep': 'Avenger', 'SWM': 'G03F;G05', 'Buick': 'Encore;Enclave', 'Cadillac': 'CTS;SRX',
 'Mercury': 'Mariner', 'Rover': '214;414', 'DS': 'DS3;DS7', 'Jaecoo': 'J7=7', 'Plymouth': 'Voyager=GRAND', 'Zotye': 'Hunter', 'Omoda': 'C5',
 'Tata': 'Xenon', 'Austin': 'Mini', 'Huanghai': 'Steed', 'Lincoln': 'Navigator', 'Maserati': 'Levante', 'UAZ': 'Hunter', 'Pontiac': 'Solstice',
 'Saturn': 'Vue', 'Lexus': 'NX300h', 'Acura': 'Integra', 'Zastava': '750', 'Smart': 'Fortwo', 'Jinbei': 'Haise', 'Iveco': 'Daily',
 'Land Rover': 'Defender', 'Tesla': 'Model 3=MODEL', 'Jim': 'Remax=RE-MAX', 'Yuejin': 'NJ',
}
# Mismo auto vendido con otro nombre que SÍ tiene diagramas en la carpeta. (nombre, marca, modelo de la carpeta, desde, hasta, detalle)
IGUALES = {
 'Mazda': [('Axela', 'Mazda', 'Mazda3', 2004, 2025, ''), ('Atenza', 'Mazda', 'Mazda6', 2003, 2021, ''), ('Mazda2', 'Mazda', 'Demio', 2011, 2014, ''),
           ('Premacy', 'Mazda', 'Mazda5', 2006, 2017, 'La Premacy de 1999 a 2004 es otro auto.')],
 'Hyundai': [('Avante', 'Hyundai', 'Elantra', 1992, 2025, ''), ('Maxcruz', 'Hyundai', 'Santa Fe', 2013, 2015, 'Elige la versión XL.'),
             ('Grandeur', 'Hyundai', 'Azera', 2008, 2014, '')],
 'Mitsubishi': [('Pajero', 'Mitsubishi', 'Montero', 1988, 2006, ''), ('ASX', 'Mitsubishi', 'Outlander', 2015, 2016, 'Elige la versión Sport.')],
 'Suzuki': [('Grand Vitara', 'Suzuki', 'Grand Nomade', 1999, 2013, ''), ('Escudo', 'Suzuki', 'Grand Nomade', 1999, 2013, '')],
 'Kia': [('Forte', 'Kia', 'Cerato', 2010, 2024, ''), ('Sedona', 'Kia', 'Carnival', 2002, 2025, ''), ('Lotze', 'Kia', 'Magentis', 2007, 2010, '')],
 'Honda': [('Jazz', 'Honda', 'Fit', 2007, 2020, '')],
 'Nissan': [('Sylphy', 'Nissan', 'Sentra', 2013, 2025, ''), ('Latio', 'Nissan', 'Tiida', 2007, 2012, '')],
 'Chevrolet': [('Lacetti', 'Chevrolet', 'Optra', 2004, 2008, '')],
 'Land Rover': [('Evoque', 'Land Rover', 'Range', 0, 0, 'Elige la versión Evoque.')],
 'Toyota': [('86', 'Subaru', 'BRZ', 2013, 2013, '')],
}
# Nombres mal escritos o cortados de modelos que ya tienen diagramas: no son autos aparte.
MAL = {
 'Toyota': {'COROLL': 'Corolla', 'COROLA': 'Corolla', 'RAV': 'RAV4', 'RAVA': 'RAV4', 'RUNNER': '4Runner', 'LC': 'Land Cruiser'},
 'Nissan': {'TILDA': 'Tiida', '350': '350Z', 'FRONTIER': 'NP300 / Navara', 'X': 'X-Trail'},
 'Hyundai': {'VERNA': 'Accent / Verna', 'ACENT': 'Accent / Verna', 'ACCCENT': 'Accent / Verna', 'SANTE': 'Santa Fe', 'SANTA': 'Santa Fe'},
 'Chevrolet': {'TRAILBLAZE': 'Trailblazer', 'TRAIBLAZER': 'Trailblazer'},
 'Suzuki': {'SWIF': 'Swift', 'SWFIT': 'Swift', 'SWFT': 'Swift', 'SX': 'SX4 / S-Cross', 'GRAN': 'Grand Nomade', 'GRAND': 'Grand Nomade'},
 'BMW': {'323I': '323', '320I': '320', '3': 'Serie 3 (318, 320, 325…)', 'X5': 'X5', '320D': '320', '320,00': '320', '328I': '328', '318,00': '318', '325I': '325', '330I': '330'},
 'Honda': {'CR': 'CR-V'}, 'Kia': {'CERA': 'Cerato', 'SPORTGE': 'Sportage'}, 'Fiat': {'500,00': '500'},
 'Mazda': {'B-2000': 'B2000', 'RX-8': 'RX8'}, 'Mitsubishi': {'OUTLAN': 'Outlander'},
 'Ford': {'EXPLOR': 'Explorer', 'ESCOSPORT': 'Ecosport'}, 'Daihatsu': {'CHARADE-GIRO': 'Charade'},
 'Subaru': {'IMPRESA': 'Impreza', 'IMPREZ': 'Impreza', 'FOREST': 'Forester', 'CROSTREK': 'Crosstrek'},
 'Renault': {'QM5': 'Samsung QM5', 'QM3': 'Samsung QM3'}, 'Volvo': {'XC': 'XC60 o XC90'}, 'Chrysler': {'300C': '300'}, 'Jeep': {'COMPAS': 'Compass'}, 'Land Rover': {'RANGER': 'Range'},
}
PESADAS = set('SCANIA,TREMAC,JOHN DEERE,HINO,FREIGHTLINER,CATERPILLAR,YAMAHA,RANDON,INTERNATIONAL,MAN,GOREN,DAMBROZ,TLD,JCB,MOTORRAD,UTILITY,HECHIZO,ZHONGTONG,CABURGA,AUTORRAD,MAPAR,PESCO,UNITED MOTORS,PRUEBA,TEREX,HIDROMEK,NEW HOLLAND,TERSAINOX,DAF,EUROMOT,RANDOM,LINDE,SINOTRUK,REY,CASE,SMA,KAWASAKI,TRANSAUTO,VICFER,SANINOX,HYSTER,PEERLESS,KING LONG'.split(','))
PESADOS = {'Mercedes-Benz': 'AXOR ATEGO OF ACTROS AROCS OH LO 1836 1836-LS 3331 0400 0500 ACCELO LK 2428 2036S O 0 LS L', 'Chevrolet': 'NPR NKR NQR FRR FVR FTR NPR816',
           'Volkswagen': 'DELIVERY CONSTELLAT CONSTELLATION 8120 9150 17220 17220M 14150', 'Ford': 'CARGO C', 'Foton': 'AUMAN FT500 FT-500', 'Volvo': 'FH VM FM FMX BL',
           'Honda': 'XR CGL-125 CBR XR-250 SCOOTER XL ELITE VMEN-125', 'Iveco': 'STRALIS POWER S', 'Hyundai': 'ROBEX', 'Isuzu': 'NKR NPR WFR', 'Renault': 'PREMIUM',
           'Suzuki': '600', 'Changan': 'MD', 'Dongfeng': 'CARGO TRUCK DF DF-212 DF-412 DF2500'}
# En la base pero no descargados: los que sí se venden en Chile. Los demás no se importaron acá (acuerdo del 2026-12-20).
NO_CHILE = {('Toyota', x) for x in ('TUNDRA', 'TACOMA', 'SEQUOIA')} | {('Ford', x) for x in ('AEROSTAR', 'WINDSTAR', 'ECONOLINE', 'E350')} | {('Chevrolet', x) for x in ('ASTRO', 'C1500', 'C-1500')} | {('Nissan', 'TITAN'), ('Subaru', 'BAJA'), ('Oldsmobile', 'CUTLASS')}


def limpios():
    r = OrderedDict()
    for marca, txt in LIMPIOS.items():
        r[marca] = OrderedDict()
        for parte in txt.split(';'):
            nombre, _, formas = parte.partition('=')
            fs = [a or b for a, b in re.findall(r'"([^"]+)"|([^,"]+)', formas)]
            r[marca][nombre.strip()] = {nombre.strip().upper(), *[f.strip().upper() for f in fs]}
    return r


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--lista', type=Path)
    o = ap.parse_args()
    lim = limpios()
    lee = lambda n: list(csv.DictReader((RAIZ / 'DatosManuales' / n).open(encoding='utf-8-sig'), delimiter=';'))
    cat = json.loads((RAIZ / 'datos' / 'catalogo.json').read_text(encoding='utf-8'))['modelos']
    con = {}
    for m in cat:
        for p in re.split(r'\s*/\s*', m['modelo']):
            con.setdefault(c(m['marca']), {})[c(p)] = m['modelo']
    filas, vistos = [], set()
    entradas = [(r['marca'], r['modelo']) for r in lee('modelos_sin_manual.csv')]
    for r in lee('manuales_chile.csv'):
        k = (r['marca'], r['modelo'])
        if k not in vistos and not ({c(p) for p in r['modelo'].split('/')} & set(con.get(c(r['marca']), {}))):
            entradas.append(k)
        vistos.add(k)
    for mr, mo in dict.fromkeys(entradas):
        marca = nombre_marca(mr); up = mo.upper()
        igual = next((x for x in IGUALES.get(marca, []) if c(x[0]) == c(mo)), None)
        nom = next((n for n, fs in lim.get(marca, {}).items() if up in fs or c(mo) == c(n)), None)
        if mr in PESADAS or up in PESADOS.get(marca, '').split():
            f = ('Camión, bus, moto o maquinaria', '', 'Fuera de la app: no es un auto ni una camioneta de taller')
        elif (marca, up) in NO_CHILE:
            f = ('No se vende en Chile', '', 'Excluido antes por acuerdo')
        elif mr == 'B M W':
            f = ('Nombre mal escrito o cortado', f'BMW {mo}', 'Es un modelo que ya está en la app')
        elif igual:
            rango = f' (años {igual[3]} a {igual[4]})' if igual[3] and igual[3] != igual[4] else f' (año {igual[3]})' if igual[3] else ''
            f = ('Ya tiene diagramas con otro nombre', f'{igual[1]} {igual[2]}', f'Se abre desde {igual[1]} {igual[2]}{rango}. {igual[5]}'.strip())
        elif up in MAL.get(marca, {}):
            x = MAL[marca][up]; f = ('Nombre mal escrito o cortado', x if x.startswith('Samsung') else f'{marca} {x}', 'Es un modelo que ya está en la app')
        elif nom:
            f = ('Sin diagramas', f'{marca} {nom}', 'Está en la app con guía de diagnóstico y códigos. Falta conseguir su diagrama')
        else:
            f = ('Nombre incompleto', '', 'El registro no permite saber qué modelo es')
        filas.append((marca, mo, *f))
    # comprobaciones: ninguna equivalencia apunta a algo sin diagramas, ningún "sin diagramas" los tiene
    norm_marca = lambda m: {'kia': 'kia', 'mercedesbenz': 'mercedesbenz'}.get(c(m), c(m))
    for marca, xs in IGUALES.items():
        for x in xs:
            assert c(x[2]) in con[norm_marca(x[1])], x
            if x[3]:
                a = [int(y) for m in cat if c(m['marca']) == c(x[1]) and c(x[2]) in {c(p) for p in m['modelo'].split('/')} for y in m['anios']]
                assert min(a) <= x[3] and x[4] <= max(a), (x, min(a), max(a))
    ya = [(marca, n) for marca, ns in lim.items() for n in ns if c(n) in con.get(norm_marca(marca), {})]
    print('OJO, ya tienen diagramas:', ya)
    usados = {f[3] for f in filas if f[2] == 'Sin diagramas'}
    print('En la lista pero no en el registro:', [f'{m} {n}' for m, ns in lim.items() for n in ns if f'{m} {n}' not in usados])
    modelos = {m: [n for n in ns if (m, n) not in ya] for m, ns in lim.items()}
    iguales = [dict(marca=marca, nombre=x[0], deMarca=x[1], deModelo=x[2], desde=x[3], hasta=x[4], nota=x[5]) for marca, xs in IGUALES.items() for x in xs]
    (RAIZ / 'datos' / 'modelos-chile.json').write_text(json.dumps({'app': 'taller-electrico', 'tipo': 'modelos-chile', 'modelos': modelos, 'iguales': iguales}, ensure_ascii=False, separators=(',', ':')), encoding='utf-8', newline='\n')
    from collections import Counter
    print(len(filas), Counter(f[2] for f in filas)); print('modelos sin diagramas:', sum(map(len, modelos.values())), 'marcas:', len(modelos))
    print('incompletos:', '; '.join(f'{f[0]} {f[1]}' for f in filas if f[2] == 'Nombre incompleto'))
    if o.lista:
        lista_excel(o.lista, modelos, iguales, filas, cat)


def lista_excel(ruta, modelos, iguales, filas, cat):
    from openpyxl import Workbook
    from openpyxl.styles import Alignment, Font, PatternFill
    wb = Workbook()

    def hoja(titulo, cab, datos, anchos):
        ws = wb.create_sheet(titulo); ws.append(cab)
        for d in datos: ws.append(list(d))
        for x in ws[1]: x.font = Font(bold=True, color='FFFFFF'); x.fill = PatternFill('solid', fgColor='111111')
        for i, w in enumerate(anchos): ws.column_dimensions['ABCDEFGH'[i]].width = w
        for fila in ws.iter_rows(min_row=2):
            for x in fila: x.alignment = Alignment(wrap_text=True, vertical='top', horizontal='left')
        ws.freeze_panes = 'A2'; ws.auto_filter.ref = ws.dimensions
    wb.remove(wb.active)
    hoja('Sin diagramas', ['Marca', 'Modelo', 'Años', 'Diagrama conseguido (sí / no)', 'De dónde salió', 'Notas'],
         [(m, n, '', '', '', '') for m in sorted(modelos, key=c) for n in sorted(modelos[m], key=c)], [20, 24, 14, 28, 30, 40])
    hoja('Mismo auto, otro nombre', ['Marca', 'Nombre', 'Abre los diagramas de', 'Años con diagramas', 'Notas'],
         [(x['marca'], x['nombre'], f"{x['deMarca']} {x['deModelo']}", 'Los de la versión Evoque' if not x['desde'] else str(x['desde']) if x['desde'] == x['hasta'] else f"{x['desde']} a {x['hasta']}", x['nota']) for x in iguales], [16, 18, 26, 24, 44])
    huecos = []
    for m in cat:
        a = sorted(int(y) for y in m['anios']); f = [y for y in range(a[0], a[-1] + 1) if y not in a]
        if f: huecos.append((m['marca'], m['modelo'], f'{a[0]} a {a[-1]}', ', '.join(map(str, f))))
    hoja('Años que faltan', ['Marca', 'Modelo', 'Años cubiertos', 'Años sin diagramas entre medio'], huecos, [18, 22, 18, 70])
    hoja('Revisión nombre a nombre', ['Marca', 'Nombre en el registro', 'Resultado', 'Corresponde a', 'Detalle'], sorted(filas, key=lambda f: (c(f[0]), c(f[1]))), [20, 24, 34, 30, 64])
    wb.save(ruta); print('huecos de años:', len(huecos), ruta)


if __name__ == '__main__':
    main()
