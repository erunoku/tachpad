"""Entry point for starting the Phone Touchpad server."""

from __future__ import annotations

import argparse
import socket
import subprocess
import sys
from pathlib import Path

import uvicorn


def _ensure_stdio_for_background() -> bool:
    """Redirect stdout/stderr to a log file when launched via pythonw.exe (no console)."""
    headless = sys.stdout is None or sys.stderr is None
    if headless:
        log_path = Path(__file__).resolve().parent / "touchpad.log"
        log_file = open(log_path, "a", encoding="utf-8", buffering=1)
        if sys.stdout is None:
            sys.stdout = log_file
        if sys.stderr is None:
            sys.stderr = log_file
    return headless


def get_local_ip() -> str:
    """Detect the primary LAN IPv4 address of this machine."""
    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        sock.connect(("8.8.8.8", 80))
        return sock.getsockname()[0]
    except OSError:
        return "127.0.0.1"
    finally:
        sock.close()


def _find_tailscale_exe() -> str | None:
    """Locate the Tailscale CLI binary if installed."""
    candidates = [
        "tailscale",
        r"C:\Program Files\Tailscale\tailscale.exe",
        r"C:\Program Files (x86)\Tailscale\tailscale.exe",
    ]
    for exe in candidates:
        try:
            res = subprocess.run([exe, "version"], capture_output=True, text=True, timeout=1.0)
            if res.returncode == 0:
                return exe
        except (OSError, subprocess.SubprocessError):
            continue
    return None


def get_tailscale_ip() -> str | None:
    """Return the machine's Tailscale IPv4 address if Tailscale is running."""
    exe = _find_tailscale_exe()
    if not exe:
        return None
    try:
        res = subprocess.run([exe, "ip", "-4"], capture_output=True, text=True, timeout=1.5)
        if res.returncode == 0:
            lines = res.stdout.strip().splitlines()
            if lines:
                return lines[0].strip()
    except (OSError, subprocess.SubprocessError):
        pass
    return None


def get_tailscale_serve_url() -> str | None:
    """Return the permanent HTTPS URL from `tailscale serve status` if configured."""
    exe = _find_tailscale_exe()
    if not exe:
        return None
    try:
        res = subprocess.run([exe, "serve", "status"], capture_output=True, text=True, timeout=1.5)
        if res.returncode == 0:
            for line in res.stdout.splitlines():
                stripped = line.strip()
                if stripped.startswith("https://"):
                    return stripped.split()[0]
    except (OSError, subprocess.SubprocessError):
        pass
    return None


def get_bluetooth_ip() -> str | None:
    """Return the IPv4 address of the Bluetooth PAN network adapter if connected."""
    try:
        res = subprocess.run(
            [
                "powershell",
                "-NoProfile",
                "-Command",
                "Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.InterfaceAlias -match 'Bluetooth' -and $_.IPAddress -notlike '169.254.*' } | Select-Object -ExpandProperty IPAddress -First 1",
            ],
            capture_output=True,
            text=True,
            timeout=2.0,
        )
        if res.returncode == 0:
            ip = res.stdout.strip().splitlines()
            if ip:
                return ip[0].strip()
    except (OSError, subprocess.SubprocessError):
        pass
    return None


def print_banner(
    url: str,
    bluetooth_url: str | None = None,
    tailscale_url: str | None = None,
    tailscale_https_url: str | None = None,
) -> None:
    """Print connection URL(s) and an optional ASCII QR code to the terminal."""
    print("\n" + "=" * 56)
    print("  Phone Touchpad Server")
    print("=" * 56)
    if tailscale_https_url:
        print("  ПОСТОЯННАЯ ССЫЛКА (работает везде + установка PWA):")
        print(f"  -> {tailscale_https_url}")
    if tailscale_url:
        print("  Постоянный IP Tailscale (из любой сети):")
        print(f"  -> {tailscale_url}")
    print("  По Wi-Fi (в одной сети):")
    print(f"  -> {url}")
    if bluetooth_url:
        print("  По Bluetooth (Bluetooth-модем / PAN):")
        print(f"  -> {bluetooth_url}")
    else:
        print("  По Bluetooth: не подключен")
        print("     (включи Bluetooth-модем на телефоне -> трей Bluetooth -> Присоединиться к личной сети)")
    print("=" * 56)
    print()


def main() -> None:
    headless = _ensure_stdio_for_background()

    parser = argparse.ArgumentParser(description="Start the Phone Touchpad server.")
    parser.add_argument("--host", default="0.0.0.0", help="Bind host (default: 0.0.0.0)")
    parser.add_argument("--port", type=int, default=8000, help="Bind port (default: 8000)")
    args = parser.parse_args()

    ip = get_local_ip()
    url = f"http://{ip}:{args.port}"
    bt_ip = get_bluetooth_ip()
    bt_url = f"http://{bt_ip}:{args.port}" if bt_ip else None
    ts_ip = get_tailscale_ip()
    ts_url = f"http://{ts_ip}:{args.port}" if ts_ip else None
    ts_https_url = get_tailscale_serve_url()
    print_banner(url, bt_url, ts_url, ts_https_url)

    uvicorn.run(
        "app.server:app",
        host=args.host,
        port=args.port,
        log_level="info",
        use_colors=not headless,
    )


if __name__ == "__main__":
    main()
