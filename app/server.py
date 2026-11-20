"""FastAPI server and WebSocket endpoint for Phone Touchpad."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.win_input import WinInputController

STATIC_DIR = Path(__file__).resolve().parent / "static"


def _dispatch_message(controller: WinInputController, msg: dict[str, Any]) -> dict[str, Any] | None:
    """Route a single decoded WebSocket message to the input controller."""
    msg_type = msg.get("t")
    if msg_type == "m":
        controller.move(float(msg.get("dx", 0.0)), float(msg.get("dy", 0.0)))
    elif msg_type == "c":
        controller.click(
            button=str(msg.get("b", "left")),
            double=bool(msg.get("d", False)),
        )
    elif msg_type == "md":
        controller.mouse_down(button=str(msg.get("b", "left")))
    elif msg_type == "mu":
        controller.mouse_up(button=str(msg.get("b", "left")))
    elif msg_type == "s":
        controller.scroll(
            dy=float(msg.get("dy", 0.0)),
            dx=float(msg.get("dx", 0.0)),
        )
    elif msg_type == "z":
        controller.zoom(float(msg.get("d", 0.0)))
    elif msg_type == "g":
        controller.gesture(str(msg.get("n", "")))
    elif msg_type == "text":
        controller.type_text(str(msg.get("v", "")))
    elif msg_type == "key":
        controller.tap_key(str(msg.get("k", "")))
    elif msg_type == "hk":
        controller.shortcut(str(msg.get("k", "")))
    elif msg_type == "combo":
        mods = msg.get("m") or []
        controller.key_combo([str(x) for x in mods], str(msg.get("k", "")))
    elif msg_type == "ping":
        return {"t": "pong", "ts": msg.get("ts")}
    return None


def create_app(controller: WinInputController | None = None) -> FastAPI:
    """Create and configure the FastAPI application."""
    ctrl = controller or WinInputController()
    application = FastAPI(title="Phone Touchpad", version="1.0.0")
    application.state.controller = ctrl

    application.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")

    @application.get("/", include_in_schema=False)
    async def index() -> FileResponse:
        return FileResponse(STATIC_DIR / "index.html", headers={"Cache-Control": "no-store"})

    @application.get("/manifest.webmanifest", include_in_schema=False)
    async def manifest() -> FileResponse:
        return FileResponse(STATIC_DIR / "manifest.webmanifest", media_type="application/manifest+json")

    @application.get("/sw.js", include_in_schema=False)
    async def service_worker() -> FileResponse:
        return FileResponse(
            STATIC_DIR / "sw.js",
            media_type="application/javascript",
            headers={"Cache-Control": "no-store"},
        )

    @application.get("/health")
    async def health() -> dict[str, str]:
        return {"status": "ok"}

    @application.websocket("/ws")
    async def websocket_endpoint(websocket: WebSocket) -> None:
        await websocket.accept()
        try:
            while True:
                raw = await websocket.receive_text()
                try:
                    msg = json.loads(raw)
                except json.JSONDecodeError:
                    continue
                if not isinstance(msg, dict):
                    continue
                reply = _dispatch_message(ctrl, msg)
                if reply is not None:
                    await websocket.send_json(reply)
        except WebSocketDisconnect:
            pass
        finally:
            ctrl.release_all()

    application.mount("/", StaticFiles(directory=str(STATIC_DIR), html=True), name="static_root")
    return application


app = create_app()
