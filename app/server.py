"""FastAPI server and WebSocket endpoint for Phone Touchpad."""

from __future__ import annotations

import asyncio
import json
import struct
import time
from collections.abc import Callable
from pathlib import Path
from typing import Any

from fastapi import FastAPI, HTTPException, Request, WebSocket, WebSocketDisconnect
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import FileResponse, JSONResponse, Response
from fastapi.staticfiles import StaticFiles

from app.screen_capture import MAX_WIDTH, JPEG_QUALITY, ScreenFrame, _encode_shot, capture_screen_frame, capture_screen_raw
from app.webrtc_screen import WEBRTC_AVAILABLE, WebRtcScreenManager
from app.win_input import WinInputController

STATIC_DIR = Path(__file__).resolve().parent / "static"


def _dispatch_message(controller: WinInputController, msg: dict[str, Any]) -> dict[str, Any] | None:
    """Route a single decoded WebSocket message to the input controller."""
    msg_type = msg.get("t")
    if msg_type == "ti":
        controller.initialize_touch()
        return {"t": "touch_ready"}
    elif msg_type == "td":
        controller.touch_down(
            int(msg.get("id", 0)),
            int(msg.get("x", 0)),
            int(msg.get("y", 0)),
        )
    elif msg_type == "tm":
        controller.touch_move(
            int(msg.get("id", 0)),
            int(msg.get("x", 0)),
            int(msg.get("y", 0)),
        )
    elif msg_type == "tu":
        controller.touch_up(
            int(msg.get("id", 0)),
            int(msg.get("x", 0)),
            int(msg.get("y", 0)),
        )
    elif msg_type == "ma":
        controller.move_absolute(int(msg.get("x", 0)), int(msg.get("y", 0)))
    elif msg_type == "m":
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


def create_app(
    controller: WinInputController | None = None,
    screen_capture_fn: Callable[[], ScreenFrame] = capture_screen_frame,
) -> FastAPI:
    """Create and configure the FastAPI application."""
    ctrl = controller or WinInputController()
    application = FastAPI(title="Phone Touchpad", version="1.0.0")
    application.state.controller = ctrl
    active_sockets: set[WebSocket] = set()
    webrtc_manager = WebRtcScreenManager()

    @application.on_event("shutdown")
    async def on_shutdown() -> None:
        await webrtc_manager.close_all()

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

    @application.get("/screen.jpg", include_in_schema=False)
    async def screen_frame(
        monitor: int | None = None,
        w: int | None = None,
        q: int | None = None,
    ) -> Response:
        if screen_capture_fn is capture_screen_frame:
            frame = await run_in_threadpool(capture_screen_frame, monitor, w, q)
        elif monitor is not None:
            frame = await run_in_threadpool(screen_capture_fn, monitor)
        else:
            frame = await run_in_threadpool(screen_capture_fn)
        return Response(
            content=frame.data,
            media_type="image/jpeg",
            headers={
                "Cache-Control": "no-store",
                "X-Screen-Left": str(frame.left),
                "X-Screen-Top": str(frame.top),
                "X-Screen-Width": str(frame.width),
                "X-Screen-Height": str(frame.height),
            },
        )

    @application.post("/webrtc/offer", include_in_schema=False)
    async def webrtc_offer(request: Request) -> JSONResponse:
        if not WEBRTC_AVAILABLE:
            raise HTTPException(status_code=501, detail="WebRTC unavailable")
        payload = await request.json()
        sdp = str(payload.get("sdp", ""))
        sdp_type = str(payload.get("type", "offer"))
        raw_w = payload.get("w")
        max_width = int(raw_w) if isinstance(raw_w, (int, float)) else 1600
        if not sdp:
            raise HTTPException(status_code=400, detail="Missing SDP offer")
        try:
            answer = await webrtc_manager.handle_offer(sdp=sdp, sdp_type=sdp_type, max_width=max_width)
        except Exception as exc:
            raise HTTPException(status_code=500, detail=str(exc)) from exc
        return JSONResponse(answer)

    @application.websocket("/ws")
    async def websocket_endpoint(websocket: WebSocket) -> None:
        await websocket.accept()
        active_sockets.add(websocket)
        try:
            while True:
                raw = await websocket.receive_text()
                try:
                    msg = json.loads(raw)
                except json.JSONDecodeError:
                    continue
                if not isinstance(msg, dict):
                    continue
                try:
                    reply = _dispatch_message(ctrl, msg)
                except (OSError, ValueError) as exc:
                    await websocket.send_json({"t": "error", "source": msg.get("t"), "message": str(exc)})
                    continue
                if reply is not None:
                    await websocket.send_json(reply)
        except WebSocketDisconnect:
            pass
        finally:
            active_sockets.discard(websocket)
            if not active_sockets:
                try:
                    ctrl.release_all()
                except OSError:
                    pass

    @application.websocket("/ws/screen")
    async def screen_websocket(
        websocket: WebSocket,
        w: int | None = None,
        q: int | None = None,
    ) -> None:
        await websocket.accept()
        target_w = max(640, min(3840, w)) if w is not None else MAX_WIDTH
        target_q = max(45, min(95, q)) if q is not None else JPEG_QUALITY
        ack_event = asyncio.Event()
        ack_event.set()
        stop_event = asyncio.Event()
        force_refresh = True

        async def _recv_loop() -> None:
            nonlocal target_w, target_q, force_refresh
            try:
                while True:
                    raw = await websocket.receive_text()
                    if raw == "next":
                        ack_event.set()
                        continue
                    try:
                        cfg = json.loads(raw)
                    except json.JSONDecodeError:
                        continue
                    if isinstance(cfg, dict):
                        if isinstance(cfg.get("w"), (int, float)):
                            target_w = max(640, min(3840, int(cfg["w"])))
                            force_refresh = True
                        if isinstance(cfg.get("q"), (int, float)):
                            target_q = max(45, min(95, int(cfg["q"])))
                            force_refresh = True
                        ack_event.set()
            except WebSocketDisconnect:
                pass
            finally:
                stop_event.set()
                ack_event.set()

        recv_task = asyncio.create_task(_recv_loop())
        last_fingerprint: object = None
        last_sent_at = 0.0
        try:
            while not stop_event.is_set():
                await ack_event.wait()
                if stop_event.is_set():
                    break

                now = time.monotonic()
                since_sent = now - last_sent_at
                if since_sent < 0.045:
                    await asyncio.sleep(0.045 - since_sent)
                    if stop_event.is_set():
                        break

                if screen_capture_fn is capture_screen_frame:
                    shot, monitor, fingerprint = await run_in_threadpool(capture_screen_raw)
                    if not force_refresh and fingerprint == last_fingerprint:
                        await asyncio.sleep(0.035)
                        continue
                    frame = await run_in_threadpool(_encode_shot, shot, monitor, target_w, target_q, False)
                    force_refresh = False
                    last_fingerprint = fingerprint
                else:
                    frame = await run_in_threadpool(screen_capture_fn)
                    force_refresh = False

                ack_event.clear()
                last_sent_at = time.monotonic()
                header = struct.pack("<iiii", frame.left, frame.top, frame.width, frame.height)
                await websocket.send_bytes(header + frame.data)
        except WebSocketDisconnect:
            pass
        finally:
            stop_event.set()
            recv_task.cancel()
            try:
                await recv_task
            except asyncio.CancelledError:
                pass

    application.mount("/", StaticFiles(directory=str(STATIC_DIR), html=True), name="static_root")
    return application


app = create_app()
