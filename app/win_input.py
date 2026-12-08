"""Low-level Windows mouse and keyboard input via WinAPI SendInput."""

from __future__ import annotations

import ctypes
import sys
from ctypes import wintypes
from typing import Callable, Iterable

from app.win_touch import TouchContact, WindowsTouchInjector

# WinAPI Input Types
INPUT_MOUSE = 0
INPUT_KEYBOARD = 1

# Mouse Event Flags
MOUSEEVENTF_MOVE = 0x0001
MOUSEEVENTF_LEFTDOWN = 0x0002
MOUSEEVENTF_LEFTUP = 0x0004
MOUSEEVENTF_RIGHTDOWN = 0x0008
MOUSEEVENTF_RIGHTUP = 0x0010
MOUSEEVENTF_MIDDLEDOWN = 0x0020
MOUSEEVENTF_MIDDLEUP = 0x0040
MOUSEEVENTF_WHEEL = 0x0800
MOUSEEVENTF_HWHEEL = 0x01000

# Keyboard Event Flags
KEYEVENTF_EXTENDEDKEY = 0x0001
KEYEVENTF_KEYUP = 0x0002
KEYEVENTF_UNICODE = 0x0004

# Virtual Key Codes
VK_BACK = 0x08
VK_TAB = 0x09
VK_RETURN = 0x0D
VK_SHIFT = 0x10
VK_CONTROL = 0x11
VK_MENU = 0x12  # Alt
VK_ESCAPE = 0x1B
VK_SPACE = 0x20
VK_PRIOR = 0x21  # Page Up
VK_NEXT = 0x22   # Page Down
VK_END = 0x23
VK_HOME = 0x24
VK_LEFT = 0x25
VK_UP = 0x26
VK_RIGHT = 0x27
VK_DOWN = 0x28
VK_SNAPSHOT = 0x2C  # Print Screen
VK_INSERT = 0x2D
VK_DELETE = 0x2E
VK_A = 0x41
VK_C = 0x43
VK_D = 0x44
VK_V = 0x56
VK_Z = 0x5A
VK_LWIN = 0x5B
VK_VOLUME_MUTE = 0xAD
VK_VOLUME_DOWN = 0xAE
VK_VOLUME_UP = 0xAF
VK_MEDIA_NEXT_TRACK = 0xB0
VK_MEDIA_PREV_TRACK = 0xB1
VK_MEDIA_PLAY_PAUSE = 0xB3

EXTENDED_VKS = {
    VK_PRIOR,
    VK_NEXT,
    VK_END,
    VK_HOME,
    VK_LEFT,
    VK_UP,
    VK_RIGHT,
    VK_DOWN,
    VK_SNAPSHOT,
    VK_INSERT,
    VK_DELETE,
    VK_LWIN,
    VK_VOLUME_MUTE,
    VK_VOLUME_DOWN,
    VK_VOLUME_UP,
    VK_MEDIA_NEXT_TRACK,
    VK_MEDIA_PREV_TRACK,
    VK_MEDIA_PLAY_PAUSE,
}

WHEEL_DELTA = 120

# Pointer-sized unsigned int (4 bytes on x86, 8 bytes on x64)
ULONG_PTR = ctypes.c_size_t


class MOUSEINPUT(ctypes.Structure):
    _fields_ = [
        ("dx", wintypes.LONG),
        ("dy", wintypes.LONG),
        ("mouseData", wintypes.DWORD),
        ("dwFlags", wintypes.DWORD),
        ("time", wintypes.DWORD),
        ("dwExtraInfo", ULONG_PTR),
    ]


class KEYBDINPUT(ctypes.Structure):
    _fields_ = [
        ("wVk", wintypes.WORD),
        ("wScan", wintypes.WORD),
        ("dwFlags", wintypes.DWORD),
        ("time", wintypes.DWORD),
        ("dwExtraInfo", ULONG_PTR),
    ]


class HARDWAREINPUT(ctypes.Structure):
    _fields_ = [
        ("uMsg", wintypes.DWORD),
        ("wParamL", wintypes.WORD),
        ("wParamH", wintypes.WORD),
    ]


class _INPUT_UNION(ctypes.Union):
    _fields_ = [
        ("mi", MOUSEINPUT),
        ("ki", KEYBDINPUT),
        ("hi", HARDWAREINPUT),
    ]


class INPUT(ctypes.Structure):
    _anonymous_ = ("_input",)
    _fields_ = [
        ("type", wintypes.DWORD),
        ("_input", _INPUT_UNION),
    ]


_INPUT_SIZE = ctypes.sizeof(INPUT)
if sys.platform == "win32":
    _USER32 = ctypes.windll.user32
    _SEND_INPUT = _USER32.SendInput
    _SEND_INPUT.argtypes = (wintypes.UINT, ctypes.POINTER(INPUT), ctypes.c_int)
    _SEND_INPUT.restype = wintypes.UINT
    _SET_CURSOR_POS = _USER32.SetCursorPos
    _SET_CURSOR_POS.argtypes = (ctypes.c_int, ctypes.c_int)
    _SET_CURSOR_POS.restype = wintypes.BOOL
else:
    _USER32 = None
    _SEND_INPUT = None
    _SET_CURSOR_POS = None


def _default_send_input(inputs: list[INPUT]) -> int:
    """Dispatch INPUT structures to Windows user32.SendInput."""
    if _SEND_INPUT is None:
        return len(inputs)
    arr = (INPUT * len(inputs))(*inputs)
    return _SEND_INPUT(len(inputs), arr, _INPUT_SIZE)


def _default_set_cursor_position(x: int, y: int) -> bool:
    """Move the cursor to absolute desktop coordinates."""
    if _SET_CURSOR_POS is None:
        return True
    return bool(_SET_CURSOR_POS(x, y))


def _mouse_input(
    flags: int,
    dx: int = 0,
    dy: int = 0,
    mouse_data: int = 0,
) -> INPUT:
    return INPUT(
        type=INPUT_MOUSE,
        mi=MOUSEINPUT(
            dx=dx,
            dy=dy,
            mouseData=mouse_data & 0xFFFFFFFF,
            dwFlags=flags,
            time=0,
            dwExtraInfo=0,
        ),
    )


def _key_input(vk: int, key_up: bool = False) -> INPUT:
    flags = KEYEVENTF_KEYUP if key_up else 0
    if vk in EXTENDED_VKS:
        flags |= KEYEVENTF_EXTENDEDKEY
    return INPUT(
        type=INPUT_KEYBOARD,
        ki=KEYBDINPUT(
            wVk=vk,
            wScan=0,
            dwFlags=flags,
            time=0,
            dwExtraInfo=0,
        ),
    )


_BUTTON_FLAGS: dict[str, tuple[int, int]] = {
    "left": (MOUSEEVENTF_LEFTDOWN, MOUSEEVENTF_LEFTUP),
    "right": (MOUSEEVENTF_RIGHTDOWN, MOUSEEVENTF_RIGHTUP),
    "middle": (MOUSEEVENTF_MIDDLEDOWN, MOUSEEVENTF_MIDDLEUP),
}


class WinInputController:
    """Stateful controller translating touchpad events into Windows input."""

    def __init__(
        self,
        send_input_fn: Callable[[list[INPUT]], int] | None = None,
        set_cursor_position_fn: Callable[[int, int], bool] | None = None,
        touch_injector: WindowsTouchInjector | None = None,
    ) -> None:
        self._send_input = send_input_fn or _default_send_input
        self._set_cursor_position = set_cursor_position_fn or _default_set_cursor_position
        self._touch_injector = touch_injector or WindowsTouchInjector()
        self._rem_x: float = 0.0
        self._rem_y: float = 0.0
        self._scroll_rem_x: float = 0.0
        self._scroll_rem_y: float = 0.0
        self._pressed_buttons: set[str] = set()
        self._touches: dict[int, tuple[int, int, int]] = {}

    def move(self, dx: float, dy: float) -> None:
        """Move cursor by relative (dx, dy) pixels, keeping subpixel remainders."""
        total_x = dx + self._rem_x
        total_y = dy + self._rem_y
        ix = int(total_x)
        iy = int(total_y)
        self._rem_x = total_x - ix
        self._rem_y = total_y - iy
        if ix == 0 and iy == 0:
            return
        self._send_input([_mouse_input(MOUSEEVENTF_MOVE, dx=ix, dy=iy)])

    def move_absolute(self, x: int, y: int) -> None:
        """Move cursor to absolute desktop coordinates."""
        self._set_cursor_position(x, y)

    def initialize_touch(self) -> None:
        """Enable Windows native touch input."""
        self._touch_injector.initialize()

    def _allocate_touch_id(self) -> int:
        used_ids = {contact[0] for contact in self._touches.values()}
        for pointer_id in range(1, 11):
            if pointer_id not in used_ids:
                return pointer_id
        raise ValueError("Maximum active touch contacts reached")

    def _inject_touch_frame(self, changed_id: int, phase: str) -> None:
        contacts = [
            TouchContact(
                pointer_id=pointer_id,
                x=x,
                y=y,
                phase=phase if client_id == changed_id else "update",
            )
            for client_id, (pointer_id, x, y) in self._touches.items()
        ]
        contacts.sort(key=lambda contact: contact.pointer_id)
        self._touch_injector.inject(contacts)

    def touch_down(self, client_id: int, x: int, y: int) -> None:
        """Begin a native touch contact from a remote pointer."""
        if client_id in self._touches:
            self._touches.pop(client_id, None)
        self._touches[client_id] = (self._allocate_touch_id(), x, y)
        try:
            self._inject_touch_frame(client_id, "down")
        except Exception:
            self._touches.clear()
            raise

    def touch_move(self, client_id: int, x: int, y: int) -> None:
        """Update a native touch contact."""
        current = self._touches.get(client_id)
        if current is None:
            return
        self._touches[client_id] = (current[0], x, y)
        try:
            self._inject_touch_frame(client_id, "update")
        except Exception:
            self._touches.clear()
            raise

    def touch_up(self, client_id: int, x: int, y: int) -> None:
        """End a native touch contact."""
        current = self._touches.get(client_id)
        if current is None:
            return
        self._touches[client_id] = (current[0], x, y)
        try:
            self._inject_touch_frame(client_id, "update")
            self._inject_touch_frame(client_id, "up")
        except Exception:
            self._touches.clear()
            raise
        else:
            self._touches.pop(client_id, None)

    def click(self, button: str = "left", double: bool = False) -> None:
        """Perform a single or double click for left/right/middle button."""
        flags = _BUTTON_FLAGS.get(button)
        if not flags:
            return
        down_flag, up_flag = flags
        count = 2 if double else 1
        events: list[INPUT] = []
        for _ in range(count):
            events.append(_mouse_input(down_flag))
            events.append(_mouse_input(up_flag))
        self._send_input(events)
        self._pressed_buttons.discard(button)

    def mouse_down(self, button: str = "left") -> None:
        """Press and hold a mouse button."""
        flags = _BUTTON_FLAGS.get(button)
        if not flags or button in self._pressed_buttons:
            return
        self._pressed_buttons.add(button)
        self._send_input([_mouse_input(flags[0])])

    def mouse_up(self, button: str = "left") -> None:
        """Release a held mouse button."""
        flags = _BUTTON_FLAGS.get(button)
        if not flags or button not in self._pressed_buttons:
            return
        self._pressed_buttons.discard(button)
        self._send_input([_mouse_input(flags[1])])

    def release_all(self) -> None:
        """Release any mouse buttons and native touch contacts (safety cleanup)."""
        events: list[INPUT] = []
        for button in list(self._pressed_buttons):
            flags = _BUTTON_FLAGS.get(button)
            if flags:
                events.append(_mouse_input(flags[1]))
            self._pressed_buttons.discard(button)
        if events:
            self._send_input(events)
        for client_id, (_, x, y) in list(self._touches.items()):
            self.touch_up(client_id, x, y)

    def scroll(self, dy: float = 0.0, dx: float = 0.0) -> None:
        """Scroll vertically and/or horizontally in WHEEL_DELTA-scaled units."""
        total_y = dy + self._scroll_rem_y
        total_x = dx + self._scroll_rem_x
        iy = int(total_y)
        ix = int(total_x)
        self._scroll_rem_y = total_y - iy
        self._scroll_rem_x = total_x - ix

        events: list[INPUT] = []
        if iy != 0:
            events.append(_mouse_input(MOUSEEVENTF_WHEEL, mouse_data=iy))
        if ix != 0:
            events.append(_mouse_input(MOUSEEVENTF_HWHEEL, mouse_data=ix))
        if events:
            self._send_input(events)

    def zoom(self, delta: float) -> None:
        """Simulate Ctrl + Mouse Wheel for pinch-to-zoom."""
        step = int(delta)
        if step == 0:
            return
        events = [
            _key_input(VK_CONTROL, key_up=False),
            _mouse_input(MOUSEEVENTF_WHEEL, mouse_data=step),
            _key_input(VK_CONTROL, key_up=True),
        ]
        self._send_input(events)

    def hotkey(self, vk_codes: Iterable[int]) -> None:
        """Press a combination of keys and release them in reverse order."""
        codes = list(vk_codes)
        if not codes:
            return
        events = [_key_input(vk, key_up=False) for vk in codes]
        events.extend(_key_input(vk, key_up=True) for vk in reversed(codes))
        self._send_input(events)

    def gesture(self, name: str) -> bool:
        """Execute a named Windows touchpad gesture."""
        mapping: dict[str, tuple[int, ...]] = {
            "task_view": (VK_LWIN, VK_TAB),
            "show_desktop": (VK_LWIN, VK_D),
            "desktop_next": (VK_LWIN, VK_CONTROL, VK_RIGHT),
            "desktop_prev": (VK_LWIN, VK_CONTROL, VK_LEFT),
            "alt_tab": (VK_MENU, VK_TAB),
            "alt_shift_tab": (VK_MENU, VK_SHIFT, VK_TAB),
            "back": (VK_MENU, VK_LEFT),
            "forward": (VK_MENU, VK_RIGHT),
        }
        combo = mapping.get(name)
        if not combo:
            return False
        self.hotkey(combo)
        return True

    def type_text(self, text: str) -> None:
        """Type arbitrary Unicode text (works across any active keyboard layout)."""
        if not text:
            return
        events: list[INPUT] = []
        for ch in text:
            if ch == "\n":
                events.append(_key_input(VK_RETURN, key_up=False))
                events.append(_key_input(VK_RETURN, key_up=True))
                continue
            utf16 = ch.encode("utf-16-le")
            for i in range(0, len(utf16), 2):
                code_unit = int.from_bytes(utf16[i : i + 2], "little")
                events.append(
                    INPUT(
                        type=INPUT_KEYBOARD,
                        ki=KEYBDINPUT(
                            wVk=0,
                            wScan=code_unit,
                            dwFlags=KEYEVENTF_UNICODE,
                            time=0,
                            dwExtraInfo=0,
                        ),
                    )
                )
                events.append(
                    INPUT(
                        type=INPUT_KEYBOARD,
                        ki=KEYBDINPUT(
                            wVk=0,
                            wScan=code_unit,
                            dwFlags=KEYEVENTF_UNICODE | KEYEVENTF_KEYUP,
                            time=0,
                            dwExtraInfo=0,
                        ),
                    )
                )
        if events:
            self._send_input(events)

    def tap_key(self, name: str) -> bool:
        """Tap a single named special key."""
        mapping: dict[str, int] = {
            "backspace": VK_BACK,
            "enter": VK_RETURN,
            "escape": VK_ESCAPE,
            "tab": VK_TAB,
            "space": VK_SPACE,
            "delete": VK_DELETE,
            "insert": VK_INSERT,
            "prtsc": VK_SNAPSHOT,
            "home": VK_HOME,
            "end": VK_END,
            "pgup": VK_PRIOR,
            "pgdn": VK_NEXT,
            "left": VK_LEFT,
            "up": VK_UP,
            "right": VK_RIGHT,
            "down": VK_DOWN,
            "win": VK_LWIN,
            "vol_mute": VK_VOLUME_MUTE,
            "vol_down": VK_VOLUME_DOWN,
            "vol_up": VK_VOLUME_UP,
            "media_next": VK_MEDIA_NEXT_TRACK,
            "media_prev": VK_MEDIA_PREV_TRACK,
            "media_play": VK_MEDIA_PLAY_PAUSE,
            **{f"f{i}": 0x6F + i for i in range(1, 13)},
        }
        vk = mapping.get(name)
        if vk is None:
            return False
        self._send_input([_key_input(vk, key_up=False), _key_input(vk, key_up=True)])
        return True

    def shortcut(self, name: str) -> bool:
        """Execute a named keyboard shortcut."""
        mapping: dict[str, tuple[int, ...]] = {
            "copy": (VK_CONTROL, VK_C),
            "paste": (VK_CONTROL, VK_V),
            "undo": (VK_CONTROL, VK_Z),
            "select_all": (VK_CONTROL, VK_A),
            "alt_tab": (VK_MENU, VK_TAB),
        }
        combo = mapping.get(name)
        if not combo:
            return False
        self.hotkey(combo)
        return True

    def key_combo(self, modifiers: list[str], key: str) -> bool:
        """Press optional modifiers (ctrl, alt, shift, win) with a key or character."""
        if not key:
            return False

        mod_map: dict[str, int] = {
            "ctrl": VK_CONTROL,
            "alt": VK_MENU,
            "shift": VK_SHIFT,
            "win": VK_LWIN,
        }
        mod_vks = [mod_map[m] for m in modifiers if m in mod_map]

        special_vks: dict[str, int] = {
            "backspace": VK_BACK,
            "enter": VK_RETURN,
            "escape": VK_ESCAPE,
            "esc": VK_ESCAPE,
            "tab": VK_TAB,
            "space": VK_SPACE,
            "delete": VK_DELETE,
            "del": VK_DELETE,
            "insert": VK_INSERT,
            "prtsc": VK_SNAPSHOT,
            "home": VK_HOME,
            "end": VK_END,
            "pgup": VK_PRIOR,
            "pgdn": VK_NEXT,
            "left": VK_LEFT,
            "up": VK_UP,
            "right": VK_RIGHT,
            "down": VK_DOWN,
            "win": VK_LWIN,
            **{f"f{i}": 0x6F + i for i in range(1, 13)},
        }

        lower = key.lower()
        if lower in special_vks:
            self.hotkey([*mod_vks, special_vks[lower]])
            return True

        # No modifiers (or only shift already baked into char): type Unicode directly
        if not mod_vks:
            self.type_text(key)
            return True

        ru_to_en = {
            "й": "q", "ц": "w", "у": "e", "к": "r", "е": "t", "н": "y", "г": "u",
            "ш": "i", "щ": "o", "з": "p", "х": "[", "ъ": "]", "ф": "a", "ы": "s",
            "в": "d", "а": "f", "п": "g", "р": "h", "о": "j", "л": "k", "д": "l",
            "ж": ";", "э": "'", "я": "z", "ч": "x", "с": "c", "м": "v", "и": "b",
            "т": "n", "ь": "m", "б": ",", "ю": ".", "ё": "`",
        }
        mapped = ru_to_en.get(lower, lower)
        oem_vks = {
            "-": 0xBD, "=": 0xBB, "[": 0xDB, "]": 0xDD, "\\": 0xDC,
            ";": 0xBA, "'": 0xDE, ",": 0xBC, ".": 0xBE, "/": 0xBF, "`": 0xC0,
        }
        if len(mapped) == 1 and ("a" <= mapped <= "z" or "0" <= mapped <= "9"):
            vk = ord(mapped.upper())
        elif mapped in oem_vks:
            vk = oem_vks[mapped]
        else:
            return False

        self.hotkey([*mod_vks, vk])
        return True
