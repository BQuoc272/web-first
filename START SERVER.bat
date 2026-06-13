@echo off
title Tram Gear Server
cd /d "C:\Users\Admin\Downloads\tramgear"

echo.
echo  ================================
echo   TRAM GEAR SERVER
echo  ================================
echo.

:: Tắt process cũ nếu có
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":3000"') do taskkill /F /PID %%a >nul 2>&1

echo  Dang khoi dong server...
start "" node server.js

:: Chờ server sẵn sàng
timeout /t 2 /nobreak >nul

:: Tự mở trình duyệt
start "" "http://localhost:3000/"

echo.
echo  Server dang chay tai http://localhost:3000
echo  Dung cua so nay lai se tat server!
echo.
node server.js
