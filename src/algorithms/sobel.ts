/**
 * @file src/algorithms/sobel.ts
 * Computes grayscale, horizontal/vertical gradients, magnitude, direction,
 * and RGB data for each pixel in an ImageData.
 *
 * @param imageData Source pixels and dimensions.
 * @returns ImageAnalysis with the computed Sobel data.
 */
import { getPixelIndex } from "../utils/canvas";
import type { ImageAnalysis } from "../types/imageAnalysis";

const GX_KERNEL = [
  [-1, 0, 1],
  [-2, 0, 2],
  [-1, 0, 1],
];

const GY_KERNEL = [
  [-1, -2, -1],
  [0, 0, 0],
  [1, 2, 1],
];

export function computeSobel(imageData: ImageData): ImageAnalysis {
  const width = imageData.width;
  const height = imageData.height;
  const src = imageData.data;

  const pixelCount = width * height;
  const pixels = {
    r: new Uint8Array(pixelCount),
    g: new Uint8Array(pixelCount),
    b: new Uint8Array(pixelCount),
    gray: new Uint8Array(pixelCount),
    gx: new Int16Array(pixelCount),
    gy: new Int16Array(pixelCount),
    magnitude: new Float16Array(pixelCount),
    direction: new Float16Array(pixelCount),
  };

  let maxMagnitude = 0;
  let maxGx = 0;
  let maxGy = 0;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      let gx = 0;
      let gy = 0;

      for (let ky = -1; ky <= 1; ky++) {
        for (let kx = -1; kx <= 1; kx++) {
          const index = getPixelIndex(x + kx, y + ky, width);

          const r = src[index];
          const g = src[index + 1];
          const b = src[index + 2];

          const intensity = Math.round((r + g + b) / 3);

          gx += intensity * GX_KERNEL[ky + 1][kx + 1];

          gy += intensity * GY_KERNEL[ky + 1][kx + 1];
        }
      }

      const magnitude = Math.sqrt(gx * gx + gy * gy);

      const direction = Math.atan2(gy, gx);

      maxMagnitude = Math.max(maxMagnitude, magnitude);
      maxGx = Math.max(maxGx, gx);
      maxGy = Math.max(maxGy, gy);

      const pixelIndex = getPixelIndex(x, y, width);
      const r = src[pixelIndex];
      const g = src[pixelIndex + 1];
      const b = src[pixelIndex + 2];

      const dataIndex = y * width + x;
      pixels.r[dataIndex] = r;
      pixels.g[dataIndex] = g;
      pixels.b[dataIndex] = b;
      pixels.gray[dataIndex] = Math.round((r + g + b) / 3);
      pixels.gx[dataIndex] = gx;
      pixels.gy[dataIndex] = gy;
      pixels.magnitude[dataIndex] = magnitude;
      pixels.direction[dataIndex] = direction;
    }
  }

  return {
    width,
    height,

    maxMagnitude,
    maxGx,
    maxGy,

    pixels,
  };
}
