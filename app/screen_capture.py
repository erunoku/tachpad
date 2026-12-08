"""Capture the primary display as a JPEG frame."""

from dataclasses import dataclass
from io import BytesIO
import threading

import mss
from PIL import Image

MAX_WIDTH = 1600
JPEG_QUALITY = 78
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

    target_width = max(640, min(1920, max_width)) if max_width is not None else MAX_WIDTH
    target_quality = max(45, min(95, jpeg_quality)) if jpeg_quality is not None else JPEG_QUALITY

    image = Image.frombytes("RGB", shot.size, shot.bgra, "raw", "BGRX")
    if image.width > target_width:
        height = round(image.height * target_width / image.width)
        resample = Image.Resampling.BICUBIC if target_width > 1600 else Image.Resampling.BILINEAR
        image = image.resize((target_width, height), resample)

    output = BytesIO()
    subsampling = 0 if target_quality >= 85 else 2
    image.save(output, format="JPEG", quality=target_quality, subsampling=subsampling)
    return ScreenFrame(
        data=output.getvalue(),
        left=monitor["left"],
        top=monitor["top"],
        width=monitor["width"],
        height=monitor["height"],
    )
