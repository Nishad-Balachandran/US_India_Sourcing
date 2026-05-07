@echo off
REM ─────────────────────────────────────────────────────────────
REM  IndiaConnect – Stop Application
REM ─────────────────────────────────────────────────────────────

echo Stopping IndiaConnect servers...
taskkill /FI "WindowTitle eq IndiaConnect API*"     /F >nul 2>&1
taskkill /FI "WindowTitle eq IndiaConnect Frontend*" /F >nul 2>&1
echo Done.
pause
