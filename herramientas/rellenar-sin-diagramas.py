#!/usr/bin/env python3
"""Para los autos que la base LEMON trae SIN diagramas (casi todos modelos 2025), usa
los del año anterior más cercano del mismo modelo, marcados como provisorios.

Pedido del usuario (2026-12-19): "que los 2025 muestren el diagrama del 2024 con aviso".
Lee manuales/lemon-diagramas-registro.csv; por cada auto con "sin diagramas" busca en
su carpeta el archivo de hasta 3 años antes con la versión más parecida y escribe
  manuales/lemon-diagramas/<Marca>/<Modelo>/<año> <versión> (del <año origen>).json
con ids nuevos (no pisa los del año original al importar), el año nuevo y en `notas`:
"Diagrama del <año origen> (<versión origen>): el manual <año> de la base no trae
diagramas. Confirmar en el auto". No toca los archivos originales. Salta lo ya hecho.

Uso:  python rellenar-sin-diagramas.py [--raiz CARPETA_DEL_PROYECTO] [--prueba]
"""
import argparse
import csv
import hashlib
import json
import re
import time
from pathlib import Path

palabras = lambda s: set(re.findall(r'[a-z0-9.]+', s.lower()))


def parecido(a, b):
    x, y = palabras(a), palabras(b)
    return len(x & y) / max(1, len(x | y))


def nuevo_id(prefijo, viejo, sal):
    return prefijo + hashlib.sha1((viejo + '|' + sal).encode()).hexdigest()[:12]


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--raiz', type=Path, default=Path(__file__).resolve().parents[1])
    ap.add_argument('--prueba', action='store_true')
    o = ap.parse_args()
    man = o.raiz / 'manuales'
    ultimos = {}
    with (man / 'lemon-diagramas-registro.csv').open(encoding='utf-8-sig') as h:
        for r in csv.reader(h, delimiter=';'):
            if len(r) >= 7:
                ultimos[r[3]] = r
    hechos = sin_origen = ya = 0
    for r in ultimos.values():
        if 'sin diagramas' not in r[6]:
            continue
        marca, modelo, ano = r[0], r[1], int(r[2])
        version = r[3].strip('/').split('/')[-1].replace('%2F', '-').replace('/', '-')
        carpeta = man / 'lemon-diagramas' / marca / modelo
        candidatos = []
        for a in range(ano - 1, ano - 4, -1):
            fs = [f for f in carpeta.glob(f'{a} *.json') if '(del ' not in f.name] if carpeta.is_dir() else []
            if fs:
                candidatos = fs
                break
        if not candidatos:
            sin_origen += 1
            print(f'  sin año anterior: {marca} {modelo} {ano} {version}')
            continue
        origen = max(candidatos, key=lambda f: parecido(f.stem.split(' ', 1)[1], version))
        ano0, ver0 = origen.stem.split(' ', 1)
        # Windows no acepta < > : " / \ | ? * en nombres ("CR-V e:FCEV" -> "CR-V e-FCEV").
        nombre = re.sub(r'[<>:"/\\|?*]', '-', version)
        destino = carpeta / f'{ano} {nombre} (del {ano0}).json'
        if destino.exists():
            ya += 1
            continue
        print(f'  {marca} {modelo} {ano} {version}  <-  {origen.name}')
        if o.prueba:
            continue
        doc = json.loads(origen.read_text(encoding='utf-8'))
        ahora = time.strftime('%Y-%m-%dT%H:%M:%S.000Z', time.gmtime())
        sal = f'{marca}|{modelo}|{ano}|{version}'
        for d in doc.get('diagramas', []):
            d['id'] = nuevo_id('d-r', d['id'], sal)
            for a in d.get('archivos', []):
                a['id'] = nuevo_id('a-r', a['id'], sal)
            d['anios'] = str(ano)
            for k in ('version', 'motor', 'traccion', 'carroceria', 'transmision', 'conexiones'):
                d.pop(k, None)  # ordenar-lemon.py los vuelve a poner con la versión nueva
            d['notas'] = (f'Diagrama del {ano0} ({ver0}): el manual {ano} de la base no trae diagramas eléctricos. '
                          f'Suele ser igual o muy parecido, pero confírmalo en el auto. En inglés. '
                          'Copia local, solo para uso del taller: no publicar.')[:600]
            d['creado'] = d['modificado'] = ahora
        doc['exportado'] = ahora
        tmp = destino.with_name(destino.name + '.part')
        tmp.write_text(json.dumps(doc, ensure_ascii=False), encoding='utf-8')
        tmp.replace(destino)
        hechos += 1
    print(f'\n{hechos} autos rellenados con el año anterior, {ya} ya estaban, {sin_origen} sin año anterior en la base.')


if __name__ == '__main__':
    main()
