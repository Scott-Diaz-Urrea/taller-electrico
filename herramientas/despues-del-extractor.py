#!/usr/bin/env python3
"""Espera a que termine el extractor de LEMON y después ordena los diagramas.

Pedido del usuario (2026-12-19): "cuando termine de cargar los autos, aplicar lo mismo
que a los diagramas anteriores". Se deja corriendo en una terminal de Windows:

    cd "C:\\Development\\aplicaciones web\\taller-electrico"
    python herramientas\\despues-del-extractor.py

Qué hace, en orden:
  1. Cada 5 minutos mira el panel del extractor (http://127.0.0.1:8095/estado) y el
     registro manuales/lemon-diagramas-registro.csv. Sigue cuando el panel dice que
     terminó, o cuando el panel ya no responde y el registro lleva 20 minutos sin cambios.
  2. Instala PyMuPDF si falta.
  3. ordenar-lemon.py --conexiones: versión, motor, tracción, carrocería y transmisión
     en cada diagrama, y componentes, ubicaciones y cables leídos de cada PDF
     (más los CSV de manuales/lemon-conexiones/). Varias horas; salta lo ya hecho.
  4. ordenar-lemon.py --juntar: un archivo por año en manuales/lemon-ordenado/ (o en
     D:\\Diagramas taller\\lemon-ordenado si en C: quedan menos de 70 GB), con las
     versiones de diagramas idénticos juntas (se niega si quedarían menos de 20 GB).
Todo queda anotado en manuales/despues-del-extractor.log. Se puede cortar (Ctrl+C) y
volver a correr: retoma donde quedó. No borra nada.
"""
import json
import os
import shutil
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
REGISTRO = RAIZ / 'manuales' / 'lemon-diagramas-registro.csv'
LOG = RAIZ / 'manuales' / 'despues-del-extractor.log'
PANEL = 'http://127.0.0.1:8095/estado'
HILOS = ['--hilos', os.environ['HILOS']] if os.environ.get('HILOS') else []


def anotar(texto):
    linea = time.strftime('%Y-%m-%d %H:%M:%S ') + texto
    print(linea, flush=True)
    with LOG.open('a', encoding='utf-8') as h:
        h.write(linea + '\n')


def estado_panel():
    try:
        with urllib.request.urlopen(PANEL, timeout=10) as r:
            return json.loads(r.read().decode('utf-8'))
    except Exception:
        return None


def esperar_extractor():
    while True:
        e = estado_panel()
        quieto = time.time() - REGISTRO.stat().st_mtime if REGISTRO.exists() else 0
        if e and e.get('fin'):
            anotar(f"El panel dice que el extractor terminó: {e.get('hechos')} de {e.get('total')} autos, {e.get('errores')} con problemas.")
            return
        if e is None and quieto > 20 * 60:
            anotar(f'El panel no responde y el registro lleva {quieto / 60:.0f} min sin cambios: se da por terminado.')
            return
        anotar(f"Esperando al extractor: {e.get('linea') if e else 'panel sin respuesta'}")
        time.sleep(5 * 60)


def correr(*args):
    cmd = [sys.executable, str(RAIZ / 'herramientas' / 'ordenar-lemon.py'), '--raiz', str(RAIZ), *args]
    anotar('Corriendo: ' + ' '.join(args))
    with LOG.open('a', encoding='utf-8') as h:
        r = subprocess.run(cmd, stdout=h, stderr=subprocess.STDOUT)
    anotar(f"Terminó {' '.join(args)} con código {r.returncode}.")
    return r.returncode == 0


def main():
    anotar('Inicio. Se esperará a que termine el extractor.')
    esperar_extractor()
    try:
        import pymupdf  # noqa: F401
    except ImportError:
        anotar('Instalando PyMuPDF…')
        subprocess.run([sys.executable, '-m', 'pip', 'install', 'pymupdf'], check=False)
    anotar('Rellenando con el año anterior los autos que la base trae sin diagramas…')
    with LOG.open('a', encoding='utf-8') as h:
        subprocess.run([sys.executable, str(RAIZ / 'herramientas' / 'rellenar-sin-diagramas.py'), '--raiz', str(RAIZ)], stdout=h, stderr=subprocess.STDOUT)
    ok = correr('--conexiones', '--minutos', '0', *HILOS)  # el extractor ya terminó
    if ok:
        # El archivo por año ocupa unos 40-50 GB: si en C: no sobran 70 GB, va al disco D:.
        destino = []
        otro = Path('D:/Diagramas taller')
        if shutil.disk_usage(RAIZ).free < 70e9 and otro.exists() and shutil.disk_usage(otro).free > 100e9:
            destino = ['--destino', str(otro / 'lemon-ordenado')]
            anotar(f'Poco espacio en C:, el archivo por año va a {otro / "lemon-ordenado"}')
        correr('--juntar', '--minutos', '0', *destino)  # el paso anterior acaba de reescribir los archivos
    if not ok:
        anotar('Quedó a medias (se cerró la ventana o hubo un error). Vuelve a abrir ordenar-todo.bat: sigue desde donde quedó.')
        return
    anotar('Listo. Índice: manuales/lemon-diagramas/indice-versiones.csv · por año: manuales/lemon-ordenado/ · cables: manuales/lemon-conexiones/')


if __name__ == '__main__':
    main()
