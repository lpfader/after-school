@echo off
rem Starts a local web server for After School and opens the game in your browser.
rem Close the "After School server" window when you're done playing.
cd /d "%~dp0"
set PORT=8767

start "After School server" /min python -m http.server %PORT%
timeout /t 2 /nobreak >nul
start "" "http://localhost:%PORT%/"
