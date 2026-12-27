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

  const pixels = Array.from({ length: height }, () =>
    Array.from({ length: width }, () => ({
      r: 0,
      g: 0,
      b: 0,

      gray: 0,
      gx: 0,
      gy: 0,
      magnitude: 0,
      direction: 0,
    })),
  );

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

      pixels[y][x] = {
        r,
        g,
        b,
        gray: Math.round((r + g + b) / 3),
        gx,
        gy,
        magnitude,
        direction,
      };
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
