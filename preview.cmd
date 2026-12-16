@echo off
setlocal
cd /d "%~dp0"
set "PREVIEW_NODE=%LOCALAPPDATA%\Programs\nodejs\node.exe"
if not exist "%PREVIEW_NODE%" set "PREVIEW_NODE=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
if not exist "%PREVIEW_NODE%" set "PREVIEW_NODE=node.exe"
"%PREVIEW_NODE%" preview\server.cjs %*
if errorlevel 1 pause
