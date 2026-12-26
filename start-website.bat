@echo off
setlocal
title Dialectic website
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Install the LTS version from https://nodejs.org and run this file again.
  goto :end
)

rem Install again only when the list of packages has changed.
fc /b package-lock.json "node_modules\.installed-lock.json" >nul 2>nul
if errorlevel 1 (
  echo Getting the parts the site needs. This can take a few minutes...
  call npm install
  if not errorlevel 1 copy /y package-lock.json "node_modules\.installed-lock.json" >nul
)
if not exist "node_modules\astro\package.json" goto :failed
if not exist "node_modules\@fontsource-variable\geist\package.json" goto :failed

rem Astro needs Node 22.23.4 or newer. If this computer has an older one, keep a
rem newer copy inside this folder only. The Node.js on the computer is not changed.
set "NODE_EXE=node"
node -e "const [a,b,c]=process.versions.node.split('.').map(Number);process.exit(a>22||(a===22&&(b>23||(b===23&&c>=4)))?0:1)"
if not errorlevel 1 goto :start

set "NODE_EXE=%~dp0.node\node_modules\node-win-x64\bin\node.exe"
if exist "%NODE_EXE%" goto :check
echo Your Node.js is too old for this site. Getting a newer copy for this folder only, about 90 MB...
if not exist ".node" mkdir ".node"
call npm install --prefix ".node" --no-save --no-audit --no-fund node-win-x64@22.24.0
if not exist "%NODE_EXE%" goto :failed

:check
powershell -NoProfile -Command "$s=Get-AuthenticodeSignature -LiteralPath $env:NODE_EXE; if($s.Status -ne 'Valid' -or $s.SignerCertificate.Subject -notmatch 'OpenJS Foundation'){exit 1}"
if errorlevel 1 (
  echo Windows could not confirm that the downloaded Node.js is genuine, so it was not used.
  goto :failed
)

:start
echo.
echo Starting. Your browser will open by itself.
echo Keep this window open while you look at the site. Close it to stop.
echo.
"%NODE_EXE%" node_modules\astro\bin\astro.mjs dev --open
echo.
echo The site has stopped.
goto :end

:failed
echo.
echo Something went wrong. Copy the text in this window and send it.

:end
pause
