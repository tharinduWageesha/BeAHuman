@echo off
echo ===================================================
echo Launching BeAHuman (Backend + Frontend)...
echo ===================================================

start "BeAHuman Backend [8080]" cmd /k "run-backend.bat"
start "BeAHuman Frontend [4300]" cmd /k "run-frontend.bat"

echo.
echo Application instances started:
echo - Backend:  http://localhost:8080/api/health
echo - Frontend: http://localhost:4300
echo.
pause
