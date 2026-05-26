"use client";

import { useEffect, useRef } from "react";
import type { Doc } from "@/lib/types";

interface Props {
  doc: Doc;
  onionFrame: number | null;
  onPaint: (x: number, y: number) => void;
}

export default function Canvas({ doc, onionFrame, onPaint }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const downRef = useRef(false);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const cell = c.width / doc.width;
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, c.width, c.height);

    // checker bg
    for (let y = 0; y < doc.height; y++) {
      for (let x = 0; x < doc.width; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? "#1e293b" : "#0f172a";
        ctx.fillRect(x * cell, y * cell, cell, cell);
      }
    }

    // onion frame (faded)
    if (onionFrame !== null && doc.frames[onionFrame]) {
      const f = doc.frames[onionFrame];
      ctx.globalAlpha = 0.25;
      for (let i = 0; i < f.pixels.length; i++) {
        const c2 = f.pixels[i];
        if (!c2) continue;
        const x = i % doc.width;
        const y = Math.floor(i / doc.width);
        ctx.fillStyle = c2;
        ctx.fillRect(x * cell, y * cell, cell, cell);
      }
      ctx.globalAlpha = 1;
    }

    // active frame
    const f = doc.frames[doc.activeFrame];
    if (f) {
      for (let i = 0; i < f.pixels.length; i++) {
        const c2 = f.pixels[i];
        if (!c2) continue;
        const x = i % doc.width;
        const y = Math.floor(i / doc.width);
        ctx.fillStyle = c2;
        ctx.fillRect(x * cell, y * cell, cell, cell);
      }
    }

    // grid lines
    ctx.strokeStyle = "rgba(148,163,184,0.15)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= doc.width; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cell + 0.5, 0);
      ctx.lineTo(i * cell + 0.5, c.height);
      ctx.stroke();
    }
    for (let i = 0; i <= doc.height; i++) {
      ctx.beginPath();
      ctx.moveTo(0, i * cell + 0.5);
      ctx.lineTo(c.width, i * cell + 0.5);
      ctx.stroke();
    }
  }, [doc, onionFrame]);

  const pickFromEvent = (e: { clientX: number; clientY: number }) => {
    const c = ref.current;
    if (!c) return;
    const rect = c.getBoundingClientRect();
    const cell = c.width / doc.width;
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * doc.width);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * doc.height);
    if (x < 0 || x >= doc.width || y < 0 || y >= doc.height) return;
    onPaint(x, y);
    void cell;
  };

  return (
    <canvas
      ref={ref}
      width={512}
      height={512}
      className="rounded-lg border border-slate-700 cursor-crosshair w-full max-w-[512px] aspect-square"
      onMouseDown={(e) => { downRef.current = true; pickFromEvent(e); }}
      onMouseMove={(e) => { if (downRef.current) pickFromEvent(e); }}
      onMouseUp={() => { downRef.current = false; }}
      onMouseLeave={() => { downRef.current = false; }}
    />
  );
}
