# Cho may chu MATH QUEST tu chay (cua so thu nho) moi khi dang nhap Windows, va chay luon bay gio.
# Muon tat: nhan Win+R, go  shell:startup  roi xoa loi tat "MATH QUEST server".
$startup = [Environment]::GetFolderPath('Startup')
$serve = Join-Path $PSScriptRoot 'serve.ps1'
$lnk = Join-Path $startup 'MATH QUEST server.lnk'
$s = (New-Object -ComObject WScript.Shell).CreateShortcut($lnk)
$s.TargetPath = "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe"
$s.Arguments = "-NoProfile -ExecutionPolicy Bypass -File `"$serve`""
$s.WorkingDirectory = $PSScriptRoot
$s.WindowStyle = 7
$s.Save()
if (-not (Get-NetTCPConnection -LocalPort 5173 -State Listen -ErrorAction SilentlyContinue)) { Start-Process $lnk; Start-Sleep 3 }
Write-Host "Loi tat: $lnk  (ton tai: $(Test-Path $lnk))"
try { Write-Host "May chu tra loi: $((Invoke-WebRequest 'http://localhost:5173/' -UseBasicParsing -TimeoutSec 10).StatusCode)" } catch { Write-Host "Loi: $($_.Exception.Message)" }
