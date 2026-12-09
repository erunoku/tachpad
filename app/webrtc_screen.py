"""WebRTC screen streaming track using DXcam (with mss fallback) and aiortc."""

from __future__ import annotations

import asyncio
from fractions import Fraction
import time
from typing import Any

import numpy as np
from PIL import Image

from app.screen_capture import _draw_cursor, _get_cursor_position, _get_mss

try:
    import av
    from aiortc import MediaStreamTrack, RTCIceServer, RTCConfiguration, RTCPeerConnection, RTCSessionDescription
    from aiortc.rtcrtpsender import RTCRtpSender

    WEBRTC_AVAILABLE = True
except ImportError:  # pragma: no cover - optional runtime dependency
    av = None  # type: ignore[assignment]
    MediaStreamTrack = object  # type: ignore[assignment,misc]
    WEBRTC_AVAILABLE = False

try:
    import dxcam
except ImportError:  # pragma: no cover - optional runtime dependency
    dxcam = None  # type: ignore[assignment]


def _get_target_monitor() -> tuple[int, dict[str, int]]:
    """Return (1-based monitor index, mss monitor rect)."""
    screen = _get_mss()
    total_monitors = len(screen.monitors) - 1
    idx = 2 if total_monitors >= 2 else 1
    return idx, dict(screen.monitors[idx])


def _draw_cursor_roi(rgb: np.ndarray, rel_x: int, rel_y: int) -> None:
    """Draw the Windows cursor directly onto a small ROI of the RGB numpy frame."""
    h, w, _ = rgb.shape
    if not (0 <= rel_x < w and 0 <= rel_y < h):
        return
    pad = 40
    x0 = max(0, rel_x - 4)
    y0 = max(0, rel_y - 4)
    x1 = min(w, rel_x + pad)
    y1 = min(h, rel_y + pad)
    if x1 <= x0 or y1 <= y0:
        return
    roi = Image.fromarray(rgb[y0:y1, x0:x1])
    _draw_cursor(roi, rel_x - x0, rel_y - y0)
    rgb[y0:y1, x0:x1] = np.asarray(roi)


class DxScreenTrack(MediaStreamTrack):  # type: ignore[misc]
    """Video track capturing the Windows desktop via DXcam with mss fallback."""

    kind = "video"

    def __init__(self, max_width: int = 1600, fps: int = 35) -> None:
        super().__init__()
        self._max_width = max(640, min(1920, max_width))
        self._frame_interval = 1.0 / max(15, min(60, fps))
        self._monitor_idx, self._monitor = _get_target_monitor()
        self._camera: Any = None
        self._use_dxcam = False
        self._last_rgb: np.ndarray | None = None
        self._start_time: float | None = None
        self._last_pts: int = -1
        self._init_capturer()

    @property
    def monitor_bounds(self) -> dict[str, int]:
        return {
            "left": int(self._monitor["left"]),
            "top": int(self._monitor["top"]),
            "width": int(self._monitor["width"]),
            "height": int(self._monitor["height"]),
        }

    def _init_capturer(self) -> None:
        if dxcam is None:
            return
        try:
            cam = dxcam.create(output_idx=self._monitor_idx - 1, output_color="RGB")
            if cam is not None:
                self._camera = cam
                self._use_dxcam = True
        except Exception:
            self._camera = None
            self._use_dxcam = False

    def _grab_rgb_sync(self) -> np.ndarray:
        if self._use_dxcam and self._camera is not None:
            try:
                frame = self._camera.grab()
                if frame is not None:
                    self._last_rgb = frame
                if self._last_rgb is not None:
                    return self._last_rgb
            except Exception:
                self._use_dxcam = False

        screen = _get_mss()
        shot = screen.grab(self._monitor)
        arr = np.frombuffer(shot.bgra, dtype=np.uint8).reshape(shot.height, shot.width, 4)
        rgb = np.ascontiguousarray(arr[:, :, 2::-1])
        self._last_rgb = rgb
        return rgb

    def _build_video_frame(self) -> Any:
        base_rgb = self._grab_rgb_sync()
        frame_rgb = base_rgb.copy()

        cursor = _get_cursor_position()
        if cursor is not None:
            _draw_cursor_roi(
                frame_rgb,
                cursor[0] - self._monitor["left"],
                cursor[1] - self._monitor["top"],
            )

        h, w, _ = frame_rgb.shape
        if w > self._max_width:
            new_w = self._max_width & ~1
            new_h = round(h * new_w / w) & ~1
            img = Image.fromarray(frame_rgb).resize((new_w, new_h), Image.Resampling.BILINEAR)
            frame_rgb = np.asarray(img)
        elif (w & 1) or (h & 1):
            frame_rgb = frame_rgb[: h & ~1, : w & ~1]

        video_frame = av.VideoFrame.from_ndarray(frame_rgb, format="rgb24")
        now = time.monotonic()
        if self._start_time is None:
            self._start_time = now
        pts = int((now - self._start_time) * 90000)
        if pts <= self._last_pts:
            pts = self._last_pts + 1
        self._last_pts = pts
        video_frame.pts = pts
        video_frame.time_base = Fraction(1, 90000)
        return video_frame

    async def recv(self) -> Any:
        await asyncio.sleep(self._frame_interval)
        return await asyncio.to_thread(self._build_video_frame)

    def stop(self) -> None:
        super().stop()
        if self._camera is not None:
            try:
                del self._camera
            except Exception:
                pass
            self._camera = None
        self._last_rgb = None


class WebRtcScreenManager:
    """Manage active WebRTC peer connections for screen streaming."""

    def __init__(self) -> None:
        self._pcs: set[Any] = set()

    async def handle_offer(self, sdp: str, sdp_type: str, max_width: int = 1600) -> dict[str, Any]:
        if not WEBRTC_AVAILABLE:
            raise RuntimeError("WebRTC dependencies (aiortc/av) are not installed")

        config = RTCConfiguration(
            iceServers=[RTCIceServer(urls=["stun:stun.l.google.com:19302"])]
        )
        pc = RTCPeerConnection(configuration=config)
        self._pcs.add(pc)
        track = DxScreenTrack(max_width=max_width, fps=35)
        bounds = track.monitor_bounds

        @pc.on("connectionstatechange")
        async def on_state_change() -> None:
            if pc.connectionState in ("failed", "closed", "disconnected"):
                track.stop()
                self._pcs.discard(pc)
                await pc.close()

        sender = pc.addTrack(track)
        try:
            codecs = RTCRtpSender.getCapabilities("video").codecs
            preferred = [c for c in codecs if c.mimeType in ("video/H264", "video/VP8")]
            if preferred:
                for transceiver in pc.getTransceivers():
                    if transceiver.sender == sender:
                        transceiver.setCodecPreferences(preferred)
        except Exception:
            pass

        await pc.setRemoteDescription(RTCSessionDescription(sdp=sdp, type=sdp_type))
        answer = await pc.createAnswer()
        await pc.setLocalDescription(answer)

        return {
            "sdp": pc.localDescription.sdp,
            "type": pc.localDescription.type,
            "bounds": bounds,
        }

    async def close_all(self) -> None:
        coros = [pc.close() for pc in list(self._pcs)]
        self._pcs.clear()
        if coros:
            await asyncio.gather(*coros, return_exceptions=True)
