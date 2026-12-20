"""Revisa lo leído automáticamente de los PDF (campo `conexiones` de cada diagrama) y arma
un informe por hoja: cables, cuántos son dudosos y por qué, y un puntaje 0-100. Mismo
criterio que js/revision-cables.js (en la app, además, se relee el dibujo de la hoja al
abrirla y se marca lo que no calza).

  python herramientas/validar_conexiones.py CARPETA_O_ARCHIVO [--salida informe.csv]

CARPETA: manuales/lemon-diagramas, una marca/modelo, o la carpeta ordenada (lemon-ordenado).
Solo lee JSON: no abre los PDF, así que es rápido.
"""
import argparse, csv, json, re, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from conexiones_pdf import color_es  # noqa: E402

PIN = re.compile(r'^\d{1,3}[A-Z]?$|^[A-H]\d{1,2}$')
# rótulos de alimentación tomados como piezas, "pin" que es amperaje de fusible y nombres que
# no se leen como palabras (la app usa además el glosario de js/ingles-taller.js)
ROTULO = re.compile(r'^(HOT( AT ALL TIMES| IN [A-Z/ ]+| W/ [A-Z/ ]+)|LOW|HIGH|LOW & HIGH|HI|LO|MED|UP|DOWN|ON|OFF|TRIP|B\+|IGN|IG[12]|ACC|ACC/ON INPUT)$')
AMPERAJES = {5, 7, 10, 15, 20, 25, 30, 40, 50, 60, 70, 80, 100, 120, 125, 140, 150, 175, 200}
CAJA = re.compile(r'FUSE|FUSIBLE|RELAY BOX|JUNCTION|J/B|R/B|POWER DISTRIBUTION', re.I)
CODIGO = re.compile(r'^([A-Z]{3,5}-[A-Z]{2}|[A-Z]{2,4}/)$')


def amperaje(x):
    m = re.match(r'^(\d{1,3})A$', x.get('i') or '')
    if not m or int(m.group(1)) not in AMPERAJES: return 0
    a = int(m.group(1))
    return a if a >= 60 or CAJA.search(x.get('n') or '') else 0


def nombre_ilegible(n):
    ws = [w for w in re.split(r'[\s,]+', re.sub(r'\([^)]*\)?', ' ', (n or '').upper())) if re.search('[A-Z]', w)]
    return bool(ws) and all(CODIGO.match(w) for w in ws)


def revisar_cable(c):
    m, e = [], c.get('e') or []
    if not e: m.append((2, 'sin puntas'))
    elif len(e) == 1: m.append((1, 'una sola punta'))
    for x in e:
        if x.get('t') == 'c' and not x.get('n'): m.append((1, 'componente sin nombre'))
        rot = x.get('t') == 'c' and ROTULO.match((x.get('n') or '').strip().upper())
        if rot: m.append((2, 'rótulo de alimentación tomado como pieza'))
        elif x.get('t') == 'c' and nombre_ilegible(x.get('n')): m.append((2, 'nombre que no se lee'))
        if x.get('t') == 'c' and amperaje(x): m.append((2, 'pin que es amperaje de fusible'))
        elif x.get('t') == 'c' and not x.get('i') and not rot: m.append((1, 'sin pin'))
        elif x.get('t') == 'c' and x.get('i') and not PIN.match(x['i']): m.append((2, 'pin imposible'))
        if x.get('t') == 'c' and x.get('n') and len(re.findall(r'(?:^|\s)\d{1,3}(?=\s|$)', x['n'])) >= 4: m.append((1, 'nombre con texto de más'))
        if x.get('t') == 's' and not x.get('a'): m.append((1, 'sigue sin destino'))
    if not any(x.get('t') == 'c' for x in e): m.append((1, 'ninguna punta en componente'))
    cs = [x.strip() for x in re.sub(r'\s*\(OR [^)]*\)', '', c.get('c') or '').split(' / ') if x.strip()]
    if not cs: m.append((1, 'sin color'))
    elif any(not color_es(x) for x in cs): m.append((1, 'color no reconocido'))
    if len(cs) > 1: m.append((1, 'más de un color cerca'))
    return max(0, 100 - sum(35 if g == 2 else 15 for g, _ in m)), [t for _, t in m]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('ruta', type=Path)
    ap.add_argument('--salida', type=Path, default=None)
    o = ap.parse_args()
    fs = [o.ruta] if o.ruta.is_file() else sorted(o.ruta.rglob('*.json'))
    filas, tot, dud = [], 0, 0
    for f in fs:
        if f.name in ('indice.json',): continue
        try:
            doc = json.loads(f.read_text(encoding='utf-8'))
        except (OSError, ValueError):
            continue
        for d in doc.get('diagramas', []):
            cx = d.get('conexiones') or {}
            cables = cx.get('cables') or []
            for p in sorted({c.get('p') for c in cables}):
                cs = [c for c in cables if c.get('p') == p]
                rev = [revisar_cable(c) for c in cs]
                usados = {x.get('n') for c in cs for x in c.get('e') or [] if x.get('n')}
                sin = [c['n'] for c in cx.get('componentes') or [] if c.get('p') == p and c.get('n') not in usados]
                motivos = {}
                for _, ms in rev:
                    for x in ms: motivos[x] = motivos.get(x, 0) + 1
                n_d = sum(1 for s, _ in rev if s < 70)
                tot += len(cs); dud += n_d
                filas.append({'archivo': str(f.relative_to(o.ruta) if o.ruta.is_dir() else f.name), 'diagrama': d.get('titulo', ''), 'version': d.get('version', ''),
                              'pagina': p, 'cables': len(cs), 'dudosos': n_d, 'puntaje': round(sum(s for s, _ in rev) / len(rev)) if rev else 0,
                              'componentes_sin_cables': len(sin), 'motivos': '; '.join(f'{k} ({v})' for k, v in sorted(motivos.items(), key=lambda x: -x[1]))})
    salida = o.salida or (o.ruta if o.ruta.is_dir() else o.ruta.parent) / 'validacion-conexiones.csv'
    with salida.open('w', newline='', encoding='utf-8-sig') as h:
        w = csv.DictWriter(h, delimiter=';', fieldnames=list(filas[0].keys()) if filas else ['archivo'])
        w.writeheader(); w.writerows(filas)
    print(f'{len(filas)} hojas, {tot} cables, {dud} dudosos ({round(100 * dud / tot) if tot else 0} %). Informe: {salida}')
    peores = sorted(filas, key=lambda r: r['puntaje'])[:10]
    for r in peores:
        print(f"  {r['puntaje']:3d}  {r['archivo']} · {r['diagrama']} · pág. {r['pagina']}: {r['motivos'][:90]}")


if __name__ == '__main__':
    main()
