# 05 — Pixel Studio

A pixel-art editor with multiple frames, animation playback, onion skinning, palette management,
and PNG export — all built on a raw `<canvas>` and hand-written flood fill.

## What's interesting

- **Hand-rolled flood fill** in `lib/pixel.ts` (iterative stack-based BFS, color-equality comparison).
- **Frames + animation timeline** with thumbnail previews (each thumbnail is rendered to a hidden
  off-screen canvas at 1:1 then upscaled with `image-rendering: pixelated`).
- **Onion skin overlay** of the previous frame at 25% opacity for tween-by-eye animation.
- **PNG export** by re-rasterizing the active frame to an off-screen canvas at 16× scale and
  triggering a download from a data URL — no upload, no server.
- **Tools:** pen, eraser, flood fill, eyedropper. Drag-to-paint via mousedown tracking.

## Stored in localStorage

The full doc (all frames, palette, current selection) auto-saves on every change.
