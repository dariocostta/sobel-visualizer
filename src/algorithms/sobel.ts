import { getPixelIndex } from "../utils/canvas";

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

export function sobelX(grayImage: ImageData): ImageData {
  const width = grayImage.width;
  const height = grayImage.height;

  const src = grayImage.data;

  const result = new ImageData(width, height);
  const dst = result.data;

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      let gx = 0;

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
        }
      }

      const value = Math.min(
        255,
        Math.abs(gx)
      );

      const outputIndex = getPixelIndex(
        x,
        y,
        width
      );

      dst[outputIndex] = value;
      dst[outputIndex + 1] = value;
      dst[outputIndex + 2] = value;
      dst[outputIndex + 3] = 255;
    }
  }

  return result;
}

export function sobelY(grayImage: ImageData): ImageData {
  const width = grayImage.width;
  const height = grayImage.height;

  const src = grayImage.data;

  const result = new ImageData(width, height);
  const dst = result.data;

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      let gy = 0;

      for (let ky = -1; ky <= 1; ky++) {
        for (let kx = -1; kx <= 1; kx++) {
          const index = getPixelIndex(
            x + kx,
            y + ky,
            width
          );

          const intensity = src[index];

          gy +=
            intensity *
            GY_KERNEL[ky + 1][kx + 1];
        }
      }

      const value = Math.min(
        255,
        Math.abs(gy)
      );

      const outputIndex = getPixelIndex(
        x,
        y,
        width
      );

      dst[outputIndex] = value;
      dst[outputIndex + 1] = value;
      dst[outputIndex + 2] = value;
      dst[outputIndex + 3] = 255;
    }
  }

  return result;
}

export function sobel(grayImage: ImageData): ImageData {

  const width = grayImage.width;
  const height = grayImage.height;

  const src = grayImage.data;

  const result = new ImageData(width, height);
  const dst = result.data;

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

      const value = Math.min(
        255,
        magnitude
      );

      const outputIndex = getPixelIndex(
        x,
        y,
        width
      );

      dst[outputIndex] = value;
      dst[outputIndex + 1] = value;
      dst[outputIndex + 2] = value;
      dst[outputIndex + 3] = 255;
    }
  }

  return result;
}