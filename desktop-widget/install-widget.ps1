# Puts the live "My Money" mini window on the desktop (right side) and starts it with Windows.
# It runs in its own small Edge profile so its size and place are kept. Sign in once in that window.
$ErrorActionPreference = 'Stop'
$url   = 'https://income-expense.bom-accounting.workers.dev/#mini'
$edge  = @("${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $edge) { Write-Host 'Microsoft Edge was not found.'; exit 1 }
$prof  = Join-Path $env:LOCALAPPDATA 'MyMoneyWidget'

# Right side of the main screen, in the same units Edge uses
Add-Type -AssemblyName System.Windows.Forms
$wa = [System.Windows.Forms.Screen]::PrimaryScreen.WorkingArea
$w = 380; $h = [Math]::Min(880, $wa.Height - 32)
$x = $wa.Right - $w - 16; $y = $wa.Top + 16

$edgeArgs = "--user-data-dir=`"$prof`" --no-first-run --no-default-browser-check --app=$url --window-size=$w,$h --window-position=$x,$y"
$sh = New-Object -ComObject WScript.Shell
foreach ($dir in [Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('Startup')) {
  $lnk = $sh.CreateShortcut((Join-Path $dir 'My Money widget.lnk'))
  $lnk.TargetPath = $edge; $lnk.Arguments = $edgeArgs; $lnk.WorkingDirectory = Split-Path $edge
  $lnk.IconLocation = "$edge,0"; $lnk.Description = 'Income & Expenses - live mini window'
  $lnk.Save()
  Write-Host "Created: $($lnk.FullName)"
}
Start-Process $edge $edgeArgs
Write-Host 'Done. Sign in once in the new window. It will open by itself every time Windows starts.'

