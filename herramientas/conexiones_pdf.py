"""Extrae de una página de diagrama (estilo LEMON/Mitchell) componentes, ubicaciones y cables."""
import re, math, collections
import pymupdf

COLOR = re.compile(r'^(?:BLK|WHT|RED|GRN|BLU|YEL|BRN|GRY|ORG|ORN|VIO|PPL|PNK|TAN|NATURAL|LT ?GRN|DK ?GRN|LT ?BLU|DK ?BLU|SIL|NAT|CLR)(?:/(?:BLK|WHT|RED|GRN|BLU|YEL|BRN|GRY|ORG|ORN|VIO|PPL|PNK|TAN|LT ?GRN|DK ?GRN|LT ?BLU|DK ?BLU|NAT))*$')
CONECTOR = re.compile(r'^(?:C|X|[A-Z]{1,2})\d{1,4}[A-Z]?$')
EMPALME = re.compile(r'^S[P]?\d{2,5}[A-Z]?$')
MASA = re.compile(r'^G\d{2,5}[A-Z]?$')
PIN = re.compile(r'^\d{1,3}[A-Z]?$|^[A-H]\d{1,2}$')
CIRCUITO = re.compile(r'^(?:[A-Z]{1,2}\d{1,4}[A-Z]?|XY\d+[A-Z]?)$')

def textos(pg):
    """Líneas de texto con su caja y orientación."""
    out = []
    for b in pg.get_text('dict')['blocks']:
        for l in b.get('lines', []):
            t = ' '.join(s['text'] for s in l['spans']).strip()
            if t: out.append({'t': re.sub(r'\s+', ' ', t), 'r': pymupdf.Rect(l['bbox']), 'dir': tuple(round(x) for x in l['dir']), 'blk': b['number']})
    return out

def bloques(pg):
    """Rótulos de varias líneas (nombre del componente y su ubicación) unidos en uno."""
    ls = [t for t in textos(pg) if t['dir'] == (1, 0) and not COLOR.match(t['t'])]
    ls.sort(key=lambda t: (t['r'].y0, t['r'].x0))
    grupos = []
    for t in ls:
        for g in grupos:
            u = g['ult']
            alineado = abs(u['r'].x0 - t['r'].x0) < 4 or abs(u['r'].x1 - t['r'].x1) < 4 or abs((u['r'].x0 + u['r'].x1) - (t['r'].x0 + t['r'].x1)) < 8
            if 0 <= t['r'].y0 - u['r'].y1 < 4 and alineado:
                g['ts'].append(t['t']); g['r'] = g['r'] | t['r']; g['ult'] = t; break
        else:
            grupos.append({'ts': [t['t']], 'r': pymupdf.Rect(t['r']), 'ult': t})
    return [{'t': re.sub(r'(\w)- (\w)', r'\1\2', ' '.join(g['ts'])), 'r': g['r']} for g in grupos]  # "DISTRI- BUTION" -> "DISTRIBUTION"

def dist_rect(p, r):
    dx = max(r.x0 - p.x, 0, p.x - r.x1); dy = max(r.y0 - p.y, 0, p.y - r.y1)
    return math.hypot(dx, dy)

def seg_dist_rect(a, b, r):
    # los cables se dibujan con tramos horizontales y verticales: caja del tramo contra caja del texto
    x0, x1 = min(a.x, b.x), max(a.x, b.x); y0, y1 = min(a.y, b.y), max(a.y, b.y)
    dx = max(r.x0 - x1, 0, x0 - r.x1); dy = max(r.y0 - y1, 0, y0 - r.y1)
    return math.hypot(dx, dy)

def extraer(pg):
    dr = pg.get_drawings()
    alturas = sorted(t['r'].height if t['dir'] == (1, 0) else t['r'].width for t in textos(pg))
    k = (alturas[len(alturas) // 2] / 9.2) if alturas else 1.0  # escala de la hoja (letra de 9,2 pt = 1)
    cajas = [d['rect'] for d in dr if d.get('fill') and d['type'] == 'f' and tuple(round(x, 2) for x in d['fill']) == (0.8, 0.8, 1.0)]
    segs = []
    for d in dr:
        c = d.get('color'); w = d.get('width') or 0
        if d['type'] != 's' or not c or w < 1.0 * k or tuple(round(x, 2) for x in c) == (0.0, 0.0, 0.0): continue
        for it in d['items']:
            if it[0] == 'l': segs.append((it[1], it[2], tuple(round(x, 2) for x in c)))
    # unir segmentos que se tocan en redes
    pad = list(range(len(segs)))
    def raiz(i):
        while pad[i] != i: pad[i] = pad[pad[i]]; i = pad[i]
        return i
    TOL = 1.6 * k
    celda = collections.defaultdict(list)
    for i, sg in enumerate(segs):
        for p in sg[:2]: celda[(int(p.x // TOL), int(p.y // TOL))].append((p, i))
    for (cx, cy), xs in list(celda.items()):
        vec = [y for ddx in (-1, 0, 1) for ddy in (-1, 0, 1) for y in celda.get((cx + ddx, cy + ddy), [])]
        for p, i in xs:
            for q, j in vec:
                if i != j and abs(p.x - q.x) < TOL and abs(p.y - q.y) < TOL: pad[raiz(i)] = raiz(j)
    redes = collections.defaultdict(list)
    for i, s in enumerate(segs): redes[raiz(i)].append(s)
    tx = textos(pg); bl = bloques(pg)
    # componentes: caja + bloque de nombre más cercano fuera de la caja
    comps = []
    for r in cajas:
        cand = [b for b in bl if not r.contains(b['r']) and dist_rect(pymupdf.Point((b['r'].x0 + b['r'].x1) / 2, (b['r'].y0 + b['r'].y1) / 2), r) < 40 * k and re.search(r'[A-Z]{3}', b['t']) and not COLOR.match(b['t'])]
        cand.sort(key=lambda b: min(dist_rect(pymupdf.Point(b['r'].x0, b['r'].y0), r), dist_rect(pymupdf.Point(b['r'].x1, b['r'].y1), r)))
        nombre = cand[0]['t'] if cand else ''
        m = re.match(r'^(.*?)\s*\((.*)\)\s*$', nombre)
        comps.append({'r': r, 'nombre': (m.group(1) if m else nombre).strip(), 'ubicacion': m.group(2).strip() if m else ''})
    cables = []
    todos_ext = []
    for segs_r in redes.values():
        g = collections.Counter()
        for a, b, _ in segs_r: g[(round(a.x), round(a.y))] += 1; g[(round(b.x), round(b.y))] += 1
        todos_ext += [pymupdf.Point(*k) for k, v in g.items() if v == 1]
    def pin_de(p):
        c = [t for t in tx if PIN.match(t['t']) and dist_rect(p, t['r']) < 14 * k]
        c = [t for t in c if min(todos_ext, key=lambda q: dist_rect(q, t['r'])) == p or dist_rect(p, t['r']) < 4 * k]
        return min(c, key=lambda t: dist_rect(p, t['r']), default=None)
    def dueno(t, segs_r):
        mio = min(seg_dist_rect(a, b, t['r']) for a, b, _ in segs_r)
        return all(mio <= min(seg_dist_rect(a, b, t['r']) for a, b, _ in o) + 0.5 for o in redes.values() if o is not segs_r)
    for segs_r in redes.values():
        largo = sum(math.dist((a.x, a.y), (b.x, b.y)) for a, b, _ in segs_r)
        if largo < 8 * k: continue
        dd = [(min(seg_dist_rect(a, b, t['r']) for a, b, _ in segs_r), t) for t in tx]
        cols = sorted((x for x in dd if x[0] < 8 * k and COLOR.match(x[1]['t'])), key=lambda x: x[0])
        # un rótulo de color pertenece al cable que tiene más cerca
        colores = []
        for dist, t in cols:
            if all(dist <= min(seg_dist_rect(a, b, t['r']) for a, b, _ in otros) + 0.5 for k, otros in redes.items() if otros is not segs_r and min(seg_dist_rect(a, b, t['r']) for a, b, _ in otros) < 8 * k):
                colores.append(t['t'])
        colores = list(dict.fromkeys(colores))
        alt = [x[1]['t'] for x in dd if x[0] < 10 * k and x[1]['t'].startswith('(OR ')]
        circ = list(dict.fromkeys(x[1]['t'] for x in sorted(dd, key=lambda x: x[0]) if x[0] < 11 * k and dueno(x[1], segs_r) and CIRCUITO.match(x[1]['t']) and not PIN.match(x[1]['t']) and not EMPALME.match(x[1]['t']) and not MASA.match(x[1]['t']) and not any(dist_rect(pymupdf.Point((x[1]['r'].x0 + x[1]['r'].x1) / 2, (x[1]['r'].y0 + x[1]['r'].y1) / 2), c['r']) < 8 * k for c in comps)))
        # extremos: puntos con grado 1
        grado = collections.Counter()
        for a, b, _ in segs_r:
            grado[(round(a.x), round(a.y))] += 1; grado[(round(b.x), round(b.y))] += 1
        ext = [pymupdf.Point(*k) for k, v in grado.items() if v == 1]
        fines = []
        for p in ext:
            comp = min(comps, key=lambda c: dist_rect(p, c['r']), default=None)
            dcomp = dist_rect(p, comp['r']) if comp else 1e9
            pp = pin_de(p); pins = [pp] if pp else []
            marca = sorted((t for t in tx if (EMPALME.match(t['t']) or MASA.match(t['t'])) and dist_rect(p, t['r']) < 16 * k), key=lambda t: dist_rect(p, t['r']))
            if comp and dcomp < 12 * k:
                nombre_pin = sorted((t for t in tx if comp['r'].contains(t['r']) and not PIN.match(t['t']) and dist_rect(p, t['r']) < 60 * k), key=lambda t: dist_rect(p, t['r']))
                usado = pins[0]['t'] if pins else None
                con = sorted((t for t in tx if CONECTOR.match(t['t']) and t is not (pins[0] if pins else None) and not comp['r'].contains(t['r']) and not COLOR.match(t['t']) and dist_rect(p, t['r']) < 70 * k and dist_rect(pymupdf.Point((t['r'].x0 + t['r'].x1) / 2, (t['r'].y0 + t['r'].y1) / 2), comp['r']) < 16 * k and not (PIN.match(t['t']) and t['t'][0] not in 'CX' and dist_rect(p, t['r']) < 6 * k)), key=lambda t: dist_rect(p, t['r']))
                fines.append({'tipo': 'componente', 'componente': comp['nombre'], 'ubicacion': comp['ubicacion'], 'pin': usado or '', 'funcion_pin': nombre_pin[0]['t'] if nombre_pin else '', 'conector': con[0]['t'] if con else ''})
            elif marca:
                fines.append({'tipo': 'empalme' if EMPALME.match(marca[0]['t']) else 'masa', 'id': marca[0]['t']})
            else:
                otro = sorted((b for b in bl if dist_rect(p, b['r']) < 30 * k and re.search(r'[A-Z]{3}', b['t']) and not COLOR.match(b['t'])), key=lambda b: dist_rect(p, b['r']))
                fines.append({'tipo': 'sigue', 'a': otro[0]['t'] if otro else ''})
        cables.append({'color': ' / '.join(colores) + (' ' + ' '.join(alt) if alt else ''), 'circuito': ', '.join(circ), 'trazo': segs_r[0][2], 'extremos': fines, 'largo': round(largo)})
    return comps, cables

# ---------------------------------------------------------------------------
# Resumen compacto por diagrama, para guardarlo dentro del diagrama (campo `conexiones`).
# Claves cortas para no inflar los archivos: n nombre, u ubicación, p página, c color,
# k código de circuito (o conector en línea), e extremos [{t tipo, n componente,
# x conector, i pin, f función del pin, id empalme/masa, a "sigue en" }].
def resumen_pdf(datos):
    doc = pymupdf.open(stream=datos, filetype='pdf')
    comps, cables = [], []
    for n, pg in enumerate(doc, 1):
        try:
            cs, cb = extraer(pg)
        except Exception:
            continue
        vistos = set()
        for c in cs:
            if c['nombre'] and (c['nombre'], c['ubicacion']) not in vistos:
                vistos.add((c['nombre'], c['ubicacion']))
                comps.append({'n': c['nombre'][:80], 'u': c['ubicacion'][:120], 'p': n})
        for c in cb:
            ext = []
            for e in c['extremos']:
                if e['tipo'] == 'componente':
                    ext.append({k: v for k, v in {'t': 'c', 'n': e['componente'][:80], 'x': e['conector'], 'i': e['pin'], 'f': e['funcion_pin'][:40]}.items() if v})
                elif e['tipo'] in ('empalme', 'masa'):
                    ext.append({'t': 'e' if e['tipo'] == 'empalme' else 'm', 'id': e['id']})
                elif e.get('a'):
                    ext.append({'t': 's', 'a': e['a'][:80]})
            color = c['color'].strip()
            if not color and not any(x['t'] == 'c' for x in ext):
                continue
            if len(ext) < 1:
                continue
            cables.append({k: v for k, v in {'c': color, 'k': c['circuito'], 'p': n, 'e': ext}.items() if v})
    doc.close()
    return {'v': 1, 'componentes': comps, 'cables': cables}

VERSION_FORMATO = 2
_COL = {'BLK': 'negro', 'WHT': 'blanco', 'RED': 'rojo', 'GRN': 'verde', 'BLU': 'azul', 'YEL': 'amarillo', 'BRN': 'café', 'GRY': 'gris', 'ORG': 'naranjo', 'ORN': 'naranjo',
        'VIO': 'violeta', 'PPL': 'morado', 'PNK': 'rosado', 'TAN': 'beige', 'NAT': 'natural', 'NATURAL': 'natural', 'SIL': 'plateado', 'CLR': 'transparente',
        'LT GRN': 'verde claro', 'LTGRN': 'verde claro', 'DK GRN': 'verde oscuro', 'DKGRN': 'verde oscuro', 'LT BLU': 'azul claro', 'LTBLU': 'azul claro', 'DK BLU': 'azul oscuro', 'DKBLU': 'azul oscuro'}

def color_es(c):
    """'BRN/WHT (OR TAN)' -> 'café/blanco (o beige)'. Vacío si no se reconoce."""
    if not c: return ''
    def uno(x):
        partes = [p.strip() for p in x.split('/')]
        es = [_COL.get(p) for p in partes]
        return '/'.join(es) if all(es) else ''
    m = re.match(r'^(.*?)\s*\(OR (.*)\)\s*$', c)
    base, alt = (m.group(1), m.group(2)) if m else (c, '')
    b = ' / '.join(filter(None, (uno(x) for x in base.split(' / '))))
    a = uno(alt) if alt else ''
    return b + (f' (o {a})' if a else '')

def texto_extremo(e):
    if e['t'] == 'c':
        return ' · '.join(x for x in (e.get('n', ''), e.get('x') and 'conector ' + e['x'], e.get('i') and 'pin ' + e['i'], e.get('f', '')) if x)
    if e['t'] == 'e': return 'empalme ' + e['id']
    if e['t'] == 'm': return 'masa ' + e['id']
    return 'sigue en: ' + e.get('a', '')
