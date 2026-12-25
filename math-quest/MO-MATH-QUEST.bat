@echo off
rem Bam dup file nay de chay MATH QUEST. Giu cua so den mo trong luc dung web.
netstat -ano | findstr /r /c:":5173 .*LISTENING" >nul
if not errorlevel 1 (
  start "" http://localhost:5173/
  exit /b
)
start "" http://localhost:5173/
echo MATH QUEST dang chay. Dong cua so nay de tat.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0serve.ps1"
pause
