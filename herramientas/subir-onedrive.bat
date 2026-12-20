@echo off
rem Sube la carpeta ordenada de diagramas a OneDrive sin llenar el disco C. Doble clic.
title Taller - subiendo diagramas a OneDrive
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0subir-onedrive.ps1"
pause
