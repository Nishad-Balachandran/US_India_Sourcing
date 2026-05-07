@echo off
REM ─────────────────────────────────────────────────────────────
REM  IndiaConnect – Start Application
REM  Opens backend API on port 8000 and frontend on port 3000
REM ─────────────────────────────────────────────────────────────

setlocal ENABLEEXTENSIONS
set ROOT=%~dp0

REM Activate virtual environment
if not exist "%ROOT%.venv\Scripts\activate.bat" (
    echo Virtual environment not found. Run install.bat first.
    pause & exit /b 1
)
call "%ROOT%.venv\Scripts\activate.bat"

echo Starting IndiaConnect Backend (API)  on http://localhost:8000 ...
start "IndiaConnect API" cmd /k "cd /d %ROOT%backend && python -m uvicorn main:app --host 127.0.0.1 --port 8000"

echo Waiting 3 seconds for API to initialise...
timeout /t 3 /nobreak >nul

echo Starting IndiaConnect Frontend       on http://localhost:3000 ...
start "IndiaConnect Frontend" cmd /k "cd /d %ROOT%frontend && python -m http.server 3000"

echo.
echo Application is running.
echo   Frontend : http://localhost:3000
echo   API docs : http://localhost:8000/docs
echo.
echo Close the two console windows to stop the servers.
pause
