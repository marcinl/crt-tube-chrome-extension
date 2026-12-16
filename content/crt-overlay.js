(function (root) {
  "use strict";

  const OVERLAY_ID = "__crt-tube-overlay__";
  const SVG_ID = "__crt-svg-filters__";

  function ensureSvgFilters() {
    if (document.getElementById(SVG_ID)) return;
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.id = SVG_ID;
    svg.setAttribute("data-crt-ui", "1");
    svg.setAttribute("aria-hidden", "true");
    svg.style.cssText = "position:fixed;width:0;height:0;pointer-events:none;opacity:0;";

    svg.innerHTML = `
      <defs>
        <filter id="crt-filter-trinitron" color-interpolation-filters="sRGB">
          <feComponentTransfer>
            <feFuncR type="linear" slope="1.12" intercept="-0.03"/>
            <feFuncG type="linear" slope="1.10" intercept="-0.02"/>
            <feFuncB type="linear" slope="1.06" intercept="-0.01"/>
          </feComponentTransfer>
          <feColorMatrix type="saturate" values="1.18"/>
        </filter>

        <filter id="crt-filter-green" color-interpolation-filters="sRGB">
          <feColorMatrix type="matrix" values="
            0.05 0.15 0.03 0 0.01
            0.28 0.65 0.12 0 0.03
            0.08 0.22 0.05 0 0.01
            0    0    0    1 0"/>
          <feComponentTransfer>
            <feFuncR type="discrete" tableValues="0.01 0.04 0.12 0.28 0.55"/>
            <feFuncG type="discrete" tableValues="0.04 0.22 0.52 0.82 1.0"/>
            <feFuncB type="discrete" tableValues="0.02 0.08 0.20 0.36 0.62"/>
          </feComponentTransfer>
        </filter>

        <filter id="crt-filter-amber" color-interpolation-filters="sRGB">
          <feColorMatrix type="matrix" values="
            0.35 0.72 0.14 0 0.03
            0.20 0.44 0.08 0 0.01
            0.03 0.08 0.02 0 0.00
            0    0    0    1 0"/>
          <feComponentTransfer>
            <feFuncR type="discrete" tableValues="0.04 0.30 0.65 0.92 1.0"/>
            <feFuncG type="discrete" tableValues="0.02 0.15 0.38 0.62 0.86"/>
            <feFuncB type="discrete" tableValues="0.00 0.02 0.06 0.18 0.40"/>
          </feComponentTransfer>
        </filter>

        <filter id="crt-filter-mono" color-interpolation-filters="sRGB">
          <feColorMatrix type="matrix" values="
            0.299 0.587 0.114 0 0
            0.299 0.587 0.114 0 0
            0.299 0.587 0.114 0 0
            0     0     0     1 0"/>
          <feComponentTransfer>
            <feFuncR type="discrete" tableValues="0.03 0.25 0.50 0.75 0.94"/>
            <feFuncG type="discrete" tableValues="0.03 0.25 0.50 0.75 0.94"/>
            <feFuncB type="discrete" tableValues="0.03 0.25 0.50 0.75 0.94"/>
          </feComponentTransfer>
        </filter>

        <filter id="crt-filter-ega" color-interpolation-filters="sRGB">
          <feComponentTransfer>
            <feFuncR type="discrete" tableValues="0 0.33 0.67 1"/>
            <feFuncG type="discrete" tableValues="0 0.33 0.67 1"/>
            <feFuncB type="discrete" tableValues="0 0.33 0.67 1"/>
          </feComponentTransfer>
          <feColorMatrix type="saturate" values="1.35"/>
        </filter>

        <filter id="crt-filter-vhs" color-interpolation-filters="sRGB">
          <feColorMatrix type="saturate" values="1.28"/>
          <feComponentTransfer>
            <feFuncR type="linear" slope="1.15" intercept="-0.02"/>
            <feFuncG type="linear" slope="1.04" intercept="0"/>
            <feFuncB type="linear" slope="1.08" intercept="0.02"/>
          </feComponentTransfer>
        </filter>
      </defs>
    `;
    document.documentElement.appendChild(svg);
  }

  function ensureOverlay() {
    ensureSvgFilters();
    let overlay = document.getElementById(OVERLAY_ID);
    if (overlay) return overlay;

    overlay = document.createElement("div");
    overlay.id = OVERLAY_ID;
    overlay.setAttribute("data-crt-ui", "1");
    overlay.setAttribute("aria-hidden", "true");
    overlay.innerHTML = `
      <div id="__crt-scanlines__" data-crt-ui="1"></div>
      <div id="__crt-grille__" data-crt-ui="1"></div>
      <div id="__crt-vhs-band__" data-crt-ui="1"></div>
      <div id="__crt-vignette__" data-crt-ui="1"></div>
      <div id="__crt-bezel__" data-crt-ui="1"></div>
    `;
    document.documentElement.appendChild(overlay);
    return overlay;
  }

  function removeOverlay() {
    const overlay = document.getElementById(OVERLAY_ID);
    if (overlay) overlay.remove();
    const svg = document.getElementById(SVG_ID);
    if (svg) svg.remove();
  }

  function updateOverlay(config, preset) {
    // Sub-frames only need the CSS variables and SVG filters; the top frame's overlay already covers them.
    const isTop = window === window.top;
    const overlay = isTop ? ensureOverlay() : null;
    if (!isTop) ensureSvgFilters();
    const grille = document.getElementById("__crt-grille__");
    const rootStyle = document.documentElement.style;

    rootStyle.setProperty("--crt-scanline-alpha", (config.scanlineStrength / 100 * 0.72).toFixed(3));
    rootStyle.setProperty("--crt-glow-px", `${(config.phosphorGlow / 100 * 8).toFixed(1)}px`);

    if (preset.grilleType === "aperture") {
      rootStyle.setProperty("--crt-grille-alpha", "0.15");
      if (grille) grille.style.display = "block";
    } else if (preset.grilleType === "shadow") {
      rootStyle.setProperty("--crt-grille-alpha", "0.10");
      if (grille) grille.style.display = "block";
    } else if (grille) {
      grille.style.display = "none";
    }

    if (config.ditherImages) {
      rootStyle.setProperty("--crt-media-filter", `url(#crt-filter-${preset.paletteMode})`);
    } else {
      rootStyle.setProperty("--crt-media-filter", "none");
    }

    if (overlay) overlay.style.display = "block";
  }

  root.__CRT_OVERLAY__ = {
    updateOverlay,
    removeOverlay
  };
})(window);
