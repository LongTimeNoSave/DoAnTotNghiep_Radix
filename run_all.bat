@echo off
chcp 65001 >nul
title RADIX Repair - Full Stack

echo ============================================
echo   KHOI DONG BACKEND + FRONTEND (RADIX)
echo ============================================
echo.

:: Giai phong cong 5173 va 8000 neu con tien trinh cu dang chiem cong
echo [0/2] Dang kiem tra va giai phong cong 5173, 8000 neu bi chiem...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":5173 " ^| findstr "LISTENING"') do (
    taskkill /F /PID %%a >nul 2>&1
)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8000 " ^| findstr "LISTENING"') do (
    taskkill /F /PID %%a >nul 2>&1
)

:: Tu dong tim moi truong ao Python (.venv o thu muc goc hoac home_repair\venv)
set "PY_EXE=%~dp0.venv\Scripts\python.exe"
if not exist "%PY_EXE%" set "PY_EXE=%~dp0home_repair\venv\Scripts\python.exe"
if not exist "%PY_EXE%" set "PY_EXE=python"

:: Khoi dong Django Backend trong cua so rieng
echo [1/2] Dang khoi dong Django Backend (port 8000)...
start "Django Backend" cmd /k "cd /d %~dp0home_repair && "%PY_EXE%" manage.py runserver 0.0.0.0:8000"

:: Cho 2 giay de backend khoi dong truoc
timeout /t 2 /nobreak >nul

:: Khoi dong React Frontend (Vite) dung cong 5173
echo [2/2] Dang khoi dong React Frontend (Vite port 5173)...
start "React Frontend" cmd /k "cd /d %~dp0frontend && npm run dev -- --port 5173"

echo.
echo ============================================
echo   DA KHOI DONG THANH CONG!
echo ============================================
echo.
echo   Backend:  http://localhost:8000
echo   Frontend: http://localhost:5173
echo.
echo   Dong cua so nay se KHONG tat server.
echo   De tat, dong tung cua so Backend/Frontend.
echo ============================================
echo.
pause
