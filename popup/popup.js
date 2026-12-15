(function () {
  "use strict";

  let activeTabId = null;
  let state = {
    enabled: false,
    config: { ...CRT_DEFAULT_CONFIG }
  };

  const els = {
    powerBtn: document.getElementById("powerBtn"),
    powerLed: document.getElementById("powerLed"),
    tabScopeLabel: document.getElementById("tabScopeLabel"),
    restrictedBanner: document.getElementById("restrictedBanner"),
    presetList: document.getElementById("presetList"),
    optSquareCorners: document.getElementById("optSquareCorners"),
    optPixelFonts: document.getElementById("optPixelFonts"),
    optDitherImages: document.getElementById("optDitherImages"),
    optCurvedBezel: document.getElementById("optCurvedBezel"),
    optPowerOnAnim: document.getElementById("optPowerOnAnim"),
    optMotionFlicker: document.getElementById("optMotionFlicker"),
    ctlPixel: document.getElementById("ctlPixel"),
    ctlScan: document.getElementById("ctlScan"),
    ctlDither: document.getElementById("ctlDither"),
    ctlGlow: document.getElementById("ctlGlow"),
    valPixel: document.getElementById("valPixel"),
    valScan: document.getElementById("valScan"),
    valDither: document.getElementById("valDither"),
    valGlow: document.getElementById("valGlow"),
    resetBtn: document.getElementById("resetBtn"),
    saveDefaultBtn: document.getElementById("saveDefaultBtn"),
    toast: document.getElementById("statusToast")
  };

  function showToast(msg) {
    els.toast.textContent = msg;
    setTimeout(() => {
      if (els.toast.textContent === msg) els.toast.textContent = "";
    }, 2000);
  }

  function renderPresets() {
    els.presetList.innerHTML = "";
    Object.values(CRT_PRESETS).forEach((preset) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "preset-card" + (state.config.templateId === preset.id ? " active" : "");
      btn.dataset.presetId = preset.id;

      const swatches = preset.badgeColors
        .map((c) => `<span class="swatch" style="background:${c}"></span>`)
        .join("");

      btn.innerHTML = `
        <div>
          <div class="preset-name">${preset.name}</div>
          <div class="preset-tag">${preset.tagline}</div>
        </div>
        <div class="swatches">${swatches}</div>
      `;

      btn.addEventListener("click", () => {
        // Preserve user's explicit motion/bezel/geometry toggles while adopting template's tuned tube defaults
        const motionPreserve = {
          powerOnAnim: state.config.powerOnAnim,
          motionFlicker: state.config.motionFlicker,
          curvedBezel: state.config.curvedBezel,
          squareCorners: state.config.squareCorners
        };
        state.config = {
          ...CRT_DEFAULT_CONFIG,
          ...preset.defaults,
          ...motionPreserve,
          templateId: preset.id
        };
        if (!state.enabled) state.enabled = true;
        syncUI();
        pushState(false);
      });

      els.presetList.appendChild(btn);
    });
  }

  function syncUI() {
    const c = state.config;
    els.powerBtn.textContent = state.enabled ? "ON" : "OFF";
    els.powerBtn.classList.toggle("on", state.enabled);
    els.powerLed.classList.toggle("on", state.enabled);
    els.tabScopeLabel.textContent = state.enabled ? "THIS TAB ONLY • ACTIVE" : "THIS TAB ONLY • STANDBY";

    els.optSquareCorners.checked = Boolean(c.squareCorners);
    els.optPixelFonts.checked = Boolean(c.pixelFonts);
    els.optDitherImages.checked = Boolean(c.ditherImages);
    els.optCurvedBezel.checked = Boolean(c.curvedBezel);
    els.optPowerOnAnim.checked = Boolean(c.powerOnAnim);
    els.optMotionFlicker.checked = Boolean(c.motionFlicker);

    els.ctlPixel.value = c.pixelScale;
    els.ctlScan.value = c.scanlineStrength;
    els.ctlDither.value = c.ditherStrength;
    els.ctlGlow.value = c.phosphorGlow;

    els.valPixel.textContent = `${c.pixelScale}x`;
    els.valScan.textContent = `${c.scanlineStrength}%`;
    els.valDither.textContent = `${c.ditherStrength}%`;
    els.valGlow.textContent = `${c.phosphorGlow}%`;

    renderPresets();
  }

  function readControlsIntoConfig() {
    state.config = {
      ...state.config,
      squareCorners: els.optSquareCorners.checked,
      pixelFonts: els.optPixelFonts.checked,
      ditherImages: els.optDitherImages.checked,
      curvedBezel: els.optCurvedBezel.checked,
      powerOnAnim: els.optPowerOnAnim.checked,
      motionFlicker: els.optMotionFlicker.checked,
      pixelScale: parseInt(els.ctlPixel.value, 10),
      scanlineStrength: parseInt(els.ctlScan.value, 10),
      ditherStrength: parseInt(els.ctlDither.value, 10),
      phosphorGlow: parseInt(els.ctlGlow.value, 10)
    };
  }

  async function pushState(saveAsDefault = false) {
    if (activeTabId === null) return;
    const res = await chrome.runtime.sendMessage({
      type: "SET_TAB_STATE",
      tabId: activeTabId,
      enabled: state.enabled,
      config: state.config,
      saveAsDefault
    });
    if (res?.result && !res.result.ok && res.result.reason === "restricted_url") {
      els.restrictedBanner.classList.remove("hidden");
    }
  }

  function bindEvents() {
    els.powerBtn.addEventListener("click", () => {
      state.enabled = !state.enabled;
      syncUI();
      pushState(false);
    });

    const liveControls = [
      els.optSquareCorners,
      els.optPixelFonts,
      els.optDitherImages,
      els.optCurvedBezel,
      els.optPowerOnAnim,
      els.optMotionFlicker,
      els.ctlPixel,
      els.ctlScan,
      els.ctlDither,
      els.ctlGlow
    ];

    liveControls.forEach((el) => {
      el.addEventListener("input", () => {
        readControlsIntoConfig();
        syncUI();
        if (state.enabled) pushState(false);
      });
    });

    els.resetBtn.addEventListener("click", () => {
      const preset = CRT_PRESETS[state.config.templateId] || CRT_PRESETS.trinitron;
      state.config = {
        ...CRT_DEFAULT_CONFIG,
        ...preset.defaults,
        templateId: preset.id
      };
      syncUI();
      if (state.enabled) pushState(false);
      showToast("Preset reset to defaults");
    });

    els.saveDefaultBtn.addEventListener("click", async () => {
      readControlsIntoConfig();
      await pushState(true);
      showToast("Saved as default for new tabs");
    });
  }

  async function init() {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    const tab = tabs[0];
    if (!tab) return;
    activeTabId = tab.id;

    const res = await chrome.runtime.sendMessage({
      type: "GET_TAB_STATE",
      tabId: activeTabId
    });

    if (res?.restricted) {
      els.restrictedBanner.classList.remove("hidden");
      els.powerBtn.disabled = true;
    }

    if (res?.state) {
      state = res.state;
    }

    syncUI();
    bindEvents();
  }

  init();
})();
