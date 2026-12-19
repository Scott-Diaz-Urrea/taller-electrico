@echo off
rem Ordena los diagramas de LEMON y lee componentes y cables (pedido del usuario, 2026-12-19).
rem Doble clic para lanzarlo; la ventana tiene que quedar abierta hasta que diga Listo.
cd /d "%~dp0.."
title Taller - ordenando diagramas LEMON
set PYTHONIOENCODING=utf-8
where python >nul 2>nul || (echo No se encontro Python en este equipo. & pause & exit /b 1)
python -m pip install --quiet pymupdf
python herramientas\despues-del-extractor.py
echo.
echo Termino. Revisa manuales\despues-del-extractor.log
pause
