(function (root) {
  "use strict";

  if (root.__CRT_ENGINE_LOADED__) return;
  root.__CRT_ENGINE_LOADED__ = true;

  const FONT_STYLE_ID = "__crt-font-faces__";
  const MODE_CLASSES = [
    "crt-mode-trinitron",
    "crt-mode-green",
    "crt-mode-amber",
    "crt-mode-mono",
    "crt-mode-ega",
    "crt-mode-vhs"
  ];

  function ensureFontFaces() {
    if (document.getElementById(FONT_STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = FONT_STYLE_ID;
    style.setAttribute("data-crt-ui", "1");
    style.textContent = `
      @font-face {
        font-family: 'RetroVT323';
        src: url('${chrome.runtime.getURL("assets/fonts/VT323-Regular.ttf")}') format('truetype');
        font-display: swap;
      }
      @font-face {
        font-family: 'RetroSilkscreen';
        src: url('${chrome.runtime.getURL("assets/fonts/Silkscreen-Regular.ttf")}') format('truetype');
        font-weight: 400;
        font-display: swap;
      }
      @font-face {
        font-family: 'RetroSilkscreen';
        src: url('${chrome.runtime.getURL("assets/fonts/Silkscreen-Bold.ttf")}') format('truetype');
        font-weight: 700;
        font-display: swap;
      }
      @font-face {
        font-family: 'RetroPressStart';
        src: url('${chrome.runtime.getURL("assets/fonts/PressStart2P-Regular.ttf")}') format('truetype');
        font-display: swap;
      }
      /* Press Start 2P glyphs are ~1em wide, so wide-column pages overflow at their native heading sizes. size-adjust shrinks the glyphs without changing the page's font-size or line-height. */
      @font-face {
        font-family: 'RetroPressStartCompact';
        src: url('${chrome.runtime.getURL("assets/fonts/PressStart2P-Regular.ttf")}') format('truetype');
        font-display: swap;
        size-adjust: 70%;
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  function apply(enabled, rawConfig) {
    const html = document.documentElement;
    const config = { ...root.CRT_DEFAULT_CONFIG, ...(rawConfig || {}) };
    const preset = root.CRT_PRESETS[config.templateId] || root.CRT_PRESETS.trinitron;

    MODE_CLASSES.forEach((cls) => html.classList.remove(cls));

    if (!enabled) {
      html.classList.remove(
        "crt-active",
        "crt-pixel-fonts",
        "crt-square-corners",
        "crt-curved-bezel",
        "crt-power-anim",
        "crt-motion-flicker"
      );
      root.__CRT_OVERLAY__?.removeOverlay();
      root.__CRT_IMAGE_DITHER__?.apply(false, config, preset);
      return;
    }

    ensureFontFaces();

    const wasActive = html.classList.contains("crt-active");
    html.classList.add("crt-active");
    html.classList.add(preset.id === "trinitron" ? "crt-mode-trinitron" : `crt-mode-${preset.paletteMode}`);

    html.classList.toggle("crt-pixel-fonts", Boolean(config.pixelFonts));
    html.classList.toggle("crt-square-corners", Boolean(config.squareCorners));
    html.classList.toggle("crt-curved-bezel", Boolean(config.curvedBezel));
    html.classList.toggle("crt-motion-flicker", Boolean(config.motionFlicker));

    if (!wasActive && config.powerOnAnim) {
      html.classList.add("crt-power-anim");
      setTimeout(() => html.classList.remove("crt-power-anim"), 450);
    } else if (!config.powerOnAnim) {
      html.classList.remove("crt-power-anim");
    }

    html.style.setProperty("--crt-font-body", preset.fontBody);
    html.style.setProperty("--crt-font-heading", preset.fontHeading);

    root.__CRT_OVERLAY__?.updateOverlay(config, preset);
    root.__CRT_IMAGE_DITHER__?.apply(true, config, preset);
  }

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg?.type === "CRT_APPLY_STATE") {
      apply(msg.enabled, msg.config);
      sendResponse({ ok: true });
    }
  });

  root.__CRT_THEME_ENGINE__ = { apply };
})(window);
