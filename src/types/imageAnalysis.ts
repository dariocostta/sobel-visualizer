export interface PixelData {
  gray: number;

  gx: number;
  gy: number;

  magnitude: number;
  direction: number;
}

export interface ImageAnalysis {
  width: number;
  height: number;

  pixels: PixelData[][];
}