@echo off
setlocal
title Upload to GitHub
cd /d "%~dp0"
set "REPO=https://github.com/addy-core/dialectic-technology.git"

where git >nul 2>nul
if errorlevel 1 (
  echo Git is not installed. Get it from https://git-scm.com and run this file again.
  goto :end
)

echo Looking for %REPO%
git ls-remote "%REPO%" >nul
if errorlevel 1 (
  echo.
  echo GitHub could not find the repository, or this account may not open it.
  echo Create it at https://github.com/new with the name dialectic-technology.
  echo Leave README, .gitignore and license unticked. Then run this file again.
  goto :end
)

if not exist ".git" git init -b main
git remote get-url origin >nul 2>nul
if errorlevel 1 git remote add origin "%REPO%"
rem The first time, continue from what is already on GitHub.
git rev-parse --verify HEAD >nul 2>nul
if not errorlevel 1 goto :commit
git fetch origin main
if not errorlevel 1 git reset --soft FETCH_HEAD
:commit
git add -A
git diff --cached --quiet
if errorlevel 1 git commit -m "Dialectic Technology website"
if errorlevel 1 goto :failed
git push -u origin main
if errorlevel 1 goto :failed
echo.
echo Done. See https://github.com/addy-core/dialectic-technology
goto :end

:failed
echo.
echo The upload did not finish. Copy the text in this window and send it.

:end
pause
