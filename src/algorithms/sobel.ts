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

export function grayScale(imageData: ImageData): ImageData {
  const result = new ImageData(
    imageData.width,
    imageData.height
  );

  const src = imageData.data;
  const dst = result.data;

  for (let i = 0; i < src.length; i += 4) {
    const gray =
      (src[i] + src[i + 1] + src[i + 2]) / 3;

    dst[i] = gray;
    dst[i + 1] = gray;
    dst[i + 2] = gray;
    dst[i + 3] = src[i + 3];
  }

  return result;
}

export function computeSobel(
  grayImage: ImageData
): ImageAnalysis {
  const width = grayImage.width;
  const height = grayImage.height;

  const src = grayImage.data;

  const pixels = Array.from(
    { length: height },
    () =>
      Array.from(
        { length: width },
        () => ({
          gray: 0,
          gx: 0,
          gy: 0,
          magnitude: 0,
          direction: 0,
        })
      )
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
          const index = getPixelIndex(
            x + kx,
            y + ky,
            width
          );

          const intensity = src[index];

          gx +=
            intensity *
            GX_KERNEL[ky + 1][kx + 1];

          gy +=
            intensity *
            GY_KERNEL[ky + 1][kx + 1];
        }
      }

      const magnitude = Math.sqrt(
        gx * gx + gy * gy
      );

      const direction = Math.atan2( gy, gx );

      maxMagnitude = Math.max( maxMagnitude, magnitude );

      maxGx = Math.max( maxGx, gx );

      maxGy = Math.max( maxGy, gy );

      pixels[y][x] = {
        gray : src[getPixelIndex(x, y, width)],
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