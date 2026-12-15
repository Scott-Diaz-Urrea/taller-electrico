# Título inglés -> "Sujeto: falla". Si una parte no está en el vocabulario, no se traduce nada.
import json,re,sys,collections as C
L=json.load(open(sys.argv[2],encoding='utf-8'))
SUF=[l.split('=>') for l in '''Control Circuit/Open=>circuito de mando abierto o con falla
Control Circuit Low=>voltaje bajo en el circuito de mando
Control Circuit High=>voltaje alto en el circuito de mando
Control Circuit Range/Performance=>circuito de mando fuera de rango
Control Circuit Performance=>circuito de mando fuera de rango
Control Circuit Intermittent/Erratic=>falla intermitente en el circuito de mando
Control Circuit Intermittent=>falla intermitente en el circuito de mando
Control Circuit Shorted=>circuito de mando en corto
Control Circuit Open=>circuito de mando abierto
Control Circuit=>falla en el circuito de mando
Control Performance/Stuck Off=>mal funcionamiento o no se activa
Control Performance/Stuck On=>mal funcionamiento o no se desactiva
Control Performance=>el control no funciona como debe
Control Stuck On=>no se desactiva
Control Stuck Off=>no se activa
Control Stuck Open=>se queda en posición abierta
Control Stuck Closed=>se queda en posición cerrada
Circuit/Open=>circuito abierto o con falla
Circuit Open=>circuito abierto
Circuit Low Input=>señal baja
Circuit High Input=>señal alta
Circuit Low Voltage=>voltaje bajo en el circuito
Circuit High Voltage=>voltaje alto en el circuito
Circuit Low=>voltaje bajo en el circuito
Circuit High=>voltaje alto en el circuito
Circuit Range/Performance=>señal fuera de rango o incoherente
Circuit Performance=>señal fuera de rango o incoherente
Circuit Intermittent/Erratic=>señal intermitente o errática
Circuit Intermittent=>falla intermitente en el circuito
Circuit Erratic=>señal errática
Circuit No Signal=>sin señal
Circuit No Activity Detected=>sin actividad detectada
Circuit Slow Response=>respuesta lenta
Circuit Shorted=>circuito en corto
Circuit Malfunction=>falla en el circuito
Circuit=>falla en el circuito
Signal Low=>señal baja
Signal High=>señal alta
Signal Intermittent/Erratic=>señal intermitente o errática
Signal Intermittent=>señal intermitente
Signal Range/Performance=>señal fuera de rango o incoherente
Signal Performance=>señal fuera de rango o incoherente
Signal Invalid=>señal no válida
Signal Biased/Stuck Lean=>señal cargada o pegada en pobre
Signal Biased/Stuck Rich=>señal cargada o pegada en rica
Signal Stuck Lean=>señal pegada en pobre
Signal Stuck Rich=>señal pegada en rica
Signal Stuck Low=>señal pegada en bajo
Signal Stuck High=>señal pegada en alto
Signal=>falla en la señal
Electrical=>falla eléctrica
Mechanical=>falla mecánica
Intermittent/Erratic=>funcionamiento intermitente o errático
Intermittent=>falla intermitente
Range/Performance=>fuera de rango o mal funcionamiento
Performance/Stuck Off=>mal funcionamiento o no se activa
Performance/Stuck On=>mal funcionamiento o no se desactiva
Performance/Stuck Open=>mal funcionamiento o se queda en posición abierta
Performance/Stuck Closed=>mal funcionamiento o se queda en posición cerrada
Performance=>no funciona como debe
Stuck On=>no se desactiva
Stuck Off=>no se activa
Stuck Open=>se queda en posición abierta
Stuck Closed=>se queda en posición cerrada
Stuck=>se queda sin movimiento
Open=>circuito abierto
Shorted=>en cortocircuito
Low Voltage=>voltaje bajo
High Voltage=>voltaje alto
Voltage Low=>voltaje bajo
Voltage High=>voltaje alto
Voltage Unstable=>voltaje inestable
Low Input=>señal baja
High Input=>señal alta
Too Low=>valor demasiado bajo
Too High=>valor demasiado alto
Low=>valor bajo
High=>valor alto
Over Temperature=>sobretemperatura
Overtemperature=>sobretemperatura
Communication Error=>error de comunicación
Control System=>falla del sistema de control
Control=>falla de control
System=>falla del sistema
Malfunction=>falla
Detected=>
Exceeded Learning Limit=>superó el límite de aprendizaje
Slow Response=>respuesta lenta
No Signal=>sin señal
Deteriorated/Low Output=>deterioro o poca salida
Leak Detected=>fuga detectada
Restricted=>con obstrucción
Leaking=>con fuga
Incorrect=>no es el que corresponde'''.split('\n')]
SUF.sort(key=lambda x:-len(x[0]))
SUJ={}
def cargar():
    for l in open('modulos.txt',encoding='utf-8'):
        if '=>' in l: a,b=l.rstrip('\n').split('=>'); MOD[a.strip()]=b.strip()
    for l in open('sujetos.txt',encoding='utf-8'):
        if '=>' in l: a,b=l.rstrip('\n').split('=>'); SUJ[a.strip()]=b.strip()
    for l in open('enteros.txt',encoding='utf-8'):
        if '=>' in l: a,b=l.rstrip('\n').split('=>'); ENT[a.strip()]=b.strip()
ENT={}; MOD={}
try: cargar()
except FileNotFoundError: pass
CAMPO=[(r'\(Bank (\d)\)',r' del banco \1'),(r'\(Bank (\d),? Sensor (\d)\)',r' del banco \1, sensor \2'),(r'Bank (\d),? Sensors? (\d)/(\d)',r' del banco \1, sensores \2 y \3'),(r'Bank (\d),? Sensor (\d)',r' del banco \1, sensor \2'),(r'Bank (\d)',r' del banco \1')]
def partir(t):
    u=t; ub=''
    for rx,es in CAMPO:
        m=re.search(rx,u)
        if m: ub=m.expand(es); u=(u[:m.start()]+' '+u[m.end():]); break
    u=re.sub(r'\s+',' ',u).strip(' -'); u=re.sub(r'\s+([,)])',r'\1',u)
    cil=''
    m=re.match(r'Cylinder (\d+)\s*-?\s+(.*)',u)
    if m: cil=' del cilindro '+m[1]; u=m[2]
    u=u.strip(' -')
    return u,ub,cil
def num(u):
    v=[]
    def f(m): v.append(m[0].strip('"\'')); return '#'
    return re.sub(r'"[A-Z]"|(?<![\w/])[A-Z](?![\w/\'])|(?<![\w/])\d+(?![\w/])',f,u),v
def titulo(t):
    if t in ENT: return ENT[t]
    x=_tit(t)
    if x and ': ' not in x and not x.startswith('Falla'): x+=': lecturas que no concuerdan' if x.startswith('Correlación') else ': falla'
    return x
def _tit(t):
    m=re.match(r'(Lost Communication With|Invalid Data Received From|Software Incompatibility With) (.*)',t)
    if m:
        k,v=num(m[2]); k=k.replace(' - ',' ')
        if k in MOD:
            b=MOD[k]
            for x in v: b=b.replace('#',x,1)
            return b[0].upper()+b[1:]+': '+{'L':'sin comunicación','I':'envía datos no válidos','S':'software incompatible'}[m[1][0]]
        return None
    u,ub,cil=partir(t)
    for s,es in [('','')]+SUF:
        if s and not (u==s or u.endswith(' '+s)): continue
        r=(u[:len(u)-len(s)] if s else u).strip(' -')
        k,v=num(r)
        if k in SUJ:
            b=SUJ[k]
            if '#1' in b:
                for i,x in enumerate(v): b=b.replace('#%d'%(i+1),x)
            else:
                for x in v: b=b.replace('#',x,1)
            b=b.replace('@',cil+ub) if '@' in b else b+cil+ub
            if '|' in b:  # la frase ya trae la falla
                a,c=b.split('|',1); return a+': '+c+(('; '+es) if es else '')
            return b+(': '+es if es else '')
    return None
def residuo(t):
    u,ub,cil=partir(t)
    for s,es in SUF:
        if u.endswith(' '+s): return num(u[:-len(s)].strip(' -'))[0]
    return '~'+num(u)[0]
if __name__=='__main__':
    import sys
    pre=sys.argv[1]; n=int(sys.argv[2]); A=[c for c in L if re.match(pre,c['code'])]
    ok=sum(titulo(c['title']['en']) is not None for c in A); print(ok,'/',len(A))
    R=C.Counter(residuo(c['title']['en']) for c in A if titulo(c['title']['en']) is None)
    print(len(R)); print('\n'.join(f'{k} {v}' if v>1 else k for k,v in R.most_common(n)))
