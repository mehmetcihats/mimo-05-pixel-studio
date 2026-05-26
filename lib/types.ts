export type Tool = "pen" | "eraser" | "fill" | "eyedropper";

export interface Frame {
  id: string;
  pixels: string[]; // length = w*h, each is "" or hex color
}

export interface Doc {
  width: number;
  height: number;
  frames: Frame[];
  activeFrame: number;
  palette: string[];
  activeColor: string;
  tool: Tool;
  fps: number;
}
