@echo off
REM ─────────────────────────────────────────────────────────────
REM  IndiaConnect – Install Script (Windows Server / Python env)
REM  Prerequisites: Python 3.10+ installed and on PATH
REM ─────────────────────────────────────────────────────────────

setlocal ENABLEEXTENSIONS
set ROOT=%~dp0

echo [1/3] Creating virtual environment in %ROOT%.venv ...
python -m venv "%ROOT%.venv"
if errorlevel 1 (
    echo ERROR: Python not found on PATH. Install Python 3.10+ first.
    pause & exit /b 1
)

echo [2/3] Installing Python dependencies...
call "%ROOT%.venv\Scripts\activate.bat"
pip install --upgrade pip >nul
pip install -r "%ROOT%requirements.txt"
if errorlevel 1 (
    echo ERROR: pip install failed.
    pause & exit /b 1
)

echo [3/3] Installation complete!
echo.
echo To start the application run:  start.bat
pause
