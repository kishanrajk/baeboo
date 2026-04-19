@echo off
TITLE Baeboo Retail ERP - Terminal
echo ==================================================
echo         BAEBOO RETAIL ERP - OFFLINE KIOSK
echo ==================================================
echo.
echo Starting secure local server on port 5000...
echo.
echo DO NOT CLOSE THIS BLACK WINDOW WHILE USING BAEBOO.
echo.
cd backend
start http://localhost:5000
node server.js
pause
