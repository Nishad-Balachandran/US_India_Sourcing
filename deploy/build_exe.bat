@echo off
REM ─────────────────────────────────────────────────────────────
REM  IndiaConnect – Build Standalone Windows EXE
REM  Requires: Python 3.10-3.12 with pip on PATH
REM  Run this script on a Windows machine (or Wine / CI runner)
REM ─────────────────────────────────────────────────────────────

setlocal ENABLEEXTENSIONS

echo [1/4] Creating virtual environment...
python -m venv .venv_build
call .venv_build\Scripts\activate.bat

echo [2/4] Installing dependencies + PyInstaller...
pip install --upgrade pip >nul
pip install -r requirements.txt pyinstaller >nul

echo [3/4] Running PyInstaller...
pyinstaller deploy\indiaconnect.spec --noconfirm --clean

echo [4/4] Done!
echo Executable folder: dist\IndiaConnect\
echo Run it with:  dist\IndiaConnect\indiaconnect_api.exe
pause
