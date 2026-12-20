@echo off
rem Despues de ordenar-chile.bat: suma el Honda CR-V 2025 e-FCEV, rearma indice.json y sube todo a OneDrive.
cd /d "%~dp0.."
title Taller - terminando la carpeta y subiendo a OneDrive
set PYTHONIOENCODING=utf-8
set D=D:\Diagramas taller\lemon-ordenado
set L=manuales\finalizar-carpeta.log
echo ==== %date% %time% > %L%
python herramientas\ordenar-lemon.py --conexiones --solo "Honda/CR-V" --minutos 0 --hilos 1 >> %L% 2>&1
python herramientas\ordenar-lemon.py --juntar --continuar --solo "Honda/CR-V" --minutos 0 --destino "%D%" >> %L% 2>&1
python herramientas\ordenar-lemon.py --indice "%D%" >> %L% 2>&1
echo Indice listo con codigo %errorlevel% >> %L%
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0subir-onedrive.ps1"
echo ==== fin >> %L%
pause
