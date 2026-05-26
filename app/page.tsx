"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Doc, Tool } from "@/lib/types";
import { exportPNG, floodFill, makeDoc, makeFrame } from "@/lib/pixel";
import { generateId, load, save } from "@/lib/storage";
import Canvas from "@/components/Canvas";
import FrameStrip from "@/components/FrameStrip";

const STORAGE_KEY = "pixel-studio-v1";

export default function Page() {
  const [doc, setDoc] = useState<Doc>(makeDoc());
  const [onion, setOnion] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [previewFrame, setPreviewFrame] = useState(0);
  const playRef = useRef<number | null>(null);

  useEffect(() => {
    const d = load<Doc | null>(STORAGE_KEY, null);
    if (d && d.frames && d.frames.length > 0) setDoc(d);
  }, []);

  useEffect(() => { save(STORAGE_KEY, doc); }, [doc]);

  // play loop
  useEffect(() => {
    if (!playing) {
      if (playRef.current) window.clearInterval(playRef.current);
      playRef.current = null;
      return;
    }
    let i = 0;
    setPreviewFrame(0);
    playRef.current = window.setInterval(() => {
      i = (i + 1) % doc.frames.length;
      setPreviewFrame(i);
    }, 1000 / Math.max(1, doc.fps));
    return () => {
      if (playRef.current) window.clearInterval(playRef.current);
    };
  }, [playing, doc.fps, doc.frames.length]);

  const paint = (x: number, y: number) => {
    setDoc((d) => {
      const next: Doc = { ...d, frames: d.frames.map((f, i) => i === d.activeFrame ? { ...f, pixels: f.pixels.slice() } : f) };
      const f = next.frames[next.activeFrame];
      const idx = y * d.width + x;
      if (d.tool === "pen") f.pixels[idx] = d.activeColor;
      else if (d.tool === "eraser") f.pixels[idx] = "";
      else if (d.tool === "fill") f.pixels = floodFill(f.pixels, d.width, d.height, x, y, d.activeColor);
      else if (d.tool === "eyedropper") {
        const c = f.pixels[idx];
        if (c) return { ...next, activeColor: c };
      }
      return next;
    });
  };

  const setTool = (t: Tool) => setDoc((d) => ({ ...d, tool: t }));
  const setColor = (c: string) => setDoc((d) => ({ ...d, activeColor: c }));

  const addFrame = () => setDoc((d) => ({ ...d, frames: [...d.frames, makeFrame(d.width, d.height)], activeFrame: d.frames.length }));
  const duplicateFrame = () => setDoc((d) => {
    const f = d.frames[d.activeFrame];
    const copy = { id: generateId(), pixels: f.pixels.slice() };
    const frames = [...d.frames];
    frames.splice(d.activeFrame + 1, 0, copy);
    return { ...d, frames, activeFrame: d.activeFrame + 1 };
  });
  const deleteFrame = () => setDoc((d) => {
    if (d.frames.length <= 1) return d;
    const frames = d.frames.filter((_, i) => i !== d.activeFrame);
    return { ...d, frames, activeFrame: Math.max(0, d.activeFrame - 1) };
  });

  const clearFrame = () => setDoc((d) => ({
    ...d,
    frames: d.frames.map((f, i) => i === d.activeFrame ? { ...f, pixels: new Array(d.width * d.height).fill("") } : f),
  }));

  const newDoc = (size: number) => {
    setDoc(makeDoc(size, size));
    setPreviewFrame(0);
  };

  const downloadPNG = () => {
    const url = exportPNG(doc, doc.activeFrame, 16);
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.download = `pixel-frame-${doc.activeFrame + 1}.png`;
    a.click();
  };

  const onionIdx = useMemo(() => {
    if (!onion) return null;
    return doc.activeFrame > 0 ? doc.activeFrame - 1 : null;
  }, [onion, doc.activeFrame]);

  const previewDoc: Doc = playing ? { ...doc, activeFrame: previewFrame } : doc;

  return (
    <main className="mx-auto max-w-6xl p-6 space-y-6">
      <header className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-100">Pixel Studio</h1>
          <p className="text-sm text-slate-400">Frames, onion skin, flood fill, PNG export.</p>
        </div>
        <div className="flex gap-2 items-center text-xs">
          <span className="text-slate-400">size</span>
          {[8, 16, 24, 32].map((s) => (
            <button key={s} onClick={() => newDoc(s)} className="tool-btn-ghost">{s}×{s}</button>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr_240px] gap-6 items-start">
        <Canvas
          doc={previewDoc}
          onionFrame={playing ? null : onionIdx}
          onPaint={paint}
        />

        <div className="space-y-4">
          <div className="tool-card">
            <FrameStrip doc={doc} onPick={(i) => setDoc((d) => ({ ...d, activeFrame: i }))} onAdd={addFrame} onDuplicate={duplicateFrame} onDelete={deleteFrame} />
          </div>

          <div className="tool-card flex items-center gap-3 flex-wrap text-xs">
            <button onClick={() => setPlaying((p) => !p)} className="tool-btn">{playing ? "stop" : "play"}</button>
            <label className="text-slate-400">fps {doc.fps}</label>
            <input
              type="range"
              min={1}
              max={24}
              value={doc.fps}
              onChange={(e) => setDoc((d) => ({ ...d, fps: Number(e.target.value) }))}
              className="accent-teal-400 flex-1"
            />
            <label className="flex items-center gap-1 text-slate-400">
              <input type="checkbox" checked={onion} onChange={(e) => setOnion(e.target.checked)} />
              onion
            </label>
            <button onClick={clearFrame} className="tool-btn-ghost">clear frame</button>
            <button onClick={downloadPNG} className="tool-btn-ghost">PNG</button>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="tool-card space-y-2">
            <h3 className="text-sm font-semibold text-slate-200">Tools</h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {(["pen", "eraser", "fill", "eyedropper"] as Tool[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setTool(t)}
                  className={`px-2 py-2 rounded ${doc.tool === t ? "bg-teal-500 text-slate-950" : "bg-slate-800 text-slate-300 hover:bg-slate-700"}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="tool-card space-y-2">
            <h3 className="text-sm font-semibold text-slate-200">Palette</h3>
            <div className="grid grid-cols-5 gap-1">
              {doc.palette.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`aspect-square rounded ${doc.activeColor === c ? "ring-2 ring-teal-300" : "ring-1 ring-slate-700"}`}
                  style={{ background: c }}
                  aria-label={c}
                />
              ))}
            </div>
            <input
              type="color"
              value={doc.activeColor}
              onChange={(e) => setColor(e.target.value)}
              className="w-full h-8 rounded bg-slate-800 cursor-pointer"
            />
          </div>
        </aside>
      </div>
    </main>
  );
}
