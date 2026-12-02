@echo off
echo ===================================================
echo Starting BeAHuman Spring Boot Backend (Port 8080)...
echo ===================================================

if "%JAVA_HOME%"=="" (
    set "JAVA_HOME=C:\Program Files\Java\jdk-23"
)

"%JAVA_HOME%\bin\java.exe" -jar backend\target\beahuman-backend-1.0.0-boot.jar
pause
