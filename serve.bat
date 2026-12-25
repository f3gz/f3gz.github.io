@echo off
setlocal
set PORT=80
set DIR=%~dp0www

echo Serving %DIR% on port %PORT%
echo.
echo Your LAN IPs:
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do echo   http://%%a:%PORT%
echo.
echo On PS4 browser open:  http://THIS-PC-IP:%PORT%
echo Ctrl+C to stop.
echo.

where py >nul 2>&1 && ( py -3 -m http.server %PORT% --directory "%DIR%" & goto end )
where python >nul 2>&1 && ( python -m http.server %PORT% --directory "%DIR%" & goto end )
echo Python not found. Install Python 3.
pause
:end
endlocal
