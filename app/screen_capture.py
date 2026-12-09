"""Capture the primary display as a JPEG frame."""

import ctypes
from ctypes import wintypes
from dataclasses import dataclass
from io import BytesIO
import sys
import threading
import zlib

import mss
from PIL import Image, ImageDraw

MAX_WIDTH = 3840
JPEG_QUALITY = 95
_thread_local = threading.local()
_CURSOR_SHOWING = 0x00000001


class _POINT(ctypes.Structure):
    _fields_ = [("x", wintypes.LONG), ("y", wintypes.LONG)]


class _CURSORINFO(ctypes.Structure):
    _fields_ = [
        ("cbSize", wintypes.DWORD),
        ("flags", wintypes.DWORD),
        ("hCursor", wintypes.HANDLE),
        ("ptScreenPos", _POINT),
    ]


def _get_cursor_position() -> tuple[int, int] | None:
    """Return current desktop cursor coordinates if visible on Windows."""
    if sys.platform != "win32":
        return None
    try:
        user32 = ctypes.windll.user32
        info = _CURSORINFO(cbSize=ctypes.sizeof(_CURSORINFO))
        if user32.GetCursorInfo(ctypes.byref(info)):
            if not (info.flags & _CURSOR_SHOWING):
                return None
            return (int(info.ptScreenPos.x), int(info.ptScreenPos.y))
        pt = _POINT()
        if user32.GetCursorPos(ctypes.byref(pt)):
            return (int(pt.x), int(pt.y))
    except OSError:
        return None
    return None


def _draw_cursor(image: Image.Image, rel_x: int, rel_y: int) -> None:
    """Draw a crisp pointer arrow at (rel_x, rel_y) on the captured frame."""
    if not (0 <= rel_x < image.width and 0 <= rel_y < image.height):
        return
    scale = max(1.0, image.width / 1920.0)
    arrow_pts = [
        (0, 0),
        (0, 22),
        (5, 17),
        (9, 25),
        (12, 23),
        (8, 15),
        (15, 15),
    ]
    poly = [(rel_x + round(px * scale), rel_y + round(py * scale)) for px, py in arrow_pts]
    draw = ImageDraw.Draw(image)
    draw.polygon(poly, fill=(255, 255, 255), outline=(0, 0, 0), width=max(1, round(1.5 * scale)))


@dataclass(frozen=True)
class ScreenFrame:
    data: bytes
    left: int
    top: int
    width: int
    height: int


def _get_mss():
    """Return a thread-local mss screen capturer instance."""
    capturer = getattr(_thread_local, "mss_instance", None)
    if capturer is None:
        capturer = mss.mss()
        _thread_local.mss_instance = capturer
    return capturer


def _encode_shot(
    shot: object,
    monitor: dict[str, int],
    target_width: int,
    target_quality: int,
    fast_mode: bool = False,
) -> ScreenFrame:
    """Convert raw mss capture into a cursor-annotated JPEG ScreenFrame."""
    image = Image.frombytes("RGB", shot.size, shot.bgra, "raw", "BGRX")
    cursor = _get_cursor_position()
    if cursor is not None:
        _draw_cursor(image, cursor[0] - monitor["left"], cursor[1] - monitor["top"])
    if image.width > target_width:
        height = round(image.height * target_width / image.width)
        if fast_mode:
            resample = Image.Resampling.BILINEAR
        else:
            resample = Image.Resampling.LANCZOS if target_width >= 1920 else Image.Resampling.BICUBIC
        image = image.resize((target_width, height), resample)

    output = BytesIO()
    subsampling = 2 if fast_mode or target_quality < 80 else 0
    image.save(output, format="JPEG", quality=target_quality, subsampling=subsampling)
    return ScreenFrame(
        data=output.getvalue(),
        left=monitor["left"],
        top=monitor["top"],
        width=monitor["width"],
        height=monitor["height"],
    )


def capture_screen_raw(
    monitor_index: int | None = None,
) -> tuple[object, dict[str, int], tuple[int, tuple[int, int] | None]]:
    """Grab raw monitor pixels and compute a fast fingerprint for change detection."""
    screen = _get_mss()
    total_monitors = len(screen.monitors) - 1
    if monitor_index is None:
        idx = 2 if total_monitors >= 2 else 1
    else:
        idx = max(1, min(monitor_index, total_monitors))
    monitor = screen.monitors[idx]
    shot = screen.grab(monitor)
    cursor = _get_cursor_position()
    fingerprint = (zlib.crc32(shot.bgra[::64]), cursor)
    return shot, monitor, fingerprint


def capture_screen_frame(
    monitor_index: int | None = None,
    max_width: int | None = None,
    jpeg_quality: int | None = None,
) -> ScreenFrame:
    """Capture the secondary display if present (or primary) as a JPEG frame."""
    screen = _get_mss()
    total_monitors = len(screen.monitors) - 1
    if monitor_index is None:
        idx = 2 if total_monitors >= 2 else 1
    else:
        idx = max(1, min(monitor_index, total_monitors))
    monitor = screen.monitors[idx]
    shot = screen.grab(monitor)

    target_width = max(640, min(3840, max_width)) if max_width is not None else MAX_WIDTH
    target_quality = max(45, min(95, jpeg_quality)) if jpeg_quality is not None else JPEG_QUALITY
    return _encode_shot(shot, monitor, target_width, target_quality, fast_mode=False)
