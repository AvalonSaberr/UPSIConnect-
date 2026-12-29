@echo off
title UPSIConnect+ Desktop Shortcut Installer
color 0A

echo =====================================================================
echo           UPSIConnect+ Desktop Shortcut Installer
echo         Universiti Pendidikan Sultan Idris (UPSI)
echo =====================================================================
echo.
echo Installing desktop shortcut for UPSIConnect+...
echo.

cd /d "%~dp0"

powershell -NoProfile -ExecutionPolicy Bypass -Command "$ws = New-Object -ComObject WScript.Shell; $desktop = [Environment]::GetFolderPath('Desktop'); $s = $ws.CreateShortcut((Join-Path $desktop 'UPSIConnect+.lnk')); $s.TargetPath = (Join-Path '%~dp0' 'Start-App.bat'); $s.WorkingDirectory = '%~dp0'; $s.IconLocation = (Join-Path '%~dp0' 'assets\logo.ico'); $s.Description = 'UPSIConnect Plus Student Hub'; $s.Save(); Write-Host '[SUCCESS] Desktop shortcut with logo created on your Desktop!' -ForegroundColor Green;"

echo.
echo =====================================================================
echo [DONE] You can now launch UPSIConnect+ directly from your Desktop!
echo =====================================================================
echo.
pause
