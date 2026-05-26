"use client";

import type { Doc } from "@/lib/types";

interface Props {
  doc: Doc;
  onPick: (i: number) => void;
  onAdd: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

function thumbDataUrl(doc: Doc, i: number): string {
  if (typeof document === "undefined") return "";
  const f = doc.frames[i];
  if (!f) return "";
  const c = document.createElement("canvas");
  c.width = doc.width;
  c.height = doc.height;
  const ctx = c.getContext("2d");
  if (!ctx) return "";
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, c.width, c.height);
  for (let p = 0; p < f.pixels.length; p++) {
    const col = f.pixels[p];
    if (!col) continue;
    ctx.fillStyle = col;
    ctx.fillRect(p % doc.width, Math.floor(p / doc.width), 1, 1);
  }
  return c.toDataURL();
}

export default function FrameStrip({ doc, onPick, onAdd, onDuplicate, onDelete }: Props) {
  return (
    <div className="flex gap-2 overflow-x-auto items-center">
      {doc.frames.map((f, i) => (
        <button
          key={f.id}
          onClick={() => onPick(i)}
          className={`relative shrink-0 w-14 h-14 rounded-md border-2 ${
            doc.activeFrame === i ? "border-teal-400" : "border-slate-700"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={thumbDataUrl(doc, i)}
            alt={`frame ${i + 1}`}
            className="w-full h-full object-contain rounded-sm"
            style={{ imageRendering: "pixelated" }}
          />
          <span className="absolute bottom-0 right-0 text-[10px] text-slate-300 bg-slate-900/70 px-1 rounded-tl">
            {i + 1}
          </span>
        </button>
      ))}
      <div className="flex flex-col gap-1 ml-2">
        <button onClick={onAdd} className="tool-btn-ghost text-xs px-2 py-1">+ frame</button>
        <button onClick={onDuplicate} className="tool-btn-ghost text-xs px-2 py-1">copy</button>
        <button onClick={onDelete} className="tool-btn-ghost text-xs px-2 py-1">delete</button>
      </div>
    </div>
  );
}
