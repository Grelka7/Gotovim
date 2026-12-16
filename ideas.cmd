@echo off
setlocal
cd /d "%~dp0"
set "PREVIEW_NODE=%LOCALAPPDATA%\Programs\nodejs\node.exe"
if not exist "%PREVIEW_NODE%" set "PREVIEW_NODE=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
if not exist "%PREVIEW_NODE%" set "PREVIEW_NODE=node.exe"
set "KITCHEN_ENTRY=server\ideas.cjs"
if /i "%~1"=="--test" set "KITCHEN_ENTRY=tools\live-ideas.cjs"
if defined YANDEX_API_KEY goto run
powershell.exe -NoProfile -Command "$key=Read-Host 'Yandex AI Studio API key (secret)' -AsSecureString; if (!$key.Length) {exit 1}; $env:YANDEX_API_KEY=[System.Net.NetworkCredential]::new('', $key).Password; & $env:PREVIEW_NODE $env:KITCHEN_ENTRY; exit $LASTEXITCODE"
goto done
:run
"%PREVIEW_NODE%" "%KITCHEN_ENTRY%"
:done
if errorlevel 1 pause
