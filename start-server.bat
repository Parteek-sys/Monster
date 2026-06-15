@echo off
REM Start a simple local server using PHP (built-in to Windows with PHP)
REM Or use Python if available

echo Starting Monster Energy Web Server...
echo.

REM Try Node.js first
where node >nul 2>nul
if %errorlevel% equ 0 (
    echo Found Node.js - starting Express server...
    node server.js
    pause
    exit /b
)

REM Try PHP built-in server
where php >nul 2>nul
if %errorlevel% equ 0 (
    echo Found PHP - starting PHP server on port 3000...
    php -S localhost:3000
    pause
    exit /b
)

REM Try Python
where python >nul 2>nul
if %errorlevel% equ 0 (
    echo Found Python - starting HTTP server on port 3000...
    python -m http.server 3000
    pause
    exit /b
)

REM Fallback message
echo.
echo ERROR: No server found!
echo Please install one of the following:
echo   1. Node.js (https://nodejs.org/)
echo   2. PHP (https://www.php.net/downloads)
echo   3. Python (https://www.python.org/downloads/)
echo.
pause
