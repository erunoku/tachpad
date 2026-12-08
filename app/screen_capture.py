"""Capture the primary display as a JPEG frame."""

from dataclasses import dataclass
from io import BytesIO
import threading

import mss
from PIL import Image

MAX_WIDTH = 1920
JPEG_QUALITY = 88
_thread_local = threading.local()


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


def capture_screen_frame(monitor_index: int | None = None) -> ScreenFrame:
    """Capture the secondary display if present (or primary) as a JPEG frame."""
    screen = _get_mss()
    total_monitors = len(screen.monitors) - 1
    if monitor_index is None:
        idx = 2 if total_monitors >= 2 else 1
    else:
        idx = max(1, min(monitor_index, total_monitors))
    monitor = screen.monitors[idx]
    shot = screen.grab(monitor)

    image = Image.frombytes("RGB", shot.size, shot.bgra, "raw", "BGRX")
    if image.width > MAX_WIDTH:
        height = round(image.height * MAX_WIDTH / image.width)
        image = image.resize((MAX_WIDTH, height), Image.Resampling.BICUBIC)

    output = BytesIO()
    image.save(output, format="JPEG", quality=JPEG_QUALITY, subsampling=0)
    return ScreenFrame(
        data=output.getvalue(),
        left=monitor["left"],
        top=monitor["top"],
        width=monitor["width"],
        height=monitor["height"],
    )
