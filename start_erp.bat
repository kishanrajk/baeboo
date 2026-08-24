@echo off
TITLE Baeboo Retail ERP - Terminal
echo ==================================================
echo         BAEBOO RETAIL ERP - OFFLINE KIOSK
echo ==================================================
echo.
echo Starting secure local server...
echo.
echo DO NOT CLOSE THIS BLACK WINDOW WHILE USING BAEBOO.
echo.
cd backend
taskkill /IM baeboo-backend.exe /F 2>NUL
taskkill /IM node.exe /F 2>NUL
start "" "http://localhost:5000"
baeboo-backend.exe
pause
