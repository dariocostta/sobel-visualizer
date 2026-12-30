import type { ImageAnalysis } from "../types/imageAnalysis";

export function getNeighborhood(
  analysis: ImageAnalysis,
  x: number,
  y: number,
): number[][] {
  const values: number[][] = [];

  for (let py = y - 1; py <= y + 1; py++) {
    const row: number[] = [];

    for (let px = x - 1; px <= x + 1; px++) {
      const index = py * analysis.width + px;
      const inBounds =
        px >= 0 && px < analysis.width && py >= 0 && py < analysis.height;
      row.push(inBounds ? analysis.pixels.gray[index] : 0);
    }

    values.push(row);
  }

  return values;
}
