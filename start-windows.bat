@echo off
REM Natu Vita - start the store on this computer (Windows)
cd /d "%~dp0"
where node >nul 2>nul
if %errorlevel%==0 (
  echo Starting with Node.js...
  node server.js --open
  goto :end
)
where py >nul 2>nul
if %errorlevel%==0 (
  echo Starting with Python...
  start "" cmd /c "timeout /t 2 >nul & start http://localhost:8080"
  py -m http.server 8080 --bind 127.0.0.1
  goto :end
)
where python >nul 2>nul
if %errorlevel%==0 (
  echo Starting with Python...
  start "" cmd /c "timeout /t 2 >nul & start http://localhost:8080"
  python -m http.server 8080 --bind 127.0.0.1
  goto :end
)
echo Node.js or Python was not found - opening the store directly from the folder.
start "" "%~dp0index.html"
:end
pause
