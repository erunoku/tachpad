(() => {
  "use strict";

  const pad = document.getElementById("pad");
  const statusDot = document.getElementById("statusDot");
  const statusText = document.getElementById("statusText");
  const gestureBadge = document.getElementById("gestureBadge");
  const dragLockBtn = document.getElementById("dragLockBtn");
  const keyboardBtn = document.getElementById("keyboardBtn");
  const keyboardBar = document.getElementById("keyboardBar");
  const typedPreview = document.getElementById("typedPreview");
  const buttonsRow = document.querySelector(".buttons-row");
  const fullscreenBtn = document.getElementById("fullscreenBtn");
  const settingsBtn = document.getElementById("settingsBtn");
  const settingsModal = document.getElementById("settingsModal");
  const closeSettingsBtn = document.getElementById("closeSettingsBtn");
  const reconnectBtn = document.getElementById("reconnectBtn");
  const leftBtn = document.getElementById("leftBtn");
  const rightBtn = document.getElementById("rightBtn");

  const sensRange = document.getElementById("sensRange");
  const sensVal = document.getElementById("sensVal");
  const scrollRange = document.getElementById("scrollRange");
  const scrollVal = document.getElementById("scrollVal");
  const accelToggle = document.getElementById("accelToggle");
  const naturalScrollToggle = document.getElementById("naturalScrollToggle");
  const vibrateToggle = document.getElementById("vibrateToggle");
  const serverUrlInput = document.getElementById("serverUrlInput");

  const STORAGE_KEY = "phone_touchpad_settings_v1";
  const settings = {
    sensitivity: 1.6,
    scrollSpeed: 1.2,
    accel: true,
    naturalScroll: true,
    vibrate: true,
    serverUrl: "",
  };

  function loadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      Object.assign(settings, saved);
    } catch (_) {}
    const paramServer = new URLSearchParams(location.search).get("server");
    if (paramServer) {
      settings.serverUrl = paramServer.trim();
    }
    sensRange.value = String(settings.sensitivity);
    sensVal.textContent = Number(settings.sensitivity).toFixed(1);
    scrollRange.value = String(settings.scrollSpeed);
    scrollVal.textContent = Number(settings.scrollSpeed).toFixed(1);
    accelToggle.checked = Boolean(settings.accel);
    naturalScrollToggle.checked = Boolean(settings.naturalScroll);
    vibrateToggle.checked = Boolean(settings.vibrate);
    if (serverUrlInput) {
      serverUrlInput.value = settings.serverUrl || "";
    }
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (_) {}
  }

  loadSettings();

  sensRange.addEventListener("input", () => {
    settings.sensitivity = parseFloat(sensRange.value);
    sensVal.textContent = settings.sensitivity.toFixed(1);
    saveSettings();
  });

  scrollRange.addEventListener("input", () => {
    settings.scrollSpeed = parseFloat(scrollRange.value);
    scrollVal.textContent = settings.scrollSpeed.toFixed(1);
    saveSettings();
  });

  accelToggle.addEventListener("change", () => {
    settings.accel = accelToggle.checked;
    saveSettings();
  });

  naturalScrollToggle.addEventListener("change", () => {
    settings.naturalScroll = naturalScrollToggle.checked;
    saveSettings();
  });

  vibrateToggle.addEventListener("change", () => {
    settings.vibrate = vibrateToggle.checked;
    saveSettings();
  });

  function haptic(ms = 12) {
    if (settings.vibrate && navigator.vibrate) {
      navigator.vibrate(ms);
    }
  }

  let badgeTimer = null;
  function showBadge(text) {
    gestureBadge.textContent = text;
    gestureBadge.classList.add("visible");
    clearTimeout(badgeTimer);
    badgeTimer = setTimeout(() => {
      gestureBadge.classList.remove("visible");
    }, 900);
  }

  // --- WebSocket ---
  let ws = null;
  let reconnectTimer = null;
  let pingInterval = null;

  function setStatus(state, text) {
    statusDot.className = "status-dot " + state;
    statusText.textContent = text;
  }

  function send(payload) {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(payload));
    }
  }

  if (serverUrlInput) {
    serverUrlInput.addEventListener("change", () => {
      settings.serverUrl = serverUrlInput.value.trim();
      saveSettings();
    });
  }

  const RAW_SERVER_JSON_URL =
    "https://api.github.com/repos/ersultansadykaliev/tachpad/contents/app/static/server.json";

  function toWsUrl(raw) {
    let cleaned = raw.trim().replace(/\/+$/, "");
    if (cleaned.startsWith("https://")) {
      return "wss://" + cleaned.slice(8) + "/ws";
    }
    if (cleaned.startsWith("http://")) {
      return "ws://" + cleaned.slice(7) + "/ws";
    }
    if (cleaned.startsWith("wss://") || cleaned.startsWith("ws://")) {
      return cleaned.endsWith("/ws") ? cleaned : cleaned + "/ws";
    }
    const proto = location.protocol === "https:" ? "wss:" : "ws:";
    return `${proto}//${cleaned}/ws`;
  }

  async function resolveWsUrl() {
    const manual = (settings.serverUrl || "").trim();
    if (manual) {
      return toWsUrl(manual);
    }
    if (location.hostname.endsWith("github.io")) {
      try {
        const res = await fetch(`${RAW_SERVER_JSON_URL}?t=${Date.now()}`, {
          cache: "no-store",
          headers: { Accept: "application/vnd.github.raw" },
        });
        if (res.ok) {
          const data = await res.json();
          if (data && typeof data.url === "string" && data.url.trim()) {
            return toWsUrl(data.url);
          }
        }
      } catch (_) {}
      return null;
    }
    const proto = location.protocol === "https:" ? "wss:" : "ws:";
    return `${proto}//${location.host}/ws`;
  }

  let lastPongAt = 0;

  async function connect() {
    clearTimeout(reconnectTimer);
    clearInterval(pingInterval);
    if (ws) {
      try { ws.close(); } catch (_) {}
    }

    setStatus("", "Подключение...");
    const url = await resolveWsUrl();
    if (!url) {
      setStatus("disconnected", "Сервер не запущен");
      reconnectTimer = setTimeout(connect, 3000);
      return;
    }
    ws = new WebSocket(url);

    ws.onopen = () => {
      lastPongAt = performance.now();
      setStatus("connected", "Подключено");
      send({ t: "ping", ts: performance.now() });
      pingInterval = setInterval(() => {
        send({ t: "ping", ts: performance.now() });
      }, 3000);
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.t === "pong" && typeof msg.ts === "number") {
          lastPongAt = performance.now();
          const rtt = Math.max(1, Math.round(lastPongAt - msg.ts));
          setStatus("connected", `Подключено • ${rtt} мс`);
        }
      } catch (_) {}
    };

    ws.onclose = () => {
      clearInterval(pingInterval);
      setStatus("disconnected", "Отключено");
      reconnectTimer = setTimeout(connect, 1200);
    };

    ws.onerror = () => {
      try { ws.close(); } catch (_) {}
    };
  }

  connect();

  // --- Drag Lock & Physical Mouse Buttons ---
  let dragLocked = false;
  function setDragLock(nextState) {
    if (dragLocked === nextState) return;
    dragLocked = nextState;
    dragLockBtn.classList.toggle("active", dragLocked);
    send({ t: dragLocked ? "md" : "mu", b: "left" });
    haptic(15);
    showBadge(dragLocked ? "Drag Lock: ВКЛ" : "Drag Lock: ВЫКЛ");
  }

  dragLockBtn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    setDragLock(!dragLocked);
  });

  function bindMouseButton(el, buttonName) {
    let activePointerId = null;

    el.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      if (activePointerId !== null) return;
      activePointerId = e.pointerId;
      el.setPointerCapture(e.pointerId);
      el.classList.add("pressed");
      send({ t: "md", b: buttonName });
      haptic(10);
    });

    const release = (e) => {
      if (activePointerId !== e.pointerId) return;
      activePointerId = null;
      el.classList.remove("pressed");
      send({ t: "mu", b: buttonName });
    };

    el.addEventListener("pointerup", release);
    el.addEventListener("pointercancel", release);
  }

  bindMouseButton(leftBtn, "left");
  bindMouseButton(rightBtn, "right");

  // --- Built-in Mini Laptop Keyboard ---
  if (keyboardBtn && keyboardBar) {
    let kbdLang = "en"; // "en" | "ru"
    let kbdShift = false;
    let kbdCaps = false;
    let kbdFn = false;
    let lastShiftTap = 0;
    const activeMods = new Set(); // "ctrl" | "alt" | "win"
    const REPEAT_KEYS = new Set(["backspace", "space", "delete", "left", "up", "down", "right"]);
    let repeatDelayTimer = null;
    let repeatTickTimer = null;
    let typedText = "";

    function updateTypedPreview(action, value = "") {
      if (action === "text") {
        typedText = (typedText + value).slice(-60);
      } else if (action === "space") {
        typedText = (typedText + " ").slice(-60);
      } else if (action === "backspace") {
        typedText = typedText.slice(0, -1);
      } else if (action === "clear" || action === "enter" || action === "escape") {
        typedText = "";
      }
      if (typedPreview) {
        typedPreview.textContent = typedText;
      }
    }

    if (typedPreview) {
      typedPreview.addEventListener("click", () => updateTypedPreview("clear"));
    }

    function stopKeyRepeat() {
      clearTimeout(repeatDelayTimer);
      clearInterval(repeatTickTimer);
      repeatDelayTimer = null;
      repeatTickTimer = null;
    }

    const F_ROW = [
      { label: "Esc", code: "escape", cls: "mod" },
      { label: "F1", code: "f1" }, { label: "F2", code: "f2" }, { label: "F3", code: "f3" },
      { label: "F4", code: "f4" }, { label: "F5", code: "f5" }, { label: "F6", code: "f6" },
      { label: "F7", code: "f7" }, { label: "F8", code: "f8" }, { label: "F9", code: "f9" },
      { label: "F10", code: "f10" }, { label: "F11", code: "f11" }, { label: "F12", code: "f12" },
      { label: "Del", code: "delete", cls: "mod" },
    ];

    const FN_MEDIA_ROW = [
      { label: "Esc", code: "escape", cls: "mod" },
      { label: "🔇", code: "vol_mute" }, { label: "🔉−", code: "vol_down" }, { label: "🔊+", code: "vol_up" },
      { label: "⏮", code: "media_prev" }, { label: "⏯", code: "media_play" }, { label: "⏭", code: "media_next" },
      { label: "PrtSc", code: "prtsc" }, { label: "Ins", code: "insert" },
      { label: "Home", code: "home" }, { label: "End", code: "end" },
      { label: "PgUp", code: "pgup" }, { label: "PgDn", code: "pgdn" },
      { label: "Del", code: "delete", cls: "mod" },
    ];

    const LAYOUTS = {
      en: [
        F_ROW,
        [
          { label: "`", shift: "~" },
          { label: "1", shift: "!" }, { label: "2", shift: "@" }, { label: "3", shift: "#" },
          { label: "4", shift: "$" }, { label: "5", shift: "%" }, { label: "6", shift: "^" },
          { label: "7", shift: "&" }, { label: "8", shift: "*" }, { label: "9", shift: "(" },
          { label: "0", shift: ")" }, { label: "-", shift: "_" }, { label: "=", shift: "+" },
          { label: "⌫", code: "backspace", cls: "wide backspace" },
        ],
        [
          { label: "Tab", code: "tab", cls: "wide mod" },
          "q", "w", "e", "r", "t", "y", "u", "i", "o", "p",
          { label: "[", shift: "{" }, { label: "]", shift: "}" },
          { label: "\\", shift: "|" },
        ],
        [
          { label: "RU/EN", action: "lang", cls: "wide mod" },
          "a", "s", "d", "f", "g", "h", "j", "k", "l",
          { label: ";", shift: ":" }, { label: "'", shift: '"' },
          { label: "Enter", code: "enter", cls: "wide enter" },
        ],
        [
          { label: "Shift", action: "shift", cls: "wide mod" },
          "z", "x", "c", "v", "b", "n", "m",
          { label: ",", shift: "<" }, { label: ".", shift: ">" },
          { label: "↑", code: "up", cls: "arrow" },
          { label: "/", shift: "?" },
        ],
        [
          { label: "Ctrl", mod: "ctrl", cls: "mod" },
          { label: "Fn", action: "fn", cls: "mod" },
          { label: "Win", mod: "win", cls: "mod" },
          { label: "Alt", mod: "alt", cls: "mod" },
          { label: "Space", code: "space", cls: "space" },
          { label: "←", code: "left", fnLabel: "Home", fnCode: "home", cls: "arrow" },
          { label: "↓", code: "down", fnLabel: "PgDn", fnCode: "pgdn", cls: "arrow" },
          { label: "→", code: "right", fnLabel: "End", fnCode: "end", cls: "arrow" },
        ],
      ],
      ru: [
        F_ROW,
        [
          "ё",
          { label: "1", shift: "!" }, { label: "2", shift: '"' }, { label: "3", shift: "№" },
          { label: "4", shift: ";" }, { label: "5", shift: "%" }, { label: "6", shift: ":" },
          { label: "7", shift: "?" }, { label: "8", shift: "*" }, { label: "9", shift: "(" },
          { label: "0", shift: ")" }, { label: "-", shift: "_" }, { label: "=", shift: "+" },
          { label: "⌫", code: "backspace", cls: "wide backspace" },
        ],
        [
          { label: "Tab", code: "tab", cls: "wide mod" },
          "й", "ц", "у", "к", "е", "н", "г", "ш", "щ", "з", "х", "ъ",
        ],
        [
          { label: "RU/EN", action: "lang", cls: "wide mod" },
          "ф", "ы", "в", "а", "п", "р", "о", "л", "д", "ж", "э",
          { label: "Enter", code: "enter", cls: "wide enter" },
        ],
        [
          { label: "Shift", action: "shift", cls: "wide mod" },
          "я", "ч", "с", "м", "и", "т", "ь", "б", "ю",
          { label: "↑", code: "up", cls: "arrow" },
          { label: ".", shift: "," },
        ],
        [
          { label: "Ctrl", mod: "ctrl", cls: "mod" },
          { label: "Fn", action: "fn", cls: "mod" },
          { label: "Win", mod: "win", cls: "mod" },
          { label: "Alt", mod: "alt", cls: "mod" },
          { label: "Пробел", code: "space", cls: "space" },
          { label: "←", code: "left", fnLabel: "Home", fnCode: "home", cls: "arrow" },
          { label: "↓", code: "down", fnLabel: "PgDn", fnCode: "pgdn", cls: "arrow" },
          { label: "→", code: "right", fnLabel: "End", fnCode: "end", cls: "arrow" },
        ],
      ],
    };

    function renderKeyboard() {
      const rows = LAYOUTS[kbdLang].map((r, idx) => (idx === 0 && kbdFn ? FN_MEDIA_ROW : r));
      keyboardBar.innerHTML = "";

      rows.forEach((row, rowIdx) => {
        const rowEl = document.createElement("div");
        rowEl.className = "lk-row" + (rowIdx === 0 ? " fn-row" : "");

        for (const item of row) {
          const def = typeof item === "string" ? { label: item } : item;
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "lk-key" + (def.cls ? " " + def.cls : "");

          const upper = kbdShift || kbdCaps;
          let text = def.label;
          if (typeof item === "string") {
            text = upper ? item.toUpperCase() : item;
          } else if (def.shift && kbdShift) {
            text = def.shift;
          }
          if (def.action === "lang") {
            text = kbdLang.toUpperCase();
          }
          if (def.action === "shift" && kbdCaps) {
            text = "CAPS";
          }
          if (def.fnLabel && kbdFn) {
            text = def.fnLabel;
          }
          const activeCode = def.fnCode && kbdFn ? def.fnCode : def.code;
          btn.textContent = text;

          if (def.action === "shift" && (kbdShift || kbdCaps)) btn.classList.add("active");
          if (def.action === "fn" && kbdFn) btn.classList.add("active");
          if (def.mod && activeMods.has(def.mod)) btn.classList.add("active");

          btn.addEventListener("pointerdown", (e) => {
            e.preventDefault();
            stopKeyRepeat();
            haptic(8);

            if (def.action === "lang") {
              kbdLang = kbdLang === "en" ? "ru" : "en";
              renderKeyboard();
              return;
            }
            if (def.action === "shift") {
              const now = performance.now();
              if (kbdCaps) {
                kbdCaps = false;
                kbdShift = false;
              } else if (now - lastShiftTap < 350) {
                kbdCaps = true;
                kbdShift = false;
              } else {
                kbdShift = !kbdShift;
              }
              lastShiftTap = now;
              renderKeyboard();
              return;
            }
            if (def.action === "fn") {
              kbdFn = !kbdFn;
              renderKeyboard();
              return;
            }
            if (def.mod) {
              if (def.mod === "win" && activeMods.has("win") && activeMods.size === 1) {
                activeMods.delete("win");
                send({ t: "key", k: "win" });
              } else if (activeMods.has(def.mod)) {
                activeMods.delete(def.mod);
              } else {
                activeMods.add(def.mod);
              }
              renderKeyboard();
              return;
            }

            const keyToSend = activeCode || text;
            const mods = Array.from(activeMods);
            if (mods.length > 0) {
              if (kbdShift) mods.push("shift");
              send({ t: "combo", m: mods, k: keyToSend });
              activeMods.clear();
              if (kbdShift) kbdShift = false;
              renderKeyboard();
            } else if (activeCode) {
              send({ t: "key", k: activeCode });
              updateTypedPreview(activeCode);
              if (REPEAT_KEYS.has(activeCode)) {
                repeatDelayTimer = setTimeout(() => {
                  repeatTickTimer = setInterval(() => {
                    send({ t: "key", k: activeCode });
                    updateTypedPreview(activeCode);
                  }, 55);
                }, 380);
              }
            } else {
              send({ t: "text", v: keyToSend });
              updateTypedPreview("text", keyToSend);
              if (kbdShift) {
                kbdShift = false;
                renderKeyboard();
              }
            }
          });

          btn.addEventListener("pointerup", stopKeyRepeat);
          btn.addEventListener("pointercancel", stopKeyRepeat);
          btn.addEventListener("pointerleave", stopKeyRepeat);

          rowEl.appendChild(btn);
        }
        keyboardBar.appendChild(rowEl);
      });
    }

    renderKeyboard();

    keyboardBtn.addEventListener("click", () => {
      const kbdOpen = !keyboardBar.classList.toggle("hidden");
      keyboardBtn.classList.toggle("active", kbdOpen);
      if (typedPreview) {
        typedPreview.classList.toggle("hidden", !kbdOpen);
        if (!kbdOpen) updateTypedPreview("clear");
      }
      pad.classList.toggle("hidden", kbdOpen);
      if (buttonsRow) {
        buttonsRow.classList.toggle("hidden", kbdOpen);
      }
    });
  }

  // --- Fullscreen (Landscape) & Settings Modal ---
  fullscreenBtn.addEventListener("click", async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        if (screen.orientation && screen.orientation.lock) {
          await screen.orientation.lock("landscape").catch(() => {});
        }
      } else {
        if (screen.orientation && screen.orientation.unlock) {
          screen.orientation.unlock();
        }
        await document.exitFullscreen();
      }
    } catch (_) {}
  });

  settingsBtn.addEventListener("click", () => {
    settingsModal.classList.remove("hidden");
  });

  closeSettingsBtn.addEventListener("click", () => {
    settingsModal.classList.add("hidden");
  });

  settingsModal.addEventListener("click", (e) => {
    if (e.target === settingsModal) {
      settingsModal.classList.add("hidden");
    }
  });

  reconnectBtn.addEventListener("click", () => {
    if (serverUrlInput) {
      settings.serverUrl = serverUrlInput.value.trim();
      saveSettings();
    }
    settingsModal.classList.add("hidden");
    connect();
  });

  // --- Touchpad Gesture Engine (with rAF coalescing to eliminate lag) ---
  let pendingMoveDx = 0;
  let pendingMoveDy = 0;
  let pendingScrollDx = 0;
  let pendingScrollDy = 0;
  let flushScheduled = false;

  function flushMotion() {
    flushScheduled = false;
    if (Math.abs(pendingMoveDx) > 0.01 || Math.abs(pendingMoveDy) > 0.01) {
      send({ t: "m", dx: pendingMoveDx, dy: pendingMoveDy });
      pendingMoveDx = 0;
      pendingMoveDy = 0;
    }
    if (Math.abs(pendingScrollDx) > 0.2 || Math.abs(pendingScrollDy) > 0.2) {
      send({ t: "s", dx: pendingScrollDx, dy: pendingScrollDy });
      pendingScrollDx = 0;
      pendingScrollDy = 0;
    }
  }

  function scheduleFlush() {
    if (!flushScheduled) {
      flushScheduled = true;
      requestAnimationFrame(flushMotion);
    }
  }

  function queueMove(dx, dy) {
    pendingMoveDx += dx;
    pendingMoveDy += dy;
    scheduleFlush();
  }

  function queueScroll(dx, dy) {
    pendingScrollDx += dx;
    pendingScrollDy += dy;
    scheduleFlush();
  }

  const prevTouches = new Map();
  let gestureStartTime = 0;
  let maxFingers = 0;
  let totalMove = 0;

  // Double-tap-and-drag & edge scroll state
  let lastTapTime = 0;
  let pendingDoubleTap = false;
  let isDoubleTapDrag = false;
  let dragReleaseTimer = null;
  let isEdgeScroll = false;

  function cancelDragReleaseTimer() {
    if (dragReleaseTimer !== null) {
      clearTimeout(dragReleaseTimer);
      dragReleaseTimer = null;
      return true;
    }
    return false;
  }

  // 2-finger pinch vs scroll state
  let twoFingerMode = null; // null | "scroll" | "pinch"
  let twoStartCx = 0;
  let twoStartCy = 0;
  let twoStartDist = 0;
  let pinchStepAccum = 0;

  // 3-finger swipe state
  let threeFingerDx = 0;
  let threeFingerDy = 0;
  let threeFingerFired = false;

  function syncPrevTouches(touches) {
    prevTouches.clear();
    for (let i = 0; i < touches.length; i++) {
      const t = touches[i];
      prevTouches.set(t.identifier, { x: t.clientX, y: t.clientY });
    }
  }

  function distance(a, b) {
    return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
  }

  pad.addEventListener("touchstart", (e) => {
    e.preventDefault();
    const padTouches = e.targetTouches;
    const count = padTouches.length;

    if (count === 1 && prevTouches.size === 0) {
      gestureStartTime = performance.now();
      maxFingers = 1;
      totalMove = 0;
      twoFingerMode = null;
      threeFingerDx = 0;
      threeFingerDy = 0;
      threeFingerFired = false;

      const rect = pad.getBoundingClientRect();
      isEdgeScroll = padTouches[0].clientX >= rect.right - 16;

      if (cancelDragReleaseTimer()) {
        // Resumed dragging within 320ms after lifting finger at edge of pad
        isDoubleTapDrag = true;
        pendingDoubleTap = false;
        isEdgeScroll = false;
      } else if (!isEdgeScroll && performance.now() - lastTapTime < 380 && !dragLocked) {
        // Wait for movement (>6px) before holding left button, so fast double-tap stays a clean double-click
        pendingDoubleTap = true;
      } else {
        pendingDoubleTap = false;
      }
    } else {
      pendingDoubleTap = false;
      isEdgeScroll = false;
      if (count > maxFingers) {
        maxFingers = count;
      }
      if (cancelDragReleaseTimer() || isDoubleTapDrag) {
        isDoubleTapDrag = false;
        send({ t: "mu", b: "left" });
      }
      if (count === 2) {
        twoFingerMode = null;
        pinchStepAccum = 0;
        twoStartCx = (padTouches[0].clientX + padTouches[1].clientX) / 2;
        twoStartCy = (padTouches[0].clientY + padTouches[1].clientY) / 2;
        twoStartDist = distance(padTouches[0], padTouches[1]);
      } else if (count === 3) {
        threeFingerDx = 0;
        threeFingerDy = 0;
        threeFingerFired = false;
      }
    }

    syncPrevTouches(padTouches);
  }, { passive: false });

  pad.addEventListener("touchmove", (e) => {
    e.preventDefault();
    const padTouches = e.targetTouches;
    const count = padTouches.length;

    if (count === 1 && maxFingers === 1) {
      const t = padTouches[0];
      const prev = prevTouches.get(t.identifier);
      if (prev) {
        const rawDx = t.clientX - prev.x;
        const rawDy = t.clientY - prev.y;
        const dist = Math.hypot(rawDx, rawDy);
        totalMove += dist;

        if (pendingDoubleTap && totalMove > 6) {
          pendingDoubleTap = false;
          isDoubleTapDrag = true;
          send({ t: "md", b: "left" });
          showBadge("Перетаскивание");
        }

        if (isEdgeScroll) {
          const dir = settings.naturalScroll ? 1 : -1;
          const sdy = rawDy * settings.scrollSpeed * 10.0 * dir;
          if (Math.abs(sdy) > 0.2) {
            queueScroll(0, sdy);
          }
        } else {
          const gain = settings.accel
            ? 1 + Math.min(dist * 0.045, 2.2)
            : 1;
          const dx = rawDx * settings.sensitivity * gain;
          const dy = rawDy * settings.sensitivity * gain;

          if (Math.abs(dx) > 0.01 || Math.abs(dy) > 0.01) {
            queueMove(dx, dy);
          }
        }
      }
    } else if (count === 2 && maxFingers === 2) {
      const t0 = padTouches[0];
      const t1 = padTouches[1];
      const p0 = prevTouches.get(t0.identifier);
      const p1 = prevTouches.get(t1.identifier);

      if (p0 && p1) {
        const curCx = (t0.clientX + t1.clientX) / 2;
        const curCy = (t0.clientY + t1.clientY) / 2;
        const prevCx = (p0.x + p1.x) / 2;
        const prevCy = (p0.y + p1.y) / 2;

        const dcx = curCx - prevCx;
        const dcy = curCy - prevCy;
        totalMove += Math.hypot(dcx, dcy);

        const prevDist = Math.hypot(p0.x - p1.x, p0.y - p1.y);
        const curDist = distance(t0, t1);
        const ddist = curDist - prevDist;

        if (twoFingerMode === null) {
          const netPinch = Math.abs(curDist - twoStartDist);
          const netMove = Math.hypot(curCx - twoStartCx, curCy - twoStartCy);
          if (netPinch > 14 && netPinch >= netMove) {
            twoFingerMode = "pinch";
            pinchStepAccum = curDist - twoStartDist;
            showBadge("Масштаб");
          } else if (netMove > 10) {
            twoFingerMode = "scroll";
          }
        }

        if (twoFingerMode === "pinch") {
          pinchStepAccum += ddist;
          const stepPx = 18;
          while (Math.abs(pinchStepAccum) >= stepPx) {
            const dirSign = pinchStepAccum > 0 ? 1 : -1;
            send({ t: "z", d: dirSign * 120 });
            pinchStepAccum -= dirSign * stepPx;
          }
        } else if (twoFingerMode === "scroll") {
          const dir = settings.naturalScroll ? 1 : -1;
          const speed = Math.hypot(dcx, dcy);
          const scrollBoost = 1 + Math.min(speed * 0.03, 1.5);
          const factor = settings.scrollSpeed * 10.0 * scrollBoost * dir;
          const sdx = -dcx * factor;
          const sdy = dcy * factor;
          if (Math.abs(sdx) > 0.2 || Math.abs(sdy) > 0.2) {
            queueScroll(sdx, sdy);
          }
        }
      }
    } else if (count === 3 && !threeFingerFired) {
      let sumDx = 0;
      let sumDy = 0;
      let matched = 0;
      for (let i = 0; i < 3; i++) {
        const t = padTouches[i];
        const p = prevTouches.get(t.identifier);
        if (p) {
          sumDx += t.clientX - p.x;
          sumDy += t.clientY - p.y;
          matched++;
        }
      }
      if (matched > 0) {
        threeFingerDx += sumDx / matched;
        threeFingerDy += sumDy / matched;

        if (Math.hypot(threeFingerDx, threeFingerDy) > 32) {
          threeFingerFired = true;
          haptic(18);
          if (Math.abs(threeFingerDx) > Math.abs(threeFingerDy)) {
            if (threeFingerDx > 0) {
              send({ t: "g", n: "alt_tab" });
              showBadge("Окно →");
            } else {
              send({ t: "g", n: "alt_shift_tab" });
              showBadge("← Окно");
            }
          } else if (threeFingerDy < 0) {
            send({ t: "g", n: "task_view" });
            showBadge("Все окна (Win+Tab)");
          } else {
            send({ t: "g", n: "show_desktop" });
            showBadge("Свернуть окна (Win+D)");
          }
        }
      }
    }

    syncPrevTouches(padTouches);
  }, { passive: false });

  pad.addEventListener("touchend", (e) => {
    e.preventDefault();
    const padTouches = e.targetTouches;
    const remaining = padTouches.length;

    if (remaining === 0) {
      const duration = performance.now() - gestureStartTime;

      if (isDoubleTapDrag) {
        // Keep left button held for 320ms so user can reposition finger and continue dragging
        isDoubleTapDrag = false;
        cancelDragReleaseTimer();
        dragReleaseTimer = setTimeout(() => {
          dragReleaseTimer = null;
          send({ t: "mu", b: "left" });
        }, 320);
      } else if (duration < 300 && totalMove < (maxFingers === 2 ? 28 : 20)) {
        if (maxFingers === 1) {
          if (!dragLocked) {
            send({ t: "c", b: "left", d: false });
            lastTapTime = pendingDoubleTap ? 0 : performance.now();
            haptic(10);
          }
        } else if (maxFingers === 2) {
          send({ t: "c", b: "right", d: false });
          haptic(14);
          showBadge("ПКМ");
        } else if (maxFingers === 3) {
          send({ t: "c", b: "middle", d: false });
          haptic(16);
          showBadge("СКМ");
        }
      }
      isEdgeScroll = false;
    }

    syncPrevTouches(padTouches);
  }, { passive: false });

  pad.addEventListener("touchcancel", (e) => {
    e.preventDefault();
    if (cancelDragReleaseTimer() || isDoubleTapDrag) {
      isDoubleTapDrag = false;
      send({ t: "mu", b: "left" });
    }
    syncPrevTouches(e.targetTouches);
  }, { passive: false });

  // --- Keep phone screen awake while touchpad is open ---
  let wakeLock = null;
  async function requestWakeLock() {
    if (!("wakeLock" in navigator)) return;
    try {
      wakeLock = await navigator.wakeLock.request("screen");
    } catch (_) {}
  }

  function resetTouchState() {
    if (isDoubleTapDrag) {
      isDoubleTapDrag = false;
      send({ t: "mu", b: "left" });
    }
    isEdgeScroll = false;
    prevTouches.clear();
    pendingMoveDx = 0;
    pendingMoveDy = 0;
    pendingScrollDx = 0;
    pendingScrollDy = 0;
  }

  let healthCheckTimer = null;
  function ensureConnected() {
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      connect();
      return;
    }
    const probeStarted = performance.now();
    send({ t: "ping", ts: probeStarted });
    clearTimeout(healthCheckTimer);
    healthCheckTimer = setTimeout(() => {
      if (lastPongAt < probeStarted) {
        connect();
      }
    }, 800);
  }

  requestWakeLock();
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      resetTouchState();
      requestWakeLock();
      ensureConnected();
    } else {
      resetTouchState();
    }
  });
  window.addEventListener("focus", ensureConnected);
  window.addEventListener("pageshow", () => {
    resetTouchState();
    requestWakeLock();
    ensureConnected();
  });
  window.addEventListener("pagehide", resetTouchState);

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
})();
