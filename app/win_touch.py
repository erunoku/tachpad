"""Windows touch injection using the pointer input API."""

from __future__ import annotations

import ctypes
import sys
from dataclasses import dataclass
from ctypes import wintypes

PT_TOUCH = 0x00000002
POINTER_FLAG_INRANGE = 0x00000002
POINTER_FLAG_INCONTACT = 0x00000004
POINTER_FLAG_DOWN = 0x00010000
POINTER_FLAG_UPDATE = 0x00020000
POINTER_FLAG_UP = 0x00040000
TOUCH_MASK_CONTACTAREA = 0x00000001
TOUCH_MASK_ORIENTATION = 0x00000002
TOUCH_MASK_PRESSURE = 0x00000004
TOUCH_FEEDBACK_DEFAULT = 0x00000001
TOUCH_ORIENTATION_DEFAULT = 90
TOUCH_PRESSURE_DEFAULT = 512
MAX_TOUCH_CONTACTS = 10


@dataclass(frozen=True)
class TouchContact:
    pointer_id: int
    x: int
    y: int
    phase: str


class _POINT(ctypes.Structure):
    _fields_ = [("x", wintypes.LONG), ("y", wintypes.LONG)]


class _RECT(ctypes.Structure):
    _fields_ = [
        ("left", wintypes.LONG),
        ("top", wintypes.LONG),
        ("right", wintypes.LONG),
        ("bottom", wintypes.LONG),
    ]


class _POINTER_INFO(ctypes.Structure):
    _fields_ = [
        ("pointerType", wintypes.UINT),
        ("pointerId", wintypes.UINT),
        ("frameId", wintypes.UINT),
        ("pointerFlags", wintypes.DWORD),
        ("sourceDevice", wintypes.HANDLE),
        ("hwndTarget", wintypes.HWND),
        ("ptPixelLocation", _POINT),
        ("ptHimetricLocation", _POINT),
        ("ptPixelLocationRaw", _POINT),
        ("ptHimetricLocationRaw", _POINT),
        ("dwTime", wintypes.DWORD),
        ("historyCount", wintypes.UINT),
        ("inputData", wintypes.INT),
        ("dwKeyStates", wintypes.DWORD),
        ("performanceCount", ctypes.c_ulonglong),
        ("buttonChangeType", wintypes.UINT),
    ]


class _POINTER_TOUCH_INFO(ctypes.Structure):
    _fields_ = [
        ("pointerInfo", _POINTER_INFO),
        ("touchFlags", wintypes.DWORD),
        ("touchMask", wintypes.DWORD),
        ("rcContact", _RECT),
        ("rcContactRaw", _RECT),
        ("orientation", wintypes.UINT),
        ("pressure", wintypes.UINT),
    ]


class WindowsTouchInjector:
    """Initialize Windows touch injection and submit complete contact frames."""

    def __init__(self) -> None:
        self._user32 = None
        self._initialized = False
        self._screen_bounds: tuple[int, int, int, int] | None = None

    def initialize(self) -> None:
        if self._initialized:
            return
        if sys.platform != "win32":
            raise OSError("Native Windows touch input is unavailable on this platform")

        self._user32 = ctypes.WinDLL("user32", use_last_error=True)
        initialize = getattr(self._user32, "InitializeTouchInjection", None)
        inject = getattr(self._user32, "InjectTouchInput", None)
        if initialize is None or inject is None:
            raise OSError("This Windows version does not support native touch injection")

        initialize.argtypes = [wintypes.UINT, wintypes.DWORD]
        initialize.restype = wintypes.BOOL
        inject.argtypes = [wintypes.UINT, ctypes.POINTER(_POINTER_TOUCH_INFO)]
        inject.restype = wintypes.BOOL
        if not initialize(MAX_TOUCH_CONTACTS, TOUCH_FEEDBACK_DEFAULT):
            raise ctypes.WinError(ctypes.get_last_error())
        get_metric = getattr(self._user32, "GetSystemMetrics", None)
        if get_metric is not None:
            vleft = int(get_metric(76))
            vtop = int(get_metric(77))
            vwidth = int(get_metric(78))
            vheight = int(get_metric(79))
            if vwidth > 0 and vheight > 0:
                self._screen_bounds = (vleft, vtop, vleft + vwidth - 1, vtop + vheight - 1)
        self._initialized = True

    def inject(self, contacts: list[TouchContact]) -> None:
        self.initialize()
        if not contacts:
            return

        flags_by_phase = {
            "down": POINTER_FLAG_DOWN | POINTER_FLAG_INRANGE | POINTER_FLAG_INCONTACT,
            "update": POINTER_FLAG_UPDATE | POINTER_FLAG_INRANGE | POINTER_FLAG_INCONTACT,
            "up": POINTER_FLAG_UP,
        }
        frame = (_POINTER_TOUCH_INFO * len(contacts))()

        for index, contact in enumerate(contacts):
            pointer_flags = flags_by_phase.get(contact.phase)
            if pointer_flags is None:
                raise ValueError(f"Unknown touch phase: {contact.phase}")

            x, y = contact.x, contact.y
            if self._screen_bounds is not None:
                vleft, vtop, vright, vbottom = self._screen_bounds
                x = max(vleft, min(vright, x))
                y = max(vtop, min(vbottom, y))
                area = _RECT(
                    max(vleft, x - 2),
                    max(vtop, y - 2),
                    min(vright, x + 2),
                    min(vbottom, y + 2),
                )
            else:
                area = _RECT(x - 2, y - 2, x + 2, y + 2)

            info = _POINTER_INFO(
                pointerType=PT_TOUCH,
                pointerId=contact.pointer_id,
                frameId=0,
                pointerFlags=pointer_flags,
                ptPixelLocation=_POINT(x, y),
            )
            if contact.phase == "up":
                frame[index] = _POINTER_TOUCH_INFO(
                    pointerInfo=info,
                    touchMask=0,
                    rcContact=_RECT(0, 0, 0, 0),
                    rcContactRaw=_RECT(0, 0, 0, 0),
                    orientation=0,
                    pressure=0,
                )
            else:
                frame[index] = _POINTER_TOUCH_INFO(
                    pointerInfo=info,
                    touchMask=TOUCH_MASK_CONTACTAREA | TOUCH_MASK_ORIENTATION | TOUCH_MASK_PRESSURE,
                    rcContact=area,
                    rcContactRaw=_RECT(0, 0, 0, 0),
                    orientation=TOUCH_ORIENTATION_DEFAULT,
                    pressure=TOUCH_PRESSURE_DEFAULT,
                )

        if not self._user32.InjectTouchInput(len(contacts), frame):
            raise ctypes.WinError(ctypes.get_last_error())
