#!/usr/bin/env python3
"""
package_windows.py – Creates a Windows-ready ZIP from the project root.

Usage (macOS / Linux / Windows):
    python deploy/package_windows.py

Output:
    dist/IndiaConnect-windows.zip
"""

import os
import shutil
import zipfile
from pathlib import Path

ROOT = Path(__file__).parent.parent.resolve()
DIST = ROOT / "dist"
DIST.mkdir(exist_ok=True)

ZIP_PATH = DIST / "IndiaConnect-windows.zip"

# Files/dirs to include in the ZIP (relative to ROOT)
INCLUDE = [
    "backend",
    "frontend",
    "requirements.txt",
    "deploy/install.bat",
    "deploy/start.bat",
    "deploy/stop.bat",
]

# Patterns to skip
SKIP_SUFFIXES = {".pyc", ".db"}
SKIP_DIRS = {"__pycache__", ".venv", ".venv_build", "node_modules", ".git", "dist", "build"}


def should_skip(path: Path) -> bool:
    for part in path.parts:
        if part in SKIP_DIRS:
            return True
    if path.suffix in SKIP_SUFFIXES:
        return True
    return False


print(f"Building {ZIP_PATH} ...")

with zipfile.ZipFile(ZIP_PATH, "w", zipfile.ZIP_DEFLATED) as zf:
    for include in INCLUDE:
        src = ROOT / include
        if src.is_file():
            arcname = Path("IndiaConnect") / Path(include).name
            zf.write(src, arcname)
            print(f"  + {arcname}")
        elif src.is_dir():
            for file in src.rglob("*"):
                if file.is_file() and not should_skip(file):
                    arcname = Path("IndiaConnect") / file.relative_to(ROOT)
                    zf.write(file, arcname)
                    print(f"  + {arcname}")

print(f"\nDone. Package saved to: {ZIP_PATH}")
print("Transfer this ZIP to the Windows machine and run IndiaConnect\\install.bat")
