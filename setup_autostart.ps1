param(
    [switch]$Remove
)

$taskName = "PhoneTouchpadServer"
$startupDir = [Environment]::GetFolderPath("Startup")
$shortcutPath = Join-Path $startupDir "PhoneTouchpad.lnk"
$projectDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$runPy = Join-Path $projectDir "run.py"

if ($Remove) {
    Unregister-ScheduledTask -TaskName $taskName -Confirm:$false -ErrorAction SilentlyContinue
    if (Test-Path $shortcutPath) {
        Remove-Item $shortcutPath -Force
    }
    Write-Host "Autostart task and shortcut removed."
    exit 0
}

# Remove old Startup shortcut to avoid duplicate launches
if (Test-Path $shortcutPath) {
    Remove-Item $shortcutPath -Force -ErrorAction SilentlyContinue
}

$pythonw = (Get-Command pythonw.exe -ErrorAction SilentlyContinue).Source
if (-not $pythonw) {
    $pythonw = "pythonw.exe"
}

$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole(
    [Security.Principal.WindowsBuiltInRole]::Administrator
)
$runLevel = if ($isAdmin) { "Highest" } else { "Limited" }

$action = New-ScheduledTaskAction -Execute $pythonw -Argument "`"$runPy`"" -WorkingDirectory $projectDir
$trigger = New-ScheduledTaskTrigger -AtLogOn -User $env:USERNAME
$principal = New-ScheduledTaskPrincipal -UserId $env:USERNAME -LogonType Interactive -RunLevel $runLevel
$settings = New-ScheduledTaskSettingsSet `
    -AllowStartIfOnBatteries `
    -DontStopIfGoingOnBatteries `
    -ExecutionTimeLimit (New-TimeSpan -Seconds 0) `
    -RestartCount 999 `
    -RestartInterval (New-TimeSpan -Minutes 1) `
    -MultipleInstances IgnoreNew

Register-ScheduledTask -TaskName $taskName -Action $action -Trigger $trigger -Principal $principal -Settings $settings -Force | Out-Null
Start-ScheduledTask -TaskName $taskName -ErrorAction SilentlyContinue

Write-Host "Scheduled Task '$taskName' installed (RunLevel: $runLevel)."
Write-Host "Server is running in the background and will auto-start & auto-restart on Windows sign-in."
