@echo off
:: Check for Administrator privileges
net session >nul 2>&1
if %errorLevel% == 0 (
    echo Success: Administrative permissions confirmed.
    echo Starting Node.js server...
    node server.js
    pause
) else (
    echo Requesting Administrative privileges...
    powershell -Command "Start-Process cmd -ArgumentList '/k cd /d \"%cd%\" && node server.js' -Verb RunAs"
)
