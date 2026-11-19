param(
    [switch]$Remove
)

$startupDir = [Environment]::GetFolderPath("Startup")
$shortcutPath = Join-Path $startupDir "PhoneTouchpad.lnk"
$projectDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$vbsPath = Join-Path $projectDir "start_background.vbs"

if ($Remove) {
    if (Test-Path $shortcutPath) {
        Remove-Item $shortcutPath -Force
        Write-Host "Autostart removed: $shortcutPath"
    } else {
        Write-Host "Autostart shortcut not found."
    }
    exit 0
}

$wsh = New-Object -ComObject WScript.Shell
$shortcut = $wsh.CreateShortcut($shortcutPath)
$shortcut.TargetPath = "wscript.exe"
$shortcut.Arguments = "`"$vbsPath`""
$shortcut.WorkingDirectory = $projectDir
$shortcut.Description = "Phone Touchpad Background Server"
$shortcut.Save()

Write-Host "Autostart enabled: $shortcutPath"
Write-Host "Server will start automatically in the background on Windows sign-in."
