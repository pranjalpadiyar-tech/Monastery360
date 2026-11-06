@echo off
TITLE Monastery360 - Starting All Services
cls
echo =======================================================
echo          Monastery360 Full Stack Launcher              
echo =======================================================
echo  - AI Microservice (Port 8000)
echo  - Backend Server  (Port 5000)
echo  - Frontend Client (Port 3000)
echo =======================================================
echo.
npm run dev
pause
