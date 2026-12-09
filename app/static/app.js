(() => {
  "use strict";

  const pad = document.getElementById("pad");
  const statusDot = document.getElementById("statusDot");
  const statusText = document.getElementById("statusText");
  const gestureBadge = document.getElementById("gestureBadge");
  const dragLockBtn = document.getElementById("dragLockBtn");
  const keyboardBtn = document.getElementById("keyboardBtn");
  const keyboardBar = document.getElementById("keyboardBar");
  const textBar = document.getElementById("textBar");
  const typedPreview = document.getElementById("typedPreview");
  const voiceInputBtn = document.getElementById("voiceInputBtn");
  const switchKbdModeBtn = document.getElementById("switchKbdModeBtn");
  const textSendEnterBtn = document.getElementById("textSendEnterBtn");
  const textBarCloseBtn = document.getElementById("textBarCloseBtn");
  const kbdChoiceModal = document.getElementById("kbdChoiceModal");
  const closeKbdChoiceBtn = document.getElementById("closeKbdChoiceBtn");
  const chooseSiteKbdBtn = document.getElementById("chooseSiteKbdBtn");
  const choosePhoneKbdBtn = document.getElementById("choosePhoneKbdBtn");
  const chooseVoiceKbdBtn = document.getElementById("chooseVoiceKbdBtn");
  const buttonsRow = document.querySelector(".buttons-row");
  const screenBtn = document.getElementById("screenBtn");
  const screenView = document.getElementById("screenView");
  const screenVideo = document.getElementById("screenVideo");
  const screenImage = document.getElementById("screenImage");
  const screenMessage = document.getElementById("screenMessage");
  const screenHint = document.getElementById("screenHint");
  const screenScrollModeBtn = document.getElementById("screenScrollModeBtn");
  const fullscreenBtn = document.getElementById("fullscreenBtn");
  const settingsBtn = document.getElementById("settingsBtn");
  const settingsModal = document.getElementById("settingsModal");
  const closeSettingsBtn = document.getElementById("closeSettingsBtn");
  const reconnectBtn = document.getElementById("reconnectBtn");
  const leftBtn = document.getElementById("leftBtn");
  const middleBtn = document.getElementById("middleBtn");
  const rightBtn = document.getElementById("rightBtn");
  const themeColorMeta = document.getElementById("themeColorMeta");
  const zenControls = document.getElementById("zenControls");
  const zenFab = document.getElementById("zenFab");
  const zenMenu = document.getElementById("zenMenu");
  const zenDragItem = document.getElementById("zenDragItem");
  const zenScreenItem = document.getElementById("zenScreenItem");
  const zenFullItem = document.getElementById("zenFullItem");
  const zenStatusDot = document.getElementById("zenStatusDot");
  const padSplitLeft = document.getElementById("padSplitLeft");
  const padSplitRight = document.getElementById("padSplitRight");
  const quickBar = document.getElementById("quickBar");
  const layoutGrid = document.getElementById("layoutGrid");
  const themeGrid = document.getElementById("themeGrid");

  const sensRange = document.getElementById("sensRange");
  const sensVal = document.getElementById("sensVal");
  const scrollRange = document.getElementById("scrollRange");
  const scrollVal = document.getElementById("scrollVal");
  const accelToggle = document.getElementById("accelToggle");
  const naturalScrollToggle = document.getElementById("naturalScrollToggle");
  const vibrateToggle = document.getElementById("vibrateToggle");
  const threeFingerSelect = document.getElementById("threeFingerSelect");
  const screenQualitySelect = document.getElementById("screenQualitySelect");
  const buttonsStyleSelect = document.getElementById("buttonsStyleSelect");
  const showMiddleBtnRow = document.getElementById("showMiddleBtnRow");
  const showMiddleBtnToggle = document.getElementById("showMiddleBtnToggle");
  const clickZoneRow = document.getElementById("clickZoneRow");
  const clickZoneSelect = document.getElementById("clickZoneSelect");
  const bottomZoneItem = document.getElementById("bottomZoneItem");
  const bottomZoneRange = document.getElementById("bottomZoneRange");
  const bottomZoneVal = document.getElementById("bottomZoneVal");
  const defaultKbdSelect = document.getElementById("defaultKbdSelect");
  const voiceLangSelect = document.getElementById("voiceLangSelect");
  const showVoiceFabToggle = document.getElementById("showVoiceFabToggle");
  const voiceAssistFab = document.getElementById("voiceAssistFab");
  const voicePanel = document.getElementById("voicePanel");
  const voiceLangCycleBtn = document.getElementById("voiceLangCycleBtn");
  const closeVoicePanelBtn = document.getElementById("closeVoicePanelBtn");
  const voiceBigMicBtn = document.getElementById("voiceBigMicBtn");
  const voiceStatusLabel = document.getElementById("voiceStatusLabel");
  const voiceTranscriptInput = document.getElementById("voiceTranscriptInput");
  const voiceBackspaceBtn = document.getElementById("voiceBackspaceBtn");
  const voiceEnterBtn = document.getElementById("voiceEnterBtn");
  const voiceClearBtn = document.getElementById("voiceClearBtn");

  const STORAGE_KEY = "phone_touchpad_settings_v1";
  const VALID_LAYOUTS = new Set(["zen", "classic", "top-buttons"]);
  const VALID_BUTTON_STYLES = new Set(["cutout", "in-pad", "in-pad-visible", "off"]);
  const VALID_CLICK_ZONES = new Set(["bottom", "full"]);
  const VALID_SCREEN_QUALITIES = new Set(["smooth", "balanced", "sharp"]);
  const SCREEN_QUALITY_PARAMS = {
    smooth: { w: 1280, q: 76 },
    balanced: { w: 1600, q: 84 },
    sharp: { w: 1920, q: 92 },
  };
  const VALID_DEFAULT_KBDS = new Set(["ask", "site", "phone", "voice"]);
  const VOICE_LANGS = ["ru-RU", "en-US", "kk-KZ"];
  const VOICE_LANG_LABELS = { "ru-RU": "RU", "en-US": "EN", "kk-KZ": "KZ" };
  const THEME_COLORS = {
    dark: "#0d1117",
    amoled: "#000000",
    mac: "#e5e7eb",
    cyber: "#070b18",
  };
  const settings = {
    sensitivity: 1.6,
    scrollSpeed: 1.2,
    accel: true,
    naturalScroll: true,
    vibrate: true,
    threeFingerAction: "windows",
    screenQuality: "balanced",
    layout: "classic",
    theme: "dark",
    buttonsStyle: "cutout",
    showMiddleBtn: false,
    clickZoneMode: "bottom",
    bottomZoneHeight: 28,
    defaultKbd: "ask",
    voiceLang: "ru-RU",
    showVoiceFab: false,
  };

  function applyAppearance() {
    const layout = VALID_LAYOUTS.has(settings.layout) ? settings.layout : "classic";
    const theme = Object.prototype.hasOwnProperty.call(THEME_COLORS, settings.theme)
      ? settings.theme
      : "dark";
    const buttonsStyle = VALID_BUTTON_STYLES.has(settings.buttonsStyle)
      ? settings.buttonsStyle
      : (layout === "zen" ? "in-pad" : "cutout");
    const clickZoneMode = VALID_CLICK_ZONES.has(settings.clickZoneMode)
      ? settings.clickZoneMode
      : "bottom";
    const rawZoneHeight = Number(settings.bottomZoneHeight);
    const bottomZoneHeight = Number.isFinite(rawZoneHeight)
      ? Math.min(50, Math.max(15, Math.round(rawZoneHeight)))
      : 28;
    const defaultKbd = VALID_DEFAULT_KBDS.has(settings.defaultKbd) ? settings.defaultKbd : "ask";
    const voiceLang = VOICE_LANGS.includes(settings.voiceLang) ? settings.voiceLang : "ru-RU";
    const showVoiceFab = Boolean(settings.showVoiceFab);
    const showMiddleBtn = Boolean(settings.showMiddleBtn);
    const screenQuality = VALID_SCREEN_QUALITIES.has(settings.screenQuality) ? settings.screenQuality : "sharp";
    const usesInPadZones = buttonsStyle === "in-pad" || buttonsStyle === "in-pad-visible";

    settings.layout = layout;
    settings.theme = theme;
    settings.buttonsStyle = buttonsStyle;
    settings.showMiddleBtn = showMiddleBtn;
    settings.screenQuality = screenQuality;
    settings.clickZoneMode = clickZoneMode;
    settings.bottomZoneHeight = bottomZoneHeight;
    settings.defaultKbd = defaultKbd;
    settings.voiceLang = voiceLang;
    settings.showVoiceFab = showVoiceFab;

    document.body.dataset.layout = layout;
    document.body.dataset.theme = theme;
    document.body.dataset.buttonsStyle = buttonsStyle;
    document.body.dataset.clickZone = clickZoneMode;
    document.body.style.setProperty("--click-zone-height", `${bottomZoneHeight}%`);
    document.body.classList.toggle("has-voice-fab", showVoiceFab);
    document.body.classList.toggle("show-middle-btn", showMiddleBtn);

    if (themeColorMeta) {
      themeColorMeta.setAttribute("content", THEME_COLORS[theme]);
    }
    if (buttonsStyleSelect) {
      buttonsStyleSelect.value = buttonsStyle;
    }
    if (showMiddleBtnToggle) {
      showMiddleBtnToggle.checked = showMiddleBtn;
    }
    if (showMiddleBtnRow) {
      showMiddleBtnRow.classList.toggle("hidden", buttonsStyle !== "cutout");
    }
    if (clickZoneSelect) {
      clickZoneSelect.value = clickZoneMode;
    }
    if (clickZoneRow) {
      clickZoneRow.classList.toggle("hidden", !usesInPadZones);
    }
    if (bottomZoneRange) {
      bottomZoneRange.value = String(bottomZoneHeight);
    }
    if (bottomZoneVal) {
      bottomZoneVal.textContent = `${bottomZoneHeight}%`;
    }
    if (bottomZoneItem) {
      bottomZoneItem.classList.toggle("hidden", !usesInPadZones || clickZoneMode !== "bottom");
    }
    if (defaultKbdSelect) {
      defaultKbdSelect.value = defaultKbd;
    }
    if (voiceLangSelect) {
      voiceLangSelect.value = voiceLang;
    }
    if (voiceLangCycleBtn) {
      voiceLangCycleBtn.textContent = VOICE_LANG_LABELS[voiceLang] || "RU";
    }
    if (showVoiceFabToggle) {
      showVoiceFabToggle.checked = showVoiceFab;
    }
    if (voiceAssistFab) {
      voiceAssistFab.classList.toggle("hidden", !showVoiceFab);
    }
    if (layoutGrid) {
      layoutGrid.querySelectorAll("[data-layout]").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.layout === layout);
      });
    }
    if (themeGrid) {
      themeGrid.querySelectorAll("[data-theme]").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.theme === theme);
      });
    }
    closeZenMenu();
  }

  function loadSettings() {
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      Object.assign(settings, saved);
    } catch (_) {}
    if (settings.layout === "clean") {
      settings.layout = "zen";
      if (!saved.buttonsStyle) settings.buttonsStyle = "in-pad";
    } else if (settings.layout === "split") {
      settings.layout = "zen";
      if (!saved.buttonsStyle) settings.buttonsStyle = "in-pad-visible";
    } else if (settings.layout === "pro") {
      settings.layout = "classic";
    }
    if (saved.clickZoneMode === "off") {
      settings.buttonsStyle = "off";
      settings.clickZoneMode = "bottom";
    } else if (!saved.buttonsStyle) {
      if (saved.showSplitOverlay) {
        settings.buttonsStyle = "in-pad-visible";
      } else {
        settings.buttonsStyle = settings.layout === "zen" ? "in-pad" : "cutout";
      }
    }
    delete settings.showSplitOverlay;
    sensRange.value = String(settings.sensitivity);
    sensVal.textContent = Number(settings.sensitivity).toFixed(1);
    scrollRange.value = String(settings.scrollSpeed);
    scrollVal.textContent = Number(settings.scrollSpeed).toFixed(1);
    accelToggle.checked = Boolean(settings.accel);
    naturalScrollToggle.checked = Boolean(settings.naturalScroll);
    vibrateToggle.checked = Boolean(settings.vibrate);
    if (threeFingerSelect) {
      threeFingerSelect.value = settings.threeFingerAction || "windows";
    }
    if (screenQualitySelect) {
      screenQualitySelect.value = VALID_SCREEN_QUALITIES.has(settings.screenQuality) ? settings.screenQuality : "sharp";
    }
    applyAppearance();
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

  if (threeFingerSelect) {
    threeFingerSelect.addEventListener("change", () => {
      settings.threeFingerAction = threeFingerSelect.value;
      saveSettings();
    });
  }

  if (screenQualitySelect) {
    screenQualitySelect.addEventListener("change", () => {
      settings.screenQuality = screenQualitySelect.value;
      saveSettings();
      if (screenPc) {
        startScreenStream();
      } else if (screenWs && screenWs.readyState === WebSocket.OPEN) {
        const sq = SCREEN_QUALITY_PARAMS[settings.screenQuality] || SCREEN_QUALITY_PARAMS.balanced;
        screenWs.send(JSON.stringify({ w: sq.w, q: sq.q }));
      }
    });
  }

  if (buttonsStyleSelect) {
    buttonsStyleSelect.addEventListener("change", () => {
      settings.buttonsStyle = buttonsStyleSelect.value;
      applyAppearance();
      saveSettings();
    });
  }

  if (showMiddleBtnToggle) {
    showMiddleBtnToggle.addEventListener("change", () => {
      settings.showMiddleBtn = showMiddleBtnToggle.checked;
      applyAppearance();
      saveSettings();
    });
  }

  if (clickZoneSelect) {
    clickZoneSelect.addEventListener("change", () => {
      settings.clickZoneMode = clickZoneSelect.value;
      applyAppearance();
      saveSettings();
    });
  }

  if (bottomZoneRange) {
    bottomZoneRange.addEventListener("input", () => {
      settings.bottomZoneHeight = parseInt(bottomZoneRange.value, 10);
      applyAppearance();
      saveSettings();
    });
  }

  if (defaultKbdSelect) {
    defaultKbdSelect.addEventListener("change", () => {
      settings.defaultKbd = defaultKbdSelect.value;
      applyAppearance();
      saveSettings();
    });
  }

  if (voiceLangSelect) {
    voiceLangSelect.addEventListener("change", () => {
      settings.voiceLang = voiceLangSelect.value;
      applyAppearance();
      saveSettings();
    });
  }

  if (showVoiceFabToggle) {
    showVoiceFabToggle.addEventListener("change", () => {
      settings.showVoiceFab = showVoiceFabToggle.checked;
      applyAppearance();
      saveSettings();
    });
  }

  if (layoutGrid) {
    layoutGrid.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-layout]");
      if (!btn) return;
      settings.layout = btn.dataset.layout;
      settings.buttonsStyle = settings.layout === "zen" ? "in-pad" : "cutout";
      applyAppearance();
      saveSettings();
      haptic(10);
      if (settings.layout === "zen") {
        showBadge("Весь экран: меню ⚙ в углу");
      }
    });
  }

  if (themeGrid) {
    themeGrid.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-theme]");
      if (!btn) return;
      settings.theme = btn.dataset.theme;
      applyAppearance();
      saveSettings();
      haptic(10);
    });
  }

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
  let healthCheckTimer = null;
  let stopActiveKeyRepeat = null;
  let stopActiveVoice = null;
  let activeKbdMode = null; // null | "site" | "phone"
  let openSiteKeyboard = null;
  let openPhoneKeyboard = null;
  let openVoicePanel = null;
  let closeVoicePanel = null;
  let closeKeyboardMode = null;
  let openKbdChooser = null;
  let closeKbdChooser = null;

  function setStatus(state, text) {
    statusDot.className = "status-dot " + state;
    statusText.textContent = text;
    if (zenStatusDot) {
      zenStatusDot.className = "status-dot " + state;
    }
  }

  let pendingMoveDx = 0;
  let pendingMoveDy = 0;
  let pendingScrollDx = 0;
  let pendingScrollDy = 0;
  let flushScheduled = false;
  let lastLeftMouseDownAt = 0;
  let movedSinceLeftDown = Infinity;

  function round2(value) {
    return Math.round(value * 100) / 100;
  }

  function scheduleFlush() {
    if (!flushScheduled) {
      flushScheduled = true;
      requestAnimationFrame(flushMotion);
    }
  }

  function flushMotion() {
    flushScheduled = false;
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    if (ws.bufferedAmount > 4096) {
      if (
        Math.abs(pendingMoveDx) > 0.01 ||
        Math.abs(pendingMoveDy) > 0.01 ||
        Math.abs(pendingScrollDx) > 0.2 ||
        Math.abs(pendingScrollDy) > 0.2
      ) {
        scheduleFlush();
      }
      return;
    }
    if (Math.abs(pendingMoveDx) > 0.01 || Math.abs(pendingMoveDy) > 0.01) {
      const dx = round2(pendingMoveDx);
      const dy = round2(pendingMoveDy);
      ws.send(JSON.stringify({ t: "m", dx, dy }));
      movedSinceLeftDown += Math.hypot(dx, dy);
      pendingMoveDx = 0;
      pendingMoveDy = 0;
    }
    if (Math.abs(pendingScrollDx) > 0.2 || Math.abs(pendingScrollDy) > 0.2) {
      ws.send(JSON.stringify({ t: "s", dx: round2(pendingScrollDx), dy: round2(pendingScrollDy) }));
      pendingScrollDx = 0;
      pendingScrollDy = 0;
    }
  }

  const DISCRETE_FLUSH_TYPES = new Set(["c", "md", "mu", "g", "z"]);

  function send(payload) {
    if (ws && ws.readyState === WebSocket.OPEN) {
      if (payload && DISCRETE_FLUSH_TYPES.has(payload.t)) {
        flushMotion();
      }
      ws.send(JSON.stringify(payload));
      if (payload && (payload.t === "c" || payload.t === "md") && (payload.b || "left") === "left") {
        lastLeftMouseDownAt = performance.now();
        movedSinceLeftDown = 0;
      }
    }
  }

  function getWsUrl() {
    if (location.hostname.endsWith("github.io")) return null;
    const proto = location.protocol === "https:" ? "wss:" : "ws:";
    return `${proto}//${location.host}/ws`;
  }

  // --- Drag Lock, Left Button & Tap State (shared with WebSocket lifecycle) ---
  let dragLocked = false;
  let pendingDragDownTimer = null;
  let lastDragToggleAt = 0;
  const physicalButtonsHeld = new Set();
  let windowsLeftHeld = false;
  let activeDragTouchId = null;
  let pendingSingleTapTimer = null;
  let pendingSingleTapPayload = null;
  let doubleTapHoldTimer = null;
  let primaryTouchId = null;
  let twoFingerDragUsed = false;
  let isDoubleTapDrag = false;
  let isTwoFingerDrag = false;

  function isExternalLeftHeld() {
    return dragLocked || physicalButtonsHeld.has("left");
  }

  function isAnyLeftDragHeld() {
    return isExternalLeftHeld() || isDoubleTapDrag || isTwoFingerDrag;
  }

  function cancelPendingDragDown() {
    if (pendingDragDownTimer !== null) {
      clearTimeout(pendingDragDownTimer);
      pendingDragDownTimer = null;
    }
  }

  function cancelPendingSingleTap() {
    if (pendingSingleTapTimer !== null) {
      clearTimeout(pendingSingleTapTimer);
      pendingSingleTapTimer = null;
      pendingSingleTapPayload = null;
    }
  }

  function flushPendingSingleTap() {
    if (pendingSingleTapTimer !== null) {
      clearTimeout(pendingSingleTapTimer);
      pendingSingleTapTimer = null;
      const payload = pendingSingleTapPayload;
      pendingSingleTapPayload = null;
      if (payload) {
        send({ t: "c", b: "left", d: false });
        haptic(10);
        if (payload.flashLeft) {
          flashSplitHalf("left");
        }
        spawnPadRipple(payload.x, payload.y);
      }
    }
  }

  function cancelDoubleTapHold() {
    if (doubleTapHoldTimer !== null) {
      clearTimeout(doubleTapHoldTimer);
      doubleTapHoldTimer = null;
    }
  }

  function syncLeftButtonState() {
    const shouldHold =
      (dragLocked && pendingDragDownTimer === null) ||
      physicalButtonsHeld.has("left") ||
      isDoubleTapDrag ||
      isTwoFingerDrag;
    if (shouldHold && !windowsLeftHeld) {
      windowsLeftHeld = true;
      send({ t: "md", b: "left" });
    } else if (!shouldHold && windowsLeftHeld) {
      windowsLeftHeld = false;
      send({ t: "mu", b: "left" });
    }
  }

  let lastPongAt = 0;

  function connect() {
    clearTimeout(reconnectTimer);
    clearTimeout(healthCheckTimer);
    clearInterval(pingInterval);
    if (ws) {
      const staleSocket = ws;
      ws = null;
      staleSocket.onopen = null;
      staleSocket.onmessage = null;
      staleSocket.onclose = null;
      staleSocket.onerror = null;
      try { staleSocket.close(); } catch (_) {}
    }

    setStatus("", "Подключение...");
    const url = getWsUrl();
    if (!url) {
      setStatus("disconnected", "Откройте адрес с компьютера");
      return;
    }
    const socket = new WebSocket(url);
    ws = socket;

    socket.onopen = () => {
      if (ws !== socket) return;
      lastPongAt = performance.now();
      setStatus("connected", "Подключено");
      send({ t: "ping", ts: performance.now() });
      windowsLeftHeld = false;
      if (dragLocked && pendingDragDownTimer === null) {
        syncLeftButtonState();
      }
      if (screenViewOpen) {
        requestNativeTouch();
      }
      pingInterval = setInterval(() => {
        if (ws !== socket) return;
        if (performance.now() - lastPongAt > 8000) {
          connect();
          return;
        }
        send({ t: "ping", ts: performance.now() });
      }, 3000);
    };

    socket.onmessage = (event) => {
      if (ws !== socket) return;
      try {
        const msg = JSON.parse(event.data);
        if (msg.t === "pong" && typeof msg.ts === "number") {
          lastPongAt = performance.now();
          clearTimeout(healthCheckTimer);
          const rtt = Math.max(1, Math.round(lastPongAt - msg.ts));
          setStatus("connected", `Подключено • ${rtt} мс`);
        } else if (msg.t === "error") {
          clearInterval(screenTouchHeartbeat);
          screenTouchHeartbeat = null;
          screenPointers.clear();
          if (touchMoveRafId !== null) {
            cancelAnimationFrame(touchMoveRafId);
            touchMoveRafId = null;
          }
          pendingTouchMoves.clear();
          if (msg.source === "ti" || !nativeTouchReady) {
            nativeTouchReady = false;
            screenMouseFallback = true;
            clearTimeout(screenTouchInitTimer);
            showScreenHint("Режим курсора экрана (касания и перетаскивание)", false, 2800);
          } else {
            console.warn("Windows rejected touch frame, ready for next contact:", msg.message);
          }
        } else if (msg.t === "touch_ready") {
          nativeTouchReady = true;
          screenMouseFallback = false;
          clearTimeout(screenTouchInitTimer);
          showScreenHint("Сенсорный экран Windows активен", false, 2400);
        }
      } catch (_) {}
    };

    socket.onclose = () => {
      if (ws !== socket) return;
      clearInterval(pingInterval);
      clearTimeout(healthCheckTimer);
      clearTimeout(screenTouchInitTimer);
      nativeTouchReady = false;
      windowsLeftHeld = false;
      setStatus("disconnected", "Отключено");
      reconnectTimer = setTimeout(connect, 1200);
    };

    socket.onerror = () => {
      if (ws !== socket) return;
      try { socket.close(); } catch (_) {}
    };
  }

  connect();

  // --- Drag Lock & Physical Mouse Buttons ---
  function setDragLock(nextState) {
    if (dragLocked === nextState) return;
    cancelPendingSingleTap();
    cancelPendingDragDown();
    dragLocked = nextState;
    dragLockBtn.classList.toggle("active", dragLocked);
    if (zenDragItem) {
      zenDragItem.classList.toggle("active", dragLocked);
    }
    if (dragLocked) {
      const elapsed = performance.now() - lastLeftMouseDownAt;
      if (!windowsLeftHeld && elapsed < 560 && movedSinceLeftDown < 8) {
        pendingDragDownTimer = setTimeout(() => {
          pendingDragDownTimer = null;
          if (dragLocked) syncLeftButtonState();
        }, Math.ceil(560 - elapsed));
      } else {
        syncLeftButtonState();
      }
    } else {
      activeDragTouchId = null;
      syncLeftButtonState();
    }
    haptic(15);
    showBadge(dragLocked ? "Drag Lock: ВКЛ" : "Drag Lock: ВЫКЛ");
  }

  dragLockBtn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    const now = performance.now();
    if (now - lastDragToggleAt < 140) return;
    lastDragToggleAt = now;
    setDragLock(!dragLocked);
  });

  function bindMouseButton(el, buttonName) {
    let activePointerId = null;

    el.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      if (activePointerId !== null) return;
      activePointerId = e.pointerId;
      try {
        el.setPointerCapture(e.pointerId);
      } catch (_) {}
      el.classList.add("pressed");
      if (buttonName === "left") {
        cancelPendingSingleTap();
        physicalButtonsHeld.add("left");
        syncLeftButtonState();
      } else {
        physicalButtonsHeld.add(buttonName);
        send({ t: "md", b: buttonName });
      }
      haptic(10);
    });

    const release = (e) => {
      if (activePointerId !== e.pointerId) return;
      activePointerId = null;
      el.classList.remove("pressed");
      if (buttonName === "left") {
        physicalButtonsHeld.delete("left");
        syncLeftButtonState();
      } else {
        physicalButtonsHeld.delete(buttonName);
        send({ t: "mu", b: buttonName });
      }
    };

    el.addEventListener("pointerup", release);
    el.addEventListener("pointercancel", release);
    el.addEventListener("lostpointercapture", release);
  }

  bindMouseButton(leftBtn, "left");
  if (middleBtn) bindMouseButton(middleBtn, "middle");
  bindMouseButton(rightBtn, "right");

  if (quickBar) {
    quickBar.addEventListener("pointerdown", (e) => {
      const btn = e.target.closest(".quick-btn");
      if (!btn) return;
      e.preventDefault();
      const gesture = btn.dataset.gesture;
      const combo = btn.dataset.combo;
      if (gesture) {
        send({ t: "g", n: gesture });
        haptic(10);
      } else if (combo) {
        const parts = combo.split("+");
        const key = parts.pop();
        send({ t: "combo", m: parts, k: key });
        haptic(10);
        showBadge(btn.textContent.trim());
      }
    });
  }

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
    let prevNativeValue = "";
    let siteCaretPos = 0;

    function syncSiteCaretToInput() {
      if (!typedPreview) return;
      siteCaretPos = Math.max(0, Math.min(typedText.length, siteCaretPos));
      if (activeKbdMode === "site") {
        try {
          typedPreview.setSelectionRange(siteCaretPos, siteCaretPos);
        } catch (_) {}
      }
      if (siteCaretPos >= typedText.length) {
        typedPreview.scrollLeft = typedPreview.scrollWidth;
      }
    }

    function updateTypedPreview(action, value = "") {
      siteCaretPos = Math.max(0, Math.min(typedText.length, siteCaretPos));
      if (action === "text") {
        typedText = typedText.slice(0, siteCaretPos) + value + typedText.slice(siteCaretPos);
        siteCaretPos += value.length;
      } else if (action === "space") {
        typedText = typedText.slice(0, siteCaretPos) + " " + typedText.slice(siteCaretPos);
        siteCaretPos += 1;
      } else if (action === "backspace") {
        if (siteCaretPos > 0) {
          typedText = typedText.slice(0, siteCaretPos - 1) + typedText.slice(siteCaretPos);
          siteCaretPos -= 1;
        }
      } else if (action === "delete") {
        if (siteCaretPos < typedText.length) {
          typedText = typedText.slice(0, siteCaretPos) + typedText.slice(siteCaretPos + 1);
        }
      } else if (action === "left") {
        siteCaretPos = Math.max(0, siteCaretPos - 1);
      } else if (action === "right") {
        siteCaretPos = Math.min(typedText.length, siteCaretPos + 1);
      } else if (action === "home") {
        siteCaretPos = 0;
      } else if (action === "end") {
        siteCaretPos = typedText.length;
      } else if (action === "clear" || action === "enter" || action === "escape") {
        typedText = "";
        siteCaretPos = 0;
      }
      prevNativeValue = typedText;
      if (typedPreview) {
        typedPreview.value = typedText;
        syncSiteCaretToInput();
      }
    }

    if (typedPreview) {
      const syncNativeDiff = (nextValue) => {
        let common = 0;
        const minLen = Math.min(prevNativeValue.length, nextValue.length);
        while (common < minLen && prevNativeValue[common] === nextValue[common]) {
          common++;
        }
        const deleted = prevNativeValue.length - common;
        for (let i = 0; i < deleted; i++) {
          send({ t: "key", k: "backspace" });
        }
        const added = nextValue.slice(common);
        if (added) {
          send({ t: "text", v: added });
        }
        prevNativeValue = nextValue;
        typedText = nextValue;
        siteCaretPos = typedText.length;
      };

      const syncLaptopCaretFromPreview = () => {
        if (activeKbdMode !== "site") return;
        const rawPos = typeof typedPreview.selectionStart === "number" ? typedPreview.selectionStart : typedText.length;
        const nextPos = Math.max(0, Math.min(typedText.length, rawPos));
        const delta = nextPos - siteCaretPos;
        if (delta < 0) {
          for (let i = 0; i < -delta; i++) {
            send({ t: "key", k: "left" });
          }
        } else if (delta > 0) {
          for (let i = 0; i < delta; i++) {
            send({ t: "key", k: "right" });
          }
        }
        siteCaretPos = nextPos;
      };

      typedPreview.addEventListener("pointerup", () => {
        if (activeKbdMode === "site") {
          requestAnimationFrame(syncLaptopCaretFromPreview);
        }
      });

      typedPreview.addEventListener("click", () => {
        if (activeKbdMode === "site") {
          requestAnimationFrame(syncLaptopCaretFromPreview);
        }
      });

      typedPreview.addEventListener("input", (e) => {
        if (activeKbdMode === "site") {
          typedPreview.value = typedText;
          syncSiteCaretToInput();
          return;
        }
        if (e.isComposing) return;
        syncNativeDiff(typedPreview.value);
      });

      typedPreview.addEventListener("compositionend", () => {
        syncNativeDiff(typedPreview.value);
      });

      typedPreview.addEventListener("beforeinput", (e) => {
        if (e.inputType === "deleteContentBackward" && typedPreview.value === "") {
          e.preventDefault();
          send({ t: "key", k: "backspace" });
        } else if (e.inputType === "insertLineBreak") {
          e.preventDefault();
          send({ t: "key", k: "enter" });
          updateTypedPreview("clear");
        }
      });

      typedPreview.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          send({ t: "key", k: "enter" });
          updateTypedPreview("clear");
        } else if (e.key === "Backspace" && typedPreview.value === "") {
          send({ t: "key", k: "backspace" });
        }
      });
    }

    function stopKeyRepeat() {
      clearTimeout(repeatDelayTimer);
      clearInterval(repeatTickTimer);
      repeatDelayTimer = null;
      repeatTickTimer = null;
    }

    stopActiveKeyRepeat = stopKeyRepeat;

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
          { label: "📱", action: "native", cls: "mod" },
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
          { label: "📱", action: "native", cls: "mod" },
          { label: "←", code: "left", fnLabel: "Home", fnCode: "home", cls: "arrow" },
          { label: "↓", code: "down", fnLabel: "PgDn", fnCode: "pgdn", cls: "arrow" },
          { label: "→", code: "right", fnLabel: "End", fnCode: "end", cls: "arrow" },
        ],
      ],
    };

    function renderKeyboard() {
      stopKeyRepeat();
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
            if (def.action === "native") {
              if (openPhoneKeyboard) openPhoneKeyboard();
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

    closeKbdChooser = () => {
      if (kbdChoiceModal) kbdChoiceModal.classList.add("hidden");
    };

    openKbdChooser = () => {
      if (kbdChoiceModal) kbdChoiceModal.classList.remove("hidden");
    };

    let voiceRecognition = null;
    let voiceActive = false;
    let voiceTargetInput = null;

    function syncVoiceTargets(value, scroll = true) {
      if (typedPreview) {
        typedPreview.value = value;
        if (scroll) typedPreview.scrollLeft = typedPreview.scrollWidth;
      }
      if (voiceTranscriptInput && voiceTranscriptInput !== document.activeElement) {
        voiceTranscriptInput.value = value;
        if (scroll) voiceTranscriptInput.scrollLeft = voiceTranscriptInput.scrollWidth;
      }
    }

    function setVoiceUiState(recording, statusTextValue = "") {
      voiceActive = recording;
      if (voiceInputBtn) {
        voiceInputBtn.classList.toggle("recording", recording);
      }
      if (voiceBigMicBtn) {
        voiceBigMicBtn.classList.toggle("recording", recording);
      }
      if (voiceStatusLabel && statusTextValue) {
        voiceStatusLabel.textContent = statusTextValue;
      }
    }

    function stopVoiceInput() {
      if (voiceRecognition) {
        const rec = voiceRecognition;
        voiceRecognition = null;
        rec.onresult = null;
        rec.onerror = null;
        rec.onend = null;
        try { rec.stop(); } catch (_) {}
      }
      setVoiceUiState(false, "Нажми, чтобы говорить");
      syncVoiceTargets(typedText);
      if (typedPreview && activeKbdMode === "phone") {
        typedPreview.placeholder = "Печатай или диктуй с клавиатуры телефона...";
      }
    }

    stopActiveVoice = stopVoiceInput;

    function attachVoiceInputEvents(inputEl) {
      if (!inputEl) return;
      const handleDiff = (nextValue) => {
        let common = 0;
        const minLen = Math.min(prevNativeValue.length, nextValue.length);
        while (common < minLen && prevNativeValue[common] === nextValue[common]) {
          common++;
        }
        const deleted = prevNativeValue.length - common;
        for (let i = 0; i < deleted; i++) {
          send({ t: "key", k: "backspace" });
        }
        const added = nextValue.slice(common);
        if (added) {
          send({ t: "text", v: added });
        }
        prevNativeValue = nextValue;
        typedText = nextValue;
        if (typedPreview && inputEl !== typedPreview) {
          typedPreview.value = typedText;
        }
      };

      inputEl.addEventListener("input", (e) => {
        if (e.isComposing) return;
        handleDiff(inputEl.value);
      });
      inputEl.addEventListener("compositionend", () => {
        handleDiff(inputEl.value);
      });
      inputEl.addEventListener("beforeinput", (e) => {
        if (e.inputType === "deleteContentBackward" && inputEl.value === "") {
          e.preventDefault();
          send({ t: "key", k: "backspace" });
        } else if (e.inputType === "insertLineBreak") {
          e.preventDefault();
          send({ t: "key", k: "enter" });
          updateTypedPreview("clear");
          inputEl.value = "";
        }
      });
      inputEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          send({ t: "key", k: "enter" });
          updateTypedPreview("clear");
          inputEl.value = "";
        } else if (e.key === "Backspace" && inputEl.value === "") {
          send({ t: "key", k: "backspace" });
        }
      });
    }

    attachVoiceInputEvents(voiceTranscriptInput);

    function startSpeechRecognition(targetEl, fallbackToKeyboard) {
      if (voiceActive) {
        stopVoiceInput();
        return;
      }
      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!window.isSecureContext || !SpeechRec) {
        if (fallbackToKeyboard) {
          fallbackToKeyboard();
        }
        return;
      }

      voiceTargetInput = targetEl;
      const rec = new SpeechRec();
      rec.lang = settings.voiceLang || (kbdLang === "en" ? "en-US" : "ru-RU");
      rec.continuous = true;
      rec.interimResults = true;
      let processedIdx = 0;

      voiceRecognition = rec;
      setVoiceUiState(true, "Слушаю... говорите");

      rec.onresult = (event) => {
        if (voiceRecognition !== rec) return;
        let interim = "";
        let finalizedChunk = "";
        for (let i = Math.max(processedIdx, event.resultIndex); i < event.results.length; i++) {
          const res = event.results[i];
          const transcript = res[0] ? res[0].transcript : "";
          if (res.isFinal) {
            let piece = transcript.trim();
            if (piece) {
              if (typedText && !typedText.endsWith(" ")) {
                piece = " " + piece;
              }
              finalizedChunk += piece;
            }
            processedIdx = i + 1;
          } else {
            interim += transcript;
          }
        }
        if (finalizedChunk) {
          send({ t: "text", v: finalizedChunk });
          updateTypedPreview("text", finalizedChunk);
        }
        const sep = interim && typedText && !typedText.endsWith(" ") && !interim.startsWith(" ") ? " " : "";
        const display = typedText + sep + interim;
        if (voiceTargetInput) {
          voiceTargetInput.value = display;
          voiceTargetInput.scrollLeft = voiceTargetInput.scrollWidth;
        }
        syncVoiceTargets(display);
      };

      rec.onerror = (event) => {
        if (voiceRecognition !== rec) return;
        const err = event && event.error;
        stopVoiceInput();
        if ((err === "not-allowed" || err === "service-not-allowed") && fallbackToKeyboard) {
          fallbackToKeyboard();
        }
      };

      rec.onend = () => {
        if (voiceRecognition !== rec) return;
        voiceRecognition = null;
        setVoiceUiState(false, "Нажми, чтобы говорить");
        syncVoiceTargets(typedText);
      };

      try {
        rec.start();
      } catch (_) {
        stopVoiceInput();
        if (fallbackToKeyboard) {
          fallbackToKeyboard();
        }
      }
    }

    function startVoiceInput() {
      if (voiceActive) {
        stopVoiceInput();
        return;
      }
      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!window.isSecureContext || !SpeechRec) {
        if (openVoicePanel) openVoicePanel();
        return;
      }

      activeKbdMode = "phone";
      if (closeKbdChooser) closeKbdChooser();
      if (closeVoicePanel) closeVoicePanel(true);
      stopKeyRepeat();
      keyboardBtn.classList.add("active");
      document.body.classList.remove("mode-keyboard");
      document.body.classList.add("mode-phone-kbd");
      if (textBar) textBar.classList.remove("hidden");
      keyboardBar.classList.add("hidden");
      pad.classList.toggle("hidden", screenViewOpen);
      if (buttonsRow) buttonsRow.classList.add("hidden");
      if (switchKbdModeBtn) {
        switchKbdModeBtn.textContent = "⌨";
        switchKbdModeBtn.title = "Переключить на клавиатуру сайта";
      }
      if (typedPreview) {
        typedPreview.tabIndex = 0;
        typedPreview.readOnly = false;
        typedPreview.setAttribute("inputmode", "text");
        typedPreview.placeholder = "Слушаю... говорите";
        typedPreview.blur();
      }
      startSpeechRecognition(typedPreview, () => {
        if (openVoicePanel) openVoicePanel();
      });
    }

    closeVoicePanel = (keepVoice = false) => {
      if (!keepVoice) {
        stopVoiceInput();
      }
      if (voiceTranscriptInput) {
        voiceTranscriptInput.blur();
      }
      if (voicePanel) {
        voicePanel.classList.add("hidden");
      }
    };

    openVoicePanel = () => {
      if (!voicePanel) return;
      stopKeyRepeat();
      if (closeKbdChooser) closeKbdChooser();
      if (voiceTranscriptInput) {
        voiceTranscriptInput.value = typedText;
      }
      voicePanel.classList.remove("hidden");

      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (window.isSecureContext && SpeechRec) {
        startSpeechRecognition(voiceTranscriptInput, () => {
          setVoiceUiState(false, "Нажми 🎤 на клавиатуре телефона");
          if (voiceTranscriptInput) voiceTranscriptInput.focus();
        });
      } else {
        setVoiceUiState(false, "Нажми 🎤 на клавиатуре телефона");
        if (voiceTranscriptInput) voiceTranscriptInput.focus();
      }
    };

    openSiteKeyboard = () => {
      stopVoiceInput();
      if (closeVoicePanel) closeVoicePanel();
      activeKbdMode = "site";
      closeKbdChooser();
      keyboardBtn.classList.add("active");
      document.body.classList.add("mode-keyboard");
      document.body.classList.remove("mode-phone-kbd");
      if (textBar) textBar.classList.remove("hidden");
      keyboardBar.classList.remove("hidden");
      pad.classList.add("hidden");
      if (buttonsRow) buttonsRow.classList.add("hidden");
      if (switchKbdModeBtn) {
        switchKbdModeBtn.textContent = "📱";
        switchKbdModeBtn.title = "Переключить на клавиатуру телефона";
      }
      if (typedPreview) {
        typedPreview.readOnly = false;
        typedPreview.tabIndex = 0;
        typedPreview.setAttribute("inputmode", "none");
        typedPreview.placeholder = "Ввод с клавиатуры сайта (нажми на текст, чтобы править)...";
        siteCaretPos = typedText.length;
        typedPreview.focus();
        syncSiteCaretToInput();
      }
    };

    openPhoneKeyboard = () => {
      stopVoiceInput();
      if (closeVoicePanel) closeVoicePanel();
      activeKbdMode = "phone";
      closeKbdChooser();
      stopKeyRepeat();
      keyboardBtn.classList.add("active");
      document.body.classList.remove("mode-keyboard");
      document.body.classList.add("mode-phone-kbd");
      if (textBar) textBar.classList.remove("hidden");
      keyboardBar.classList.add("hidden");
      pad.classList.toggle("hidden", screenViewOpen);
      if (buttonsRow) buttonsRow.classList.add("hidden");
      if (switchKbdModeBtn) {
        switchKbdModeBtn.textContent = "⌨";
        switchKbdModeBtn.title = "Переключить на клавиатуру сайта";
      }
      if (typedPreview) {
        typedPreview.readOnly = false;
        typedPreview.tabIndex = 0;
        typedPreview.setAttribute("inputmode", "text");
        typedPreview.placeholder = "Печатай или диктуй с клавиатуры телефона...";
        typedPreview.focus();
      }
    };

    closeKeyboardMode = () => {
      stopVoiceInput();
      if (closeVoicePanel) closeVoicePanel();
      activeKbdMode = null;
      closeKbdChooser();
      stopKeyRepeat();
      keyboardBtn.classList.remove("active");
      document.body.classList.remove("mode-keyboard");
      document.body.classList.remove("mode-phone-kbd");
      if (textBar) textBar.classList.add("hidden");
      keyboardBar.classList.add("hidden");
      if (typedPreview) {
        typedPreview.readOnly = false;
        typedPreview.tabIndex = 0;
        typedPreview.setAttribute("inputmode", "text");
        typedPreview.blur();
        updateTypedPreview("clear");
      }
      if (!screenViewOpen) {
        pad.classList.remove("hidden");
        if (buttonsRow) buttonsRow.classList.remove("hidden");
      }
    };

    function openKeyboardByPreference() {
      const pref = settings.defaultKbd || "ask";
      if (pref === "site") {
        openSiteKeyboard();
      } else if (pref === "phone") {
        openPhoneKeyboard();
      } else if (pref === "voice") {
        openVoicePanel();
      } else {
        openKbdChooser();
      }
    }

    keyboardBtn.addEventListener("click", () => {
      if (activeKbdMode !== null) {
        closeKeyboardMode();
      } else {
        openKeyboardByPreference();
      }
    });

    if (chooseSiteKbdBtn) {
      chooseSiteKbdBtn.addEventListener("click", () => {
        openSiteKeyboard();
        haptic(10);
      });
    }

    if (choosePhoneKbdBtn) {
      choosePhoneKbdBtn.addEventListener("click", () => {
        openPhoneKeyboard();
        haptic(10);
      });
    }

    if (chooseVoiceKbdBtn) {
      chooseVoiceKbdBtn.addEventListener("click", () => {
        closeKbdChooser();
        openVoicePanel();
        haptic(10);
      });
    }

    if (voiceInputBtn) {
      voiceInputBtn.addEventListener("click", () => {
        openVoicePanel();
        haptic(10);
      });
    }

    if (voiceAssistFab) {
      voiceAssistFab.addEventListener("click", () => {
        openVoicePanel();
        haptic(10);
      });
    }

    if (voiceBigMicBtn) {
      voiceBigMicBtn.addEventListener("click", () => {
        const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (window.isSecureContext && SpeechRec) {
          startSpeechRecognition(voiceTranscriptInput, () => {
            setVoiceUiState(false, "Нажми 🎤 на клавиатуре телефона");
            if (voiceTranscriptInput) voiceTranscriptInput.focus();
          });
        } else if (voiceTranscriptInput) {
          voiceTranscriptInput.focus();
        }
        haptic(10);
      });
    }

    if (voiceLangCycleBtn) {
      voiceLangCycleBtn.addEventListener("click", () => {
        const idx = VOICE_LANGS.indexOf(settings.voiceLang);
        settings.voiceLang = VOICE_LANGS[(idx + 1) % VOICE_LANGS.length];
        applyAppearance();
        saveSettings();
        if (voiceActive) {
          stopVoiceInput();
          startSpeechRecognition(voiceTranscriptInput, null);
        }
        haptic(8);
      });
    }

    if (voiceBackspaceBtn) {
      voiceBackspaceBtn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        send({ t: "key", k: "backspace" });
        updateTypedPreview("backspace");
        if (voiceTranscriptInput) voiceTranscriptInput.value = typedText;
        haptic(8);
      });
    }

    if (voiceEnterBtn) {
      voiceEnterBtn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        send({ t: "key", k: "enter" });
        updateTypedPreview("clear");
        if (voiceTranscriptInput) voiceTranscriptInput.value = "";
        haptic(8);
      });
    }

    if (voiceClearBtn) {
      voiceClearBtn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        for (let i = 0; i < typedText.length; i++) {
          send({ t: "key", k: "backspace" });
        }
        updateTypedPreview("clear");
        if (voiceTranscriptInput) voiceTranscriptInput.value = "";
        haptic(8);
      });
    }

    if (closeVoicePanelBtn) {
      closeVoicePanelBtn.addEventListener("click", () => closeVoicePanel());
    }

    if (voicePanel) {
      voicePanel.addEventListener("click", (e) => {
        if (e.target === voicePanel) {
          closeVoicePanel();
        }
      });
    }

    if (closeKbdChoiceBtn) {
      closeKbdChoiceBtn.addEventListener("click", closeKbdChooser);
    }

    if (kbdChoiceModal) {
      kbdChoiceModal.addEventListener("click", (e) => {
        if (e.target === kbdChoiceModal) {
          closeKbdChooser();
        }
      });
    }

    if (switchKbdModeBtn) {
      switchKbdModeBtn.addEventListener("click", () => {
        if (activeKbdMode === "site") {
          openPhoneKeyboard();
        } else {
          openSiteKeyboard();
        }
        haptic(10);
      });
    }

    if (textSendEnterBtn) {
      textSendEnterBtn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        send({ t: "key", k: "enter" });
        updateTypedPreview("clear");
        haptic(8);
      });
    }

    if (textBarCloseBtn) {
      textBarCloseBtn.addEventListener("click", () => {
        closeKeyboardMode();
        haptic(8);
      });
    }
  }

  let screenViewOpen = false;
  let previousKeyboardMode = null;
  let screenFrameTimer = null;
  let screenFetchController = null;
  let screenWs = null;
  let screenWsRetryTimer = null;
  let screenPc = null;
  let screenRtcTimer = null;
  let screenFrameUrl = null;
  let screenBounds = null;
  const screenPointers = new Map();
  let screenTouchHeartbeat = null;
  let screenTouchInitTimer = null;
  let screenHintTimer = null;
  let nativeTouchReady = false;
  let screenMouseFallback = false;
  const pendingTouchMoves = new Map();
  let touchMoveRafId = null;
  let screenScrollMode = false;
  const screenTouchClientCoords = new Map();
  let screenScrollDrag = null; // { pointerId, startX, startY, lastX, lastY, point, moved, positioned }
  let screenTwoGesture = null; // { mode: null|"scroll"|"pinch", axis: null|"vertical"|"horizontal", startCx, startCy, startDist, pinchAccum, positioned }

  function updateScreenScrollModeUi() {
    if (!screenScrollModeBtn) return;
    screenScrollModeBtn.classList.toggle("active", screenScrollMode);
    screenScrollModeBtn.textContent = screenScrollMode ? "🖱 Прокрутка" : "👆 Касания";
  }

  if (screenScrollModeBtn) {
    screenScrollModeBtn.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
    });
    screenScrollModeBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      screenScrollMode = !screenScrollMode;
      updateScreenScrollModeUi();
      haptic(10);
      showScreenHint(
        screenScrollMode
          ? "Прокрутка 1 пальцем, тап = клик"
          : "Касания Windows (2 пальца = скролл)",
        false,
        2400
      );
    });
  }

  function showScreenHint(text, isError = false, autoHideMs = 2800) {
    if (!screenHint) return;
    screenHint.textContent = text;
    screenHint.classList.toggle("error", Boolean(isError));
    screenHint.classList.remove("faded");
    clearTimeout(screenHintTimer);
    if (autoHideMs > 0) {
      screenHintTimer = setTimeout(() => {
        screenHint.classList.add("faded");
      }, autoHideMs);
    }
  }

  function flushTouchMoves() {
    touchMoveRafId = null;
    if (pendingTouchMoves.size === 0 || !ws || ws.readyState !== WebSocket.OPEN) return;
    if (ws.bufferedAmount > 4096) {
      touchMoveRafId = requestAnimationFrame(flushTouchMoves);
      return;
    }
    for (const [pointerId, point] of pendingTouchMoves) {
      send({ t: "tm", id: pointerId, ...point });
    }
    pendingTouchMoves.clear();
  }

  function spawnScreenRipple(clientX, clientY) {
    const rect = screenView.getBoundingClientRect();
    let x = clientX - rect.left;
    let y = clientY - rect.top;
    if (isManualLandscapeActive()) {
      x = clientY - rect.top;
      y = rect.right - clientX;
    }
    const ripple = document.createElement("span");
    ripple.className = "pad-ripple";
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;
    screenView.appendChild(ripple);
    ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
    setTimeout(() => ripple.remove(), 400);
  }

  function requestNativeTouch() {
    if (!screenViewOpen || !ws || ws.readyState !== WebSocket.OPEN) return;
    screenMouseFallback = false;
    nativeTouchReady = false;
    showScreenHint("Подключение сенсорного экрана Windows...", false, 0);
    send({ t: "ti" });
    clearTimeout(screenTouchInitTimer);
    screenTouchInitTimer = setTimeout(() => {
      if (screenViewOpen && !nativeTouchReady) {
        screenMouseFallback = true;
        showScreenHint("Режим курсора экрана (перезапусти сервер для мультитача)", false, 3200);
      }
    }, 2500);
  }

  function showScreenError(message) {
    screenMessage.textContent = message;
    screenMessage.classList.remove("hidden");
    screenImage.classList.add("hidden");
    if (screenVideo) screenVideo.classList.add("hidden");
  }

  function getScreenWsUrl() {
    if (location.hostname.endsWith("github.io")) return null;
    const proto = location.protocol === "https:" ? "wss:" : "ws:";
    const sq = SCREEN_QUALITY_PARAMS[settings.screenQuality] || SCREEN_QUALITY_PARAMS.sharp;
    return `${proto}//${location.host}/ws/screen?w=${sq.w}&q=${sq.q}`;
  }

  function displayScreenBlob(blob, bounds, onDisplayed) {
    const frameUrl = URL.createObjectURL(blob);
    if (!screenViewOpen) {
      URL.revokeObjectURL(frameUrl);
      return;
    }
    screenBounds = bounds;
    const previousUrl = screenFrameUrl;
    screenFrameUrl = frameUrl;
    screenImage.onload = () => {
      if (previousUrl) URL.revokeObjectURL(previousUrl);
      screenMessage.classList.add("hidden");
      screenImage.classList.remove("hidden");
      if (onDisplayed) onDisplayed();
    };
    screenImage.onerror = () => {
      URL.revokeObjectURL(frameUrl);
      if (screenFrameUrl === frameUrl) {
        screenFrameUrl = null;
      }
      showScreenError("Не удалось отобразить экран ноутбука.");
      if (onDisplayed) onDisplayed(true);
    };
    screenImage.src = frameUrl;
  }

  function closeScreenWs() {
    clearTimeout(screenWsRetryTimer);
    screenWsRetryTimer = null;
    if (screenWs) {
      const sock = screenWs;
      screenWs = null;
      sock.onopen = null;
      sock.onmessage = null;
      sock.onclose = null;
      sock.onerror = null;
      try { sock.close(); } catch (_) {}
    }
  }

  function closeWebRtcScreen() {
    clearTimeout(screenRtcTimer);
    screenRtcTimer = null;
    if (screenPc) {
      const pc = screenPc;
      screenPc = null;
      pc.ontrack = null;
      pc.onconnectionstatechange = null;
      try { pc.close(); } catch (_) {}
    }
    if (screenVideo) {
      screenVideo.pause();
      screenVideo.srcObject = null;
      screenVideo.classList.add("hidden");
    }
  }

  function startScreenWsStream() {
    if (!screenViewOpen || document.visibilityState === "hidden") return;
    clearTimeout(screenFrameTimer);
    if (screenFetchController) {
      screenFetchController.abort();
      screenFetchController = null;
    }
    closeScreenWs();

    const wsUrl = getScreenWsUrl();
    if (!wsUrl) {
      loadScreenFrame();
      return;
    }

    let gotFirstFrame = false;
    const sock = new WebSocket(wsUrl);
    sock.binaryType = "arraybuffer";
    screenWs = sock;

    sock.onmessage = (event) => {
      if (screenWs !== sock || !screenViewOpen) return;
      if (!(event.data instanceof ArrayBuffer) || event.data.byteLength <= 16) return;
      gotFirstFrame = true;
      const view = new DataView(event.data, 0, 16);
      const bounds = {
        left: view.getInt32(0, true),
        top: view.getInt32(4, true),
        width: view.getInt32(8, true),
        height: view.getInt32(12, true),
      };
      if (bounds.width <= 0 || bounds.height <= 0) return;
      const blob = new Blob([event.data.slice(16)], { type: "image/jpeg" });
      displayScreenBlob(blob, bounds, () => {
        if (screenWs === sock && sock.readyState === WebSocket.OPEN) {
          requestAnimationFrame(() => {
            if (screenWs === sock && sock.readyState === WebSocket.OPEN) {
              sock.send("next");
            }
          });
        }
      });
    };

    sock.onclose = () => {
      if (screenWs !== sock) return;
      screenWs = null;
      if (!screenViewOpen || document.visibilityState === "hidden") return;
      if (!gotFirstFrame) {
        loadScreenFrame();
      } else {
        screenWsRetryTimer = setTimeout(startScreenWsStream, 400);
      }
    };

    sock.onerror = () => {
      if (screenWs !== sock) return;
      try { sock.close(); } catch (_) {}
    };
  }

  async function startScreenStream() {
    if (!screenViewOpen || document.visibilityState === "hidden") return;
    clearTimeout(screenFrameTimer);
    if (screenFetchController) {
      screenFetchController.abort();
      screenFetchController = null;
    }
    closeScreenWs();
    closeWebRtcScreen();

    if (!window.RTCPeerConnection || !screenVideo || location.hostname.endsWith("github.io")) {
      startScreenWsStream();
      return;
    }

    const pc = new RTCPeerConnection({
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
    });
    screenPc = pc;
    let videoStarted = false;

    const fallbackToWs = () => {
      if (screenPc !== pc) return;
      closeWebRtcScreen();
      if (screenViewOpen && document.visibilityState !== "hidden") {
        startScreenWsStream();
      }
    };

    screenRtcTimer = setTimeout(() => {
      if (!videoStarted) {
        fallbackToWs();
      }
    }, 3500);

    pc.ontrack = (event) => {
      if (screenPc !== pc || !screenViewOpen) return;
      const stream = (event.streams && event.streams[0]) || new MediaStream([event.track]);
      screenVideo.srcObject = stream;
      screenVideo.onloadedmetadata = () => {
        if (screenPc !== pc || !screenViewOpen) return;
        videoStarted = true;
        clearTimeout(screenRtcTimer);
        screenRtcTimer = null;
        screenMessage.classList.add("hidden");
        screenImage.classList.add("hidden");
        screenVideo.classList.remove("hidden");
        screenVideo.play().catch(() => {});
      };
    };

    pc.onconnectionstatechange = () => {
      if (screenPc !== pc) return;
      if (pc.connectionState === "failed" || pc.connectionState === "closed" || pc.connectionState === "disconnected") {
        fallbackToWs();
      }
    };

    try {
      pc.addTransceiver("video", { direction: "recvonly" });
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      const sq = SCREEN_QUALITY_PARAMS[settings.screenQuality] || SCREEN_QUALITY_PARAMS.balanced;
      const response = await fetch("./webrtc/offer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sdp: offer.sdp, type: offer.type, w: sq.w }),
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const answer = await response.json();
      if (screenPc !== pc || !screenViewOpen) return;
      if (answer.bounds) {
        screenBounds = answer.bounds;
      }
      await pc.setRemoteDescription(new RTCSessionDescription({ sdp: answer.sdp, type: answer.type }));
    } catch (_) {
      fallbackToWs();
    }
  }

  async function loadScreenFrame() {
    if (!screenViewOpen || document.visibilityState === "hidden") return;

    if (screenFetchController) {
      screenFetchController.abort();
    }
    const controller = new AbortController();
    screenFetchController = controller;
    let timedOut = false;
    const fetchTimeout = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, 4000);

    try {
      const sq = SCREEN_QUALITY_PARAMS[settings.screenQuality] || SCREEN_QUALITY_PARAMS.sharp;
      const response = await fetch(`./screen.jpg?ts=${Date.now()}&w=${sq.w}&q=${sq.q}`, {
        cache: "no-store",
        signal: controller.signal,
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      screenBounds = {
        left: Number(response.headers.get("X-Screen-Left")),
        top: Number(response.headers.get("X-Screen-Top")),
        width: Number(response.headers.get("X-Screen-Width")),
        height: Number(response.headers.get("X-Screen-Height")),
      };
      if (!Number.isFinite(screenBounds.left) || !Number.isFinite(screenBounds.top) ||
          !Number.isFinite(screenBounds.width) || !Number.isFinite(screenBounds.height) ||
          screenBounds.width <= 0 || screenBounds.height <= 0) {
        throw new Error("Invalid screen dimensions");
      }

      const frameUrl = URL.createObjectURL(await response.blob());
      if (!screenViewOpen) {
        URL.revokeObjectURL(frameUrl);
        return;
      }

      const previousUrl = screenFrameUrl;
      screenFrameUrl = frameUrl;
      screenImage.onload = () => {
        if (previousUrl) URL.revokeObjectURL(previousUrl);
        screenMessage.classList.add("hidden");
        screenImage.classList.remove("hidden");
        if (screenViewOpen) {
          screenFrameTimer = setTimeout(loadScreenFrame, 0);
        }
      };
      screenImage.onerror = () => {
        URL.revokeObjectURL(frameUrl);
        if (screenFrameUrl === frameUrl) {
          screenFrameUrl = null;
        }
        showScreenError("Не удалось отобразить экран ноутбука.");
        if (screenViewOpen) {
          screenFrameTimer = setTimeout(loadScreenFrame, 800);
        }
      };
      screenImage.src = frameUrl;
    } catch (error) {
      if ((error && error.name === "AbortError") || !screenViewOpen) {
        if (timedOut && screenViewOpen && screenFetchController === controller) {
          screenFrameTimer = setTimeout(loadScreenFrame, 400);
        }
        return;
      }
      showScreenError("Не удалось получить экран. Проверь сервер, зависимости и основной дисплей.");
      console.error("Screen capture failed:", error);
      if (screenViewOpen) {
        screenFrameTimer = setTimeout(loadScreenFrame, 1500);
      }
    } finally {
      clearTimeout(fetchTimeout);
    }
  }

  function getScreenPoint(event) {
    const activeMedia = screenVideo && !screenVideo.classList.contains("hidden")
      ? screenVideo
      : !screenImage.classList.contains("hidden")
        ? screenImage
        : null;
    if (!screenBounds || !activeMedia) return null;

    const rect = activeMedia.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    let localX = event.clientX - rect.left;
    let localY = event.clientY - rect.top;
    let elementWidth = rect.width;
    let elementHeight = rect.height;

    if (document.body.classList.contains("manual-landscape") &&
        window.matchMedia("(orientation: portrait)").matches) {
      localX = event.clientY - rect.top;
      localY = rect.right - event.clientX;
      elementWidth = rect.height;
      elementHeight = rect.width;
    }

    const screenRatio = screenBounds.width / screenBounds.height;
    const elementRatio = elementWidth / elementHeight;
    let displayWidth = elementWidth;
    let displayHeight = elementHeight;
    let offsetX = 0;
    let offsetY = 0;

    if (elementRatio > screenRatio) {
      displayWidth = elementHeight * screenRatio;
      offsetX = (elementWidth - displayWidth) / 2;
    } else {
      displayHeight = elementWidth / screenRatio;
      offsetY = (elementHeight - displayHeight) / 2;
    }

    const x = localX - offsetX;
    const y = localY - offsetY;
    if (x < 0 || y < 0 || x > displayWidth || y > displayHeight) return null;

    return {
      x: screenBounds.left + Math.round((x / displayWidth) * (screenBounds.width - 1)),
      y: screenBounds.top + Math.round((y / displayHeight) * (screenBounds.height - 1)),
    };
  }

  let screenPointerId = null;
  let screenPointerHeld = false;
  let pendingScreenMove = null;
  let screenMoveRafId = null;

  function flushScreenMove() {
    screenMoveRafId = null;
    if (pendingScreenMove) {
      send({ t: "ma", x: pendingScreenMove.x, y: pendingScreenMove.y });
      pendingScreenMove = null;
    }
  }

  function releaseScreenPointer(pointerId) {
    if (pointerId !== screenPointerId) return;
    if (screenMoveRafId !== null) {
      cancelAnimationFrame(screenMoveRafId);
      flushScreenMove();
    }
    screenPointerId = null;
    if (screenPointerHeld) {
      screenPointerHeld = false;
      send({ t: "mu", b: "left" });
    }
  }

  function getScreenClientCoords(event) {
    if (isManualLandscapeActive()) {
      return { x: event.clientY, y: -event.clientX };
    }
    return { x: event.clientX, y: event.clientY };
  }

  function cancelActiveNativeTouches() {
    if (touchMoveRafId !== null) {
      cancelAnimationFrame(touchMoveRafId);
      touchMoveRafId = null;
    }
    pendingTouchMoves.clear();
    for (const [pointerId, point] of screenPointers) {
      send({ t: "tu", id: pointerId, ...point });
    }
    screenPointers.clear();
    clearInterval(screenTouchHeartbeat);
    screenTouchHeartbeat = null;
  }

  screenView.addEventListener("pointerdown", (event) => {
    if (zenMenu && !zenMenu.classList.contains("hidden")) {
      closeZenMenu();
      event.preventDefault();
      return;
    }
    if (!screenViewOpen || screenPointers.size >= 10 || (event.pointerType === "mouse" && event.button !== 0)) return;
    const point = getScreenPoint(event);
    if (!point) return;

    event.preventDefault();
    stopScrollMomentum();
    const clientPos = getScreenClientCoords(event);
    screenTouchClientCoords.set(event.pointerId, clientPos);

    if (screenScrollMode) {
      if (screenScrollDrag === null && screenTouchClientCoords.size === 1) {
        screenScrollDrag = {
          pointerId: event.pointerId,
          startX: clientPos.x,
          startY: clientPos.y,
          lastX: clientPos.x,
          lastY: clientPos.y,
          point,
          moved: false,
          positioned: false,
        };
        try {
          screenView.setPointerCapture(event.pointerId);
        } catch (_) {}
      }
      return;
    }

    if (screenMouseFallback) {
      if (screenPointerId !== null) return;
      spawnScreenRipple(event.clientX, event.clientY);
      screenPointerId = event.pointerId;
      screenPointerHeld = true;
      try {
        screenView.setPointerCapture(event.pointerId);
      } catch (_) {}
      send({ t: "ma", x: point.x, y: point.y });
      send({ t: "md", b: "left" });
      return;
    }

    if (screenTouchClientCoords.size === 2) {
      cancelActiveNativeTouches();
      const coords = Array.from(screenTouchClientCoords.values());
      const c0 = coords[0];
      const c1 = coords[1];
      screenTwoGesture = {
        mode: null,
        axis: null,
        startCx: (c0.x + c1.x) / 2,
        startCy: (c0.y + c1.y) / 2,
        lastCx: (c0.x + c1.x) / 2,
        lastCy: (c0.y + c1.y) / 2,
        startDist: Math.hypot(c0.x - c1.x, c0.y - c1.y),
        lastDist: Math.hypot(c0.x - c1.x, c0.y - c1.y),
        pinchAccum: 0,
        point,
        positioned: false,
      };
      try {
        screenView.setPointerCapture(event.pointerId);
      } catch (_) {}
      return;
    }

    if (screenTwoGesture !== null) {
      return;
    }

    spawnScreenRipple(event.clientX, event.clientY);
    if (touchMoveRafId !== null) {
      cancelAnimationFrame(touchMoveRafId);
      flushTouchMoves();
    }
    screenPointers.set(event.pointerId, point);
    try {
      screenView.setPointerCapture(event.pointerId);
    } catch (_) {}
    send({ t: "td", id: event.pointerId, ...point });
    if (screenTouchHeartbeat === null) {
      screenTouchHeartbeat = setInterval(() => {
        if (touchMoveRafId !== null || pendingTouchMoves.size > 0) return;
        const firstContact = screenPointers.entries().next().value;
        if (firstContact) {
          const [pointerId, currentPoint] = firstContact;
          send({ t: "tm", id: pointerId, ...currentPoint });
        }
      }, 50);
    }
  });

  screenView.addEventListener("pointermove", (event) => {
    const clientPos = getScreenClientCoords(event);
    if (screenTouchClientCoords.has(event.pointerId)) {
      screenTouchClientCoords.set(event.pointerId, clientPos);
    }

    if (screenScrollDrag && event.pointerId === screenScrollDrag.pointerId) {
      event.preventDefault();
      const dx = clientPos.x - screenScrollDrag.lastX;
      const dy = clientPos.y - screenScrollDrag.lastY;
      screenScrollDrag.lastX = clientPos.x;
      screenScrollDrag.lastY = clientPos.y;
      if (!screenScrollDrag.moved && Math.hypot(clientPos.x - screenScrollDrag.startX, clientPos.y - screenScrollDrag.startY) >= 4) {
        screenScrollDrag.moved = true;
      }
      if (screenScrollDrag.moved) {
        if (!screenScrollDrag.positioned) {
          screenScrollDrag.positioned = true;
          send({ t: "ma", x: screenScrollDrag.point.x, y: screenScrollDrag.point.y });
        }
        const dir = settings.naturalScroll ? 1 : -1;
        const speed = Math.hypot(dx, dy);
        const scrollBoost = 1 + Math.min(speed * 0.03, 1.5);
        const factor = settings.scrollSpeed * 12.0 * scrollBoost * dir;
        const sdx = -dx * factor;
        const sdy = dy * factor;
        if (Math.abs(sdx) > 0.2 || Math.abs(sdy) > 0.2) {
          queueScroll(sdx, sdy);
          scrollVelX = scrollVelX * 0.6 + sdx * 0.4;
          scrollVelY = scrollVelY * 0.6 + sdy * 0.4;
          lastScrollTime = performance.now();
        }
      }
      return;
    }

    if (screenTwoGesture && screenTouchClientCoords.size === 2) {
      event.preventDefault();
      const coords = Array.from(screenTouchClientCoords.values());
      const c0 = coords[0];
      const c1 = coords[1];
      const curCx = (c0.x + c1.x) / 2;
      const curCy = (c0.y + c1.y) / 2;
      const curDist = Math.hypot(c0.x - c1.x, c0.y - c1.y);
      const dcx = curCx - screenTwoGesture.lastCx;
      const dcy = curCy - screenTwoGesture.lastCy;
      const ddist = curDist - screenTwoGesture.lastDist;
      screenTwoGesture.lastCx = curCx;
      screenTwoGesture.lastCy = curCy;
      screenTwoGesture.lastDist = curDist;

      let pinchStarted = false;
      if (screenTwoGesture.mode === null) {
        const netPinch = Math.abs(curDist - screenTwoGesture.startDist);
        const netMove = Math.hypot(curCx - screenTwoGesture.startCx, curCy - screenTwoGesture.startCy);
        if (netPinch > 24 && netPinch > netMove * 1.35) {
          screenTwoGesture.mode = "pinch";
          screenTwoGesture.pinchAccum = curDist - screenTwoGesture.startDist;
          pinchStarted = true;
        } else if (netMove > 6) {
          screenTwoGesture.mode = "scroll";
          const netDx = Math.abs(curCx - screenTwoGesture.startCx);
          const netDy = Math.abs(curCy - screenTwoGesture.startCy);
          screenTwoGesture.axis = netDx > netDy * 1.2 ? "horizontal" : "vertical";
        }
      }

      if (screenTwoGesture.mode === "pinch") {
        if (!screenTwoGesture.positioned) {
          screenTwoGesture.positioned = true;
          send({ t: "ma", x: screenTwoGesture.point.x, y: screenTwoGesture.point.y });
        }
        if (!pinchStarted) {
          screenTwoGesture.pinchAccum += ddist;
        }
        const stepPx = 18;
        while (Math.abs(screenTwoGesture.pinchAccum) >= stepPx) {
          const dirSign = screenTwoGesture.pinchAccum > 0 ? 1 : -1;
          send({ t: "z", d: dirSign * 120 });
          screenTwoGesture.pinchAccum -= dirSign * stepPx;
        }
      } else if (screenTwoGesture.mode === "scroll") {
        if (!screenTwoGesture.positioned) {
          screenTwoGesture.positioned = true;
          send({ t: "ma", x: screenTwoGesture.point.x, y: screenTwoGesture.point.y });
        }
        const dir = settings.naturalScroll ? 1 : -1;
        const scrollDx = screenTwoGesture.axis === "horizontal" ? dcx : 0;
        const scrollDy = screenTwoGesture.axis === "vertical" ? dcy : 0;
        const speed = Math.hypot(scrollDx, scrollDy);
        const scrollBoost = 1 + Math.min(speed * 0.03, 1.5);
        const factor = settings.scrollSpeed * 12.0 * scrollBoost * dir;
        const sdx = -scrollDx * factor;
        const sdy = scrollDy * factor;
        if (Math.abs(sdx) > 0.2 || Math.abs(sdy) > 0.2) {
          queueScroll(sdx, sdy);
          scrollVelX = scrollVelX * 0.6 + sdx * 0.4;
          scrollVelY = scrollVelY * 0.6 + sdy * 0.4;
          lastScrollTime = performance.now();
        }
      }
      return;
    }

    if (screenMouseFallback) {
      if (event.pointerId !== screenPointerId) return;
      event.preventDefault();
      const point = getScreenPoint(event);
      if (point) {
        pendingScreenMove = point;
        if (screenMoveRafId === null) {
          screenMoveRafId = requestAnimationFrame(flushScreenMove);
        }
      }
      return;
    }
    const prevPoint = screenPointers.get(event.pointerId);
    if (!prevPoint) return;
    event.preventDefault();
    const point = getScreenPoint(event);
    if (point && (point.x !== prevPoint.x || point.y !== prevPoint.y)) {
      screenPointers.set(event.pointerId, point);
      pendingTouchMoves.set(event.pointerId, point);
      if (touchMoveRafId === null) {
        touchMoveRafId = requestAnimationFrame(flushTouchMoves);
      }
    }
  });

  function finishScreenPointer(event) {
    screenTouchClientCoords.delete(event.pointerId);

    if (screenScrollDrag && event.pointerId === screenScrollDrag.pointerId) {
      const drag = screenScrollDrag;
      screenScrollDrag = null;
      if (!drag.moved) {
        spawnScreenRipple(event.clientX, event.clientY);
        send({ t: "ma", x: drag.point.x, y: drag.point.y });
        send({ t: "c", b: "left", d: false });
        haptic(10);
      } else if (
        performance.now() - lastScrollTime < 80 &&
        Math.hypot(scrollVelX, scrollVelY) > 6
      ) {
        startScrollMomentum();
      }
      return;
    }

    if (screenTwoGesture) {
      if (screenTouchClientCoords.size === 0) {
        if (
          screenTwoGesture.mode === "scroll" &&
          performance.now() - lastScrollTime < 80 &&
          Math.hypot(scrollVelX, scrollVelY) > 6
        ) {
          startScrollMomentum();
        }
        screenTwoGesture = null;
      }
      return;
    }

    if (screenMouseFallback) {
      releaseScreenPointer(event.pointerId);
      return;
    }
    if (touchMoveRafId !== null) {
      cancelAnimationFrame(touchMoveRafId);
      flushTouchMoves();
    }
    const previousPoint = screenPointers.get(event.pointerId);
    if (!previousPoint) return;
    const point = getScreenPoint(event) || previousPoint;
    if (point.x !== previousPoint.x || point.y !== previousPoint.y) {
      send({ t: "tm", id: event.pointerId, ...point });
    }
    send({ t: "tu", id: event.pointerId, ...point });
    screenPointers.delete(event.pointerId);
    if (screenPointers.size === 0) {
      clearInterval(screenTouchHeartbeat);
      screenTouchHeartbeat = null;
    }
  }

  screenView.addEventListener("pointerup", finishScreenPointer);
  screenView.addEventListener("pointercancel", finishScreenPointer);
  screenView.addEventListener("lostpointercapture", finishScreenPointer);

  function stopScreenViewer() {
    for (const [pointerId, point] of screenPointers) {
      send({ t: "tu", id: pointerId, ...point });
      try {
        if (screenView.hasPointerCapture && screenView.hasPointerCapture(pointerId)) {
          screenView.releasePointerCapture(pointerId);
        }
      } catch (_) {}
    }
    screenPointers.clear();
    screenTouchClientCoords.clear();
    screenScrollDrag = null;
    screenTwoGesture = null;
    clearInterval(screenTouchHeartbeat);
    screenTouchHeartbeat = null;
    clearTimeout(screenTouchInitTimer);
    clearTimeout(screenHintTimer);
    nativeTouchReady = false;
    screenMouseFallback = false;
    screenViewOpen = false;
    clearTimeout(screenFrameTimer);
    closeScreenWs();
    closeWebRtcScreen();
    if (touchMoveRafId !== null) {
      cancelAnimationFrame(touchMoveRafId);
      touchMoveRafId = null;
    }
    pendingTouchMoves.clear();
    if (screenFetchController) {
      screenFetchController.abort();
      screenFetchController = null;
    }
    if (screenMoveRafId !== null) {
      cancelAnimationFrame(screenMoveRafId);
      screenMoveRafId = null;
    }
    pendingScreenMove = null;
    if (screenPointerId !== null) {
      releaseScreenPointer(screenPointerId);
    }
    screenImage.onload = null;
    screenImage.onerror = null;
    screenImage.removeAttribute("src");
    if (screenFrameUrl) {
      URL.revokeObjectURL(screenFrameUrl);
      screenFrameUrl = null;
    }
  }

  screenBtn.addEventListener("click", () => {
    if (screenViewOpen) {
      stopScreenViewer();
      screenView.classList.add("hidden");
      screenBtn.classList.remove("active");
      if (zenScreenItem) zenScreenItem.classList.remove("active");
      document.body.classList.remove("mode-screen");
      keyboardBtn.classList.remove("hidden");
      pad.classList.remove("hidden");
      if (buttonsRow) buttonsRow.classList.remove("hidden");
      if (previousKeyboardMode === "site" && openSiteKeyboard) {
        openSiteKeyboard();
      } else if (previousKeyboardMode === "phone" && openPhoneKeyboard) {
        openPhoneKeyboard();
      }
      previousKeyboardMode = null;
      return;
    }

    previousKeyboardMode = activeKbdMode;
    if (activeKbdMode !== null && closeKeyboardMode) {
      closeKeyboardMode();
    }
    if (closeKbdChooser) closeKbdChooser();
    screenViewOpen = true;
    document.body.classList.add("mode-screen");
    screenBtn.classList.add("active");
    if (zenScreenItem) zenScreenItem.classList.add("active");
    keyboardBtn.classList.remove("active");
    keyboardBtn.classList.add("hidden");
    pad.classList.add("hidden");
    if (buttonsRow) buttonsRow.classList.remove("hidden");
    screenView.classList.remove("hidden");
    showScreenError("Подключение к экрану ноутбука...");
    requestNativeTouch();
    startScreenStream();
  });

  // --- Fullscreen (Landscape) & Settings Modal ---
  let manualLandscape = false;

  function closeZenMenu() {
    if (!zenMenu || !zenFab) return;
    zenMenu.classList.add("hidden");
    zenFab.classList.remove("open");
    zenFab.setAttribute("aria-expanded", "false");
  }

  function toggleZenMenu() {
    if (!zenMenu || !zenFab) return;
    const willOpen = zenMenu.classList.contains("hidden");
    zenMenu.classList.toggle("hidden", !willOpen);
    zenFab.classList.toggle("open", willOpen);
    zenFab.setAttribute("aria-expanded", willOpen ? "true" : "false");
  }

  function syncFullscreenState() {
    const active = Boolean(document.fullscreenElement) || manualLandscape;
    if (zenFullItem) {
      zenFullItem.classList.toggle("active", active);
    }
  }

  function setManualLandscape(enabled) {
    manualLandscape = enabled;
    document.body.classList.toggle("manual-landscape", enabled);
    fullscreenBtn.classList.toggle("active", enabled);
    syncFullscreenState();
  }

  document.addEventListener("fullscreenchange", syncFullscreenState);

  fullscreenBtn.addEventListener("click", async () => {
    if (manualLandscape) {
      setManualLandscape(false);
      if (screen.orientation && screen.orientation.unlock) {
        screen.orientation.unlock();
      }
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
      return;
    }

    if (document.fullscreenElement) {
      if (screen.orientation && screen.orientation.unlock) {
        screen.orientation.unlock();
      }
      await document.exitFullscreen();
      return;
    }

    let fullscreenStarted = false;
    if (document.documentElement.requestFullscreen) {
      try {
        await document.documentElement.requestFullscreen();
        fullscreenStarted = true;
      } catch (_) {
        // Fall back to rotating the interface when fullscreen is unavailable.
      }
    }

    if (screen.orientation && screen.orientation.lock) {
      try {
        await screen.orientation.lock("landscape");
        return;
      } catch (_) {
        // iOS Safari does not allow orientation locking; use the CSS fallback.
      }
    }

    if (window.matchMedia("(orientation: portrait)").matches) {
      setManualLandscape(true);
    } else if (!fullscreenStarted) {
      setManualLandscape(true);
    }
  });

  settingsBtn.addEventListener("click", () => {
    settingsModal.classList.remove("hidden");
  });

  if (zenFab) {
    zenFab.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleZenMenu();
      haptic(8);
    });
  }

  if (zenMenu) {
    zenMenu.addEventListener("click", (e) => {
      const item = e.target.closest("[data-zen-action]");
      if (!item) return;
      const action = item.dataset.zenAction;
      if (action === "screen") {
        closeZenMenu();
        screenBtn.click();
      } else if (action === "keyboard") {
        closeZenMenu();
        if (screenViewOpen) {
          screenBtn.click();
        }
        keyboardBtn.click();
      } else if (action === "drag") {
        setDragLock(!dragLocked);
        closeZenMenu();
      } else if (action === "fullscreen") {
        closeZenMenu();
        fullscreenBtn.click();
      } else if (action === "settings") {
        closeZenMenu();
        settingsModal.classList.remove("hidden");
        haptic(10);
      }
    });
  }

  document.addEventListener("pointerdown", (e) => {
    if (zenMenu && !zenMenu.classList.contains("hidden") && zenControls && !zenControls.contains(e.target)) {
      closeZenMenu();
    }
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
    settingsModal.classList.add("hidden");
    connect();
  });

  // --- Touchpad Gesture Engine (rAF coalescing + backpressure + momentum) ---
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

  function isManualLandscapeActive() {
    return (
      document.body.classList.contains("manual-landscape") &&
      window.matchMedia("(orientation: portrait)").matches
    );
  }

  function getPadCoords(touch) {
    if (isManualLandscapeActive()) {
      return { x: touch.clientY, y: -touch.clientX };
    }
    return { x: touch.clientX, y: touch.clientY };
  }

  const prevTouches = new Map();
  let gestureStartTime = 0;
  let lastMoveTime = 0;
  let maxFingers = 0;
  let totalMove = 0;
  let cursorMoved = false;

  // Double-tap-and-drag & edge scroll state
  let pendingDoubleTap = false;
  let smoothedVelocity = 0;
  let dragAnchorTouchId = null;
  let isEdgeScroll = false;
  let edgeScrolled = false;
  let swallowPadGesture = false;

  function computeDragDelta(rawDx, rawDy, dt) {
    const dist = Math.hypot(rawDx, rawDy);
    const rawVel = dist / dt;
    smoothedVelocity = smoothedVelocity * 0.65 + rawVel * 0.35;
    const gain = settings.accel ? Math.min(1.35, 0.78 + smoothedVelocity * 0.45) : 1;
    return {
      dx: rawDx * settings.sensitivity * gain,
      dy: rawDy * settings.sensitivity * gain,
    };
  }

  // 2-finger pinch vs scroll state + inertia
  let twoFingerMode = null; // null | "scroll" | "pinch"
  let twoScrollAxis = null; // null | "vertical" | "horizontal"
  let twoStartCx = 0;
  let twoStartCy = 0;
  let twoStartDist = 0;
  let pinchStepAccum = 0;
  let scrollVelX = 0;
  let scrollVelY = 0;
  let lastScrollTime = 0;
  let momentumRafId = null;

  function stopScrollMomentum() {
    if (momentumRafId !== null) {
      cancelAnimationFrame(momentumRafId);
      momentumRafId = null;
    }
    scrollVelX = 0;
    scrollVelY = 0;
  }

  function startScrollMomentum() {
    if (momentumRafId !== null) {
      cancelAnimationFrame(momentumRafId);
      momentumRafId = null;
    }
    function step() {
      momentumRafId = null;
      scrollVelX *= 0.92;
      scrollVelY *= 0.92;
      if (Math.hypot(scrollVelX, scrollVelY) < 1.2) {
        stopScrollMomentum();
        return;
      }
      queueScroll(scrollVelX, scrollVelY);
      momentumRafId = requestAnimationFrame(step);
    }
    momentumRafId = requestAnimationFrame(step);
  }

  // 3-finger swipe state
  let threeFingerDx = 0;
  let threeFingerDy = 0;
  let threeFingerFired = false;

  // Long-press right click & tap ripple state
  let longPressTimer = null;
  let longPressFired = false;
  let lastTapClientX = 0;
  let lastTapClientY = 0;

  function cancelLongPress() {
    if (longPressTimer !== null) {
      clearTimeout(longPressTimer);
      longPressTimer = null;
    }
  }

  function isButtonlessLayout() {
    return settings.buttonsStyle === "in-pad" || settings.buttonsStyle === "in-pad-visible";
  }

  function getPadRelativePoint(clientX, clientY) {
    const rect = pad.getBoundingClientRect();
    let x = clientX - rect.left;
    let y = clientY - rect.top;
    let w = rect.width;
    let h = rect.height;
    if (isManualLandscapeActive()) {
      x = clientY - rect.top;
      y = rect.right - clientX;
      w = rect.height;
      h = rect.width;
    }
    return {
      rx: w > 0 ? x / w : 0,
      ry: h > 0 ? y / h : 0,
    };
  }

  function isTapInRightClickZone(clientX, clientY) {
    if (!isButtonlessLayout()) return false;
    const mode = settings.clickZoneMode || "bottom";
    const { rx, ry } = getPadRelativePoint(clientX, clientY);
    if (rx < 0.5) return false;
    if (mode === "full") return true;
    const zoneFrac = Math.min(0.5, Math.max(0.15, Number(settings.bottomZoneHeight || 28) / 100));
    return ry >= 1 - zoneFrac;
  }

  function isTapInLeftClickZone(clientX, clientY) {
    if (!isButtonlessLayout()) return false;
    const mode = settings.clickZoneMode || "bottom";
    const { rx, ry } = getPadRelativePoint(clientX, clientY);
    if (rx >= 0.5) return false;
    if (mode === "full") return true;
    const zoneFrac = Math.min(0.5, Math.max(0.15, Number(settings.bottomZoneHeight || 28) / 100));
    return ry >= 1 - zoneFrac;
  }

  function flashSplitHalf(side) {
    const el = side === "right" ? padSplitRight : padSplitLeft;
    if (!el) return;
    el.classList.add("flash");
    setTimeout(() => el.classList.remove("flash"), 160);
  }

  function spawnPadRipple(clientX, clientY) {
    const rect = pad.getBoundingClientRect();
    let x = clientX - rect.left;
    let y = clientY - rect.top;
    if (isManualLandscapeActive()) {
      x = clientY - rect.top;
      y = rect.right - clientX;
    }
    const ripple = document.createElement("span");
    ripple.className = "pad-ripple";
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;
    pad.appendChild(ripple);
    ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
    setTimeout(() => ripple.remove(), 400);
  }

  function syncPrevTouches(touches) {
    prevTouches.clear();
    for (let i = 0; i < touches.length; i++) {
      const t = touches[i];
      prevTouches.set(t.identifier, getPadCoords(t));
    }
  }

  function distance(a, b) {
    const pa = getPadCoords(a);
    const pb = getPadCoords(b);
    return Math.hypot(pa.x - pb.x, pa.y - pb.y);
  }

  function findTouchById(touches, id) {
    for (let i = 0; i < touches.length; i++) {
      if (touches[i].identifier === id) return touches[i];
    }
    return null;
  }

  pad.addEventListener("touchstart", (e) => {
    e.preventDefault();
    if (zenMenu && !zenMenu.classList.contains("hidden")) {
      closeZenMenu();
      swallowPadGesture = true;
      prevTouches.clear();
      return;
    }
    if (swallowPadGesture) {
      return;
    }
    stopScrollMomentum();
    const padTouches = e.targetTouches;
    const count = padTouches.length;

    if (isExternalLeftHeld()) {
      cancelLongPress();
      cancelPendingSingleTap();
      cancelDoubleTapHold();
      pendingDoubleTap = false;
      isEdgeScroll = false;
      if (prevTouches.size === 0 || activeDragTouchId === null || !findTouchById(padTouches, activeDragTouchId)) {
        activeDragTouchId = padTouches[0].identifier;
        smoothedVelocity = 0;
        lastMoveTime = performance.now();
      }
      syncPrevTouches(padTouches);
      return;
    }

    if (prevTouches.size === 0) {
      const now = performance.now();
      cancelLongPress();
      cancelDoubleTapHold();
      longPressFired = false;
      gestureStartTime = now;
      lastMoveTime = now;
      maxFingers = count;
      totalMove = 0;
      smoothedVelocity = 0;
      cursorMoved = false;
      edgeScrolled = false;
      twoFingerMode = null;
      twoScrollAxis = null;
      threeFingerDx = 0;
      threeFingerDy = 0;
      threeFingerFired = false;
      pendingDoubleTap = false;
      isEdgeScroll = false;
      isTwoFingerDrag = false;
      twoFingerDragUsed = false;
      dragAnchorTouchId = null;
      primaryTouchId = null;

      if (count === 1) {
        primaryTouchId = padTouches[0].identifier;
        lastTapClientX = padTouches[0].clientX;
        lastTapClientY = padTouches[0].clientY;
        const rect = pad.getBoundingClientRect();
        isEdgeScroll = isManualLandscapeActive()
          ? padTouches[0].clientY >= rect.bottom - 16
          : padTouches[0].clientX >= rect.right - 16;

        if (
          !isEdgeScroll &&
          pendingSingleTapTimer !== null &&
          !isTapInRightClickZone(padTouches[0].clientX, padTouches[0].clientY)
        ) {
          cancelPendingSingleTap();
          pendingDoubleTap = true;
          doubleTapHoldTimer = setTimeout(() => {
            doubleTapHoldTimer = null;
            if (pendingDoubleTap && prevTouches.size === 1) {
              pendingDoubleTap = false;
              isDoubleTapDrag = true;
              cursorMoved = true;
              smoothedVelocity = 0;
              syncLeftButtonState();
              showBadge("Перетаскивание");
            }
          }, 170);
        } else if (pendingSingleTapTimer !== null) {
          flushPendingSingleTap();
        }

        if (!isEdgeScroll && !isDoubleTapDrag && !pendingDoubleTap && physicalButtonsHeld.size === 0) {
          longPressTimer = setTimeout(() => {
            longPressTimer = null;
            if (!cursorMoved && totalMove < 4 && maxFingers === 1 && prevTouches.size === 1 && !isAnyLeftDragHeld() && physicalButtonsHeld.size === 0) {
              longPressFired = true;
              send({ t: "c", b: "right", d: false });
              haptic(18);
              showBadge("ПКМ");
              spawnPadRipple(lastTapClientX, lastTapClientY);
            }
          }, 550);
        }
      } else {
        flushPendingSingleTap();
        let sumCx = 0;
        let sumCy = 0;
        for (let i = 0; i < count; i++) {
          sumCx += padTouches[i].clientX;
          sumCy += padTouches[i].clientY;
        }
        lastTapClientX = sumCx / count;
        lastTapClientY = sumCy / count;

        if (isDoubleTapDrag) {
          isDoubleTapDrag = false;
          syncLeftButtonState();
        }
        if (count === 2) {
          pinchStepAccum = 0;
          const c0 = getPadCoords(padTouches[0]);
          const c1 = getPadCoords(padTouches[1]);
          twoStartCx = (c0.x + c1.x) / 2;
          twoStartCy = (c0.y + c1.y) / 2;
          twoStartDist = Math.hypot(c0.x - c1.x, c0.y - c1.y);
        }
      }
    } else {
      cancelLongPress();
      cancelDoubleTapHold();
      flushPendingSingleTap();
      pendingDoubleTap = false;
      isEdgeScroll = false;
      if (count > maxFingers) {
        maxFingers = count;
      }
      if (isDoubleTapDrag) {
        isDoubleTapDrag = false;
        syncLeftButtonState();
      }
      if (count >= 2) {
        edgeScrolled = false;
        twoFingerMode = null;
        twoScrollAxis = null;
        stopScrollMomentum();
      }
      if (isTwoFingerDrag) {
        if (count > 2) {
          isTwoFingerDrag = false;
          twoFingerDragUsed = false;
          dragAnchorTouchId = null;
          syncLeftButtonState();
        } else if (count === 2) {
          syncPrevTouches(padTouches);
          return;
        }
      }
      if (count === 2 && !isTwoFingerDrag) {
        pinchStepAccum = 0;
        if (!isExternalLeftHeld() && totalMove < 12 && isTapInLeftClickZone(lastTapClientX, lastTapClientY)) {
          const anchor = (primaryTouchId !== null && findTouchById(padTouches, primaryTouchId)) || padTouches[0];
          isTwoFingerDrag = true;
          twoFingerDragUsed = true;
          dragAnchorTouchId = anchor.identifier;
          syncLeftButtonState();
          showBadge("Перетаскивание");
        } else {
          const c0 = getPadCoords(padTouches[0]);
          const c1 = getPadCoords(padTouches[1]);
          twoStartCx = (c0.x + c1.x) / 2;
          twoStartCy = (c0.y + c1.y) / 2;
          twoStartDist = Math.hypot(c0.x - c1.x, c0.y - c1.y);
        }
      } else if (count === 3) {
        let sumCx = 0;
        let sumCy = 0;
        for (let i = 0; i < count; i++) {
          sumCx += padTouches[i].clientX;
          sumCy += padTouches[i].clientY;
        }
        lastTapClientX = sumCx / count;
        lastTapClientY = sumCy / count;
        threeFingerDx = 0;
        threeFingerDy = 0;
        threeFingerFired = false;
      }
    }

    syncPrevTouches(padTouches);
  }, { passive: false });

  pad.addEventListener("touchmove", (e) => {
    e.preventDefault();
    if (swallowPadGesture) {
      return;
    }
    const padTouches = e.targetTouches;
    const count = padTouches.length;

    if (isExternalLeftHeld()) {
      if (pendingDragDownTimer !== null || count === 0) {
        syncPrevTouches(padTouches);
        return;
      }
      let dragTouch = activeDragTouchId !== null ? findTouchById(padTouches, activeDragTouchId) : null;
      if (!dragTouch) {
        dragTouch = padTouches[0];
        activeDragTouchId = dragTouch.identifier;
      }
      const prev = prevTouches.get(dragTouch.identifier);
      if (prev) {
        const cur = getPadCoords(dragTouch);
        const rawDx = cur.x - prev.x;
        const rawDy = cur.y - prev.y;
        const now = performance.now();
        const dt = Math.min(40, Math.max(4, now - (lastMoveTime || now)));
        lastMoveTime = now;
        const { dx, dy } = computeDragDelta(rawDx, rawDy, dt);
        if (Math.abs(dx) > 0.01 || Math.abs(dy) > 0.01) {
          queueMove(dx, dy);
        }
      }
      syncPrevTouches(padTouches);
      return;
    }

    if (count === 1 && maxFingers === 1) {
      const t = padTouches[0];
      const prev = prevTouches.get(t.identifier);
      if (prev) {
        const cur = getPadCoords(t);
        const rawDx = cur.x - prev.x;
        const rawDy = cur.y - prev.y;
        const dist = Math.hypot(rawDx, rawDy);
        totalMove += dist;
        if (totalMove >= 4 || cursorMoved) {
          cancelLongPress();
        }

        const now = performance.now();
        const dt = Math.min(40, Math.max(4, now - (lastMoveTime || now)));
        lastMoveTime = now;

        if (pendingDoubleTap && totalMove > 4.5) {
          cancelDoubleTapHold();
          pendingDoubleTap = false;
          isDoubleTapDrag = true;
          cursorMoved = true;
          smoothedVelocity = 0;
          syncLeftButtonState();
          showBadge("Перетаскивание");
        }

        if (isEdgeScroll) {
          const dir = settings.naturalScroll ? 1 : -1;
          const sdy = rawDy * settings.scrollSpeed * 10.0 * dir;
          if (Math.abs(sdy) > 0.2) {
            if (totalMove >= 4) {
              edgeScrolled = true;
            }
            queueScroll(0, sdy);
          }
        } else if (!pendingDoubleTap && (cursorMoved || isDoubleTapDrag || totalMove >= 4.5)) {
          cursorMoved = true;
          let dx;
          let dy;
          if (isDoubleTapDrag) {
            ({ dx, dy } = computeDragDelta(rawDx, rawDy, dt));
          } else {
            const rawVel = dist / dt;
            smoothedVelocity = smoothedVelocity * 0.65 + rawVel * 0.35;
            let gain = 1;
            if (settings.accel) {
              gain =
                smoothedVelocity < 0.25
                  ? 0.72 + (smoothedVelocity / 0.25) * 0.28
                  : 1 + Math.min(Math.pow(smoothedVelocity - 0.25, 1.15) * 0.95, 2.2);
            }
            dx = rawDx * settings.sensitivity * gain;
            dy = rawDy * settings.sensitivity * gain;
          }

          if (Math.abs(dx) > 0.01 || Math.abs(dy) > 0.01) {
            queueMove(dx, dy);
          }
        }
      }
    } else if (count === 2 && isTwoFingerDrag) {
      const mover = padTouches[0].identifier === dragAnchorTouchId ? padTouches[1] : padTouches[0];
      const prev = prevTouches.get(mover.identifier);
      if (prev) {
        const cur = getPadCoords(mover);
        const rawDx = cur.x - prev.x;
        const rawDy = cur.y - prev.y;
        const now = performance.now();
        const dt = Math.min(40, Math.max(4, now - (lastMoveTime || now)));
        lastMoveTime = now;
        const { dx, dy } = computeDragDelta(rawDx, rawDy, dt);
        if (Math.abs(dx) > 0.01 || Math.abs(dy) > 0.01) {
          queueMove(dx, dy);
        }
      }
    } else if (count === 2 && maxFingers === 2 && !isTwoFingerDrag) {
      let pinchModeStarted = false;
      const t0 = padTouches[0];
      const t1 = padTouches[1];
      const p0 = prevTouches.get(t0.identifier);
      const p1 = prevTouches.get(t1.identifier);

      if (p0 && p1) {
        const c0 = getPadCoords(t0);
        const c1 = getPadCoords(t1);
        const curCx = (c0.x + c1.x) / 2;
        const curCy = (c0.y + c1.y) / 2;
        const prevCx = (p0.x + p1.x) / 2;
        const prevCy = (p0.y + p1.y) / 2;

        const dcx = curCx - prevCx;
        const dcy = curCy - prevCy;
        totalMove += Math.hypot(dcx, dcy);

        const prevDist = Math.hypot(p0.x - p1.x, p0.y - p1.y);
        const curDist = Math.hypot(c0.x - c1.x, c0.y - c1.y);
        const ddist = curDist - prevDist;

        if (twoFingerMode === null) {
          const netPinch = Math.abs(curDist - twoStartDist);
          const netMove = Math.hypot(curCx - twoStartCx, curCy - twoStartCy);
          if (netPinch > 24 && netPinch > netMove * 1.35) {
            twoFingerMode = "pinch";
            pinchStepAccum = curDist - twoStartDist;
            pinchModeStarted = true;
            showBadge("Масштаб");
          } else if (netMove > 8) {
            twoFingerMode = "scroll";
            const netDx = Math.abs(curCx - twoStartCx);
            const netDy = Math.abs(curCy - twoStartCy);
            twoScrollAxis =
              netDx > netDy * 1.2
                ? "horizontal"
                : "vertical";
          }
        }

        if (twoFingerMode === "pinch") {
          if (!pinchModeStarted) {
            pinchStepAccum += ddist;
          }
          const stepPx = 18;
          while (Math.abs(pinchStepAccum) >= stepPx) {
            const dirSign = pinchStepAccum > 0 ? 1 : -1;
            send({ t: "z", d: dirSign * 120 });
            pinchStepAccum -= dirSign * stepPx;
          }
        } else if (twoFingerMode === "scroll") {
          const dir = settings.naturalScroll ? 1 : -1;
          const scrollDx = twoScrollAxis === "horizontal" ? dcx : 0;
          const scrollDy = twoScrollAxis === "vertical" ? dcy : 0;
          const speed = Math.hypot(scrollDx, scrollDy);
          const scrollBoost = 1 + Math.min(speed * 0.03, 1.5);
          const factor = settings.scrollSpeed * 10.0 * scrollBoost * dir;
          const sdx = -scrollDx * factor;
          const sdy = scrollDy * factor;
          if (Math.abs(sdx) > 0.2 || Math.abs(sdy) > 0.2) {
            queueScroll(sdx, sdy);
            scrollVelX = scrollVelX * 0.6 + sdx * 0.4;
            scrollVelY = scrollVelY * 0.6 + sdy * 0.4;
            lastScrollTime = performance.now();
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
          const c = getPadCoords(t);
          sumDx += c.x - p.x;
          sumDy += c.y - p.y;
          matched++;
        }
      }
      if (matched > 0) {
        const avgDx = sumDx / matched;
        const avgDy = sumDy / matched;
        totalMove += Math.hypot(avgDx, avgDy);
        threeFingerDx += avgDx;
        threeFingerDy += avgDy;

        if (Math.hypot(threeFingerDx, threeFingerDy) > 24) {
          triggerThreeFingerSwipe();
        }
      }
    }

    syncPrevTouches(padTouches);
  }, { passive: false });

  function triggerThreeFingerSwipe() {
    threeFingerFired = true;
    haptic(18);
    if (Math.abs(threeFingerDx) > Math.abs(threeFingerDy)) {
      const action = settings.threeFingerAction || "windows";
      if (action === "windows") {
        if (threeFingerDx > 0) {
          send({ t: "g", n: "alt_tab" });
          showBadge("Окно →");
        } else {
          send({ t: "g", n: "alt_shift_tab" });
          showBadge("← Окно");
        }
      } else if (action === "browser") {
        if (threeFingerDx > 0) {
          send({ t: "g", n: "forward" });
          showBadge("Вперёд →");
        } else {
          send({ t: "g", n: "back" });
          showBadge("← Назад");
        }
      } else if (threeFingerDx > 0) {
        send({ t: "g", n: "desktop_next" });
        showBadge("Рабочий стол →");
      } else {
        send({ t: "g", n: "desktop_prev" });
        showBadge("← Рабочий стол");
      }
    } else if (threeFingerDy < 0) {
      send({ t: "g", n: "task_view" });
      showBadge("Все окна (Win+Tab)");
    } else {
      send({ t: "g", n: "show_desktop" });
      showBadge("Свернуть окна (Win+D)");
    }
  }

  pad.addEventListener("touchend", (e) => {
    e.preventDefault();
    const padTouches = e.targetTouches;
    const remaining = padTouches.length;

    if (swallowPadGesture) {
      if (remaining === 0) {
        swallowPadGesture = false;
        prevTouches.clear();
      }
      return;
    }

    if (isExternalLeftHeld()) {
      if (remaining === 0) {
        activeDragTouchId = null;
        smoothedVelocity = 0;
      } else if (activeDragTouchId === null || !findTouchById(padTouches, activeDragTouchId)) {
        activeDragTouchId = padTouches[0].identifier;
      }
      syncPrevTouches(padTouches);
      return;
    }

    if (
      maxFingers === 3 &&
      !threeFingerFired &&
      remaining < 3 &&
      Math.hypot(threeFingerDx, threeFingerDy) >= 18
    ) {
      triggerThreeFingerSwipe();
    }

    if (isTwoFingerDrag) {
      const anchorStillDown = dragAnchorTouchId !== null && Boolean(findTouchById(padTouches, dragAnchorTouchId));
      if (!anchorStillDown || remaining === 0) {
        isTwoFingerDrag = false;
        dragAnchorTouchId = null;
        syncLeftButtonState();
      }
    }

    if (remaining === 0) {
      const now = performance.now();
      const duration = now - gestureStartTime;
      cancelLongPress();
      cancelDoubleTapHold();

      if (isDoubleTapDrag) {
        isDoubleTapDrag = false;
        syncLeftButtonState();
      } else if (pendingDoubleTap) {
        pendingDoubleTap = false;
        if (!cursorMoved && duration < 240 && totalMove < 6) {
          send({ t: "c", b: "left", d: true });
          haptic(14);
          spawnPadRipple(lastTapClientX, lastTapClientY);
        } else if (!cursorMoved && totalMove < 6) {
          send({ t: "c", b: "left", d: false });
          haptic(10);
          spawnPadRipple(lastTapClientX, lastTapClientY);
        }
      } else if (
        !twoFingerDragUsed &&
        !edgeScrolled &&
        !longPressFired &&
        !threeFingerFired &&
        duration < (maxFingers === 1 ? 240 : maxFingers === 3 ? 350 : 300) &&
        totalMove < (maxFingers === 1 ? 6 : maxFingers === 2 ? 28 : 32) &&
        (maxFingers !== 1 || !cursorMoved)
      ) {
        if (maxFingers === 1) {
          if (isTapInRightClickZone(lastTapClientX, lastTapClientY)) {
            send({ t: "c", b: "right", d: false });
            haptic(14);
            showBadge("ПКМ");
            if (settings.buttonsStyle === "in-pad-visible") {
              flashSplitHalf("right");
            }
            spawnPadRipple(lastTapClientX, lastTapClientY);
          } else {
            const flashLeft =
              settings.buttonsStyle === "in-pad-visible" && isTapInLeftClickZone(lastTapClientX, lastTapClientY);
            pendingSingleTapPayload = { x: lastTapClientX, y: lastTapClientY, flashLeft };
            pendingSingleTapTimer = setTimeout(() => {
              pendingSingleTapTimer = null;
              const payload = pendingSingleTapPayload;
              pendingSingleTapPayload = null;
              if (!payload || isExternalLeftHeld()) return;
              send({ t: "c", b: "left", d: false });
              haptic(10);
              if (payload.flashLeft) {
                flashSplitHalf("left");
              }
              spawnPadRipple(payload.x, payload.y);
            }, 175);
          }
        } else if (maxFingers === 2) {
          send({ t: "c", b: "right", d: false });
          haptic(14);
          showBadge("ПКМ");
          spawnPadRipple(lastTapClientX, lastTapClientY);
        } else if (maxFingers === 3) {
          send({ t: "c", b: "middle", d: false });
          haptic(16);
          showBadge("СКМ");
          spawnPadRipple(lastTapClientX, lastTapClientY);
        }
      } else if (
        maxFingers === 2 &&
        twoFingerMode === "scroll" &&
        now - lastScrollTime < 80 &&
        Math.hypot(scrollVelX, scrollVelY) > 6
      ) {
        startScrollMomentum();
      }
      isEdgeScroll = false;
      edgeScrolled = false;
      longPressFired = false;
      twoFingerDragUsed = false;
      primaryTouchId = null;
      smoothedVelocity = 0;
    }

    syncPrevTouches(padTouches);
  }, { passive: false });

  pad.addEventListener("touchcancel", (e) => {
    e.preventDefault();
    if (
      maxFingers === 3 &&
      !threeFingerFired &&
      Math.hypot(threeFingerDx, threeFingerDy) >= 18
    ) {
      triggerThreeFingerSwipe();
    }
    cancelLongPress();
    cancelPendingSingleTap();
    cancelDoubleTapHold();
    longPressFired = false;
    edgeScrolled = false;
    swallowPadGesture = false;
    smoothedVelocity = 0;
    stopScrollMomentum();
    pendingDoubleTap = false;
    isDoubleTapDrag = false;
    isTwoFingerDrag = false;
    twoFingerDragUsed = false;
    dragAnchorTouchId = null;
    primaryTouchId = null;
    activeDragTouchId = null;
    syncLeftButtonState();
    syncPrevTouches(e.targetTouches);
  }, { passive: false });

  // --- Keep phone screen awake while touchpad is open ---
  let wakeLock = null;
  async function requestWakeLock() {
    if (!("wakeLock" in navigator) || wakeLock !== null) return;
    try {
      wakeLock = await navigator.wakeLock.request("screen");
      wakeLock.addEventListener("release", () => {
        wakeLock = null;
      }, { once: true });
    } catch (_) {}
  }

  function resetTouchState() {
    if (stopActiveKeyRepeat) stopActiveKeyRepeat();
    if (stopActiveVoice) stopActiveVoice();
    cancelLongPress();
    cancelPendingSingleTap();
    cancelDoubleTapHold();
    cancelPendingDragDown();
    closeZenMenu();
    longPressFired = false;
    edgeScrolled = false;
    swallowPadGesture = false;
    smoothedVelocity = 0;
    stopScrollMomentum();
    for (const btnName of physicalButtonsHeld) {
      if (btnName !== "left") {
        send({ t: "mu", b: btnName });
      }
    }
    physicalButtonsHeld.clear();
    if (leftBtn) leftBtn.classList.remove("pressed");
    if (middleBtn) middleBtn.classList.remove("pressed");
    if (rightBtn) rightBtn.classList.remove("pressed");
    if (dragLocked) {
      dragLocked = false;
      dragLockBtn.classList.remove("active");
      if (zenDragItem) zenDragItem.classList.remove("active");
    }
    isDoubleTapDrag = false;
    isTwoFingerDrag = false;
    twoFingerDragUsed = false;
    dragAnchorTouchId = null;
    primaryTouchId = null;
    activeDragTouchId = null;
    syncLeftButtonState();
    if (screenPointerId !== null) {
      releaseScreenPointer(screenPointerId);
    }
    if (touchMoveRafId !== null) {
      cancelAnimationFrame(touchMoveRafId);
      touchMoveRafId = null;
    }
    pendingTouchMoves.clear();
    for (const [pointerId, point] of screenPointers) {
      send({ t: "tu", id: pointerId, ...point });
      try {
        if (screenView.hasPointerCapture && screenView.hasPointerCapture(pointerId)) {
          screenView.releasePointerCapture(pointerId);
        }
      } catch (_) {}
    }
    screenPointers.clear();
    screenTouchClientCoords.clear();
    screenScrollDrag = null;
    screenTwoGesture = null;
    clearInterval(screenTouchHeartbeat);
    screenTouchHeartbeat = null;
    pendingDoubleTap = false;
    cursorMoved = false;
    twoFingerMode = null;
    twoScrollAxis = null;
    threeFingerFired = false;
    maxFingers = 0;
    isEdgeScroll = false;
    prevTouches.clear();
    pendingMoveDx = 0;
    pendingMoveDy = 0;
    pendingScrollDx = 0;
    pendingScrollDy = 0;
  }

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
      if (screenViewOpen) {
        clearTimeout(screenFrameTimer);
        startScreenStream();
        if (!nativeTouchReady) {
          requestNativeTouch();
        }
      }
    } else {
      closeScreenWs();
      closeWebRtcScreen();
      resetTouchState();
    }
  });
  window.addEventListener("focus", ensureConnected);
  window.addEventListener("blur", () => {
    if (stopActiveKeyRepeat) stopActiveKeyRepeat();
  });
  window.addEventListener("pageshow", () => {
    resetTouchState();
    requestWakeLock();
    ensureConnected();
    if (screenViewOpen) {
      clearTimeout(screenFrameTimer);
      startScreenStream();
      if (!nativeTouchReady) {
        requestNativeTouch();
      }
    }
  });
  window.addEventListener("pagehide", () => {
    closeScreenWs();
    closeWebRtcScreen();
    resetTouchState();
  });

  // Prevent iOS Safari pinch/double-tap page zoom outside modals
  document.addEventListener("gesturestart", (e) => {
    if (!e.target.closest || !e.target.closest(".modal")) {
      e.preventDefault();
    }
  }, { passive: false });
  document.addEventListener("gesturechange", (e) => {
    if (!e.target.closest || !e.target.closest(".modal")) {
      e.preventDefault();
    }
  }, { passive: false });

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
})();
