"""Tests for WinInputController and FastAPI WebSocket touchpad server."""

from __future__ import annotations

import ctypes
import sys

from fastapi.testclient import TestClient

from app.server import create_app
from app.win_input import (
    INPUT,
    INPUT_KEYBOARD,
    INPUT_MOUSE,
    KEYEVENTF_KEYUP,
    MOUSEEVENTF_HWHEEL,
    MOUSEEVENTF_LEFTDOWN,
    MOUSEEVENTF_LEFTUP,
    MOUSEEVENTF_MOVE,
    MOUSEEVENTF_RIGHTDOWN,
    MOUSEEVENTF_RIGHTUP,
    MOUSEEVENTF_WHEEL,
    VK_CONTROL,
    VK_LEFT,
    VK_LWIN,
    VK_RIGHT,
    VK_TAB,
    WinInputController,
)


def test_input_struct_size() -> None:
    expected = 40 if sys.maxsize > 2**32 else 28
    assert ctypes.sizeof(INPUT) == expected


def test_subpixel_move_accumulation() -> None:
    recorded: list[INPUT] = []
    ctrl = WinInputController(send_input_fn=lambda evs: recorded.extend(evs) or len(evs))

    ctrl.move(0.4, 0.4)
    assert len(recorded) == 0

    ctrl.move(0.7, 0.7)
    assert len(recorded) == 1
    assert recorded[0].type == INPUT_MOUSE
    assert recorded[0].mi.dwFlags == MOUSEEVENTF_MOVE
    assert recorded[0].mi.dx == 1
    assert recorded[0].mi.dy == 1


def test_click_and_release_all() -> None:
    recorded: list[INPUT] = []
    ctrl = WinInputController(send_input_fn=lambda evs: recorded.extend(evs) or len(evs))

    ctrl.mouse_down("left")
    ctrl.mouse_down("right")
    assert [e.mi.dwFlags for e in recorded] == [MOUSEEVENTF_LEFTDOWN, MOUSEEVENTF_RIGHTDOWN]

    recorded.clear()
    ctrl.release_all()
    flags = {e.mi.dwFlags for e in recorded}
    assert flags == {MOUSEEVENTF_LEFTUP, MOUSEEVENTF_RIGHTUP}


def test_scroll_negative_delta_encoding() -> None:
    recorded: list[INPUT] = []
    ctrl = WinInputController(send_input_fn=lambda evs: recorded.extend(evs) or len(evs))

    ctrl.scroll(dy=-120, dx=60)
    assert len(recorded) == 2
    assert recorded[0].mi.dwFlags == MOUSEEVENTF_WHEEL
    assert ctypes.c_int32(recorded[0].mi.mouseData).value == -120
    assert recorded[1].mi.dwFlags == MOUSEEVENTF_HWHEEL
    assert recorded[1].mi.mouseData == 60


def test_zoom_and_gestures() -> None:
    recorded: list[INPUT] = []
    ctrl = WinInputController(send_input_fn=lambda evs: recorded.extend(evs) or len(evs))

    ctrl.zoom(120)
    assert len(recorded) == 3
    assert recorded[0].type == INPUT_KEYBOARD
    assert recorded[0].ki.wVk == VK_CONTROL
    assert recorded[0].ki.dwFlags & KEYEVENTF_KEYUP == 0
    assert recorded[1].type == INPUT_MOUSE
    assert recorded[1].mi.dwFlags == MOUSEEVENTF_WHEEL
    assert recorded[2].type == INPUT_KEYBOARD
    assert recorded[2].ki.wVk == VK_CONTROL
    assert recorded[2].ki.dwFlags & KEYEVENTF_KEYUP != 0

    recorded.clear()
    assert ctrl.gesture("task_view") is True
    assert [e.ki.wVk for e in recorded] == [VK_LWIN, VK_TAB, VK_TAB, VK_LWIN]
    recorded.clear()
    assert ctrl.gesture("desktop_next") is True
    assert [e.ki.wVk for e in recorded] == [
        VK_LWIN,
        VK_CONTROL,
        VK_RIGHT,
        VK_RIGHT,
        VK_CONTROL,
        VK_LWIN,
    ]
    recorded.clear()
    assert ctrl.gesture("desktop_prev") is True
    assert [e.ki.wVk for e in recorded] == [
        VK_LWIN,
        VK_CONTROL,
        VK_LEFT,
        VK_LEFT,
        VK_CONTROL,
        VK_LWIN,
    ]
    assert ctrl.gesture("unknown") is False


def test_keyboard_text_and_keys() -> None:
    recorded: list[INPUT] = []
    ctrl = WinInputController(send_input_fn=lambda evs: recorded.extend(evs) or len(evs))

    ctrl.type_text("Пa")
    assert len(recorded) == 4
    assert all(e.type == INPUT_KEYBOARD for e in recorded)
    assert recorded[0].ki.wScan == ord("П")
    assert recorded[2].ki.wScan == ord("a")

    recorded.clear()
    assert ctrl.tap_key("enter") is True
    assert ctrl.tap_key("vol_up") is True
    assert ctrl.tap_key("media_play") is True
    assert len(recorded) == 6
    assert ctrl.tap_key("nonexistent") is False

    recorded.clear()
    assert ctrl.shortcut("copy") is True
    assert len(recorded) == 4
    assert ctrl.shortcut("nonexistent") is False

    recorded.clear()
    assert ctrl.key_combo(["ctrl"], "с") is True  # Russian 'с' maps to 'C' for Ctrl+C
    assert [e.ki.wVk for e in recorded] == [VK_CONTROL, ord("C"), ord("C"), VK_CONTROL]
    recorded.clear()
    assert ctrl.key_combo(["alt"], "f4") is True
    assert len(recorded) == 4


def test_websocket_dispatch_and_disconnect_cleanup() -> None:
    recorded: list[INPUT] = []
    ctrl = WinInputController(send_input_fn=lambda evs: recorded.extend(evs) or len(evs))
    app = create_app(controller=ctrl)
    client = TestClient(app)

    assert client.get("/health").json() == {"status": "ok"}
    assert client.get("/").status_code == 200

    with client.websocket_connect("/ws") as ws:
        ws.send_json({"t": "ping", "ts": 123.4})
        assert ws.receive_json() == {"t": "pong", "ts": 123.4}

        ws.send_json({"t": "m", "dx": 10, "dy": -5})
        ws.send_json({"t": "md", "b": "left"})

    # On disconnect, left mouse button must be released automatically
    flags = [e.mi.dwFlags for e in recorded]
    assert MOUSEEVENTF_MOVE in flags
    assert MOUSEEVENTF_LEFTDOWN in flags
    assert flags[-1] == MOUSEEVENTF_LEFTUP
