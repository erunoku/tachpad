$ErrorActionPreference = "Stop"
$projectDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $projectDir

# 1. Start local touchpad server if port 8000 is not listening
$listening = Get-NetTCPConnection -LocalPort 8000 -State Listen -ErrorAction SilentlyContinue
if (-not $listening) {
    Write-Host "Starting Phone Touchpad server on port 8000..."
    Start-Process -FilePath "pythonw.exe" -ArgumentList "`"$projectDir\run.py`"" -WorkingDirectory $projectDir
    Start-Sleep -Seconds 2
} else {
    Write-Host "Phone Touchpad server is already running on port 8000."
}

# 2. Locate cloudflared.exe
$cfExe = "C:\Program Files (x86)\cloudflared\cloudflared.exe"
if (-not (Test-Path $cfExe)) {
    $cfExe = "C:\Program Files\cloudflared\cloudflared.exe"
}
if (-not (Test-Path $cfExe)) {
    $cmd = Get-Command cloudflared -ErrorAction SilentlyContinue
    if ($cmd) { $cfExe = $cmd.Source }
}
if (-not (Test-Path $cfExe)) {
    Write-Error "cloudflared.exe not found. Install it with: winget install Cloudflare.cloudflared"
    exit 1
}

# 3. Stop any leftover cloudflared and start a fresh tunnel
Get-Process cloudflared -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Milliseconds 300

$logFile = Join-Path $env:TEMP "cloudflared_touchpad_$PID.log"
if (Test-Path $logFile) { Remove-Item $logFile -Force -ErrorAction SilentlyContinue }

$cfProc = Start-Process -FilePath $cfExe `
    -ArgumentList "tunnel --url http://127.0.0.1:8000" `
    -RedirectStandardError $logFile `
    -NoNewWindow `
    -PassThru

$tunnelUrl = $null
for ($i = 0; $i -lt 30; $i++) {
    Start-Sleep -Milliseconds 500
    if (Test-Path $logFile) {
        $content = Get-Content $logFile -Raw -ErrorAction SilentlyContinue
        if ($content -match "https://[a-z0-9-]+\.trycloudflare\.com") {
            $tunnelUrl = $Matches[0]
            break
        }
    }
    if ($cfProc.HasExited) {
        Write-Error "cloudflared exited unexpectedly."
        exit 1
    }
}

if (-not $tunnelUrl) {
    Write-Error "Timed out waiting for trycloudflare.com URL."
    Stop-Process -Id $cfProc.Id -Force -ErrorAction SilentlyContinue
    exit 1
}

Write-Host "Tunnel URL: $tunnelUrl"

# 4. Publish URL to GitHub so GitHub Pages auto-connects
$serverJsonPath = Join-Path $projectDir "app\static\server.json"
"{`"url`":`"$tunnelUrl`"}" | Set-Content -Path $serverJsonPath -Encoding ASCII

git add app/static/server.json | Out-Null
$hasDiff = git status --porcelain app/static/server.json
if ($hasDiff) {
    git commit -m "Update tunnel URL" | Out-Null
    git push origin main | Out-Null
}

Write-Host ""
Write-Host "========================================================"
Write-Host "  READY! Open on your phone (no Tailscale needed):"
Write-Host "  https://ersultansadykaliev.github.io/tachpad/"
Write-Host "========================================================"
Write-Host "Keep this window open. Press Ctrl+C to stop the tunnel."

try {
    Wait-Process -Id $cfProc.Id -ErrorAction SilentlyContinue
} finally {
    if (-not $cfProc.HasExited) {
        Stop-Process -Id $cfProc.Id -Force -ErrorAction SilentlyContinue
    }
}
