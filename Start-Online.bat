@echo off
title UPSIConnect+ Online Tunnel & Vite Server (Option 3 - SINOVET Edition)
color 0B

echo =====================================================================
echo        UPSIConnect+ Live Online Sharing (Vite + Public Tunnel)
echo          Universiti Pendidikan Sultan Idris (UPSI) - SINOVET
echo =====================================================================
echo.
cd /d "%~dp0"

echo [1/3] Starting Express Social Sync Server & Vite Host on Port 5173...
start "UPSIConnect+ Vite & API Server" cmd /k "npm.cmd run start"

echo [2/3] Waiting 4 seconds for Vite server to initialize...
timeout /t 4 /nobreak >nul

echo [3/3] Opening Public Online Tunnel to http://localhost:5173 ...
echo       Share the generated https://*.trycloudflare.com URL with anyone!
echo =====================================================================
echo.

call npx.cmd --yes cloudflared tunnel --url http://localhost:5173

if errorlevel 1 (
    echo.
    echo Cloudflared unavailable. Falling back to LocalTunnel...
    call npx.cmd --yes localtunnel --port 5173
)

pause
