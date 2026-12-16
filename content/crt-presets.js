(function (root) {
  "use strict";

  const CRT_PRESETS = {
    trinitron: {
      id: "trinitron",
      name: "90s Trinitron TV",
      tagline: "Aperture grille RGB mask, warm bloom & crisp pixel sans",
      badgeColors: ["#0f172a", "#ef4444", "#22c55e", "#3b82f6"],
      fontBody: "'RetroSilkscreen', monospace",
      fontHeading: "'RetroSilkscreen', monospace",
      paletteMode: "color",
      paletteHex: null,
      grilleType: "aperture",
      defaults: {
        scanlineStrength: 38,
        pixelScale: 2,
        ditherStrength: 20,
        phosphorGlow: 45,
        squareCorners: true,
        pixelFonts: true,
        ditherImages: true,
        curvedBezel: false,
        powerOnAnim: false,
        motionFlicker: false
      }
    },
    green: {
      id: "green",
      name: "IBM Green P39",
      tagline: "Monochrome #33FF66 phosphor terminal & Bayer dithering",
      badgeColors: ["#041208", "#0d6b2d", "#33ff66", "#a7ffbe"],
      fontBody: "'RetroVT323', monospace",
      fontHeading: "'RetroVT323', monospace",
      paletteMode: "green",
      paletteHex: {
        bg: "#041007",
        surface: "#081c0d",
        text: "#33ff66",
        muted: "#1eb848",
        border: "#22c55e",
        accent: "#86ff9e"
      },
      grilleType: "scanline",
      defaults: {
        scanlineStrength: 48,
        pixelScale: 2,
        ditherStrength: 75,
        phosphorGlow: 65,
        squareCorners: true,
        pixelFonts: true,
        ditherImages: true,
        curvedBezel: false,
        powerOnAnim: false,
        motionFlicker: false
      }
    },
    amber: {
      id: "amber",
      name: "Amber P3 Monitor",
      tagline: "Warm #FFB000 MDA phosphor over deep sepia-black glass",
      badgeColors: ["#120902", "#92400e", "#ffb000", "#fde68a"],
      fontBody: "'RetroVT323', monospace",
      fontHeading: "'RetroVT323', monospace",
      paletteMode: "amber",
      paletteHex: {
        bg: "#120802",
        surface: "#1f1005",
        text: "#ffb000",
        muted: "#d97706",
        border: "#f59e0b",
        accent: "#ffe082"
      },
      grilleType: "scanline",
      defaults: {
        scanlineStrength: 46,
        pixelScale: 2,
        ditherStrength: 75,
        phosphorGlow: 60,
        squareCorners: true,
        pixelFonts: true,
        ditherImages: true,
        curvedBezel: false,
        powerOnAnim: false,
        motionFlicker: false
      }
    },
    mono: {
      id: "mono",
      name: "B&W Mono P4",
      tagline: "Neutral white-phosphor gray on black, 5-level gray dithering",
      badgeColors: ["#0a0a0a", "#4a4a4a", "#b0b0b0", "#f2f2f2"],
      fontBody: "'RetroVT323', monospace",
      fontHeading: "'RetroVT323', monospace",
      paletteMode: "mono",
      paletteHex: {
        bg: "#0a0a0a",
        surface: "#141414",
        text: "#d8d8d8",
        muted: "#8a8a8a",
        border: "#b0b0b0",
        accent: "#ffffff"
      },
      grilleType: "scanline",
      defaults: {
        scanlineStrength: 46,
        pixelScale: 2,
        ditherStrength: 75,
        phosphorGlow: 50,
        squareCorners: true,
        pixelFonts: true,
        ditherImages: true,
        curvedBezel: false,
        powerOnAnim: false,
        motionFlicker: false
      }
    },
    ega: {
      id: "ega",
      name: "16-Color EGA (1988)",
      tagline: "True 16-color EGA quantization, chunky pixels & beveled UI",
      badgeColors: ["#0000aa", "#00aaaa", "#ff55ff", "#ffff55"],
      fontBody: "'RetroSilkscreen', monospace",
      fontHeading: "'RetroPressStartCompact', monospace",
      paletteMode: "ega",
      paletteHex: null,
      grilleType: "shadow",
      defaults: {
        scanlineStrength: 22,
        pixelScale: 3,
        ditherStrength: 95,
        phosphorGlow: 15,
        squareCorners: true,
        pixelFonts: true,
        ditherImages: true,
        curvedBezel: false,
        powerOnAnim: false,
        motionFlicker: false
      }
    },
    vhs: {
      id: "vhs",
      name: "VHS Broadcast TV",
      tagline: "NTSC chroma bleed, heavy scanlines & retro OSD typography",
      badgeColors: ["#18141c", "#ec4899", "#38bdf8", "#facc15"],
      fontBody: "'RetroVT323', monospace",
      fontHeading: "'RetroPressStartCompact', monospace",
      paletteMode: "vhs",
      paletteHex: null,
      grilleType: "aperture",
      defaults: {
        scanlineStrength: 54,
        pixelScale: 2,
        ditherStrength: 25,
        phosphorGlow: 55,
        squareCorners: true,
        pixelFonts: true,
        ditherImages: true,
        curvedBezel: false,
        powerOnAnim: false,
        motionFlicker: false
      }
    }
  };

  const DEFAULT_CONFIG = {
    templateId: "trinitron",
    ...CRT_PRESETS.trinitron.defaults
  };

  root.CRT_PRESETS = CRT_PRESETS;
  root.CRT_DEFAULT_CONFIG = DEFAULT_CONFIG;
})(typeof globalThis !== "undefined" ? globalThis : window);
