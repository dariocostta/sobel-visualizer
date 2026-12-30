export interface PixelData {
  r: Uint8Array;
  g: Uint8Array;
  b: Uint8Array;
  gray: Uint8Array;
  gx: Int16Array;
  gy: Int16Array;
  magnitude: Float16Array;
  direction: Float16Array;
}

export interface ImageAnalysis {
  width: number;
  height: number;

  maxMagnitude: number;
  maxGx: number;
  maxGy: number;

  pixels: PixelData;
}
