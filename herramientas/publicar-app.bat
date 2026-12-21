@echo off
rem Sube a GitHub las mejoras de la app (pedido del usuario, 2026-12-19). Doble clic.
rem No sube manuales\ ni DatosManuales\ (diagramas de LEMON: solo para uso del taller).
rem No cambia de rama en este equipo: no toca los archivos que usa el ordenado en curso.
cd /d "%~dp0.."
title Taller - publicando la app
set LOG=manuales\publicar.log
echo ==== %date% %time% > %LOG%
git fetch origin >> %LOG% 2>&1
git checkout -B feat/diagramas-lemon >> %LOG% 2>&1
rem Lista de logos de marcas que el taller haya puesto en icons\marcas (la app los muestra en vez de las iniciales).
if not exist icons\marcas mkdir icons\marcas
powershell -NoProfile -Command "$f = @(Get-ChildItem -Path 'icons\marcas\*' -File -Include *.png,*.svg,*.webp | ForEach-Object { $_.Name }); [IO.File]::WriteAllText('icons\marcas\lista.json', (ConvertTo-Json -InputObject $f -Compress))" >> %LOG% 2>&1
git add CLAUDE.md app.css index.html sw.js conocimiento js icons/marcas datos/catalogo.json vendor/pdfjs herramientas/conexiones_pdf.py herramientas/despues-del-extractor.py herramientas/ordenar-lemon.py herramientas/ordenar-todo.bat herramientas/ordenar-chile.bat herramientas/rellenar-sin-diagramas.py herramientas/validar_conexiones.py herramientas/subir-onedrive.ps1 herramientas/subir-onedrive.bat herramientas/finalizar-carpeta.bat herramientas/publicar-app.bat >> %LOG% 2>&1
git commit -m "Mejoras de la app del taller (%date%)" >> %LOG% 2>&1
git push -u origin feat/diagramas-lemon >> %LOG% 2>&1
rem Publica: lleva la rama a main en GitHub (solo si es un avance directo, sin pisar nada).
git push origin feat/diagramas-lemon:main >> %LOG% 2>&1 && echo PUBLICADO EN MAIN >> %LOG% || echo NO SE PUDO LLEVAR A MAIN: abrir un PR de feat/diagramas-lemon >> %LOG%
git log --oneline -3 >> %LOG% 2>&1
echo ==== fin >> %LOG%
type %LOG%
pause
