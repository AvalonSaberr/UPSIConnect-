@echo off
title UPSIConnect+ Desktop Application Hub
color 0C

echo =====================================================================
echo                UPSIConnect+ Desktop App (Self-Hosted)
echo          Universiti Pendidikan Sultan Idris (UPSI)
echo =====================================================================
echo.
echo [1/3] Navigating to application folder...
cd /d "%~dp0"

echo [2/3] Verifying Desktop Shortcut...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ws = New-Object -ComObject WScript.Shell; $desktop = [Environment]::GetFolderPath('Desktop'); $lnkPath = Join-Path $desktop 'UPSIConnect+.lnk'; $s = $ws.CreateShortcut($lnkPath); $s.TargetPath = (Join-Path '%~dp0' 'Start-App.bat'); $s.WorkingDirectory = '%~dp0'; $s.IconLocation = (Join-Path '%~dp0' 'assets\logo.ico'); $s.Description = 'UPSIConnect Plus Student Hub'; $s.Save(); Write-Host '  [✓] Desktop Shortcut ready with official UPSI logo.' -ForegroundColor Green;"

echo.
echo [3/3] Starting Local Host Engine on http://localhost:5173 ...
start "" powershell -NoProfile -Command "Start-Sleep -Seconds 3; if (Get-Process -Name 'msedge' -ErrorAction SilentlyContinue) { Start-Process 'msedge.exe' -ArgumentList '--app=http://localhost:5173','--window-size=1360,900' } elseif (Get-Process -Name 'chrome' -ErrorAction SilentlyContinue) { Start-Process 'chrome.exe' -ArgumentList '--app=http://localhost:5173','--window-size=1360,900' } else { Start-Process 'http://localhost:5173' }"

echo.
echo =====================================================================
echo [ACTIVE] UPSIConnect+ is now self-hosted locally on your device!
echo [URL]    http://localhost:5173
echo.
echo NOTE: Keep this command prompt window open while using the app.
echo       Close this window when you want to exit.
echo =====================================================================
echo.

call npm.cmd run start

if errorlevel 1 (
    echo.
    echo Node/Vite encountered an issue. Starting Python local server fallback...
    powershell -Command "python -m http.server 5173"
)

pause
