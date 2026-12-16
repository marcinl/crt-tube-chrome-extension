(function (root) {
  "use strict";

  const BAYER_4X4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ].map((row) => row.map((v) => (v + 0.5) / 16 - 0.5));

  const EGA_PALETTE = [
    [0, 0, 0], [0, 0, 170], [0, 170, 0], [0, 170, 170],
    [170, 0, 0], [170, 0, 170], [170, 85, 0], [170, 170, 170],
    [85, 85, 85], [85, 85, 255], [85, 255, 85], [85, 255, 255],
    [255, 85, 85], [255, 85, 255], [255, 255, 85], [255, 255, 255]
  ];

  const originalState = new WeakMap();
  const processedImages = new Set();
  let observer = null;
  let activeConfig = null;
  let activePreset = null;
  let isActive = false;

  function nearestEga(r, g, b) {
    let best = EGA_PALETTE[0];
    let bestDist = Infinity;
    for (let i = 0; i < 16; i++) {
      const dr = r - EGA_PALETTE[i][0];
      const dg = g - EGA_PALETTE[i][1];
      const db = b - EGA_PALETTE[i][2];
      const dist = dr * dr + dg * dg + db * db;
      if (dist < bestDist) {
        bestDist = dist;
        best = EGA_PALETTE[i];
      }
    }
    return best;
  }

  function ditherImage(img, config, preset) {
    if (!img || img.dataset.crtUi === "1") return;
    if (!img.complete || img.naturalWidth < 28 || img.naturalHeight < 28) return;
    const srcNow = img.currentSrc || img.src || "";
    if (!srcNow || srcNow.startsWith("data:image/svg+xml") || srcNow.endsWith(".svg")) return;

    if (!originalState.has(img)) {
      originalState.set(img, {
        src: img.getAttribute("src"),
        srcset: img.getAttribute("srcset")
      });
    }

    const orig = originalState.get(img);
    const key = `${preset.id}:${config.pixelScale}:${config.ditherStrength}`;
    if (img.dataset.crtDitherKey === key) return;

    // Target low-res pixel buffer for authentic retro graphics
    const rect = img.getBoundingClientRect();
    const dispW = Math.max(48, Math.min(420, Math.round((rect.width || img.naturalWidth) / Math.max(1, config.pixelScale))));
    const aspect = img.naturalHeight / img.naturalWidth;
    const dispH = Math.max(32, Math.round(dispW * aspect));

    const canvas = document.createElement("canvas");
    canvas.width = dispW;
    canvas.height = dispH;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    try {
      ctx.drawImage(img, 0, 0, dispW, dispH);
      const imageData = ctx.getImageData(0, 0, dispW, dispH);
      const data = imageData.data;
      const dAmt = (config.ditherStrength || 0) / 100;
      const mode = preset.paletteMode;

      for (let y = 0; y < dispH; y++) {
        for (let x = 0; x < dispW; x++) {
          const i = (y * dispW + x) * 4;
          const a = data[i + 3];
          if (a < 16) continue;

          let r = data[i];
          let g = data[i + 1];
          let b = data[i + 2];
          const bayer = BAYER_4X4[y & 3][x & 3];

          if (mode === "green" || mode === "amber" || mode === "mono") {
            const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
            const q = Math.max(0, Math.min(1, Math.round((lum + bayer * 0.28 * dAmt) * 5) / 5));
            if (mode === "green") {
              r = 4 + q * 115;
              g = 12 + q * 243;
              b = 6 + q * 135;
            } else if (mode === "amber") {
              r = 12 + q * 243;
              g = 5 + q * 195;
              b = 2 + q * 72;
            } else {
              // Equal channels keep the image strictly neutral gray.
              r = g = b = 8 + q * 232;
            }
          } else if (mode === "ega") {
            const dr = Math.max(0, Math.min(255, r + bayer * 72 * dAmt));
            const dg = Math.max(0, Math.min(255, g + bayer * 72 * dAmt));
            const db = Math.max(0, Math.min(255, b + bayer * 72 * dAmt));
            const ega = nearestEga(dr, dg, db);
            r = ega[0];
            g = ega[1];
            b = ega[2];
          } else {
            // Color CRT (Trinitron / VHS) subtle dithering + contrast
            const shift = bayer * 26 * dAmt;
            r = Math.max(0, Math.min(255, (r - 6) * 1.08 + shift));
            g = Math.max(0, Math.min(255, (g - 4) * 1.06 + shift));
            b = Math.max(0, Math.min(255, (b - 2) * 1.04 + shift));
          }

          data[i] = r;
          data[i + 1] = g;
          data[i + 2] = b;
        }
      }

      ctx.putImageData(imageData, 0, 0);
      const dataUrl = canvas.toDataURL("image/png");
      if (orig.srcset !== null) img.removeAttribute("srcset");
      img.src = dataUrl;
      img.dataset.crtDithered = "1";
      img.dataset.crtDitherKey = key;
      processedImages.add(img);
    } catch (_) {
      // Cross-origin image tainted canvas: SVG filter fallback in CSS handles it cleanly.
      img.removeAttribute("data-crt-dithered");
    }
  }

  function restoreAllImages() {
    processedImages.forEach((img) => {
      const orig = originalState.get(img);
      if (!orig) return;
      if (orig.src !== null) img.setAttribute("src", orig.src);
      if (orig.srcset !== null) img.setAttribute("srcset", orig.srcset);
      delete img.dataset.crtDithered;
      delete img.dataset.crtDitherKey;
    });
    processedImages.clear();
  }

  function processVisibleImages() {
    if (!isActive || !activeConfig || !activePreset || !activeConfig.ditherImages) return;
    const imgs = document.querySelectorAll("img");
    imgs.forEach((img) => {
      if (img.complete) {
        ditherImage(img, activeConfig, activePreset);
      } else {
        img.addEventListener("load", () => {
          if (isActive && activeConfig?.ditherImages) {
            ditherImage(img, activeConfig, activePreset);
          }
        }, { once: true });
      }
    });
  }

  function startObserver() {
    if (observer) return;
    let timer = null;
    observer = new MutationObserver(() => {
      if (!isActive) return;
      clearTimeout(timer);
      timer = setTimeout(processVisibleImages, 150);
    });
    if (document.body) {
      observer.observe(document.body, { childList: true, subtree: true });
    }
  }

  function stopObserver() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
  }

  function apply(enabled, config, preset) {
    isActive = Boolean(enabled);
    activeConfig = config;
    activePreset = preset;

    restoreAllImages();
    if (isActive && config.ditherImages) {
      // Wait a tick if images were just restored from cache before re-dithering
      setTimeout(() => {
        if (isActive && activeConfig?.ditherImages) {
          processVisibleImages();
          startObserver();
        }
      }, 40);
    } else {
      stopObserver();
    }
  }

  root.__CRT_IMAGE_DITHER__ = {
    apply
  };
})(window);
