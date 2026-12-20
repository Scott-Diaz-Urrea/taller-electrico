@echo off
rem Arma la carpeta ordenada solo con modelos que existen en Chile (pedido del usuario, 2026-12-20).
rem Sigue desde donde quedo (--continuar). Doble clic; dejar la ventana abierta hasta que diga Termino.
cd /d "%~dp0.."
title Taller - carpeta ordenada (Chile)
set PYTHONIOENCODING=utf-8
python herramientas\ordenar-lemon.py --juntar --continuar --minutos 0 --destino "D:\Diagramas taller\lemon-ordenado" --excluir "Chevrolet/Astro,Chevrolet/Avalanche,Chevrolet/C1500,Oldsmobile/Cutlass,Ford/Aerostar,Ford/Windstar,Ford/Econoline,Dodge/DART@2013,Subaru/BAJA,Toyota/Sequoia,Toyota/Tacoma,Toyota/Tundra,Nissan/Titan" > manuales\ordenar-chile.log 2>&1
echo Termino con codigo %errorlevel% >> manuales\ordenar-chile.log
echo.
echo Termino. Revisa manuales\ordenar-chile.log
pause
