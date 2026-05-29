@echo off
echo ===================================================
echo Iniciando Proyecto: Mantenimiento de Motorizados
echo ===================================================

echo.
echo Iniciando Backend (Node.js) en el puerto 3000...
start "Backend Motorizados" cmd /k "cd /d d:\motorizado_rest\backend && npm start"

echo.
echo Iniciando Frontend (Angular) en el puerto 4200...
start "Frontend Motorizados" cmd /k "cd /d d:\motorizado_rest\frontend && npm start"

echo.
echo Los servidores se estan iniciando en ventanas separadas.
echo El frontend se abrira automaticamente en tu navegador si Angular lo permite, 
echo o puedes visitar manualmente: http://localhost:4200
echo.
pause
