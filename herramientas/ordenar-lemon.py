#!/usr/bin/env python3
"""Agrega versión, motor, tracción, carrocería y transmisión a los diagramas de LEMON.

El extractor deja un archivo por versión del manual en
manuales/lemon-diagramas/<Marca>/<Modelo>/<año> <versión>.json, pero dentro de cada
diagrama solo quedan marca, modelo y año (la versión va escondida en `notas`). Este
script lee la versión del nombre del archivo y la pasa a campos propios de cada
diagrama, para que la app distinga, por ejemplo, el Durango 2021 SRT del Pursuit 5.7L:

  version      "Durango Pursuit, 5.7L Eng VIN T"   (tal cual viene en el manual)
  motor        "5.7L (VIN T)"
  traccion     "4WD" / "AWD" / "RWD"...
  carroceria   "2P Pickup", "4P Sedan"...
  transmision  "Manual" cuando el manual dice Standard

Con --juntar además arma manuales/lemon-ordenado/<Marca>/<Modelo>/<año>.json: un
archivo para importar por año, donde las versiones con diagramas idénticos quedan
como UNA sola copia que lista todas sus versiones y motores. Los originales no se
borran (se pueden borrar a mano después de importar el ordenado). Antes de escribir
revisa que el disco tenga espacio de sobra.
Cada diagrama cambiado lleva `modificado` nuevo, así que al importar otra vez el
archivo en la app se actualiza en vez de omitirse.
También escribe manuales/lemon-diagramas/indice-versiones.csv con todas las
versiones y, en la columna `igual_a`, qué otra versión del mismo año trae
exactamente los mismos diagramas (para decidir después si conviene juntarlas).

Con --conexiones (necesita `pip install pymupdf`) además lee cada PDF y guarda en el
diagrama, campo `conexiones`, los componentes con su ubicación y los cables con color,
código de circuito, conector, pin y función de cada extremo (ver conexiones_pdf.py).
Es una lectura automática del dibujo: sirve para buscar y armar diagramas propios, pero
cada dato se confirma en la hoja. También escribe, por versión, dos CSV en
manuales/lemon-conexiones/<Marca>/<Modelo>/: "<archivo> - componentes.csv" y
"<archivo> - cables.csv". Tarda unos 20-30 s por versión; se puede cortar y seguir
(salta los diagramas que ya tienen conexiones).

Uso:  python ordenar-lemon.py [--raiz CARPETA_DEL_PROYECTO] [--minutos 3] [--prueba] [--juntar] [--conexiones] [--solo Marca/Modelo]
  Con --solo, el índice y --juntar cubren solo esa parte.
  --prueba   no escribe los .json, solo muestra lo que haría y el índice.
Se saltan los archivos modificados hace menos de --minutos (el extractor puede
estar escribiéndolos). Se puede correr más de una vez: deja el mismo resultado.
"""
import argparse
import base64
import csv
import hashlib
import json
import os
import re
import shutil
import sys
import time
from pathlib import Path

ID_PDF = re.compile(rb'/ID\s*\[\s*<[0-9A-Fa-f]*>\s*<[0-9A-Fa-f]*>\s*\]')
# "3.6L Eng VIN G", "6.7L Eng VIN L", "2.5 G", "5.9 Z", "1.6L", "Eng CD EZH"
MOTOR_LARGO = re.compile(r'(\d{1,2}\.\d)\s*L\b(?:\s*Eng)?(?:\s*VIN\s+([A-Z0-9])\b)?')
MOTOR_CORTO = re.compile(r'(?:^|,\s*)(\d{1,2}\.\d)\s+([A-Z0-9])(?=,|$)')
COD_MOTOR = re.compile(r'\bEng\s+CD\s+([A-Z0-9]+)\b')
TRACCION = re.compile(r'\b(AWD|4WD|RWD|FWD|2WD|4x4|4X4)\b')
CARROCERIA = re.compile(r'\b(\d)D\s+([A-Za-z][A-Za-z ]*?)\s*(?=,|$)')
LIMITES = {'version': 80, 'motor': 40, 'traccion': 20, 'carroceria': 40, 'transmision': 20}


def leer_version(nombre_archivo):
    """'2021 Durango Pursuit, 5.7L Eng VIN T.json' -> año y campos de la versión."""
    base = nombre_archivo[:-5] if nombre_archivo.endswith('.json') else nombre_archivo
    ano, _, version = base.partition(' ')
    version = version.strip()
    motores = []
    for cil, vin in MOTOR_LARGO.findall(version):
        motores.append(f'{cil}L' + (f' (VIN {vin})' if vin else ''))
    for cil, letra in MOTOR_CORTO.findall(version):
        motores.append(f'{cil}L (VIN {letra})')
    cod = COD_MOTOR.search(version)
    if cod:
        motores.append(f'código {cod.group(1)}')
    if re.search(r'\b(Hybrid|HEV)\b', version, re.I):
        motores.append('híbrido enchufable' if re.search(r'Plug-?in|PHEV', version, re.I) else 'híbrido')
    elif re.search(r'\b(Electric|EV)\b', version):
        motores.append('eléctrico')
    elif re.search(r'\b(Diesel|TDI|CRDi)\b', version, re.I):
        motores.append('diésel')
    motores = list(dict.fromkeys(motores))
    traccion = list(dict.fromkeys(t.upper() for t in TRACCION.findall(version)))
    carroceria = list(dict.fromkeys(f'{p}P {c.strip()}' for p, c in CARROCERIA.findall(version)))
    transmision = 'Manual' if re.search(r'\bStandard\b', version) else ''
    campos = {
        'version': version,
        'motor': ', '.join(motores),
        'traccion': ', '.join(traccion),
        'carroceria': ', '.join(carroceria),
        'transmision': transmision,
    }
    return ano, {k: v[:LIMITES[k]] for k, v in campos.items()}


def huella(doc):
    """Igual para dos versiones con los mismos diagramas (ignora el /ID de los PDF)."""
    pares = []
    for d in doc.get('diagramas', []):
        hs = []
        for a in d.get('archivos', []):
            datos = base64.b64decode(a.get('datos', ''))
            if datos.startswith(b'%PDF'):
                datos = ID_PDF.sub(b'', datos)
            hs.append(hashlib.sha1(datos).hexdigest())
        pares.append([d.get('titulo', ''), sorted(hs)])
    return hashlib.sha1(json.dumps(sorted(pares)).encode()).hexdigest()


def escribir(path, doc, intentos=4):
    texto = json.dumps(doc, ensure_ascii=False)
    tmp = path.with_name(path.name + '.part')
    for n in range(intentos):
        # En el disco D una escritura falló una vez con "Invalid argument" (2026-12-20):
        # se reintenta antes de rendirse.
        try:
            tmp.write_bytes(texto.encode('utf-8'))
            break
        except OSError as e:
            if n == intentos - 1:
                raise
            print(f'  reintento {n + 1} al escribir {path.name}: {e}', flush=True)
            time.sleep(20)
    json.loads(tmp.read_text(encoding='utf-8'))  # verifica antes de reemplazar
    try:
        os.replace(tmp, path)
    except OSError:
        # Sin permiso para borrar: sobrescribe el original y deja el .part vacío.
        path.write_text(texto, encoding='utf-8')
        tmp.write_text('', encoding='utf-8')


def sin_modelo(version, modelo):
    """'Durango Pursuit, 5.7L Eng VIN T' -> 'Pursuit, 5.7L Eng VIN T'."""
    if version.lower().startswith(modelo.lower() + ' '):
        return version[len(modelo) + 1:]
    return version


CAMPOS_INDICE = ('titulo', 'sistema', 'marca', 'modelo', 'anios', 'version', 'motor', 'traccion', 'carroceria', 'transmision')


def entrada_indice(ruta, doc):
    """Lo que la app necesita para listar los diagramas de un archivo sin abrirlo (js/carpeta.js)."""
    ds = []
    for d in doc.get('diagramas', []):
        x = {k: d[k] for k in CAMPOS_INDICE if d.get(k)}
        x['id'] = d['id']
        x['a'] = [[a['id'], a.get('nombre', '')] for a in d.get('archivos', [])]
        ds.append(x)
    return {'f': ruta, 'd': ds}


def escribir_indice(carpeta, entradas):
    entradas.sort(key=lambda e: e['f'])
    datos = {'app': 'taller-electrico', 'tipo': 'indice-carpeta', 'version': 1,
             'creado': time.strftime('%Y-%m-%dT%H:%M:%S.000Z', time.gmtime()), 'archivos': entradas}
    escribir(Path(carpeta) / 'indice.json', datos)
    print(f'indice.json: {len(entradas)} archivos, {sum(len(e["d"]) for e in entradas)} diagramas')


def indice_de_carpeta(carpeta):
    """--indice: arma indice.json de una carpeta ya ordenada (lee cada archivo una vez)."""
    carpeta = Path(carpeta)
    entradas = []
    for f in sorted(carpeta.glob('*/*/*.json')):
        try:
            entradas.append(entrada_indice(f.relative_to(carpeta).as_posix(), json.loads(f.read_text(encoding='utf-8'))))
        except (OSError, ValueError) as e:
            print(f'  no se pudo leer {f}: {e}', file=sys.stderr)
    escribir_indice(carpeta, entradas)


def juntar(origen, destino, filas, prueba, margen_gb=20, continuar=False):
    grupos = {}
    for r in filas:
        grupos.setdefault((r['marca'], r['modelo'], r['ano']), []).append(r)
    # espacio: una copia por variante distinta
    necesario = sum((origen / r['archivo']).stat().st_size for r in filas if not r['igual_a'])
    destino.mkdir(parents=True, exist_ok=True)
    libre = shutil.disk_usage(destino).free
    print(f'\nJuntar: {len(filas)} versiones -> {sum(1 for r in filas if not r["igual_a"])} variantes, '
          f'{necesario / 1e9:.1f} GB a escribir, {libre / 1e9:.1f} GB libres.')
    if necesario + margen_gb * 1e9 > libre:
        sys.exit(f'No escribo: deja menos de {margen_gb} GB libres. Libera espacio o corre sin --juntar.')
    if prueba:
        return
    indice = []
    ahora = time.strftime('%Y-%m-%dT%H:%M:%S.000Z', time.gmtime())
    fallidos = []
    for (marca, modelo, ano), rs in grupos.items():
        out = destino / marca / modelo / f'{ano}.json'
        if continuar and out.is_file() and out.stat().st_size > 0:
            try:
                indice.append(entrada_indice(out.relative_to(destino).as_posix(),
                                             json.loads(out.read_text(encoding='utf-8'))))
                print(f'  {marca} {modelo} {ano}: ya estaba', flush=True)
                continue
            except (OSError, ValueError):
                pass  # incompleto: se vuelve a escribir
        variantes = {}
        for r in rs:
            variantes.setdefault(r['igual_a'] or r['version'], []).append(r)
        salida = None
        for n, (cabeza, miembros) in enumerate(variantes.items(), 1):
            primera = next(r for r in miembros if not r['igual_a'])
            doc = json.loads((origen / primera['archivo']).read_text(encoding='utf-8'))
            if salida is None:
                salida = {k: v for k, v in doc.items() if k != 'diagramas'}
                salida['exportado'] = ahora
                salida['diagramas'] = []
            unir = lambda k: ', '.join(dict.fromkeys(x for r in miembros for x in r[k].split(', ') if x))
            versiones = [sin_modelo(r['version'], modelo) for r in miembros]
            campos = {
                'version': ' / '.join(versiones),
                'motor': unir('motor'), 'traccion': unir('traccion'),
                'carroceria': unir('carroceria'), 'transmision': unir('transmision'),
            }
            completo = campos['version']
            for k, lim in LIMITES.items():
                if len(campos[k]) > lim:
                    campos[k] = campos[k][:lim - 1].rstrip(' /,') + '…'
            nota = (f'En inglés. Mismos diagramas para {len(miembros)} versiones: {completo}.'
                    if len(miembros) > 1 else f'En inglés. Versión del manual: {completo}.')
            if len(variantes) > 1:
                nota += f' Este año tiene {len(variantes)} juegos de diagramas distintos: revisa la versión.'
            for d in doc.get('diagramas', []):
                d.update(campos)
                d['notas'] = (nota + ' Copia local, solo para uso del taller: no publicar.')[:600]
                d['modificado'] = ahora
                salida['diagramas'].append(d)
        out = destino / marca / modelo / f'{ano}.json'
        out.parent.mkdir(parents=True, exist_ok=True)
        try:
            escribir(out, salida)
        except OSError as e:
            fallidos.append(f'{marca} {modelo} {ano}: {e}')
            print(f'  NO SE PUDO ESCRIBIR {marca} {modelo} {ano}: {e}', flush=True)
            continue
        indice.append(entrada_indice(out.relative_to(destino).as_posix(), salida))
        print(f'  {marca} {modelo} {ano}: {len(rs)} versiones -> {len(variantes)} juego(s) de diagramas')
    escribir_indice(destino, indice)
    if fallidos:
        print(f'\n{len(fallidos)} años no se pudieron escribir (correr de nuevo con --continuar):')
        for x in fallidos:
            print('  ' + x)
    print(f'Archivos para importar o para la carpeta del mecánico: {destino}')


def resumen_con_cache(crudo, raiz, conexiones_pdf):
    """Muchas versiones del mismo año traen el mismo PDF (solo cambia el /ID): se lee una vez
    y el resultado queda en manuales/.cache-conexiones/<hash>.json para las demás, también
    entre procesos y entre corridas."""
    clave = hashlib.sha1(ID_PDF.sub(b'', crudo)).hexdigest()
    cache = Path(raiz) / 'manuales' / '.cache-conexiones' / f'v{conexiones_pdf.VERSION_FORMATO}' / clave[:2] / f'{clave}.json'
    try:
        return json.loads(cache.read_text(encoding='utf-8'))
    except (OSError, ValueError):
        pass
    r = conexiones_pdf.resumen_pdf(crudo)
    try:
        cache.parent.mkdir(parents=True, exist_ok=True)
        tmp = cache.with_name(cache.name + f'.{os.getpid()}.part')
        tmp.write_text(json.dumps(r, ensure_ascii=False), encoding='utf-8')
        os.replace(tmp, cache)
    except OSError:
        pass
    return r


def procesar(f, opciones):
    """Una versión: campos de versión y, con --conexiones, componentes y cables. Corre en paralelo."""
    o = argparse.Namespace(**opciones)
    o.raiz = Path(o.raiz); origen = Path(o.origen)
    if o.conexiones:
        sys.path.insert(0, str(Path(__file__).resolve().parent))
        import conexiones_pdf
    marca, modelo = f.parent.parent.name, f.parent.name
    ano, campos = leer_version(f.name)
    try:
        doc = json.loads(f.read_text(encoding='utf-8'))
    except (OSError, ValueError) as e:
        print(f'  no se pudo leer {f.name}: {e}', file=sys.stderr)
        return None
    h = huella(doc)
    fila = {'marca': marca, 'modelo': modelo, 'ano': ano, **campos,
            'diagramas': len(doc.get('diagramas', [])), 'archivo': f.relative_to(origen).as_posix()}

    cambio = False
    ahora = time.strftime('%Y-%m-%dT%H:%M:%S.000Z', time.gmtime())
    for d in doc.get('diagramas', []):
        distinto = False
        for k, v in campos.items():
            if d.get(k, '') != v:
                d[k] = v
                distinto = True
        if distinto:
            # La app solo reemplaza al importar si `modificado` es más nuevo.
            d['modificado'] = ahora
            cambio = True
    if o.conexiones:
        listas = {'componentes': [], 'cables': []}
        for d in doc.get('diagramas', []):
            if (d.get('conexiones') or {}).get('v') != conexiones_pdf.VERSION_FORMATO:
                juntas = {'v': conexiones_pdf.VERSION_FORMATO, 'componentes': [], 'cables': []}
                for a in d.get('archivos', []):
                    crudo = base64.b64decode(a.get('datos', ''))
                    if crudo.startswith(b'%PDF'):
                        r = resumen_con_cache(crudo, o.raiz, conexiones_pdf)
                        juntas['componentes'] += r['componentes']; juntas['cables'] += r['cables']
                d['conexiones'] = juntas
                d['modificado'] = ahora
                cambio = True
            for c in d['conexiones']['componentes']:
                listas['componentes'].append({'sistema': d.get('titulo', ''), 'pagina': c['p'], 'componente': c['n'], 'ubicacion': c.get('u', '')})
            for c in d['conexiones']['cables']:
                fcab = {'sistema': d.get('titulo', ''), 'pagina': c['p'], 'color': c.get('c', ''), 'color_es': conexiones_pdf.color_es(c.get('c', '')), 'circuito': c.get('k', '')}
                for i, e in enumerate(c['e'][:4], 1):
                    fcab[f'extremo{i}'] = conexiones_pdf.texto_extremo(e)
                listas['cables'].append(fcab)
        if not o.prueba:
            base = o.raiz / 'manuales' / 'lemon-conexiones' / marca / modelo
            base.mkdir(parents=True, exist_ok=True)
            for nombre, campos_csv in (('componentes', ['sistema', 'pagina', 'componente', 'ubicacion']),
                                      ('cables', ['sistema', 'pagina', 'color', 'color_es', 'circuito', 'extremo1', 'extremo2', 'extremo3', 'extremo4'])):
                with (base / f'{f.stem} - {nombre}.csv').open('w', newline='', encoding='utf-8-sig') as hcsv:
                    w = csv.DictWriter(hcsv, delimiter=';', fieldnames=campos_csv, extrasaction='ignore')
                    w.writeheader(); w.writerows(listas[nombre])
        print(f'  {f.name}: {len(listas["componentes"])} componentes, {len(listas["cables"])} cables')
    if cambio and not o.prueba:
        escribir(f, doc)
    return fila, h, cambio



def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--raiz', type=Path, default=Path(__file__).resolve().parents[1])
    ap.add_argument('--minutos', type=float, default=3.0)
    ap.add_argument('--prueba', action='store_true')
    ap.add_argument('--juntar', action='store_true', help='Arma lemon-ordenado/ con un archivo por año')
    ap.add_argument('--conexiones', action='store_true', help='Lee componentes y cables de cada PDF (necesita pymupdf)')
    ap.add_argument('--indice', type=Path, default=None, help='Solo arma indice.json de una carpeta ya ordenada (para la carpeta del mecánico)')
    ap.add_argument('--destino', type=Path, default=None, help='Carpeta para --juntar (por defecto manuales/lemon-ordenado; sirve otro disco si falta espacio)')
    ap.add_argument('--hilos', type=int, default=max(1, min(4, (os.cpu_count() or 2) - 1)), help='Procesos en paralelo para --conexiones')
    ap.add_argument('--excluir', default='', help='Marca/Modelo[@desde_año] separados por coma que no van a --juntar (p. ej. modelos que no se venden en Chile)')
    ap.add_argument('--continuar', action='store_true', help='--juntar: no reescribe los años que ya están en el destino')
    ap.add_argument('--solo', default='*/*', help='Marca/Modelo a procesar, p. ej. "Dodge/Durango" o "Toyota/*" (por defecto, todos)')
    o = ap.parse_args()
    if o.indice:
        indice_de_carpeta(o.indice)
        return

    origen = o.raiz / 'manuales' / 'lemon-diagramas'
    if not origen.is_dir():
        sys.exit(f'No existe {origen}')
    limite = time.time() - o.minutos * 60

    if o.conexiones:
        sys.path.insert(0, str(Path(__file__).resolve().parent))
        try:
            import conexiones_pdf
        except ImportError:
            sys.exit('Falta PyMuPDF: instálalo con  python -m pip install pymupdf')
    archivos = []
    saltados = 0
    for f in sorted(origen.glob(o.solo + '/*.json')):
        if f.stat().st_mtime > limite:
            saltados += 1
        else:
            archivos.append(f)
    # Primero una versión de cada auto y año; después las demás, que casi siempre traen
    # los mismos PDF y salen del caché sin volver a leerlos.
    vistos_grupo, primeros, resto = set(), [], []
    for f in archivos:
        g = (f.parent, f.name.split(' ', 1)[0])
        (resto if g in vistos_grupo else primeros).append(f)
        vistos_grupo.add(g)
    orden = {f: i for i, f in enumerate(archivos)}
    archivos = primeros + resto
    opciones = {'raiz': str(o.raiz), 'origen': str(origen), 'conexiones': o.conexiones, 'prueba': o.prueba}
    hilos = max(1, o.hilos) if o.conexiones else 1
    if hilos > 1:
        from concurrent.futures import ProcessPoolExecutor
        print(f'Leyendo {len(archivos)} versiones con {hilos} procesos en paralelo…', flush=True)
        with ProcessPoolExecutor(hilos) as ex:
            resultados = list(ex.map(procesar, archivos, [opciones] * len(archivos), chunksize=1))
    else:
        resultados = [procesar(f, opciones) for f in archivos]
    resultados = [r for _, r in sorted(zip(archivos, resultados), key=lambda x: orden[x[0]])]
    filas, cambiados, errores = [], 0, 0
    vistos = {}  # (marca, modelo, año, huella) -> versión que llegó primero
    for r in resultados:
        if r is None:
            errores += 1
            continue
        fila, h, cambio = r
        igual_a = vistos.setdefault((fila['marca'], fila['modelo'], fila['ano'], h), fila['version'])
        fila['igual_a'] = '' if igual_a == fila['version'] else igual_a
        filas.append(fila)
        cambiados += cambio
        if o.prueba and len(filas) <= 15:
            print(f"{fila['marca']} {fila['modelo']} {fila['ano']} -> {fila['version']}")

    indice = origen / 'indice-versiones.csv'
    with indice.open('w', newline='', encoding='utf-8-sig') as h:
        w = csv.DictWriter(h, delimiter=';', fieldnames=[
            'marca', 'modelo', 'ano', 'version', 'motor', 'traccion', 'carroceria',
            'transmision', 'diagramas', 'igual_a', 'archivo'])
        w.writeheader()
        w.writerows(filas)
    iguales = sum(1 for r in filas if r['igual_a'])
    print(f'\n{len(filas)} versiones revisadas, {cambiados} '
          f'{"por actualizar" if o.prueba else "actualizadas"}, {saltados} saltadas por recientes, '
          f'{errores} con error. {iguales} tienen los mismos diagramas que otra del mismo año.')
    print(f'Índice: {indice}')
    if o.juntar:
        excl = {}
        for x in filter(None, (t.strip() for t in o.excluir.split(','))):
            mm, _, desde = x.partition('@')
            excl[mm.lower()] = int(desde) if desde else 0
        def excluida(r):
            d = excl.get(f"{r['marca']}/{r['modelo']}".lower())
            if d is None:
                return False
            try:
                return int(str(r['ano'])[:4]) >= d
            except ValueError:
                return True
        quitadas = [r for r in filas if excluida(r)]
        if quitadas:
            print(f'Fuera de --juntar: {len(quitadas)} versiones de {len({(r["marca"], r["modelo"]) for r in quitadas})} modelos (--excluir).')
        juntar(origen, o.destino or (o.raiz / 'manuales' / 'lemon-ordenado'),
               [r for r in filas if not excluida(r)], o.prueba, continuar=o.continuar)


if __name__ == '__main__':
    main()
