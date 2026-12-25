@echo off
rem Double-click to remove the widget shortcuts (desktop + start with Windows).
powershell -NoProfile -Command "$n='My Money widget.lnk'; foreach($d in [Environment]::GetFolderPath('Desktop'),[Environment]::GetFolderPath('Startup')){ $p=Join-Path $d $n; if(Test-Path $p){ Remove-Item $p; Write-Host ('Removed: '+$p) } }"
pause
