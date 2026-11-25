@echo off
chcp 65001 >nul
title Home Repair - Full Stack

echo ============================================
echo   KHOI DONG BACKEND + FRONTEND
echo ============================================
echo.

:: Khoi dong Django Backend trong cua so rieng
echo [1/2] Dang khoi dong Django Backend (port 8000)...
start "Django Backend" cmd /k "cd /d %~dp0home_repair && .\venv\Scripts\python.exe manage.py runserver 0.0.0.0:8000"

:: Cho 2 giay de backend khoi dong truoc
timeout /t 2 /nobreak >nul

:: Khoi dong React Frontend trong cua so rieng
echo [2/2] Dang khoi dong React Frontend (Vite)...
start "React Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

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
