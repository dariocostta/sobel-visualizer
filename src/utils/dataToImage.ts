import type { ImageAnalysis } from "../types/imageAnalysis";

export function hsvToRgb(
  h: number,
  s: number,
  v: number
) {
  const c = v * s;

  const x =
    c *
    (
      1 -
      Math.abs((h / 60) % 2 - 1)
    );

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
  magnitude: number
) {
  const hue =
    ((direction + Math.PI) /
      (2 * Math.PI))
    * 360;

  let value = 0;

  if (magnitude > 0) {   // This magnitude Threshold should be in the controls.
    value =
      0.2 +
      0.8 *
      Math.min(
        1,
        magnitude / 255
      );
  }

  return hsvToRgb(
    hue,
    1,
    value
  );
}

export function magnitudeToImageData(
  result: ImageAnalysis
): ImageData {
  const image = new ImageData(
    result.width,
    result.height
  );

  for (let y = 0; y < result.height; y++) {
    for (let x = 0; x < result.width; x++) {
      const pixel = result.pixels[y][x];

      const value = Math.min(     //  <-- <-- WRONG should normalize based on the max magnitude, not cap at 255
        255,
        pixel.magnitude
      );

      const index =
        (y * result.width + x) * 4;

      image.data[index] = value;
      image.data[index + 1] = value;
      image.data[index + 2] = value;
      image.data[index + 3] = 255;
    }
  }

  return image;
}

export function gxToImageData(
  result: ImageAnalysis
): ImageData {
  const image = new ImageData(
    result.width,
    result.height
  );

  for (let y = 0; y < result.height; y++) {
    for (let x = 0; x < result.width; x++) {
      const pixel = result.pixels[y][x];

      const value = Math.min(    //  <-- <-- WRONG should normalize based on the max gy, not cap at 255
        255,
        Math.abs(pixel.gx)
      );

      const index =
        (y * result.width + x) * 4;

      image.data[index] = value;
      image.data[index + 1] = value;
      image.data[index + 2] = value;
      image.data[index + 3] = 255;
    }
  }

  return image;
}

export function gyToImageData(
  result: ImageAnalysis
): ImageData {
  const image = new ImageData(
    result.width,
    result.height
  );

  for (let y = 0; y < result.height; y++) {
    for (let x = 0; x < result.width; x++) {
      const pixel = result.pixels[y][x];

      const value = Math.min(   //  <-- <-- WRONG should normalize based on the max gy, not cap at 255
        255,
        Math.abs(pixel.gy)
      );

      const index =
        (y * result.width + x) * 4;

      image.data[index] = value;
      image.data[index + 1] = value;
      image.data[index + 2] = value;
      image.data[index + 3] = 255;
    }
  }

  return image;
}


export function directionToImageData(
  result: ImageAnalysis
): ImageData {
  const image = new ImageData(
    result.width,
    result.height
  );

  for (let y = 0; y < result.height; y++) {
    for (let x = 0; x < result.width; x++) {
      const pixel =
        result.pixels[y][x];

      const { r, g, b } =
        directionToRgb(
          pixel.direction,
          pixel.magnitude
        );

      const index =
        (y * result.width + x) * 4;

      image.data[index] = r;
      image.data[index + 1] = g;
      image.data[index + 2] = b;
      image.data[index + 3] = 255;
    }
  }

  return image;
}