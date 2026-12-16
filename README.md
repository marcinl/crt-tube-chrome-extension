# RetroTube CRT — Chrome Extension (Manifest V3)

Turn any website into a vintage CRT tube TV or classic computer monitor with bundled offline pixel fonts, Bayer-dithered graphics, sharp retro UI styling, and selectable visual templates.

## Visual Templates

- **90s Trinitron TV** — RGB aperture grille, warm phosphor bloom, subtle RGB shift, pixel sans (`Silkscreen`)
- **IBM Green P39** — Monochrome `#33FF66` green phosphor terminal with Bayer dithering & heavy scanlines (`VT323`)
- **Amber P3 Monitor** — Warm `#FFB000` amber MDA monitor over deep sepia-black glass (`VT323`)
- **B&W Mono P4** — Neutral white-phosphor gray on black (`#d8d8d8`), 5-level gray Bayer dithering & heavy scanlines (`VT323`)
- **16-Color EGA (1988)** — True 16-color EGA palette quantization, 4x4 Bayer dithering, chunky pixels & beveled controls (`Press Start 2P` + `Silkscreen`)
- **VHS Broadcast TV** — NTSC chroma warmth, heavy scanlines, optional tracking band & retro OSD typography

## Screenshots

The same page (`bbc.com/news`) rendered with each template:

| Screenshot | Monitor effect |
| --- | --- |
| ![90s Trinitron TV](assets/screenshots/trinitron-tv.png) | **90s Trinitron TV** — Full-colour display with an RGB aperture-grille mask, warm phosphor bloom, light scanlines and Silkscreen pixel-sans typography. |
| ![IBM Green P39](assets/screenshots/ibm-green-p39.png) | **IBM Green P39** — Monochrome `#33FF66` green phosphor terminal. All colours are mapped to green, images are Bayer-dithered, and text is set in VT323. |
| ![Amber P3 Monitor](assets/screenshots/amber-p3.png) | **Amber P3 Monitor** — Warm `#FFB000` amber MDA-style monochrome on a deep sepia-black screen, with dithered images and VT323 text. |
| ![B&W Mono P4](assets/screenshots/bw-mono-p4.png) | **B&W Mono P4** — Neutral gray-scale phosphor on black. Site accent colours are desaturated, images are quantized to five gray levels with Bayer dithering, and text is set in VT323. |
| ![16-Color EGA](assets/screenshots/ega-16-color.png) | **16-Color EGA (1988)** — True 16-colour EGA palette quantization with 4x4 Bayer dithering, chunky pixels and Press Start 2P headings. |
| ![VHS Broadcast TV with curved bezel](assets/screenshots/vhs-broadcast.png) | **VHS Broadcast TV (curved bezel on)** — NTSC chroma warmth, heavy scanlines and OSD-style typography, framed by the optional rounded tube bezel with glass vignette. |

## How to Install in Google Chrome

1. Unzip `crt-web-tv-extension.zip` (or use the unzipped `crt-web-tv-extension/` folder directly).
2. Open Chrome and navigate to `chrome://extensions`.
3. Enable **Developer mode** using the toggle in the top-right corner.
4. Click **Load unpacked** and select the `crt-web-tv-extension` folder (the folder containing `manifest.json`).
5. Pin **RetroTube CRT** from the puzzle-piece Extensions menu in Chrome's toolbar.
6. Open any website tab (e.g., `https://lovable.dev/templates`), click the **RetroTube CRT** icon, and click **OFF → ON** (or click any template card) to activate it **for that tab only**.

## Configuration Options

- **Per-Tab Activation:** Enabled tabs stay active across page reloads and links in that tab while leaving all other tabs unaffected.
- **Square Corners & Retro UI (On by default):** Toggleable in the popup if you want to keep original rounded website corners.
- **Curved CRT Bezel (Off by default):** Optional rounded tube frame & glass glare vignette.
- **Motion & Extras (Off by default):** Optional CRT power-on beam animation and subtle flicker / VHS tracking band.
