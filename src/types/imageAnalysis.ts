export interface PixelData {
  r: number;
  g: number;
  b: number;

  gray: number;
  gx: number;
  gy: number;
  magnitude: number;
  direction: number;
}

export interface ImageAnalysis {
  fileName: string;

  width: number;
  height: number;

  maxMagnitude: number;
  maxGx: number;
  maxGy: number;

  pixels: PixelData[][];
}
