/**
 * @file src/utils/dataToImage.ts
 * Converts analysis fields and threshold settings into renderable ImageData,
 * plus gradient direction into RGB values.
 *
 * directionToRgb(direction, magnitude, maxMagnitude) converts direction and
 * magnitude to an RGB object.
 * grayToImageData(result) creates a grayscale ImageData.
 * magnitudeToImageData(result, lower, upper, discardAboveUpper) creates
 * thresholded magnitude output.
 * gxToImageData/gyToImageData(result, lower, upper, discardAboveUpper)
 * create thresholded horizontal/vertical gradient output.
 * directionToImageData(result, lower, upper, discardAboveUpper) creates
 * thresholded direction color output.
 */
import type { ImageAnalysis } from "../types/imageAnalysis";

export function magnitudeToPixelValue(
  value: number,
  cropBottom: number,
  topMax: number,
  realMax: number,
  discardAboveTop: boolean,
): number {
  topMax = Math.min(topMax, realMax);
  if (value <= cropBottom) {
    return 0;
  }

  if (discardAboveTop && value >= topMax) {
    return 0;
  }

  const scaled = ((value - cropBottom) / (topMax - cropBottom)) * 255;

  return Math.max(0, Math.min(255, scaled));
}

function hsvToRgb(h: number, s: number, v: number) {
  const c = v * s;

  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));

  const m = v - c;

  let r = 0;
  let g = 0;
  let b = 0;

  if (h < 60) {
    r = c;
    g = x;
  } else if (h < 120) {
    r = x;
    g = c;
  } else if (h < 180) {
    g = c;
    b = x;
  } else if (h < 240) {
    g = x;
    b = c;
  } else if (h < 300) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }

  return {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((b + m) * 255),
  };
}

export function directionToRgb(
  direction: number,
  magnitude: number = 200,
  maxMagnitude: number = 255,
) {
  const hue = ((direction + Math.PI) / (2 * Math.PI)) * 360;

  let value = 0;

  if (magnitude > 0) {
    value = Math.min(1, magnitude / maxMagnitude);
  }

  return hsvToRgb(hue, 1, value);
}
export function grayToImageData(result: ImageAnalysis): ImageData {
  const image = new ImageData(result.width, result.height);

  for (let y = 0; y < result.height; y++) {
    for (let x = 0; x < result.width; x++) {
      const dataIndex = y * result.width + x;
      const gray = result.pixels.gray[dataIndex];

      const index = (y * result.width + x) * 4;

      image.data[index] = gray;
      image.data[index + 1] = gray;
      image.data[index + 2] = gray;
      image.data[index + 3] = 255;
    }
  }

  return image;
}

export function magnitudeToImageData(
  result: ImageAnalysis,
  cropBottom: number,
  topMax: number,
  discardAboveTop: boolean,
): ImageData {
  const image = new ImageData(result.width, result.height);

  for (let y = 0; y < result.height; y++) {
    for (let x = 0; x < result.width; x++) {
      const dataIndex = y * result.width + x;

      const value = magnitudeToPixelValue(
        result.pixels.magnitude[dataIndex],
        cropBottom,
        topMax,
        result.maxMagnitude,
        discardAboveTop,
      );

      const index = (y * result.width + x) * 4;

      image.data[index] = value;
      image.data[index + 1] = value;
      image.data[index + 2] = value;
      image.data[index + 3] = 255;
    }
  }

  return image;
}

export function gxToImageData(
  result: ImageAnalysis,
  cropBottom: number,
  topMax: number,
  discardAboveTop: boolean,
): ImageData {
  const image = new ImageData(result.width, result.height);

  for (let y = 0; y < result.height; y++) {
    for (let x = 0; x < result.width; x++) {
      const dataIndex = y * result.width + x;

      const gx = Math.abs(result.pixels.gx[dataIndex]);

      const value = magnitudeToPixelValue(
        gx,
        cropBottom,
        topMax,
        result.maxGx,
        discardAboveTop,
      );

      const index = (y * result.width + x) * 4;

      image.data[index] = value;
      image.data[index + 1] = value;
      image.data[index + 2] = value;
      image.data[index + 3] = 255;
    }
  }

  return image;
}

export function gyToImageData(
  result: ImageAnalysis,
  cropBottom: number,
  topMax: number,
  discardAboveTop: boolean,
): ImageData {
  const image = new ImageData(result.width, result.height);

  for (let y = 0; y < result.height; y++) {
    for (let x = 0; x < result.width; x++) {
      const dataIndex = y * result.width + x;

      const gy = Math.abs(result.pixels.gy[dataIndex]);

      const value = magnitudeToPixelValue(
        gy,
        cropBottom,
        topMax,
        result.maxGy,
        discardAboveTop,
      );

      const index = (y * result.width + x) * 4;

      image.data[index] = value;
      image.data[index + 1] = value;
      image.data[index + 2] = value;
      image.data[index + 3] = 255;
    }
  }

  return image;
}

export function directionToImageData(
  result: ImageAnalysis,
  cropBottom: number,
  topMax: number,
  discardAboveTop: boolean,
): ImageData {
  const image = new ImageData(result.width, result.height);
  for (let y = 0; y < result.height; y++) {
    for (let x = 0; x < result.width; x++) {
      const dataIndex = y * result.width + x;
      const magnitude = result.pixels.magnitude[dataIndex];

      const valueMagnitude = magnitudeToPixelValue(
        magnitude,
        cropBottom,
        topMax,
        result.maxMagnitude,
        discardAboveTop,
      );

      const { r, g, b } = directionToRgb(
        result.pixels.direction[dataIndex],
        valueMagnitude,
        255,
      );

      const index = (y * result.width + x) * 4;

      image.data[index] = r;
      image.data[index + 1] = g;
      image.data[index + 2] = b;
      image.data[index + 3] = 255;
    }
  }

  return image;
}
