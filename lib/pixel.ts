import type { Doc, Frame } from "./types";
import { generateId } from "./storage";

export const DEFAULT_PALETTE = [
  "#0f172a", "#1e293b", "#475569", "#94a3b8", "#e2e8f0",
  "#f43f5e", "#f97316", "#eab308", "#84cc16", "#14b8a6",
  "#3b82f6", "#8b5cf6", "#ec4899", "#ffffff", "#000000",
];

export function makeFrame(w: number, h: number): Frame {
  return { id: generateId(), pixels: new Array(w * h).fill("") };
}

export function makeDoc(w = 16, h = 16): Doc {
  return {
    width: w,
    height: h,
    frames: [makeFrame(w, h)],
    activeFrame: 0,
    palette: DEFAULT_PALETTE.slice(),
    activeColor: "#14b8a6",
    tool: "pen",
    fps: 6,
  };
}

export function floodFill(pixels: string[], w: number, h: number, x: number, y: number, color: string): string[] {
  const idx = y * w + x;
  const target = pixels[idx];
  if (target === color) return pixels;
  const out = pixels.slice();
  const stack: [number, number][] = [[x, y]];
  while (stack.length) {
    const [cx, cy] = stack.pop()!;
    if (cx < 0 || cx >= w || cy < 0 || cy >= h) continue;
    if (out[cy * w + cx] !== target) continue;
    out[cy * w + cx] = color;
    stack.push([cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]);
  }
  return out;
}

export function exportPNG(doc: Doc, frameIndex: number, scale = 16): string {
  if (typeof document === "undefined") return "";
  const f = doc.frames[frameIndex];
  if (!f) return "";
  const canvas = document.createElement("canvas");
  canvas.width = doc.width * scale;
  canvas.height = doc.height * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  ctx.imageSmoothingEnabled = false;
  for (let y = 0; y < doc.height; y++) {
    for (let x = 0; x < doc.width; x++) {
      const c = f.pixels[y * doc.width + x];
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x * scale, y * scale, scale, scale);
    }
  }
  return canvas.toDataURL("image/png");
}
