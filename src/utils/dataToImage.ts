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
  magnitude: number = 200,
  maxMagnitude: number = 255
) {
  const hue =
    ((direction + Math.PI) /
      (2 * Math.PI))
    * 360;

  let value = 0;

  if (magnitude > 0) {
    value =
      Math.min(
        1,
        magnitude / maxMagnitude
      );
  }

  return hsvToRgb(
    hue,
    1,
    value
  );
}

export function magnitudeToImageData(
  result: ImageAnalysis,
  cropBottom: number,
  topMax: number,
  isBinary: boolean
): ImageData {
  const image = new ImageData(
    result.width,
    result.height
  );

  for (let y = 0; y < result.height; y++) {
    for (let x = 0; x < result.width; x++) {
      const pixel = result.pixels[y][x];

      let value;
      if (isBinary) {
        value =
          pixel.magnitude >= cropBottom
            ? 255
            : 0;
      }
      else {
        if (pixel.magnitude <= cropBottom) {
          value = 0;
        }
        else {
          value =
            ((pixel.magnitude - cropBottom) /
            (topMax - cropBottom))
            * 255;

          value = Math.max(
            0,
            Math.min(255, value)
          );
        }
      }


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
  result: ImageAnalysis,
  cropBottom: number,
  topMax: number,
  isBinary: boolean
): ImageData {
  const image = new ImageData(
    result.width,
    result.height
  );

  for (let y = 0; y < result.height; y++) {
    for (let x = 0; x < result.width; x++) {
      const pixel = result.pixels[y][x];

      const gx = Math.abs(pixel.gx);

      let value;

      if (isBinary) {
        value =
          gx >= cropBottom
            ? 255
            : 0;
      }
      else {
        if (gx <= cropBottom) {
          value = 0;
        }
        else {
          value =
            ((gx - cropBottom) /
            (topMax - cropBottom))
            * 255;

          value = Math.max(
            0,
            Math.min(255, value)
          );
        }
      }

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
  result: ImageAnalysis,
  cropBottom: number,
  topMax: number,
  isBinary: boolean
): ImageData {
  const image = new ImageData(
    result.width,
    result.height
  );

  for (let y = 0; y < result.height; y++) {
    for (let x = 0; x < result.width; x++) {
      const pixel = result.pixels[y][x];

      const gy = Math.abs(pixel.gy);

      let value;

      if (isBinary) {
        value =
          gy >= cropBottom
            ? 255
            : 0;
      }
      else {
        if (gy <= cropBottom) {
          value = 0;
        }
        else {
          value =
            ((gy - cropBottom) /
            (topMax - cropBottom))
            * 255;

          value = Math.max(
            0,
            Math.min(255, value)
          );
        }
      }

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
          pixel.magnitude,
          result.maxMagnitude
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