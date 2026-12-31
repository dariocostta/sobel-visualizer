import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { computeSobel } from "./sobel";

function createGrayImage(
  width: number,
  height: number,
  valueAt: (x: number, y: number) => number,
): ImageData {
  const data = new Uint8ClampedArray(width * height * 4);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const index = (y * width + x) * 4;
      const value = valueAt(x, y);
      data[index] = value;
      data[index + 1] = value;
      data[index + 2] = value;
      data[index + 3] = 255;
    }
  }

  return { width, height, data, colorSpace: "srgb" } as ImageData;
}

describe("computeSobel", () => {
  beforeAll(() => {
    vi.stubGlobal("Float16Array", Float32Array);
  });

  afterAll(() => {
    vi.unstubAllGlobals();
  });

  it("returns zero gradients for a flat image", () => {
    const result = computeSobel(createGrayImage(5, 5, () => 100));
    const center = 2 * result.width + 2;

    expect(result.pixels.gray[center]).toBe(100);
    expect(result.pixels.gx[center]).toBe(0);
    expect(result.pixels.gy[center]).toBe(0);
    expect(result.pixels.magnitude[center]).toBe(0);
    expect(result.pixels.direction[center]).toBe(0);
    expect(result.maxMagnitude).toBe(0);
  });

  it("detects a vertical edge with a positive horizontal gradient", () => {
    const result = computeSobel(
      createGrayImage(5, 5, (x) => (x < 3 ? 0 : 255)),
    );
    const center = 2 * result.width + 2;

    expect(result.pixels.gx[center]).toBe(1020);
    expect(result.pixels.gy[center]).toBe(0);
    expect(result.pixels.magnitude[center]).toBeCloseTo(1020);
    expect(result.pixels.direction[center]).toBeCloseTo(0);
  });

  it("detects a horizontal edge with a positive vertical gradient", () => {
    const result = computeSobel(
      createGrayImage(5, 5, (_x, y) => (y < 3 ? 0 : 255)),
    );
    const center = 2 * result.width + 2;

    expect(result.pixels.gx[center]).toBe(0);
    expect(result.pixels.gy[center]).toBe(1020);
    expect(result.pixels.magnitude[center]).toBeCloseTo(1020);
    expect(result.pixels.direction[center]).toBeCloseTo(Math.PI / 2);
  });

  it("leaves border pixel data at zero", () => {
    const result = computeSobel(
      createGrayImage(5, 5, (x, y) => ((x + y) % 2 === 0 ? 255 : 0)),
    );
    const borderFields = Object.values(result.pixels);

    for (let y = 0; y < result.height; y++) {
      for (let x = 0; x < result.width; x++) {
        if (
          x !== 0 &&
          y !== 0 &&
          x !== result.width - 1 &&
          y !== result.height - 1
        ) {
          continue;
        }

        const index = y * result.width + x;
        for (const field of borderFields) {
          expect(field[index]).toBe(0);
        }
      }
    }
  });
});
